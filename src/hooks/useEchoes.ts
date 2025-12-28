// ===========================================
// Echoes Hook
// ===========================================

import { useState, useEffect, useCallback } from 'react';
import {
  sendEcho as sendEchoApi,
  getReceivedEchoes,
  hasEchoedToday,
  subscribeToEchoes,
  unsubscribe,
} from '@/lib/supabase';
import type { EchoNotification } from '@/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface EchoesState {
  receivedEchoes: EchoNotification[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  newEcho: EchoNotification | null; // For animation trigger
}

export function useEchoes(userId: string | null, userCity: string | null) {
  const [state, setState] = useState<EchoesState>({
    receivedEchoes: [],
    isLoading: true,
    isSending: false,
    error: null,
    newEcho: null,
  });

  // Load received echoes
  const loadEchoes = useCallback(async () => {
    if (!userId) return;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const echoes = await getReceivedEchoes(userId);
      setState((prev) => ({
        ...prev,
        receivedEchoes: echoes,
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      console.error('Error loading echoes:', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Failed to load echoes',
      }));
    }
  }, [userId]);

  // Load echoes on mount
  useEffect(() => {
    if (userId) {
      loadEchoes();
    }
  }, [userId, loadEchoes]);

  // Subscribe to realtime echoes
  useEffect(() => {
    if (!userId) return;

    let channel: RealtimeChannel;

    const setupSubscription = () => {
      channel = subscribeToEchoes(userId, (echo) => {
        // Add new echo to list
        setState((prev) => ({
          ...prev,
          receivedEchoes: [echo, ...prev.receivedEchoes],
          newEcho: echo,
        }));

        // Clear newEcho after animation (3 seconds)
        setTimeout(() => {
          setState((prev) => ({ ...prev, newEcho: null }));
        }, 3000);
      });
    };

    setupSubscription();

    return () => {
      if (channel) {
        unsubscribe(channel);
      }
    };
  }, [userId]);

  // Send an echo
  const sendEcho = useCallback(
    async (receiverId: string): Promise<boolean> => {
      if (!userId || !userCity) {
        setState((prev) => ({
          ...prev,
          error: 'You must be logged in to send echoes',
        }));
        return false;
      }

      setState((prev) => ({ ...prev, isSending: true, error: null }));

      try {
        // Check if already echoed today
        const alreadyEchoed = await hasEchoedToday(userId, receiverId);
        if (alreadyEchoed) {
          setState((prev) => ({
            ...prev,
            isSending: false,
            error: 'You can only send one echo per person per day',
          }));
          return false;
        }

        await sendEchoApi(userId, userCity, { receiver_id: receiverId });
        setState((prev) => ({
          ...prev,
          isSending: false,
          error: null,
        }));
        return true;
      } catch (error) {
        console.error('Error sending echo:', error);
        const message =
          error instanceof Error ? error.message : 'Failed to send echo';
        setState((prev) => ({
          ...prev,
          isSending: false,
          error: message,
        }));
        return false;
      }
    },
    [userId, userCity]
  );

  // Check if can send echo to a user
  const canSendEcho = useCallback(
    async (receiverId: string): Promise<boolean> => {
      if (!userId || userId === receiverId) return false;

      try {
        const alreadyEchoed = await hasEchoedToday(userId, receiverId);
        return !alreadyEchoed;
      } catch {
        return false;
      }
    },
    [userId]
  );

  // Clear error
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    sendEcho,
    canSendEcho,
    loadEchoes,
    clearError,
  };
}
