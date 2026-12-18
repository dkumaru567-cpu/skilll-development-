import React from 'react';
import { Leaf } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#0B3D2E]/10 py-10 dark:border-[#D1FAE5]/10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B3D2E] text-[#D1FAE5] dark:bg-[#22C55E] dark:text-[#061A14]">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-[#0B3D2E] dark:text-white">
              CleanSweep
            </p>
            <p className="text-xs text-[#0B3D2E]/70 dark:text-[#D1FAE5]/75">
              Every neighborhood street, park, and shoreline deserves a fresh start.
            </p>
          </div>
        </div>

        <p className="text-xs font-medium text-[#0B3D2E]/75 dark:text-[#A7F3D0]/85">
          Made for a cleaner community
        </p>
      </div>
    </footer>
  );
};
