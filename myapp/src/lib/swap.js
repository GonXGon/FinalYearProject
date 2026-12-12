// Swapping one exercise or meal in a saved plan for another suitable one.
import { MEAL_SLOTS, portionDay } from './mealPlan';
import { filterRecipes, findRecipe } from './recipes';
import { allowedExercises, suggestedPrescription } from './workoutPlan';

// The next allowed exercise in the same slot that is not already in the session, or null.
export function exerciseSwap(plan, profile, sessionIndex, itemIndex) {
  const session = plan.workouts.sessions[sessionIndex];
  const current = session?.items[itemIndex];
  if (!current) return null;

  const allowed = allowedExercises(profile);
  const slot = allowed.find(({ id }) => id === current.id)?.slot;
  if (!slot) return null;
  const options = allowed.filter((exercise) => exercise.slot === slot);
  const taken = session.items.map(({ id }) => id);
  const start = options.findIndex(({ id }) => id === current.id);
  for (let step = 1; step < options.length; step += 1) {
    const option = options[(start + step) % options.length];
    if (!taken.includes(option.id)) {
      const { sets, reps, rest } = suggestedPrescription(slot, option, profile);
      return { id: option.id, sets, reps, rest };
    }
  }
  return null;
}

export function swapExercise(plan, profile, sessionIndex, itemIndex) {
  const replacement = exerciseSwap(plan, profile, sessionIndex, itemIndex);
  if (!replacement) return null;
  const sessions = plan.workouts.sessions.map((session, index) =>
    index === sessionIndex
      ? { ...session, items: session.items.map((item, position) => (position === itemIndex ? replacement : item)) }
      : session
  );
  return { ...plan, workouts: { ...plan.workouts, sessions } };
}

// Replaces one meal with the next suitable recipe of the same kind and re-sizes that day's portions.
export function swapMeal(plan, profile, dayIndex, mealIndex) {
  const day = plan.meals.days?.[dayIndex];
  if (!day?.[mealIndex]) return null;

  const { type } = MEAL_SLOTS[mealIndex];
  const options = filterRecipes({
    type,
    diet: profile.diet,
    avoid: profile.avoid,
    exclude: profile.exclude,
    maxMinutes: Number(profile.cookingTime) || undefined,
  });
  const start = options.findIndex(({ id }) => id === day[mealIndex].id);
  const next = options.find((recipe, index) => index > start && recipe.id !== day[mealIndex].id) ??
    options.find(({ id }) => id !== day[mealIndex].id);
  if (!next) return null;

  const recipes = day.map(({ id }, index) => (index === mealIndex ? next : findRecipe(id)));
  const { meals } = portionDay(recipes, plan.targets.calories);
  const days = plan.meals.days.map((items, index) =>
    index === dayIndex ? meals.map(({ recipe, portion }) => ({ id: recipe.id, portion })) : items
  );
  return { ...plan, meals: { ...plan.meals, days } };
}
