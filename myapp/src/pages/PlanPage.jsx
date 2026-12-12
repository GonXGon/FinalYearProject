import { useState } from 'react';
import { Check, Play, RefreshCw, Shuffle } from 'lucide-react';
import { Link } from 'react-router-dom';
import AiTailor from '../components/AiTailor';
import Loader from '../components/Loader';
import MacroRing from '../components/MacroRing';
import Notice from '../components/Notice';
import RecipeCard from '../components/RecipeCard';
import { useProfile } from '../context/ProfileContext';
import { hasDemo } from '../data/movements';
import { WEEKDAYS } from '../data/planExercises';
import { findExercise } from '../lib/exercises';
import { GOALS, planBlock } from '../lib/profile';
import { weekStart } from '../lib/progress';
import { findRecipe } from '../lib/recipes';
import { exerciseSwap, swapExercise, swapMeal } from '../lib/swap';
import { buildWeekPlan, planKey } from '../lib/weekPlan';

// Monday first, unlike getDay().
const today = () => (new Date().getDay() + 6) % 7;

function restText(seconds) {
  return seconds >= 120 ? `${seconds / 60} min rest` : `${seconds} sec rest`;
}

function Session({ session, isToday, isDone, onDone, canSwap, onSwap }) {
  return (
    <article className={isToday ? 'session session--today' : 'session'}>
      <header className="session__head">
        <div>
          <p className="session__day">{session.day}{isToday && <span className="tag tag--red">Today</span>}</p>
          <h3>{session.name}</h3>
        </div>
        <button
          type="button"
          className={isDone ? 'done done--on' : 'done'}
          aria-pressed={isDone}
          aria-label={`${session.day} done`}
          onClick={onDone}
        >
          <Check size={18} aria-hidden="true" /> {isDone ? 'Done' : 'Mark done'}
        </button>
      </header>
      <ol>
        {session.items.map(({ id, sets, reps, rest }, index) => {
          const exercise = findExercise(id);
          if (!exercise) return null;
          return (
            <li key={id} className="session__item">
              <div>
                <Link to={`/exercises/${id}`} className="row__name">{exercise.name}</Link>
                <p className="row__detail">
                  {restText(rest)}
                  {hasDemo(exercise) && <span className="session__demo"><Play size={12} fill="currentColor" aria-hidden="true" /> Demo</span>}
                </p>
              </div>
              <div className="session__right">
                <p className="session__sets">{sets} × {reps}</p>
                <button
                  type="button"
                  className="icon-button icon-button--small"
                  aria-label={`Swap ${exercise.name}`}
                  title={canSwap(index) ? 'Swap for another exercise' : 'No other suitable exercise'}
                  disabled={!canSwap(index)}
                  onClick={() => onSwap(index)}
                >
                  <RefreshCw size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </article>
  );
}

function Meals({ meals, onSwap }) {
  const [day, setDay] = useState(today);

  if (!meals.days) return <Notice tone="error">{meals.error ?? 'No meals could be planned.'}</Notice>;

  const items = (meals.days[day] ?? [])
    .map(({ id, portion }) => ({ recipe: findRecipe(id), portion }))
    .filter(({ recipe }) => recipe);
  const totals = Object.fromEntries(
    ['kcal', 'protein', 'carbs', 'fat'].map((name) => [
      name,
      items.reduce((sum, { recipe, portion }) => sum + recipe.nutrition[name] * portion, 0),
    ])
  );

  return (
    <>
      <div className="tabs" role="group" aria-label="Day">
        {WEEKDAYS.map((name, index) => (
          <button
            key={name}
            type="button"
            className={index === day ? 'tab tab--on' : 'tab'}
            aria-pressed={index === day}
            onClick={() => setDay(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="lead day-summary">
        {Math.round(totals.kcal)} kcal, with {Math.round(totals.protein)} g protein, {Math.round(totals.carbs)} g carbs and{' '}
        {Math.round(totals.fat)} g fat.
      </p>
      <div className="grid">
        {items.map(({ recipe, portion }, index) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            portion={portion}
            action={
              <div className="portion">
                <p>Eat {portion === 1 ? '1 serving' : `${portion} servings`}</p>
                <button type="button" className="text-button" aria-label={`Swap ${recipe.name}`} onClick={() => onSwap(day, index)}>
                  <RefreshCw size={16} aria-hidden="true" /> Swap
                </button>
              </div>
            }
          />
        ))}
      </div>
    </>
  );
}

function Empty({ title, children }) {
  return (
    <div className="container page empty">
      <h1>{title}</h1>
      <p className="lead">{children}</p>
      <Link to="/profile" className="btn btn--red">{title === 'My plan' ? 'Set up my plan' : 'Edit my profile'}</Link>
    </div>
  );
}

export default function PlanPage() {
  const { profile, plan, done, loading, error, savePlan, updatePlan, markDone } = useProfile();
  const [busy, setBusy] = useState(false);

  if (loading) return error ? null : <Loader />;
  if (!profile) {
    return <Empty title="My plan">Answer a few questions and get a week of training and meals made for you.</Empty>;
  }

  const block = planBlock(profile);
  if (block) return <Empty title="Let’s check first">{block}</Empty>;

  const rebuild = async (variant) => {
    setBusy(true);
    await savePlan(buildWeekPlan(profile, variant));
    setBusy(false);
  };

  if (!plan) {
    return (
      <div className="container page empty">
        <h1>My plan</h1>
        <button type="button" className="btn btn--red" disabled={busy} onClick={() => rebuild(0)}>Make my plan</button>
      </div>
    );
  }

  const { targets, workouts, meals } = plan;
  const weekday = WEEKDAYS[today()];
  const week = weekStart();
  const doneThisWeek = done[week] ?? {};
  // Swaps change this plan only; a new version or profile change replaces them.
  const edit = (next) => next && updatePlan({ ...next, createdAt: plan.createdAt });
  const notes = [...targets.notes, ...workouts.notes];
  const goal = GOALS.find(({ value }) => value === profile.goal).label.toLowerCase();

  return (
    <div className="container page">
      <div className="section__head">
        <div>
          <h1>My plan</h1>
          <p className="lead">Made to help you {goal}, with {workouts.sessions.length} training days a week.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn--outline" disabled={busy} onClick={() => rebuild((plan.variant ?? 0) + 1)}>
            <Shuffle size={18} aria-hidden="true" /> New version
          </button>
          <Link to="/profile" className="btn btn--outline">Edit profile</Link>
        </div>
      </div>

      <AiTailor profile={profile} plan={plan} />

      {plan.key !== planKey(profile) && (
        <div className="notice notice--info" role="status">
          <p>Your profile has changed since this plan was made.</p>
          <button type="button" className="btn btn--small btn--dark" disabled={busy} onClick={() => rebuild(0)}>Update my plan</button>
        </div>
      )}

      <section className="day-total" aria-label="Daily targets">
        <div>
          <h2>Daily target</h2>
          <p className="lead">About {targets.maintenance} kcal would keep your weight steady.</p>
        </div>
        <MacroRing nutrition={{ kcal: targets.calories, protein: targets.protein, carbs: targets.carbs, fat: targets.fat }} />
      </section>

      {notes.length > 0 && (
        <Notice>{notes.join(' ')}</Notice>
      )}

      <section className="section">
        <h2>Training</h2>
        <div className="grid">
          {workouts.sessions.map((session, sessionIndex) => (
            <Session
              key={session.day}
              session={session}
              isToday={session.day === weekday}
              isDone={Boolean(doneThisWeek[session.day])}
              onDone={() => markDone(week, session.day, !doneThisWeek[session.day])}
              canSwap={(index) => Boolean(exerciseSwap(plan, profile, sessionIndex, index))}
              onSwap={(index) => edit(swapExercise(plan, profile, sessionIndex, index))}
            />
          ))}
        </div>
        {workouts.cardio.length > 0 && (
          <p className="lead">
            Add {workouts.cardio[0].minutes} minutes of easy cardio on {workouts.cardio.map(({ day }) => day).join(' and ')}.{' '}
            <Link to="/exercises?group=cardio">See cardio exercises</Link>
          </p>
        )}
        <p className="detail__note">
          Warm up first. Choose a weight that leaves you about two reps short of your limit, and add a little when you
          reach the top of the range in every set.
        </p>
      </section>

      <section className="section">
        <h2>Meals</h2>
        <Meals key={plan.createdAt} meals={meals} onSwap={(day, index) => edit(swapMeal(plan, profile, day, index))} />
      </section>

      <p className="detail__note">
        General information, not medical advice. Targets are estimates, so adjust to how you feel and progress. If you
        have an allergy, always check labels.
      </p>
    </div>
  );
}
