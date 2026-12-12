import { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import Notice from '../components/Notice';
import ToggleChips from '../components/ToggleChips';
import { useProfile } from '../context/ProfileContext';
import {
  ACTIVITY, COOKING_TIMES, NOTES_LIMIT, DAYS, EMPTY_PROFILE, EQUIPMENT, EXPERIENCE, GOALS, LIMITS, SESSION_LENGTHS, SEXES, SORE_AREAS,
  planBlock, validateProfile,
} from '../lib/profile';
import { ALLERGENS, DIETS } from '../lib/recipes';
import { buildWeekPlan } from '../lib/weekPlan';

function Section({ title, hint, children }) {
  return (
    <fieldset className="form-section">
      <legend>{title}</legend>
      {hint && <p className="field__hint">{hint}</p>}
      <div className="form-section__fields">{children}</div>
    </fieldset>
  );
}

function ProfileForm({ saved }) {
  const { saveProfile, savePlan, deleteProfile } = useProfile();
  const history = useHistory();
  const [form, setForm] = useState(saved ?? EMPTY_PROFILE);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const set = (changes) => setForm({ ...form, ...changes });
  const bind = (name) => ({ value: form[name], onChange: (event) => set({ [name]: event.target.value }) });
  const number = (name) => ({
    type: 'number',
    inputMode: 'decimal',
    step: name === 'weightKg' ? 'any' : 1,
    min: LIMITS[name][0],
    max: LIMITS[name][1],
    required: true,
    ...bind(name),
  });
  const chips = (name) => ({ selected: form[name], onChange: (value) => set({ [name]: value }) });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problems = validateProfile(form);
    setErrors(problems);
    if (problems.length) return;
    setBusy(true);
    const done = (await saveProfile(form)) && (planBlock(form) || (await savePlan(buildWeekPlan(form))));
    setBusy(false);
    if (done) history.push('/plan');
  };

  const handleDelete = async () => {
    if (await deleteProfile()) {
      setForm(EMPTY_PROFILE);
      setConfirming(false);
    }
  };

  return (
    <form className="profile" onSubmit={handleSubmit} noValidate>
      <Section title="Goal">
        <FormField label="What do you want most?" options={GOALS} {...bind('goal')} />
        <FormField label="Training experience" options={EXPERIENCE} {...bind('experience')} />
      </Section>

      <Section title="About you" hint="Used only to work out your calorie and protein targets.">
        <FormField label="Age" {...number('age')} />
        <FormField label="Height (cm)" {...number('heightCm')} />
        <FormField label="Weight (kg)" {...number('weightKg')} />
        <FormField label="Sex" hint="The calorie formula differs by sex." options={SEXES} {...bind('sex')} />
        <FormField label="Daily activity" options={ACTIVITY} {...bind('activity')} />
      </Section>

      <Section title="Training">
        <FormField label="Days a week" options={DAYS} {...bind('days')} />
        <FormField label="Time per session" options={SESSION_LENGTHS} {...bind('minutes')} />
        <ToggleChips legend="Equipment you can use" options={EQUIPMENT} {...chips('equipment')} />
        <ToggleChips legend="Sore areas to avoid loading" options={SORE_AREAS} {...chips('sore')} />
      </Section>

      <Section title="Food">
        <FormField label="Diet" options={[{ value: '', label: 'Any diet' }, ...DIETS]} {...bind('diet')} />
        <FormField label="Cooking time" options={COOKING_TIMES} {...bind('cookingTime')} />
        <FormField label="Foods to leave out" placeholder="mushrooms, tuna" {...bind('exclude')} />
        <ToggleChips legend="Allergens to leave out" options={ALLERGENS} {...chips('avoid')} />
      </Section>

      <Section
        title="AI planning (optional)"
        hint="AI can rework your week around your notes. Our checks still apply to everything it suggests."
      >
        <label className="check">
          <input
            type="checkbox"
            checked={form.aiConsent}
            onChange={(event) => set({ aiConsent: event.target.checked })}
          />
          <span>
            Use AI to tailor my plan. Your answers on this page are sent to Anthropic, the company that makes the
            Claude AI, each time you ask. Your name and email are not sent.
          </span>
        </label>
        <FormField
          label="Anything else we should know?"
          hint={`For example: “I love cycling, hate lunges and train before work.” ${form.notes.length}/${NOTES_LIMIT}`}
          multiline
          maxLength={NOTES_LIMIT}
          {...bind('notes')}
        />
      </Section>

      <Section title="Safety">
        <label className="check">
          <input
            type="checkbox"
            checked={form.needsAdvice}
            onChange={(event) => set({ needsAdvice: event.target.checked })}
          />
          <span>
            I am pregnant or recently gave birth, have a heart problem, diabetes, an eating disorder or another
            condition that affects exercise or food, or I have been told not to exercise.
          </span>
        </label>
      </Section>

      {errors.length > 0 && (
        <Notice tone="error">{errors.join(' ')}</Notice>
      )}
      <p className="field__hint">
        Your answers are stored in your account so we can make your plan. You can delete them at any time.
      </p>
      <div className="actions">
        <button type="submit" className="btn btn--red" disabled={busy}>
          {saved ? 'Save and update my plan' : 'Make my plan'}
        </button>
        {saved && !confirming && (
          <button type="button" className="btn btn--outline" onClick={() => setConfirming(true)}>Delete my profile</button>
        )}
      </div>
      {confirming && (
        <div className="notice notice--error" role="alert">
          <p>This deletes your profile and plan. It cannot be undone. Your saved items stay.</p>
          <div className="actions">
            <button type="button" className="btn btn--small btn--red" onClick={handleDelete}>Delete</button>
            <button type="button" className="btn btn--small btn--outline" onClick={() => setConfirming(false)}>Keep it</button>
          </div>
        </div>
      )}
    </form>
  );
}

export default function ProfilePage() {
  const { profile, loading, error } = useProfile();

  if (loading) return error ? null : <Loader />;

  return (
    <div className="container page">
      <h1>{profile ? 'Your profile' : 'Set up your plan'}</h1>
      <p className="lead">
        Tell us about you and we will plan a week of training and meals. Just want a quick check?{' '}
        <Link to="/bmi">Use the BMI calculator</Link>
      </p>
      <ProfileForm saved={profile} />
    </div>
  );
}
