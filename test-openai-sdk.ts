import { openai } from '@ai-sdk/openai';
import { generateText } from 'ai';

const OPENAI_MODEL = 'GS-Qwen3.5-35B-A3B';

const model = openai.chat(OPENAI_MODEL, {  // 使用chat()明确指定chat completions模式
  baseURL: 'https://ai.dev.gientechai.com/v1',
});

async function test() {
  console.log('Testing OpenAI SDK with custom endpoint...');
  console.log('Model config:', { model: 'GS-Qwen3.5-35B-A3B', baseURL: 'https://ai.dev.gientechai.com' });

  try {
    const result = await generateText({
      model,
      prompt: 'Hello, how are you?',
    });

    console.log('Success!');
    console.log('Response:', result.text);
  } catch (error) {
    console.error('Error:', error);
  }
}

test();