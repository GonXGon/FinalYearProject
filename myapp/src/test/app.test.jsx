import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as firebaseAuth from 'firebase/auth';
import * as firebaseDatabase from 'firebase/database';
import { AppRoutes } from '../App';
import Navbar from '../components/Navbar';
import { AuthProvider } from '../context/AuthContext';
import { calculateBmi } from '../lib/bmi';
import { EXERCISES, filterExercises } from '../lib/exercises';
import { buildMealPlan } from '../lib/mealPlan';
import { EMPTY_PROFILE } from '../lib/profile';
import { filterRecipes, findRecipe, MEAL_TYPES, RECIPES } from '../lib/recipes';
import { buildWeekPlan } from '../lib/weekPlan';
import { weekStart } from '../lib/progress';
import { findExercise as exerciseById } from '../lib/exercises';

vi.mock('../lib/firebase', () => ({ app: {}, auth: {} }));
vi.mock('../lib/database', () => ({ db: {} }));
vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  onAuthStateChanged: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
}));
// A plain function, not vi.fn: Vitest reports a vi.fn's rejected promise as a test failure even when the app catches it.
let tailorCalls = 0;
let tailorResult;
const callTailor = async () => {
  tailorCalls += 1;
  return tailorResult();
};
vi.mock('firebase/functions', () => ({ getFunctions: vi.fn(), httpsCallable: () => callTailor }));
vi.mock('firebase/database', () => ({
  onValue: vi.fn(),
  push: vi.fn(),
  ref: vi.fn(),
  remove: vi.fn(),
  serverTimestamp: vi.fn(),
  set: vi.fn(),
}));

let setAuthUser;
let listeners = [];

function notify(path, callback) {
  const value = saved[path.split('/').pop()];
  const entries = Object.entries(value ?? {});
  callback({ val: () => value ?? null, forEach: (visit) => entries.forEach(([key, item]) => visit({ key, val: () => item })) });
}
let saved;

// user: undefined = still loading, null = signed out
function renderAt(path, user = { uid: 'u1', email: 'a@example.com' }) {
  firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => {
    setAuthUser = callback;
    if (user !== undefined) callback(user);
    return () => {};
  });
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Navbar />
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  saved = { Exercises: {}, Meal: {}, BMI: {} };
  window.scrollTo = vi.fn();
  firebaseDatabase.ref.mockImplementation((db, path) => path);
  listeners = [];
  firebaseDatabase.onValue.mockImplementation((path, callback) => {
    listeners.push([path, callback]);
    notify(path, callback);
    return () => {};
  });
  ['push', 'set', 'remove'].forEach((name) => firebaseDatabase[name].mockResolvedValue());
  // Like the real database: a new check-in reaches everyone watching the list.
  firebaseDatabase.push.mockImplementation(async (path, value) => {
    const name = path.split('/').pop();
    saved[name] = { ...saved[name], [`new${Object.keys(saved[name] ?? {}).length}`]: value };
    listeners.filter(([watched]) => watched === path).forEach(([watched, callback]) => notify(watched, callback));
  });
});

describe('calculations', () => {
  test('BMI', () => {
    expect(calculateBmi('70', '1.75')).toMatchObject({ bmi: 22.9, weightCategory: 'Normal weight' });
    expect(calculateBmi('120', '1.75')).toMatchObject({ obeseClass: 'Class 2' });
    expect(calculateBmi('70', '175')).toBeNull();
  });

  test('every exercise has a group, muscles and steps, with an id the database accepts', () => {
    expect(EXERCISES.length).toBeGreaterThan(800);
    EXERCISES.forEach(({ id, group, primary, steps }) => {
      expect(id).not.toMatch(/[.#$[\]/]/);
      expect(group && primary.length && steps.length).toBeTruthy();
    });
  });

  test('recipe ids are unique and every meal type has recipes', () => {
    expect(new Set(RECIPES.map(({ id }) => id)).size).toBe(RECIPES.length);
    MEAL_TYPES.forEach(({ value }) => expect(filterRecipes({ type: value }).length).toBeGreaterThan(5));
  });

  test('diets and allergens follow the ingredients', () => {
    expect(findRecipe('chickpea-curry').diets).toContain('vegan');
    expect(findRecipe('salmon-asparagus').diets).not.toContain('vegetarian');
    expect(filterRecipes({ diet: 'vegan' }).flatMap(({ contains }) => contains)).not.toEqual(
      expect.arrayContaining(['dairy'])
    );
    expect(filterRecipes({ avoid: ['gluten', 'nuts'] }).some(({ contains }) => contains.includes('gluten') || contains.includes('nuts'))).toBe(false);
    expect(filterRecipes({ exclude: 'mushrooms' }).map(({ id }) => id)).not.toContain('lentil-bolognese');
  });

  test('nutrition adds up per serving', () => {
    // 180 g apple (52 kcal/100 g) and 20 g peanut butter (598 kcal/100 g)
    expect(findRecipe('apple-peanut-butter').nutrition.kcal).toBeCloseTo(180 * 0.52 + 20 * 5.98, 0);
  });

  test('meal plans meet the target and respect filters', () => {
    const { days } = buildMealPlan({ dayCount: 7, calories: 2000, diet: 'vegan', avoid: ['soy'], exclude: '' });
    expect(days).toHaveLength(7);
    days.forEach(({ meals, totals }) => {
      expect(Math.abs(totals.kcal - 2000)).toBeLessThan(100);
      meals.forEach(({ recipe }) => {
        expect(recipe.diets).toContain('vegan');
        expect(recipe.contains).not.toContain('soy');
      });
    });
    expect(buildMealPlan({ dayCount: 1, calories: 800 }).error).toMatch(/1200/);
    expect(buildMealPlan({ dayCount: 1, calories: 2000, exclude: 'a,e,i,o' }).error).toMatch(/No breakfast/);
  });
});

describe('sign in', () => {
  test('waits for the session before redirecting', async () => {
    renderAt('/bmi', undefined);
    expect(await screen.findByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sign In' })).not.toBeInTheDocument();
  });

  test('returns people to the page they asked for', async () => {
    renderAt('/bmi', null);
    expect(await screen.findByRole('heading', { name: 'Sign In' })).toBeInTheDocument();
    firebaseAuth.signInWithEmailAndPassword.mockImplementation(async () => setAuthUser({ uid: 'u1', email: 'a@example.com' }));
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'a@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'example' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByRole('heading', { name: 'BMI calculator' })).toBeInTheDocument();
  });

  test('shows a readable error', async () => {
    renderAt('/login', null);
    firebaseAuth.signInWithEmailAndPassword.mockRejectedValue({ code: 'auth/wrong-password' });
    fireEvent.submit(screen.getByRole('button', { name: 'Sign In' }).closest('form'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
  });

  test('logs out', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(firebaseAuth.signOut).toHaveBeenCalledTimes(1);
  });
});

describe('exercises', () => {
  test('filters by group and search, and shows more', async () => {
    renderAt('/exercises?group=chest');
    expect(await screen.findByRole('heading', { name: 'Chest exercises' })).toBeInTheDocument();
    expect(screen.getByText(`${filterExercises({ group: 'chest' }).length} exercises`)).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(24);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getAllByRole('article')).toHaveLength(48);
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'zzzz' } });
    expect(screen.getByText('No exercises match these filters.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText(`${EXERCISES.length} exercises`)).toBeInTheDocument();
  });

  test.each([
    ['/shoulder', 'Shoulders exercises'],
    ['/exercises/legs', 'Legs exercises'],
    ['/vegmeal', 'Meals'],
    ['/dashboard', 'BMI calculator'],
  ])('%s still works', async (path, heading) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
  });

  test('saves and removes', async () => {
    const [{ id, name }] = EXERCISES;
    saved.Exercises = { [EXERCISES[1].id]: { name: EXERCISES[1].name } };
    renderAt('/exercises');
    fireEvent.click(await screen.findByRole('button', { name: `Save ${name}` }));
    expect(firebaseDatabase.set.mock.calls[0][0]).toBe(`users/u1/Exercises/${id}`);
    fireEvent.click(screen.getByRole('button', { name: `Remove ${EXERCISES[1].name} from saved` }));
    expect(firebaseDatabase.remove).toHaveBeenCalledWith(`users/u1/Exercises/${EXERCISES[1].id}`);
  });

  test('a failed save is reported', async () => {
    firebaseDatabase.set.mockRejectedValue(new Error('denied'));
    renderAt('/exercises');
    fireEvent.click(await screen.findByRole('button', { name: `Save ${EXERCISES[0].name}` }));
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be saved');
  });

  test('unknown exercises, recipes and pages are not found', async () => {
    for (const path of ['/exercises/nothing', '/meals/nothing', '/nothing', '/exercises/a/b']) {
      const { unmount } = renderAt(path);
      expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
      unmount();
    }
  });
});

test('recipe servings scale the ingredients', async () => {
  renderAt('/meals/apple-peanut-butter');
  expect(await screen.findByText('180 g (about 1)')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'More servings' }));
  expect(screen.getByText('360 g (about 2)')).toBeInTheDocument();
});

test('builds a week plan', async () => {
  renderAt('/meal-plan');
  fireEvent.change(await screen.findByLabelText('Length'), { target: { value: '7' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build plan' }));
  expect(screen.getByRole('button', { name: 'Day 7' })).toBeInTheDocument();
  expect(screen.getAllByRole('article')).toHaveLength(4);
});

test('saved page lists new and old items', async () => {
  saved = {
    Exercises: { '0001': { name: 'old press', gifUrl: 'x' }, [EXERCISES[0].id]: { name: 'n', savedAt: 2 } },
    Meal: { 716429: { id: 716429, title: 'Old pasta' }, 'lentil-soup': { name: 'n', savedAt: 1 } },
    BMI: { undefined: { bmi: 24 }, k: { bmi: 22.9, weightCategory: 'Normal weight', createdAt: 1700000000000 } },
  };
  renderAt('/saved');
  expect(await screen.findByRole('link', { name: 'Spiced lentil soup' })).toHaveAttribute('href', '/meals/lentil-soup');
  expect(screen.getByRole('link', { name: EXERCISES[0].name })).toBeInTheDocument();
  expect(screen.getByText('old press')).toBeInTheDocument();
  expect(screen.getByText('Old pasta')).toBeInTheDocument();
  expect(screen.getByText('BMI 24')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Remove Old pasta' }));
  expect(firebaseDatabase.remove).toHaveBeenCalledWith('users/u1/Meal/716429');
});

test('BMI results are saved under their own key', async () => {
  renderAt('/bmi');
  fireEvent.change(await screen.findByLabelText('Weight (kg)'), { target: { value: '70' } });
  fireEvent.change(screen.getByLabelText('Height (m)'), { target: { value: '1.75' } });
  fireEvent.click(screen.getByRole('button', { name: 'Calculate' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Save result' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Saved' })).toBeInTheDocument());
  expect(firebaseDatabase.push.mock.calls[0][0]).toBe('users/u1/BMI');
});

describe('profile and plan', () => {
  const profile = { ...EMPTY_PROFILE, age: '30', heightCm: '175', weightKg: '70', equipment: ['dumbbells', 'bench'] };

  test('asks for a profile first', async () => {
    renderAt('/plan');
    fireEvent.click(await screen.findByRole('link', { name: 'Set up my plan' }));
    expect(await screen.findByRole('heading', { name: 'Set up your plan' })).toBeInTheDocument();
  });

  test('checks the form, then saves a profile and plan', async () => {
    renderAt('/profile');
    fireEvent.click(await screen.findByRole('button', { name: 'Make my plan' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Age must be between');
    expect(firebaseDatabase.set).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Age'), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText('Height (cm)'), { target: { value: '175' } });
    fireEvent.change(screen.getByLabelText('Weight (kg)'), { target: { value: '70' } });
    fireEvent.click(screen.getByRole('button', { name: 'Dumbbells' }));
    fireEvent.click(screen.getByRole('button', { name: 'Make my plan' }));
    await waitFor(() => expect(firebaseDatabase.set).toHaveBeenCalledTimes(2));
    const [[profilePath, savedProfile], [planPath, savedPlan]] = firebaseDatabase.set.mock.calls;
    expect([profilePath, planPath]).toEqual(['users/u1/profile', 'users/u1/plan']);
    expect(savedProfile.equipment).toEqual(['dumbbells']);
    expect(savedPlan.workouts.sessions).toHaveLength(3);
  });

  test('shows the week, and makes a new version', async () => {
    saved.profile = profile;
    saved.plan = { ...buildWeekPlan(profile), createdAt: 1 };
    renderAt('/plan');
    expect(await screen.findByText('Full body A')).toBeInTheDocument();
    expect(screen.queryByText(/profile has changed/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'New version' }));
    await waitFor(() => expect(firebaseDatabase.set).toHaveBeenCalledTimes(1));
    expect(firebaseDatabase.set.mock.calls[0][1].variant).toBe(1);
  });

  test('says when the plan is out of date', async () => {
    saved.profile = { ...profile, goal: 'lose' };
    saved.plan = { ...buildWeekPlan(profile), createdAt: 1 };
    renderAt('/plan');
    expect(await screen.findByText(/profile has changed/)).toBeInTheDocument();
  });

  test('hides an old plan when someone needs advice', async () => {
    saved.profile = { ...profile, needsAdvice: true };
    saved.plan = { ...buildWeekPlan(profile), createdAt: 1 };
    renderAt('/plan');
    expect(await screen.findByText(/speak to a doctor/)).toBeInTheDocument();
    expect(screen.queryByText('Full body A')).not.toBeInTheDocument();
  });

  test('deleting asks first, then removes the profile and plan', async () => {
    saved.profile = profile;
    renderAt('/profile');
    fireEvent.click(await screen.findByRole('button', { name: 'Delete my profile' }));
    expect(firebaseDatabase.remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(firebaseDatabase.remove).toHaveBeenCalledWith('users/u1/plan'));
    expect(firebaseDatabase.remove).toHaveBeenCalledWith('users/u1/profile');
  });
});

describe('AI tailoring', () => {
  const profile = { ...EMPTY_PROFILE, age: '30', heightCm: '175', weightKg: '70', equipment: ['dumbbells', 'bench'] };

  beforeEach(() => {
    tailorCalls = 0;
    tailorResult = async () => ({ data: { source: 'ai' } });
  });

  test('points to the profile until AI planning is on', async () => {
    saved.profile = profile;
    saved.plan = { ...buildWeekPlan(profile), createdAt: 1 };
    renderAt('/plan');
    expect(await screen.findByRole('link', { name: 'Turn on AI planning in your profile.' })).toHaveAttribute('href', '/profile');
    expect(screen.queryByRole('button', { name: 'Tailor with AI' })).not.toBeInTheDocument();
  });

  test('the profile asks for consent and notes', async () => {
    renderAt('/profile');
    fireEvent.click(await screen.findByRole('checkbox', { name: /Use AI to tailor my plan/ }));
    fireEvent.change(screen.getByLabelText('Anything else we should know?'), { target: { value: 'I hate lunges' } });
    expect(screen.getByText(/13\/300/)).toBeInTheDocument();
  });

  test('calls the function and shows the AI summary', async () => {
    saved.profile = { ...profile, aiConsent: true };
    saved.plan = { ...buildWeekPlan(profile), createdAt: 1, source: 'ai', summary: 'Built around cycling.' };
    renderAt('/plan');
    expect(await screen.findByText('Built around cycling.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tailor again' }));
    expect(screen.getByText(/Tailoring your week/)).toBeInTheDocument();
    await waitFor(() => expect(tailorCalls).toBe(1));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tailor again' })).toBeEnabled());
  });

  test.each([
    [{ code: 'functions/resource-exhausted', message: 'You can tailor a plan with AI 5 times a day.' }, '5 times a day'],
    [{ code: 'functions/not-found', message: 'NOT FOUND' }, 'AI planning is not available right now'],
    [{ code: 'functions/internal', message: 'stack trace' }, 'Your plan has not changed'],
  ])('shows a safe message for %o', async ({ code, message }, text) => {
    saved.profile = { ...profile, aiConsent: true };
    saved.plan = { ...buildWeekPlan(profile), createdAt: 1 };
    tailorResult = async () => {
      throw Object.assign(new Error(message), { code });
    };
    renderAt('/plan');
    fireEvent.click(await screen.findByRole('button', { name: 'Tailor with AI' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(text);
    expect(screen.queryByText(/stack trace|NOT FOUND/)).not.toBeInTheDocument();
  });

  test('says when the AI answer was not used', async () => {
    saved.profile = { ...profile, aiConsent: true };
    saved.plan = { ...buildWeekPlan(profile), createdAt: 1 };
    tailorResult = async () => ({ data: { source: 'rules' } });
    renderAt('/plan');
    fireEvent.click(await screen.findByRole('button', { name: 'Tailor with AI' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('did not pass our checks');
  });
});

describe('progress', () => {
  const profile = { ...EMPTY_PROFILE, age: '30', heightCm: '175', weightKg: '80', goal: 'lose', equipment: ['dumbbells', 'bench'] };
  const plan = () => ({ ...buildWeekPlan(profile), createdAt: 7 });

  test('swapping an exercise keeps the plan date and saves the change', async () => {
    saved.profile = profile;
    saved.plan = plan();
    renderAt('/plan');
    const first = exerciseById(saved.plan.workouts.sessions[0].items[0].id);
    fireEvent.click(await screen.findByRole('button', { name: `Swap ${first.name}` }));
    await waitFor(() => expect(firebaseDatabase.set).toHaveBeenCalledTimes(1));
    const [path, next] = firebaseDatabase.set.mock.calls[0];
    expect(path).toBe('users/u1/plan');
    expect(next.createdAt).toBe(7);
    expect(next.workouts.sessions[0].items[0].id).not.toBe(first.id);
  });

  test('swapping a meal saves the new day', async () => {
    saved.profile = profile;
    saved.plan = plan();
    renderAt('/plan');
    const buttons = await screen.findAllByRole('button', { name: /^Swap / });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(firebaseDatabase.set).toHaveBeenCalledTimes(1));
    expect(firebaseDatabase.set.mock.calls[0][1].meals.days).toHaveLength(7);
  });

  test('marking a session done records it for this week', async () => {
    saved.profile = profile;
    saved.plan = plan();
    saved.done = { [weekStart()]: { Wednesday: true } };
    renderAt('/plan');
    fireEvent.click(await screen.findByRole('button', { name: 'Monday done' }));
    await waitFor(() => expect(firebaseDatabase.set).toHaveBeenCalledWith(`users/u1/done/${weekStart()}/Monday`, true));
    fireEvent.click(screen.getByRole('button', { name: 'Wednesday done' }));
    await waitFor(() => expect(firebaseDatabase.remove).toHaveBeenCalledWith(`users/u1/done/${weekStart()}/Wednesday`));
  });

  test('a check-in is saved, adjusts the profile and rebuilds the plan', async () => {
    saved.profile = profile;
    saved.plan = plan();
    saved.done = { [weekStart()]: { Monday: true, Wednesday: true } };
    saved.checkins = { old: { date: '2020-01-01', weightKg: 80, feel: 'right', sessionsDone: 3, sessionsPlanned: 3 } };
    renderAt('/progress');
    expect(await screen.findByLabelText('Sessions done this week')).toHaveValue('2');
    fireEvent.change(screen.getByLabelText('Weight today (kg)'), { target: { value: '80' } });
    fireEvent.click(screen.getByRole('button', { name: 'Too hard' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check in' }));
    expect(await screen.findByRole('heading', { name: 'Thanks for checking in' })).toBeInTheDocument();
    expect(screen.getByText(/lose a set/)).toBeInTheDocument();
    expect(screen.getByText(/steady/)).toBeInTheDocument();

    const [checkinPath, checkin] = firebaseDatabase.push.mock.calls[0];
    expect(checkinPath).toBe('users/u1/checkins');
    expect(checkin).toMatchObject({ weightKg: 80, feel: 'hard', sessionsDone: 2, sessionsPlanned: 3 });
    const writes = Object.fromEntries(firebaseDatabase.set.mock.calls.map(([path, value]) => [path, value]));
    expect(writes['users/u1/profile']).toMatchObject({ setsAdjust: -1, calorieAdjust: -100 });
    expect(writes['users/u1/plan'].targets.notes.join(' ')).toMatch(/-100 kcal/);
  });

  test('rejects an impossible weight', async () => {
    saved.profile = profile;
    saved.plan = plan();
    renderAt('/progress');
    fireEvent.change(await screen.findByLabelText('Weight today (kg)'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Check in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('between 30 and 300');
    expect(firebaseDatabase.push).not.toHaveBeenCalled();
  });

  test('the weight chart has a table of every number', async () => {
    saved.profile = profile;
    saved.plan = plan();
    saved.checkins = {
      a: { date: '2026-11-01', weightKg: 82, feel: 'right', sessionsDone: 3, sessionsPlanned: 3 },
      b: { date: '2026-11-15', weightKg: 81.2, feel: 'right', sessionsDone: 3, sessionsPlanned: 3 },
    };
    renderAt('/progress');
    expect(await screen.findByRole('img', { name: /Weight from 82 kg to 81.2 kg/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show the numbers' }));
    expect(screen.getByRole('table')).toBeVisible();
    expect(screen.getByRole('cell', { name: '81.2 kg' })).toBeInTheDocument();
  });

  test('needs a plan first', async () => {
    renderAt('/progress');
    expect(await screen.findByRole('link', { name: 'Go to my plan' })).toHaveAttribute('href', '/profile');
  });
});
