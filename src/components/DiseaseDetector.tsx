import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { AlertCircle, ImagePlus, Loader2, ScanSearch, Trash2 } from 'lucide-react';
import { SAMPLE_LEAF_SPECIMENS, SUPPORTED_CROPS } from '../data/agronomyData';
import type { SampleLeafSpecimen } from '../data/agronomyData';
import type { DetectionRecord, EarlyWarningAlert } from '../types';
import { DiseaseInfoPanel } from './DiseaseInfoPanel';
import { SafeImage } from './SafeImage';

interface DiseaseDetectorProps {
  authToken?: string | null;
  onDetectionComplete: (record: DetectionRecord, alert: EarlyWarningAlert | null) => void;
  onOpenWarnings: () => void;
}

const VALID_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);

async function compressToBase64(
  fileOrBlob: Blob
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('The selected file is not a valid image.'));
      img.onload = () => {
        const maxDim = 1024;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            base64: dataUrl.split(',')[1] || '',
            mimeType: fileOrBlob.type || 'image/jpeg',
            previewUrl: dataUrl,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const targetMime = fileOrBlob.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const compressedUrl = canvas.toDataURL(targetMime, 0.86);
        resolve({
          base64: compressedUrl.split(',')[1] || '',
          mimeType: targetMime,
          previewUrl: compressedUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

export function DiseaseDetector({
  authToken,
  onDetectionComplete,
  onOpenWarnings,
}: DiseaseDetectorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [cropHint, setCropHint] = useState<string>('Auto-detect');
  const [location, setLocation] = useState<string>('Nashik Valley, Block A');
  const [activeSample, setActiveSample] = useState<SampleLeafSpecimen | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [missingKeyState, setMissingKeyState] = useState(false);
  const [analysisRecord, setAnalysisRecord] = useState<DetectionRecord | null>(null);

  const processFile = async (file: File) => {
    setErrorMessage('');
    setMissingKeyState(false);
    setAnalysisRecord(null);
    setActiveSample(null);

    if (!VALID_TYPES.has(file.type.toLowerCase())) {
      setErrorMessage(
        'Unsupported image format. Please select a JPG, JPEG, or PNG crop leaf photograph.'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Image exceeds 10 MB limit. Please choose a smaller leaf photograph.');
      return;
    }

    try {
      const compressed = await compressToBase64(file);
      setPreviewUrl(compressed.previewUrl);
      setImageBase64(compressed.base64);
      setMimeType(compressed.mimeType);
      setFileName(file.name);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to prepare image preview.'
      );
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleSelectSample = async (specimen: SampleLeafSpecimen) => {
    setErrorMessage('');
    setMissingKeyState(false);
    setAnalysisRecord(null);
    setActiveSample(specimen);
    setCropHint(specimen.crop);
    setFileName(`${specimen.id}.jpg`);

    try {
      const response = await fetch(specimen.imageUrl);
      const blob = await response.blob();
      const compressed = await compressToBase64(blob);
      setPreviewUrl(compressed.previewUrl);
      setImageBase64(compressed.base64);
      setMimeType('image/jpeg');
    } catch {
      setErrorMessage('Failed to load sample leaf image.');
    }
  };

  const handleClear = () => {
    setPreviewUrl('');
    setImageBase64('');
    setFileName('');
    setActiveSample(null);
    setErrorMessage('');
    setMissingKeyState(false);
    setAnalysisRecord(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!imageBase64) {
      setErrorMessage('Please upload a crop leaf image (JPG, JPEG, or PNG) before analyzing.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage('');
    setMissingKeyState(false);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch('/api/analyze-leaf', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          imageBase64,
          mimeType,
          cropHint,
          location,
          fileName,
        }),
      });

      const data = (await res.json()) as {
        record?: DetectionRecord;
        alert?: EarlyWarningAlert | null;
        error?: string;
        code?: string;
      };

      if (!res.ok) {
        if (data.code === 'GEMINI_API_KEY_MISSING') {
          setMissingKeyState(true);
        }
        setErrorMessage(data.error || 'Analysis failed. Please check the image and try again.');
        return;
      }

      if (data.record) {
        setAnalysisRecord(data.record);
        onDetectionComplete(data.record, data.alert ?? null);
      }
    } catch {
      setErrorMessage(
        'Network error while contacting the AI diagnostic service. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePreviewSampleDemo = () => {
    const sample = activeSample ?? SAMPLE_LEAF_SPECIMENS[0];
    const demoRecord: DetectionRecord = {
      ...sample.demoFallback,
      id: `demo-${Date.now()}`,
      imageUrl: previewUrl || sample.imageUrl,
      fileName: fileName || `${sample.id}.jpg`,
      location,
      detectedAt: new Date().toISOString(),
      source: 'Sample Demonstration',
    };
    setErrorMessage('');
    setMissingKeyState(false);
    setAnalysisRecord(demoRecord);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#DCE6D5] pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#15803D]">
            AI Leaf Pathology Scanner · PlantVillage Taxonomy
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14261A] tracking-tight mt-1 text-balance">
            AI Crop Disease Detection
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#35523D] leading-relaxed">
            Upload a clear photograph of a crop leaf in JPG, JPEG, or PNG format. Our vision model screens leaf lesions, estimates confidence, and generates treatment and early warning guidance.
          </p>
        </div>
      </div>

      {/* Upload & Sample Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Upload + Controls */}
        <div className="lg:col-span-7 bg-white border border-[#DCE6D5] rounded-xl p-6 space-y-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            aria-label="Upload crop leaf image"
            className={`relative rounded-xl border-2 border-dashed transition-colors cursor-pointer p-6 text-center ${
              isDragging
                ? 'border-[#15803D] bg-[#F2F7EE]'
                : previewUrl
                  ? 'border-[#B6CEAD] bg-[#FAFDF7]'
                  : 'border-[#DCE6D5] bg-[#FAFDF7] hover:border-[#15803D] hover:bg-[#F2F7EE]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />

            {previewUrl ? (
              <div className="space-y-4">
                <div className="relative max-h-80 overflow-hidden rounded-lg border border-[#DCE6D5] bg-white">
                  <img
                    src={previewUrl}
                    alt={fileName || 'Uploaded crop leaf preview'}
                    className="w-full max-h-80 object-contain mx-auto"
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-[#14261A]/65 backdrop-blur-[1px] flex flex-col items-center justify-center text-white p-6">
                      <Loader2 className="w-9 h-9 animate-spin text-[#FEF08A]" aria-hidden="true" />
                      <p className="mt-3 font-semibold text-sm">
                        Analyzing Leaf Texture & Lesion Patterns...
                      </p>
                      <p className="mt-1 text-xs text-[#DCFCE7]">
                        Running image preprocessing & AI pathology classification
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#46604E]">
                  <span className="font-mono truncate max-w-xs">{fileName}</span>
                  <span>Click anywhere in this box to replace image</span>
                </div>
              </div>
            ) : (
              <div className="py-10 flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-[#F2F7EE] border border-[#DCE6D5] flex items-center justify-center text-[#15803D]">
                  <ImagePlus className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#14261A]">
                  Drag & drop crop leaf image here, or click to browse
                </p>
                <p className="mt-1 text-xs text-[#46604E]">
                  Supports JPG, JPEG, and PNG formats up to 10 MB
                </p>
              </div>
            )}
          </div>

          {/* Field Context Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="detector-crop-hint"
                className="block text-xs font-semibold text-[#35523D] mb-1.5"
              >
                Crop Species (Optional Hint)
              </label>
              <select
                id="detector-crop-hint"
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
              >
                <option value="Auto-detect">Auto-detect from Leaf Image</option>
                {SUPPORTED_CROPS.map((crop) => (
                  <option key={crop} value={crop}>
                    {crop}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="detector-location"
                className="block text-xs font-semibold text-[#35523D] mb-1.5"
              >
                Field / Farm Location
              </label>
              <input
                id="detector-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Nashik Valley, Block A"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5 text-sm text-[#991B1B]">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
              {missingKeyState && (
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePreviewSampleDemo}
                    className="px-3.5 py-2 rounded-lg bg-[#FEFCE8] border border-[#EAB308] text-xs font-semibold text-[#854D0E] hover:bg-[#FEF9C3] transition-colors cursor-pointer"
                  >
                    View Sample Demonstration Result (Non-AI Sample)
                  </button>
                  <span className="text-xs text-[#7F1D1D]">
                    Clearly labeled as sample demonstration output, not live AI inference.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleClear}
              disabled={!previewUrl && !analysisRecord}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCE6D5] text-sm font-medium text-[#35523D] hover:bg-[#F2F7EE] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear Image</span>
            </button>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !previewUrl}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Leaf...</span>
                </>
              ) : (
                <>
                  <ScanSearch className="w-4 h-4" aria-hidden="true" />
                  <span>Analyze Image</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Quick Sample Specimens + Guidance */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE6D5] rounded-xl p-6">
            <h2 className="font-display text-lg font-bold text-[#14261A]">
              Sample Botanical Leaf Specimens
            </h2>
            <p className="mt-1 text-xs text-[#46604E] leading-relaxed">
              Load a reference crop leaf specimen into the scanner to test real AI vision classification immediately.
            </p>

            <div className="mt-4 space-y-3">
              {SAMPLE_LEAF_SPECIMENS.map((specimen) => {
                const isSelected = activeSample?.id === specimen.id;
                return (
                  <button
                    key={specimen.id}
                    type="button"
                    onClick={() => void handleSelectSample(specimen)}
                    className={`w-full text-left flex items-center gap-3.5 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#15803D] bg-[#F2F7EE]'
                        : 'border-[#DCE6D5] bg-[#FAFDF7] hover:border-[#B6CEAD] hover:bg-white'
                    }`}
                  >
                    <SafeImage
                      src={specimen.imageUrl}
                      alt={specimen.label}
                      className="w-16 h-16 rounded-md object-cover shrink-0 border border-[#DCE6D5]"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#14261A] truncate">
                        {specimen.label}
                      </div>
                      <div className="text-xs text-[#46604E] mt-0.5 truncate">
                        {specimen.caption}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#FEFCE8] border border-[#EFE6A5] rounded-xl p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#14261A]">
              Tips for Accurate Leaf Diagnosis
            </h3>
            <ul className="space-y-1.5 text-xs text-[#46401E] leading-relaxed">
              <li>01. Photograph a single symptomatic leaf against a plain or natural background.</li>
              <li>02. Capture in bright indirect daylight to avoid harsh shadow distortion.</li>
              <li>03. Keep lesions, spots, or powdery patches centered and sharply focused.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Analysis Result + Full Disease Information */}
      {analysisRecord && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#14261A]">
              Detection Result & Disease Information
            </h2>
            {analysisRecord.source === 'Sample Demonstration' && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#FEFCE8] border border-[#EAB308] text-[#854D0E]">
                Sample Demonstration Data (Non-AI)
              </span>
            )}
          </div>
          <DiseaseInfoPanel
            result={analysisRecord}
            sourceLabel={analysisRecord.source}
            location={analysisRecord.location}
            detectedAt={analysisRecord.detectedAt}
            onOpenWarnings={onOpenWarnings}
          />
        </div>
      )}
    </section>
  );
}
