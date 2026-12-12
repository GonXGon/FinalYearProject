import { buildAiRequest } from '../lib/aiPlan';
import { findExercise } from '../lib/exercises';
import { EMPTY_PROFILE, EQUIPMENT } from '../lib/profile';
import {
  adaptToCheckin, CALORIE_LIMIT, progressForPrompt, sortedCheckins, weekStart, weeklyWeightChange,
} from '../lib/progress';
import { findRecipe } from '../lib/recipes';
import { exerciseSwap, swapExercise, swapMeal } from '../lib/swap';
import { calculateTargets } from '../lib/targets';
import { buildWeekPlan } from '../lib/weekPlan';
import { buildWorkoutPlan } from '../lib/workoutPlan';

const profile = {
  ...EMPTY_PROFILE, age: '30', heightCm: '175', weightKg: '80', sex: 'male', experience: 'intermediate',
  goal: 'lose', equipment: EQUIPMENT.map(({ value }) => value),
};
const checkin = (date, weightKg, extra = {}) => ({ date, weightKg, feel: 'right', sessionsDone: 3, sessionsPlanned: 3, ...extra });

describe('dates', () => {
  test('weeks start on Monday', () => {
    expect(weekStart(new Date(2026, 11, 12))).toBe('2026-12-07'); // a Saturday
    expect(weekStart(new Date(2026, 11, 7))).toBe('2026-12-07'); // a Monday
    expect(weekStart(new Date(2026, 11, 13))).toBe('2026-12-07'); // a Sunday
    expect(weekStart(new Date(2027, 0, 1))).toBe('2026-12-28'); // across the new year
  });

  test('check-ins sort by date and skip broken entries', () => {
    const stored = { b: checkin('2026-12-10', 80), a: checkin('2026-11-30', 81), c: { date: '2026-12-01' } };
    expect(sortedCheckins(stored).map(({ id }) => id)).toEqual(['a', 'b']);
    expect(sortedCheckins(undefined)).toEqual([]);
  });
});

describe('weight trend', () => {
  test('needs at least 12 days of history', () => {
    expect(weeklyWeightChange([checkin('2026-12-01', 80)])).toBeNull();
    expect(weeklyWeightChange([checkin('2026-12-01', 80), checkin('2026-12-08', 79)])).toBeNull();
    expect(weeklyWeightChange([checkin('2026-12-01', 80), checkin('2026-12-15', 79)])).toBeCloseTo(-0.5);
  });
});

describe('adapting to check-ins', () => {
  test('a steady weight while losing fat lowers calories a little', () => {
    const { changes, notes } = adaptToCheckin(profile, [checkin('2026-12-01', 80), checkin('2026-12-15', 80)]);
    expect(changes.calorieAdjust).toBe(-100);
    expect(notes[0]).toMatch(/steady/);
    expect(calculateTargets({ ...profile, ...changes }).calories).toBe(calculateTargets(profile).calories - 100);
  });

  test('losing fast raises calories, and gaining slowly while building muscle raises them too', () => {
    expect(adaptToCheckin(profile, [checkin('2026-12-01', 82), checkin('2026-12-15', 79)]).changes.calorieAdjust).toBe(100);
    const muscle = { ...profile, goal: 'muscle' };
    expect(adaptToCheckin(muscle, [checkin('2026-12-01', 80), checkin('2026-12-15', 80)]).changes.calorieAdjust).toBe(100);
    expect(adaptToCheckin(muscle, [checkin('2026-12-01', 78), checkin('2026-12-15', 80)]).changes.calorieAdjust).toBe(-100);
  });

  test('a short history changes nothing about calories', () => {
    expect(adaptToCheckin(profile, [checkin('2026-12-01', 80), checkin('2026-12-05', 80)]).changes.calorieAdjust).toBe(0);
  });

  test('adjustments stay within limits', () => {
    const history = [checkin('2026-12-01', 80), checkin('2026-12-15', 80)];
    const { changes } = adaptToCheckin({ ...profile, calorieAdjust: -CALORIE_LIMIT }, history);
    expect(changes.calorieAdjust).toBe(-CALORIE_LIMIT);
    const hard = adaptToCheckin({ ...profile, setsAdjust: -1 }, [checkin('2026-12-01', 80, { feel: 'hard' })]);
    expect(hard.changes.setsAdjust).toBe(-1);
    expect(hard.notes).toEqual([]);
  });

  test('never cuts calories for someone underweight', () => {
    const light = { ...profile, heightCm: '190', calorieAdjust: -200 };
    const { changes } = adaptToCheckin(light, [checkin('2026-12-01', 65), checkin('2026-12-15', 65)]);
    expect(changes.calorieAdjust).toBe(0);
  });

  test('training that felt hard or easy changes sets, within each level’s limits', () => {
    const hard = adaptToCheckin(profile, [checkin('2026-12-01', 80, { feel: 'hard' })]);
    expect(hard.changes.setsAdjust).toBe(-1);
    const sets = (person) => buildWorkoutPlan(person).sessions[0].items[0].sets;
    expect(sets({ ...profile, ...hard.changes })).toBe(sets(profile) - 1);
    const beginner = { ...profile, experience: 'beginner', setsAdjust: 1 };
    buildWorkoutPlan(beginner).sessions.flatMap(({ items }) => items).forEach(({ sets: count }) => {
      expect(count).toBeLessThanOrEqual(3);
      expect(count).toBeGreaterThanOrEqual(1);
    });
  });

  test('missing most sessions suggests fewer days', () => {
    const { notes } = adaptToCheckin(profile, [checkin('2026-12-01', 80, { sessionsDone: 1, sessionsPlanned: 4 })]);
    expect(notes.join(' ')).toMatch(/1 of 4 sessions/);
  });
});

describe('swaps', () => {
  const plan = buildWeekPlan(profile);

  test('an exercise swaps for another in the same slot, never one already in the session', () => {
    plan.workouts.sessions.forEach((session, sessionIndex) => {
      session.items.forEach((item, itemIndex) => {
        const swapped = swapExercise(plan, profile, sessionIndex, itemIndex);
        if (!swapped) return;
        const ids = swapped.workouts.sessions[sessionIndex].items.map(({ id }) => id);
        expect(ids[itemIndex]).not.toBe(item.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(findExercise(ids[itemIndex])).toBeTruthy();
      });
    });
  });

  test('no swap when nothing else fits', () => {
    const bare = { ...profile, equipment: [], sore: ['knees', 'hips', 'lower back', 'shoulders', 'elbows or wrists'] };
    const barePlan = buildWeekPlan(bare);
    const swaps = barePlan.workouts.sessions.flatMap((session, s) => session.items.map((_, i) => exerciseSwap(barePlan, bare, s, i)));
    expect(swaps.some((swap) => swap === null)).toBe(true);
  });

  test('a meal swap keeps the meal type, the filters and the calories', () => {
    const picky = { ...profile, diet: 'vegetarian', avoid: ['nuts'] };
    const pickyPlan = buildWeekPlan(picky);
    for (let meal = 0; meal < 4; meal += 1) {
      const swapped = swapMeal(pickyPlan, picky, 2, meal);
      const day = swapped.meals.days[2];
      const recipe = findRecipe(day[meal].id);
      expect(recipe.id).not.toBe(pickyPlan.meals.days[2][meal].id);
      expect(recipe.type).toBe(['breakfast', 'lunch', 'dinner', 'snack'][meal]);
      expect(recipe.diets).toContain('vegetarian');
      expect(recipe.contains).not.toContain('nuts');
      const kcal = day.reduce((sum, { id, portion }) => sum + findRecipe(id).nutrition.kcal * portion, 0);
      expect(Math.abs(kcal - pickyPlan.targets.calories)).toBeLessThan(pickyPlan.targets.calories * 0.1);
      expect(swapped.meals.days[3]).toEqual(pickyPlan.meals.days[3]);
    }
  });
});

describe('AI context', () => {
  test('recent check-ins go to the AI without their notes', () => {
    const history = [checkin('2026-12-01', 80), checkin('2026-12-15', 79, { feel: 'hard', note: 'my knee hurts' })];
    const { user } = buildAiRequest({ ...profile, aiConsent: true }, undefined, history);
    expect(user).toContain('"trainingFelt":"hard"');
    expect(user).toContain('"weightChangePerWeekKg":-0.5');
    expect(user).not.toContain('knee');
    expect(progressForPrompt(history).recentCheckins).toHaveLength(2);
    expect(buildAiRequest({ ...profile, aiConsent: true }).user).not.toContain('progress');
  });
});
