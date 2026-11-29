import { expect, test } from '@playwright/test';

const MOCK_AQI = {
  locationLabel: 'Indiranagar, Bengaluru',
  lat: 12.978,
  lng: 77.641,
  aqi: 168,
  category: 'unhealthy',
  dominantPollutant: 'pm25',
  pollutants: { pm25: 88, pm10: 140, no2: 42, o3: 36 },
  forecast: [
    { hourLabel: '07:00', aqi: 210, category: 'very_unhealthy', isLowerPollutionWindow: false },
    { hourLabel: '14:00', aqi: 125, category: 'sensitive', isLowerPollutionWindow: true },
  ],
  fetchedAt: '2026-11-29T08:00:00Z',
  source: 'Playwright Mock AQ',
  isFallback: false,
};

const MOCK_PLAN = {
  isFallback: false,
  personalizationSummary:
    'Indiranagar household plan calibrated for indoor sealing and transit commute.',
  routines: [
    {
      period: 'morning',
      title: 'Morning Inversion Guard',
      action: 'Keep exterior doors shut until late morning dispersion.',
      commuteGuidance: 'Wear an N95 respirator during bus/metro interchange.',
      impact: {
        why: 'Morning inversion keeps exhaust close to sidewalk height.',
        estimatedEffect: 'Approx. 35% lower morning PM2.5 inhalation',
        confidence: 'medium',
        isEstimateDisclaimer: 'Directional environmental estimate only.',
      },
    },
    {
      period: 'afternoon',
      title: 'Midday Cross-Ventilation',
      action: 'Air bedrooms briefly at 14:00 during the lower-pollution window.',
      commuteGuidance: 'Consolidate afternoon errands into one midday trip.',
      impact: {
        why: 'Daytime warming lifts near-surface pollutants.',
        estimatedEffect: 'Approx. 20% lower indoor CO2 accumulation',
        confidence: 'medium',
        isEstimateDisclaimer: 'Depends on local wind speed.',
      },
    },
    {
      period: 'evening',
      title: 'Evening HEPA Protection',
      action: 'Run bedroom filtration and seal door gaps before evening rush.',
      commuteGuidance: 'Move evening stretching indoors away from arterial junctions.',
      impact: {
        why: 'Evening cooling concentrates traffic particulates indoors.',
        estimatedEffect: 'Approx. 55% lower bedroom PM2.5',
        confidence: 'high',
        isEstimateDisclaimer: 'Assumes closed room volume.',
      },
    },
  ],
  outdoorWindow: {
    recommendedWindow: '14:00–16:00',
    avoidWindow: '07:00–09:00',
    guidance: 'Reserve brief outdoor errands for early afternoon.',
    impact: {
      why: 'Higher afternoon mixing boundary dilutes particulates.',
      estimatedEffect: 'Approx. 25% lower inhaled dose',
      confidence: 'medium',
      isEstimateDisclaimer: 'Directional estimate.',
    },
  },
  maskGuidance: {
    recommendedType: 'Fitted N95 / FFP2 respirator',
    fitNote: 'Press the nose clip firmly with both hands to verify perimeter seal.',
    whoNeedsItMost: 'Commuters on two-wheelers or waiting beside busy avenues.',
    impact: {
      why: 'Electrostatic filtration captures fine combustion aerosols.',
      estimatedEffect: 'Approx. 90% filtration when fitted properly',
      confidence: 'high',
      isEstimateDisclaimer: 'Effectiveness depends on facial fit.',
    },
  },
  cookingAndVentilation: {
    bestVentilationTime: '14:00',
    cookingTips: 'Run the kitchen chimney during high-heat frying and cover simmering pots.',
    impact: {
      why: 'Sautéing and gas stoves spike kitchen PM2.5.',
      estimatedEffect: 'Approx. 50% lower kitchen particle peaks',
      confidence: 'high',
      isEstimateDisclaimer: 'Measurement average across residential kitchens.',
    },
  },
  indoorHacks: [
    {
      rank: 1,
      title: 'Box-Fan MERV-13 Clean Air Cube',
      costTier: 'low_cost',
      steps: 'Seal a MERV-13 filter flush to a 50 cm box fan intake and run on medium.',
      honestyNote: 'Houseplants remove negligible PM2.5 compared to mechanical airflow.',
      impact: {
        why: 'MERV-13 pleats capture sub-2.5 micron soot continuously.',
        estimatedEffect: 'Approx. 45–65% PM2.5 reduction in closed bedrooms',
        confidence: 'high',
        isEstimateDisclaimer: 'Depends on fan CADR and door sealing.',
      },
    },
    {
      rank: 2,
      title: 'Damp Mop Instead of Dry Sweep',
      costTier: 'free',
      steps: 'Use a wet mop and damp cloth on window sills to prevent dust resuspension.',
      honestyNote: 'Dry brooming pushes settled soot back into breathing height.',
      impact: {
        why: 'Water traps coarse and fine settled dust.',
        estimatedEffect: 'Approx. 10–25% lower dust resuspension',
        confidence: 'medium',
        isEstimateDisclaimer: 'Varies by flooring and outdoor infiltration.',
      },
    },
    {
      rank: 3,
      title: 'Door Draft Roll Towel Seal',
      costTier: 'free',
      steps: 'Place rolled damp cotton towels along exterior door bottom gaps.',
      honestyNote: 'Simple barrier works best together with closed latches.',
      impact: {
        why: 'Cuts hall and street corridor smog drafts.',
        estimatedEffect: 'Approx. 15–20% slower indoor AQI rise',
        confidence: 'medium',
        isEstimateDisclaimer: 'Estimate depends on frame tightness.',
      },
    },
  ],
  sustainableAlternatives: [
    {
      title: 'Switch One Weekly Solo Drive to Metro',
      category: 'transport',
      action: 'Take feeder metro for city-centre commutes twice weekly.',
      impact: {
        why: 'Cuts street-level tailpipe NO2 and brake particulates.',
        estimatedEffect: 'Approx. 1,500 g CO2e saved per round trip',
        confidence: 'high',
        isEstimateDisclaimer: 'Calculated via DEFRA urban emission factors.',
      },
    },
    {
      title: 'Compost Garden Leaves Instead of Burning',
      category: 'waste',
      action: 'Coordinate RWA leaf composting bins for winter sweepings.',
      impact: {
        why: 'Avoids smoldering biomass PM2.5 plumes.',
        estimatedEffect: 'Prevents 15–30 g PM2.5 per kg dry leaves',
        confidence: 'medium',
        isEstimateDisclaimer: 'EPA AP-42 factor range.',
      },
    },
    {
      title: 'Boil Water in Covered Electric Kettle',
      category: 'cooking_energy',
      action: 'Use enclosed electric kettle or induction for tea and boiling.',
      impact: {
        why: 'Zero open-flame NO2 inside closed kitchens.',
        estimatedEffect: 'Approx. 50–80% lower kitchen NO2',
        confidence: 'high',
        isEstimateDisclaimer: 'Immediate indoor air improvement.',
      },
    },
  ],
  safetyNotice: {
    medicalDisclaimer: 'Informational air-quality planning guidance only, not medical diagnosis.',
    severeSymptomEscalation: 'Seek urgent medical care for chest tightness or persistent wheezing.',
  },
};

const MOCK_CHECKLIST_IMPACT = {
  why: 'Minimizes intense breathing of peak morning PM2.5.',
  estimatedEffect: 'Approx. 35% lower exposure during school hours',
  confidence: 'high',
  isEstimateDisclaimer: 'Observational exposure model estimate.',
};

const MOCK_CHECKLIST = {
  settingType: 'school',
  locality: 'Indiranagar, Bengaluru',
  aqi: 168,
  category: 'unhealthy',
  shareableText: 'CleanBreath School Smog Action Checklist — Indiranagar, Bengaluru (AQI 168)',
  items: [
    {
      id: 'chk-school-1',
      audience: 'Principal & PT Teachers',
      action: 'Move PE & assembly indoors on red/purple AQI days',
      frequency: 'Daily 07:00 check',
      impact: MOCK_CHECKLIST_IMPACT,
    },
    {
      id: 'chk-school-2',
      audience: 'Gate Security & Transport',
      action: 'Enforce engine-off pickup zones outside school gates',
      frequency: 'Drop-off & dispersal',
      impact: MOCK_CHECKLIST_IMPACT,
    },
    {
      id: 'chk-school-3',
      audience: 'Facilities Team',
      action: 'Keep wet-mopping logs and seal cracked classroom door frames',
      frequency: 'Twice daily',
      impact: MOCK_CHECKLIST_IMPACT,
    },
    {
      id: 'chk-school-4',
      audience: 'School Nurse',
      action: 'Stock spacer inhalers and log asthma-care check-ins cleanly',
      frequency: 'Ongoing',
      impact: MOCK_CHECKLIST_IMPACT,
    },
  ],
};

test.describe('CleanBreath E2E critical user journey', () => {
  test('walks onboarding -> dashboard -> hacks -> ask (SSE) -> community -> settings', async ({
    page,
  }) => {
    await page.route('**/api/aqi**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_AQI),
      });
    });

    await page.route('**/api/plan', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_PLAN),
      });
    });

    await page.route('**/api/community/checklist', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_CHECKLIST),
      });
    });

    await page.route('**/api/chat', async (route) => {
      const ssePayload = [
        'data: {"type":"chunk","text":"Wait until 14:00 today before opening windows in Indiranagar."}\n\n',
        'data: {"type":"done"}\n\n',
      ].join('');
      await route.fulfill({
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
        body: ssePayload,
      });
    });

    await page.goto('/');
    await expect(page.getByRole('button', { name: /Change neighbourhood/i })).toBeVisible();

    // 1. Onboarding wizard flow
    await page.getByRole('button', { name: /Change neighbourhood/i }).click();
    await expect(page.getByText('Where does your family live?')).toBeVisible();
    await page.getByLabel('Locality / Sector').fill('Indiranagar');
    await page.getByRole('button', { name: 'Next: Household' }).click();

    await expect(page.getByText('Who is in your household?')).toBeVisible();
    await page.getByRole('button', { name: 'Next: Lifestyle' }).click();

    await expect(page.getByText('Daily routine and home setup')).toBeVisible();
    await page.getByRole('button', { name: 'See today’s air plan' }).click();

    // 2. Dashboard view renders personalized routines
    await expect(page.getByText('Morning Inversion Guard').first()).toBeVisible();

    // 3. Indoor Hacks tab
    await page.getByRole('button', { name: 'Hacks' }).click();
    await expect(page.getByRole('heading', { name: 'Indoor air hacks' })).toBeVisible();
    await expect(page.getByText('Box-Fan MERV-13 Clean Air Cube')).toBeVisible();

    // 4. Ask tab with streamed SSE reply
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('heading', { name: 'Ask CleanBreath' })).toBeVisible();
    await page
      .getByPlaceholder('Ask about masks, windows, or kids…')
      .fill('Best time to open windows?');
    await page.getByRole('button', { name: 'Send question' }).click();
    await expect(
      page.getByText('Wait until 14:00 today before opening windows in Indiranagar.'),
    ).toBeVisible();

    // 5. Community tab
    await page.getByRole('button', { name: 'Community' }).click();
    await expect(page.getByRole('heading', { name: 'Community checklist' })).toBeVisible();
    await page.getByRole('button', { name: 'School Campus' }).click();
    await expect(
      page.getByText('Move PE & assembly indoors on red/purple AQI days'),
    ).toBeVisible();

    // 6. Settings tab: text size, theme, and language toggle
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await page.getByRole('button', { name: '18px' }).click();
    expect(await page.evaluate(() => document.documentElement.style.fontSize)).toBe('18px');

    await page.getByRole('button', { name: 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.getByRole('button', { name: 'हिन्दी (Hindi)', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  });
});
