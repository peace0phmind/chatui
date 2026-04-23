import { PensionApplicationSystemPrompt } from '@/generated/flow-configs/pension-application-prompt';
import { DividendApplicationSystemPrompt } from '@/generated/flow-configs/dividend-application-prompt';
import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

// Force load environment variables
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'py-123';
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://ai.dev.gientechai.com/v1';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'GS-Qwen3.5-35B-A3B';

// Create OpenAI provider with custom endpoint
const openai = createOpenAI({
  apiKey: OPENAI_API_KEY,
  baseURL: OPENAI_BASE_URL,
});

// Use chat completions API
const model = openai.chat(OPENAI_MODEL);

// Flow System Prompts mapping
const FlowSystemPrompts = {
  'pension-application': PensionApplicationSystemPrompt,
  'dividend-application': DividendApplicationSystemPrompt,
};

export async function POST(req: Request) {
  try {
    // Parse request body
    const body = await req.json();
    const { messages, flowId, systemPrompt } = body;

    console.log('=== API Chat Request ===');
    console.log('Flow ID:', flowId);
    console.log('Messages count:', messages?.length);
    console.log('Last message role:', messages?.[messages.length - 1]?.role);

    // Validate OpenAI API key
    if (!OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in .env file.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Select System Prompt based on flowId
    const selectedSystemPrompt = systemPrompt || FlowSystemPrompts[flowId as keyof typeof FlowSystemPrompts] || PensionApplicationSystemPrompt;

    // Convert UIMessage format to simple text format for the model
    // UIMessage has parts array, we need to extract text
    const modelMessages = messages.map((msg: any) => {
      const textContent = msg.parts
        ?.filter((part: any) => part.type === 'text')
        ?.map((part: any) => part.text)
        ?.join('') || '';

      console.log(`Message ${msg.role}: "${textContent.substring(0, 50)}..."`);

      return {
        role: msg.role,
        content: textContent
      };
    });

    console.log('System Prompt length:', selectedSystemPrompt.length);
    console.log('Calling streamText...');

    // Use streamText from Vercel AI SDK
    const result = streamText({
      model: model,  // Use the configured model directly
      system: selectedSystemPrompt,
      messages: modelMessages,
    });

    console.log('StreamText started successfully');

    // Log full response for debugging (read stream once and log)
    const textPromise = result.text.then(text => {
      console.log('=== Full LLM Response ===');
      console.log(text);
      console.log('========================');
    }).catch(err => {
      console.error('Error logging full response:', err);
    });

    // Return UIMessage stream format (required by useChat hook)
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('=== Chat API Error ===');
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process chat request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}