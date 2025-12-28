// ===========================================
// AI-Powered Search Pipeline
// ===========================================

import { supabase } from '@/lib/supabase/client';
import { parseSearchQuery, generateEmbedding } from './openrouter';
import type { UserPublic, SearchResult, UserClass, SignalStatus } from '@/types';

// Supabase client is still used for filterUsers() below

// -------------------------------------------
// Main Search Function
// -------------------------------------------

export async function searchUsers(query: string): Promise<SearchResult> {
  console.log('[Search] Starting search for:', query);

  // Step 1: Parse the natural language query with LLM
  console.log('[Search] Step 1: Parsing query with LLM...');
  const parsedQuery = await parseSearchQuery(query);
  console.log('[Search] Parsed query:', parsedQuery);

  // Step 2: Generate embedding for semantic search
  console.log('[Search] Step 2: Generating embedding...');
  const embedding = await generateEmbedding(parsedQuery.semantic_query);
  console.log('[Search] Embedding generated, length:', embedding.length);

  // Step 3: Search database with filters + vector similarity
  console.log('[Search] Step 3: Calling Supabase RPC...');
  console.log('[Search] Filters:', JSON.stringify(parsedQuery.filters));

  // Convert embedding array to pgvector string format
  const embeddingString = `[${embedding.join(',')}]`;

  // Use native fetch to bypass supabase-js issues
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  // Extract first location if array (SQL function expects TEXT, not TEXT[])
  const locationFilter = Array.isArray(parsedQuery.filters.location)
    ? parsedQuery.filters.location[0] ?? null
    : parsedQuery.filters.location ?? null;

  const requestBody = {
    query_embedding: embeddingString,
    filter_class: parsedQuery.filters.class || null,
    filter_signal: parsedQuery.filters.signal_status || null,
    filter_location: locationFilter,
    match_limit: 20,
  };
  console.log('[Search] Request body (without embedding):', {
    ...requestBody,
    query_embedding: `[${embedding.length} floats]`,
  });

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/search_users`, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[Search] Error searching users:', errorText);
    throw new Error(errorText);
  }

  let data = await response.json();
  console.log('[Search] Found', data?.length || 0, 'users with filters');

  // If no results with filters, retry with semantic search only (no class/signal filters)
  if (data.length === 0 && (requestBody.filter_class || requestBody.filter_signal)) {
    console.log('[Search] Retrying without class/signal filters...');
    const fallbackBody = {
      query_embedding: embeddingString,
      filter_class: null,
      filter_signal: null,
      filter_location: requestBody.filter_location, // Keep location filter
      match_limit: 20,
    };

    const fallbackResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/search_users`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fallbackBody),
    });

    if (fallbackResponse.ok) {
      data = await fallbackResponse.json();
      console.log('[Search] Fallback found', data?.length || 0, 'users');
    }
  }

  // Step 4: Format results
  const users: UserPublic[] = (data || []).map((user) => ({
    id: user.id,
    call_sign: user.call_sign,
    class: user.class,
    tech_stack: user.tech_stack,
    signal_status: user.signal_status,
    location_city: user.location_city,
    location_country: user.location_country,
    location_lat: user.location_lat,
    location_lng: user.location_lng,
    last_active_at: new Date().toISOString(), // Not returned by search function
  }));

  return {
    users,
    parsed_query: parsedQuery,
  };
}

// -------------------------------------------
// Quick Filter Search (no LLM, just vector)
// -------------------------------------------

export async function quickSearch(
  semanticQuery: string,
  limit = 10
): Promise<UserPublic[]> {
  const embedding = await generateEmbedding(semanticQuery);

  // Convert embedding array to pgvector string format
  const embeddingString = `[${embedding.join(',')}]`;

  // Use native fetch to bypass supabase-js issues
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/search_users`, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query_embedding: embeddingString,
      match_limit: limit,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Error in quick search:', errorText);
    throw new Error(errorText);
  }

  const data = await response.json();

  return (data || []).map((user: Record<string, unknown>) => ({
    id: user.id,
    call_sign: user.call_sign,
    class: user.class,
    tech_stack: user.tech_stack,
    signal_status: user.signal_status,
    location_city: user.location_city,
    location_country: user.location_country,
    location_lat: user.location_lat,
    location_lng: user.location_lng,
    last_active_at: new Date().toISOString(),
  }));
}

// -------------------------------------------
// Filter-Only Search (no vector, just SQL)
// -------------------------------------------

export async function filterUsers(filters: {
  class?: UserClass[];
  signal_status?: SignalStatus[];
  location_country?: string;
  location_city?: string;
  tech_stack?: string[];
}): Promise<UserPublic[]> {
  let query = supabase
    .from('users')
    .select(`
      id, call_sign, class, tech_stack, signal_status,
      location_city, location_country, location_lat, location_lng,
      last_active_at
    `)
    .eq('is_visible', true);

  if (filters.class && filters.class.length > 0) {
    query = query.in('class', filters.class);
  }

  if (filters.signal_status && filters.signal_status.length > 0) {
    query = query.in('signal_status', filters.signal_status);
  }

  if (filters.location_country) {
    query = query.ilike('location_country', `%${filters.location_country}%`);
  }

  if (filters.location_city) {
    query = query.ilike('location_city', `%${filters.location_city}%`);
  }

  if (filters.tech_stack && filters.tech_stack.length > 0) {
    query = query.overlaps('tech_stack', filters.tech_stack);
  }

  const { data, error } = await query.order('last_active_at', {
    ascending: false,
  });

  if (error) {
    console.error('Error filtering users:', error);
    throw error;
  }

  return data as UserPublic[];
}
