import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, MapPin, Plus, ShieldCheck, Sprout, Trash2 } from 'lucide-react';
import { CROP_GUIDES, SUPPORTED_CROPS } from '../data/agronomyData';
import type { ManagedCrop, SupportedCropName } from '../types';

interface CropManagementProps {
  crops: ManagedCrop[];
  selectedCrop: SupportedCropName;
  onSelectCrop: (crop: SupportedCropName) => void;
  onAddCrop: (payload: {
    cropType: SupportedCropName;
    fieldName: string;
    location: string;
    areaAcres: number;
    growthStage: ManagedCrop['growthStage'];
    healthStatus: ManagedCrop['healthStatus'];
    notes: string;
  }) => Promise<void>;
  onDeleteCrop: (id: string) => Promise<void>;
  onOpenHistory: () => void;
}

export function CropManagement({
  crops,
  selectedCrop,
  onSelectCrop,
  onAddCrop,
  onDeleteCrop,
  onOpenHistory,
}: CropManagementProps) {
  const [farmerLocation, setFarmerLocation] = useState('Nashik, India');
  const [fieldName, setFieldName] = useState('');
  const [areaAcres, setAreaAcres] = useState('4.0');
  const [growthStage, setGrowthStage] = useState<ManagedCrop['growthStage']>('Vegetative');
  const [healthStatus, setHealthStatus] = useState<ManagedCrop['healthStatus']>('Optimal');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const guide = CROP_GUIDES[selectedCrop];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSavedNotice('');

    if (!farmerLocation.trim()) {
      setFormError('Please enter your farm or block location.');
      return;
    }

    setSaving(true);
    try {
      await onAddCrop({
        cropType: selectedCrop,
        fieldName: fieldName.trim() || `${selectedCrop} Field Plot`,
        location: farmerLocation.trim(),
        areaAcres: Number(areaAcres) || 2.5,
        growthStage,
        healthStatus,
        notes: notes.trim(),
      });
      setFieldName('');
      setNotes('');
      setSavedNotice(`${selectedCrop} field plot saved for ${farmerLocation.trim()}.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save crop plot.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header + History Sub-link */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[#DCE6D5] pb-6">
        <div>
          <p className="text-xs font-medium text-[#15803D]">
            Field Plot Registry & Agronomy Protection Playbooks
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14261A] tracking-tight mt-1">
            Crop Management
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenHistory}
          className="px-4 py-2 rounded-lg bg-[#F2F7EE] hover:bg-[#DCFCE7] border border-[#DCE6D5] text-sm font-semibold text-[#14261A] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          View Detection History
        </button>
      </div>

      {/* Crop Type Selector Tabs */}
      <div className="space-y-3">
        <div className="text-xs font-semibold text-[#35523D]">
          Select Crop Type to View Health Guidelines & Register Plots
        </div>
        <div className="flex flex-wrap gap-2">
          {SUPPORTED_CROPS.map((crop) => {
            const active = selectedCrop === crop;
            return (
              <button
                key={crop}
                type="button"
                onClick={() => onSelectCrop(crop)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#15803D] border-[#15803D] text-white'
                    : 'bg-white border-[#DCE6D5] text-[#14261A] hover:bg-[#F2F7EE]'
                }`}
              >
                <Sprout className="w-4 h-4" aria-hidden="true" />
                <span>{crop}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Crop Health Guide + Add Field Plot Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Agronomy Guide */}
        <div className="lg:col-span-7 bg-white border border-[#DCE6D5] rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6EEE0] pb-4">
            <div>
              <span className="text-xs italic text-[#46604E]">{guide.scientificName}</span>
              <h2 className="font-display text-2xl font-bold text-[#14261A] mt-0.5">
                {guide.crop} Health & Protection Guide
              </h2>
            </div>
            <div className="text-xs text-[#35523D] bg-[#F2F7EE] border border-[#DCE6D5] rounded-lg px-3 py-2 font-mono tabular-nums">
              Location Context: {farmerLocation || 'Not set'}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg p-4">
              <div className="text-xs text-[#46604E]">Optimal Temperature Range</div>
              <div className="mt-1 font-mono text-lg font-bold text-[#14261A] tabular-nums">
                {guide.optimalTempRange}
              </div>
            </div>
            <div className="bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg p-4">
              <div className="text-xs text-[#46604E]">Optimal Humidity Window</div>
              <div className="mt-1 font-mono text-lg font-bold text-[#14261A] tabular-nums">
                {guide.optimalHumidityRange}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#14261A]">Primary Diseases Monitored</h3>
            <p className="mt-1.5 text-sm text-[#35523D]">
              {guide.commonDiseases.join(' · ')}
            </p>
          </div>

          <div className="bg-[#FEFCE8] border border-[#EFE6A5] rounded-lg p-4">
            <h3 className="text-sm font-semibold text-[#14261A]">Field Scouting Focus</h3>
            <p className="mt-1 text-sm text-[#46401E] leading-relaxed">
              {guide.keyMonitoringFocus}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#14261A] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Crop Protection Recommendations</span>
            </h3>
            <ul className="mt-3 space-y-2.5">
              {guide.protectionRecommendations.map((rec, idx) => (
                <li key={idx} className="text-sm text-[#35523D] flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#15803D] mt-0.5 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Register Managed Plot Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#DCE6D5] rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-[#14261A]">
              Register {selectedCrop} Field Plot
            </h2>
            <p className="text-xs text-[#46604E] mt-1">
              Enter your location and field details to track crop health on your Farmer Dashboard.
            </p>
          </div>

          <div>
            <label
              htmlFor="crop-location"
              className="block text-xs font-semibold text-[#35523D] mb-1.5"
            >
              Farmer Location
            </label>
            <div className="relative">
              <MapPin
                className="w-4 h-4 text-[#46604E] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="crop-location"
                type="text"
                value={farmerLocation}
                onChange={(e) => setFarmerLocation(e.target.value)}
                placeholder="e.g. Nashik, India"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="crop-field-name"
              className="block text-xs font-semibold text-[#35523D] mb-1.5"
            >
              Plot / Block Name
            </label>
            <input
              id="crop-field-name"
              type="text"
              value={fieldName}
              onChange={(e) => setFieldName(e.target.value)}
              placeholder={`e.g. ${selectedCrop} Ridge Block B`}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="crop-area"
                className="block text-xs font-semibold text-[#35523D] mb-1.5"
              >
                Area (Acres)
              </label>
              <input
                id="crop-area"
                type="number"
                step="0.1"
                min="0.1"
                value={areaAcres}
                onChange={(e) => setAreaAcres(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
              />
            </div>

            <div>
              <label
                htmlFor="crop-stage"
                className="block text-xs font-semibold text-[#35523D] mb-1.5"
              >
                Growth Stage
              </label>
              <select
                id="crop-stage"
                value={growthStage}
                onChange={(e) =>
                  setGrowthStage(e.target.value as ManagedCrop['growthStage'])
                }
                className="w-full px-3 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
              >
                <option value="Seedling">Seedling</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Fruiting">Fruiting</option>
                <option value="Harvest Ready">Harvest Ready</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="crop-health"
              className="block text-xs font-semibold text-[#35523D] mb-1.5"
            >
              Current Field Health Status
            </label>
            <select
              id="crop-health"
              value={healthStatus}
              onChange={(e) =>
                setHealthStatus(e.target.value as ManagedCrop['healthStatus'])
              }
              className="w-full px-3 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
            >
              <option value="Optimal">Optimal</option>
              <option value="Watch">Watch (Preventive Monitoring)</option>
              <option value="At Risk">At Risk (Symptoms Observed)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="crop-notes"
              className="block text-xs font-semibold text-[#35523D] mb-1.5"
            >
              Field Notes (Optional)
            </label>
            <textarea
              id="crop-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Irrigation method, recent sprays, or scouting notes..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
            />
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {formError}
            </div>
          )}

          {savedNotice && (
            <div className="p-3 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#166534] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{savedNotice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Saving Plot...' : `Add ${selectedCrop} Plot`}</span>
          </button>
        </form>
      </div>

      {/* Managed Plots List */}
      <div className="bg-white border border-[#DCE6D5] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE6D5] flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#14261A]">
            Registered Farm Crop Plots ({crops.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE6D5] bg-[#FAFDF7] text-xs font-semibold text-[#46604E]">
                <th className="py-3 px-6">Crop & Field Name</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-right">Acres</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Health</th>
                <th className="py-3 px-6 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EEE0] text-sm">
              {crops.map((crop) => {
                const statusClass =
                  crop.healthStatus === 'Optimal'
                    ? 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]'
                    : crop.healthStatus === 'Watch'
                      ? 'bg-[#FEFCE8] text-[#854D0E] border-[#FDE047]'
                      : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]';
                return (
                  <tr
                    key={crop.id}
                    onClick={() => onSelectCrop(crop.cropType)}
                    className="hover:bg-[#FAFDF7] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-6">
                      <div className="font-semibold text-[#14261A]">
                        {crop.cropType} — {crop.fieldName}
                      </div>
                      {crop.notes && (
                        <div className="text-xs text-[#46604E] mt-0.5">{crop.notes}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#35523D]">{crop.location}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#14261A]">
                      {crop.areaAcres.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#35523D]">{crop.growthStage}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${statusClass}`}
                      >
                        {crop.healthStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void onDeleteCrop(crop.id);
                        }}
                        aria-label={`Remove ${crop.fieldName}`}
                        className="p-1.5 rounded-md text-[#46604E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
