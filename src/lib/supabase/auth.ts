// ===========================================
// Supabase Authentication Helpers
// ===========================================

import { supabase } from './client';
import type { AuthProvider } from '@/types';

// -------------------------------------------
// OAuth Sign In
// -------------------------------------------

export async function signInWithProvider(provider: AuthProvider) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${import.meta.env.VITE_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    console.error(`Error signing in with ${provider}:`, error);
    throw error;
  }

  return data;
}

export async function signInWithGitHub() {
  return signInWithProvider('github');
}

export async function signInWithLinkedIn() {
  return signInWithProvider('linkedin');
}

// -------------------------------------------
// Sign Out
// -------------------------------------------

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

// -------------------------------------------
// Session Management
// -------------------------------------------

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error('Error getting session:', error);
    throw error;
  }

  return data.session;
}

export async function getUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error('Error getting user:', error);
    throw error;
  }

  return data.user;
}

// -------------------------------------------
// Auth State Listener
// -------------------------------------------

export function onAuthStateChange(
  callback: (event: string, session: unknown) => void
) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);

  return subscription;
}

// -------------------------------------------
// Check if User Has Profile
// -------------------------------------------

export async function checkUserProfile() {
  const user = await getUser();

  if (!user) {
    return { hasProfile: false, profile: null };
  }

  const { data: profile, error } = await supabase
    .from('users')
    .select('*')
    .eq('auth_id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') {
    // PGRST116 = no rows found (expected for new users)
    console.error('Error checking user profile:', error);
    throw error;
  }

  return {
    hasProfile: !!profile,
    profile,
  };
}
