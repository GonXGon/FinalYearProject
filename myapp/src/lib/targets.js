import { MAX_CALORIES, MIN_CALORIES } from './mealPlan';

const SEX_ADJUSTMENT = { female: -161, male: 5, average: -78 };
const FLOOR = { female: 1200, male: 1500, average: 1350 };
const ACTIVITY_FACTOR = { sitting: 1.3, feet: 1.45, physical: 1.6 };
const PER_TRAINING_DAY = 0.03;
const PROTEIN_PER_KG = { muscle: 1.6, strength: 1.6, lose: 1.6, health: 1.2 };
const FAT_SHARE = 0.3;
// Above this BMI, protein is based on the weight at this BMI so targets stay realistic.
const PROTEIN_BMI = 27;

const round = (value, step) => Math.round(value / step) * step;

// Mifflin-St Jeor resting energy, times activity, adjusted for the goal and kept within safe limits.
export function calculateTargets(profile) {
  const weight = Number(profile.weightKg);
  const metres = Number(profile.heightCm) / 100;
  const bmi = weight / (metres * metres);
  const notes = [];

  const resting = 10 * weight + 6.25 * Number(profile.heightCm) - 5 * Number(profile.age) + SEX_ADJUSTMENT[profile.sex];
  const maintenance = resting * (ACTIVITY_FACTOR[profile.activity] + PER_TRAINING_DAY * Number(profile.days));

  let calories = maintenance;
  if (profile.goal === 'lose') {
    if (bmi < 20) {
      notes.push('You are already at a low weight for your height, so this plan does not cut calories.');
    } else {
      calories = maintenance - Math.min(500, maintenance * 0.15);
    }
  }
  if (profile.goal === 'muscle') calories = maintenance + Math.min(300, maintenance * 0.1);
  const adjust = Number(profile.calorieAdjust) || 0;
  if (adjust) {
    calories += adjust;
    notes.push(`Your check-ins moved your target by ${adjust > 0 ? '+' : ''}${adjust} kcal.`);
  }
  if (bmi < 18.5) {
    notes.push('Your BMI is in the underweight range. It is worth speaking to a doctor about your weight.');
  }

  const floor = Math.max(FLOOR[profile.sex], Math.min(resting, maintenance));
  if (calories < floor) {
    calories = floor;
    notes.push('We raised your target so it does not go below what your body needs at rest.');
  }
  if (calories > MAX_CALORIES) {
    calories = MAX_CALORIES;
    notes.push(`Meal plans stop at ${MAX_CALORIES} calories, so you may need extra food.`);
  }
  calories = round(Math.max(MIN_CALORIES, calories), 50);

  const protein = round(Math.min(weight, PROTEIN_BMI * metres * metres) * PROTEIN_PER_KG[profile.goal], 5);
  const fat = round((calories * FAT_SHARE) / 9, 5);
  const carbs = round((calories - protein * 4 - fat * 9) / 4, 5);

  return { calories, protein, fat, carbs, maintenance: round(maintenance, 50), bmi: Math.round(bmi * 10) / 10, notes };
}
