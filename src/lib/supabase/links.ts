// ===========================================
// Symbiotic Link Database Operations
// ===========================================

import { supabase } from './client';
import type {
  SymbioticLink,
  SymbioticLinkWithUsers,
  CreateLinkInput,
  UpdateLinkInput,
  LinkStatus,
} from '@/types';

// -------------------------------------------
// Create Link Request
// -------------------------------------------

export async function createLinkRequest(
  requesterId: string,
  input: CreateLinkInput
): Promise<SymbioticLink> {
  const { data, error } = await supabase
    .from('symbiotic_links')
    .insert({
      requester_id: requesterId,
      target_id: input.target_id,
      message: input.message,
    })
    .select()
    .single();

  if (error) {
    // Check for duplicate link error
    if (error.code === '23505') {
      throw new Error('A connection already exists between you and this user');
    }
    console.error('Error creating link request:', error);
    throw error;
  }

  return data as SymbioticLink;
}

// -------------------------------------------
// Update Link Status (Accept/Decline)
// -------------------------------------------

export async function updateLinkStatus(
  linkId: string,
  input: UpdateLinkInput
): Promise<SymbioticLink> {
  const { data, error } = await supabase
    .from('symbiotic_links')
    .update({ status: input.status })
    .eq('id', linkId)
    .select()
    .single();

  if (error) {
    console.error('Error updating link status:', error);
    throw error;
  }

  return data as SymbioticLink;
}

// -------------------------------------------
// Get Pending Requests (received)
// -------------------------------------------

export async function getPendingLinkRequests(
  userId: string
): Promise<SymbioticLinkWithUsers[]> {
  const { data, error } = await supabase
    .from('symbiotic_links')
    .select(`
      *,
      requester:requester_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      ),
      target:target_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      )
    `)
    .eq('target_id', userId)
    .eq('status', 'PENDING')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching pending requests:', error);
    throw error;
  }

  return data as SymbioticLinkWithUsers[];
}

// -------------------------------------------
// Get Sent Requests
// -------------------------------------------

export async function getSentLinkRequests(
  userId: string
): Promise<SymbioticLinkWithUsers[]> {
  const { data, error } = await supabase
    .from('symbiotic_links')
    .select(`
      *,
      requester:requester_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      ),
      target:target_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      )
    `)
    .eq('requester_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching sent requests:', error);
    throw error;
  }

  return data as SymbioticLinkWithUsers[];
}

// -------------------------------------------
// Get Accepted Connections
// -------------------------------------------

export async function getAcceptedConnections(
  userId: string
): Promise<SymbioticLinkWithUsers[]> {
  const { data, error } = await supabase
    .from('symbiotic_links')
    .select(`
      *,
      requester:requester_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      ),
      target:target_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      )
    `)
    .or(`requester_id.eq.${userId},target_id.eq.${userId}`)
    .eq('status', 'ACCEPTED')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching connections:', error);
    throw error;
  }

  return data as SymbioticLinkWithUsers[];
}

// -------------------------------------------
// Check Link Status Between Two Users
// -------------------------------------------

export async function getLinkBetweenUsers(
  userId1: string,
  userId2: string
): Promise<SymbioticLink | null> {
  const { data, error } = await supabase
    .from('symbiotic_links')
    .select('*')
    .or(
      `and(requester_id.eq.${userId1},target_id.eq.${userId2}),and(requester_id.eq.${userId2},target_id.eq.${userId1})`
    )
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error checking link:', error);
    throw error;
  }

  return data as SymbioticLink | null;
}

// -------------------------------------------
// Get All Links for User (any status)
// -------------------------------------------

export async function getAllLinksForUser(
  userId: string,
  status?: LinkStatus
): Promise<SymbioticLinkWithUsers[]> {
  let query = supabase
    .from('symbiotic_links')
    .select(`
      *,
      requester:requester_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      ),
      target:target_id (
        id, call_sign, class, tech_stack, signal_status,
        location_city, location_country, location_lat, location_lng
      )
    `)
    .or(`requester_id.eq.${userId},target_id.eq.${userId}`);

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching links:', error);
    throw error;
  }

  return data as SymbioticLinkWithUsers[];
}
