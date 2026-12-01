import { ArrowRight, CloudRain, ShieldAlert, Sprout, Thermometer } from 'lucide-react';
import { SUPPORTED_CROPS } from '../data/agronomyData';
import type { AppPage, DetectionRecord, EarlyWarningAlert, WeatherSnapshot } from '../types';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  scans: DetectionRecord[];
  alerts: EarlyWarningAlert[];
  weather: WeatherSnapshot | null;
  onNavigate: (page: AppPage) => void;
  onSelectCropGuide: (crop: string) => void;
}

export function HomePage({
  scans,
  alerts,
  weather,
  onNavigate,
  onSelectCropGuide,
}: HomePageProps) {
  const activeAlerts = alerts.filter((a) => !a.acknowledged).slice(0, 2);

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="border-b border-[#DCE6D5] bg-gradient-to-b from-[#FAFDF7] via-[#F2F7EE] to-[#FEFCE8]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#15803D]">
                  Detect Early, Protect Crops, Save Agriculture.
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#14261A] tracking-tight leading-[1.08] text-balance">
                  AI-Based Crop Disease Detection and Early Warning System
                </h1>
              </div>

              <p className="text-base text-[#35523D] leading-relaxed max-w-xl">
                Upload a photograph of any crop leaf to screen for fungal, bacterial, and viral plant diseases within seconds. Combine visual AI pathology diagnostics with live weather risk tracking to act before outbreaks spread across your fields.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('detect')}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#DCE6D5] hover:border-[#15803D] text-[#14261A] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Farmer Dashboard</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-[#DCE6D5] bg-white">
                <SafeImage
                  src="/src/assets/images/hero_crop_field_1796100030706.jpg"
                  alt="Sunlit green agricultural crop rows at morning hour"
                  className="w-full h-full object-cover"
                  fallbackTitle="Sustainable Precision Farmland"
                />
              </div>
            </div>
          </div>

          {/* 4-column Summary Strip */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DCE6D5] rounded-xl p-5">
              <div className="text-xs font-medium text-[#46604E]">Total Crop Scans Logged</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-[#14261A] tabular-nums">
                {scans.length}
              </div>
              <div className="mt-1 text-xs text-[#35523D]">Leaf diagnostics in farm ledger</div>
            </div>

            <div className="bg-white border border-[#DCE6D5] rounded-xl p-5">
              <div className="text-xs font-medium text-[#46604E]">Supported Crop Species</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-[#15803D] tabular-nums">
                {SUPPORTED_CROPS.length} Major Crops
              </div>
              <div className="mt-1 text-xs text-[#35523D]">Tomato, Potato, Rice, Maize & more</div>
            </div>

            <div className="bg-[#FEFCE8] border border-[#EFE6A5] rounded-xl p-5">
              <div className="text-xs font-medium text-[#715D16]">Active Early Warnings</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-[#854D0E] tabular-nums">
                {alerts.filter((a) => !a.acknowledged).length} Alerts
              </div>
              <div className="mt-1 text-xs text-[#594A17]">Weather & pathogen risk advisories</div>
            </div>

            <div className="bg-white border border-[#DCE6D5] rounded-xl p-5">
              <div className="text-xs font-medium text-[#46604E]">Pathology Framework</div>
              <div className="mt-1.5 font-display text-xl font-bold text-[#14261A]">
                PlantVillage CNN
              </div>
              <div className="mt-1 text-xs text-[#35523D]">Vision preprocessing & classification</div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Workflow Capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14261A] tracking-tight text-balance">
            How Early Leaf Screening Protects Field Yield
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#35523D] leading-relaxed">
            Every stage connects field image capture with agronomic decision support so farmers intervene early and reduce unnecessary chemical spraying.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              num: '01.',
              title: 'Leaf Image Capture',
              body: 'Upload JPG, JPEG, or PNG photos captured directly from the field with instant visual preview.',
              actionLabel: 'Upload Leaf Photo',
              target: 'detect' as AppPage,
              tint: 'bg-white',
            },
            {
              num: '02.',
              title: 'AI Disease Classification',
              body: 'Computer vision evaluates lesion morphology, chlorosis halos, and texture against PlantVillage pathology classes.',
              actionLabel: 'Run AI Scan',
              target: 'detect' as AppPage,
              tint: 'bg-[#F2F7EE]',
            },
            {
              num: '03.',
              title: 'Pathology & Treatment',
              body: 'Receive structured disease severity, root causes, prevention protocols, and targeted treatment options.',
              actionLabel: 'Browse History',
              target: 'history' as AppPage,
              tint: 'bg-white',
            },
            {
              num: '04.',
              title: 'Weather Early Warnings',
              body: 'Combine temperature, humidity, and rainfall telemetry with recent detections to flag outbreak risk early.',
              actionLabel: 'Check Warnings',
              target: 'warnings' as AppPage,
              tint: 'bg-[#FEFCE8]',
            },
          ].map((step) => (
            <div
              key={step.num}
              className={`${step.tint} border border-[#DCE6D5] rounded-xl p-6 flex flex-col justify-between space-y-5`}
            >
              <div>
                <div className="font-mono text-sm font-semibold text-[#15803D]">{step.num}</div>
                <h3 className="font-display text-lg font-bold text-[#14261A] mt-2">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-[#35523D] leading-relaxed">{step.body}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(step.target)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#166534] hover:underline underline-offset-4 cursor-pointer self-start"
              >
                <span>{step.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Live Weather & Active Early Warning Snapshot */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white border border-[#DCE6D5] rounded-xl p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[#14261A]">
                  Field Weather & Risk Snapshot
                </h2>
                {weather && (
                  <span className="text-xs font-medium text-[#46604E]">
                    {weather.isSampleData ? 'Sample Weather Data' : 'Live Weather API'}
                  </span>
                )}
              </div>

              {weather ? (
                <div className="mt-4 space-y-4">
                  <div className="text-sm font-medium text-[#35523D]">
                    {weather.resolvedName} · {weather.condition}
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg p-3">
                      <div className="flex items-center gap-1 text-xs text-[#46604E]">
                        <Thermometer className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                        <span>Temp</span>
                      </div>
                      <div className="mt-1 font-mono text-lg font-bold text-[#14261A] tabular-nums">
                        {weather.temperatureC.toFixed(1)}°C
                      </div>
                    </div>
                    <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg p-3">
                      <div className="text-xs text-[#46604E]">Humidity</div>
                      <div className="mt-1 font-mono text-lg font-bold text-[#14261A] tabular-nums">
                        {weather.humidityPct}%
                      </div>
                    </div>
                    <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg p-3">
                      <div className="flex items-center gap-1 text-xs text-[#46604E]">
                        <CloudRain className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                        <span>Rain</span>
                      </div>
                      <div className="mt-1 font-mono text-lg font-bold text-[#14261A] tabular-nums">
                        {weather.rainfallMm} mm
                      </div>
                    </div>
                  </div>
                  <div className="bg-[#FEFCE8] border border-[#EFE6A5] rounded-lg p-3.5">
                    <div className="text-xs font-semibold text-[#854D0E]">
                      Weather-Based Disease Risk: {weather.diseaseRisk}
                    </div>
                    <p className="mt-1 text-xs text-[#46401E] leading-relaxed">
                      {weather.riskSummary}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#46604E]">
                  Open the Weather & Early Warnings panel to query local temperature, humidity, and outbreak risk.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('warnings')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#166534] hover:underline underline-offset-4 cursor-pointer self-start"
            >
              <span>Open Weather & Early Warning System</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DCE6D5] rounded-xl p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[#14261A]">
                  Recent Early Warning Advisories
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('warnings')}
                  className="text-xs font-semibold text-[#15803D] hover:underline underline-offset-4 cursor-pointer"
                >
                  View All Alerts
                </button>
              </div>

              {activeAlerts.length === 0 ? (
                <div className="p-6 rounded-lg bg-[#F2F7EE] border border-[#DCE6D5] text-sm text-[#35523D]">
                  No unacknowledged disease warnings right now. All monitored blocks are stable.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`rounded-lg border p-4 ${
                        alert.riskLevel === 'High'
                          ? 'bg-[#FEF2F2] border-[#FECACA]'
                          : 'bg-[#FEFCE8] border-[#EFE6A5]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ShieldAlert
                            className={`w-4 h-4 shrink-0 ${
                              alert.riskLevel === 'High' ? 'text-[#B91C1C]' : 'text-[#A16207]'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-semibold text-[#14261A]">
                            {alert.title}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded border bg-white ${
                            alert.riskLevel === 'High'
                              ? 'text-[#991B1B] border-[#FECACA]'
                              : 'text-[#854D0E] border-[#FDE047]'
                          }`}
                        >
                          {alert.riskLevel} Risk
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#35523D] leading-relaxed">
                        {alert.message}
                      </p>
                      <div className="mt-2 text-xs text-[#46604E]">
                        Location: {alert.location} · Recommended: {alert.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Supported Crops Strip */}
            <div className="pt-4 border-t border-[#E6EEE0]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-[#35523D]">
                  Select a Crop for Health & Protection Recommendations
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('crops')}
                  className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                >
                  Crop Management
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUPPORTED_CROPS.map((crop) => (
                  <button
                    key={crop}
                    type="button"
                    onClick={() => onSelectCropGuide(crop)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F7EE] hover:bg-[#DCFCE7] border border-[#DCE6D5] text-xs font-semibold text-[#14261A] transition-colors cursor-pointer"
                  >
                    <Sprout className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                    <span>{crop}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Contact Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#DCE6D5] rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#DCE6D5] aspect-[4/3]">
              <SafeImage
                src="/src/assets/images/about_precision_agri_1796100031439.jpg"
                alt="Agronomist inspecting crop leaves in the field with a tablet"
                className="w-full h-full object-cover"
                fallbackTitle="Field Agronomy Inspection"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14261A] tracking-tight text-balance">
              Built to Help Farmers Catch Crop Disease Before Harvest Loss
            </h2>
            <p className="text-sm sm:text-base text-[#35523D] leading-relaxed">
              Plant pathogens can wipe out 20% to 40% of seasonal yield when symptoms go unrecognized in early stages. AgroGuard pairs leaf image analysis with PlantVillage disease knowledge and local weather risk models so farmers can act promptly and sustainably.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                About the Project
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 rounded-lg bg-[#FEFCE8] hover:bg-[#FEF9C3] border border-[#EFE6A5] text-[#14261A] text-sm font-semibold transition-colors cursor-pointer"
              >
                Contact Our Team
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
