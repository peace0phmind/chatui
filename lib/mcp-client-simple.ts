// Simplified MCP client - directly call HTTP endpoint without full MCP protocol
// Bypasses MCP SDK initialize/initialized steps

export async function callMcpInterface(interfaceName: string, params: any): Promise<any> {
  const MCP_ENDPOINT = 'http://localhost:8080/mcp';

  console.log(`=== Calling MCP Interface: ${interfaceName} ===`);
  console.log('Endpoint:', MCP_ENDPOINT);
  console.log('Params:', JSON.stringify(params, null, 2));

  try {
    // Directly call the backend API (not full MCP protocol)
    const response = await fetch(MCP_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        interfaceName,
        params
      }),
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('HTTP error:', response.status, errorText);
      return {
        success: false,
        error: `HTTP ${response.status}: ${errorText}`
      };
    }

    const result = await response.json();
    console.log('Response data:', JSON.stringify(result, null, 2));

    // Assume backend directly returns business data
    return {
      success: true,
      data: result.data || result
    };

  } catch (error) {
    console.error('MCP call failed:', error);
    console.error('Error details:', {
      type: error instanceof TypeError ? 'Network/CORS Error' : error.constructor.name,
      message: error instanceof Error ? error.message : String(error),
      endpoint: MCP_ENDPOINT
    });

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown network error'
    };
  }
}