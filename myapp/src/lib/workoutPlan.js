import { SCHEDULES, SLOTS, SPLITS, WEEKDAYS } from '../data/planExercises';
import { EXERCISES, LEVELS } from './exercises';

const BY_NAME = new Map(EXERCISES.map((exercise) => [exercise.name, exercise]));
const EXERCISES_PER_SESSION = { 30: 4, 45: 5, 60: 6 };
const BEGINNER_MAX_DAYS = 4;

const PRESCRIPTIONS = {
  strength: { compound: ['4–6', 180], isolation: ['8–12', 90] },
  muscle: { compound: ['8–12', 120], isolation: ['10–15', 75] },
  lose: { compound: ['10–15', 75], isolation: ['12–15', 60] },
  health: { compound: ['8–12', 90], isolation: ['10–15', 60] },
};

const MAX_SETS = { beginner: 3, intermediate: 5 };

function prescribe(slot, exercise, profile) {
  const fixed = basePrescription(slot, exercise, profile);
  // Check-ins add or remove a set, within limits. Core work is left alone.
  if (SLOTS[slot].kind === 'core') return fixed;
  const sets = fixed.sets + (Number(profile.setsAdjust) || 0);
  return { ...fixed, sets: Math.max(1, Math.min(MAX_SETS[profile.experience], sets)) };
}

function basePrescription(slot, exercise, { goal, experience }) {
  const { kind } = SLOTS[slot];
  const beginner = experience === 'beginner';
  const sets = beginner || kind === 'core' ? 2 : 3;
  if (kind === 'core') {
    return { sets, reps: exercise.name === 'Plank' ? '20–40 seconds' : '10–15', rest: 60 };
  }
  // Beginners practise with moderate weights whatever the goal; heavy sets come later.
  const [reps, rest] = PRESCRIPTIONS[beginner && goal === 'strength' ? 'health' : goal][kind];
  const bodyweight = exercise.equipment === 'body only' || exercise.name.startsWith('Bodyweight');
  const strong = goal === 'strength' && !beginner && kind === 'compound';
  return { sets: strong ? 4 : sets, reps: bodyweight ? '8–15' : reps, rest };
}

function allowed([name, needs, joints, ownLevel], { equipment, sore, experience }) {
  const exercise = BY_NAME.get(name);
  const level = ownLevel ?? exercise.level;
  return (
    LEVELS.indexOf(level) <= LEVELS.indexOf(experience) &&
    needs.every((item) => equipment.includes(item)) &&
    !joints.some((joint) => sore.includes(joint))
  );
}

// How many sessions, and how many exercises in each, a profile allows.
export function planLimits(profile) {
  const notes = [];
  let dayCount = Number(profile.days);
  if (profile.experience === 'beginner' && dayCount > BEGINNER_MAX_DAYS) {
    dayCount = BEGINNER_MAX_DAYS;
    notes.push(`We planned ${BEGINNER_MAX_DAYS} days so you have time to recover while training is new to you.`);
  }
  return { dayCount, perSession: EXERCISES_PER_SESSION[profile.minutes], notes };
}

// Every exercise this profile may do, with the slot it fills.
export function allowedExercises(profile) {
  return Object.entries(SLOTS).flatMap(([slot, { label, kind, options }]) =>
    options
      .filter((option) => allowed(option, profile))
      .map(([name, needs]) => ({ ...BY_NAME.get(name), slot, label, kind, needs }))
  );
}

// Sets, reps and rest the rules would give, as a guide for anything else that plans.
export function suggestedPrescription(slot, exercise, profile) {
  return prescribe(slot, exercise, profile);
}

// Returns { sessions, cardio, notes }. variant gives a different but equally suitable version.
export function buildWorkoutPlan(profile, variant = 0) {
  const { dayCount, perSession, notes } = planLimits(profile);
  const used = {};
  const missing = new Set();

  const sessions = SPLITS[dayCount].map(([name, slots], index) => {
    const items = [];
    for (const slot of slots) {
      if (items.length === perSession) break;
      const taken = items.map(({ id }) => id);
      const suitable = SLOTS[slot].options.filter(
        (option) => allowed(option, profile) && !taken.includes(BY_NAME.get(option[0]).id)
      );
      // Unloaded exercises are the fallback, except for core work where they are the norm.
      const loaded = suitable.filter(([, needs]) => needs.some((item) => item !== 'bands'));
      const choices = (SLOTS[slot].kind !== 'core' && loaded.length ? loaded : suitable).map(([exerciseName]) =>
        BY_NAME.get(exerciseName)
      );
      if (!choices.length) {
        missing.add(SLOTS[slot].label);
        continue;
      }
      // Rotate so the same slot later in the week gets a different exercise when there is one.
      const turn = (used[slot] ?? 0) + variant;
      used[slot] = (used[slot] ?? 0) + 1;
      const exercise = choices[turn % choices.length];
      items.push({ id: exercise.id, ...prescribe(slot, exercise, profile) });
    }
    return { day: WEEKDAYS[SCHEDULES[dayCount][index]], name, items };
  });

  if (missing.size) {
    notes.push(`Nothing suitable for: ${[...missing].join(', ')}. This is because of your equipment, experience or sore areas.`);
  }
  if (profile.sore.length) {
    notes.push('We left out exercises that load your sore areas. If something still hurts, stop and see a physiotherapist.');
  }

  const restDays = WEEKDAYS.filter((day) => !sessions.some((session) => session.day === day));
  const wantsCardio = profile.goal === 'lose' || profile.goal === 'health';
  const cardio = wantsCardio ? restDays.slice(0, 2).map((day) => ({ day, minutes: 25 })) : [];

  return { sessions: sessions.filter(({ items }) => items.length), cardio, notes };
}
