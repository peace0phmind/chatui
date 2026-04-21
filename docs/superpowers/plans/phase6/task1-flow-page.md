# Task 1: 创建流程页面

**Files:**
- Create: `app/flows/[flowSlug]/page.tsx`（流程主页面）
- Reference: `docs/references/openui/chat/nextjs.mdx`（Renderer集成）
- Reference: `docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx`（useChat使用）
- Reference: `docs/specs/workflow.md`（用户交互流程）

---

## 目标

创建动态流程页面 `/flows/[flowSlug]`，实现AI对话界面和OpenUI Renderer集成。

---

## 实施步骤

### Step 1: 创建页面目录结构

- [ ] **创建流程页面目录**

```bash
mkdir -p app/flows/[flowSlug]
```

---

### Step 2: 创建流程页面主体组件

- [ ] **创建 `app/flows/[flowSlug]/page.tsx`**

```typescript
// app/flows/[flowSlug]/page.tsx
import { useChat } from 'ai/react';
import { Renderer } from '@openuidev/react-lang';
import { openuiChatLibrary } from '@/generated/openui-library';
import { useState, useEffect } from 'react';
import type { ActionEvent } from '@openuidev/react-lang';
import { BuiltinActionType } from '@openuidev/react-lang';
import { Loader2 } from 'lucide-react';

interface FlowPageProps {
  params: {
    flowSlug: string;
  };
}

export default function FlowPage({ params }: FlowPageProps) {
  const { flowSlug } = params;
  const [isStreaming, setIsStreaming] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');

  // 初始化sessionId（首次访问或恢复）
  useEffect(() => {
    // 从localStorage获取或生成sessionId
    const existingSessionId = localStorage.getItem(`session-${flowSlug}`);
    if (existingSessionId) {
      setSessionId(existingSessionId);
    } else {
      const newSessionId = `${flowSlug}-${Date.now()}`;
      setSessionId(newSessionId);
      localStorage.setItem(`session-${flowSlug}`, newSessionId);
    }
  }, [flowSlug]);

  // 初始化useChat hook
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error
  } = useChat({
    api: '/api/chat',
    body: {
      flowSlug,
      sessionId
    },
    onStart: () => setIsStreaming(true),
    onFinish: () => setIsStreaming(false),
    onError: (error) => {
      console.error('Chat error:', error);
      setIsStreaming(false);
    }
  });

  // 处理OpenUI Renderer的Action事件
  const handleAction = (event: ActionEvent) => {
    if (event.type === BuiltinActionType.ContinueConversation && event.humanFriendlyMessage) {
      // 用户在Renderer生成的UI中触发继续对话
      handleInputChange({
        target: { value: event.humanFriendlyMessage }
      } as React.ChangeEvent<HTMLInputElement>);
      handleSubmit(new Event('submit') as any);
    }
  };

  // 提取最后一条助手消息的文本内容
  const lastAssistantMessage = messages.filter(m => m.role === 'assistant').pop();
  const textContent = lastAssistantMessage?.parts
    ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    ?.map((p) => p.text)
    ?.join('') || '';

  // 渲染页面布局
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-semibold text-gray-900">
            {flowSlug === 'pension-application' ? '养老金申请流程' : '业务流程'}
          </h1>
          <p className="text-sm text-gray-500">
            Session ID: {sessionId}
          </p>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="flex-1 flex flex-col max-w-7xl mx-auto w-full px-4 py-6">
        {/* 消息历史区域 */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <p className="text-lg">开始您的对话</p>
              <p className="text-sm">例如："我想申请养老金"</p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'user' && (
                <div className="bg-blue-600 text-white px-4 py-2 rounded-lg max-w-[70%]">
                  {message.content}
                </div>
              )}

              {message.role === 'assistant' && (
                <div className="bg-white border px-6 py-4 rounded-lg shadow-sm max-w-[90%]">
                  {/* OpenUI渲染区域 */}
                  {textContent && (
                    <Renderer
                      response={textContent}
                      library={openuiChatLibrary}
                      isStreaming={isStreaming}
                      onAction={handleAction}
                    />
                  )}

                  {/* 流式加载指示器 */}
                  {isStreaming && !textContent && (
                    <div className="flex items-center gap-2 text-gray-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>正在生成界面...</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            <p className="font-semibold">发生错误</p>
            <p className="text-sm">{error.message}</p>
          </div>
        )}

        {/* 聊天输入框 */}
        <div className="bg-white border rounded-lg shadow-sm p-4">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="请输入您的需求..."
              disabled={isLoading}
              className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? '发送中...' : '发送'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
```

**关键点**:
- 使用 Next.js 16.2.4 的动态路由 `[flowSlug]`
- 正确集成 `useChat` hook（Vercel AI SDK）
- 正确提取 UIMessage parts 中的 text 内容
- 正确传递 Renderer props（response、library、isStreaming、onAction）
- 处理 ActionEvent（ContinueConversation事件）
- Session ID 管理（localStorage）
- 加载状态显示（Loader2图标）
- 错误处理和显示

---

### Step 3: 测试页面基本功能

- [ ] **启动开发服务器**

```bash
bun run dev
```

- [ ] **访问流程页面**

```
http://localhost:3000/flows/pension-application
```

**验证**:
- 页面正常渲染
- 显示流程标题
- 显示 Session ID
- 显示聊天输入框
- 输入消息可以发送（需等待Phase 5 API路由完成）

---

### Step 4: 验证Renderer集成

**前提**: Phase 4完成（OpenUI Library已生成）

- [ ] **检查Library导入**

```typescript
import { openuiChatLibrary } from '@/generated/openui-library';
```

确保导入路径正确。

- [ ] **测试Renderer渲染**

模拟场景：假设API返回消息：

```typescript
// 模拟LLM返回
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
- Renderer正确渲染表单
- 显示"姓名"输入框
- 表单可交互

---

### Step 5: 添加SSR支持（可选增强）

- [ ] **添加getServerSideProps**

```typescript
// app/flows/[flowSlug]/page.tsx
import { db } from '@/lib/database';

export async function getServerSideProps(context: any) {
  const { flowSlug } = context.params;
  const sessionId = context.req.cookies.sessionId;

  // 查询未完成的流程
  let flowData = null;
  if (sessionId) {
    flowData = await db.flowSession.findFirst({
      where: {
        sessionId,
        flowId: flowSlug,
        status: 'in-progress'
      },
      include: {
        flowData: true
      }
    });
  }

  return {
    props: {
      flowSlug,
      flowData: flowData || null
    }
  };
}
```

**说明**:
- SSR加载用户流程状态
- 支持中断后继续流程
- 需等待Phase 2数据库集成完成

---

### Step 6: 测试响应式布局

- [ ] **桌面端测试**

```
http://localhost:3000/flows/pension-application
```

**验证**:
- 导航栏居中显示（max-w-7xl）
- 消息区域宽度合适
- 输入框宽度合适

- [ ] **手机端测试**

Chrome DevTools → Toggle device toolbar → iPhone 12 Pro

**验证**:
- 页面自适应宽度
- 输入框宽度合适
- 消息显示正常

---

### Step 7: Commit

- [ ] **提交流程页面**

```bash
git add app/flows/[flowSlug]/page.tsx
git commit -m "feat: create flow page with OpenUI Renderer and Vercel AI SDK integration"
```

---

## 验收标准

Task 1完成验收：
- [ ] 流程页面创建完成 `app/flows/[flowSlug]/page.tsx`
- [ ] useChat hook正确集成
- [ ] OpenUI Renderer正确集成
- [ ] UIMessage parts提取逻辑正确
- [ ] ActionEvent处理逻辑正确
- [ ] Session ID管理实现
- [ ] 加载状态显示
- [ ] 错误处理实现
- [ ] 响应式布局良好
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 2: 创建聊天界面组件**

---

## 更新日志

- **2026-04-20**: 创建Task 1详细文档