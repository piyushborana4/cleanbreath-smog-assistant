import { AQI_THRESHOLDS } from '../constants';
import type {
  CommunityChecklist,
  CommunityChecklistItem,
  CommunityChecklistRequest,
} from '../schemas/community.schema';
import type { ConfidenceLevel } from '../schemas/plan.schema';

function makeChecklistItem(
  id: string,
  audience: string,
  action: string,
  frequency: string,
  why: string,
  estimatedEffect: string,
  confidence: ConfidenceLevel,
  isEstimateDisclaimer: string,
): CommunityChecklistItem {
  return {
    id,
    audience,
    action,
    frequency,
    impact: { why, estimatedEffect, confidence, isEstimateDisclaimer },
  };
}

function getSchoolChecklistItems(aqi: number): CommunityChecklistItem[] {
  return [
    makeChecklistItem(
      'school-1',
      'School Leadership & PE Staff',
      aqi >= AQI_THRESHOLDS.HIGH_SMOG
        ? 'Move morning assembly and physical education indoors until AQI drops below 150.'
        : 'Keep outdoor sports brief and schedule them during the midday lower-AQI window.',
      'Daily 07:00 check',
      'Children breathe faster per body weight during active play, increasing particle uptake.',
      'Approx. 30–50% lower peak PM2.5 dose during school hours',
      'high',
      'Environmental exposure estimate; follow local education authority advisories.',
    ),
    makeChecklistItem(
      'school-2',
      'Transport & Parents',
      'Enforce a strict "Engine Off" drop-off zone at the school gate and encourage bus/carpool.',
      'Morning & afternoon pickup',
      'Idling vehicles concentrate NO2 and soot right at child breathing height near gates.',
      'Approx. 1,200 g CO2e saved per shared carpool + cleaner gate air',
      'high',
      'Average urban gate-idling estimate; varies with fleet fuel mix.',
    ),
    makeChecklistItem(
      'school-3',
      'Facility Staff',
      'Use damp mopping in classrooms instead of dry sweeping and service classroom filters.',
      'Twice daily',
      'Wet cleaning traps settled soot without kicking dust back into classroom air.',
      'Approx. 15–25% lower indoor coarse dust resuspension',
      'medium',
      'Estimate depends on classroom ventilation and occupancy.',
    ),
    makeChecklistItem(
      'school-4',
      'Infirmary & Teachers',
      'Keep an updated asthma action list and watch for persistent cough or wheezing.',
      'Ongoing',
      'Early recognition lets staff move sensitive students to cleaner rooms and alert parents quickly.',
      'Faster symptom escalation response (safety safeguard)',
      'high',
      'Operational preparedness measure, not a medical protocol.',
    ),
  ];
}

function getSocietyChecklistItems(): CommunityChecklistItem[] {
  return [
    makeChecklistItem(
      'society-1',
      'Security & Maintenance',
      'Prohibit burning dry leaves, garden trimmings, or waste inside or beside the compound.',
      'Zero tolerance daily',
      'Smoldering biomass emits dense PM2.5 plumes that drift directly into ground-floor flats.',
      'Prevents ~15–30 g PM2.5 per kg of unburned garden waste',
      'high',
      'Localized compound air estimate; depends on wind dispersion.',
    ),
    makeChecklistItem(
      'society-2',
      'Facility Management',
      'Pre-wet sweeping paths and cover construction or repair sand piles with tarpaulins.',
      'Daily morning sweep',
      'Light misting binds road dust so brooms do not create breathing-level particulate clouds.',
      'Approx. 25–40% lower courtyard dust spikes',
      'medium',
      'Practical dust-suppression estimate; avoid wasting potable water.',
    ),
    makeChecklistItem(
      'society-3',
      'Residents & Car Owners',
      'Set up a society WhatsApp carpool sheet for shared office and school commutes.',
      'Weekly coordination',
      'Fewer cold-start tailpipes in the basement/driveway cut NO2 and carbon emissions.',
      'Approx. 1,400–2,000 g CO2e saved per shared 12 km trip',
      'high',
      'Based on standard urban passenger car emission factors.',
    ),
    makeChecklistItem(
      'society-4',
      'DG Set / Backup Operators',
      'Inspect backup diesel generators for timely filter servicing and avoid unnecessary test idling.',
      'Weekly maintenance check',
      'Unmaintained diesel generators emit concentrated black carbon and sulfur/nitrogen oxides.',
      'Approx. 15–30% lower localized exhaust soot during outages',
      'medium',
      'Depends on generator age, load, and emission-control equipment.',
    ),
  ];
}

/**
 * Formats a community checklist into a plain-text WhatsApp/email shareable block.
 */
export function formatCommunityShareText(
  settingType: CommunityChecklistRequest['settingType'],
  locality: string,
  aqi: number,
  items: CommunityChecklistItem[],
): string {
  const header =
    settingType === 'school'
      ? `CleanBreath School Smog Action Checklist — ${locality} (AQI ${aqi})`
      : `CleanBreath Neighbourhood / RWA Checklist — ${locality} (AQI ${aqi})`;

  const lines = [
    header,
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. [${item.audience}] ${item.action}\n   Why: ${item.impact.why}\n   Est. Impact: ${item.impact.estimatedEffect} (Confidence: ${item.impact.confidence})`,
    ),
    '',
    'Note: Estimates are directional environmental guidance, not medical advice. Seek urgent care for severe breathing symptoms.',
  ];

  return lines.join('\n');
}

/**
 * Deterministic fallback community checklist for apartment societies or schools.
 */
export function buildFallbackCommunityChecklist(
  req: CommunityChecklistRequest,
): CommunityChecklist {
  const items =
    req.settingType === 'school' ? getSchoolChecklistItems(req.aqi) : getSocietyChecklistItems();

  return {
    settingType: req.settingType,
    locality: req.locality,
    aqi: req.aqi,
    category: req.category,
    items,
    shareableText: formatCommunityShareText(req.settingType, req.locality, req.aqi, items),
  };
}
