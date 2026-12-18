import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateChecklistProgress,
  calculateWasteImpact,
  formatWhatsAppInvite,
  normalizeGeminiPlan,
  recalculateGearTotals,
  SAMPLE_CLEANUP_PLAN,
  SAMPLE_DRIVE_FORM,
  validateCleanupForm,
} from './cleanupLogic';

test('validateCleanupForm rejects empty required fields and accepts valid input', () => {
  const invalid = validateCleanupForm({
    driveName: ' ',
    date: '',
    time: '',
    durationHours: 0,
    location: 'AB',
    areaType: 'park',
    volunteers: 1,
  });

  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.driveName);
  assert.ok(invalid.errors.date);
  assert.ok(invalid.errors.time);
  assert.ok(invalid.errors.durationHours);
  assert.ok(invalid.errors.location);
  assert.ok(invalid.errors.volunteers);

  const valid = validateCleanupForm(SAMPLE_DRIVE_FORM);
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('calculateChecklistProgress returns accurate counts and percentage', () => {
  const empty = calculateChecklistProgress([]);
  assert.deepEqual(empty, { completed: 0, total: 0, percentage: 0 });

  const progress = calculateChecklistProgress(SAMPLE_CLEANUP_PLAN.checklist);
  assert.equal(progress.completed, 2);
  assert.equal(progress.total, 6);
  assert.equal(progress.percentage, 33);
});

test('recalculateGearTotals scales per-volunteer gear and preserves fixed station counts', () => {
  const scaled = recalculateGearTotals(SAMPLE_CLEANUP_PLAN.safetyGear, 40);
  const gloves = scaled.find((g) => g.id === 'g1');
  const reachers = scaled.find((g) => g.id === 'g2');
  const buckets = scaled.find((g) => g.id === 'g5');

  assert.equal(gloves?.totalQuantity, 40);
  assert.equal(reachers?.totalQuantity, 20);
  assert.equal(buckets?.totalQuantity, 4);
});

test('calculateWasteImpact computes total kg, percentages, CO2 avoided, and eco message', () => {
  const zeroImpact = calculateWasteImpact({ wetKg: 0, dryKg: 0, eWasteKg: 0 });
  assert.equal(zeroImpact.totalKg, 0);
  assert.equal(zeroImpact.co2AvoidedKg, 0);
  assert.ok(zeroImpact.ecoMessage.includes('Log your collected'));

  const activeImpact = calculateWasteImpact({ wetKg: 20, dryKg: 25, eWasteKg: 5 });
  assert.equal(activeImpact.totalKg, 50);
  assert.equal(activeImpact.segments[0].percentage, 40);
  assert.equal(activeImpact.segments[1].percentage, 50);
  assert.equal(activeImpact.segments[2].percentage, 10);
  assert.equal(activeImpact.co2AvoidedKg, 72);
  assert.ok(activeImpact.ecoMessage.includes('50 kg'));
});

test('formatWhatsAppInvite includes key event details and zones', () => {
  const text = formatWhatsAppInvite(SAMPLE_DRIVE_FORM, SAMPLE_CLEANUP_PLAN);
  assert.ok(text.includes(SAMPLE_DRIVE_FORM.driveName));
  assert.ok(text.includes(SAMPLE_DRIVE_FORM.location));
  assert.ok(text.includes('24 volunteers'));
  assert.ok(text.includes('Zone A: East Pavilion'));
});

test('normalizeGeminiPlan sanitizes partial model JSON safely', () => {
  const normalized = normalizeGeminiPlan(
    {
      summary: 'Lakefront drive plan',
      checklist: [{ title: 'Stage recycling bags', category: 'Preparation' }],
      safetyGear: [{ item: 'Gloves', perVolunteer: 1, unit: 'pairs', notes: 'Wear always' }],
      routePlan: [{ zoneName: 'North Pier', timeWindow: '08:00 - 09:00', assignedVolunteers: 10 }],
      teamRoles: [{ roleTitle: 'Shore Captain', headcount: 2, responsibilities: ['Lead pier team'] }],
      safetyBriefing: {
        hazards: [{ hazardTitle: 'Slippery rocks', severity: 'High', mitigation: 'Stay on dry stones' }],
        briefingScript: 'Stay safe around water.',
      },
    },
    18
  );

  assert.equal(normalized.checklist.length, 1);
  assert.equal(normalized.checklist[0].completed, false);
  assert.equal(normalized.safetyGear[0].totalQuantity, 18);
  assert.equal(normalized.teamRoles[0].initials, 'SC');
  assert.equal(normalized.safetyBriefing.hazards[0].severity, 'High');
});
