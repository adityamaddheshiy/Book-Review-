import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { readStorage, writeStorage } from '../utils/storage';

export const useLocalStorage = (key, fallback) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const userId = user?.emailVerified && user.phoneNumber ? user.uid : null;
  const scopedKey = userId ? `${key}:user:${userId}` : key;
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;
  const [state, setState] = useState(() => ({
    key: scopedKey,
    value: readStorage(scopedKey, fallback),
    ready: !userId || !db,
  }));
  const stateRef = useRef(state);

  useEffect(() => {
    const defaultValue = fallbackRef.current;
    const cachedValue = readStorage(scopedKey, defaultValue);
    const nextState = { key: scopedKey, value: cachedValue, ready: !userId || !db };
    stateRef.current = nextState;
    setState(nextState);

    if (!userId || !db) return undefined;

    const dataRef = doc(db, 'users', userId, 'appData', key.replaceAll(':', '_'));
    return onSnapshot(
      dataRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const nextValue = snapshot.data().value;
          writeStorage(scopedKey, nextValue);
          const next = { key: scopedKey, value: nextValue, ready: true };
          stateRef.current = next;
          setState(next);
          return;
        }

        const migrationOwner = readStorage('bookfinder:migrationOwner', null);
        const hasScopedCache = window.localStorage.getItem(scopedKey) !== null;
        const initialValue =
          hasScopedCache || migrationOwner === userId
            ? cachedValue
            : migrationOwner === null
              ? readStorage(key, defaultValue)
              : defaultValue;
        writeStorage('bookfinder:migrationOwner', migrationOwner ?? userId);
        writeStorage(scopedKey, initialValue);
        const next = { key: scopedKey, value: initialValue, ready: true };
        stateRef.current = next;
        setState(next);
        setDoc(dataRef, { value: initialValue }).catch((error) => {
          showToast({
            title: 'Could not sync your library',
            description: error.message,
            type: 'error',
          });
        });
      },
      (error) => {
        showToast({
          title: 'Could not load your saved records',
          description: error.message,
          type: 'error',
        });
        const next = { ...stateRef.current, ready: true };
        stateRef.current = next;
        setState(next);
      },
    );
  }, [key, scopedKey, showToast, userId]);

  const setValue = useCallback(
    (update) => {
      const current = stateRef.current;
      if (current.key !== scopedKey) return;
      const nextValue = typeof update === 'function' ? update(current.value) : update;
      const next = { ...current, value: nextValue };
      stateRef.current = next;
      setState(next);
      writeStorage(scopedKey, nextValue);

      if (userId && db) {
        setDoc(doc(db, 'users', userId, 'appData', key.replaceAll(':', '_')), {
          value: nextValue,
        }).catch((error) => {
          showToast({
            title: 'Could not sync your library',
            description: error.message,
            type: 'error',
          });
        });
      }
    },
    [key, scopedKey, showToast, userId],
  );

  return [state.key === scopedKey ? state.value : fallback, setValue, state.key === scopedKey && state.ready];
};
