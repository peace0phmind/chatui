import { PensionApplicationSystemPrompt } from '@/generated/flow-configs/pension-application-prompt';
import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';

// Force load environment variables
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'py-123';
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://ai.dev.gientechai.com/v1';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'GS-Qwen3.5-35B-A3B';

console.log('OpenAI Config:', {
  apiKey: OPENAI_API_KEY ? 'set' : 'missing',
  baseURL: OPENAI_BASE_URL,
  model: OPENAI_MODEL
});

// Create OpenAI model with custom endpoint
// Use openai.chat() to force chat completions API (/v1/chat/completions)
// NOT openai() which uses responses API (/v1/responses)
const model = openai.chat(OPENAI_MODEL, {
  baseURL: OPENAI_BASE_URL,
});

export async function POST(req: Request) {
  try {
    // Parse request body
    const body = await req.json();
    const { messages } = body;

    // Validate OpenAI API key
    if (!OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in .env file.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Debug: Log configuration
    console.log('OpenAI Config:', { model: OPENAI_MODEL, baseURL: OPENAI_BASE_URL });
    console.log('Received messages:', JSON.stringify(messages, null, 2));

    // Convert UIMessage format to simple text format for the model
    // UIMessage has parts array, we need to extract text
    const modelMessages = messages.map((msg: any) => {
      const textContent = msg.parts
        ?.filter((part: any) => part.type === 'text')
        ?.map((part: any) => part.text)
        ?.join('') || '';

      return {
        role: msg.role,
        content: textContent
      };
    });

    console.log('Model messages:', JSON.stringify(modelMessages, null, 2));

    // Use streamText from Vercel AI SDK
    const result = streamText({
      model: model,  // Use the configured model directly
      system: PensionApplicationSystemPrompt,
      messages: modelMessages,
    });

    // Return UIMessage stream format (required by useChat hook)
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process chat request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}