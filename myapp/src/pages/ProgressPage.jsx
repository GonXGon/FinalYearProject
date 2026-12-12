import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import Notice from '../components/Notice';
import WeightChart from '../components/WeightChart';
import { useProfile } from '../context/ProfileContext';
import { LIMITS, planBlock } from '../lib/profile';
import { adaptToCheckin, FEELINGS, isoDate, parseDate, sortedCheckins, weekStart } from '../lib/progress';
import { buildWeekPlan } from '../lib/weekPlan';

const WEEKS_SHOWN = 8;

function recentWeeks(count, today = new Date()) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7 * (count - 1 - index));
    return weekStart(date);
  });
}

// Training done in each recent week, as filled plates out of the week's plan.
function TrainingWeeks({ done, planned }) {
  return (
    <ol className="weeks">
      {recentWeeks(WEEKS_SHOWN).map((week) => {
        const count = Object.keys(done[week] ?? {}).length;
        const label = parseDate(week).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
        return (
          <li key={week} className="weeks__week">
            <span className="weeks__plates" aria-hidden="true">
              {Array.from({ length: Math.max(planned, count) }, (_, index) => (
                <span key={index} className={index < count ? 'weeks__plate weeks__plate--on' : 'weeks__plate'} />
              ))}
            </span>
            <span className="weeks__label">
              <strong>{count}</strong> of {planned}
              <span className="weeks__date">Week of {label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function CheckinForm({ planned, doneCount }) {
  const { profile, checkins, saveCheckin, saveProfile, savePlan } = useProfile();
  const [weight, setWeight] = useState(profile.weightKg);
  const [feel, setFeel] = useState('right');
  const [sessionsDone, setSessionsDone] = useState(String(Math.min(doneCount, planned)));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const [min, max] = LIMITS.weightKg;
    if (!(Number(weight) >= min && Number(weight) <= max)) {
      setError(`Weight must be between ${min} and ${max} kg.`);
      return;
    }
    setError('');
    setBusy(true);
    const checkin = {
      date: isoDate(new Date()),
      weightKg: Number(weight),
      feel,
      sessionsDone: Number(sessionsDone),
      sessionsPlanned: planned,
      note: note.trim().slice(0, 200),
    };
    const { changes, notes } = adaptToCheckin(profile, [...sortedCheckins(checkins), checkin]);
    const nextProfile = { ...profile, ...changes };
    const saved =
      (await saveCheckin(checkin)) &&
      (await saveProfile(nextProfile)) &&
      (await savePlan(buildWeekPlan(nextProfile)));
    setBusy(false);
    if (saved) {
      setResult(notes);
      setNote('');
    }
  };

  if (result) {
    return (
      <div className="panel">
        <h2>Thanks for checking in</h2>
        {result.length > 0 ? (
          <ul className="bullets">{result.map((text) => <li key={text}>{text}</li>)}</ul>
        ) : (
          <p>Everything is on track, so your plan stays as it is.</p>
        )}
        <p>Your plan has been updated. <Link to="/plan">See my plan</Link></p>
        <button type="button" className="text-button" onClick={() => setResult(null)}>Check in again</button>
      </div>
    );
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Weekly check-in</h2>
      <FormField
        label="Weight today (kg)"
        type="number"
        step="any"
        inputMode="decimal"
        required
        value={weight}
        onChange={(event) => setWeight(event.target.value)}
      />
      <FormField
        label="Sessions done this week"
        options={Array.from({ length: planned + 1 }, (_, count) => ({ value: String(count), label: `${count} of ${planned}` }))}
        value={sessionsDone}
        onChange={(event) => setSessionsDone(event.target.value)}
      />
      <fieldset className="chips">
        <legend>How did training feel?</legend>
        {FEELINGS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={feel === value ? 'chip chip--on' : 'chip'}
            aria-pressed={feel === value}
            onClick={() => setFeel(value)}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <FormField label="Note (optional)" maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} />
      {error && <Notice tone="error">{error}</Notice>}
      <button type="submit" className="btn btn--red" disabled={busy}>Check in</button>
      <p className="field__hint">
        Weigh yourself at the same time of day each week. We change your targets only after two or more weeks of
        check-ins, and by small steps.
      </p>
    </form>
  );
}

export default function ProgressPage() {
  const { profile, plan, checkins, done, loading, error } = useProfile();

  if (loading) return error ? null : <Loader />;
  if (!profile || planBlock(profile) || !plan) {
    return (
      <div className="container page empty">
        <h1>Progress</h1>
        <p className="lead">Set up your plan first, then check in once a week to keep it on track.</p>
        <Link to={profile ? '/plan' : '/profile'} className="btn btn--red">Go to my plan</Link>
      </div>
    );
  }

  const history = sortedCheckins(checkins);
  const planned = plan.workouts.sessions.length;
  const doneCount = Object.keys(done[weekStart()] ?? {}).length;

  return (
    <div className="container page">
      <h1>Progress</h1>
      <div className="progress">
        {/* No key: re-mounting after a save would lose the message about what changed. */}
        <CheckinForm planned={planned} doneCount={doneCount} />
        <div>
          <section>
            <h2>Weight</h2>
            {history.length >= 2 ? (
              <WeightChart checkins={history} />
            ) : (
              <p className="lead">Your weight chart appears after two check-ins.</p>
            )}
          </section>
          <section className="section">
            <h2>Training</h2>
            <p className="lead">Sessions you marked done on My plan.</p>
            <TrainingWeeks done={done} planned={planned} />
          </section>
        </div>
      </div>
    </div>
  );
}
