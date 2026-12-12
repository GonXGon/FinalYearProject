import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import FormField from '../components/FormField';
import MacroRing from '../components/MacroRing';
import Notice from '../components/Notice';
import RecipeCard from '../components/RecipeCard';
import ToggleChips from '../components/ToggleChips';
import { buildMealPlan, MAX_CALORIES, MIN_CALORIES } from '../lib/mealPlan';
import { ALLERGENS, DIETS } from '../lib/recipes';

const LENGTHS = [
  { value: '1', label: 'One day' },
  { value: '7', label: 'One week' },
];

function portionText(portion) {
  return portion === 1 ? '1 serving' : `${portion} servings`;
}

export default function MealPlanPage() {
  const [form, setForm] = useState({ length: '1', calories: '2000', diet: '', avoid: [], exclude: '' });
  const [plan, setPlan] = useState(null);
  const [day, setDay] = useState(0);
  const set = (changes) => setForm({ ...form, ...changes });
  const bind = (name) => ({ value: form[name], onChange: (event) => set({ [name]: event.target.value }) });

  const handleSubmit = (event) => {
    event.preventDefault();
    setDay(0);
    setPlan(buildMealPlan({ ...form, dayCount: Number(form.length), calories: Number(form.calories) }));
  };

  const current = plan?.days?.[day];

  return (
    <div className="container page">
      <h1>Meal plan</h1>
      <p className="lead">Set a daily target and get meals with portions sized to match.</p>
      <form className="filters" onSubmit={handleSubmit}>
        <FormField label="Length" options={LENGTHS} {...bind('length')} />
        <FormField
          label="Calories a day"
          type="number"
          inputMode="numeric"
          min={MIN_CALORIES}
          max={MAX_CALORIES}
          required
          {...bind('calories')}
        />
        <FormField label="Diet" options={[{ value: '', label: 'Any diet' }, ...DIETS]} {...bind('diet')} />
        <FormField label="Foods to leave out" placeholder="mushrooms, tuna" {...bind('exclude')} />
        <ToggleChips legend="Allergens to leave out" options={ALLERGENS} selected={form.avoid} onChange={(avoid) => set({ avoid })} />
        <button type="submit" className="btn btn--red">
          {plan?.days ? <><Shuffle size={18} aria-hidden="true" /> Try another plan</> : 'Build plan'}
        </button>
      </form>
      {plan?.error && <Notice tone="error">{plan.error}</Notice>}
      {current && (
        <>
          {plan.days.length > 1 && (
            <div className="tabs" role="group" aria-label="Day">
              {plan.days.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={index === day ? 'tab tab--on' : 'tab'}
                  aria-pressed={index === day}
                  onClick={() => setDay(index)}
                >
                  Day {index + 1}
                </button>
              ))}
            </div>
          )}
          <div className="day-total">
            <h2>{plan.days.length > 1 ? `Day ${day + 1} total` : 'Day total'}</h2>
            <MacroRing nutrition={current.totals} />
          </div>
          <div className="grid">
            {current.meals.map(({ recipe, portion }) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                portion={portion}
                action={<p className="portion">Eat {portionText(portion)}</p>}
              />
            ))}
          </div>
          <p className="detail__note">
            General information, not medical advice. Check with a professional before a big change in diet,
            or if you are pregnant, under 18 or have a health condition.
          </p>
        </>
      )}
    </div>
  );
}
