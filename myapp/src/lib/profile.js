export const GOALS = [
  { value: 'muscle', label: 'Build muscle' },
  { value: 'strength', label: 'Get stronger' },
  { value: 'lose', label: 'Lose fat' },
  { value: 'health', label: 'Stay healthy' },
];

export const SEXES = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'average', label: 'Prefer not to say' },
];

export const EXPERIENCE = [
  { value: 'beginner', label: 'New to training' },
  { value: 'intermediate', label: 'Six months or more' },
];

export const ACTIVITY = [
  { value: 'sitting', label: 'Mostly sitting' },
  { value: 'feet', label: 'On my feet a lot' },
  { value: 'physical', label: 'Physical work' },
];

export const DAYS = [2, 3, 4, 5, 6].map((count) => ({ value: String(count), label: `${count} days` }));

export const SESSION_LENGTHS = [
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '60 minutes' },
];

const options = (values) => values.map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }));

export const EQUIPMENT = options(['dumbbells', 'barbell', 'bench', 'kettlebell', 'cables', 'machines', 'pull-up bar', 'bands']);

export const SORE_AREAS = options(['shoulders', 'elbows or wrists', 'lower back', 'hips', 'knees']);

export const COOKING_TIMES = [
  { value: '', label: 'Any time' },
  { value: '20', label: 'Up to 20 minutes' },
  { value: '30', label: 'Up to 30 minutes' },
  { value: '40', label: 'Up to 40 minutes' },
];

export const EMPTY_PROFILE = {
  goal: 'muscle',
  age: '',
  sex: 'average',
  heightCm: '',
  weightKg: '',
  experience: 'beginner',
  activity: 'sitting',
  days: '3',
  minutes: '45',
  equipment: [],
  sore: [],
  diet: '',
  avoid: [],
  exclude: '',
  cookingTime: '',
  needsAdvice: false,
  aiConsent: false,
  notes: '',
  // Set by weekly check-ins, see lib/progress.js.
  calorieAdjust: 0,
  setsAdjust: 0,
};

export const NOTES_LIMIT = 300;

export const LIMITS = {
  age: [13, 100, 'Age'],
  heightCm: [120, 230, 'Height in centimetres'],
  weightKg: [30, 300, 'Weight in kilograms'],
};

// Realtime Database drops empty lists and empty text, so stored profiles can have gaps.
export function completeProfile(stored) {
  return stored ? { ...EMPTY_PROFILE, ...stored } : null;
}

export function validateProfile(profile) {
  return Object.entries(LIMITS)
    .filter(([name, [min, max]]) => {
      const value = Number(profile[name]);
      return profile[name] === '' || !(value >= min && value <= max);
    })
    .map(([, [min, max, label]]) => `${label} must be between ${min} and ${max}.`);
}

// Why we will not make a plan for someone, or null. These people need advice we cannot give.
export function planBlock(profile) {
  if (Number(profile.age) < 18) {
    return 'Plans are for adults. If you are under 18, ask a parent, teacher or coach to help you plan training and food.';
  }
  if (profile.needsAdvice) {
    return 'Please speak to a doctor, midwife or physiotherapist before starting a plan. They can tell you what is safe for you. You can still browse exercises and meals.';
  }
  return null;
}
