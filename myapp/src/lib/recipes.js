import ingredients from '../data/ingredients.json';
import rawRecipes from '../data/recipes';

const ANIMAL = ['meat', 'fish', 'shellfish'];
const ANIMAL_PRODUCTS = [...ANIMAL, 'dairy', 'egg', 'honey'];
const NUTRIENTS = ['kcal', 'protein', 'carbs', 'fat', 'fibre'];

export const MEAL_TYPES = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

export const DIETS = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'high protein', label: 'High protein' },
];

export const ALLERGENS = [
  { value: 'gluten', label: 'Gluten' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'egg', label: 'Egg' },
  { value: 'nuts', label: 'Nuts' },
  { value: 'peanuts', label: 'Peanuts' },
  { value: 'soy', label: 'Soy' },
  { value: 'sesame', label: 'Sesame' },
  { value: 'fish', label: 'Fish' },
  { value: 'shellfish', label: 'Shellfish' },
  { value: 'mustard', label: 'Mustard' },
  { value: 'celery', label: 'Celery' },
];

function buildRecipe([id, name, type, minutes, servings, ingredientText, steps]) {
  const items = ingredientText.split(' ').map((entry) => {
    const [ingredientId, grams] = entry.split(':');
    const ingredient = ingredients[ingredientId];
    if (!ingredient) throw new Error(`Unknown ingredient "${ingredientId}" in ${id}`);
    return { id: ingredientId, grams: Number(grams), ...ingredient };
  });

  const nutrition = Object.fromEntries(
    NUTRIENTS.map((nutrient) => [
      nutrient,
      items.reduce((total, { grams, per100 }) => total + (per100[nutrient] * grams) / 100, 0) / servings,
    ])
  );
  const contains = [...new Set(items.flatMap((item) => item.contains))];
  const has = (group) => group.some((flag) => contains.includes(flag));

  const diets = [];
  if (!has(ANIMAL)) diets.push('vegetarian');
  if (!has(ANIMAL_PRODUCTS)) diets.push('vegan');
  if (!contains.includes('meat')) diets.push('pescatarian');
  // At least 20% of energy from protein: the EU threshold for a "high protein" claim.
  if ((nutrition.protein * 4) / nutrition.kcal >= 0.2) diets.push('high protein');

  return { id, name, type, minutes, servings, items, steps, nutrition, contains, diets };
}

export const RECIPES = rawRecipes.map(buildRecipe);

export function findRecipe(id) {
  return RECIPES.find((recipe) => recipe.id === id);
}

export function allergensIn(recipe) {
  return ALLERGENS.filter(({ value }) => recipe.contains.includes(value)).map(({ label }) => label);
}

export function filterRecipes({ search = '', type = '', diet = '', avoid = [], exclude = '', maxMinutes = Infinity }) {
  const text = search.trim().toLowerCase();
  const excluded = exclude.toLowerCase().split(',').map((word) => word.trim()).filter(Boolean);

  return RECIPES.filter((recipe) => {
    const names = recipe.items.map((item) => item.name.toLowerCase());
    return (
      (!type || recipe.type === type) &&
      recipe.minutes <= maxMinutes &&
      (!diet || recipe.diets.includes(diet)) &&
      !avoid.some((allergen) => recipe.contains.includes(allergen)) &&
      !excluded.some((word) => names.some((name) => name.includes(word))) &&
      (!text || recipe.name.toLowerCase().includes(text) || names.some((name) => name.includes(text)))
    );
  });
}
