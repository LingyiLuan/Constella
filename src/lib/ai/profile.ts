// ===========================================
// AI Profile Pipeline
// ===========================================
// Handles the full flow of generating searchable context
// and embeddings for user profiles.

import { supabase } from '@/lib/supabase/client';
import { generateSearchableContext, generateEmbedding } from './openrouter';
import type { User, CreateUserInput } from '@/types';

// -------------------------------------------
// Generate and Store Profile Embedding
// -------------------------------------------

interface ProfileData {
  call_sign: string;
  class: string;
  tech_stack: string[];
  signal_status: string;
  location_city: string;
  location_country: string;
}

/**
 * Generates a searchable context (bio) using LLM and converts it to an embedding.
 * This is called after a user completes onboarding.
 */
export async function generateProfileEmbedding(
  userId: string,
  profile: ProfileData
): Promise<{ searchable_context: string; embedding: number[] }> {
  // Step 1: Generate natural language bio using DeepSeek
  console.log('[AI] Generating searchable context for', profile.call_sign);
  const searchableContext = await generateSearchableContext({
    call_sign: profile.call_sign,
    class: profile.class,
    tech_stack: profile.tech_stack,
    signal_status: profile.signal_status,
    location_city: profile.location_city,
    location_country: profile.location_country,
  });

  // Step 2: Generate embedding from the bio
  console.log('[AI] Generating embedding vector');
  const embedding = await generateEmbedding(searchableContext);

  // Step 3: Update the user record with both
  console.log('[AI] Storing in database');
  const { error } = await supabase
    .from('users')
    .update({
      searchable_context: searchableContext,
      bio_embedding: embedding,
    })
    .eq('id', userId);

  if (error) {
    console.error('[AI] Error updating user with embedding:', error);
    throw error;
  }

  return { searchable_context: searchableContext, embedding };
}

/**
 * Regenerates the embedding for an existing user (e.g., after profile update)
 */
export async function regenerateProfileEmbedding(userId: string): Promise<void> {
  // Fetch current profile
  const { data: user, error } = await supabase
    .from('users')
    .select('id, call_sign, class, tech_stack, signal_status, location_city, location_country')
    .eq('id', userId)
    .single();

  if (error || !user) {
    throw new Error('User not found');
  }

  await generateProfileEmbedding(userId, {
    call_sign: user.call_sign,
    class: user.class,
    tech_stack: user.tech_stack,
    signal_status: user.signal_status,
    location_city: user.location_city,
    location_country: user.location_country,
  });
}

/**
 * Full onboarding pipeline: Create profile + Generate AI context + Embedding
 */
export async function completeOnboarding(
  authUserId: string,
  authProvider: string,
  email: string | undefined,
  input: CreateUserInput,
  fuzzyCoords: { lat: number; lng: number }
): Promise<User> {
  // Step 1: Create the basic profile
  const { data: user, error: createError } = await supabase
    .from('users')
    .insert({
      auth_id: authUserId,
      auth_provider: authProvider,
      email: email,
      call_sign: input.call_sign,
      class: input.class,
      tech_stack: input.tech_stack,
      signal_status: input.signal_status,
      location_city: input.location_city,
      location_country: input.location_country,
      location_timezone: input.location_timezone,
      location_lat: fuzzyCoords.lat,
      location_lng: fuzzyCoords.lng,
    })
    .select()
    .single();

  if (createError) {
    console.error('Error creating user profile:', createError);
    throw createError;
  }

  // Step 2: Generate AI context and embedding (async, don't block)
  // We do this in the background so the user doesn't have to wait
  generateProfileEmbedding(user.id, {
    call_sign: input.call_sign,
    class: input.class,
    tech_stack: input.tech_stack,
    signal_status: input.signal_status,
    location_city: input.location_city,
    location_country: input.location_country,
  }).catch((err) => {
    console.error('[AI] Background embedding generation failed:', err);
    // Non-critical - user can still use the app, just won't appear in semantic search
  });

  return user as User;
}
