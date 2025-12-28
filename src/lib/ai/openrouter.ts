// ===========================================
// OpenRouter AI Client
// ===========================================

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const LLM_MODEL = 'deepseek/deepseek-chat'; // DeepSeek V3 - fast, cheap, great for JSON
const EMBEDDING_MODEL = 'openai/text-embedding-3-small'; // 1536 dims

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

IMPORTANT: Location data is stored in Chinese. When extracting locations, always translate to Chinese:
- China / 中国 → use "中国"
- Beijing → use "北京"
- Shanghai → use "上海"
- Shenzhen → use "深圳"
- Hangzhou → use "杭州"
- Guangzhou → use "广州"
- Chengdu → use "成都"
- For other countries/cities, keep the original name (e.g., "Tokyo", "San Francisco", "USA")

Extract the following from the user's query:
1. intent: What the user is trying to do (e.g., "find_mentor", "find_peer", "find_collaborator")
2. filters: Exact match criteria that can be directly filtered
   - class: Array of matching user classes (if mentioned)
   - signal_status: Array of matching signals (if user mentions mentoring, set to ["UPLINK"])
   - location: Location string in the correct language (Chinese for China locations)
3. semantic_query: A clean, expanded version of the search intent for embedding search. Include relevant keywords and related terms in both English and Chinese if applicable.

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
// OpenRouter API Call
// -------------------------------------------

async function callOpenRouter(
  messages: { role: string; content: string }[],
  options?: { jsonMode?: boolean }
): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_OPENROUTER_API_KEY is not set');
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': import.meta.env.VITE_APP_URL || 'http://localhost:5173',
      'X-Title': 'Constella',
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages,
      ...(options?.jsonMode && {
        response_format: { type: 'json_object' },
      }),
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter API error: ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// -------------------------------------------
// Parse Search Query
// -------------------------------------------

export async function parseSearchQuery(
  query: string
): Promise<ParsedSearchQuery> {
  const response = await callOpenRouter(
    [
      { role: 'system', content: SEARCH_SYSTEM_PROMPT },
      { role: 'user', content: query },
    ],
    { jsonMode: true }
  );

  return JSON.parse(response) as ParsedSearchQuery;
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
  const profileText = `
Call Sign: ${profile.call_sign}
Role: ${profile.class}
Tech Stack: ${profile.tech_stack.join(', ')}
Signal: ${profile.signal_status}
Location: ${profile.location_city}, ${profile.location_country}
  `.trim();

  return callOpenRouter([
    { role: 'system', content: BIO_GENERATION_PROMPT },
    { role: 'user', content: profileText },
  ]);
}

// -------------------------------------------
// Generate Embedding (using OpenRouter)
// -------------------------------------------

export async function generateEmbedding(text: string): Promise<number[]> {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_OPENROUTER_API_KEY is not set');
  }

  // Use OpenAI embedding model through OpenRouter
  const response = await fetch('https://openrouter.ai/api/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': import.meta.env.VITE_APP_URL || 'http://localhost:5173',
      'X-Title': 'Constella',
    },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: text,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter Embedding API error: ${error}`);
  }

  const data = await response.json();
  return data.data[0].embedding;
}
