import type { BudgetLevel, CommuteMode, HomeType } from '../../shared/schemas/profile.schema';

export const COMMUTE_OPTIONS: readonly { value: CommuteMode; label: string }[] = [
  { value: 'walk_cycle', label: 'Walk / Cycle' },
  { value: 'public_transit', label: 'Metro / Bus' },
  { value: 'two_wheeler', label: 'Two-Wheeler' },
  { value: 'carpool', label: 'Carpool' },
  { value: 'car_solo', label: 'Car / Cab' },
  { value: 'work_from_home', label: 'Work From Home' },
];

export const HOME_OPTIONS: readonly { value: HomeType; label: string }[] = [
  { value: 'apartment_high_rise', label: 'Apartment (High-Rise)' },
  { value: 'apartment_low_rise', label: 'Low-Rise / Ground Floor' },
  { value: 'independent_house', label: 'Independent House' },
  { value: 'shared_housing', label: 'Shared Housing' },
];

export const PURIFIER_OPTIONS: readonly { value: 'yes' | 'no'; label: string }[] = [
  { value: 'yes', label: 'Yes, I have one' },
  { value: 'no', label: 'No purifier' },
];

export const BUDGET_OPTIONS: readonly { value: BudgetLevel; label: string }[] = [
  { value: 'low', label: 'Free / Low cost' },
  { value: 'medium', label: 'Moderate' },
  { value: 'flexible', label: 'Premium / Flexible' },
];
