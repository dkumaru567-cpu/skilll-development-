import React, { useState } from 'react';
import { ClipboardList, Route, Users } from 'lucide-react';

interface StepItem {
  number: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  fallbackIcon: React.ReactNode;
}

const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Enter details',
    description:
      'Pick your park, lakefront, roadside, campus, or market location, set the date and duration, and estimate your volunteer headcount.',
    imageSrc: '/src/assets/images/step_enter_details_1797576953282.jpg',
    imageAlt: 'Illustration of a neighborhood map pin, event calendar, and cleanup checklist surrounded by green leaves',
    fallbackIcon: <ClipboardList className="h-10 w-10 text-[#0B3D2E] dark:text-[#22C55E]" />,
  },
  {
    number: '02',
    title: 'Get your AI plan',
    description:
      'CleanSweep builds a tailored readiness checklist, scaled safety gear quantities, a timed route map, team roles, and hazard briefing.',
    imageSrc: '/src/assets/images/step_ai_plan_1797576952933.jpg',
    imageAlt: 'Illustration of a park cleanup event timeline, safety gear gloves, and volunteer role cards',
    fallbackIcon: <Route className="h-10 w-10 text-[#0B3D2E] dark:text-[#22C55E]" />,
  },
  {
    number: '03',
    title: 'Clean up together',
    description:
      'Share the WhatsApp invite with neighbors, tick off tasks on site, and weigh wet, dry, and e-waste to visualize your impact.',
    imageSrc: '/src/assets/images/step_clean_together_1797576952046.jpg',
    imageAlt: 'Illustration of community neighbors sorting wet waste, dry recyclables, and e-waste into labeled bins',
    fallbackIcon: <Users className="h-10 w-10 text-[#0B3D2E] dark:text-[#22C55E]" />,
  },
];

export const HowItWorksSection: React.FC = () => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="how-it-works" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#0B3D2E]/70 dark:text-[#A7F3D0]">
            Three-Step Workflow
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0B3D2E] dark:text-[#F0FDF4] sm:text-4xl text-balance">
            How CleanSweep Works
          </h2>
          <p className="mt-3 text-base text-[#0B3D2E]/75 dark:text-[#D1FAE5]/80">
            Go from a neighborhood idea to a well-equipped, safety-briefed
            volunteer crew in three clear steps.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className="group flex flex-col overflow-hidden rounded-[24px] border border-[#0B3D2E]/10 bg-white/80 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-[#D1FAE5]/10 dark:bg-[#0B2920]/75"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#D1FAE5]/35 dark:bg-[#061A14]">
                {!failedImages[step.number] ? (
                  <img
                    src={step.imageSrc}
                    alt={step.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [step.number]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#D1FAE5] to-[#F8FAF7] dark:from-[#0B3D2E] dark:to-[#061A14]">
                    {step.fallbackIcon}
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                  {step.number}.
                </span>
                <h3 className="mt-1.5 font-display text-xl font-bold text-[#0B3D2E] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0B3D2E]/75 dark:text-[#D1FAE5]/80">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
