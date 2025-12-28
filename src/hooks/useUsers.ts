// ===========================================
// Users Data Hook
// ===========================================

import { useState, useEffect, useCallback } from 'react';
import {
  getAllVisibleUsers,
  getUserById,
  updateUserProfile,
} from '@/lib/supabase';
import { supabase } from '@/lib/supabase/client';
import { fuzzyLocation } from '@/lib/utils/location';
import { completeOnboarding, regenerateProfileEmbedding } from '@/lib/ai';
import type { UserPublic, User, CreateUserInput, UpdateUserInput } from '@/types';

interface UsersState {
  users: UserPublic[];
  isLoading: boolean;
  error: string | null;
}

export function useUsers() {
  const [state, setState] = useState<UsersState>({
    users: [],
    isLoading: true,
    error: null,
  });

  // Load all visible users
  const loadUsers = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const users = await getAllVisibleUsers();
      setState({
        users,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error loading users:', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Failed to load users',
      }));
    }
  }, []);

  // Load users on mount
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Get single user by ID
  const getUser = useCallback(async (userId: string): Promise<UserPublic | null> => {
    try {
      return await getUserById(userId);
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }, []);

  return {
    ...state,
    loadUsers,
    getUser,
  };
}

// -------------------------------------------
// Profile Management Hook
// -------------------------------------------

interface ProfileState {
  isCreating: boolean;
  isUpdating: boolean;
  error: string | null;
}

export function useProfile() {
  const [state, setState] = useState<ProfileState>({
    isCreating: false,
    isUpdating: false,
    error: null,
  });

  const create = useCallback(async (input: CreateUserInput): Promise<User | null> => {
    setState({ isCreating: true, isUpdating: false, error: null });
    try {
      // Get auth user
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        throw new Error('Not authenticated');
      }

      const authProvider = authUser.app_metadata.provider || 'github';
      const fuzzyCoords = fuzzyLocation(input.location_city, input.location_country);

      // Use the AI pipeline to create profile with embedding
      const profile = await completeOnboarding(
        authUser.id,
        authProvider,
        authUser.email,
        input,
        fuzzyCoords
      );

      setState({ isCreating: false, isUpdating: false, error: null });
      return profile;
    } catch (error) {
      console.error('Error creating profile:', error);
      setState({
        isCreating: false,
        isUpdating: false,
        error: 'Failed to create profile',
      });
      return null;
    }
  }, []);

  const update = useCallback(
    async (userId: string, input: UpdateUserInput): Promise<User | null> => {
      setState({ isCreating: false, isUpdating: true, error: null });
      try {
        const profile = await updateUserProfile(userId, input);

        // Regenerate embedding if profile content changed
        const shouldRegenerate =
          input.call_sign || input.class || input.tech_stack ||
          input.signal_status || input.location_city || input.location_country;

        if (shouldRegenerate) {
          // Run in background - don't block the update
          regenerateProfileEmbedding(userId).catch((err) => {
            console.warn('Background embedding regeneration failed:', err);
          });
        }

        setState({ isCreating: false, isUpdating: false, error: null });
        return profile;
      } catch (error) {
        console.error('Error updating profile:', error);
        setState({
          isCreating: false,
          isUpdating: false,
          error: 'Failed to update profile',
        });
        return null;
      }
    },
    []
  );

  return {
    ...state,
    create,
    update,
  };
}
