import EXERCISES from '../data/exercises.json';
import { hasDemo } from '../data/movements';

export { EXERCISES };

const unique = (key) => [...new Set(EXERCISES.map((exercise) => exercise[key]))].sort();

export const LEVELS = ['beginner', 'intermediate', 'expert'];
export const EQUIPMENT = unique('equipment');
export const CATEGORIES = unique('category');

const NAMES = { 'body only': 'Bodyweight', other: 'Other or none', 'e-z curl bar': 'EZ curl bar', 'foam roll': 'Foam roller' };

export function label(value) {
  return NAMES[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
}

export function findExercise(id) {
  return EXERCISES.find((exercise) => exercise.id === id);
}

export function filterExercises({ search = '', group = '', equipment = '', level = '', category = '', demo = '' }) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);

  return EXERCISES.filter(
    (exercise) =>
      (!group || exercise.group === group) &&
      (!equipment || exercise.equipment === equipment) &&
      (!level || exercise.level === level) &&
      (!category || exercise.category === category) &&
      (!demo || hasDemo(exercise)) &&
      words.every((word) => `${exercise.name} ${exercise.primary.join(' ')}`.toLowerCase().includes(word))
  );
}

export function similarExercises(exercise, count = 3) {
  return EXERCISES.filter(
    ({ id, primary, category, level }) =>
      id !== exercise.id && primary[0] === exercise.primary[0] && category === exercise.category && level === exercise.level
  ).slice(0, count);
}
