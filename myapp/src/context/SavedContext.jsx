import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onValue, push, ref, remove, serverTimestamp, set } from 'firebase/database';
import { db } from '../lib/database';
import { useAuth } from './AuthContext';

// Names match the paths already used in the database: users/{uid}/{collection}/{id}
const COLLECTIONS = ['Exercises', 'Meal', 'BMI'];

const SavedContext = createContext(null);

export function SavedProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    setItems({});
    const stops = COLLECTIONS.map((collection) =>
      onValue(
        ref(db, `users/${user.uid}/${collection}`),
        (snapshot) => {
          // forEach keeps the real keys; val() can turn numeric keys into an array.
          const entries = {};
          snapshot.forEach((child) => {
            entries[child.key] = child.val();
          });
          setItems((current) => ({ ...current, [collection]: entries }));
        },
        () => setError('Your saved items could not be loaded.')
      )
    );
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
    const path = (collection, id) => ref(db, `users/${user.uid}/${collection}${id ? `/${id}` : ''}`);

    return {
      items,
      error,
      loading: COLLECTIONS.some((collection) => !items[collection]),
      save: (collection, id, name) => run(() => set(path(collection, id), { name, savedAt: serverTimestamp() })),
      saveBmi: (result) => run(() => push(path('BMI'), { ...result, createdAt: serverTimestamp() })),
      remove: (collection, id) => run(() => remove(path(collection, id))),
    };
  }, [items, error, user.uid]);

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  return useContext(SavedContext);
}
