import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onValue, push, ref, remove, serverTimestamp, set } from 'firebase/database';
import { db } from '../lib/database';
import { completeProfile } from '../lib/profile';
import { completePlan } from '../lib/weekPlan';
import { useAuth } from './AuthContext';

const ProfileContext = createContext(null);

// profile and plan are undefined while loading, and null when there is none. checkins is
// { id: checkin } and done is { weekStart: { day: true } }, as stored.
export function ProfileProvider({ children }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(undefined);
  const [plan, setPlan] = useState(undefined);
  const [checkins, setCheckins] = useState(undefined);
  const [done, setDone] = useState(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    setProfile(undefined);
    setPlan(undefined);
    setCheckins(undefined);
    setDone(undefined);
    const watch = (name, update) =>
      onValue(
        ref(db, `users/${user.uid}/${name}`),
        (snapshot) => update(snapshot.val()),
        () => setError('Your profile could not be loaded.')
      );
    const stops = [
      watch('profile', (value) => setProfile(completeProfile(value))),
      watch('plan', (value) => setPlan(completePlan(value))),
      watch('checkins', (value) => setCheckins(value ?? {})),
      watch('done', (value) => setDone(value ?? {})),
    ];
    return () => stops.forEach((stop) => stop());
  }, [user.uid]);

  const value = useMemo(() => {
    const run = async (action) => {
      setError('');
      try {
        await action();
        return true;
      } catch {
        setError('That could not be saved. Please try again.');
        return false;
      }
    };
    const path = (name) => ref(db, `users/${user.uid}/${name}`);

    return {
      profile,
      plan,
      checkins,
      done,
      error,
      loading: [profile, plan, checkins, done].includes(undefined),
      saveProfile: (next) => run(() => set(path('profile'), { ...next, updatedAt: Date.now() })),
      savePlan: (next) => run(() => set(path('plan'), { ...next, createdAt: Date.now() })),
      // Edits such as swaps keep the plan's createdAt, so the page stays on the same day.
      updatePlan: (next) => run(() => set(path('plan'), next)),
      saveCheckin: (checkin) => run(() => push(path('checkins'), { ...checkin, createdAt: serverTimestamp() })),
      markDone: (week, day, isDone) => run(() => (isDone ? set(path(`done/${week}/${day}`), true) : remove(path(`done/${week}/${day}`)))),
      deleteProfile: () =>
        run(() => Promise.all(['profile', 'plan', 'checkins', 'done'].map((name) => remove(path(name))))),
    };
  }, [profile, plan, checkins, done, error, user.uid]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  return useContext(ProfileContext);
}
