import { PensionApplicationSystemPrompt } from '@/generated/flow-configs/pension-application-prompt';

// Force load environment variables
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'py-123';
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://ai.dev.gientechai.com';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'GS-Qwen3.5-35B-A3B';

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

    // Convert UIMessage parts to simple text messages
    const textMessages = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.parts
        .filter((part: any) => part.type === 'text')
        .map((part: any) => part.text)
        .join('')
    }));

    // Add system message
    const apiMessages = [
      { role: 'system', content: PensionApplicationSystemPrompt },
      ...textMessages
    ];

    // Call OpenAI-compatible API directly using fetch
    const apiUrl = `${OPENAI_BASE_URL}/v1/chat/completions`;
    console.log('Calling API:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: apiMessages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: `API call failed: ${response.status}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Transform OpenAI SSE stream to simple text stream
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') continue;

                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices?.[0]?.delta?.content;
                  if (content) {
                    controller.enqueue(new TextEncoder().encode(content));
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    // Return simple text stream response
    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process chat request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}