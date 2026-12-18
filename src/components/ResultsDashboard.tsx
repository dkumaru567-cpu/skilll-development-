import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  ClipboardCheck,
  Copy,
  MapPin,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  CleanupFormInput,
  CleanupPlan,
  DashboardTab,
  TeamRole,
} from '../types/cleanup';
import {
  calculateChecklistProgress,
  formatWhatsAppInvite,
  getAreaLabel,
} from '../utils/cleanupLogic';

interface ResultsDashboardProps {
  plan: CleanupPlan | null;
  form: CleanupFormInput;
  isGenerating: boolean;
  errorMessage: string | null;
  onToggleChecklistItem: (itemId: string) => void;
  onRegenerate: () => void;
  onLoadSample: () => void;
  onJumpToPlanner: () => void;
  onDismissError: () => void;
}

const TABS: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
  {
    id: 'checklist',
    label: 'Volunteer Checklist',
    icon: <CheckSquare className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'gear',
    label: 'Safety Gear List',
    icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'route',
    label: 'Route Plan',
    icon: <MapPin className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'roles',
    label: 'Team Roles',
    icon: <Users className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'briefing',
    label: 'Safety Briefing',
    icon: <ShieldAlert className="h-4 w-4" aria-hidden="true" />,
  },
];

function roleBadgeStyle(tone: TeamRole['accentTone']): string {
  switch (tone) {
    case 'forest':
      return 'bg-[#0B3D2E] text-[#D1FAE5] dark:bg-[#22C55E] dark:text-[#061A14]';
    case 'leaf':
      return 'bg-[#22C55E] text-[#061A14]';
    case 'amber':
      return 'bg-[#FBBF24] text-[#0B3D2E]';
    case 'teal':
    default:
      return 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#061A14]';
  }
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  plan,
  form,
  isGenerating,
  errorMessage,
  onToggleChecklistItem,
  onRegenerate,
  onLoadSample,
  onJumpToPlanner,
  onDismissError,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('checklist');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const handleCopyInvite = async () => {
    if (!plan) return;
    const inviteText = formatWhatsAppInvite(form, plan);
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2400);
    } catch {
      setCopiedInvite(false);
    }
  };

  const handleCopyScript = async () => {
    if (!plan) return;
    try {
      await navigator.clipboard.writeText(plan.safetyBriefing.briefingScript);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2400);
    } catch {
      setCopiedScript(false);
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(index + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(index - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  };

  return (
    <section id="dashboard" className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-4 rounded-[22px] border border-red-300 bg-red-50/90 p-5 text-red-900 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-100 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">Could not generate plan</p>
                <p className="mt-0.5 text-sm opacity-90">{errorMessage}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onLoadSample}
                className="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#0B3D2E] border border-red-200 hover:bg-[#D1FAE5]/40 dark:bg-[#0B2920] dark:text-[#ECFDF5] dark:border-[#D1FAE5]/20 cursor-pointer min-h-[38px]"
              >
                Preview Sample Plan
              </button>
              <button
                type="button"
                onClick={onDismissError}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 dark:text-red-200 dark:hover:bg-red-900/40 cursor-pointer min-h-[38px]"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isGenerating && (
          <div
            aria-busy="true"
            aria-label="Generating cleanup plan"
            className="rounded-[26px] border border-[#0B3D2E]/12 bg-white/85 p-6 shadow-lg backdrop-blur-xl dark:border-[#D1FAE5]/12 dark:bg-[#0B2920]/85 sm:p-10"
          >
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#22C55E] border-t-transparent" />
              <p className="font-display text-base font-bold text-[#0B3D2E] dark:text-[#ECFDF5]">
                Building checklist, gear counts, route zones, and safety briefing...
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {TABS.map((t) => (
                <div
                  key={t.id}
                  className="h-11 animate-pulse rounded-xl bg-[#0B3D2E]/10 dark:bg-[#D1FAE5]/10"
                />
              ))}
            </div>

            <div className="mt-8 space-y-3">
              {[1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="h-14 animate-pulse rounded-2xl bg-[#0B3D2E]/8 dark:bg-[#D1FAE5]/8"
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isGenerating && !plan && (
          <div className="rounded-[26px] border border-dashed border-[#0B3D2E]/25 bg-white/65 p-10 text-center backdrop-blur-md dark:border-[#D1FAE5]/25 dark:bg-[#0B2920]/55 sm:p-14">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D1FAE5] text-[#0B3D2E] dark:bg-[#22C55E]/20 dark:text-[#4ADE80]">
              <ClipboardCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-[#0B3D2E] dark:text-[#F0FDF4]">
              Your Clean-Up Dashboard Will Appear Here
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#0B3D2E]/75 dark:text-[#D1FAE5]/80">
              Submit your drive details above to generate a custom checklist,
              safety gear inventory, zone timeline, team roles, and safety
              briefing—or preview a sample neighborhood sweep right away.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3D2E] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#0E4D3A] dark:bg-[#22C55E] dark:text-[#061A14] dark:hover:bg-[#34D399] cursor-pointer min-h-[44px]"
              >
                <Sparkles className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                <span>Load Sample Drive</span>
              </button>
              <button
                type="button"
                onClick={onJumpToPlanner}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#0B3D2E]/20 bg-white/80 px-5 py-3 text-sm font-semibold text-[#0B3D2E] hover:bg-[#D1FAE5]/50 dark:border-[#D1FAE5]/20 dark:bg-[#061A14] dark:text-[#ECFDF5] cursor-pointer min-h-[44px]"
              >
                <span>Fill Drive Form</span>
              </button>
            </div>
          </div>
        )}

        {/* Populated Dashboard */}
        {!isGenerating && plan && (() => {
          const progress = calculateChecklistProgress(plan.checklist);
          const ringRadius = 42;
          const circumference = 2 * Math.PI * ringRadius;
          const dashOffset =
            circumference - (progress.percentage / 100) * circumference;

          return (
            <div className="print-card rounded-[26px] border border-[#0B3D2E]/12 bg-white/85 p-6 shadow-xl shadow-[#0B3D2E]/5 backdrop-blur-xl dark:border-[#D1FAE5]/12 dark:bg-[#0B2920]/85 dark:shadow-black/35 sm:p-10">
              {/* Top Header + Action Bar */}
              <div className="flex flex-col gap-6 border-b border-[#0B3D2E]/10 pb-6 dark:border-[#D1FAE5]/10 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#0B3D2E]/70 dark:text-[#A7F3D0]/85">
                    <span>{getAreaLabel(form.areaType)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{form.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {form.time} ({form.durationHours} hrs)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{form.volunteers} volunteers</span>
                  </div>

                  <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0B3D2E] dark:text-white sm:text-3xl">
                    {form.driveName}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-[#0B3D2E]/80 dark:text-[#D1FAE5]/85">
                    {plan.summary}
                  </p>
                </div>

                {/* Action Bar */}
                <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/18 bg-[#F8FAF7] px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] transition-colors hover:bg-[#D1FAE5]/60 dark:border-[#D1FAE5]/20 dark:bg-[#061A14] dark:text-[#ECFDF5] dark:hover:bg-[#123D30] cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Print / Save as PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/18 bg-[#F8FAF7] px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] transition-colors hover:bg-[#D1FAE5]/60 dark:border-[#D1FAE5]/20 dark:bg-[#061A14] dark:text-[#ECFDF5] dark:hover:bg-[#123D30] cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    {copiedInvite ? (
                      <>
                        <Check className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                        <span>Copied Invite</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy WhatsApp Invite</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onRegenerate}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B3D2E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0E4D3A] dark:bg-[#22C55E] dark:text-[#061A14] dark:hover:bg-[#34D399] cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Regenerate</span>
                  </button>
                </div>
              </div>

              {/* Animated Tabs */}
              <div
                role="tablist"
                aria-label="Cleanup plan sections"
                className="no-print mt-6 flex gap-2 overflow-x-auto rounded-2xl bg-[#F8FAF7] p-1.5 dark:bg-[#061A14]"
              >
                {TABS.map((tab, index) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`tab-${tab.id}`}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      aria-controls={`panel-${tab.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, index)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] ${
                        selected
                          ? 'bg-[#0B3D2E] text-white shadow-sm dark:bg-[#22C55E] dark:text-[#061A14]'
                          : 'text-[#0B3D2E]/75 hover:bg-white/70 hover:text-[#0B3D2E] dark:text-[#D1FAE5]/75 dark:hover:bg-[#0B2920] dark:hover:text-white'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Volunteer Checklist */}
              {activeTab === 'checklist' && (
                <div
                  id="panel-checklist"
                  role="tabpanel"
                  aria-labelledby="tab-checklist"
                  className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12"
                >
                  {/* Progress Ring Card */}
                  <div className="flex flex-col items-center justify-center rounded-[22px] border border-[#0B3D2E]/10 bg-[#F8FAF7]/90 p-6 text-center dark:border-[#D1FAE5]/10 dark:bg-[#061A14]/70 lg:col-span-4">
                    <div className="relative flex h-32 w-32 items-center justify-center">
                      <svg
                        className="h-32 w-32 -rotate-90"
                        viewBox="0 0 100 100"
                        aria-hidden="true"
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r={ringRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-[#D1FAE5] dark:text-[#0B3D2E]"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r={ringRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          className="text-[#22C55E] transition-all duration-500 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-2xl font-extrabold text-[#0B3D2E] dark:text-white tabular-nums">
                          {progress.percentage}%
                        </span>
                        <span className="text-[11px] font-medium text-[#0B3D2E]/65 dark:text-[#A7F3D0]/80">
                          Ready
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 font-display text-base font-bold text-[#0B3D2E] dark:text-white tabular-nums">
                      {progress.completed} of {progress.total} tasks completed
                    </p>
                    <p className="mt-1 text-xs text-[#0B3D2E]/70 dark:text-[#D1FAE5]/75">
                      Tick tasks as your lead crew prepares and wraps up the drive.
                    </p>
                  </div>

                  {/* Checklist Items */}
                  <div className="space-y-3 lg:col-span-8">
                    {plan.checklist.map((item) => (
                      <label
                        key={item.id}
                        className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-all duration-150 ${
                          item.completed
                            ? 'border-[#22C55E]/40 bg-[#D1FAE5]/35 dark:border-[#22C55E]/30 dark:bg-[#22C55E]/10'
                            : 'border-[#0B3D2E]/10 bg-[#F8FAF7]/60 hover:bg-[#F8FAF7] dark:border-[#D1FAE5]/10 dark:bg-[#061A14]/50 dark:hover:bg-[#061A14]/80'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => onToggleChecklistItem(item.id)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                            item.completed
                              ? 'animate-check-pop border-[#22C55E] bg-[#22C55E] text-[#061A14]'
                              : 'border-[#0B3D2E]/30 bg-white dark:border-[#D1FAE5]/30 dark:bg-[#0B2920]'
                          }`}
                        >
                          {item.completed && <Check className="h-4 w-4 stroke-[3]" />}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-semibold transition-colors ${
                              item.completed
                                ? 'line-through text-[#0B3D2E]/55 dark:text-[#D1FAE5]/55'
                                : 'text-[#0B3D2E] dark:text-[#ECFDF5]'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-[#0B3D2E]/60 dark:text-[#A7F3D0]/70">
                            {item.category}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Safety Gear List */}
              {activeTab === 'gear' && (
                <div
                  id="panel-gear"
                  role="tabpanel"
                  aria-labelledby="tab-gear"
                  className="mt-7 overflow-hidden rounded-2xl border border-[#0B3D2E]/10 dark:border-[#D1FAE5]/10"
                >
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#0B3D2E]/10 bg-[#F8FAF7] text-xs font-semibold text-[#0B3D2E]/70 dark:border-[#D1FAE5]/10 dark:bg-[#061A14] dark:text-[#A7F3D0]/80">
                          <th className="px-5 py-3.5">Equipment Item</th>
                          <th className="px-5 py-3.5 text-right">Per Volunteer</th>
                          <th className="px-5 py-3.5 text-right">Total Needed</th>
                          <th className="px-5 py-3.5">Distribution Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0B3D2E]/8 dark:divide-[#D1FAE5]/8">
                        {plan.safetyGear.map((gear) => (
                          <tr
                            key={gear.id}
                            className="transition-colors hover:bg-[#D1FAE5]/25 dark:hover:bg-[#123D30]/40"
                          >
                            <td className="px-5 py-4 font-semibold text-[#0B3D2E] dark:text-white">
                              {gear.item}
                            </td>
                            <td className="px-5 py-4 text-right font-mono text-xs text-[#0B3D2E]/80 dark:text-[#D1FAE5]/85 tabular-nums">
                              {gear.perVolunteer > 0 ? gear.perVolunteer : 'Shared'}
                            </td>
                            <td className="px-5 py-4 text-right font-mono font-semibold text-[#0B3D2E] dark:text-[#4ADE80] tabular-nums whitespace-nowrap">
                              {gear.totalQuantity} {gear.unit}
                            </td>
                            <td className="px-5 py-4 text-xs text-[#0B3D2E]/75 dark:text-[#D1FAE5]/80">
                              {gear.notes}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 3: Route Plan (Vertical Timeline) */}
              {activeTab === 'route' && (
                <div
                  id="panel-route"
                  role="tabpanel"
                  aria-labelledby="tab-route"
                  className="mt-7"
                >
                  <ol className="relative ml-3 space-y-6 border-l border-[#0B3D2E]/20 pl-7 dark:border-[#22C55E]/30">
                    {plan.routePlan.map((zone, idx) => (
                      <li key={zone.id} className="relative">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[39px] top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#0B3D2E] font-mono text-[11px] font-bold text-white ring-4 ring-[#F8FAF7] dark:bg-[#22C55E] dark:text-[#061A14] dark:ring-[#0B2920]"
                        >
                          {idx + 1}
                        </span>
                        <div className="rounded-2xl border border-[#0B3D2E]/10 bg-[#F8FAF7]/75 p-5 transition-transform duration-150 hover:-translate-y-0.5 dark:border-[#D1FAE5]/10 dark:bg-[#061A14]/65">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-base font-bold text-[#0B3D2E] dark:text-white">
                              {zone.zoneName}
                            </h3>
                            <div className="flex items-center gap-2 text-xs font-medium text-[#0B3D2E]/75 dark:text-[#A7F3D0] tabular-nums">
                              <span className="font-mono">{zone.timeWindow}</span>
                              <span aria-hidden="true">·</span>
                              <span>{zone.assignedVolunteers} volunteers</span>
                            </div>
                          </div>
                          <p className="mt-2 text-sm text-[#0B3D2E]/85 dark:text-[#D1FAE5]/90">
                            {zone.focusTask}
                          </p>
                          <p className="mt-1.5 text-xs text-[#0B3D2E]/65 dark:text-[#A7F3D0]/75">
                            Landmark: {zone.landmarkHint}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Tab 4: Team Roles */}
              {activeTab === 'roles' && (
                <div
                  id="panel-roles"
                  role="tabpanel"
                  aria-labelledby="tab-roles"
                  className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2"
                >
                  {plan.teamRoles.map((role) => (
                    <div
                      key={role.id}
                      className="rounded-2xl border border-[#0B3D2E]/10 bg-[#F8FAF7]/75 p-5 transition-transform duration-150 hover:-translate-y-0.5 dark:border-[#D1FAE5]/10 dark:bg-[#061A14]/65"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          aria-hidden="true"
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold ${roleBadgeStyle(
                            role.accentTone
                          )}`}
                        >
                          {role.initials}
                        </div>
                        <div>
                          <h3 className="font-display text-base font-bold text-[#0B3D2E] dark:text-white">
                            {role.roleTitle}
                          </h3>
                          <p className="text-xs font-medium text-[#0B3D2E]/70 dark:text-[#A7F3D0] tabular-nums">
                            {role.headcount} {role.headcount === 1 ? 'volunteer' : 'volunteers'} assigned
                          </p>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-2 text-sm text-[#0B3D2E]/85 dark:text-[#D1FAE5]/85">
                        {role.responsibilities.map((task, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <Check
                              className="mt-1 h-3.5 w-3.5 shrink-0 text-[#16A34A] dark:text-[#4ADE80]"
                              aria-hidden="true"
                            />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 5: Safety Briefing */}
              {activeTab === 'briefing' && (
                <div
                  id="panel-briefing"
                  role="tabpanel"
                  aria-labelledby="tab-briefing"
                  className="mt-7 space-y-6"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {plan.safetyBriefing.hazards.map((hazard) => (
                      <div
                        key={hazard.id}
                        className="rounded-2xl border border-[#FBBF24]/50 bg-[#FFFBEB] p-5 text-[#78350F] dark:border-[#FBBF24]/35 dark:bg-[#451A03]/45 dark:text-[#FEF3C7]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                            <AlertTriangle className="h-4 w-4 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
                            <span>{hazard.severity} Priority</span>
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-base font-bold text-[#451A03] dark:text-[#FDE68A]">
                          {hazard.hazardTitle}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed opacity-90">
                          {hazard.mitigation}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#0B3D2E]/12 bg-[#F8FAF7] p-6 dark:border-[#D1FAE5]/15 dark:bg-[#061A14]/75">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-[#0B3D2E] dark:text-white">
                        Opening Huddle Briefing Script
                      </h3>
                      <button
                        type="button"
                        onClick={handleCopyScript}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B3D2E]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B3D2E] hover:bg-[#D1FAE5]/50 dark:border-[#D1FAE5]/20 dark:bg-[#0B2920] dark:text-[#ECFDF5] cursor-pointer min-h-[38px]"
                      >
                        {copiedScript ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                            <span>Copied Script</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy Script</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#0B3D2E]/85 dark:text-[#D1FAE5]/90">
                      {plan.safetyBriefing.briefingScript}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </section>
  );
};
