// ===========================================
// Authentication Hook
// ===========================================

import { useState, useEffect, useCallback } from 'react';
import type { User as SupabaseUser, Session } from '@supabase/supabase-js';
import {
  signInWithGitHub,
  signInWithLinkedIn,
  signOut,
  getSession,
  onAuthStateChange,
} from '@/lib/supabase';
import { getCurrentUserProfile } from '@/lib/supabase/users';
import type { User } from '@/types';

interface AuthState {
  session: Session | null;
  authUser: SupabaseUser | null;
  profile: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasProfile: boolean;
  error: string | null;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    session: null,
    authUser: null,
    profile: null,
    isLoading: true,
    isAuthenticated: false,
    hasProfile: false,
    error: null,
  });

  // Load initial session
  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      try {
        // Add timeout to prevent hanging
        const timeoutPromise = new Promise<null>((_, reject) =>
          setTimeout(() => reject(new Error('Session load timeout')), 5000)
        );

        const session = await Promise.race([getSession(), timeoutPromise]);

        if (!isMounted) return;

        if (session) {
          // Try to get profile, but don't block if it fails
          let profile = null;
          try {
            profile = await getCurrentUserProfile();
          } catch (e) {
            console.warn('Could not load profile:', e);
          }

          setState({
            session,
            authUser: session.user,
            profile,
            isLoading: false,
            isAuthenticated: true,
            hasProfile: !!profile,
            error: null,
          });
        } else {
          setState({
            session: null,
            authUser: null,
            profile: null,
            isLoading: false,
            isAuthenticated: false,
            hasProfile: false,
            error: null,
          });
        }
      } catch (error) {
        // Timeout is expected on slow connections - not a critical error
        if ((error as Error).message === 'Session load timeout') {
          console.warn('Auth: Session check timed out, continuing without auth');
        } else {
          console.warn('Auth: Could not load session:', error);
        }
        if (!isMounted) return;
        // On error, just show the app without auth
        setState({
          session: null,
          authUser: null,
          profile: null,
          isLoading: false,
          isAuthenticated: false,
          hasProfile: false,
          error: null,
        });
      }
    };

    loadSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Listen for auth changes
  useEffect(() => {
    const subscription = onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const profile = await getCurrentUserProfile();
        setState({
          session,
          authUser: session.user,
          profile,
          isLoading: false,
          isAuthenticated: true,
          hasProfile: !!profile,
          error: null,
        });
      } else if (event === 'SIGNED_OUT') {
        setState({
          session: null,
          authUser: null,
          profile: null,
          isLoading: false,
          isAuthenticated: false,
          hasProfile: false,
          error: null,
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Auth actions
  const loginWithGitHub = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      await signInWithGitHub();
    } catch (error) {
      console.error('GitHub login error:', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Failed to sign in with GitHub',
      }));
    }
  }, []);

  const loginWithLinkedIn = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      await signInWithLinkedIn();
    } catch (error) {
      console.error('LinkedIn login error:', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Failed to sign in with LinkedIn',
      }));
    }
  }, []);

  const logout = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      await signOut();
      setState({
        session: null,
        authUser: null,
        profile: null,
        isLoading: false,
        isAuthenticated: false,
        hasProfile: false,
        error: null,
      });
    } catch (error) {
      console.error('Logout error:', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Failed to sign out',
      }));
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!state.isAuthenticated) return;

    try {
      const profile = await getCurrentUserProfile();
      setState((prev) => ({
        ...prev,
        profile,
        hasProfile: !!profile,
      }));
    } catch (error) {
      console.error('Error refreshing profile:', error);
    }
  }, [state.isAuthenticated]);

  return {
    ...state,
    loginWithGitHub,
    loginWithLinkedIn,
    logout,
    refreshProfile,
  };
}
