# Task 1: 实现 /api/chat 路由

**Files:**
- Create: `app/api/chat/route.ts`（AI对话API）
- Reference: `docs/references/Vercel-AI-SDK-documentation-summary.md`
- Reference: `docs/specs/workflow.md`

---

## 目标

实现AI对话API路由，支持流式响应，返回UIMessage格式的流式数据供前端useChat hook使用。

---

## 实施步骤

### Step 1: 创建API路由文件结构

- [ ] **创建目录和文件**

```bash
mkdir -p app/api/chat
touch app/api/chat/route.ts
```

---

### Step 2: 导入必要的依赖

- [ ] **导入Vercel AI SDK和OpenAI Provider**

```typescript
import { streamText, convertToModelMessages } from 'ai';
import { openai } from '@ai-sdk/openai';
import { NextRequest } from 'next/server';
```

**说明**：
- `streamText`: Vercel AI SDK的核心函数，用于流式生成文本
- `convertToModelMessages`: 将UIMessage格式转换为模型API需要的格式
- `openai`: OpenAI模型Provider
- `NextRequest`: Next.js 16的请求类型

---

### Step 3: 定义POST处理函数

- [ ] **实现POST请求处理**

```typescript
export async function POST(req: NextRequest) {
  try {
    // 解析请求体
    const body = await req.json();
    const { messages, systemPrompt } = body;

    // 验证必要字段
    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'messages字段必须是一个数组' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!systemPrompt) {
      return new Response(
        JSON.stringify({ error: 'systemPrompt字段必须提供' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 转换UIMessage格式到模型格式
    const modelMessages = await convertToModelMessages(messages);

    // 使用streamText生成流式响应
    const result = streamText({
      model: openai('gpt-4'), // 或使用其他模型如 'gpt-4o-mini'
      system: systemPrompt,
      messages: modelMessages,
      maxTokens: 4096, // 最大输出token数
      temperature: 0.7, // 控制创造性（0-1）
    });

    // 返回UIMessage格式的流式响应
    return result.toUIMessageStreamResponse();

  } catch (error) {
    console.error('API Chat Error:', error);

    // 错误处理
    return new Response(
      JSON.stringify({
        error: '处理请求时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
```

---

### Step 4: 添加配置选项（可选）

- [ ] **添加环境变量配置**

```typescript
// 从环境变量读取模型配置
const modelName = process.env.OPENAI_MODEL || 'gpt-4';
const maxTokens = parseInt(process.env.OPENAI_MAX_TOKENS || '4096');
const temperature = parseFloat(process.env.OPENAI_TEMPERATURE || '0.7');

const result = streamText({
  model: openai(modelName),
  system: systemPrompt,
  messages: modelMessages,
  maxTokens,
  temperature,
});
```

**环境变量配置**（添加到`.env.local`）：
```bash
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=4096
OPENAI_TEMPERATURE=0.7
```

---

### Step 5: 完整代码实现

- [ ] **完整的route.ts文件**

```typescript
// app/api/chat/route.ts

import { streamText, convertToModelMessages } from 'ai';
import { openai } from '@ai-sdk/openai';
import { NextRequest } from 'next/server';

/**
 * POST /api/chat
 *
 * AI对话API路由
 * - 接收用户消息和System Prompt
 * - 使用Vercel AI SDK的streamText生成流式响应
 * - 返回UIMessage格式的流式数据
 *
 * Request Body:
 * {
 *   messages: UIMessage[],       // 聊天消息数组
 *   systemPrompt: string         // System Prompt（允许的组件列表）
 * }
 *
 * Response:
 * - 流式响应，格式符合UIMessage标准
 * - 前端useChat hook可以正确解析
 */
export async function POST(req: NextRequest) {
  try {
    // 解析请求体
    const body = await req.json();
    const { messages, systemPrompt } = body;

    // 验证必要字段
    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'messages字段必须是一个数组' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!systemPrompt) {
      return new Response(
        JSON.stringify({ error: 'systemPrompt字段必须提供' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 转换UIMessage格式到模型格式
    const modelMessages = await convertToModelMessages(messages);

    // 从环境变量读取配置（可选）
    const modelName = process.env.OPENAI_MODEL || 'gpt-4';
    const maxTokens = parseInt(process.env.OPENAI_MAX_TOKENS || '4096');
    const temperature = parseFloat(process.env.OPENAI_TEMPERATURE || '0.7');

    // 使用streamText生成流式响应
    const result = streamText({
      model: openai(modelName),
      system: systemPrompt,
      messages: modelMessages,
      maxTokens,
      temperature,
    });

    // 返回UIMessage格式的流式响应
    // useChat hook会自动解析这个响应格式
    return result.toUIMessageStreamResponse();

  } catch (error) {
    console.error('API Chat Error:', error);

    // 错误处理
    return new Response(
      JSON.stringify({
        error: '处理请求时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
```

---

### Step 6: 测试API路由（手动测试）

- [ ] **使用curl测试API**

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {
        "id": "msg-1",
        "role": "user",
        "parts": [{"type": "text", "text": "我想申请养老金"}]
      }
    ],
    "systemPrompt": "你可以使用IdentityForm组件帮助用户填写身份信息。输出OpenUI Lang格式的组件定义。"
  }'
```

Expected output（流式响应）：
```
<IdentityForm>
<Field name="name" label="姓名" required />
<Field name="idNumber" label="身份证号" pattern="\d{18}" />
</IdentityForm>
```

---

### Step 7: 验证响应格式

- [ ] **验证UIMessage格式**

流式响应应包含以下结构：
```typescript
{
  role: "assistant",
  parts: [
    { type: "text", text: "<IdentityForm>..." }
  ]
}
```

前端可以这样提取文本：
```typescript
const textContent = message.parts
  .filter((p): p is { type: "text"; text: string } => p.type === "text")
  .map((p) => p.text)
  .join("");
```

---

### Step 8: 添加错误日志

- [ ] **完善错误处理和日志**

```typescript
catch (error) {
  // 详细错误日志
  console.error('API Chat Error:', {
    error: error instanceof Error ? error.message : '未知错误',
    stack: error instanceof Error ? error.stack : undefined,
    timestamp: new Date().toISOString()
  });

  // 返回详细错误响应
  return new Response(
    JSON.stringify({
      error: '处理请求时发生错误',
      details: error instanceof Error ? error.message : '未知错误',
      timestamp: new Date().toISOString()
    }),
    {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    }
  );
}
```

---

### Step 9: 添加请求日志（可选）

- [ ] **添加请求日志**

```typescript
// 记录请求信息
console.log('API Chat Request:', {
  messagesCount: messages.length,
  systemPromptLength: systemPrompt.length,
  timestamp: new Date().toISOString()
});
```

---

### Step 10: 验证OpenAI API Key

- [ ] **验证环境变量配置**

检查`.env.local`文件包含：
```bash
OPENAI_API_KEY=sk-...
```

如果没有配置，streamText会抛出错误。

---

### Step 11: Commit

- [ ] **提交API路由实现**

```bash
git add app/api/chat/route.ts
git commit -m "feat: implement /api/chat route with streaming response"
```

---

## 技术要点

### streamText核心参数

- `model`: 模型选择（openai('gpt-4')、anthropic('claude-3-5-sonnet-20241022')等）
- `system`: System Prompt（控制LLM行为）
- `messages`: 转换后的模型消息格式
- `maxTokens`: 最大输出token数（控制成本）
- `temperature`: 创造性（0=严谨，1=创造性）

### toUIMessageStreamResponse

- 返回符合UIMessage标准的流式响应
- 前端useChat hook可以直接解析
- 支持流式更新，用户体验流畅

### convertToModelMessages

- 将UIMessage的parts数组结构转换为模型API需要的格式
- 自动处理工具调用、工具结果等复杂消息类型

---

## 验收标准

Task 1完成验收：
- [ ] app/api/chat/route.ts文件创建成功
- [ ] POST请求处理正确实现
- [ ] 使用streamText生成流式响应
- [ ] 返回UIMessage格式响应
- [ ] 错误处理完整（400、500错误）
- [ ] 手动测试通过（curl测试）
- [ ] 响应格式正确（包含parts数组）
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 2: 实现 /api/flow/save 路由**

---

## 更新日志

- **2026-04-20**: 创建Task 1详细文档