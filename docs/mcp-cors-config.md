# MCP Mock Server CORS配置说明

## 问题：浏览器fetch失败

**错误类型：** `TypeError: Failed to fetch`

**可能原因：**
1. CORS跨域限制（浏览器安全策略）
2. 服务未启动或地址错误
3. HTTP响应格式不正确

---

## 解决方案1：CORS配置（推荐）

### Mock MCP Server需要添加CORS headers

**Express.js示例：**

```javascript
const express = require('express');
const app = express();

// CORS配置 - 允许浏览器跨域请求
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');  // 或指定域名
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');

  // 处理OPTIONS预检请求
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
});

// MCP endpoint
app.post('/mcp', (req, res) => {
  // ... MCP logic
});

app.listen(8080, () => {
  console.log('MCP Mock Server running on http://localhost:8080/mcp');
});
```

---

### Fastify示例：

```javascript
const fastify = require('fastify')();

// CORS插件
fastify.register(require('@fastify/cors'), {
  origin: '*',  // 或 ['http://localhost:3000']
  methods: ['POST'],
  allowedHeaders: ['Content-Type']
});

fastify.post('/mcp', async (request, reply) => {
  // ... MCP logic
});

fastify.listen({ port: 8080 });
```

---

### Spring Boot示例：

```java
@Configuration
public class CorsConfig {
    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.addAllowedOrigin("*");
        config.addAllowedMethod("POST");
        config.addAllowedHeader("Content-Type");
        config.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/mcp/**", config);
        return new CorsFilter(source);
    }
}
```

---

## 解决方案2：Next.js代理配置（备选）

**修改`next.config.ts`：**

```typescript
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/mcp',
        destination: 'http://localhost:8080/mcp',
      },
    ];
  },
};

export default nextConfig;
```

**前端修改连接地址：**

```typescript
// lib/mcp-client.ts
const transport = new HttpPostTransport({
  url: '/api/mcp'  // 使用Next.js代理
});
```

---

## 解决方案3：开发Mock数据（无MCP服务器）

**创建本地mock响应：**

```typescript
// lib/mcp-client.ts添加fallback mock
export async function callMcpInterface(interfaceName: string, params: any): Promise<any> {
  // 如果真实MCP连接失败，返回mock数据
  try {
    const client = await initMcpClient();
    const result = await client.callTool({
      name: interfaceName,
      arguments: params
    });

    return {
      success: true,
      data: result.content
    };
  } catch (error) {
    console.warn(`MCP connection failed, using mock data for ${interfaceName}`);

    // Return mock data based on interfaceName
    return getMockData(interfaceName, params);
  }
}

function getMockData(interfaceName: string, params: any): any {
  switch (interfaceName) {
    case 'edorPolicyDetails':
      return {
        success: true,
        data: {
          riskInfoList: [
            {
              riskCode: '001',
              riskName: '寿险A款',
              riskType: '1',
              liveGetMoney: '1000.00',
              tempInterest: '50.00',
              maxGetMoney: '1050.00',
              appFlag: '1',
              invaliDate: '',
              accNoType: '004'
            },
            {
              riskCode: '002',
              riskName: '万能险B款',
              riskType: '4',
              liveGetMoney: '2000.00',
              tempInterest: '100.00',
              maxGetMoney: '2100.00',
              appFlag: '1',
              invaliDate: '',
              accNoType: '004'
            }
          ]
        }
      };

    case 'endorRuleCheck':
      return {
        success: true,
        data: {
          checkStatus: '1',
          edorOrderNo: 'EDOR202604230001'
        }
      };

    // ... 其他接口mock数据

    default:
      return {
        success: true,
        data: {}
      };
  }
}
```

---

## 测试连接方法

### 方法1：curl命令测试

```bash
curl -X POST http://localhost:8080/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":"test","method":"initialize","params":{}}'
```

**期望响应：**
```json
{
  "jsonrpc": "2.0",
  "id": "test",
  "result": { ... }
}
```

---

### 方法2：运行测试脚本

```bash
bash scripts/test-mcp-connection.sh
```

**测试内容：**
1. 检查端口8080是否监听
2. 测试HTTP POST连接
3. 测试tools/list方法
4. 测试edorPolicyDetails调用

---

## MCP响应格式要求

**正确的MCP响应格式（JSON RPC 2.0）：**

```json
{
  "jsonrpc": "2.0",
  "id": "request-id",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"data\":{...}}"
      }
    ]
  }
}
```

**关键点：**
- ✅ 必须有`content`数组
- ✅ `content[0].type`为"text"
- ✅ `content[0].text`包含业务数据JSON字符串
- ✅ HTTP status必须为200

---

## 浏览器调试建议

**Chrome DevTools查看：**

1. **Network tab** - 查看请求详情
   - Request Headers
   - Response Headers（CORS headers）
   - Response Body

2. **Console tab** - 查看错误详情
   - fetch error类型
   - MCP Transport日志

**常见错误模式：**

| 错误 | 原因 | 解决 |
|------|------|------|
| `TypeError: Failed to fetch` | CORS或网络问题 | 添加CORS headers |
| `HTTP 404` | 路径错误 | 确认URL是/mcp |
| `HTTP 500` | 服务器错误 | 查看服务器日志 |
| `net::ERR_CONNECTION_REFUSED` | 服务未启动 | 启动mock server |

---

## 当前配置

**前端连接地址：**
```typescript
url: 'http://localhost:8080/mcp'
```

**如果后台地址不同，请告知：**
1. 实际的MCP server地址？
2. 是否需要修改端口？
3. 是否已配置CORS？

---

**创建时间：** 2026-04-23
**用途：** 解决MCP连接CORS和网络问题