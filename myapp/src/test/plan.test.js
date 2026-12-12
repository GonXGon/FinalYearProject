import { SLOTS } from '../data/planExercises';
import { EXERCISES, findExercise } from '../lib/exercises';
import { EMPTY_PROFILE, EQUIPMENT, GOALS, completeProfile, planBlock, SORE_AREAS, validateProfile } from '../lib/profile';
import { findRecipe } from '../lib/recipes';
import { calculateTargets } from '../lib/targets';
import { buildWeekPlan, completePlan, planKey } from '../lib/weekPlan';
import { buildWorkoutPlan } from '../lib/workoutPlan';

const ALL_EQUIPMENT = EQUIPMENT.map(({ value }) => value);
const adult = { ...EMPTY_PROFILE, age: '30', heightCm: '175', weightKg: '70', sex: 'male', equipment: ALL_EQUIPMENT };

// What a round trip through Realtime Database does: empty lists and undefined disappear.
const throughDatabase = (value) => {
  if (Array.isArray(value)) return value.length ? value.map(throughDatabase) : undefined;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).map(([key, item]) => [key, throughDatabase(item)]);
    return Object.fromEntries(entries.filter(([, item]) => item !== undefined && item !== null));
  }
  return value;
};

const hasUndefined = (value) =>
  value === undefined || (value && typeof value === 'object' && Object.values(value).some(hasUndefined));

describe('targets', () => {
  test('match the Mifflin-St Jeor formula', () => {
    // 10×70 + 6.25×175 − 5×30 + 5 = 1648.75 at rest; × (1.3 + 0.09) = 2291.8
    const { maintenance, calories, protein } = calculateTargets({ ...adult, goal: 'health' });
    expect(maintenance).toBe(2300);
    expect(calories).toBe(2300);
    expect(protein).toBe(85);
  });

  test('change with the goal', () => {
    const at = (goal) => calculateTargets({ ...adult, goal }).calories;
    expect(at('lose')).toBeLessThan(at('health'));
    expect(at('muscle')).toBeGreaterThan(at('health'));
  });

  test('macros add up to the calories', () => {
    const { calories, protein, carbs, fat } = calculateTargets(adult);
    expect(Math.abs(protein * 4 + carbs * 4 + fat * 9 - calories)).toBeLessThan(60);
  });

  test('never cut calories for someone at a low weight', () => {
    const thin = { ...adult, weightKg: '55', goal: 'lose' };
    const { calories, maintenance, notes, bmi } = calculateTargets(thin);
    expect(bmi).toBeLessThan(18.5);
    expect(calories).toBe(maintenance);
    expect(notes.join(' ')).toMatch(/does not cut calories/);
    expect(notes.join(' ')).toMatch(/underweight/);
  });

  test('stay within safe limits for every adult the form accepts', () => {
    for (const { value: goal } of GOALS) {
      for (const sex of ['female', 'male', 'average']) {
        for (const age of [18, 50, 100]) {
          for (const heightCm of [120, 160, 200, 230]) {
            for (const weightKg of [30, 50, 90, 160, 300]) {
              const { calories, carbs, protein, fat } = calculateTargets({ ...adult, goal, sex, age, heightCm, weightKg });
              expect(calories).toBeGreaterThanOrEqual(1200);
              expect(calories).toBeLessThanOrEqual(3500);
              if (sex === 'male') expect(calories).toBeGreaterThanOrEqual(1500);
              expect(Math.min(carbs, protein, fat)).toBeGreaterThan(0);
            }
          }
        }
      }
    }
  });
});

describe('safety', () => {
  test('no plan for under 18s or people who need advice', () => {
    expect(buildWeekPlan({ ...adult, age: '17' }).error).toMatch(/adults/);
    expect(buildWeekPlan({ ...adult, needsAdvice: true }).error).toMatch(/doctor/);
    expect(planBlock(adult)).toBeNull();
  });

  test('profiles are checked', () => {
    expect(validateProfile(adult)).toEqual([]);
    expect(validateProfile(EMPTY_PROFILE)).toHaveLength(3);
    expect(validateProfile({ ...adult, heightCm: '1.75' })[0]).toMatch(/Height/);
    expect(validateProfile({ ...adult, age: 'abc' })[0]).toMatch(/Age/);
  });
});

describe('workouts', () => {
  test('every planned exercise exists', () => {
    const names = new Set(EXERCISES.map(({ name }) => name));
    const planned = Object.values(SLOTS).flatMap(({ options }) => options.map(([name]) => name));
    expect(planned.filter((name) => !names.has(name))).toEqual([]);
  });

  const rules = new Map(Object.values(SLOTS).flatMap(({ options }) => options.map((option) => [option[0], option])));
  const equipmentSets = [[], ['dumbbells'], ['bands'], ['barbell', 'bench'], ['machines', 'cables'], ALL_EQUIPMENT];
  const soreSets = [[], ...SORE_AREAS.map(({ value }) => [value]), SORE_AREAS.map(({ value }) => value)];

  test('respect equipment, sore areas, experience and time in every combination', () => {
    for (const experience of ['beginner', 'intermediate']) {
      for (const days of ['2', '3', '4', '5', '6']) {
        for (const minutes of ['30', '60']) {
          for (const equipment of equipmentSets) {
            for (const sore of soreSets) {
              for (const variant of [0, 3]) {
                const profile = { ...adult, experience, days, minutes, equipment, sore };
                const { sessions } = buildWorkoutPlan(profile, variant);
                expect(new Set(sessions.map(({ day }) => day)).size).toBe(sessions.length);
                sessions.forEach(({ items }) => {
                  expect(items.length).toBeLessThanOrEqual(minutes === '30' ? 4 : 6);
                  expect(new Set(items.map(({ id }) => id)).size).toBe(items.length);
                  items.forEach(({ id, sets, reps, rest }) => {
                    const exercise = findExercise(id);
                    const [, needs, joints, level = exercise.level] = rules.get(exercise.name);
                    expect(needs.every((item) => equipment.includes(item))).toBe(true);
                    expect(joints.some((joint) => sore.includes(joint))).toBe(false);
                    if (experience === 'beginner') expect(level).toBe('beginner');
                    expect(level).not.toBe('expert');
                    expect(sets && reps && rest).toBeTruthy();
                  });
                });
              }
            }
          }
        }
      }
    }
  });

  test('a full gym fills every session, with no gaps', () => {
    ['2', '3', '4', '5', '6'].forEach((days) => {
      const { sessions, notes } = buildWorkoutPlan({ ...adult, experience: 'intermediate', days, minutes: '60' });
      expect(sessions).toHaveLength(Number(days));
      sessions.forEach(({ items }) => expect(items).toHaveLength(6));
      expect(notes).toEqual([]);
    });
  });

  test('beginners train four days at most and gaps are explained', () => {
    const { sessions, notes } = buildWorkoutPlan({ ...adult, days: '6', equipment: [] });
    expect(sessions).toHaveLength(4);
    expect(notes.join(' ')).toMatch(/recover/);
    expect(notes.join(' ')).toMatch(/Nothing suitable for: .*row/);
  });

  test('beginners do not get heavy strength sets', () => {
    const reps = (experience) =>
      buildWorkoutPlan({ ...adult, goal: 'strength', experience }).sessions.flatMap(({ items }) => items.map((item) => item.reps));
    expect(reps('beginner')).not.toContain('4–6');
    expect(reps('intermediate')).toContain('4–6');
  });

  test('weights are used when there are some', () => {
    const { sessions } = buildWorkoutPlan({ ...adult, experience: 'intermediate', days: '4', equipment: ['dumbbells', 'bench'] });
    const names = sessions.flatMap(({ items }) => items.map(({ id }) => findExercise(id).name));
    expect(names).toContain('Dumbbell Squat');
    expect(names).not.toContain('Bodyweight Squat');
    expect(names).not.toContain('Pushups');
  });

  test('a new version changes the exercises', () => {
    const ids = (variant) => buildWorkoutPlan(adult, variant).sessions.map(({ items }) => items.map(({ id }) => id));
    expect(ids(1)).not.toEqual(ids(0));
  });
});

describe('week plan', () => {
  test('meals follow the profile and come close to the targets', () => {
    const profile = { ...adult, diet: 'vegetarian', avoid: ['nuts'], cookingTime: '30' };
    const plan = buildWeekPlan(profile);
    expect(plan.meals.days).toHaveLength(7);
    plan.meals.days.forEach((meals) => {
      const items = meals.map(({ id, portion }) => [findRecipe(id), portion]);
      const kcal = items.reduce((sum, [recipe, portion]) => sum + recipe.nutrition.kcal * portion, 0);
      expect(Math.abs(kcal - plan.targets.calories) / plan.targets.calories).toBeLessThan(0.08);
      items.forEach(([recipe]) => {
        expect(recipe.diets).toContain('vegetarian');
        expect(recipe.contains).not.toContain('nuts');
        expect(recipe.minutes).toBeLessThanOrEqual(30);
      });
    });
  });

  test('impossible food choices still give training, with a reason', () => {
    const plan = buildWeekPlan({ ...adult, exclude: 'a,e,i,o' });
    expect(plan.meals.error).toMatch(/No breakfast/);
    expect(plan.workouts.sessions.length).toBeGreaterThan(0);
  });

  test('can be stored and read back', () => {
    [adult, { ...adult, equipment: [], sore: [], avoid: [] }, { ...adult, exclude: 'a,e,i,o' }].forEach((profile) => {
      const plan = buildWeekPlan(profile);
      expect(hasUndefined(plan)).toBe(false);
      expect(completePlan(throughDatabase(plan))).toEqual(plan);
      const restored = completeProfile(throughDatabase({ ...profile, updatedAt: 5 }));
      expect(planKey(restored)).toBe(plan.key);
    });
    expect(completePlan(null)).toBeNull();
    expect(completeProfile(null)).toBeNull();
  });
});
