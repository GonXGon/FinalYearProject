import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import RecipeCard from '../components/RecipeCard';
import SaveButton from '../components/SaveButton';
import ToggleChips from '../components/ToggleChips';
import { ALLERGENS, DIETS, filterRecipes, MEAL_TYPES } from '../lib/recipes';

const START = { search: '', type: '', diet: '', avoid: [] };

export default function MealsPage() {
  const [filters, setFilters] = useState(START);
  const results = useMemo(() => filterRecipes(filters), [filters]);
  const set = (changes) => setFilters({ ...filters, ...changes });
  const bind = (name) => ({ value: filters[name], onChange: (event) => set({ [name]: event.target.value }) });

  return (
    <div className="container page">
      <div className="section__head">
        <h1>Meals</h1>
        <Link to="/meal-plan" className="btn btn--red">Build a meal plan</Link>
      </div>
      <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
        <FormField label="Search" type="search" placeholder="Recipe or ingredient" {...bind('search')} />
        <FormField label="Meal" options={[{ value: '', label: 'Any meal' }, ...MEAL_TYPES]} {...bind('type')} />
        <FormField label="Diet" options={[{ value: '', label: 'Any diet' }, ...DIETS]} {...bind('diet')} />
        <ToggleChips legend="Allergens to leave out" options={ALLERGENS} selected={filters.avoid} onChange={(avoid) => set({ avoid })} />
      </form>
      <p className="count" role="status">{results.length} {results.length === 1 ? 'recipe' : 'recipes'}</p>
      {results.length === 0 ? (
        <div className="empty">
          <p>No recipes match these filters.</p>
          <button type="button" className="btn btn--dark" onClick={() => setFilters(START)}>Clear filters</button>
        </div>
      ) : (
        <div className="grid">
          {results.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              action={<SaveButton collection="Meal" id={recipe.id} name={recipe.name} />}
            />
          ))}
        </div>
      )}
    </div>
  );
}
