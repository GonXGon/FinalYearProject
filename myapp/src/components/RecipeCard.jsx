import { Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import MacroRing from './MacroRing';

// portion and action are used by the meal plan.
export default function RecipeCard({ recipe, portion = 1, action }) {
  const { id, name, type, minutes, nutrition } = recipe;
  const scaled = Object.fromEntries(Object.entries(nutrition).map(([key, value]) => [key, value * portion]));

  return (
    <article className="card card--recipe">
      <div className="card__body">
        <p className="card__meta">
          <span className="card__type">{type}</span>
          <span className="card__time"><Clock size={15} aria-hidden="true" /> {minutes} min</span>
        </p>
        <h2 className="card__title">
          <Link to={`/meals/${id}`} className="card__link">{name}</Link>
        </h2>
        <MacroRing nutrition={scaled} />
        {action}
      </div>
    </article>
  );
}
