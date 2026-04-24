import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

const provider = createOpenAI({
  baseURL: 'https://ai.dev.gientechai.com/v1',
  apiKey: 'py-123',
});

const model = provider('GS-Qwen3.5-35B-A3B');

async function test() {
  console.log('Testing createOpenAI with explicit baseURL...');
  console.log('Provider config:', { baseURL: 'https://ai.dev.gientechai.com/v1' });

  try {
    const result = await generateText({
      model,
      prompt: 'Hello, how are you?',
    });

    console.log('Success!');
    console.log('Response:', result.text);
  } catch (error) {
    console.error('Error:', error.message);
    if (error.url) {
      console.error('Request URL:', error.url);
    }
  }
}

test();