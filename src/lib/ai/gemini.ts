// ===========================================
// Gemini AI Client Configuration
// ===========================================

import { GoogleGenerativeAI } from '@google/generative-ai';

// Note: For frontend, we'll call Edge Functions
// This file is mainly used for type definitions and shared prompts

// -------------------------------------------
// System Prompts
// -------------------------------------------

export const SEARCH_SYSTEM_PROMPT = `You are a search query parser for Constella, a community platform for women developers.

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
3. semantic_query: A clean, expanded version of the search intent for embedding search. Include relevant keywords and related terms.

Respond with valid JSON only. No markdown, no explanation.

Example input: "I want to find a senior backend engineer who can mentor me on system design"
Example output:
{
  "intent": "find_mentor",
  "filters": {
    "class": ["Backend Architect"],
    "signal_status": ["UPLINK"]
  },
  "semantic_query": "experienced backend engineer system design architecture mentorship distributed systems scalability"
}

Example input: "looking for other AI researchers in Europe to collaborate with"
Example output:
{
  "intent": "find_collaborator",
  "filters": {
    "class": ["AI Researcher", "Data Scientist"],
    "signal_status": ["OPEN_PROTOCOL"]
  },
  "location": "Europe",
  "semantic_query": "AI researcher machine learning collaboration research partner deep learning neural networks"
}`;

export const BIO_GENERATION_PROMPT = `You are helping a developer create a searchable bio for Constella, a community for women in tech.

Given the user's profile information, generate a natural language description that captures:
1. Their technical expertise and experience level
2. What they're currently working on or interested in
3. What kind of connections they're open to

Keep it under 200 words. Focus on technical skills and professional interests.
Write in third person. Be specific about technologies and domains.`;

// -------------------------------------------
// Types
// -------------------------------------------

export interface ParsedSearchQuery {
  intent: string;
  filters: {
    class?: string[];
    signal_status?: string[];
    location?: string;
  };
  semantic_query: string;
}

// -------------------------------------------
// Client-side Gemini (for non-sensitive operations)
// -------------------------------------------

let genAI: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI {
  if (!genAI) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('VITE_GEMINI_API_KEY is not set');
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

// -------------------------------------------
// Parse Search Query (client-side for demo)
// In production, this should be in an Edge Function
// -------------------------------------------

export async function parseSearchQuery(
  query: string
): Promise<ParsedSearchQuery> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: query }] }],
    systemInstruction: SEARCH_SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const responseText = result.response.text();
  return JSON.parse(responseText) as ParsedSearchQuery;
}

// -------------------------------------------
// Generate Searchable Context
// -------------------------------------------

export async function generateSearchableContext(profile: {
  call_sign: string;
  class: string;
  tech_stack: string[];
  signal_status: string;
  location_city: string;
  location_country: string;
}): Promise<string> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const profileText = `
Call Sign: ${profile.call_sign}
Role: ${profile.class}
Tech Stack: ${profile.tech_stack.join(', ')}
Signal: ${profile.signal_status}
Location: ${profile.location_city}, ${profile.location_country}
  `.trim();

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: profileText }] }],
    systemInstruction: BIO_GENERATION_PROMPT,
  });

  return result.response.text();
}
