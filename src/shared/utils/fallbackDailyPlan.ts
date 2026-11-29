import { AQI_THRESHOLDS } from '../constants';
import type { AirQualitySnapshot } from '../schemas/aqi.schema';
import type { ConfidenceLevel, ImpactExplainer, PersonalizedDailyPlan } from '../schemas/plan.schema';
import type { HouseholdProfile } from '../schemas/profile.schema';
import { getLocalizedAqiText } from './aqiCategories';
import { estimateCommuteCo2eSavedGrams, summarizeForecastWindows } from './impactMath';

function makeImpact(
  why: string,
  estimatedEffect: string,
  confidence: ConfidenceLevel,
  isEstimateDisclaimer: string,
): ImpactExplainer {
  return { why, estimatedEffect, confidence, isEstimateDisclaimer };
}

function buildFallbackRoutines(
  profile: HouseholdProfile,
  highSmog: boolean,
  bestLabel: string,
  maskLabel: string,
): PersonalizedDailyPlan['routines'] {
  const isHi = profile.language === 'hi';
  return [
    {
      period: 'morning',
      title: isHi ? 'सुबह का स्मॉग बचाव' : 'Morning Inversion Protection',
      action: highSmog
        ? 'Keep external windows closed until mid-morning; wipe dusty sills with a damp cloth instead of dry sweeping.'
        : 'Check local AQI before opening windows; use damp mopping to avoid resuspending settled dust.',
      commuteGuidance:
        profile.commuteMode === 'walk_cycle' || profile.commuteMode === 'two_wheeler'
          ? `Wear a ${maskLabel} during morning rush hour and pick side streets away from main diesel traffic.`
          : 'Prefer metro/bus or keep car AC on recirculate mode on congested corridors.',
      impact: makeImpact(
        'Winter temperature inversions trap fine PM2.5 near ground level before sunrise warming disperses it.',
        'Approx. 25–45% lower peak morning PM2.5 inhalation',
        'medium',
        'Directional estimate based on urban dispersion studies; not medical advice.',
      ),
    },
    {
      period: 'afternoon',
      title: isHi ? 'दोपहर वेंटिलेशन विंडो' : 'Midday Air Exchange & Activity',
      action: `Use ${bestLabel} for brief 15–20 minute cross-ventilation if outdoor AQI is lower than indoors.`,
      commuteGuidance:
        'Combine errands into a single midday trip when thermal mixing lowers roadside NO2.',
      impact: makeImpact(
        'Afternoon sunlight increases mixing height, typically lowering ground-level particulate density compared to dawn.',
        'Approx. 15–30% lower CO2 & VOC buildup indoors',
        'medium',
        'Varies with local wind speed and proximity to construction or arterial roads.',
      ),
    },
    {
      period: 'evening',
      title: isHi ? 'शाम का इनडोर सुरक्षा चरण' : 'Evening Indoor Seal & Filtration',
      action: profile.ownsAirPurifier
        ? 'Close outer doors before evening rush hour and run your HEPA purifier in the main living/sleeping room.'
        : 'Seal door/window gaps with rolled damp towels or weatherstripping and run a DIY box-fan MERV-13 filter.',
      commuteGuidance:
        'Avoid evening outdoor jogging near traffic junctions; shift stretching or play indoors.',
      impact: makeImpact(
        'Evening traffic and cooling air rapidly rebuild PM2.5 concentrations outdoors and indoors.',
        profile.ownsAirPurifier
          ? 'Approx. 50–75% lower bedroom PM2.5 with closed windows'
          : 'Approx. 35–55% lower indoor PM2.5 with a MERV-13 box-fan setup',
        'high',
        'Actual reduction depends on room size, seal tightness, and filter condition.',
      ),
    },
  ];
}

function buildFallbackIndoorHacks(
  ownsAirPurifier: boolean,
): PersonalizedDailyPlan['indoorHacks'] {
  return [
    {
      rank: 1,
      title: ownsAirPurifier ? 'Single-Room Clean-Air Zone' : 'DIY Box-Fan + MERV-13 Filter',
      costTier: ownsAirPurifier ? 'free' : 'low_cost',
      steps: ownsAirPurifier
        ? 'Keep doors shut in the bedroom at night and run the purifier continuously on medium-low.'
        : 'Tape a 20x20 MERV-13 furnace filter securely to the intake side of a standard box fan.',
      honestyNote:
        'Houseplants alone remove negligible PM2.5 at home scale—mechanical filtration is far more effective.',
      impact: makeImpact(
        'Mechanical HEPA/MERV-13 media physically traps fine soot and dust particles circulating indoors.',
        'Approx. 40–70% indoor PM2.5 reduction in a closed room',
        'high',
        'Assumes room size matches fan/purifier airflow (CADR) and doors remain closed.',
      ),
    },
    {
      rank: 2,
      title: 'Damp-Cloth Dusting & Door-Gap Sealing',
      costTier: 'free',
      steps:
        'Seal under-door gaps with a rolled towel during smog spikes and wipe floors with a damp mop.',
      honestyNote:
        'Dry brooming kicks settled PM10 back into breathing height; wet wiping captures it safely.',
      impact: makeImpact(
        'Reduces outdoor infiltration through drafts and stops re-suspension of settled soot indoors.',
        'Approx. 10–25% lower indoor dust resuspension',
        'medium',
        'Estimate depends on building draftiness and cleaning frequency.',
      ),
    },
    {
      rank: 3,
      title: 'Smog-Smart Cooking & Incense Swap',
      costTier: 'free',
      steps:
        'Pause indoor incense, dhoop, and scented candles on high-AQI days; use lids and exhaust when cooking.',
      honestyNote:
        'Even natural incense releases substantial fine particulates inside sealed winter rooms.',
      impact: makeImpact(
        'Eliminating indoor combustion sources stops PM2.5 from compounding trapped outdoor smog.',
        'Approx. 30–50% fewer indoor particle peaks',
        'high',
        'Based on indoor combustion aerosol measurements; estimate only.',
      ),
    },
  ];
}

function buildFallbackAlternatives(
  savedGrams: number,
): PersonalizedDailyPlan['sustainableAlternatives'] {
  return [
    {
      title: 'Shift One Daily Trip to Metro, Bus, or Carpool',
      category: 'transport',
      action:
        'Replace solo fuel vehicle trips with public transit or a 3-person neighbourhood carpool twice a week.',
      impact: makeImpact(
        'Tailpipe exhaust is a major source of urban NO2 and secondary PM2.5 right at street breathing height.',
        `Approx. ${savedGrams} g CO2e saved per 12 km round trip`,
        'high',
        'Calculated using average urban passenger emission factors.',
      ),
    },
    {
      title: 'Zero Open Leaf or Waste Burning',
      category: 'waste',
      action:
        'Compost dry garden leaves or bag them for municipal collection instead of burning at street corners.',
      impact: makeImpact(
        'Low-temperature biomass burning releases dense smoke plumes rich in PM2.5 and toxic PAHs.',
        'Prevents ~15–30 g of direct PM2.5 per kg of dry waste burned',
        'medium',
        'Localized neighbourhood benefit; varies with waste moisture and volume.',
      ),
    },
    {
      title: 'Electric Kettle / Induction for Quick Heating',
      category: 'cooking_energy',
      action:
        'Use an electric kettle or induction plate for tea, boiling water, and reheating instead of open flame.',
      impact: makeImpact(
        'Induction transfers heat directly to cookware without producing indoor NO2 or combustion moisture.',
        'Approx. 50–80% lower kitchen NO2 during quick boils',
        'high',
        'Grid lifecycle emissions vary by region, while indoor air benefit is immediate.',
      ),
    },
  ];
}

/**
 * Deterministic fallback daily plan used when Gemini API is unavailable or rate-limited.
 * Ensures graceful degradation while maintaining full ImpactExplainer transparency and safety notices.
 */
export function buildFallbackDailyPlan(
  profile: HouseholdProfile,
  aqi: AirQualitySnapshot,
): PersonalizedDailyPlan {
  const isHi = profile.language === 'hi';
  const hasVulnerable =
    profile.household.hasChildren ||
    profile.household.hasElderly ||
    profile.household.hasRespiratorySensitivity;
  const { bestLabel, worstLabel } = summarizeForecastWindows(aqi.forecast);
  const { label: catLabel } = getLocalizedAqiText(aqi.category, profile.language);
  const savedGrams = estimateCommuteCo2eSavedGrams(
    profile.commuteMode === 'car_solo' ? 'car_solo' : 'two_wheeler',
    'public_transit',
    12,
  );
  const highSmog = aqi.aqi >= AQI_THRESHOLDS.HIGH_SMOG;
  const maskLabel = highSmog
    ? 'Fitted N95 / FFP2 respirator'
    : 'Surgical or KN95 mask in heavy traffic';

  return {
    isFallback: true,
    personalizationSummary: isHi
      ? `${profile.location.locality}, ${profile.location.city} (AQI ${aqi.aqi} · ${catLabel}) और आपके ${profile.household.householdSize}-सदस्यीय परिवार के लिए ऑफलाइन-सुरक्षित योजना तैयार की गई है।`
      : `Tailored for ${profile.location.locality}, ${profile.location.city} at AQI ${aqi.aqi} (${catLabel}) for a ${profile.household.householdSize}-person ${profile.homeType.replaceAll('_', ' ')} household.`,
    routines: buildFallbackRoutines(profile, highSmog, bestLabel, maskLabel),
    outdoorWindow: {
      recommendedWindow: bestLabel,
      avoidWindow: worstLabel,
      guidance: hasVulnerable
        ? 'Keep vigorous outdoor play/walks brief and avoid peak traffic hours for children, older adults, or asthma-sensitive members.'
        : 'Schedule outdoor errands during the lowest forecast window and move intense cardio indoors when AQI exceeds 150.',
      impact: makeImpact(
        'Shifting outdoor exertion away from peak inversion hours reduces total inhaled particle dose.',
        'Approx. 20–40% lower daily PM2.5 inhaled dose',
        'medium',
        'Dose estimate assumes steady breathing rate and typical urban diurnal smog curves.',
      ),
    },
    maskGuidance: {
      recommendedType: maskLabel,
      fitNote:
        'Pinch the nose bridge clip snugly and verify no air leaks around cheeks; replace when damp or soiled.',
      whoNeedsItMost: hasVulnerable
        ? 'Essential for adults commuting outdoors; consult a clinician before masking young children or severe respiratory patients.'
        : 'Recommended for anyone spending >15 minutes near busy roads when AQI > 150.',
      impact: makeImpact(
        'Electrostatic melt-blown filter layers capture sub-2.5 micron particles that cloth masks miss.',
        'Approx. 80–95% particle filtration when properly fitted',
        'high',
        'Filtration depends heavily on facial seal; beards and loose straps reduce effectiveness.',
      ),
    },
    cookingAndVentilation: {
      bestVentilationTime: bestLabel,
      cookingTips:
        'Run the kitchen exhaust hood (or open a leeward window briefly) while frying/tadka, and cover pans to limit indoor ultrafine spikes.',
      impact: makeImpact(
        'High-heat oil frying and gas burners can push indoor PM2.5 and NO2 higher than outdoor smog.',
        'Approx. 40–65% lower indoor cooking PM2.5 spikes',
        'high',
        'Measured across typical residential kitchen exhaust setups; not a clinical claim.',
      ),
    },
    indoorHacks: buildFallbackIndoorHacks(profile.ownsAirPurifier),
    sustainableAlternatives: buildFallbackAlternatives(savedGrams),
    safetyNotice: {
      medicalDisclaimer:
        'CleanBreath provides general environmental planning estimates, not medical diagnosis or treatment advice. Discuss personal respiratory plans with a qualified healthcare professional.',
      severeSymptomEscalation:
        'Seek urgent medical care immediately if anyone experiences chest pain, severe wheezing, persistent shortness of breath, dizziness, or bluish lips.',
    },
  };
}
