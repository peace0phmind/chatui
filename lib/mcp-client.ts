import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { HttpServletStreamableTransport } from '@modelcontextprotocol/sdk/client/http.js';

// MCP Client instance
let mcpClient: Client | null = null;

// Initialize MCP Client
export async function initMcpClient(): Promise<Client> {
  if (mcpClient) {
    return mcpClient;
  }

  mcpClient = new Client(
    { name: 'chatui-dividend-client', version: '1.0.0' },
    { capabilities: { tools: {} } }
  );

  const transport = new HttpServletStreamableTransport({
    url: 'http://localhost:8080/mcp'
  });

  await mcpClient.connect(transport);
  console.log('MCP Client connected to ApiGateway');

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