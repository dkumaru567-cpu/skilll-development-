import React, { useEffect, useState } from 'react';
import { Leaf, Moon, Sun } from 'lucide-react';

interface NavbarProps {
  isDark: boolean;
  onToggleDark: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ isDark, onToggleDark }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#F8FAF7]/85 dark:bg-[#061A14]/85 backdrop-blur-md border-b border-[#0B3D2E]/10 dark:border-[#D1FAE5]/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[#0B3D2E] dark:text-[#ECFDF5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] rounded-lg px-1 py-0.5"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B3D2E] text-[#D1FAE5] dark:bg-[#22C55E] dark:text-[#061A14]">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>CleanSweep</span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#0B3D2E]/80 dark:text-[#D1FAE5]/80"
        >
          <a
            href="#how-it-works"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#0B3D2E] dark:hover:text-white underline-offset-4 hover:underline transition-colors"
          >
            How It Works
          </a>
          <a
            href="#planner"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#0B3D2E] dark:hover:text-white underline-offset-4 hover:underline transition-colors"
          >
            Planner
          </a>
          <a
            href="#dashboard"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#0B3D2E] dark:hover:text-white underline-offset-4 hover:underline transition-colors"
          >
            Dashboard
          </a>
          <a
            href="#impact"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#0B3D2E] dark:hover:text-white underline-offset-4 hover:underline transition-colors"
          >
            Impact
          </a>
        </nav>

        {/* Zone 3: Single primary action / theme toggle */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="inline-flex items-center gap-2 rounded-full border border-[#0B3D2E]/15 dark:border-[#D1FAE5]/20 bg-white/75 dark:bg-[#0B2920]/80 px-4 py-2 text-xs font-semibold text-[#0B3D2E] dark:text-[#ECFDF5] shadow-xs hover:bg-[#D1FAE5]/60 dark:hover:bg-[#123D30] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
