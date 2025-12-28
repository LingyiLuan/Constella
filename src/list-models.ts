import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = 'AIzaSyAFsWDkX3PDPHZwiI63l2l5UVi7IS6TjKE';

async function listModels() {
  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

  // Use fetch to list models
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`
  );

  const data = await response.json();

  console.log('Available models:\n');

  if (data.models) {
    data.models.forEach((model: any) => {
      if (model.supportedGenerationMethods?.includes('generateContent')) {
        console.log(`- ${model.name.replace('models/', '')}`);
      }
    });
  } else {
    console.log('Error:', data);
  }
}

listModels();
