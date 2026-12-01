import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const receivedAuthEvent = useRef(false);

  useEffect(() => {
    if (!supabase) {
      setError(new Error(supabaseConfigError));
      setLoading(false);
      return undefined;
    }

    let isMounted = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      receivedAuthEvent.current = true;
      if (isMounted) {
        setSession(nextSession);
        setError(null);
      }
    });

    const loadSession = async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (isMounted && !receivedAuthEvent.current) setSession(data.session);
      } catch (sessionError) {
        if (isMounted) setError(sessionError);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadSession();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback((credentials) => {
    if (!supabase) throw new Error(supabaseConfigError);
    return supabase.auth.signInWithPassword(credentials);
  }, []);
  const signUp = useCallback((credentials) => {
    if (!supabase) throw new Error(supabaseConfigError);
    return supabase.auth.signUp(credentials);
  }, []);
  const signOut = useCallback(async () => {
    if (!supabase) throw new Error(supabaseConfigError);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw signOutError;
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      error,
      signIn,
      signUp,
      signOut,
    }),
    [session, loading, error, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return context;
}
