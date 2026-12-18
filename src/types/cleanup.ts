export type AreaType = 'park' | 'lake' | 'roadside' | 'campus' | 'market';

export interface CleanupFormInput {
  driveName: string;
  date: string;
  time: string;
  durationHours: number;
  location: string;
  areaType: AreaType;
  volunteers: number;
}

export interface FormValidationErrors {
  driveName?: string;
  date?: string;
  time?: string;
  durationHours?: string;
  location?: string;
  volunteers?: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  category: 'Preparation' | 'On-Site Setup' | 'Sorting & Disposal' | 'Wrap-Up';
  completed: boolean;
}

export interface SafetyGearItem {
  id: string;
  item: string;
  perVolunteer: number;
  totalQuantity: number;
  unit: string;
  notes: string;
}

export interface RouteZone {
  id: string;
  zoneName: string;
  timeWindow: string;
  assignedVolunteers: number;
  focusTask: string;
  landmarkHint: string;
}

export interface TeamRole {
  id: string;
  roleTitle: string;
  initials: string;
  headcount: number;
  responsibilities: string[];
  accentTone: 'forest' | 'leaf' | 'amber' | 'teal';
}

export interface HazardWarning {
  id: string;
  hazardTitle: string;
  severity: 'High' | 'Moderate';
  mitigation: string;
}

export interface SafetyBriefing {
  hazards: HazardWarning[];
  briefingScript: string;
}

export interface CleanupPlan {
  summary: string;
  checklist: ChecklistItem[];
  safetyGear: SafetyGearItem[];
  routePlan: RouteZone[];
  teamRoles: TeamRole[];
  safetyBriefing: SafetyBriefing;
}

export interface WasteImpactInput {
  wetKg: number;
  dryKg: number;
  eWasteKg: number;
}

export interface SavedCleanupRecord {
  id: string;
  createdAt: string;
  form: CleanupFormInput;
  plan: CleanupPlan;
  impact: WasteImpactInput;
}

export type DashboardTab =
  | 'checklist'
  | 'gear'
  | 'route'
  | 'roles'
  | 'briefing';
