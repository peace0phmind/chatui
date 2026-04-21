# Task 3: 集成OpenUI Renderer

**Files:**
- Modify: `components/chat/MessageList.tsx`（Renderer优化）
- Create: `lib/openui-integration.ts`（OpenUI集成工具）
- Reference: `docs/references/openui/chat/nextjs.mdx`（Renderer使用）
- Reference: `docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx`（正确集成方式）
- Reference: `docs/references/openui/openui-lang/defining-components.mdx`（组件定义）

---

## 目标

深入集成OpenUI Renderer，确保正确渲染AI生成的UI，处理用户交互事件，优化流式渲染体验。

---

## 实施步骤

### Step 1: 理解正确的Renderer集成方式

- [ ] **阅读参考文档**

重点阅读：
- `docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx`（行87-106，Renderer Props）
- `docs/references/openui/openui-lang/defining-components.mdx`（组件定义）

**核心要点**:
1. **组件名称**：`<Renderer />`（不是 `<OpenUIRenderer>`）
2. **Props**：
   - `response`: 字符串（OpenUI Lang内容）
   - `library`: Component Library对象
   - `isStreaming`: 布尔值
   - `onAction`: 事件处理函数（可选）

3. **UIMessage处理**：
   ```typescript
   const textContent = message.parts
     ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
     ?.map((p) => p.text)
     ?.join('') || '';
   ```

---

### Step 2: 创建OpenUI集成工具模块

- [ ] **创建 `lib/openui-integration.ts`**

```typescript
// lib/openui-integration.ts
import type { UIMessage } from 'ai';
import type { ActionEvent } from '@openuidev/react-lang';
import { BuiltinActionType } from '@openuidev/react-lang';

/**
 * 从UIMessage提取文本内容（OpenUI Lang）
 */
export function extractTextFromUIMessage(message: UIMessage): string {
  const textContent = message.parts
    ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    ?.map((p) => p.text)
    ?.join('') || '';

  return textContent;
}

/**
 * 处理OpenUI Renderer的Action事件
 */
export function handleRendererAction(
  event: ActionEvent,
  onContinueConversation?: (message: string) => void
): void {
  // ContinueConversation事件（用户在UI中触发继续对话）
  if (event.type === BuiltinActionType.ContinueConversation && event.humanFriendlyMessage) {
    console.log('[OpenUI] ContinueConversation triggered:', event.humanFriendlyMessage);
    onContinueConversation?.(event.humanFriendlyMessage);
    return;
  }

  // 其他Action类型（可根据需要扩展）
  console.log('[OpenUI] Action triggered:', event);
}

/**
 * 判断消息是否包含有效的OpenUI Lang内容
 */
export function isValidOpenUIContent(text: string): boolean {
  // 检查是否包含OpenUI标签
  const openUIPattern = /<[A-Z][a-zA-Z]*>/;
  return openUIPattern.test(text);
}

/**
 * 获取最后一条助手消息的文本内容
 */
export function getLastAssistantTextContent(messages: UIMessage[]): string {
  const lastAssistantMessage = messages.filter(m => m.role === 'assistant').pop();
  return lastAssistantMessage ? extractTextFromUIMessage(lastAssistantMessage) : '';
}
```

**说明**:
- 封装 UIMessage parts 提取逻辑
- 封装 ActionEvent 处理逻辑
- 提供内容有效性检查
- 提供最后助手消息提取工具

---

### Step 3: 优化MessageList组件

- [ ] **优化 `components/chat/MessageList.tsx`**

```typescript
// components/chat/MessageList.tsx
import { Renderer } from '@openuidev/react-lang';
import type { UIMessage } from 'ai';
import { Loader2, User, Bot } from 'lucide-react';
import type { ActionEvent } from '@openuidev/react-lang';
import { openuiChatLibrary } from '@/generated/openui-library';
import {
  extractTextFromUIMessage,
  handleRendererAction,
  isValidOpenUIContent
} from '@/lib/openui-integration';

interface MessageListProps {
  messages: UIMessage[];
  isStreaming: boolean;
  onAction: (event: ActionEvent) => void;
}

export function MessageList({ messages, isStreaming, onAction }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <Bot className="h-12 w-12 mb-4" />
        <p className="text-lg font-medium">开始您的对话</p>
        <p className="text-sm">例如："我想申请养老金"</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {messages.map((message, index) => (
        <MessageItem
          key={index}
          message={message}
          isStreaming={isStreaming && index === messages.length - 1 && message.role === 'assistant'}
          onAction={onAction}
        />
      ))}
    </div>
  );
}

interface MessageItemProps {
  message: UIMessage;
  isStreaming: boolean;
  onAction: (event: ActionEvent) => void;
}

function MessageItem({ message, isStreaming, onAction }: MessageItemProps) {
  // 使用工具函数提取文本内容
  const textContent = extractTextFromUIMessage(message);
  const isValidContent = isValidOpenUIContent(textContent);

  // 用户消息
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="flex items-start gap-3 max-w-[70%]">
          <div className="bg-blue-600 text-white px-4 py-3 rounded-lg shadow-sm">
            <p className="text-sm">{message.content}</p>
          </div>
          <div className="shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
            <User className="h-5 w-5 text-blue-600" />
          </div>
        </div>
      </div>
    );
  }

  // 助手消息
  if (message.role === 'assistant') {
    return (
      <div className="flex justify-start">
        <div className="flex items-start gap-3 max-w-[90%]">
          <div className="shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div className="bg-white border rounded-lg shadow-sm px-6 py-4">
            {/* 流式加载指示器 */}
            {isStreaming && !textContent && (
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">正在生成界面...</span>
              </div>
            )}

            {/* OpenUI渲染（有效内容） */}
            {textContent && isValidContent && (
              <Renderer
                response={textContent}
                library={openuiChatLibrary}
                isStreaming={isStreaming}
                onAction={(event) => handleRendererAction(event, (msg) => {
                  // 触发父组件的onAction
                  onAction(event);
                })}
              />
            )}

            {/* 无效内容（显示纯文本） */}
            {textContent && !isValidContent && !isStreaming && (
              <div className="text-sm text-gray-700 whitespace-pre-wrap">
                {textContent}
              </div>
            )}

            {/* 无内容提示 */}
            {!isStreaming && !textContent && (
              <p className="text-sm text-gray-500">AI未返回有效内容</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
```

**优化点**:
- 使用工具函数提取文本
- 内容有效性检查（isValidOpenUIContent）
- 无效内容显示纯文本
- ActionEvent使用工具函数处理
- 更清晰的渲染逻辑分支

---

### Step 4: 测试Renderer渲染

- [ ] **测试OpenUI Lang渲染**

模拟LLM返回不同的OpenUI内容：

**测试1：简单表单**
```typescript
// 模拟消息
messages = [
  {
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text: '<IdentityForm><Field name="name" label="姓名" required /></IdentityForm>'
      }
    ]
  }
]
```

**预期结果**:
- Renderer渲染表单
- 显示"姓名"输入框
- 必填标识显示
- 表单可交互

**测试2：复杂组件**
```typescript
messages = [
  {
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text: '<FileUploader><Hint>请上传身份证复印件</Hint><Field name="file" type="file" maxSize="5MB" /></FileUploader>'
      }
    ]
  }
]
```

**预期结果**:
- Renderer渲染文件上传组件
- 显示提示文本
- 文件选择功能正常
- 文件大小验证

**测试3：纯文本（无OpenUI标签）**
```typescript
messages = [
  {
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text: '您好，请提供您的姓名和身份证号'
      }
    ]
  }
]
```

**预期结果**:
- 不触发Renderer
- 显示纯文本
- 无错误

---

### Step 5: 测试ActionEvent处理

- [ ] **测试ContinueConversation事件**

模拟用户在Renderer UI中点击按钮：

```typescript
// Renderer内部按钮触发
event = {
  type: BuiltinActionType.ContinueConversation,
  humanFriendlyMessage: "用户已填写姓名：张三，继续下一步"
}
```

**预期处理流程**:
1. handleRendererAction接收event
2. 检查event.type === ContinueConversation
3. 提取humanFriendlyMessage
4. 调用onContinueConversation回调
5. ChatInterface设置input值
6. ChatInterface自动提交

**验证**:
- Console显示日志
- 输入框自动填充
- 消息自动发送
- 流程继续

---

### Step 6: 测试流式渲染

- [ ] **测试流式输出渲染**

模拟LLM逐步输出：

```typescript
// 流式输出（模拟）
const streamingText = '<IdentityForm><Field name="name" label="姓名" required />';

// 逐步到达前端
textContent = streamingText.substring(0, 10);  // '<IdentityFo'
textContent = streamingText.substring(0, 20);  // '<IdentityForm><Field'
textContent = streamingText;                   // 完整内容
```

**预期结果**:
- Renderer逐步渲染（随着textContent增加）
- isStreaming=true时显示加载状态
- 完成后isStreaming=false
- 最终显示完整表单

---

### Step 7: 处理渲染错误

- [ ] **测试渲染错误处理**

模拟OpenUI解析错误：

```typescript
// 无效的OpenUI Lang
textContent = '<InvalidTag><UnknownField /></InvalidTag>';
```

**预期处理**:
- Renderer捕获错误
- 显示错误提示或fallback
- 不崩溃整个页面

**优化**：添加错误边界

```typescript
// components/chat/MessageList.tsx
import { ErrorBoundary } from 'react-error-boundary';

function RendererErrorFallback({ error }: { error: Error }) {
  return (
    <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded">
      <p className="font-semibold">渲染错误</p>
      <p className="text-xs">{error.message}</p>
    </div>
  );
}

// 在Renderer外包裹ErrorBoundary
<ErrorBoundary FallbackComponent={RendererErrorFallback}>
  <Renderer
    response={textContent}
    library={openuiChatLibrary}
    isStreaming={isStreaming}
    onAction={handleAction}
  />
</ErrorBoundary>
```

---

### Step 8: 安装react-error-boundary

- [ ] **安装依赖**

```bash
bun add react-error-boundary
```

---

### Step 9: Commit

- [ ] **提交OpenUI Renderer集成优化**

```bash
git add lib/openui-integration.ts components/chat/MessageList.tsx
git commit -m "feat: integrate OpenUI Renderer with error handling and action event processing"
```

---

## 验收标准

Task 3完成验收：
- [ ] OpenUI集成工具模块创建完成
- [ ] UIMessage提取工具函数实现
- [ ] ActionEvent处理工具函数实现
- [ ] 内容有效性检查实现
- [ ] MessageList优化完成
- [ ] Renderer正确集成
- [ ] 流式渲染正常
- [ ] ContinueConversation事件处理正常
- [ ] 纯文本fallback实现
- [ ] 错误边界实现
- [ ] 测试验证完成
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 4: 创建首页和历史记录页面**

---

## 更新日志

- **2026-04-20**: 创建Task 3详细文档