import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import type { JSONRPCMessage } from '@modelcontextprotocol/sdk/types.js';

// MCP Client instance
let mcpClient: Client | null = null;

// HTTP POST Transport implementation for real MCP calls
class HttpPostTransport implements Transport {
  private url: string;
  private messageQueue: JSONRPCMessage[] = [];
  private started = false;

  constructor(options: { url: string }) {
    this.url = options.url;
  }

  async start(): Promise<void> {
    console.log('MCP HTTP Transport started, connecting to:', this.url);
    this.started = true;

    // Process any queued messages
    for (const message of this.messageQueue) {
      await this.send(message);
    }
    this.messageQueue = [];
  }

  async send(message: JSONRPCMessage, options?: any): Promise<void> {
    if (!this.started) {
      this.messageQueue.push(message);
      return;
    }

    console.log('MCP Transport sending:', JSON.stringify(message, null, 2));

    try {
      const response = await fetch(this.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('MCP Transport received:', JSON.stringify(result, null, 2));

      // Trigger onmessage callback
      if (this.onmessage) {
        this.onmessage(result as JSONRPCMessage);
      }
    } catch (error) {
      console.error('MCP Transport error:', error);
      if (this.onerror) {
        this.onerror(error instanceof Error ? error : new Error(String(error)));
      }
    }
  }

  async close(): Promise<void> {
    console.log('MCP Transport closed');
    this.started = false;
  }

  onclose?: () => void;
  onerror?: (error: Error) => void;
  onmessage?: (message: JSONRPCMessage, extra?: any) => void;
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

  // Use real HTTP Transport to connect to mock MCP server
  const transport = new HttpPostTransport({
    url: 'http://localhost:8080/mcp'  // Mock MCP server endpoint
  });

  await mcpClient.connect(transport);
  console.log('MCP Client connected to mock server');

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