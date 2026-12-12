import counts from './exerciseCounts.json';

// slug is used in /exercises?group={slug}
export const GROUPS = [
  { slug: 'chest', name: 'Chest' },
  { slug: 'back', name: 'Back' },
  { slug: 'shoulders', name: 'Shoulders' },
  { slug: 'arms', name: 'Arms' },
  { slug: 'abs', name: 'Abs' },
  { slug: 'legs', name: 'Legs' },
  { slug: 'cardio', name: 'Cardio' },
].map((group) => ({ ...group, count: counts[group.slug] }));

export const EXERCISE_COUNT = GROUPS.reduce((total, { count }) => total + count, 0);

export const MUSCLE_GROUP = {
  chest: 'chest',
  lats: 'back',
  'middle back': 'back',
  'lower back': 'back',
  traps: 'back',
  shoulders: 'shoulders',
  neck: 'shoulders',
  biceps: 'arms',
  triceps: 'arms',
  forearms: 'arms',
  abdominals: 'abs',
  quadriceps: 'legs',
  hamstrings: 'legs',
  glutes: 'legs',
  calves: 'legs',
  adductors: 'legs',
  abductors: 'legs',
};

export function isGroup(slug) {
  return GROUPS.some((group) => group.slug === slug);
}
