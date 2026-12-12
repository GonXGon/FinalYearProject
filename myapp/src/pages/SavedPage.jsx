import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import { useSaved } from '../context/SavedContext';
import { findExercise } from '../lib/exercises';
import { findRecipe } from '../lib/recipes';

function formatDate(time) {
  return time ? new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

const newestFirst = ([, a], [, b]) => (b.savedAt ?? b.createdAt ?? 0) - (a.savedAt ?? a.createdAt ?? 0);

function SavedList({ title, collection, emptyText, emptyLink, describe }) {
  const { items, remove } = useSaved();
  const entries = Object.entries(items[collection]).sort(newestFirst);

  return (
    <section className="section">
      <h2>{title}</h2>
      {entries.length === 0 ? (
        <p className="lead">{emptyText} <Link to={emptyLink.to}>{emptyLink.label}</Link></p>
      ) : (
        <ul className="rows">
          {entries.map(([id, item]) => {
            const { name, detail, to } = describe(id, item);
            return (
              <li key={id} className="row">
                <div>
                  {to ? <Link to={to} className="row__name">{name}</Link> : <span className="row__name">{name}</span>}
                  <p className="row__detail">{detail}</p>
                </div>
                <button type="button" className="icon-button" aria-label={`Remove ${name}`} onClick={() => remove(collection, id)}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// Items saved before the site had its own data have no page to link to.
const OLD_ITEM = 'Saved from the previous library';

function describeExercise(id, item) {
  const exercise = findExercise(id);
  if (!exercise) return { name: item.name ?? 'Exercise', detail: OLD_ITEM };
  return { name: exercise.name, detail: exercise.primary.join(', '), to: `/exercises/${id}` };
}

function describeMeal(id, item) {
  const recipe = findRecipe(id);
  if (!recipe) return { name: item.name ?? item.title ?? 'Meal', detail: OLD_ITEM };
  return { name: recipe.name, detail: `${recipe.type}, ${Math.round(recipe.nutrition.kcal)} kcal`, to: `/meals/${id}` };
}

function describeBmi(id, item) {
  return { name: `BMI ${item.bmi}`, detail: [item.weightCategory, formatDate(item.createdAt)].filter(Boolean).join(', ') };
}

export default function SavedPage() {
  const { loading, error } = useSaved();

  if (loading) return error ? null : <Loader />;

  return (
    <div className="container page">
      <h1>Saved</h1>
      <SavedList
        title="Exercises"
        collection="Exercises"
        emptyText="Nothing saved yet."
        emptyLink={{ to: '/exercises', label: 'Browse exercises' }}
        describe={describeExercise}
      />
      <SavedList
        title="Meals"
        collection="Meal"
        emptyText="Nothing saved yet."
        emptyLink={{ to: '/meals', label: 'Browse meals' }}
        describe={describeMeal}
      />
      <SavedList
        title="BMI results"
        collection="BMI"
        emptyText="No results yet."
        emptyLink={{ to: '/bmi', label: 'Calculate your BMI' }}
        describe={describeBmi}
      />
    </div>
  );
}
