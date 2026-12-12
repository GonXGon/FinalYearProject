import { useState } from 'react';
import { Clock, Minus, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import MacroRing from '../components/MacroRing';
import SaveButton from '../components/SaveButton';
import { allergensIn, findRecipe } from '../lib/recipes';
import NotFoundPage from './NotFoundPage';

const MAX_SERVINGS = 12;

function amount({ grams, each }, scale) {
  const total = grams * scale;
  const pieces = each && Math.round((total / each) * 2) / 2;
  const text = total < 10 ? `${Math.round(total * 10) / 10} g` : `${Math.round(total)} g`;
  return pieces >= 0.5 ? `${text} (about ${pieces})` : text;
}

function Recipe({ recipe }) {
  const [servings, setServings] = useState(recipe.servings);
  const { id, name, type, minutes, items, steps, nutrition, diets } = recipe;
  const allergens = allergensIn(recipe);

  return (
    <div className="container page">
      <Link to="/meals" className="text-link">All meals</Link>
      <div className="detail">
        <div className="detail__panel">
          <MacroRing nutrition={nutrition} />
          <p className="detail__note">
            Per serving, with {Math.round(nutrition.fibre)} g fibre. Estimated from raw ingredient weights.
          </p>
        </div>
        <div>
          <h1>{name}</h1>
          <div className="detail__facts">
            <span className="card__type">{type}</span>
            <span className="card__time"><Clock size={16} aria-hidden="true" /> {minutes} min</span>
            {diets.map((diet) => <span key={diet} className="tag">{diet}</span>)}
            <SaveButton collection="Meal" id={id} name={name} />
          </div>
          <div className="section__head">
            <h2>Ingredients</h2>
            <div className="stepper" role="group" aria-label="Servings">
              <button type="button" aria-label="Fewer servings" disabled={servings <= 1} onClick={() => setServings(servings - 1)}>
                <Minus size={18} aria-hidden="true" />
              </button>
              <span role="status">{servings} {servings === 1 ? 'serving' : 'servings'}</span>
              <button type="button" aria-label="More servings" disabled={servings >= MAX_SERVINGS} onClick={() => setServings(servings + 1)}>
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <ul className="ingredients">
            {items.map((item) => (
              <li key={item.id}>
                <span>{item.name}</span>
                <span>{amount(item, servings / recipe.servings)}</span>
              </li>
            ))}
          </ul>
          <p className="detail__note">
            {allergens.length ? `Contains ${allergens.join(', ').toLowerCase()}. ` : 'None of the allergens we track. '}
            If you have an allergy, always check the labels of what you buy.
          </p>
          <h2>Method</h2>
          <ol className="steps">
            {steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function RecipePage() {
  const { id } = useParams();
  const recipe = findRecipe(id);
  return recipe ? <Recipe key={id} recipe={recipe} /> : <NotFoundPage />;
}
