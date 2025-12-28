// ===========================================
// Supabase Realtime Subscriptions
// ===========================================

import { supabase } from './client';
import type { EchoNotification, SymbioticLink } from '@/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

// -------------------------------------------
// Echo Subscription
// -------------------------------------------

export function subscribeToEchoes(
  userId: string,
  onEcho: (echo: EchoNotification) => void
): RealtimeChannel {
  return supabase
    .channel(`echoes:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'echoes',
        filter: `receiver_id=eq.${userId}`,
      },
      (payload) => {
        const echo = payload.new as {
          id: string;
          sender_city: string;
          created_at: string;
        };
        onEcho({
          id: echo.id,
          sender_city: echo.sender_city,
          created_at: echo.created_at,
        });
      }
    )
    .subscribe();
}

// -------------------------------------------
// Link Request Subscription
// -------------------------------------------

export function subscribeToLinkRequests(
  userId: string,
  onLinkRequest: (link: SymbioticLink) => void
): RealtimeChannel {
  return supabase
    .channel(`links:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'symbiotic_links',
        filter: `target_id=eq.${userId}`,
      },
      (payload) => {
        onLinkRequest(payload.new as SymbioticLink);
      }
    )
    .subscribe();
}

// -------------------------------------------
// Link Status Update Subscription
// -------------------------------------------

export function subscribeToLinkUpdates(
  userId: string,
  onLinkUpdate: (link: SymbioticLink, oldStatus: string) => void
): RealtimeChannel {
  return supabase
    .channel(`link-updates:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'symbiotic_links',
        filter: `requester_id=eq.${userId}`,
      },
      (payload) => {
        const oldLink = payload.old as { status: string };
        onLinkUpdate(payload.new as SymbioticLink, oldLink.status);
      }
    )
    .subscribe();
}

// -------------------------------------------
// Presence (Online Users)
// -------------------------------------------

interface PresenceState {
  user_id: string;
  online_at: string;
}

export function subscribeToPresence(
  userId: string,
  onSync: (onlineUserIds: string[]) => void
): RealtimeChannel {
  const channel = supabase.channel('online-users', {
    config: {
      presence: {
        key: userId,
      },
    },
  });

  channel
    .on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState<PresenceState>();
      const onlineUserIds = Object.keys(state);
      onSync(onlineUserIds);
    })
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({
          user_id: userId,
          online_at: new Date().toISOString(),
        });
      }
    });

  return channel;
}

// -------------------------------------------
// Unsubscribe Helper
// -------------------------------------------

export function unsubscribe(channel: RealtimeChannel): void {
  supabase.removeChannel(channel);
}

// -------------------------------------------
// Unsubscribe All
// -------------------------------------------

export function unsubscribeAll(): void {
  supabase.removeAllChannels();
}
