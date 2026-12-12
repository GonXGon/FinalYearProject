import { filterRecipes } from './recipes';

// Share of the day's calories for each meal.
export const MEAL_SLOTS = [
  { type: 'breakfast', share: 0.25 },
  { type: 'lunch', share: 0.3 },
  { type: 'dinner', share: 0.33 },
  { type: 'snack', share: 0.12 },
];
const NUTRIENTS = ['kcal', 'protein', 'carbs', 'fat'];

export const MIN_CALORIES = 1200;
export const MAX_CALORIES = 3500;

function pickPortion(recipe, target) {
  const portion = Math.round((target / recipe.nutrition.kcal) * 4) / 4;
  return Math.min(2.5, Math.max(0.5, portion));
}

function shuffle(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Returns { days } or { error }. Each day is { meals: [{ recipe, portion }], totals }.
export function buildMealPlan({ dayCount, calories, diet, avoid, exclude, maxMinutes }, random = Math.random) {
  if (!(calories >= MIN_CALORIES && calories <= MAX_CALORIES)) {
    return { error: `Choose between ${MIN_CALORIES} and ${MAX_CALORIES} calories a day.` };
  }

  const pools = MEAL_SLOTS.map(({ type }) => shuffle(filterRecipes({ type, diet, avoid, exclude, maxMinutes }), random));
  const empty = MEAL_SLOTS.filter((slot, index) => !pools[index].length).map(({ type }) => type);
  if (empty.length) return { error: `No ${empty.join(' or ')} recipes match. Try removing a filter.` };

  const days = Array.from({ length: dayCount }, (_, day) =>
    portionDay(pools.map((pool) => pool[day % pool.length]), calories)
  );

  return { days };
}

// Sizes one day's breakfast, lunch, dinner and snack (in that order) to a calorie target.
export function portionDay(recipes, calories) {
  let remaining = calories;
  let remainingShare = 1;
  const meals = MEAL_SLOTS.map(({ share }, index) => {
    // Later meals make up for the rounding of earlier portions.
    const target = (remaining * share) / remainingShare;
    const recipe = recipes[index];
    const portion = pickPortion(recipe, target);
    remaining -= recipe.nutrition.kcal * portion;
    remainingShare -= share;
    return { recipe, portion };
  });
  const totals = Object.fromEntries(
    NUTRIENTS.map((nutrient) => [
      nutrient,
      meals.reduce((sum, { recipe, portion }) => sum + recipe.nutrition[nutrient] * portion, 0),
    ])
  );
  return { meals, totals };
}

const CANDIDATE_DAYS = 300;
// Cost of eating the same thing again, so a week stays varied.
const REPEAT_COST = 0.05;

// How far a day is from its targets. Some extra protein is fine; half as much again is not.
function distance({ totals }, { calories, protein }) {
  const missing = Math.max(0, protein - totals.protein) / protein;
  const excess = Math.max(0, totals.protein - protein * 1.5) / protein;
  return (Math.abs(totals.kcal - calories) / calories) * 2 + missing + excess;
}

// Makes many possible days, then picks the ones closest to the calorie and protein targets.
export function buildBestMealPlan(options, random = Math.random) {
  const candidates = [];
  for (let count = 0; count < CANDIDATE_DAYS; count += 1) {
    const plan = buildMealPlan({ ...options, dayCount: 1 }, random);
    if (plan.error) return plan;
    candidates.push({ day: plan.days[0], cost: distance(plan.days[0], options) });
  }

  const eaten = {};
  const days = Array.from({ length: options.dayCount }, () => {
    const repeats = ({ meals }) => meals.reduce((sum, { recipe }) => sum + (eaten[recipe.id] ?? 0), 0);
    const total = ({ day, cost }) => cost + repeats(day) * REPEAT_COST;
    const best = candidates.reduce((a, b) => (total(b) < total(a) ? b : a));
    best.day.meals.forEach(({ recipe }) => {
      eaten[recipe.id] = (eaten[recipe.id] ?? 0) + 1;
    });
    return best.day;
  });

  return { days };
}
