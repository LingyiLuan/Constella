// ===========================================
// Echo Database Operations
// ===========================================

import { supabase } from './client';
import type { Echo, EchoNotification, SendEchoInput } from '@/types';

// -------------------------------------------
// Send Echo
// -------------------------------------------

export async function sendEcho(
  senderId: string,
  senderCity: string,
  input: SendEchoInput
): Promise<Echo> {
  const { data, error } = await supabase
    .from('echoes')
    .insert({
      sender_id: senderId,
      receiver_id: input.receiver_id,
      sender_city: senderCity,
    })
    .select()
    .single();

  if (error) {
    // Check for daily limit error
    if (error.code === '23505') {
      throw new Error('You can only send one echo per person per day');
    }
    console.error('Error sending echo:', error);
    throw error;
  }

  return data as Echo;
}

// -------------------------------------------
// Get Received Echoes
// -------------------------------------------

export async function getReceivedEchoes(
  userId: string,
  limit = 20
): Promise<EchoNotification[]> {
  const { data, error } = await supabase
    .from('echoes')
    .select('id, sender_city, created_at')
    .eq('receiver_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching received echoes:', error);
    throw error;
  }

  return data as EchoNotification[];
}

// -------------------------------------------
// Get Sent Echoes (for rate limiting check)
// -------------------------------------------

export async function getSentEchoes(
  userId: string,
  limit = 20
): Promise<Echo[]> {
  const { data, error } = await supabase
    .from('echoes')
    .select('*')
    .eq('sender_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching sent echoes:', error);
    throw error;
  }

  return data as Echo[];
}

// -------------------------------------------
// Check if Echo Already Sent Today
// -------------------------------------------

export async function hasEchoedToday(
  senderId: string,
  receiverId: string
): Promise<boolean> {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  const { data, error } = await supabase
    .from('echoes')
    .select('id')
    .eq('sender_id', senderId)
    .eq('receiver_id', receiverId)
    .gte('created_at', `${today}T00:00:00.000Z`)
    .lt('created_at', `${today}T23:59:59.999Z`)
    .limit(1);

  if (error) {
    console.error('Error checking echo status:', error);
    throw error;
  }

  return (data?.length ?? 0) > 0;
}

// -------------------------------------------
// Get Echo Count (for stats)
// -------------------------------------------

export async function getReceivedEchoCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('echoes')
    .select('*', { count: 'exact', head: true })
    .eq('receiver_id', userId);

  if (error) {
    console.error('Error counting echoes:', error);
    throw error;
  }

  return count ?? 0;
}
