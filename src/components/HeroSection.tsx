import React, { useEffect, useState } from 'react';
import { ArrowRight, Leaf, Recycle, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  totalSavedDrives: number;
  totalLoggedWasteKg: number;
  totalVolunteersPlanned: number;
  onStartPlanning: () => void;
  onPreviewSample: () => void;
}

function useAnimatedCount(target: number, durationMs = 550): number {
  const [value, setValue] = useState(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    let frameId = 0;
    const start = performance.now();
    const initial = Math.round(target * 0.85);
    setValue(initial);

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.max(0, Math.min(1, elapsed / durationMs));
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(initial + (target - initial) * eased));
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return value;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  totalSavedDrives,
  totalLoggedWasteKg,
  totalVolunteersPlanned,
  onStartPlanning,
  onPreviewSample,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const volunteersStat = useAnimatedCount(4820 + totalVolunteersPlanned);
  const wasteStat = useAnimatedCount(Math.round(12450 + totalLoggedWasteKg));
  const drivesStat = useAnimatedCount(186 + totalSavedDrives);

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24"
    >
      {/* Layered organic gradient & leaf/blob background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-[#D1FAE5]/85 via-[#22C55E]/20 to-transparent blur-3xl dark:from-[#0B3D2E]/70 dark:via-[#22C55E]/15" />
        <div className="absolute top-12 right-0 h-[440px] w-[440px] rounded-full bg-gradient-to-bl from-[#FBBF24]/25 via-[#D1FAE5]/50 to-transparent blur-3xl dark:from-[#FBBF24]/15 dark:via-[#0B3D2E]/50" />

        {/* Subtle floating botanical & recycling icons */}
        <div className="hidden lg:flex absolute top-14 left-[7%] text-[#22C55E]/35 dark:text-[#22C55E]/25 animate-float-slow">
          <Leaf className="h-9 w-9" />
        </div>
        <div className="hidden lg:flex absolute bottom-28 left-[46%] text-[#0B3D2E]/20 dark:text-[#D1FAE5]/20 animate-float-reverse">
          <Recycle className="h-10 w-10" />
        </div>
        <div className="hidden lg:flex absolute top-20 right-[6%] text-[#FBBF24]/45 dark:text-[#FBBF24]/30 animate-float-slow">
          <Leaf className="h-7 w-7 rotate-45" />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="animate-fade-up text-sm font-semibold tracking-wide text-[#0B3D2E]/75 dark:text-[#A7F3D0]">
              Community Clean-Up Operations Planner
            </p>

            <h1
              className="animate-fade-up-delay-1 mt-3 font-display font-extrabold tracking-tight text-[#0B3D2E] dark:text-[#F0FDF4] text-balance"
              style={{
                fontSize: 'clamp(2.35rem, 4.4vw, 3.75rem)',
                lineHeight: 1.08,
              }}
            >
              Turn Your Neighborhood Into a Cleaner Place
            </h1>

            <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-relaxed text-[#0B3D2E]/80 dark:text-[#D1FAE5]/85 sm:text-lg">
              Coordinate local volunteers without messy spreadsheets. Enter your
              location and crew size to generate a custom checklist, safety gear
              inventory, zone route timeline, and hazard briefing in seconds.
            </p>

            <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartPlanning}
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-[#0B3D2E] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#22C55E]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0E4D3A] hover:shadow-xl hover:shadow-[#22C55E]/35 dark:bg-[#22C55E] dark:text-[#061A14] dark:hover:bg-[#34D399] cursor-pointer whitespace-nowrap shrink-0 min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
              >
                <span>Plan My Clean-Up</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onPreviewSample}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#0B3D2E]/20 bg-white/75 px-5 py-3.5 text-sm font-semibold text-[#0B3D2E] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D1FAE5]/60 dark:border-[#D1FAE5]/20 dark:bg-[#0B2920]/70 dark:text-[#ECFDF5] dark:hover:bg-[#123D30] cursor-pointer whitespace-nowrap shrink-0 min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
              >
                <Sparkles className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                <span>Preview Sample Plan</span>
              </button>
            </div>
          </div>

          {/* Right Visual Column */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full overflow-hidden rounded-[24px] border border-[#0B3D2E]/10 bg-white/60 shadow-xl shadow-[#0B3D2E]/10 backdrop-blur-md dark:border-[#D1FAE5]/15 dark:bg-[#0B2920]/60 dark:shadow-black/40 min-h-[280px] sm:min-h-[340px]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_community_cleanup_1797576950892.jpg"
                  alt="Community volunteers in forest green shirts sorting plastic, paper, and aluminum recyclables in a sunlit neighborhood park"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-[#D1FAE5] via-[#F8FAF7] to-[#FDE68A]/40 p-8 text-center dark:from-[#0B3D2E] dark:via-[#061A14] dark:to-[#0B2920]">
                  <Recycle className="h-14 w-14 text-[#0B3D2E] dark:text-[#22C55E]" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-bold text-[#0B3D2E] dark:text-[#ECFDF5]">
                    Neighborhood Restoration Crew
                  </p>
                </div>
              )}

              {/* Subtle bottom gradient scrim with clean caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061A14]/85 via-[#061A14]/40 to-transparent px-6 py-5 text-white">
                <p className="text-xs font-medium text-[#D1FAE5]">
                  Three-Stream Sorting · Zone-by-Zone Routing · Safety Ready
                </p>
                <p className="mt-1 font-display text-base font-bold">
                  Built for neighborhood captains, schools, and local green groups
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 3-stat counter bar directly below hero split */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[22px] border border-[#0B3D2E]/10 bg-white/75 px-6 py-5 shadow-sm backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#D1FAE5]/10 dark:bg-[#0B2920]/75">
            <p className="text-xs font-semibold text-[#0B3D2E]/65 dark:text-[#A7F3D0]/80">
              Volunteers Mobilized
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#0B3D2E] dark:text-white tabular-nums">
              {volunteersStat.toLocaleString()}+
            </p>
          </div>

          <div className="rounded-[22px] border border-[#0B3D2E]/10 bg-white/75 px-6 py-5 shadow-sm backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#D1FAE5]/10 dark:bg-[#0B2920]/75">
            <p className="text-xs font-semibold text-[#0B3D2E]/65 dark:text-[#A7F3D0]/80">
              Waste Diverted From Landfills
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#0B3D2E] dark:text-white tabular-nums">
              {wasteStat.toLocaleString()} kg
            </p>
          </div>

          <div className="rounded-[22px] border border-[#0B3D2E]/10 bg-white/75 px-6 py-5 shadow-sm backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#D1FAE5]/10 dark:bg-[#0B2920]/75">
            <p className="text-xs font-semibold text-[#0B3D2E]/65 dark:text-[#A7F3D0]/80">
              Clean-Up Drives Planned
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#0B3D2E] dark:text-white tabular-nums">
              {drivesStat.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
