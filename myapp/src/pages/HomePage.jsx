import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useHistory } from 'react-router-dom';
import Barbell from '../components/Barbell';
import MuscleMap from '../components/MuscleMap';
import RecipeCard from '../components/RecipeCard';
import { useAuth } from '../context/AuthContext';
import { EXERCISE_COUNT, GROUPS } from '../data/muscleGroups';
import { findRecipe, RECIPES } from '../lib/recipes';

const FEATURED = ['berry-protein-oats', 'chicken-quinoa-salad', 'chickpea-curry'].map(findRecipe);

export default function HomePage() {
  const { user } = useAuth();
  const history = useHistory();
  const [active, setActive] = useState('');
  const groupPath = (slug) => `/exercises?group=${slug}`;

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <h1 className="display">Load the bar.<br />Fill the plate.</h1>
          <p className="hero__text">
            A week of training and meals made for you, with every movement shown and every number worked out.
          </p>
          <div className="actions">
            {user ? (
              <Link to="/plan" className="btn btn--red">See my plan</Link>
            ) : (
              <Link to="/register" className="btn btn--red">Join now</Link>
            )}
            <Link to="/exercises" className="btn btn--ghost">Browse exercises</Link>
          </div>
        </div>
        <Barbell />
      </section>

      <section className="picker">
        <div className="container picker__inner">
          <div>
            <h2>What are you training today?</h2>
            <p className="lead">
              Pick a muscle group to see its exercises. There are {EXERCISE_COUNT} in the library,
              each with step-by-step instructions.
            </p>
            <ul className="picker__list">
              {GROUPS.map(({ slug, name, count }) => (
                <li key={slug}>
                  <Link
                    to={groupPath(slug)}
                    className={active === slug ? 'picker__link picker__link--on' : 'picker__link'}
                    onMouseEnter={() => setActive(slug)}
                    onMouseLeave={() => setActive('')}
                    onFocus={() => setActive(slug)}
                    onBlur={() => setActive('')}
                  >
                    {name} <span>{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="picker__map">
            <MuscleMap active={active} onHover={setActive} onSelect={(slug) => history.push(groupPath(slug))} />
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section__head">
          <div>
            <h2>Know what is on your plate</h2>
            <p className="lead">
              {RECIPES.length} recipes, with calories and macros calculated from USDA food data.
            </p>
          </div>
          <Link to="/meals" className="text-link">See all meals <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="grid">
          {FEATURED.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}
        </div>
      </section>
    </>
  );
}
