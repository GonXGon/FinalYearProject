// Rebuilds src/data/exercises.json, exerciseCounts.json and ingredients.json.
//
//   node scripts/buildData.mjs <exercises.json> <usda-folder>
//
// <exercises.json>: dist/exercises.json from github.com/yuhonas/free-exercise-db (Unlicense).
//   Its photos are left out on purpose: their licence is unknown.
// <usda-folder>: the unzipped SR Legacy CSV download from fdc.nal.usda.gov (CC0),
//   containing food.csv and food_nutrient.csv.
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const [exercisePath, usdaFolder] = process.argv.slice(2);
if (!exercisePath || !usdaFolder) throw new Error('Usage: node scripts/buildData.mjs <exercises.json> <usda-folder>');

const root = join(import.meta.dirname, '..');
const save = (name, data) => writeFileSync(join(root, 'src/data', name), `${JSON.stringify(data)}\n`);

// ---- Exercises ----
const GROUPS = {
  chest: ['chest'],
  back: ['lats', 'middle back', 'lower back', 'traps'],
  shoulders: ['shoulders', 'neck'],
  arms: ['biceps', 'triceps', 'forearms'],
  abs: ['abdominals'],
  legs: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors'],
};
const groupOf = ({ category, primaryMuscles }) =>
  category === 'cardio'
    ? 'cardio'
    : Object.keys(GROUPS).find((group) => GROUPS[group].includes(primaryMuscles[0]));

const exercises = JSON.parse(readFileSync(exercisePath, 'utf8'))
  .filter(({ instructions }) => instructions.length)
  .map((exercise) => ({
    id: exercise.id,
    name: exercise.name,
    group: groupOf(exercise),
    level: exercise.level,
    equipment: exercise.equipment ?? 'other',
    category: exercise.category,
    primary: exercise.primaryMuscles,
    secondary: exercise.secondaryMuscles,
    steps: exercise.instructions.map((step) => step.trim()).filter(Boolean),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));

const invalid = exercises.filter(({ id, group }) => !group || /[.#$[\]/]/.test(id));
if (invalid.length) throw new Error(`Unusable exercises: ${invalid.map(({ id }) => id)}`);

save('exercises.json', exercises);
save('exerciseCounts.json', exercises.reduce((counts, { group }) => ({ ...counts, [group]: (counts[group] ?? 0) + 1 }), {}));

// ---- Ingredients (nutrients per 100 g) ----
const NUTRIENTS = { 1008: 'kcal', 1003: 'protein', 1005: 'carbs', 1004: 'fat', 1079: 'fibre' };
const ingredients = JSON.parse(readFileSync(join(import.meta.dirname, 'ingredients.json'), 'utf8'));
const nutrients = {};
const wanted = new Set(Object.values(ingredients).map(([, fdcId]) => String(fdcId)));

const lines = createInterface({ input: createReadStream(join(usdaFolder, 'food_nutrient.csv')) });
for await (const line of lines) {
  const [, fdcId, nutrientId, amount] = line.split('","').map((value) => value.replaceAll('"', ''));
  const key = NUTRIENTS[nutrientId];
  if (key && wanted.has(fdcId)) (nutrients[fdcId] ??= {})[key] = Number(amount);
}

const output = {};
for (const [id, [name, fdcId, contains, each]] of Object.entries(ingredients)) {
  const { kcal, protein, carbs, fat, fibre = 0 } = nutrients[fdcId] ?? {};
  if ([kcal, protein, carbs, fat].some((value) => value === undefined)) throw new Error(`No nutrition for ${id} (${fdcId})`);
  output[id] = { name, fdcId, contains, ...(each && { each }), per100: { kcal, protein, carbs, fat, fibre } };
}
save('ingredients.json', output);

console.log(`${exercises.length} exercises, ${Object.keys(output).length} ingredients`);
