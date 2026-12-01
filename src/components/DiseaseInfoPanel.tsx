import { AlertTriangle, CheckCircle2, ShieldAlert, Sprout, Stethoscope } from 'lucide-react';
import type { DiseaseAnalysisResult } from '../types';

interface DiseaseInfoPanelProps {
  result: DiseaseAnalysisResult;
  sourceLabel?: string;
  location?: string;
  detectedAt?: string;
  onOpenWarnings?: () => void;
}

export function DiseaseInfoPanel({
  result,
  sourceLabel,
  location,
  detectedAt,
  onOpenWarnings,
}: DiseaseInfoPanelProps) {
  const isHealthy = result.status === 'Healthy';

  const severityTone =
    result.severity === 'Critical' || result.severity === 'High'
      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
      : result.severity === 'Moderate' || result.severity === 'Low'
        ? 'bg-[#FEFCE8] text-[#854D0E] border-[#FDE047]'
        : 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]';

  const riskTone =
    result.riskLevel === 'High'
      ? 'text-[#B91C1C]'
      : result.riskLevel === 'Medium'
        ? 'text-[#A16207]'
        : 'text-[#15803D]';

  return (
    <div className="bg-white border border-[#DCE6D5] rounded-xl overflow-hidden">
      {/* Summary Header */}
      <div
        className={`p-6 border-b border-[#DCE6D5] ${
          isHealthy ? 'bg-[#F2F7EE]' : 'bg-[#FEFCE8]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#46604E]">
              <span>Crop: {result.cropName}</span>
              {location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{location}</span>
                </>
              )}
              {sourceLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#14261A]">{sourceLabel}</span>
                </>
              )}
              {detectedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(detectedAt).toLocaleString()}
                  </span>
                </>
              )}
            </div>

            <h3 className="font-display text-2xl font-bold text-[#14261A] text-balance">
              {result.diseaseName}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-[#46604E]">Confidence Score</div>
              <div className="font-mono text-2xl font-bold text-[#14261A] tabular-nums">
                {result.confidence.toFixed(1)}%
              </div>
            </div>

            <div
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-semibold ${
                isHealthy
                  ? 'bg-white border-[#BBF7D0] text-[#15803D]'
                  : 'bg-white border-[#FDE047] text-[#92400E]'
              }`}
            >
              {isHealthy ? (
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#CA8A04]" aria-hidden="true" />
              )}
              <span>{result.status}</span>
            </div>
          </div>
        </div>

        {/* Confidence bar */}
        <div className="mt-4">
          <div className="h-2 w-full rounded-full bg-white/80 border border-[#DCE6D5] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isHealthy ? 'bg-[#15803D]' : 'bg-[#CA8A04]'
              }`}
              style={{ width: `${Math.min(100, Math.max(4, result.confidence))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Early Warning Notification Strip */}
      <div
        className={`px-6 py-4 border-b border-[#DCE6D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
          result.riskLevel === 'High'
            ? 'bg-[#FEF2F2]'
            : result.riskLevel === 'Medium'
              ? 'bg-[#FEFCE8]'
              : 'bg-[#FAFDF7]'
        }`}
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className={`w-5 h-5 shrink-0 mt-0.5 ${riskTone}`} aria-hidden="true" />
          <div>
            <div className={`text-xs font-semibold ${riskTone}`}>
              Early Warning Risk Level: {result.riskLevel}
            </div>
            <p className="text-sm text-[#14261A] mt-0.5">{result.earlyWarningMessage}</p>
          </div>
        </div>
        {onOpenWarnings && (
          <button
            type="button"
            onClick={onOpenWarnings}
            className="text-xs font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Early Warnings
          </button>
        )}
      </div>

      {/* Detailed Disease Information Grid */}
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <h4 className="text-sm font-semibold text-[#14261A]">Disease Description</h4>
            <p className="mt-2 text-sm text-[#35523D] leading-relaxed">{result.description}</p>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-[#14261A]">Disease Severity</h4>
              <div
                className={`mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-semibold ${severityTone}`}
              >
                <span>Severity: {result.severity}</span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#14261A]">Affected Crops</h4>
              <p className="mt-1.5 text-sm text-[#35523D]">
                {result.affectedCrops.length > 0
                  ? result.affectedCrops.join(' · ')
                  : result.cropName}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E6EEE0] pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-[#14261A] flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Visible Symptoms</span>
            </h4>
            <ul className="mt-3 space-y-2">
              {result.symptoms.map((item, idx) => (
                <li key={idx} className="text-sm text-[#35523D] flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#15803D] mt-0.5 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#14261A] flex items-center gap-2">
              <Sprout className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Pathogen & Environmental Causes</span>
            </h4>
            <ul className="mt-3 space-y-2">
              {result.causes.map((item, idx) => (
                <li key={idx} className="text-sm text-[#35523D] flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#15803D] mt-0.5 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E6EEE0] pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg p-5">
            <h4 className="text-sm font-semibold text-[#14261A]">Prevention Methods</h4>
            <ul className="mt-3 space-y-2">
              {result.preventionMethods.map((item, idx) => (
                <li key={idx} className="text-sm text-[#35523D] flex items-start gap-2">
                  <span className="text-[#15803D] font-bold" aria-hidden="true">
                    •
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FEFCE8] border border-[#EFE6A5] rounded-lg p-5">
            <h4 className="text-sm font-semibold text-[#14261A]">Suggested Treatment</h4>
            <ul className="mt-3 space-y-2">
              {result.suggestedTreatment.map((item, idx) => (
                <li key={idx} className="text-sm text-[#3F3A1D] flex items-start gap-2">
                  <span className="text-[#A16207] font-bold" aria-hidden="true">
                    •
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
