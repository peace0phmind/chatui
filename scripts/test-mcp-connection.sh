#!/bin/bash

echo "=== MCP Mock Server Connectivity Test ==="
echo ""

# Test 1: Check if port 8080 is listening
echo "1. Checking if port 8080 is listening..."
if lsof -i :8080 > /dev/null 2>&1; then
  echo "✅ Port 8080 is in use"
  lsof -i :8080 | head -5
else
  echo "❌ Port 8080 is NOT listening"
  echo "   Please start your MCP mock server on port 8080"
  exit 1
fi

echo ""

# Test 2: Test HTTP connectivity
echo "2. Testing HTTP POST to localhost:8080/mcp..."
TEST_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8080/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":"test-1","method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0.0"}}}')

HTTP_STATUS=$(echo "$TEST_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$TEST_RESPONSE" | grep -v "HTTP_STATUS:")

echo "HTTP Status: $HTTP_STATUS"
if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ Server responded with 200 OK"
  echo "Response:"
  echo "$RESPONSE_BODY" | head -20
else
  echo "❌ Server responded with status: $HTTP_STATUS"
  echo "Response:"
  echo "$RESPONSE_BODY"
fi

echo ""

# Test 3: Test tools/list
echo "3. Testing MCP tools/list..."
TOOLS_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8080/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":"test-2","method":"tools/list","params":{}}')

HTTP_STATUS=$(echo "$TOOLS_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$TOOLS_RESPONSE" | grep -v "HTTP_STATUS:")

echo "HTTP Status: $HTTP_STATUS"
if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ tools/list successful"
  echo "Response:"
  echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"
else
  echo "❌ tools/list failed"
fi

echo ""

# Test 4: Test edorPolicyDetails tool call
echo "4. Testing edorPolicyDetails tool call..."
EDOR_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8080/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":"test-3","method":"tools/call","params":{"name":"edorPolicyDetails","arguments":{"edorType":"DB","contNo":"test123"}}}')

HTTP_STATUS=$(echo "$EDOR_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$EDOR_RESPONSE" | grep -v "HTTP_STATUS:")

echo "HTTP Status: $HTTP_STATUS"
if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ edorPolicyDetails call successful"
  echo "Response:"
  echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"

  # Check if response contains content field
  if echo "$RESPONSE_BODY" | grep -q "content"; then
    echo "✅ Response has 'content' field (MCP format)"
  else
    echo "⚠️  Response missing 'content' field - may not be MCP format"
  fi
else
  echo "❌ edorPolicyDetails call failed"
fi

echo ""
echo "=== Connectivity Test Complete ==="
echo ""
echo "Next steps:"
echo "If tests failed:"
echo "  1. Ensure MCP mock server is running on localhost:8080"
echo "  2. Check server logs for errors"
echo "  3. Verify CORS headers if needed"
echo ""
echo "If tests passed:"
echo "  1. Frontend should successfully connect"
echo "  2. Check browser console for MCP logs"
echo "  3. Test full flow: visit /flows/dividend-application?contNo=test123"