// ===========================================
// Supabase Edge Function: AI Search
// ===========================================

import { GoogleGenerativeAI } from 'npm:@google/generative-ai@0.21.0';
import { createClient } from 'npm:@supabase/supabase-js@2.47.10';

// -------------------------------------------
// CORS Headers
// -------------------------------------------

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

// -------------------------------------------
// System Prompt
// -------------------------------------------

const SEARCH_SYSTEM_PROMPT = `You are a search query parser for Constella, a community platform for women developers.

Your job is to parse natural language search queries and extract structured information.

Available user classes:
- Backend Architect
- Frontend Engineer
- AI Researcher
- Data Scientist
- DevOps Engineer
- Mobile Developer
- Indie Hacker
- Product Designer
- Engineering Manager
- Student

Available signal statuses:
- OPEN_PROTOCOL: User is open to connecting and chatting
- BETA_MODE: User is learning, transitioning, or needs advice
- UPLINK: Senior developer willing to provide mentorship

Extract the following from the user's query:
1. intent: What the user is trying to do (e.g., "find_mentor", "find_peer", "find_collaborator")
2. filters: Exact match criteria that can be directly filtered
   - class: Array of matching user classes (if mentioned)
   - signal_status: Array of matching signals (if user mentions mentoring, set to ["UPLINK"])
   - location: Location string if the user mentions a specific place
3. semantic_query: A clean, expanded version of the search intent for embedding search.

Respond with valid JSON only. No markdown, no explanation.`;

// -------------------------------------------
// Main Handler
// -------------------------------------------

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Get request body
    const { query } = await req.json();

    if (!query || typeof query !== 'string') {
      return new Response(JSON.stringify({ error: 'Query is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Initialize clients
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!geminiApiKey || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing environment variables');
    }

    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Step 1: Parse query with Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const parseResult = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: query }] }],
      systemInstruction: SEARCH_SYSTEM_PROMPT,
      generationConfig: { responseMimeType: 'application/json' },
    });

    const parsedQuery = JSON.parse(parseResult.response.text());

    // Step 2: Generate embedding for semantic search
    const embeddingModel = genAI.getGenerativeModel({
      model: 'text-embedding-004',
    });
    const embeddingResult = await embeddingModel.embedContent(
      parsedQuery.semantic_query
    );
    const embedding = embeddingResult.embedding.values;

    // Step 3: Search database
    const { data: users, error } = await supabase.rpc('search_users', {
      query_embedding: embedding,
      filter_class: parsedQuery.filters.class || null,
      filter_signal: parsedQuery.filters.signal_status || null,
      filter_location: parsedQuery.filters.location || null,
      match_limit: 20,
    });

    if (error) {
      console.error('Database error:', error);
      throw error;
    }

    // Return results
    return new Response(
      JSON.stringify({
        users: users || [],
        parsed_query: parsedQuery,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Search error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
