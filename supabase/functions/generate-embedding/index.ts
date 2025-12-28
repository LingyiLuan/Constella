// ===========================================
// Supabase Edge Function: Generate Embedding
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
// Bio Generation Prompt
// -------------------------------------------

const BIO_GENERATION_PROMPT = `You are helping a developer create a searchable bio for Constella, a community for women in tech.

Given the user's profile information, generate a natural language description that captures:
1. Their technical expertise and experience level
2. What they're currently working on or interested in
3. What kind of connections they're open to

Keep it under 200 words. Focus on technical skills and professional interests.
Write in third person. Be specific about technologies and domains.`;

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
    const { user_id, profile } = await req.json();

    if (!user_id) {
      return new Response(JSON.stringify({ error: 'user_id is required' }), {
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

    // Get user profile if not provided
    let userProfile = profile;
    if (!userProfile) {
      const { data, error } = await supabase
        .from('users')
        .select('call_sign, class, tech_stack, signal_status, location_city, location_country, searchable_context')
        .eq('id', user_id)
        .single();

      if (error) {
        throw error;
      }
      userProfile = data;
    }

    // Generate searchable context if not exists
    let searchableContext = userProfile.searchable_context;

    if (!searchableContext) {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const profileText = `
Call Sign: ${userProfile.call_sign}
Role: ${userProfile.class}
Tech Stack: ${userProfile.tech_stack?.join(', ') || 'Not specified'}
Signal: ${userProfile.signal_status}
Location: ${userProfile.location_city}, ${userProfile.location_country}
      `.trim();

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: profileText }] }],
        systemInstruction: BIO_GENERATION_PROMPT,
      });

      searchableContext = result.response.text();
    }

    // Generate embedding
    const embeddingModel = genAI.getGenerativeModel({
      model: 'text-embedding-004',
    });
    const embeddingResult = await embeddingModel.embedContent(searchableContext);
    const embedding = embeddingResult.embedding.values;

    // Update user with embedding and searchable context
    const { error: updateError } = await supabase
      .from('users')
      .update({
        searchable_context: searchableContext,
        bio_embedding: embedding,
      })
      .eq('id', user_id);

    if (updateError) {
      console.error('Update error:', updateError);
      throw updateError;
    }

    return new Response(
      JSON.stringify({
        success: true,
        searchable_context: searchableContext,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Embedding error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
