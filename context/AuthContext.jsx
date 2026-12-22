import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getIdToken, onAuthStateChanged, reload, signOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [revision, setRevision] = useState(0);
  const { showToast } = useToast();

  useEffect(() => {
    if (!auth) return undefined;

    return onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        showToast({
          title: 'Unable to check your session',
          description: error.message,
          type: 'error',
        });
      },
    );
  }, [showToast]);

  const refreshUser = useCallback(async () => {
    if (!auth?.currentUser) return;
    await reload(auth.currentUser);
    await getIdToken(auth.currentUser, true);
    setUser(auth.currentUser);
    setRevision((current) => current + 1);
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  const value = useMemo(
    () => ({ user, loading, revision, refreshUser, logout, isFirebaseConfigured }),
    [loading, logout, refreshUser, revision, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
