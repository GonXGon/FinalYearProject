import { useMemo } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import ExerciseCard from '../components/ExerciseCard';
import FormField from '../components/FormField';
import ToggleChips from '../components/ToggleChips';
import { GROUPS } from '../data/muscleGroups';
import { CATEGORIES, EQUIPMENT, filterExercises, label, LEVELS } from '../lib/exercises';

const PER_PAGE = 24;
const FILTERS = ['search', 'group', 'equipment', 'level', 'category', 'demo'];

const withAny = (text, values) => [{ value: '', label: text }, ...values.map((value) => ({ value, label: label(value) }))];

// Filters live in the address, so a view can be bookmarked and the Back button works.
export default function ExercisesPage() {
  const history = useHistory();
  const { search: query } = useLocation();
  const params = useMemo(() => new URLSearchParams(query), [query]);
  const filters = useMemo(() => Object.fromEntries(FILTERS.map((name) => [name, params.get(name) ?? ''])), [params]);
  const results = useMemo(() => filterExercises(filters), [filters]);
  const shown = Math.max(PER_PAGE, Number(params.get('show')) || 0);

  const update = (changes) => {
    const next = new URLSearchParams(query);
    next.delete('show');
    Object.entries(changes).forEach(([name, value]) => (value ? next.set(name, value) : next.delete(name)));
    history.replace({ search: next.toString() });
  };
  const bind = (name) => ({ value: filters[name], onChange: (event) => update({ [name]: event.target.value }) });
  const groupName = GROUPS.find(({ slug }) => slug === filters.group)?.name;

  return (
    <div className="container page">
      <h1>{groupName ? `${groupName} exercises` : 'Exercises'}</h1>
      <nav className="tabs" aria-label="Muscle groups">
        <Link to="/exercises" className={filters.group ? 'tab' : 'tab tab--on'}>All</Link>
        {GROUPS.map(({ slug, name }) => (
          <Link
            key={slug}
            to={`/exercises?group=${slug}`}
            className={filters.group === slug ? 'tab tab--on' : 'tab'}
            aria-current={filters.group === slug ? 'page' : undefined}
          >
            {name}
          </Link>
        ))}
      </nav>
      <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
        <FormField label="Search" type="search" placeholder="Bench press" {...bind('search')} />
        <FormField label="Equipment" options={withAny('Any equipment', EQUIPMENT)} {...bind('equipment')} />
        <FormField label="Level" options={withAny('Any level', LEVELS)} {...bind('level')} />
        <FormField label="Type" options={withAny('Any type', CATEGORIES)} {...bind('category')} />
        <ToggleChips
          legend="Show"
          options={[{ value: 'demo', label: 'With animated demo' }]}
          selected={filters.demo ? ['demo'] : []}
          onChange={(selected) => update({ demo: selected.length ? '1' : '' })}
        />
      </form>
      <p className="count" role="status">{results.length} {results.length === 1 ? 'exercise' : 'exercises'}</p>
      {results.length === 0 ? (
        <div className="empty">
          <p>No exercises match these filters.</p>
          <button type="button" className="btn btn--dark" onClick={() => history.replace('/exercises')}>Clear filters</button>
        </div>
      ) : (
        <div className="grid grid--small">
          {results.slice(0, shown).map((exercise) => <ExerciseCard key={exercise.id} exercise={exercise} />)}
        </div>
      )}
      {results.length > shown && (
        <p className="more">
          <button type="button" className="btn btn--dark" onClick={() => update({ show: String(shown + PER_PAGE) })}>
            Show more
          </button>
        </p>
      )}
    </div>
  );
}
