// ===========================================
// Artifact Database Operations
// ===========================================

import { supabase } from './client';
import type { Artifact, CreateArtifactInput, UpdateArtifactInput } from '@/types';

// -------------------------------------------
// Get Artifact by User ID
// -------------------------------------------

export async function getArtifactByUserId(
  userId: string
): Promise<Artifact | null> {
  const { data, error } = await supabase
    .from('artifacts')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching artifact:', error);
    throw error;
  }

  return data as Artifact | null;
}

// -------------------------------------------
// Get Current User's Artifact
// -------------------------------------------

export async function getCurrentUserArtifact(): Promise<Artifact | null> {
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return null;
  }

  // First get the user's internal ID
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('id')
    .eq('auth_id', authUser.id)
    .single();

  if (userError || !userData) {
    return null;
  }

  return getArtifactByUserId(userData.id);
}

// -------------------------------------------
// Create Artifact
// -------------------------------------------

export async function createArtifact(
  userId: string,
  input: CreateArtifactInput
): Promise<Artifact> {
  const { data, error } = await supabase
    .from('artifacts')
    .insert({
      user_id: userId,
      project_name: input.project_name,
      status: input.status,
      one_liner: input.one_liner,
      tech_tags: input.tech_tags,
      source_url: input.source_url,
      live_url: input.live_url,
      snapshot_url: input.snapshot_url,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating artifact:', error);
    throw error;
  }

  return data as Artifact;
}

// -------------------------------------------
// Update Artifact
// -------------------------------------------

export async function updateArtifact(
  artifactId: string,
  input: UpdateArtifactInput
): Promise<Artifact> {
  const { data, error } = await supabase
    .from('artifacts')
    .update(input)
    .eq('id', artifactId)
    .select()
    .single();

  if (error) {
    console.error('Error updating artifact:', error);
    throw error;
  }

  return data as Artifact;
}

// -------------------------------------------
// Delete Artifact
// -------------------------------------------

export async function deleteArtifact(artifactId: string): Promise<void> {
  const { error } = await supabase
    .from('artifacts')
    .delete()
    .eq('id', artifactId);

  if (error) {
    console.error('Error deleting artifact:', error);
    throw error;
  }
}

// -------------------------------------------
// Upsert Artifact (Create or Update)
// -------------------------------------------

export async function upsertArtifact(
  userId: string,
  input: CreateArtifactInput
): Promise<Artifact> {
  // Check if artifact exists
  const existing = await getArtifactByUserId(userId);

  if (existing) {
    return updateArtifact(existing.id, input);
  } else {
    return createArtifact(userId, input);
  }
}
