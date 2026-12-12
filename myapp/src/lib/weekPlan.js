import { buildBestMealPlan } from './mealPlan';
import { planBlock } from './profile';
import { calculateTargets } from './targets';
import { buildWorkoutPlan } from './workoutPlan';

// Profile fields that do not change what a plan should contain.
const NOT_IN_KEY = ['updatedAt', 'aiConsent'];

// The parts of a profile that change a plan, so we can tell when a saved plan is out of date.
export function planKey(profile) {
  const entries = Object.entries(profile).filter(([name]) => !NOT_IN_KEY.includes(name));
  return JSON.stringify(entries.sort(([a], [b]) => a.localeCompare(b)));
}

// A whole week: targets, workouts and meals. Stored as ids, so it stays small in the database.
export function buildWeekPlan(profile, variant = 0, random = Math.random) {
  const block = planBlock(profile);
  if (block) return { error: block };

  const targets = calculateTargets(profile);
  const meals = buildBestMealPlan(
    {
      dayCount: 7,
      calories: targets.calories,
      protein: targets.protein,
      diet: profile.diet,
      avoid: profile.avoid,
      exclude: profile.exclude,
      maxMinutes: Number(profile.cookingTime) || undefined,
    },
    random
  );

  if (meals.days) targets.notes.push(...proteinNotes(meals.days, targets));

  return {
    key: planKey(profile),
    variant,
    targets,
    workouts: buildWorkoutPlan(profile, variant),
    meals: meals.error
      ? { error: meals.error }
      : { days: meals.days.map((day) => day.meals.map(({ recipe, portion }) => ({ id: recipe.id, portion }))) },
  };
}

// A note when meals fall well short of the protein target.
export function proteinNotes(days, targets) {
  const protein = Math.round(days.reduce((sum, { totals }) => sum + totals.protein, 0) / days.length);
  if (protein >= targets.protein * 0.9) return [];
  return [
    `These meals average ${protein} g of protein a day, below your ${targets.protein} g target. Loosening a food choice would help.`,
  ];
}

// Fills the gaps Realtime Database leaves where a list was empty.
export function completePlan(stored) {
  if (!stored) return null;
  const { workouts = {}, targets, meals } = stored;
  return {
    ...stored,
    targets: { ...targets, notes: targets.notes ?? [] },
    workouts: { sessions: workouts.sessions ?? [], cardio: workouts.cardio ?? [], notes: workouts.notes ?? [] },
    meals: meals ?? {},
  };
}
