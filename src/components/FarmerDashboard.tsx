import { AlertTriangle, CheckCircle2, Eye, Plus, ShieldAlert } from 'lucide-react';
import type {
  AppPage,
  DetectionRecord,
  EarlyWarningAlert,
  FarmerUser,
  ManagedCrop,
} from '../types';
import { SafeImage } from './SafeImage';

interface FarmerDashboardProps {
  currentUser: FarmerUser | null;
  scans: DetectionRecord[];
  alerts: EarlyWarningAlert[];
  crops: ManagedCrop[];
  onNavigate: (page: AppPage) => void;
  onInspectScan: (scan: DetectionRecord) => void;
  onToggleAlertAck: (alertId: string, acknowledged: boolean) => void;
}

export function FarmerDashboard({
  currentUser,
  scans,
  alerts,
  crops,
  onNavigate,
  onInspectScan,
  onToggleAlertAck,
}: FarmerDashboardProps) {
  const totalScans = scans.length;
  const healthyScans = scans.filter((s) => s.status === 'Healthy').length;
  const diseasedScans = scans.filter((s) => s.status === 'Diseased').length;
  const healthyPct = totalScans > 0 ? Math.round((healthyScans / totalScans) * 100) : 0;
  const diseasedPct = totalScans > 0 ? 100 - healthyPct : 0;

  const activeAlerts = alerts.filter((a) => !a.acknowledged);
  const recentScans = scans.slice(0, 6);

  // Compute crop health overview breakdown across managed plots
  const optimalCrops = crops.filter((c) => c.healthStatus === 'Optimal').length;
  const watchCrops = crops.filter((c) => c.healthStatus === 'Watch').length;
  const atRiskCrops = crops.filter((c) => c.healthStatus === 'At Risk').length;
  const totalAcres = crops.reduce((acc, c) => acc + c.areaAcres, 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[#DCE6D5] pb-6">
        <div>
          <p className="text-xs font-medium text-[#15803D]">
            {currentUser
              ? `Signed in: ${currentUser.name} · ${currentUser.farmLocation}`
              : 'Farm Operations & Pathology Summary'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14261A] tracking-tight mt-1">
            Farmer Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          {!currentUser && (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="px-4 py-2.5 rounded-lg bg-white border border-[#DCE6D5] hover:border-[#15803D] text-sm font-semibold text-[#14261A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Farmer Sign In
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Leaf Scan</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#DCE6D5] rounded-xl p-5">
          <div className="text-xs font-medium text-[#46604E]">Total Crop Scans</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#14261A] tabular-nums">
            {totalScans}
          </div>
          <div className="mt-1.5 text-xs text-[#35523D]">
            Recorded leaf inspections across all plots
          </div>
        </div>

        <div className="bg-[#F2F7EE] border border-[#DCE6D5] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#166534]">Healthy Crops</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#15803D] tabular-nums">
            {healthyScans}
          </div>
          <div className="mt-1.5 text-xs text-[#35523D] font-mono tabular-nums">
            {healthyPct}% of scanned leaves healthy
          </div>
        </div>

        <div className="bg-[#FEFCE8] border border-[#EFE6A5] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#854D0E]">Diseased Crops</span>
            <AlertTriangle className="w-4 h-4 text-[#CA8A04]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#854D0E] tabular-nums">
            {diseasedScans}
          </div>
          <div className="mt-1.5 text-xs text-[#594A17] font-mono tabular-nums">
            {diseasedPct}% requiring treatment review
          </div>
        </div>

        <div className="bg-white border border-[#DCE6D5] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#46604E]">Active Warnings</span>
            <ShieldAlert className="w-4 h-4 text-[#B91C1C]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#14261A] tabular-nums">
            {activeAlerts.length}
          </div>
          <div className="mt-1.5 text-xs text-[#35523D]">
            Unacknowledged early warning alerts
          </div>
        </div>
      </div>

      {/* Crop Health Overview + Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Crop Health Overview */}
        <div className="lg:col-span-5 bg-white border border-[#DCE6D5] rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#14261A]">
              Crop Health Overview
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('crops')}
              className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              Manage Crops
            </button>
          </div>

          {/* Scan Health Ratio Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#35523D]">
              <span>Leaf Diagnostic Distribution</span>
              <span className="font-mono tabular-nums">
                {healthyScans} Healthy / {diseasedScans} Diseased
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#FEF08A] overflow-hidden flex border border-[#DCE6D5]">
              <div
                className="h-full bg-[#15803D] transition-all duration-300"
                style={{ width: `${healthyPct}%` }}
                title={`Healthy: ${healthyPct}%`}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#46604E]">
              <span>Healthy Foliage ({healthyPct}%)</span>
              <span>Diseased Foliage ({diseasedPct}%)</span>
            </div>
          </div>

          {/* Field Plot Status Breakdown */}
          <div className="pt-4 border-t border-[#E6EEE0] space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#35523D]">
              <span>Monitored Field Plots ({crops.length})</span>
              <span className="font-mono tabular-nums">{totalAcres.toFixed(1)} acres total</span>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  label: 'Optimal Field Plots',
                  count: optimalCrops,
                  color: 'bg-[#15803D]',
                  bg: 'bg-[#F2F7EE]',
                },
                {
                  label: 'Watchlist (Weather / Early Watch)',
                  count: watchCrops,
                  color: 'bg-[#CA8A04]',
                  bg: 'bg-[#FEFCE8]',
                },
                {
                  label: 'At Risk (Active Disease Detected)',
                  count: atRiskCrops,
                  color: 'bg-[#DC2626]',
                  bg: 'bg-[#FEF2F2]',
                },
              ].map((row) => {
                const pct = crops.length > 0 ? Math.round((row.count / crops.length) * 100) : 0;
                return (
                  <div key={row.label} className={`${row.bg} border border-[#DCE6D5] rounded-lg p-3`}>
                    <div className="flex items-center justify-between text-xs font-medium text-[#14261A]">
                      <span>{row.label}</span>
                      <span className="font-mono tabular-nums">
                        {row.count} plots ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full bg-white rounded-full overflow-hidden">
                      <div className={`h-full ${row.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="lg:col-span-7 bg-white border border-[#DCE6D5] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#14261A]">Recent Alerts</h2>
            <button
              type="button"
              onClick={() => onNavigate('warnings')}
              className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              Early Warning Center
            </button>
          </div>

          {alerts.length === 0 ? (
            <div className="p-6 rounded-lg bg-[#FAFDF7] border border-[#DCE6D5] text-sm text-[#46604E]">
              No alerts recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E6EEE0]">
              {alerts.slice(0, 4).map((alert) => {
                const riskClass =
                  alert.riskLevel === 'High'
                    ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                    : alert.riskLevel === 'Medium'
                      ? 'bg-[#FEFCE8] text-[#854D0E] border-[#FDE047]'
                      : 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]';
                return (
                  <div key={alert.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded border ${riskClass}`}
                        >
                          {alert.riskLevel} Risk
                        </span>
                        <span className="text-sm font-semibold text-[#14261A]">
                          {alert.title}
                        </span>
                      </div>
                      <p className="text-xs text-[#35523D] leading-relaxed">{alert.message}</p>
                      <div className="text-xs text-[#46604E]">
                        {alert.location} ·{' '}
                        <span className="font-mono tabular-nums">
                          {new Date(alert.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleAlertAck(alert.id, !alert.acknowledged)}
                      className={`px-3 py-1.5 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        alert.acknowledged
                          ? 'bg-[#F2F7EE] border-[#DCE6D5] text-[#46604E]'
                          : 'bg-white border-[#15803D] text-[#15803D] hover:bg-[#F2F7EE]'
                      }`}
                    >
                      {alert.acknowledged ? 'Acknowledged' : 'Mark Reviewed'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Disease Detection History Table */}
      <div className="bg-white border border-[#DCE6D5] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE6D5] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#14261A]">
              Disease Detection History
            </h2>
            <p className="text-xs text-[#46604E]">
              Click any scan row to view complete symptoms, causes, prevention, and treatment guidance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
          >
            View Full History ({totalScans})
          </button>
        </div>

        {recentScans.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-[#46604E]">
              No crop leaf scans have been logged yet.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('detect')}
              className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-sm font-semibold cursor-pointer"
            >
              Scan First Crop Leaf
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE6D5] bg-[#FAFDF7] text-xs font-semibold text-[#46604E]">
                  <th className="py-3 px-6">Leaf Sample</th>
                  <th className="py-3 px-4">Crop & Predicted Disease</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4 text-right">Confidence</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-6 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EEE0] text-sm">
                {recentScans.map((scan) => {
                  const isHealthy = scan.status === 'Healthy';
                  return (
                    <tr
                      key={scan.id}
                      onClick={() => onInspectScan(scan)}
                      className="hover:bg-[#FAFDF7] transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-3">
                          <SafeImage
                            src={scan.imageUrl}
                            alt={scan.diseaseName}
                            className="w-11 h-11 rounded-lg object-cover border border-[#DCE6D5] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[#14261A] truncate max-w-[140px]">
                              {scan.cropName}
                            </div>
                            <div className="text-xs text-[#46604E] truncate max-w-[140px]">
                              {scan.source}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#14261A]">{scan.diseaseName}</div>
                        <div className="text-xs text-[#46604E]">{scan.location}</div>
                      </td>
                      <td className="py-3 px-4">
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
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#14261A] tabular-nums">
                        {scan.confidence.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#46604E] tabular-nums whitespace-nowrap">
                        {new Date(scan.detectedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectScan(scan);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
