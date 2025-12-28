// ===========================================
// Symbiotic Links Hook
// ===========================================

import { useState, useEffect, useCallback } from 'react';
import {
  createLinkRequest,
  updateLinkStatus,
  getPendingLinkRequests,
  getAcceptedConnections,
  getLinkBetweenUsers,
  subscribeToLinkRequests,
  subscribeToLinkUpdates,
  unsubscribe,
} from '@/lib/supabase';
import type { SymbioticLink, SymbioticLinkWithUsers, CreateLinkInput } from '@/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface LinksState {
  pendingRequests: SymbioticLinkWithUsers[];
  connections: SymbioticLinkWithUsers[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  newRequest: SymbioticLinkWithUsers | null;
  acceptedLink: SymbioticLink | null;
}

export function useLinks(userId: string | null) {
  const [state, setState] = useState<LinksState>({
    pendingRequests: [],
    connections: [],
    isLoading: true,
    isSending: false,
    error: null,
    newRequest: null,
    acceptedLink: null,
  });

  // Load pending requests and connections
  const loadLinks = useCallback(async () => {
    if (!userId) return;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const [pending, accepted] = await Promise.all([
        getPendingLinkRequests(userId),
        getAcceptedConnections(userId),
      ]);

      setState((prev) => ({
        ...prev,
        pendingRequests: pending,
        connections: accepted,
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      console.error('Error loading links:', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Failed to load connections',
      }));
    }
  }, [userId]);

  // Load links on mount
  useEffect(() => {
    if (userId) {
      loadLinks();
    }
  }, [userId, loadLinks]);

  // Subscribe to realtime link updates
  useEffect(() => {
    if (!userId) return;

    let requestChannel: RealtimeChannel;
    let updateChannel: RealtimeChannel;

    const setupSubscriptions = () => {
      // New incoming requests
      requestChannel = subscribeToLinkRequests(userId, async (link) => {
        // Reload to get full user data
        await loadLinks();
      });

      // Updates to requests I sent
      updateChannel = subscribeToLinkUpdates(userId, (link, oldStatus) => {
        if (link.status === 'ACCEPTED' && oldStatus === 'PENDING') {
          setState((prev) => ({
            ...prev,
            acceptedLink: link,
          }));

          // Clear after animation
          setTimeout(() => {
            setState((prev) => ({ ...prev, acceptedLink: null }));
          }, 5000);

          // Reload connections
          loadLinks();
        }
      });
    };

    setupSubscriptions();

    return () => {
      if (requestChannel) unsubscribe(requestChannel);
      if (updateChannel) unsubscribe(updateChannel);
    };
  }, [userId, loadLinks]);

  // Send a connection request (Spark)
  const sendRequest = useCallback(
    async (targetId: string, message?: string): Promise<boolean> => {
      if (!userId) {
        setState((prev) => ({
          ...prev,
          error: 'You must be logged in to send requests',
        }));
        return false;
      }

      setState((prev) => ({ ...prev, isSending: true, error: null }));

      try {
        // Check if link already exists
        const existingLink = await getLinkBetweenUsers(userId, targetId);
        if (existingLink) {
          const status = existingLink.status;
          let errorMessage = 'A connection already exists';
          if (status === 'PENDING') {
            errorMessage = 'A request is already pending';
          } else if (status === 'ACCEPTED') {
            errorMessage = 'You are already connected';
          }
          setState((prev) => ({
            ...prev,
            isSending: false,
            error: errorMessage,
          }));
          return false;
        }

        await createLinkRequest(userId, { target_id: targetId, message });
        setState((prev) => ({
          ...prev,
          isSending: false,
          error: null,
        }));
        return true;
      } catch (error) {
        console.error('Error sending request:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to send request';
        setState((prev) => ({
          ...prev,
          isSending: false,
          error: errorMessage,
        }));
        return false;
      }
    },
    [userId]
  );

  // Accept a request
  const acceptRequest = useCallback(
    async (linkId: string): Promise<boolean> => {
      try {
        await updateLinkStatus(linkId, { status: 'ACCEPTED' });
        await loadLinks();
        return true;
      } catch (error) {
        console.error('Error accepting request:', error);
        setState((prev) => ({
          ...prev,
          error: 'Failed to accept request',
        }));
        return false;
      }
    },
    [loadLinks]
  );

  // Decline a request
  const declineRequest = useCallback(
    async (linkId: string): Promise<boolean> => {
      try {
        await updateLinkStatus(linkId, { status: 'DECLINED' });
        await loadLinks();
        return true;
      } catch (error) {
        console.error('Error declining request:', error);
        setState((prev) => ({
          ...prev,
          error: 'Failed to decline request',
        }));
        return false;
      }
    },
    [loadLinks]
  );

  // Check connection status with another user
  const getConnectionStatus = useCallback(
    async (
      targetId: string
    ): Promise<'none' | 'pending_sent' | 'pending_received' | 'connected'> => {
      if (!userId) return 'none';

      try {
        const link = await getLinkBetweenUsers(userId, targetId);
        if (!link) return 'none';

        if (link.status === 'ACCEPTED') return 'connected';
        if (link.status === 'PENDING') {
          return link.requester_id === userId
            ? 'pending_sent'
            : 'pending_received';
        }
        return 'none';
      } catch {
        return 'none';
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
    sendRequest,
    acceptRequest,
    declineRequest,
    getConnectionStatus,
    loadLinks,
    clearError,
  };
}
