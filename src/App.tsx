import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { PlannerForm } from './components/PlannerForm';
import { ResultsDashboard } from './components/ResultsDashboard';
import { ImpactTracker } from './components/ImpactTracker';
import { Footer } from './components/Footer';
import type {
  CleanupFormInput,
  CleanupPlan,
  FormValidationErrors,
  SavedCleanupRecord,
  WasteImpactInput,
} from './types/cleanup';
import {
  SAMPLE_CLEANUP_PLAN,
  SAMPLE_DRIVE_FORM,
  validateCleanupForm,
} from './utils/cleanupLogic';

const STORAGE_DRIVES_KEY = 'cleansweep_saved_drives_v1';
const STORAGE_ACTIVE_ID_KEY = 'cleansweep_active_drive_id_v1';
const STORAGE_THEME_KEY = 'cleansweep_theme_v1';
const STORAGE_GLOBAL_IMPACT_KEY = 'cleansweep_global_impact_v1';

const DEFAULT_FORM: CleanupFormInput = {
  driveName: '',
  date: '',
  time: '08:30',
  durationHours: 2.5,
  location: '',
  areaType: 'park',
  volunteers: 20,
};

const DEFAULT_IMPACT: WasteImpactInput = {
  wetKg: 0,
  dryKg: 0,
  eWasteKg: 0,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  const [savedDrives, setSavedDrives] = useState<SavedCleanupRecord[]>(() =>
    safeReadJson<SavedCleanupRecord[]>(STORAGE_DRIVES_KEY, [])
  );

  const [activeDriveId, setActiveDriveId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_ID_KEY);
    } catch {
      return null;
    }
  });

  const initialActive = savedDrives.find((d) => d.id === activeDriveId) ?? null;

  const [form, setForm] = useState<CleanupFormInput>(
    initialActive ? initialActive.form : DEFAULT_FORM
  );
  const [activePlan, setActivePlan] = useState<CleanupPlan | null>(
    initialActive ? initialActive.plan : null
  );
  const [impact, setImpact] = useState<WasteImpactInput>(() =>
    initialActive
      ? initialActive.impact
      : safeReadJson<WasteImpactInput>(STORAGE_GLOBAL_IMPACT_KEY, DEFAULT_IMPACT)
  );

  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota failures
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRIVES_KEY, JSON.stringify(savedDrives));
    } catch {
      // ignore storage quota failures
    }
  }, [savedDrives]);

  useEffect(() => {
    try {
      if (activeDriveId) {
        localStorage.setItem(STORAGE_ACTIVE_ID_KEY, activeDriveId);
      } else {
        localStorage.removeItem(STORAGE_ACTIVE_ID_KEY);
      }
    } catch {
      // ignore
    }
  }, [activeDriveId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GLOBAL_IMPACT_KEY, JSON.stringify(impact));
    } catch {
      // ignore
    }
  }, [impact]);

  const handleChangeField = <K extends keyof CleanupFormInput>(
    field: K,
    value: CleanupFormInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormValidationErrors]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof FormValidationErrors];
        return next;
      });
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const runPlanGeneration = async (targetForm: CleanupFormInput) => {
    const validation = validateCleanupForm(targetForm);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setErrorMessage(null);
    setIsGenerating(true);
    scrollToSection('dashboard');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 22000);

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(targetForm),
        signal: controller.signal,
      });

      const data = (await response.json()) as {
        plan?: CleanupPlan;
        error?: string;
      };

      if (!response.ok || !data.plan) {
        throw new Error(
          data.error || 'Could not generate a clean-up plan. Please try again.'
        );
      }

      const newRecord: SavedCleanupRecord = {
        id: `drive-${Date.now()}`,
        createdAt: new Date().toISOString(),
        form: { ...targetForm },
        plan: data.plan,
        impact: { wetKg: 0, dryKg: 0, eWasteKg: 0 },
      };

      setSavedDrives((prev) => [newRecord, ...prev].slice(0, 12));
      setActiveDriveId(newRecord.id);
      setActivePlan(data.plan);
      setImpact(newRecord.impact);
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const msg = isAbort
        ? 'The AI planner timed out while waiting for a response. Please try again or preview the Sample Drive.'
        : err instanceof Error
          ? err.message
          : 'Network error while generating plan. Please try again.';
      setErrorMessage(msg);
    } finally {
      window.clearTimeout(timeoutId);
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runPlanGeneration(form);
  };

  const handleLoadSample = () => {
    setErrors({});
    setErrorMessage(null);
    setForm({ ...SAMPLE_DRIVE_FORM });

    const existingSample = savedDrives.find(
      (d) => d.form.driveName === SAMPLE_DRIVE_FORM.driveName
    );
    if (existingSample) {
      setActiveDriveId(existingSample.id);
      setActivePlan(existingSample.plan);
      setImpact(existingSample.impact);
    } else {
      const sampleRecord: SavedCleanupRecord = {
        id: `sample-${Date.now()}`,
        createdAt: new Date().toISOString(),
        form: { ...SAMPLE_DRIVE_FORM },
        plan: structuredClone(SAMPLE_CLEANUP_PLAN),
        impact: { wetKg: 18, dryKg: 26, eWasteKg: 4 },
      };
      setSavedDrives((prev) => [sampleRecord, ...prev].slice(0, 12));
      setActiveDriveId(sampleRecord.id);
      setActivePlan(sampleRecord.plan);
      setImpact(sampleRecord.impact);
    }

    scrollToSection('dashboard');
  };

  const handleSelectSavedDrive = (id: string) => {
    const found = savedDrives.find((d) => d.id === id);
    if (!found) return;
    setActiveDriveId(found.id);
    setForm(found.form);
    setActivePlan(found.plan);
    setImpact(found.impact);
    setErrors({});
    setErrorMessage(null);
    scrollToSection('dashboard');
  };

  const handleDeleteSavedDrive = (id: string) => {
    setSavedDrives((prev) => {
      const remaining = prev.filter((d) => d.id !== id);
      if (activeDriveId === id) {
        const next = remaining[0] ?? null;
        setActiveDriveId(next ? next.id : null);
        setActivePlan(next ? next.plan : null);
        if (next) {
          setForm(next.form);
          setImpact(next.impact);
        }
      }
      return remaining;
    });
  };

  const handleToggleChecklistItem = (itemId: string) => {
    if (!activePlan) return;
    const updatedPlan: CleanupPlan = {
      ...activePlan,
      checklist: activePlan.checklist.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    };
    setActivePlan(updatedPlan);
    if (activeDriveId) {
      setSavedDrives((prev) =>
        prev.map((d) =>
          d.id === activeDriveId ? { ...d, plan: updatedPlan } : d
        )
      );
    }
  };

  const handleChangeImpact = (nextImpact: WasteImpactInput) => {
    setImpact(nextImpact);
    if (activeDriveId) {
      setSavedDrives((prev) =>
        prev.map((d) =>
          d.id === activeDriveId ? { ...d, impact: nextImpact } : d
        )
      );
    }
  };

  const totalVolunteersPlanned = savedDrives.reduce(
    (sum, d) => sum + (d.form.volunteers || 0),
    0
  );
  const totalLoggedWasteKg =
    savedDrives.length > 0
      ? savedDrives.reduce(
          (sum, d) => sum + d.impact.wetKg + d.impact.dryKg + d.impact.eWasteKg,
          0
        )
      : impact.wetKg + impact.dryKg + impact.eWasteKg;

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#0B3D2E] transition-colors duration-200 dark:bg-[#061A14] dark:text-[#ECFDF5]">
      <Navbar isDark={isDark} onToggleDark={() => setIsDark((prev) => !prev)} />

      <main>
        <HeroSection
          totalSavedDrives={savedDrives.length}
          totalLoggedWasteKg={totalLoggedWasteKg}
          totalVolunteersPlanned={totalVolunteersPlanned}
          onStartPlanning={() => scrollToSection('planner')}
          onPreviewSample={handleLoadSample}
        />

        <HowItWorksSection />

        <PlannerForm
          form={form}
          errors={errors}
          isGenerating={isGenerating}
          savedDrives={savedDrives}
          activeDriveId={activeDriveId}
          onChangeField={handleChangeField}
          onSubmit={handleSubmit}
          onLoadSample={handleLoadSample}
          onSelectSavedDrive={handleSelectSavedDrive}
          onDeleteSavedDrive={handleDeleteSavedDrive}
        />

        <ResultsDashboard
          plan={activePlan}
          form={form}
          isGenerating={isGenerating}
          errorMessage={errorMessage}
          onToggleChecklistItem={handleToggleChecklistItem}
          onRegenerate={() => void runPlanGeneration(form)}
          onLoadSample={handleLoadSample}
          onJumpToPlanner={() => scrollToSection('planner')}
          onDismissError={() => setErrorMessage(null)}
        />

        <ImpactTracker
          impact={impact}
          onChangeImpact={handleChangeImpact}
        />
      </main>

      <Footer />
    </div>
  );
}
