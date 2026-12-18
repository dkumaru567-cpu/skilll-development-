import React from 'react';
import {
  Loader2,
  MapPin,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AreaType,
  CleanupFormInput,
  FormValidationErrors,
  SavedCleanupRecord,
} from '../types/cleanup';
import { AREA_TYPE_OPTIONS, getAreaLabel } from '../utils/cleanupLogic';

interface PlannerFormProps {
  form: CleanupFormInput;
  errors: FormValidationErrors;
  isGenerating: boolean;
  savedDrives: SavedCleanupRecord[];
  activeDriveId: string | null;
  onChangeField: <K extends keyof CleanupFormInput>(
    field: K,
    value: CleanupFormInput[K]
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
  onLoadSample: () => void;
  onSelectSavedDrive: (id: string) => void;
  onDeleteSavedDrive: (id: string) => void;
}

export const PlannerForm: React.FC<PlannerFormProps> = ({
  form,
  errors,
  isGenerating,
  savedDrives,
  activeDriveId,
  onChangeField,
  onSubmit,
  onLoadSample,
  onSelectSavedDrive,
  onDeleteSavedDrive,
}) => {
  return (
    <section id="planner" className="py-12 sm:py-16 no-print">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[26px] border border-[#0B3D2E]/12 bg-white/85 p-6 shadow-xl shadow-[#0B3D2E]/5 backdrop-blur-xl dark:border-[#D1FAE5]/12 dark:bg-[#0B2920]/85 dark:shadow-black/35 sm:p-10">
          {/* Subtle corner organic gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-bl from-[#22C55E]/15 via-[#D1FAE5]/30 to-transparent blur-2xl dark:from-[#22C55E]/10 dark:via-[#0B3D2E]/40"
          />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0B3D2E]/70 dark:text-[#A7F3D0]">
                Drive Configuration
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#0B3D2E] dark:text-[#F0FDF4] sm:text-3xl text-balance">
                Plan Your Neighborhood Clean-Up
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#0B3D2E]/75 dark:text-[#D1FAE5]/80">
                Fill in your drive logistics below. CleanSweep uses AI to tailor
                your checklist, safety gear totals, zone route, roles, and hazard
                briefing.
              </p>
            </div>

            <button
              type="button"
              onClick={onLoadSample}
              disabled={isGenerating}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#0B3D2E]/15 bg-[#F8FAF7] px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] transition-colors hover:bg-[#D1FAE5]/60 disabled:opacity-50 dark:border-[#D1FAE5]/20 dark:bg-[#061A14] dark:text-[#ECFDF5] dark:hover:bg-[#123D30] cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
              <span>Load Sample Drive</span>
            </button>
          </div>

          {/* Saved Drives Switcher */}
          {savedDrives.length > 0 && (
            <div className="relative mt-6 border-t border-[#0B3D2E]/10 pt-5 dark:border-[#D1FAE5]/10">
              <p className="text-xs font-semibold text-[#0B3D2E]/70 dark:text-[#A7F3D0]">
                Saved Plans ({savedDrives.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {savedDrives.map((record) => {
                  const isActive = record.id === activeDriveId;
                  return (
                    <div
                      key={record.id}
                      className={`inline-flex max-w-full items-center rounded-xl border transition-colors ${
                        isActive
                          ? 'border-[#22C55E] bg-[#D1FAE5]/70 text-[#0B3D2E] dark:border-[#22C55E] dark:bg-[#22C55E]/20 dark:text-white'
                          : 'border-[#0B3D2E]/12 bg-[#F8FAF7]/80 text-[#0B3D2E]/80 hover:bg-[#D1FAE5]/40 dark:border-[#D1FAE5]/15 dark:bg-[#061A14]/70 dark:text-[#D1FAE5]/85 dark:hover:bg-[#123D30]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSavedDrive(record.id)}
                        className="min-w-0 flex-1 truncate px-3.5 py-2 text-left text-xs font-semibold cursor-pointer min-h-[38px]"
                      >
                        {record.form.driveName}{' '}
                        <span className="font-normal opacity-75">
                          · {getAreaLabel(record.form.areaType)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedDrive(record.id)}
                        aria-label={`Delete saved plan ${record.form.driveName}`}
                        className="mr-1.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#0B3D2E]/60 hover:bg-red-500/15 hover:text-red-700 dark:text-[#D1FAE5]/60 dark:hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Form Grid */}
          <form onSubmit={onSubmit} noValidate className="relative mt-7 space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* Drive Name */}
              <div className="lg:col-span-2">
                <div className="relative">
                  <input
                    id="drive-name"
                    type="text"
                    placeholder=" "
                    value={form.driveName}
                    onChange={(e) => onChangeField('driveName', e.target.value)}
                    aria-invalid={Boolean(errors.driveName)}
                    aria-describedby={errors.driveName ? 'drive-name-err' : undefined}
                    className={`peer w-full rounded-2xl border bg-[#F8FAF7]/80 px-4 pt-6 pb-2.5 text-sm font-medium text-[#0B3D2E] outline-none transition-colors placeholder-transparent dark:bg-[#061A14]/75 dark:text-[#ECFDF5] ${
                      errors.driveName
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
                        : 'border-[#0B3D2E]/18 focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 dark:border-[#D1FAE5]/20 dark:focus:border-[#22C55E]'
                    }`}
                  />
                  <label
                    htmlFor="drive-name"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-semibold text-[#0B3D2E]/70 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-[#0B3D2E] dark:text-[#A7F3D0]/80 dark:peer-focus:text-[#4ADE80]"
                  >
                    Drive Name (e.g., Oakwood Creek Morning Sweep)
                  </label>
                </div>
                {errors.driveName && (
                  <p id="drive-name-err" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.driveName}
                  </p>
                )}
              </div>

              {/* Area Type */}
              <div>
                <div className="relative">
                  <select
                    id="area-type"
                    value={form.areaType}
                    onChange={(e) =>
                      onChangeField('areaType', e.target.value as AreaType)
                    }
                    className="w-full appearance-none rounded-2xl border border-[#0B3D2E]/18 bg-[#F8FAF7]/80 px-4 pt-6 pb-2.5 text-sm font-medium text-[#0B3D2E] outline-none transition-colors focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 dark:border-[#D1FAE5]/20 dark:bg-[#061A14]/75 dark:text-[#ECFDF5] dark:focus:border-[#22C55E]"
                  >
                    {AREA_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <label
                    htmlFor="area-type"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-semibold text-[#0B3D2E]/70 dark:text-[#A7F3D0]/80"
                  >
                    Area Type
                  </label>
                </div>
              </div>

              {/* Location */}
              <div className="lg:col-span-2">
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-4 right-4 h-4 w-4 text-[#0B3D2E]/45 dark:text-[#D1FAE5]/45"
                    aria-hidden="true"
                  />
                  <input
                    id="drive-location"
                    type="text"
                    placeholder=" "
                    value={form.location}
                    onChange={(e) => onChangeField('location', e.target.value)}
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={errors.location ? 'drive-location-err' : undefined}
                    className={`peer w-full rounded-2xl border bg-[#F8FAF7]/80 pr-10 pl-4 pt-6 pb-2.5 text-sm font-medium text-[#0B3D2E] outline-none transition-colors placeholder-transparent dark:bg-[#061A14]/75 dark:text-[#ECFDF5] ${
                      errors.location
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
                        : 'border-[#0B3D2E]/18 focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 dark:border-[#D1FAE5]/20 dark:focus:border-[#22C55E]'
                    }`}
                  />
                  <label
                    htmlFor="drive-location"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-semibold text-[#0B3D2E]/70 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-[#0B3D2E] dark:text-[#A7F3D0]/80 dark:peer-focus:text-[#4ADE80]"
                  >
                    Meeting Point / Neighborhood Location
                  </label>
                </div>
                {errors.location && (
                  <p id="drive-location-err" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.location}
                  </p>
                )}
              </div>

              {/* Volunteers */}
              <div>
                <div className="relative">
                  <Users
                    className="pointer-events-none absolute top-4 right-4 h-4 w-4 text-[#0B3D2E]/45 dark:text-[#D1FAE5]/45"
                    aria-hidden="true"
                  />
                  <input
                    id="drive-volunteers"
                    type="number"
                    min={2}
                    max={500}
                    placeholder=" "
                    value={Number.isNaN(form.volunteers) ? '' : form.volunteers}
                    onChange={(e) =>
                      onChangeField(
                        'volunteers',
                        e.target.value === '' ? 0 : parseInt(e.target.value, 10)
                      )
                    }
                    aria-invalid={Boolean(errors.volunteers)}
                    aria-describedby={errors.volunteers ? 'drive-volunteers-err' : undefined}
                    className={`peer w-full rounded-2xl border bg-[#F8FAF7]/80 pr-10 pl-4 pt-6 pb-2.5 text-sm font-medium text-[#0B3D2E] outline-none transition-colors tabular-nums placeholder-transparent dark:bg-[#061A14]/75 dark:text-[#ECFDF5] ${
                      errors.volunteers
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
                        : 'border-[#0B3D2E]/18 focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 dark:border-[#D1FAE5]/20 dark:focus:border-[#22C55E]'
                    }`}
                  />
                  <label
                    htmlFor="drive-volunteers"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-semibold text-[#0B3D2E]/70 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-[#0B3D2E] dark:text-[#A7F3D0]/80 dark:peer-focus:text-[#4ADE80]"
                  >
                    Number of Volunteers
                  </label>
                </div>
                {errors.volunteers && (
                  <p id="drive-volunteers-err" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.volunteers}
                  </p>
                )}
              </div>

              {/* Date */}
              <div>
                <div className="relative">
                  <input
                    id="drive-date"
                    type="date"
                    value={form.date}
                    onChange={(e) => onChangeField('date', e.target.value)}
                    aria-invalid={Boolean(errors.date)}
                    aria-describedby={errors.date ? 'drive-date-err' : undefined}
                    className={`w-full rounded-2xl border bg-[#F8FAF7]/80 px-4 pt-6 pb-2.5 text-sm font-medium text-[#0B3D2E] outline-none transition-colors tabular-nums dark:bg-[#061A14]/75 dark:text-[#ECFDF5] ${
                      errors.date
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
                        : 'border-[#0B3D2E]/18 focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 dark:border-[#D1FAE5]/20 dark:focus:border-[#22C55E]'
                    }`}
                  />
                  <label
                    htmlFor="drive-date"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-semibold text-[#0B3D2E]/70 dark:text-[#A7F3D0]/80"
                  >
                    Date
                  </label>
                </div>
                {errors.date && (
                  <p id="drive-date-err" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.date}
                  </p>
                )}
              </div>

              {/* Time */}
              <div>
                <div className="relative">
                  <input
                    id="drive-time"
                    type="time"
                    value={form.time}
                    onChange={(e) => onChangeField('time', e.target.value)}
                    aria-invalid={Boolean(errors.time)}
                    aria-describedby={errors.time ? 'drive-time-err' : undefined}
                    className={`w-full rounded-2xl border bg-[#F8FAF7]/80 px-4 pt-6 pb-2.5 text-sm font-medium text-[#0B3D2E] outline-none transition-colors tabular-nums dark:bg-[#061A14]/75 dark:text-[#ECFDF5] ${
                      errors.time
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
                        : 'border-[#0B3D2E]/18 focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 dark:border-[#D1FAE5]/20 dark:focus:border-[#22C55E]'
                    }`}
                  />
                  <label
                    htmlFor="drive-time"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-semibold text-[#0B3D2E]/70 dark:text-[#A7F3D0]/80"
                  >
                    Start Time
                  </label>
                </div>
                {errors.time && (
                  <p id="drive-time-err" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.time}
                  </p>
                )}
              </div>

              {/* Duration */}
              <div>
                <div className="relative">
                  <input
                    id="drive-duration"
                    type="number"
                    min={0.5}
                    max={12}
                    step={0.5}
                    placeholder=" "
                    value={Number.isNaN(form.durationHours) ? '' : form.durationHours}
                    onChange={(e) =>
                      onChangeField(
                        'durationHours',
                        e.target.value === '' ? 0 : parseFloat(e.target.value)
                      )
                    }
                    aria-invalid={Boolean(errors.durationHours)}
                    aria-describedby={errors.durationHours ? 'drive-duration-err' : undefined}
                    className={`peer w-full rounded-2xl border bg-[#F8FAF7]/80 px-4 pt-6 pb-2.5 text-sm font-medium text-[#0B3D2E] outline-none transition-colors tabular-nums placeholder-transparent dark:bg-[#061A14]/75 dark:text-[#ECFDF5] ${
                      errors.durationHours
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
                        : 'border-[#0B3D2E]/18 focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 dark:border-[#D1FAE5]/20 dark:focus:border-[#22C55E]'
                    }`}
                  />
                  <label
                    htmlFor="drive-duration"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-semibold text-[#0B3D2E]/70 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-[#0B3D2E] dark:text-[#A7F3D0]/80 dark:peer-focus:text-[#4ADE80]"
                  >
                    Duration (Hours)
                  </label>
                </div>
                {errors.durationHours && (
                  <p id="drive-duration-err" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.durationHours}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#0B3D2E]/65 dark:text-[#D1FAE5]/70">
                Your generated plan and checklist ticks are saved automatically in
                your browser.
              </p>

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#0B3D2E] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#22C55E]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0E4D3A] hover:shadow-xl hover:shadow-[#22C55E]/30 disabled:cursor-not-allowed disabled:opacity-65 dark:bg-[#22C55E] dark:text-[#061A14] dark:hover:bg-[#34D399] cursor-pointer whitespace-nowrap shrink-0 min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Generating Plan...</span>
                  </>
                ) : (
                  <span>Generate Clean-Up Plan</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
