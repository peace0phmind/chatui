# OpenUI vercel-ai-chat 示例代码分析

> 来源：https://github.com/thesysdev/openui/tree/main/examples/vercel-ai-chat
>
> 保存日期：2026-04-18

---

## 示例项目架构

**架构流程**：
```
Browser → HTTP → Next.js API Route → useChat管理消息状态 → <Renderer />解析OpenUI Lang → openuiChatLibrary渲染UI
```

---

## 核心组件：assistant-message.tsx

### 实际代码

```typescript
import type { ActionEvent } from "@openuidev/react-lang";
import { BuiltinActionType, Renderer } from "@openuidev/react-lang";
import { openuiChatLibrary } from "@openuidev/react-ui/genui-lib";
import type { UIMessage } from "ai";
import { Bot } from "lucide-react";
import { ToolCallIndicator } from "./tool-call-indicator";

interface AssistantMessageProps {
  message: UIMessage;
  isStreaming: boolean;
  onSend: (text: string) => void;
}

export function AssistantMessage({ message, isStreaming, onSend }: AssistantMessageProps) {
  const textContent = message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");

  const toolParts = message.parts.filter(isToolPart);

  const handleAction = (event: ActionEvent) => {
    if (event.type === BuiltinActionType.ContinueConversation && event.humanFriendlyMessage) {
      onSend(event.humanFriendlyMessage);
    }
  };

  return (
    <div className="flex gap-3 max-w-3xl">
      <div className="shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
        <Bot size={14} className="text-white" />
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        {toolParts.map((tp) => (
          <ToolCallIndicator
            key={(tp as { toolCallId: string }).toolCallId}
            name={getToolName(tp)}
            isDone={isToolDone((tp as { state: string }).state)}
          />
        ))}
        {textContent && (
          <div className="prose-container">
            <Renderer
              response={textContent}
              library={openuiChatLibrary}
              isStreaming={isStreaming}
              onAction={handleAction}
            />
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 关键发现：正确的集成方式

### 1. 组件名称

**错误认知**：`<OpenUIRenderer>`
**正确方式**：`<Renderer />`（来自 `@openuidev/react-lang`）

```typescript
import { Renderer } from "@openuidev/react-lang";
```

---

### 2. Renderer组件的Props

**正确的Props**：

```typescript
<Renderer
  response={textContent}        // 字符串（OpenUI Lang内容）
  library={openuiChatLibrary}   // Component Library对象
  isStreaming={isStreaming}     // 布尔值（是否正在流式输出）
  onAction={handleAction}       // 事件处理函数（可选）
/>
```

**错误认知**：
```typescript
// 错误的写法
<OpenUIRenderer
  stream={messages[messages.length - 1]?.content}
  library={library}
/>
```

---

### 3. 数据格式处理

**UIMessage类型**（Vercel AI SDK）：

```typescript
interface UIMessage {
  role: "user" | "assistant" | "system";
  parts: Array<
    | { type: "text"; text: string }
    | { type: "tool-call"; toolCallId: string; state: string }
    | { type: "dynamic-tool"; toolName: string }
  >;
}
```

**提取文本内容**：

```typescript
const textContent = message.parts
  .filter((p): p is { type: "text"; text: string } => p.type === "text")
  .map((p) => p.text)
  .join("");
```

**关键点**：
- Vercel AI SDK的`messages`使用`parts`数组格式
- 不是简单的字符串，而是结构化的parts
- 需要从parts中提取type为"text"的内容
- 然后合并成字符串传递给Renderer

---

### 4. isStreaming状态

**传递isStreaming**：

```typescript
<Renderer
  response={textContent}
  library={openuiChatLibrary}
  isStreaming={isStreaming}  // 布尔值
/>
```

**来源**：
- 从父组件传入（需要追踪Vercel AI SDK的流式状态）
- 布尔值，表示LLM是否还在输出

---

### 5. onAction事件处理

**处理用户交互事件**：

```typescript
const handleAction = (event: ActionEvent) => {
  if (event.type === BuiltinActionType.ContinueConversation && event.humanFriendlyMessage) {
    onSend(event.humanFriendlyMessage);
  }
};

<Renderer
  response={textContent}
  library={openuiChatLibrary}
  isStreaming={isStreaming}
  onAction={handleAction}  // 处理Renderer内部的用户交互
/>
```

**ActionEvent类型**：
- 用户在Renderer生成的UI中点击按钮等交互
- 触发ActionEvent
- 通过handleAction回调到父组件
- 可以继续对话或执行其他操作

---

## API路由：route.ts

### 实际代码

```typescript
import { tools } from "@/lib/tools";
import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, stepCountIs, streamText } from "ai";
import { readFileSync } from "fs";
import { join } from "path";

const systemPrompt = readFileSync(join(process.cwd(), "src/generated/system-prompt.txt"), "utf-8");

export async function POST(req: Request) {
  const { messages } = await req.json();

  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: openai("gpt-5.4"),
    system: systemPrompt,
    messages: modelMessages,
    tools,
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}
```

---

## API路由关键发现

### 1. 使用streamText而非chat.completions.create

**正确方式**：

```typescript
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

const result = streamText({
  model: openai("gpt-5.4"),  // 或其他模型
  system: systemPrompt,
  messages: modelMessages,
  tools,  // 工具定义
  stopWhen: stepCountIs(5),  // 停止条件
});

return result.toUIMessageStreamResponse();
```

**错误认知**：
```typescript
// 错误：使用OpenAI原生API
const response = await openai.chat.completions.create({...});
const stream = OpenAIStream(response);
return new StreamingTextResponse(stream);
```

---

### 2. System Prompt读取方式

**读取静态文件**：

```typescript
const systemPrompt = readFileSync(
  join(process.cwd(), "src/generated/system-prompt.txt"),
  "utf-8"
);
```

**说明**：
- System Prompt在构建时生成
- 存放在 `src/generated/system-prompt.txt`
- API路由启动时读取到内存
- 不需要动态生成

---

### 3. convertToModelMessages

**转换消息格式**：

```typescript
import { convertToModelMessages } from "ai";

const modelMessages = await convertToModelMessages(messages);
```

**说明**：
- Vercel AI SDK提供的工具函数
- 将UIMessage格式转换为模型API需要的格式
- 自动处理parts数组等结构

---

### 4. toUIMessageStreamResponse

**返回流式响应**：

```typescript
return result.toUIMessageStreamResponse();
```

**说明**：
- `streamText`返回的对象有 `toUIMessageStreamResponse()` 方法
- 自动转换为UIMessage格式的流式响应
- 前端 `useChat` hook可以正确解析

---

## 完整集成流程（正确版本）

### 前端：使用useChat和Renderer

```typescript
import { useChat } from "ai/react";
import { Renderer } from "@openuidev/react-lang";
import { myLibrary } from "@/generated/my-library";
import { useState } from "react";

export function ChatInterface() {
  const [isStreaming, setIsStreaming] = useState(false);

  const { messages, input, handleSubmit, setInput } = useChat({
    api: "/api/chat",
    onStart: () => setIsStreaming(true),
    onFinish: () => setIsStreaming(false),
  });

  const lastAssistantMessage = messages.filter(m => m.role === "assistant").pop();

  const textContent = lastAssistantMessage?.parts
    ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
    ?.map((p) => p.text)
    ?.join("") || "";

  return (
    <div>
      {/* 渲染LLM生成的UI */}
      {textContent && (
        <Renderer
          response={textContent}
          library={myLibrary}
          isStreaming={isStreaming}
          onAction={(event) => {
            // 处理用户在UI中的交互
            if (event.humanFriendlyMessage) {
              setInput(event.humanFriendlyMessage);
              handleSubmit();
            }
          }}
        />
      )}

      {/* 聊天输入框 */}
      <form onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">发送</button>
      </form>
    </div>
  );
}
```

---

### 后端：API路由

```typescript
// app/api/chat/route.ts
import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, streamText } from "ai";
import { readFileSync } from "fs";
import { join } from "path";

const systemPrompt = readFileSync(
  join(process.cwd(), "generated/system-prompt.txt"),
  "utf-8"
);

export async function POST(req: Request) {
  const { messages } = await req.json();
  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: openai("gpt-4"),
    system: systemPrompt,
    messages: modelMessages,
  });

  return result.toUIMessageStreamResponse();
}
```

---

## 总结：修正的错误认知

### 错误认知列表

1. **组件名称错误**：
   - 错误：`<OpenUIRenderer>`
   - 正确：`<Renderer />`

2. **Props名称错误**：
   - 错误：`stream={messages[messages.length - 1]?.content}`
   - 正确：`response={textContent}`

3. **数据格式错误**：
   - 错误：直接传入 `message.content`
   - 正确：从 `message.parts` 中提取text类型的内容并合并

4. **缺失isStreaming状态**：
   - 错误：未传递isStreaming
   - 正确：需要传递布尔值 `isStreaming`

5. **缺失onAction处理**：
   - 错误：未处理Renderer内部交互
   - 正确：需要传递 `onAction`回调函数

6. **API路由错误**：
   - 错误：使用原生OpenAI API + OpenAIStream
   - 正确：使用 `streamText()` + `toUIMessageStreamResponse()`

---

## 下一步行动

需要修正所有文档中的错误描述：
1. `docs/architecture/tech-stack.md` - OpenUI章节
2. `docs/specs/workflow.md` - 流程图中的Renderer使用
3. `docs/references/OpenUI-integration-guide.md` - 集成代码示例

---

## 相关链接

- **OpenUI GitHub**: https://github.com/thesysdev/openui
- **vercel-ai-chat示例**: https://github.com/thesysdev/openui/tree/main/examples/vercel-ai-chat
- **Vercel AI SDK文档**: https://ai-sdk.dev/docs