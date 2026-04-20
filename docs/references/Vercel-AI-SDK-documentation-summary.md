# Vercel AI SDK 官方文档摘要

> 来源：https://ai-sdk.dev
>
> 保存日期：2026-04-18

---

## 核心概念

### useChat Hook

`useChat` hook来自`@ai-sdk/react`（或`ai/react`），用于管理聊天对话状态和流式响应。

**核心功能**：
- 自动管理聊天消息数组（`messages`）
- 处理流式响应，实时更新UI
- 管理输入状态（`input`）
- 提供提交和状态管理函数

**返回值**：
```typescript
const {
  messages,       // UIMessage[] - 消息数组
  input,          // string - 当前输入值
  setInput,       // (value: string) => void - 设置输入值
  handleInputChange, // (e: ChangeEvent) => void - 处理输入变化
  handleSubmit,   // (e: FormEvent) => void - 提交表单
  isLoading,      // boolean - 是否正在加载
  error,          // Error | undefined - 错误信息
  reload,         // () => void - 重新生成最后一条消息
  stop,           // () => void - 停止流式响应
} = useChat({
  api: '/api/chat',  // API端点
  body: {            // 附加请求参数
    systemPrompt: '...'
  },
  initialMessages,   // 初始消息（可选）
  onFinish: (message) => {
    // 流式响应完成时的回调
  },
  onError: (error) => {
    // 错误处理回调
  }
});
```

---

## UIMessage类型

**接口定义**：

```typescript
interface UIMessage {
  id: string;            // 消息唯一ID
  role: "user" | "assistant" | "system";  // 角色
  parts: Array<MessagePart>;  // 消息部分数组
  createdAt?: Date;      // 创建时间（可选）
}

type MessagePart =
  | { type: "text"; text: string }                   // 文本部分
  | { type: "tool-call"; toolCallId: string; toolName: string; args: any }  // 工具调用
  | { type: "tool-result"; toolCallId: string; result: any }  // 工具结果
  | { type: "dynamic-tool"; toolName: string; args: any }  // 动态工具
```

**关键特点**：
- 使用 `parts` 数组而非简单字符串
- 支持混合内容（文本 + 工具调用）
- 需要从parts中提取特定类型的部分

**提取文本示例**：
```typescript
const textContent = message.parts
  .filter((p): p is { type: "text"; text: string } => p.type === "text")
  .map((p) => p.text)
  .join("");
```

---

## API路由：streamText

**使用方式**：

```typescript
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: openai("gpt-4"),  // 或其他模型
    system: "你是一个助手",
    messages: messages,
    tools: {
      // 定义工具
      weather: {
        description: "获取天气信息",
        parameters: z.object({
          city: z.string()
        }),
        execute: async ({ city }) => {
          return { temperature: 20, city };
        }
      }
    },
    maxSteps: 5,  // 最大工具调用步数
  });

  return result.toUIMessageStreamResponse();
}
```

---

## convertToModelMessages

**作用**：将UIMessage格式转换为模型API需要的格式

**使用**：
```typescript
import { convertToModelMessages } from "ai";

const modelMessages = await convertToModelMessages(messages);
```

**说明**：
- Vercel AI SDK提供的工具函数
- 自动处理UIMessage的parts数组结构
- 转换为OpenAI或其他模型API需要的消息格式

---

## toUIMessageStreamResponse

**作用**：将streamText结果转换为UIMessage格式的流式响应

**使用**：
```typescript
const result = streamText({...});
return result.toUIMessageStreamResponse();
```

**说明**：
- 返回的响应格式符合 `useChat` hook的期望
- 前端可以正确解析为UIMessage
- 支持流式更新

---

## 其他流式响应方法

**toDataStreamResponse**：
```typescript
return result.toDataStreamResponse();
```
- 返回简单的数据流
- 不包含UIMessage格式
- 用于非聊天场景

**toTextStreamResponse**：
```typescript
return result.toTextStreamResponse();
```
- 返回纯文本流
- 最简单的流式响应

---

## Provider集成

**支持的Provider**：
- OpenAI（`@ai-sdk/openai`）
- Anthropic（`@ai-sdk/anthropic`）
- Google Gemini（`@ai-sdk/google`）
- Mistral（`@ai-sdk/mistral`）
- Cohere（`@ai-sdk/cohere`）

**使用示例**：
```typescript
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";

const model = openai("gpt-4");
const model2 = anthropic("claude-3-5-sonnet-20241022");
```

---

## 多步工具调用

**使用stopWhen**：
```typescript
import { stepCountIs } from "ai";

const result = streamText({
  model: openai("gpt-4"),
  messages,
  tools,
  stopWhen: stepCountIs(5),  // 最多5步工具调用
});
```

**说明**：
- 控制工具调用的循环次数
- 防止无限工具调用循环

---

## 完整示例

### 前端

```typescript
import { useChat } from "ai/react";

export function ChatComponent() {
  const { messages, input, handleSubmit, setInput, isLoading } = useChat({
    api: '/api/chat',
    onFinish: (message) => {
      console.log("完成:", message);
    }
  });

  return (
    <div>
      {messages.map((m) => (
        <div key={m.id}>
          {m.role}: {m.parts.filter(p => p.type === "text").map(p => p.text).join("")}
        </div>
      ))}

      <form onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>发送</button>
      </form>
    </div>
  );
}
```

### 后端

```typescript
import { streamText, convertToModelMessages } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { messages } = await req.json();
  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: openai("gpt-4"),
    system: "你是一个AI助手",
    messages: modelMessages,
  });

  return result.toUIMessageStreamResponse();
}
```

---

## 关键发现总结

1. **UIMessage使用parts数组**：不是简单字符串，而是结构化数组
2. **需要提取text部分**：从parts中过滤和合并文本内容
3. **使用streamText而非原生API**：Vercel AI SDK提供高级封装
4. **convertToModelMessages转换格式**：处理UIMessage到模型格式的转换
5. **toUIMessageStreamResponse返回流**：符合useChat期望的响应格式

---

## 相关链接

- **官方文档**：https://ai-sdk.dev/docs
- **完整文档（llms.txt）**：https://ai-sdk.dev/llms.txt
- **GitHub**：https://github.com/vercel/ai