import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudRain,
  Droplets,
  Loader2,
  MapPin,
  Search,
  ShieldAlert,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { EarlyWarningAlert, RiskLevel, WeatherSnapshot } from '../types';

interface EarlyWarningWeatherProps {
  weather: WeatherSnapshot | null;
  weatherLoading: boolean;
  weatherError: string;
  onFetchWeather: (location: string) => void;
  alerts: EarlyWarningAlert[];
  onToggleAlertAck: (alertId: string, acknowledged: boolean) => void;
}

const QUICK_LOCATIONS = ['Nashik', 'Pune', 'Thanjavur', 'Coimbatore', 'Fresno', 'Nagpur'];

export function EarlyWarningWeather({
  weather,
  weatherLoading,
  weatherError,
  onFetchWeather,
  alerts,
  onToggleAlertAck,
}: EarlyWarningWeatherProps) {
  const [locationInput, setLocationInput] = useState(weather?.location || 'Nashik');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (locationInput.trim()) {
      onFetchWeather(locationInput.trim());
    }
  };

  const filteredAlerts = alerts.filter((a) =>
    riskFilter === 'All' ? true : a.riskLevel === riskFilter
  );

  const riskCount = {
    High: alerts.filter((a) => a.riskLevel === 'High' && !a.acknowledged).length,
    Medium: alerts.filter((a) => a.riskLevel === 'Medium' && !a.acknowledged).length,
    Low: alerts.filter((a) => a.riskLevel === 'Low' && !a.acknowledged).length,
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-[#DCE6D5] pb-6">
        <p className="text-xs font-medium text-[#15803D]">
          Meteorological Risk & Outbreak Advisories
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14261A] tracking-tight mt-1">
          Early Warning System & Weather Intelligence
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#35523D] max-w-2xl leading-relaxed">
          Combine live local temperature, relative humidity, and rainfall telemetry with recent leaf detections to assess fungal and bacterial disease pressure before outbreaks spread.
        </p>
      </div>

      {/* Weather Information Dashboard */}
      <div className="bg-white border border-[#DCE6D5] rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold text-[#14261A]">
                Weather Information Dashboard
              </h2>
              {weather && (
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${
                    weather.isSampleData
                      ? 'bg-[#FEFCE8] border-[#EAB308] text-[#854D0E]'
                      : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                  }`}
                >
                  {weather.isSampleData
                    ? 'Sample Weather Data (Offline Fallback)'
                    : 'Live Weather API (Open-Meteo)'}
                </span>
              )}
            </div>
            <p className="text-xs text-[#46604E] mt-1">
              Enter your town or farming district to evaluate weather-driven disease risk.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <MapPin
                className="w-4 h-4 text-[#46604E] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="Enter farm city or region..."
                aria-label="Farm location for weather lookup"
                className="pl-9 pr-3 py-2 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D] w-60"
              />
            </div>
            <button
              type="submit"
              disabled={weatherLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              {weatherLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Check Weather</span>
            </button>
          </form>
        </div>

        {/* Quick regions */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#46604E] font-medium">Quick Regions:</span>
          {QUICK_LOCATIONS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setLocationInput(city);
                onFetchWeather(city);
              }}
              className="px-2.5 py-1 rounded-md bg-[#F2F7EE] hover:bg-[#DCFCE7] border border-[#DCE6D5] text-[#14261A] font-medium transition-colors cursor-pointer"
            >
              {city}
            </button>
          ))}
        </div>

        {weatherError && (
          <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
            {weatherError}
          </div>
        )}

        {weather && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-[#46604E]">
                  <Thermometer className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Temperature</span>
                </div>
                <div className="mt-2 font-mono text-2xl font-bold text-[#14261A] tabular-nums">
                  {weather.temperatureC.toFixed(1)}°C
                </div>
                <div className="mt-1 text-xs text-[#46604E]">Current air temp</div>
              </div>

              <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-[#46604E]">
                  <Droplets className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Humidity</span>
                </div>
                <div className="mt-2 font-mono text-2xl font-bold text-[#14261A] tabular-nums">
                  {weather.humidityPct}%
                </div>
                <div className="mt-1 text-xs text-[#46604E]">Relative humidity</div>
              </div>

              <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-[#46604E]">
                  <CloudRain className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Rainfall</span>
                </div>
                <div className="mt-2 font-mono text-2xl font-bold text-[#14261A] tabular-nums">
                  {weather.rainfallMm} mm
                </div>
                <div className="mt-1 text-xs text-[#46604E]">Precipitation</div>
              </div>

              <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-[#46604E]">
                  <Wind className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Conditions</span>
                </div>
                <div className="mt-2 text-sm font-bold text-[#14261A] leading-snug">
                  {weather.condition}
                </div>
                <div className="mt-1 font-mono text-xs text-[#46604E] tabular-nums">
                  Wind {weather.windSpeedKmh} km/h
                </div>
              </div>

              <div className="col-span-2 sm:col-span-4 bg-[#F2F7EE] border border-[#DCE6D5] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#35523D]">
                <span>
                  Station: <strong className="text-[#14261A]">{weather.resolvedName}</strong>
                </span>
                <span className="font-mono tabular-nums">
                  Coordinates: {weather.latitude.toFixed(2)}, {weather.longitude.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Disease Risk Based on Weather */}
            <div
              className={`lg:col-span-5 rounded-xl border p-5 flex flex-col justify-between space-y-4 ${
                weather.diseaseRisk === 'High'
                  ? 'bg-[#FEF2F2] border-[#FECACA]'
                  : weather.diseaseRisk === 'Medium'
                    ? 'bg-[#FEFCE8] border-[#EFE6A5]'
                    : 'bg-[#F0FDF4] border-[#BBF7D0]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#35523D]">
                    Weather-Based Disease Risk
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-bold bg-white ${
                      weather.diseaseRisk === 'High'
                        ? 'text-[#991B1B] border-[#FECACA]'
                        : weather.diseaseRisk === 'Medium'
                          ? 'text-[#854D0E] border-[#FDE047]'
                          : 'text-[#166534] border-[#BBF7D0]'
                    }`}
                  >
                    {weather.diseaseRisk === 'High' ? (
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : weather.diseaseRisk === 'Medium' ? (
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{weather.diseaseRisk} Risk</span>
                  </span>
                </div>
                <p className="text-sm text-[#14261A] leading-relaxed">{weather.riskSummary}</p>
              </div>

              <div className="pt-3 border-t border-black/10 space-y-1.5">
                <div className="text-xs font-semibold text-[#14261A]">
                  Preventive Recommendations:
                </div>
                {weather.preventiveGuidance.map((tip, i) => (
                  <p key={i} className="text-xs text-[#35523D] leading-relaxed">
                    • {tip}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Early Warning System Alerts */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14261A]">
              Active Early Warning Notifications
            </h2>
            <p className="text-xs text-[#46604E] mt-1 font-mono tabular-nums">
              Unacknowledged: {riskCount.High} High · {riskCount.Medium} Medium · {riskCount.Low} Low
            </p>
          </div>

          {/* Interactive Risk Filter Controls */}
          <div className="flex items-center gap-1 p-1 bg-[#F2F7EE] border border-[#DCE6D5] rounded-lg self-start">
            {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setRiskFilter(level)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  riskFilter === level
                    ? 'bg-white text-[#14261A] shadow-xs border border-[#DCE6D5]'
                    : 'text-[#46604E] hover:text-[#14261A]'
                }`}
              >
                {level === 'All' ? 'All Alerts' : `${level} Risk`}
              </button>
            ))}
          </div>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="bg-white border border-[#DCE6D5] rounded-xl p-8 text-center text-sm text-[#46604E]">
            No early warning notifications match the selected risk filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredAlerts.map((alert) => {
              const cardStyle =
                alert.riskLevel === 'High'
                  ? 'bg-[#FEF2F2] border-[#FECACA]'
                  : alert.riskLevel === 'Medium'
                    ? 'bg-[#FEFCE8] border-[#EFE6A5]'
                    : 'bg-white border-[#DCE6D5]';
              const badgeStyle =
                alert.riskLevel === 'High'
                  ? 'text-[#991B1B] border-[#FECACA]'
                  : alert.riskLevel === 'Medium'
                    ? 'text-[#854D0E] border-[#FDE047]'
                    : 'text-[#166534] border-[#BBF7D0]';

              return (
                <article
                  key={alert.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between space-y-4 ${cardStyle} ${
                    alert.acknowledged ? 'opacity-75' : ''
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-[#46604E]">
                        {alert.cropName} · {alert.triggerType}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded border bg-white ${badgeStyle}`}
                      >
                        {alert.riskLevel} Risk
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#14261A]">
                      {alert.title}
                    </h3>
                    <p className="text-sm text-[#35523D] leading-relaxed">{alert.message}</p>

                    <div className="bg-white/85 border border-[#DCE6D5] rounded-lg p-3 text-xs text-[#14261A]">
                      <span className="font-semibold">Preventive Action: </span>
                      {alert.recommendation}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-[#46604E]">
                      {alert.location} ·{' '}
                      <span className="font-mono tabular-nums">
                        {new Date(alert.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleAlertAck(alert.id, !alert.acknowledged)}
                      className={`px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                        alert.acknowledged
                          ? 'bg-white border-[#DCE6D5] text-[#46604E]'
                          : 'bg-[#15803D] border-[#15803D] text-white hover:bg-[#166534]'
                      }`}
                    >
                      {alert.acknowledged ? 'Reviewed (Undo)' : 'Acknowledge Warning'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
