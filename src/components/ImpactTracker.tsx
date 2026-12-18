import React from 'react';
import { Leaf, RotateCcw } from 'lucide-react';
import type { WasteImpactInput } from '../types/cleanup';
import { calculateWasteImpact } from '../utils/cleanupLogic';

interface ImpactTrackerProps {
  impact: WasteImpactInput;
  onChangeImpact: (next: WasteImpactInput) => void;
}

export const ImpactTracker: React.FC<ImpactTrackerProps> = ({
  impact,
  onChangeImpact,
}) => {
  const summary = calculateWasteImpact(impact);

  const radius = 66;
  const circumference = 2 * Math.PI * radius;

  // Build SVG donut arc segments cleanly
  let accumulatedFraction = 0;
  const arcs = summary.segments.map((seg) => {
    const fraction = summary.totalKg > 0 ? seg.kg / summary.totalKg : 0;
    const strokeLength = fraction * circumference;
    const offset = -accumulatedFraction * circumference;
    accumulatedFraction += fraction;
    return {
      ...seg,
      strokeLength,
      offset,
    };
  });

  const handleWeightChange = (field: keyof WasteImpactInput, raw: string) => {
    const parsed = raw === '' ? 0 : Math.max(0, parseFloat(raw));
    onChangeImpact({
      ...impact,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    });
  };

  const bumpWeight = (field: keyof WasteImpactInput, delta: number) => {
    onChangeImpact({
      ...impact,
      [field]: Math.round((impact[field] + delta) * 10) / 10,
    });
  };

  return (
    <section id="impact" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[26px] border border-[#0B3D2E]/12 bg-white/85 p-6 shadow-xl shadow-[#0B3D2E]/5 backdrop-blur-xl dark:border-[#D1FAE5]/12 dark:bg-[#0B2920]/85 dark:shadow-black/35 sm:p-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0B3D2E]/70 dark:text-[#A7F3D0]">
                Post-Drive Waste Audit
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#0B3D2E] dark:text-[#F0FDF4] sm:text-3xl">
                Community Impact Tracker
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#0B3D2E]/75 dark:text-[#D1FAE5]/80">
                Enter the final weights of sorted wet, dry, and electronic waste
                to calculate your neighborhood’s landfill diversion.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onChangeImpact({ wetKg: 0, dryKg: 0, eWasteKg: 0 })}
              className="no-print inline-flex items-center gap-2 self-start rounded-xl border border-[#0B3D2E]/15 bg-[#F8FAF7] px-4 py-2 text-xs font-semibold text-[#0B3D2E] hover:bg-[#D1FAE5]/60 dark:border-[#D1FAE5]/20 dark:bg-[#061A14] dark:text-[#ECFDF5] dark:hover:bg-[#123D30] cursor-pointer min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Weights</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Inputs Column */}
            <div className="space-y-4 lg:col-span-6">
              {[
                {
                  key: 'wetKg' as const,
                  id: 'impact-wet',
                  label: 'Wet & Compostable Waste (kg)',
                  colorDot: 'bg-[#22C55E]',
                  hint: 'Organic leaf litter, food scraps, garden trimmings',
                },
                {
                  key: 'dryKg' as const,
                  id: 'impact-dry',
                  label: 'Dry Recyclables (kg)',
                  colorDot: 'bg-[#14B8A6]',
                  hint: 'PET bottles, cans, clean cardboard, glass',
                },
                {
                  key: 'eWasteKg' as const,
                  id: 'impact-ewaste',
                  label: 'E-Waste & Batteries (kg)',
                  colorDot: 'bg-[#FBBF24]',
                  hint: 'Cables, discarded electronics, loose cells',
                },
              ].map((stream) => (
                <div
                  key={stream.key}
                  className="rounded-2xl border border-[#0B3D2E]/10 bg-[#F8FAF7]/80 p-4 dark:border-[#D1FAE5]/10 dark:bg-[#061A14]/70"
                >
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor={stream.id}
                      className="flex items-center gap-2 text-sm font-bold text-[#0B3D2E] dark:text-white"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-3 w-3 rounded-sm ${stream.colorDot}`}
                      />
                      <span>{stream.label}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => bumpWeight(stream.key, 5)}
                      className="no-print rounded-lg border border-[#0B3D2E]/15 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B3D2E] hover:bg-[#D1FAE5]/60 dark:border-[#D1FAE5]/20 dark:bg-[#0B2920] dark:text-[#ECFDF5] cursor-pointer"
                    >
                      +5 kg
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-[#0B3D2E]/65 dark:text-[#D1FAE5]/70">
                    {stream.hint}
                  </p>
                  <input
                    id={stream.id}
                    type="number"
                    min={0}
                    step={0.5}
                    value={impact[stream.key] === 0 ? '' : impact[stream.key]}
                    placeholder="0"
                    onChange={(e) => handleWeightChange(stream.key, e.target.value)}
                    className="mt-3 w-full rounded-xl border border-[#0B3D2E]/15 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-[#0B3D2E] outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 tabular-nums dark:border-[#D1FAE5]/20 dark:bg-[#0B2920] dark:text-white"
                  />
                </div>
              ))}
            </div>

            {/* Donut Chart & Eco Summary Column */}
            <div className="flex flex-col items-center rounded-[22px] border border-[#0B3D2E]/10 bg-[#F8FAF7]/80 p-6 dark:border-[#D1FAE5]/10 dark:bg-[#061A14]/70 lg:col-span-6">
              <div className="relative flex h-52 w-52 items-center justify-center">
                <svg
                  className="h-52 w-52 -rotate-90"
                  viewBox="0 0 180 180"
                  role="img"
                  aria-label={`Waste breakdown donut chart totaling ${summary.totalKg} kilograms`}
                >
                  <circle
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="22"
                    className="text-[#D1FAE5]/70 dark:text-[#0B3D2E]"
                  />
                  {summary.totalKg > 0 &&
                    arcs.map((arc) =>
                      arc.kg > 0 ? (
                        <circle
                          key={arc.key}
                          cx="90"
                          cy="90"
                          r={radius}
                          fill="none"
                          stroke={arc.color}
                          strokeWidth="22"
                          strokeDasharray={`${arc.strokeLength} ${circumference}`}
                          strokeDashoffset={arc.offset}
                          className="transition-all duration-500 ease-out"
                        />
                      ) : null
                    )}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-3xl font-extrabold text-[#0B3D2E] dark:text-white tabular-nums">
                    {summary.totalKg} kg
                  </span>
                  <span className="text-xs font-medium text-[#0B3D2E]/65 dark:text-[#A7F3D0]/80">
                    Total Sorted
                  </span>
                </div>
              </div>

              {/* Legend */}
              <div className="mt-5 grid w-full grid-cols-3 gap-2 text-center">
                {summary.segments.map((seg) => (
                  <div
                    key={seg.key}
                    className="rounded-xl border border-[#0B3D2E]/8 bg-white/80 px-2.5 py-2.5 dark:border-[#D1FAE5]/10 dark:bg-[#0B2920]/70"
                  >
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#0B3D2E]/80 dark:text-[#D1FAE5]">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate">
                        {seg.key === 'wet'
                          ? 'Wet'
                          : seg.key === 'dry'
                            ? 'Dry'
                            : 'E-Waste'}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs font-bold text-[#0B3D2E] dark:text-white tabular-nums">
                      {seg.kg} kg ({seg.percentage}%)
                    </p>
                  </div>
                ))}
              </div>

              {/* Eco Impact Message */}
              <div className="mt-5 flex w-full items-start gap-3 rounded-2xl bg-[#D1FAE5]/65 p-4 text-left text-sm text-[#0B3D2E] dark:bg-[#22C55E]/15 dark:text-[#ECFDF5]">
                <Leaf
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A] dark:text-[#4ADE80]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold leading-relaxed">
                    {summary.ecoMessage}
                  </p>
                  {summary.totalKg > 0 && (
                    <p className="mt-1 font-mono text-xs opacity-80 tabular-nums">
                      Estimated CO2e avoided: {summary.co2AvoidedKg} kg · ~
                      {summary.bagsEquivalent} full sacks
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
