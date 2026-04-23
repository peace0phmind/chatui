import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';

// MCP Client instance
let mcpClient: Client | null = null;

// Simple HTTP Transport implementation (stub for testing)
// TODO: Implement proper SSE or HTTP transport
class SimpleHttpTransport implements Transport {
  private url: string;

  constructor(options: { url: string }) {
    this.url = options.url;
  }

  async start(): Promise<void> {
    console.log('MCP Transport started (stub implementation)');
  }

  async send(message: any, options?: any): Promise<void> {
    console.log('MCP Transport send (stub):', message);
  }

  async close(): Promise<void> {
    console.log('MCP Transport closed (stub)');
  }

  onclose?: () => void;
  onerror?: (error: Error) => void;
  onmessage?: (message: any, extra?: any) => void;
  sessionId?: string;
}

// Initialize MCP Client
export async function initMcpClient(): Promise<Client> {
  if (mcpClient) {
    return mcpClient;
  }

  mcpClient = new Client(
    { name: 'chatui-dividend-client', version: '1.0.0' },
    { capabilities: { tools: {} } }
  );

  const transport = new SimpleHttpTransport({
    url: 'http://localhost:8080/mcp'
  });

  await mcpClient.connect(transport);
  console.log('MCP Client initialized (stub transport)');

  return mcpClient;
}

// Call MCP Tool interface
export async function callMcpInterface(interfaceName: string, params: any): Promise<any> {
  const client = await initMcpClient();

  try {
    const result = await client.callTool({
      name: interfaceName,
      arguments: params
    });

    console.log(`MCP Tool ${interfaceName} called successfully`);
    console.log('Result:', result);

    return {
      success: true,
      data: result.content
    };
  } catch (error) {
    console.error(`MCP Tool ${interfaceName} call failed:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}