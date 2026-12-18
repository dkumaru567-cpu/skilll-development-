import type {
  AreaType,
  ChecklistItem,
  CleanupFormInput,
  CleanupPlan,
  FormValidationErrors,
  HazardWarning,
  RouteZone,
  SafetyGearItem,
  TeamRole,
  WasteImpactInput,
} from '../types/cleanup';

export const AREA_TYPE_OPTIONS: {
  value: AreaType;
  label: string;
  hint: string;
}[] = [
  { value: 'park', label: 'Neighborhood Park', hint: 'Lawns, trails & play areas' },
  { value: 'lake', label: 'Lakefront & Creek', hint: 'Shoreline & drainage banks' },
  { value: 'roadside', label: 'Roadside & Curb', hint: 'Sidewalks, medians & alleys' },
  { value: 'campus', label: 'School / Campus', hint: 'Courtyards, sports fields & paths' },
  { value: 'market', label: 'Local Market', hint: 'Stalls, loading bays & plazas' },
];

export function getAreaLabel(areaType: AreaType): string {
  return AREA_TYPE_OPTIONS.find((o) => o.value === areaType)?.label ?? 'Community Space';
}

export function validateCleanupForm(input: CleanupFormInput): {
  isValid: boolean;
  errors: FormValidationErrors;
} {
  const errors: FormValidationErrors = {};

  if (!input.driveName.trim() || input.driveName.trim().length < 3) {
    errors.driveName = 'Enter a drive name (at least 3 characters).';
  }
  if (!input.date.trim()) {
    errors.date = 'Choose a cleanup date.';
  }
  if (!input.time.trim()) {
    errors.time = 'Choose a start time.';
  }
  if (!Number.isFinite(input.durationHours) || input.durationHours < 0.5 || input.durationHours > 12) {
    errors.durationHours = 'Duration must be between 0.5 and 12 hours.';
  }
  if (!input.location.trim() || input.location.trim().length < 3) {
    errors.location = 'Specify the meeting point or neighborhood.';
  }
  if (!Number.isInteger(input.volunteers) || input.volunteers < 2 || input.volunteers > 500) {
    errors.volunteers = 'Enter between 2 and 500 volunteers.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateChecklistProgress(items: ChecklistItem[]): {
  completed: number;
  total: number;
  percentage: number;
} {
  const total = items.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }
  const completed = items.filter((item) => item.completed).length;
  const percentage = Math.round((completed / total) * 100);
  return { completed, total, percentage };
}

export function recalculateGearTotals(
  items: SafetyGearItem[],
  volunteers: number
): SafetyGearItem[] {
  const safeVolunteers = Math.max(1, Math.round(volunteers));
  return items.map((item) => {
    const perVolunteer = Number.isFinite(item.perVolunteer) && item.perVolunteer >= 0
      ? item.perVolunteer
      : 0;
    const computedTotal =
      perVolunteer > 0
        ? Math.ceil(perVolunteer * safeVolunteers)
        : Math.max(1, Math.round(item.totalQuantity || 1));
    return {
      ...item,
      perVolunteer,
      totalQuantity: computedTotal,
    };
  });
}

export interface WasteSegment {
  key: 'wet' | 'dry' | 'eWaste';
  label: string;
  kg: number;
  percentage: number;
  color: string;
}

export interface WasteImpactSummary {
  totalKg: number;
  co2AvoidedKg: number;
  bagsEquivalent: number;
  segments: WasteSegment[];
  ecoMessage: string;
}

export function calculateWasteImpact(input: WasteImpactInput): WasteImpactSummary {
  const wetKg = Math.max(0, Number.isFinite(input.wetKg) ? input.wetKg : 0);
  const dryKg = Math.max(0, Number.isFinite(input.dryKg) ? input.dryKg : 0);
  const eWasteKg = Math.max(0, Number.isFinite(input.eWasteKg) ? input.eWasteKg : 0);

  const totalKg = Math.round((wetKg + dryKg + eWasteKg) * 10) / 10;

  // Approximate CO2e saved per kg diverted from open landfill:
  // organic composting (~0.8 kg CO2e/kg), dry recyclables (~1.6 kg CO2e/kg), e-waste (~3.2 kg CO2e/kg)
  const co2AvoidedKg =
    Math.round((wetKg * 0.8 + dryKg * 1.6 + eWasteKg * 3.2) * 10) / 10;
  const bagsEquivalent = Math.max(0, Math.round(totalKg / 4.5));

  const pct = (value: number): number =>
    totalKg > 0 ? Math.round((value / totalKg) * 1000) / 10 : 0;

  const segments: WasteSegment[] = [
    {
      key: 'wet',
      label: 'Wet & Compostable',
      kg: wetKg,
      percentage: pct(wetKg),
      color: '#22C55E',
    },
    {
      key: 'dry',
      label: 'Dry Recyclables',
      kg: dryKg,
      percentage: pct(dryKg),
      color: '#14B8A6',
    },
    {
      key: 'eWaste',
      label: 'E-Waste & Batteries',
      kg: eWasteKg,
      percentage: pct(eWasteKg),
      color: '#FBBF24',
    },
  ];

  let ecoMessage =
    'Log your collected wet, dry, and e-waste totals to calculate neighborhood landfill diversion and emissions avoided.';
  if (totalKg > 0 && totalKg < 25) {
    ecoMessage = `Every kilogram counts — your team kept ${totalKg} kg of waste out of local drains and soil, preventing roughly ${co2AvoidedKg} kg of CO2 emissions.`;
  } else if (totalKg >= 25 && totalKg < 100) {
    ecoMessage = `Strong neighborhood momentum: ${totalKg} kg sorted (~${bagsEquivalent} full sacks) and ${co2AvoidedKg} kg of CO2e prevented from entering landfills.`;
  } else if (totalKg >= 100) {
    ecoMessage = `Major restoration milestone: ${totalKg} kg diverted (~${bagsEquivalent} full sacks), sparing local ecosystems from ${co2AvoidedKg} kg of CO2e pollution.`;
  }

  return {
    totalKg,
    co2AvoidedKg,
    bagsEquivalent,
    segments,
    ecoMessage,
  };
}

export function formatWhatsAppInvite(
  form: CleanupFormInput,
  plan: CleanupPlan
): string {
  const areaLabel = getAreaLabel(form.areaType);
  const firstHazard = plan.safetyBriefing.hazards[0]?.hazardTitle;
  const lines = [
    `Clean-Up Drive: ${form.driveName}`,
    `Date & Time: ${form.date} at ${form.time} (${form.durationHours} hrs)`,
    `Meeting Point: ${form.location} (${areaLabel})`,
    `Crew Size: ${form.volunteers} volunteers`,
    '',
    'What to bring: Closed-toe shoes, reusable water bottle, and sun protection.',
    firstHazard ? `Safety focus: Watch out for ${firstHazard.toLowerCase()}.` : '',
    '',
    `Route zones planned: ${plan.routePlan.map((z) => z.zoneName).join(' -> ')}`,
    'Reply to confirm your spot!',
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  return lines.join('\n');
}

function makeInitials(title: string): string {
  const words = title
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'VL';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function normalizeGeminiPlan(
  raw: unknown,
  volunteers: number
): CleanupPlan {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const tones: TeamRole['accentTone'][] = ['forest', 'leaf', 'amber', 'teal'];

  const checklistRaw = Array.isArray(obj.checklist) ? obj.checklist : [];
  const validCategories = new Set<ChecklistItem['category']>([
    'Preparation',
    'On-Site Setup',
    'Sorting & Disposal',
    'Wrap-Up',
  ]);

  const checklist: ChecklistItem[] = checklistRaw.map((entry, idx) => {
    const item = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const cat = String(item.category ?? 'Preparation') as ChecklistItem['category'];
    return {
      id: String(item.id || `chk-${idx + 1}`),
      title: String(item.title || `Task ${idx + 1}`),
      category: validCategories.has(cat) ? cat : 'Preparation',
      completed: false,
    };
  });

  const gearRaw = Array.isArray(obj.safetyGear) ? obj.safetyGear : [];
  const safetyGear: SafetyGearItem[] = recalculateGearTotals(
    gearRaw.map((entry, idx) => {
      const g = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
      const perVol = Number(g.perVolunteer ?? 0);
      const totalQty = Number(g.totalQuantity ?? 1);
      return {
        id: String(g.id || `gear-${idx + 1}`),
        item: String(g.item || `Safety Item ${idx + 1}`),
        perVolunteer: Number.isFinite(perVol) && perVol >= 0 ? perVol : 0,
        totalQuantity: Number.isFinite(totalQty) && totalQty >= 1 ? Math.round(totalQty) : 1,
        unit: String(g.unit || 'units'),
        notes: String(g.notes || 'Standard safety issuance'),
      };
    }),
    volunteers
  );

  const routeRaw = Array.isArray(obj.routePlan) ? obj.routePlan : [];
  const routePlan: RouteZone[] = routeRaw.map((entry, idx) => {
    const r = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const count = Number(r.assignedVolunteers ?? Math.max(1, Math.round(volunteers / Math.max(1, routeRaw.length))));
    return {
      id: String(r.id || `zone-${idx + 1}`),
      zoneName: String(r.zoneName || `Zone ${idx + 1}`),
      timeWindow: String(r.timeWindow || 'TBD'),
      assignedVolunteers: Number.isFinite(count) && count >= 1 ? Math.round(count) : 1,
      focusTask: String(r.focusTask || 'Litter sweep and waste sorting'),
      landmarkHint: String(r.landmarkHint || 'Main entry pathway'),
    };
  });

  const rolesRaw = Array.isArray(obj.teamRoles) ? obj.teamRoles : [];
  const teamRoles: TeamRole[] = rolesRaw.map((entry, idx) => {
    const t = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const roleTitle = String(t.roleTitle || `Team Role ${idx + 1}`);
    const resps = Array.isArray(t.responsibilities)
      ? t.responsibilities.map((x) => String(x)).filter(Boolean)
      : ['Coordinate assigned zone tasks'];
    const headcount = Number(t.headcount ?? 1);
    return {
      id: String(t.id || `role-${idx + 1}`),
      roleTitle,
      initials: String(t.initials || makeInitials(roleTitle)).slice(0, 2).toUpperCase(),
      headcount: Number.isFinite(headcount) && headcount >= 1 ? Math.round(headcount) : 1,
      responsibilities: resps.length > 0 ? resps : ['Support cleanup operations'],
      accentTone: tones[idx % tones.length],
    };
  });

  const briefingObj = (
    obj.safetyBriefing && typeof obj.safetyBriefing === 'object'
      ? obj.safetyBriefing
      : {}
  ) as Record<string, unknown>;

  const hazardsRaw = Array.isArray(briefingObj.hazards) ? briefingObj.hazards : [];
  const hazards: HazardWarning[] = hazardsRaw.map((entry, idx) => {
    const h = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const sev = String(h.severity) === 'High' ? 'High' : 'Moderate';
    return {
      id: String(h.id || `haz-${idx + 1}`),
      hazardTitle: String(h.hazardTitle || `Site Hazard ${idx + 1}`),
      severity: sev,
      mitigation: String(h.mitigation || 'Maintain visibility and use protective gloves.'),
    };
  });

  return {
    summary: String(
      obj.summary ||
        `Structured operations plan organized for ${volunteers} volunteers.`
    ),
    checklist,
    safetyGear,
    routePlan,
    teamRoles,
    safetyBriefing: {
      hazards,
      briefingScript: String(
        briefingObj.briefingScript ||
          'Welcome everyone! Please wear gloves at all times, stay hydrated, and separate wet, dry, and e-waste at the sorting station.'
      ),
    },
  };
}

export const SAMPLE_DRIVE_FORM: CleanupFormInput = {
  driveName: 'Greenway Park Morning Sweep',
  date: '2026-12-20',
  time: '08:00',
  durationHours: 3,
  location: 'Greenway Community Park — East Pavilion',
  areaType: 'park',
  volunteers: 24,
};

export const SAMPLE_CLEANUP_PLAN: CleanupPlan = {
  summary:
    'A coordinated 3-hour morning sweep of Greenway Community Park for 24 volunteers, balancing perimeter litter capture, playground sanitization, and three-stream waste sorting.',
  checklist: [
    {
      id: 'c1',
      title: 'Confirm park permit & municipal pickup slot at East Pavilion',
      category: 'Preparation',
      completed: true,
    },
    {
      id: 'c2',
      title: 'Pack three-stream sorting tarps (Wet, Dry Recyclables, E-Waste)',
      category: 'Preparation',
      completed: true,
    },
    {
      id: 'c3',
      title: 'Set up check-in table, hydration cooler, and first-aid kit',
      category: 'On-Site Setup',
      completed: false,
    },
    {
      id: 'c4',
      title: 'Deliver 5-minute safety briefing and issue gloves & reachers',
      category: 'On-Site Setup',
      completed: false,
    },
    {
      id: 'c5',
      title: 'Weigh sorted wet, dry, and battery/e-waste sacks before haul-out',
      category: 'Sorting & Disposal',
      completed: false,
    },
    {
      id: 'c6',
      title: 'Log final kilograms in Impact Tracker & share volunteer group photo',
      category: 'Wrap-Up',
      completed: false,
    },
  ],
  safetyGear: [
    {
      id: 'g1',
      item: 'Cut-Resistant Nitrile Gloves',
      perVolunteer: 1,
      totalQuantity: 24,
      unit: 'pairs',
      notes: 'Mandatory for all zones; bring 4 spare pairs.',
    },
    {
      id: 'g2',
      item: 'Long-Handle Litter Reachers',
      perVolunteer: 0.5,
      totalQuantity: 12,
      unit: 'grabbers',
      notes: 'Prioritize brush, perimeter fence, and culvert teams.',
    },
    {
      id: 'g3',
      item: 'High-Visibility Mesh Vests',
      perVolunteer: 1,
      totalQuantity: 24,
      unit: 'vests',
      notes: 'Essential near parking bays and park access roads.',
    },
    {
      id: 'g4',
      item: 'Heavy-Duty 120L Waste Sacks',
      perVolunteer: 2,
      totalQuantity: 48,
      unit: 'bags',
      notes: '24 green (wet), 18 clear (dry), 6 reinforced (e-waste).',
    },
    {
      id: 'g5',
      item: 'Puncture-Proof Sharps & Glass Buckets',
      perVolunteer: 0,
      totalQuantity: 4,
      unit: 'buckets',
      notes: 'One rigid bucket carried per zone lead.',
    },
    {
      id: 'g6',
      item: '20L Refillable Water Dispenser & First-Aid Kit',
      perVolunteer: 0,
      totalQuantity: 2,
      unit: 'stations',
      notes: 'Anchored at East Pavilion basecamp.',
    },
  ],
  routePlan: [
    {
      id: 'z1',
      zoneName: 'Zone A: East Pavilion & Entry Plaza',
      timeWindow: '08:00 – 08:45',
      assignedVolunteers: 8,
      focusTask: 'Check-in, safety briefing, and clearing high-traffic benches and parking edges.',
      landmarkHint: 'Starts at the brick pavilion arch beside the bike racks.',
    },
    {
      id: 'z2',
      zoneName: 'Zone B: Children’s Playground & Picnic Lawn',
      timeWindow: '08:45 – 09:45',
      assignedVolunteers: 8,
      focusTask: 'Fine-sweep bottle caps, wrappers, and food packaging around play structures.',
      landmarkHint: 'Oak grove west of the pavilion toward the wooden climbing frame.',
    },
    {
      id: 'z3',
      zoneName: 'Zone C: North Trail & Hedgerow Perimeter',
      timeWindow: '09:45 – 10:30',
      assignedVolunteers: 8,
      focusTask: 'Use reachers to extract windblown plastics and cans caught in shrubs.',
      landmarkHint: 'Follows the crushed-gravel loop behind the community garden.',
    },
    {
      id: 'z4',
      zoneName: 'Basecamp: Sorting, Weighing & Refreshments',
      timeWindow: '10:30 – 11:00',
      assignedVolunteers: 24,
      focusTask: 'Consolidate bags, separate wet/dry/e-waste, weigh totals, and wrap up.',
      landmarkHint: 'Return to East Pavilion sorting tarps.',
    },
  ],
  teamRoles: [
    {
      id: 'r1',
      roleTitle: 'Drive Coordinator',
      initials: 'DC',
      headcount: 2,
      responsibilities: [
        'Run check-in sheet and deliver opening safety briefing',
        'Coordinate municipal pickup truck arrival at 11:00',
      ],
      accentTone: 'forest',
    },
    {
      id: 'r2',
      roleTitle: 'Zone Sweep Leads',
      initials: 'ZL',
      headcount: 3,
      responsibilities: [
        'Guide 6–7 volunteers per zone and carry rigid sharps bucket',
        'Enforce hydration breaks every 40 minutes',
      ],
      accentTone: 'leaf',
    },
    {
      id: 'r3',
      roleTitle: 'Sorting & Weigh-In Crew',
      initials: 'SW',
      headcount: 4,
      responsibilities: [
        'Manage Wet, Dry, and E-Waste tarps at East Pavilion',
        'Record final kilogram weights for the Impact Tracker',
      ],
      accentTone: 'amber',
    },
    {
      id: 'r4',
      roleTitle: 'Field Collectors',
      initials: 'FC',
      headcount: 15,
      responsibilities: [
        'Sweep assigned park sectors in pairs using gloves and reachers',
        'Flag heavy debris or hazardous items instead of lifting alone',
      ],
      accentTone: 'teal',
    },
  ],
  safetyBriefing: {
    hazards: [
      {
        id: 'h1',
        hazardTitle: 'Broken Glass & Sharp Metal Near Benches',
        severity: 'High',
        mitigation: 'Never pick up glass by hand; alert your Zone Lead to use tongs and the rigid bucket.',
      },
      {
        id: 'h2',
        hazardTitle: 'Park Access Road & Cyclist Traffic',
        severity: 'Moderate',
        mitigation: 'Keep high-visibility vests zipped when sweeping curbs or crossing the paved trail.',
      },
      {
        id: 'h3',
        hazardTitle: 'Discarded Batteries & Electronics',
        severity: 'Moderate',
        mitigation: 'Isolate leaking cells or power banks in the dedicated e-waste crate away from wet bags.',
      },
    ],
    briefingScript:
      'Good morning everyone, and thank you for showing up for Greenway Park! Today we are working in three zones over the next three hours. Please keep your gloves and high-visibility vest on at all times, use reachers inside dense bushes, and never touch broken glass or sharp items with bare hands—call your Zone Lead with the rigid bucket instead. Hydrate at the East Pavilion whenever you need a break, and bring full bags back by 10:30 so we can weigh and celebrate our impact together!',
  },
};
