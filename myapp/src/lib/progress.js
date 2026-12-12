// Weekly check-ins, and how they adjust the next plan.
import { WEEKDAYS } from '../data/planExercises';

export const FEELINGS = [
  { value: 'easy', label: 'Too easy' },
  { value: 'right', label: 'About right' },
  { value: 'hard', label: 'Too hard' },
];

export const CALORIE_STEP = 100;
export const CALORIE_LIMIT = 300;
export const SETS_LIMIT = 1;
// Weight change is judged over at least this long, so day-to-day swings do not count.
const MIN_TREND_DAYS = 12;
const DAY = 24 * 60 * 60 * 1000;

const pad = (number) => String(number).padStart(2, '0');

// Local calendar date as YYYY-MM-DD.
export function isoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDate(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// The Monday of the week a date falls in, as YYYY-MM-DD. Used to group training logs.
export function weekStart(date = new Date()) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return isoDate(monday);
}

export function todayName(date = new Date()) {
  return WEEKDAYS[(date.getDay() + 6) % 7];
}

// Check-ins as a list, oldest first. Stored ones may have gaps where Realtime Database dropped empty text.
export function sortedCheckins(stored = {}) {
  return Object.entries(stored)
    .map(([id, checkin]) => ({ id, note: '', ...checkin }))
    .filter(({ date, weightKg }) => typeof date === 'string' && Number(weightKg) > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt ?? 0) - (b.createdAt ?? 0));
}

// Kilograms gained (positive) or lost per week, between the latest check-in and the most recent one at
// least MIN_TREND_DAYS before it. null when there is not enough history yet.
export function weeklyWeightChange(checkins) {
  if (checkins.length < 2) return null;
  const latest = checkins[checkins.length - 1];
  const latestTime = parseDate(latest.date).getTime();
  const earlier = [...checkins].reverse().find(({ date }) => latestTime - parseDate(date).getTime() >= MIN_TREND_DAYS * DAY);
  if (!earlier) return null;
  const weeks = (latestTime - parseDate(earlier.date).getTime()) / (7 * DAY);
  return (Number(latest.weightKg) - Number(earlier.weightKg)) / weeks;
}

const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

// How a new check-in changes the profile's adjustments. Returns { changes, notes }.
// checkins must already include the new one, last.
export function adaptToCheckin(profile, checkins) {
  const latest = checkins[checkins.length - 1];
  const notes = [];
  let calorieAdjust = Number(profile.calorieAdjust) || 0;
  let setsAdjust = Number(profile.setsAdjust) || 0;

  const change = weeklyWeightChange(checkins);
  const weight = Number(latest.weightKg);
  const bmi = weight / (Number(profile.heightCm) / 100) ** 2;
  if (change !== null) {
    const perWeek = `${change >= 0 ? '+' : ''}${change.toFixed(2)} kg a week`;
    if (profile.goal === 'lose') {
      if (change > -0.2 && bmi >= 20) {
        calorieAdjust -= CALORIE_STEP;
        notes.push(`Your weight is steady (${perWeek}), so your daily target goes down a little.`);
      } else if (change < -weight * 0.01) {
        calorieAdjust += CALORIE_STEP;
        notes.push(`You are losing weight quickly (${perWeek}), so your daily target goes up a little.`);
      }
    }
    if (profile.goal === 'muscle') {
      if (change < 0.1) {
        calorieAdjust += CALORIE_STEP;
        notes.push(`Your weight is not going up (${perWeek}), so your daily target goes up a little.`);
      } else if (change > 0.5) {
        calorieAdjust -= CALORIE_STEP;
        notes.push(`You are gaining quickly (${perWeek}), so your daily target goes down a little.`);
      }
    }
  }
  // Never eat less because of a check-in while underweight.
  if (bmi < 18.5) calorieAdjust = Math.max(0, calorieAdjust);

  if (latest.feel === 'hard' && setsAdjust > -SETS_LIMIT) {
    setsAdjust -= 1;
    notes.push('Training felt too hard, so most exercises lose a set.');
  }
  if (latest.feel === 'easy' && setsAdjust < SETS_LIMIT) {
    setsAdjust += 1;
    notes.push('Training felt too easy, so most exercises gain a set.');
  }
  if (latest.sessionsPlanned > 0 && latest.sessionsDone / latest.sessionsPlanned < 0.5) {
    notes.push(
      `You managed ${latest.sessionsDone} of ${latest.sessionsPlanned} sessions. If that is usual, choosing fewer days in your profile may suit you better.`
    );
  }

  const changes = {
    weightKg: String(weight),
    calorieAdjust: clamp(calorieAdjust, CALORIE_LIMIT),
    setsAdjust: clamp(setsAdjust, SETS_LIMIT),
  };
  return { changes, notes };
}

// A short history for the AI planner. No notes: they may hold anything.
export function progressForPrompt(checkins) {
  const change = weeklyWeightChange(checkins);
  return {
    recentCheckins: checkins.slice(-3).map(({ date, weightKg, feel, sessionsDone, sessionsPlanned }) => ({
      date, weightKg: Number(weightKg), trainingFelt: feel, sessionsDone, sessionsPlanned,
    })),
    weightChangePerWeekKg: change === null ? null : Math.round(change * 100) / 100,
  };
}
