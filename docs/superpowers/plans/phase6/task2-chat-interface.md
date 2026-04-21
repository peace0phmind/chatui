# Task 2: 创建聊天界面组件

**Files:**
- Create: `components/chat/ChatInterface.tsx`（聊天主组件）
- Create: `components/chat/MessageList.tsx`（消息列表）
- Create: `components/chat/InputBox.tsx`（输入框）
- Reference: `docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx`（消息显示）
- Reference: `docs/specs/workflow.md`（对话流程）

---

## 目标

创建可复用的聊天界面组件，包括消息列表、输入框和OpenUI Renderer集成。

---

## 实施步骤

### Step 1: 创建组件目录

- [ ] **创建chat组件目录**

```bash
mkdir -p components/chat
```

---

### Step 2: 创建消息列表组件

- [ ] **创建 `components/chat/MessageList.tsx`**

```typescript
// components/chat/MessageList.tsx
import { Renderer } from '@openuidev/react-lang';
import type { UIMessage } from 'ai';
import { Loader2, User, Bot } from 'lucide-react';
import type { ActionEvent } from '@openuidev/react-lang';
import { BuiltinActionType } from '@openuidev/react-lang';
import { openuiChatLibrary } from '@/generated/openui-library';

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
  // 提取助手消息的文本内容
  const textContent = message.parts
    ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    ?.map((p) => p.text)
    ?.join('') || '';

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
            {/* OpenUI渲染 */}
            {textContent && (
              <Renderer
                response={textContent}
                library={openuiChatLibrary}
                isStreaming={isStreaming}
                onAction={onAction}
              />
            )}

            {/* 流式加载指示器 */}
            {isStreaming && !textContent && (
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">正在生成界面...</span>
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

**关键点**:
- 正确提取 UIMessage parts
- 用户消息样式（蓝色背景、右侧对齐）
- 助手消息样式（白色背景、左侧对齐、Bot图标）
- OpenUI Renderer正确集成
- 流式加载指示器（Loader2图标）
- 空消息提示

---

### Step 3: 创建输入框组件

- [ ] **创建 `components/chat/InputBox.tsx`**

```typescript
// components/chat/InputBox.tsx
import { Loader2, Send } from 'lucide-react';

interface InputBoxProps {
  input: string;
  isLoading: boolean;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function InputBox({ input, isLoading, onInputChange, onSubmit }: InputBoxProps) {
  return (
    <div className="bg-white border rounded-lg shadow-sm p-4">
      <form onSubmit={onSubmit} className="flex gap-3">
        {/* 输入框 */}
        <input
          type="text"
          value={input}
          onChange={onInputChange}
          placeholder="请输入您的需求..."
          disabled={isLoading}
          className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          aria-label="聊天输入框"
        />

        {/* 发送按钮 */}
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          aria-label="发送消息"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">发送中</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span className="text-sm">发送</span>
            </>
          )}
        </button>
      </form>

      {/* 提示信息 */}
      <div className="mt-2 text-xs text-gray-500">
        <p>按 Enter 发送消息，Shift + Enter 换行（未实现）</p>
      </div>
    </div>
  );
}
```

**关键点**:
- 输入框样式（border、focus:ring）
- 发送按钮（Send图标、disabled状态）
- 加载状态（Loader2图标）
- 禁用逻辑（isLoading或input为空）
- 键盘提示
- aria-label支持

---

### Step 4: 创建主聊天界面组件

- [ ] **创建 `components/chat/ChatInterface.tsx`**

```typescript
// components/chat/ChatInterface.tsx
import { useChat } from 'ai/react';
import { useState, useEffect } from 'react';
import type { ActionEvent } from '@openuidev/react-lang';
import { BuiltinActionType } from '@openuidev/react-lang';
import { MessageList } from './MessageList';
import { InputBox } from './InputBox';
import { AlertCircle } from 'lucide-react';

interface ChatInterfaceProps {
  flowSlug: string;
  sessionId?: string;
  apiEndpoint?: string;
}

export function ChatInterface({ flowSlug, sessionId, apiEndpoint = '/api/chat' }: ChatInterfaceProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [localSessionId, setLocalSessionId] = useState<string>(sessionId || '');

  // 初始化sessionId
  useEffect(() => {
    if (!sessionId) {
      const existingSessionId = localStorage.getItem(`session-${flowSlug}`);
      if (existingSessionId) {
        setLocalSessionId(existingSessionId);
      } else {
        const newSessionId = `${flowSlug}-${Date.now()}`;
        setLocalSessionId(newSessionId);
        localStorage.setItem(`session-${flowSlug}`, newSessionId);
      }
    }
  }, [flowSlug, sessionId]);

  // useChat hook
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    reload,
    stop
  } = useChat({
    api: apiEndpoint,
    body: {
      flowSlug,
      sessionId: localSessionId
    },
    onStart: () => setIsStreaming(true),
    onFinish: () => setIsStreaming(false),
    onError: (error) => {
      console.error('Chat error:', error);
      setIsStreaming(false);
    }
  });

  // 处理OpenUI Action事件
  const handleAction = (event: ActionEvent) => {
    if (event.type === BuiltinActionType.ContinueConversation && event.humanFriendlyMessage) {
      // 设置输入框内容
      handleInputChange({
        target: { value: event.humanFriendlyMessage }
      } as React.ChangeEvent<HTMLInputElement>);

      // 自动提交
      handleSubmit(new Event('submit') as any);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">发生错误</p>
            <p className="text-sm">{error.message}</p>
            <button
              onClick={() => reload()}
              className="text-sm text-red-800 underline hover:no-underline mt-1"
            >
              重试
            </button>
          </div>
        </div>
      )}

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4">
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          onAction={handleAction}
        />
      </div>

      {/* 输入框 */}
      <div className="p-4">
        <InputBox
          input={input}
          isLoading={isLoading}
          onInputChange={handleInputChange}
          onSubmit={handleSubmit}
        />

        {/* 流式停止按钮 */}
        {isLoading && (
          <button
            onClick={() => stop()}
            className="mt-2 text-sm text-gray-600 hover:text-gray-900"
          >
            停止生成
          </button>
        )}
      </div>
    </div>
  );
}
```

**关键点**:
- 整合 MessageList 和 InputBox
- 处理 OpenUI ActionEvent
- 错误处理和重试（reload）
- 流式停止（stop）
- Session ID 管理
- useChat hook完整集成

---

### Step 5: 更新流程页面使用ChatInterface

- [ ] **更新 `app/flows/[flowSlug]/page.tsx`**

```typescript
// app/flows/[flowSlug]/page.tsx
import { ChatInterface } from '@/components/chat/ChatInterface';

interface FlowPageProps {
  params: {
    flowSlug: string;
  };
}

export default function FlowPage({ params }: FlowPageProps) {
  const { flowSlug } = params;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-semibold text-gray-900">
            {flowSlug === 'pension-application' ? '养老金申请流程' : '业务流程'}
          </h1>
        </div>
      </header>

      {/* 聊天界面 */}
      <main className="flex-1 max-w-7xl mx-auto w-full">
        <ChatInterface flowSlug={flowSlug} />
      </main>
    </div>
  );
}
```

**简化**:
- 使用 ChatInterface 组件
- 减少页面代码复杂度
- 更清晰的职责分离

---

### Step 6: 测试组件功能

- [ ] **启动开发服务器**

```bash
bun run dev
```

- [ ] **访问流程页面**

```
http://localhost:3000/flows/pension-application
```

**验证**:
- MessageList正确渲染
- 用户消息样式正确
- 助手消息样式正确
- InputBox输入正常
- 发送按钮功能正常
- ChatInterface整体正常

---

### Step 7: 测试组件复用性

- [ ] **在其他页面使用ChatInterface**

假设创建测试页面：

```typescript
// app/test-chat/page.tsx
import { ChatInterface } from '@/components/chat/ChatInterface';

export default function TestChatPage() {
  return (
    <div className="min-h-screen">
      <ChatInterface flowSlug="test-flow" />
    </div>
  );
}
```

**验证**:
- 组件可复用
- Props传递正常
- 不同flowSlug正常工作

---

### Step 8: Commit

- [ ] **提交聊天界面组件**

```bash
git add components/chat/
git commit -m "feat: create ChatInterface components with MessageList and InputBox"
```

---

## 验收标准

Task 2完成验收：
- [ ] MessageList组件创建完成
- [ ] InputBox组件创建完成
- [ ] ChatInterface主组件创建完成
- [ ] OpenUI Renderer正确集成到MessageList
- [ ] ActionEvent处理正确
- [ ] 用户消息样式正确
- [ ] 助手消息样式正确
- [ ] 输入框功能正常
- [ ] 错误处理实现
- [ ] 流式停止功能实现
- [ ] 组件可复用
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 3: 集成OpenUI Renderer**

---

## 更新日志

- **2026-04-20**: 创建Task 2详细文档