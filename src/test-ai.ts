// ===========================================
// AI Integration Test Script
// ===========================================
// Run with: npx vite-node src/test-ai.ts

import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = 'AIzaSyAFsWDkX3PDPHZwiI63l2l5UVi7IS6TjKE';

async function testGemini() {
  console.log('🧪 Testing Gemini AI Integration...\n');

  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

  // -------------------------------------------
  // Test 1: Query Parsing (LLM)
  // -------------------------------------------
  console.log('📝 Test 1: Query Parsing with gemini-1.5-flash');
  console.log('─'.repeat(50));

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const testQuery = 'I want to find a senior backend engineer who can mentor me on system design';
  console.log(`Input: "${testQuery}"\n`);

  const SYSTEM_PROMPT = `You are a search query parser for Constella, a community platform for women developers.

Parse the user's search query and extract:
1. intent: What the user is trying to do
2. filters: Exact match criteria (class, signal_status, location)
3. semantic_query: A clean version for embedding search

Available classes: Backend Architect, Frontend Engineer, AI Researcher, Data Scientist, DevOps Engineer, Mobile Developer, Indie Hacker, Product Designer, Engineering Manager, Student

Available signals: OPEN_PROTOCOL (open to chat), BETA_MODE (learning), UPLINK (willing to mentor)

Respond with valid JSON only.`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: testQuery }] }],
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(result.response.text());
    console.log('Output:', JSON.stringify(parsed, null, 2));
    console.log('\n✅ Query parsing works!\n');
  } catch (error) {
    console.error('❌ Query parsing failed:', error);
  }

  // -------------------------------------------
  // Test 2: Embedding Generation
  // -------------------------------------------
  console.log('📝 Test 2: Embedding with text-embedding-004');
  console.log('─'.repeat(50));

  const embeddingModel = genAI.getGenerativeModel({ model: 'text-embedding-004' });

  const textToEmbed = 'Senior backend engineer with 5 years experience in distributed systems, willing to mentor junior developers';
  console.log(`Input: "${textToEmbed}"\n`);

  try {
    const result = await embeddingModel.embedContent(textToEmbed);
    const embedding = result.embedding.values;

    console.log(`Output: Vector with ${embedding.length} dimensions`);
    console.log(`First 5 values: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
    console.log('\n✅ Embedding generation works!\n');
  } catch (error) {
    console.error('❌ Embedding generation failed:', error);
  }

  // -------------------------------------------
  // Summary
  // -------------------------------------------
  console.log('═'.repeat(50));
  console.log('🎉 All AI tests completed!');
  console.log('═'.repeat(50));
}

testGemini().catch(console.error);
