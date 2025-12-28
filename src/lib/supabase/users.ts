// ===========================================
// User Database Operations
// ===========================================

import { supabase } from './client';
import { fuzzyLocation } from '@/lib/utils/location';
import type {
  User,
  UserPublic,
  CreateUserInput,
  UpdateUserInput,
} from '@/types';

// -------------------------------------------
// Get All Visible Users (for globe)
// -------------------------------------------

export async function getAllVisibleUsers(): Promise<UserPublic[]> {
  const { data, error } = await supabase.rpc('get_all_visible_users');

  if (error) {
    console.error('Error fetching visible users:', error);
    throw error;
  }

  return data || [];
}

// -------------------------------------------
// Get User by ID
// -------------------------------------------

export async function getUserById(userId: string): Promise<UserPublic | null> {
  const { data, error } = await supabase.rpc('get_user_with_artifact', {
    user_id: userId,
  });

  if (error) {
    console.error('Error fetching user:', error);
    throw error;
  }

  return data as UserPublic | null;
}

// -------------------------------------------
// Get Current User's Profile
// -------------------------------------------

export async function getCurrentUserProfile(): Promise<User | null> {
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return null;
  }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('auth_id', authUser.id)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching current user profile:', error);
    throw error;
  }

  return data as User | null;
}

// -------------------------------------------
// Create User Profile (after onboarding)
// -------------------------------------------

export async function createUserProfile(
  input: CreateUserInput
): Promise<User> {
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    throw new Error('Not authenticated');
  }

  // Get auth provider from user metadata
  const authProvider = authUser.app_metadata.provider || 'github';

  // Fuzzy the location for privacy
  const fuzzyCoords = fuzzyLocation(
    input.location_city,
    input.location_country
  );

  const { data, error } = await supabase
    .from('users')
    .insert({
      auth_id: authUser.id,
      auth_provider: authProvider,
      email: authUser.email,
      call_sign: input.call_sign,
      class: input.class,
      tech_stack: input.tech_stack,
      signal_status: input.signal_status,
      location_city: input.location_city,
      location_country: input.location_country,
      location_timezone: input.location_timezone,
      location_lat: fuzzyCoords.lat,
      location_lng: fuzzyCoords.lng,
      searchable_context: input.searchable_context,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }

  return data as User;
}

// -------------------------------------------
// Update User Profile
// -------------------------------------------

export async function updateUserProfile(
  userId: string,
  input: UpdateUserInput
): Promise<User> {
  // If location is being updated, regenerate fuzzy coordinates
  let locationUpdate = {};
  if (input.location_city && input.location_country) {
    const fuzzyCoords = fuzzyLocation(
      input.location_city,
      input.location_country
    );
    locationUpdate = {
      location_lat: fuzzyCoords.lat,
      location_lng: fuzzyCoords.lng,
    };
  }

  const { data, error } = await supabase
    .from('users')
    .update({
      ...input,
      ...locationUpdate,
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }

  return data as User;
}

// -------------------------------------------
// Update Last Active Timestamp
// -------------------------------------------

export async function updateLastActive(userId: string): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({ last_active_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    console.error('Error updating last active:', error);
    // Don't throw - this is non-critical
  }
}

// -------------------------------------------
// Toggle User Visibility
// -------------------------------------------

export async function toggleVisibility(
  userId: string,
  isVisible: boolean
): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({ is_visible: isVisible })
    .eq('id', userId);

  if (error) {
    console.error('Error toggling visibility:', error);
    throw error;
  }
}
