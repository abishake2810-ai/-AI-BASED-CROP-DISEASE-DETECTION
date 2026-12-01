import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Search, Trash2, X } from 'lucide-react';
import type { AppPage, DetectionRecord, HealthStatus } from '../types';
import { DiseaseInfoPanel } from './DiseaseInfoPanel';
import { SafeImage } from './SafeImage';

interface DetectionHistoryProps {
  scans: DetectionRecord[];
  selectedScan: DetectionRecord | null;
  onSelectScan: (scan: DetectionRecord | null) => void;
  onDeleteScan: (id: string) => Promise<void>;
  onNavigate: (page: AppPage) => void;
}

export function DetectionHistory({
  scans,
  selectedScan,
  onSelectScan,
  onDeleteScan,
  onNavigate,
}: DetectionHistoryProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | HealthStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = scans.filter((scan) => {
    const matchesStatus = statusFilter === 'All' ? true : scan.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      scan.diseaseName.toLowerCase().includes(q) ||
      scan.cropName.toLowerCase().includes(q) ||
      scan.location.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[#DCE6D5] pb-6">
        <div>
          <p className="text-xs font-medium text-[#15803D]">
            Archived Leaf Scans & Diagnostic Logs
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14261A] tracking-tight mt-1">
            Detection History
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('detect')}
          className="px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          Analyze New Leaf
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F2F7EE] border border-[#DCE6D5] rounded-lg self-start">
          {(['All', 'Healthy', 'Diseased'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                statusFilter === tab
                  ? 'bg-white text-[#14261A] border border-[#DCE6D5]'
                  : 'text-[#46604E] hover:text-[#14261A]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#46604E] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by crop, disease, or location..."
            aria-label="Filter detection history"
            className="pl-9 pr-3.5 py-2 text-sm bg-white border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D] w-full sm:w-72"
          />
        </div>
      </div>

      {/* History Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE6D5] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-[#46604E]">
            No detection history records match your current filter.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-sm font-semibold cursor-pointer"
          >
            Run Crop Leaf Scan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((scan) => {
            const isHealthy = scan.status === 'Healthy';
            return (
              <article
                key={scan.id}
                className="bg-white border border-[#DCE6D5] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#F2F7EE] border-b border-[#DCE6D5] overflow-hidden">
                    <SafeImage
                      src={scan.imageUrl}
                      alt={scan.diseaseName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#46604E]">
                      <span>
                        {scan.cropName} · {scan.source}
                      </span>
                      <span className="font-mono tabular-nums">
                        {new Date(scan.detectedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#14261A] leading-snug">
                      {scan.diseaseName}
                    </h2>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded border ${
                          isHealthy
                            ? 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]'
                            : 'bg-[#FEFCE8] text-[#854D0E] border-[#FDE047]'
                        }`}
                      >
                        {isHealthy ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{scan.status}</span>
                      </span>

                      <div className="text-right">
                        <span className="text-xs text-[#46604E] mr-1.5">Confidence</span>
                        <span className="font-mono text-sm font-bold text-[#14261A] tabular-nums">
                          {scan.confidence.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#FAFDF7] border-t border-[#E6EEE0] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectScan(scan)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View Disease Info</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void onDeleteScan(scan.id)}
                    aria-label={`Delete scan ${scan.diseaseName}`}
                    className="p-1.5 rounded-md text-[#46604E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Disease Information Modal when inspecting a scan */}
      {selectedScan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Scan diagnostic report"
          className="fixed inset-0 z-50 bg-[#14261A]/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => onSelectScan(null)}
        >
          <div
            className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={selectedScan.imageUrl}
                  alt={selectedScan.diseaseName}
                  className="w-14 h-14 rounded-lg object-cover border border-[#DCE6D5]"
                />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#14261A]">
                    Saved Diagnostic Report
                  </h2>
                  <p className="text-xs text-[#46604E]">
                    File: {selectedScan.fileName} · Location: {selectedScan.location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectScan(null)}
                aria-label="Close diagnostic report"
                className="p-2 rounded-lg border border-[#DCE6D5] bg-white hover:bg-[#F2F7EE] text-[#14261A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <DiseaseInfoPanel
              result={selectedScan}
              sourceLabel={selectedScan.source}
              location={selectedScan.location}
              detectedAt={selectedScan.detectedAt}
              onOpenWarnings={() => {
                onSelectScan(null);
                onNavigate('warnings');
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
