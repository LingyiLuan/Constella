// ===========================================
// Test OpenRouter AI Integration
// ===========================================
// Run with: npx tsx scripts/test-openrouter.ts

const OPENROUTER_API_KEY = process.env.VITE_OPENROUTER_API_KEY || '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';
const LLM_MODEL = 'deepseek/deepseek-chat';
const EMBEDDING_MODEL = 'openai/text-embedding-3-small';

async function testLLM() {
  console.log('\n🧠 Testing LLM (Query Parsing)...\n');

  const testQuery = 'I want to find a senior backend engineer who can mentor me on system design';

  const systemPrompt = `You are a search query parser. Extract structured information from the query.
Respond with valid JSON only:
{
  "intent": "string",
  "filters": { "class": ["string"], "signal_status": ["string"] },
  "semantic_query": "string"
}`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'Constella',
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: testQuery },
      ],
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LLM API error: ${error}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  const parsed = JSON.parse(content);

  console.log('Input query:', testQuery);
  console.log('Parsed result:', JSON.stringify(parsed, null, 2));
  console.log('✅ LLM test passed!\n');

  return parsed.semantic_query;
}

async function testEmbedding(text: string) {
  console.log('🔢 Testing Embedding Generation...\n');

  const response = await fetch('https://openrouter.ai/api/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'Constella',
    },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: text,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Embedding API error: ${error}`);
  }

  const data = await response.json();
  const embedding = data.data[0].embedding;

  console.log('Input text:', text);
  console.log('Embedding dimensions:', embedding.length);
  console.log('First 5 values:', embedding.slice(0, 5));
  console.log('✅ Embedding test passed!\n');

  return embedding;
}

async function main() {
  console.log('===========================================');
  console.log('  OpenRouter AI Integration Test');
  console.log('===========================================');

  try {
    // Test 1: LLM for query parsing
    const semanticQuery = await testLLM();

    // Test 2: Embedding generation
    await testEmbedding(semanticQuery);

    console.log('===========================================');
    console.log('  ✅ All tests passed!');
    console.log('===========================================');
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

main();
