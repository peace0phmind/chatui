# Phase 6: 前端页面开发 - 实施计划

> **状态**: ⏳ Pending（等待执行）
> **依赖**: Phase 5完成
> **预计用时**: 2-3天

---

## Phase目标

创建Next.js前端页面和React组件，集成OpenUI Renderer，实现完整的用户界面。

---

## 主要任务

### Task 1: 创建流程页面

**目标**: 动态流程页面 `/flows/[flowSlug]`

**页面功能**:
- [ ] SSR加载流程状态
- [ ] 获取或创建sessionId
- [ ] 初始化useChat hook
- [ ] 初始化OpenUI Renderer
- [ ] 处理中断后继续流程

**文件**:
- `app/flows/[flowSlug]/page.tsx`

**核心代码**:
```typescript
import { useChat } from 'ai/react';
import { Renderer } from '@openuidev/react-lang';
import { chatuiLibrary } from '@/lib/openui-library';
import systemPrompt from '@/generated/system-prompt.txt';

export default function FlowPage({ params }) {
  const { messages, input, handleSubmit, setInput, isLoading } = useChat({
    api: '/api/chat',
    body: { systemPrompt }
  });

  // 提取最后一条助手消息的文本内容
  const lastAssistantMessage = messages.filter(m => m.role === "assistant").pop();
  const textContent = lastAssistantMessage?.parts
    ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
    ?.map((p) => p.text)
    ?.join("") || "";

  return (
    <div className="flex flex-col h-screen">
      {/* OpenUI渲染区域 */}
      <div className="flex-1 p-4">
        {textContent && (
          <Renderer
            response={textContent}
            library={chatuiLibrary}
            isStreaming={isLoading}
            onAction={handleAction}
          />
        )}
      </div>

      {/* 聊天输入框 */}
      <form onSubmit={handleSubmit} className="p-4 border-t">
        <input value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">发送</button>
      </form>
    </div>
  );
}
```

---

### Task 2: 创建聊天界面组件

**目标**: 聊天UI组件（消息显示 + 输入框）

**组件设计**:
- [ ] 消息列表显示
- [ ] 用户消息样式
- [ ] AI消息样式（包含OpenUI渲染）
- [ ] 输入框和提交按钮
- [ ] 加载状态显示
- [ ] 响应式布局（手机/桌面）

**文件**:
- `components/chat/ChatInterface.tsx`
- `components/chat/MessageList.tsx`
- `components/chat/InputBox.tsx`

---

### Task 3: 集成OpenUI Renderer

**目标**: 正确集成OpenUI Renderer渲染AI生成的UI

**集成要点**:
- [ ] 提取UIMessage parts中的text内容
- [ ] 传递正确的props（response、library、isStreaming、onAction）
- [ ] 处理onAction事件（用户交互）
- [ ] 处理ContinueConversation事件（自动提交）
- [ ] 流式渲染支持

**参考**:
- docs/references/openui/chat/nextjs.mdx
- docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx

---

### Task 4: 创建首页和历史记录页面

**目标**: 非核心页面开发

**页面清单**:
- [ ] 首页 `app/page.tsx`
  - 流程列表展示
  - 流程卡片设计
  - 快速入口

- [ ] 历史记录页面 `app/history/page.tsx`
  - 用户流程历史列表
  - 流程状态展示
  - 继续流程入口

---

### Task 5: 双端适配（手机/桌面）

**目标**: UI同时适配手机和桌面

**适配要点**:
- [ ] 响应式布局设计
- [ ] 手机端优化（输入框大小、按钮位置）
- [ ] 桌面端优化（布局宽度、侧边栏）
- [ ] 使用Tailwind CSS响应式类
- [ ] 测试手机模拟器和桌面浏览器

---

## 页面清单

| 页面路径 | 用途 | 核心功能 |
|---------|------|---------|
| / | 首页 | 流程列表、快速入口 |
| /flows/[flowSlug] | 流程页面 | AI对话、OpenUI渲染 |
| /history | 历史记录 | 流程历史、继续流程 |

---

## 技术要点

### OpenUI Renderer集成

**核心要点**:
- response: 提取text内容（不是整个UIMessage）
- library: 导入生成的Library对象
- isStreaming: isLoading状态
- onAction: 处理用户交互事件

**UIMessage parts提取**:
```typescript
const textContent = message.parts
  ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
  ?.map((p) => p.text)
  ?.join("") || "";
```

### Vercel AI SDK useChat

**关键配置**:
- api: '/api/chat'
- body: { systemPrompt }
- onFinish: 流式完成回调
- onError: 错误处理

### Next.js SSR/CSR

- 使用getServerSideProps进行SSR
- sessionId管理和首次访问处理
- 加载未完成流程状态

---

## 依赖关系

**输入依赖**:
- Phase 5完成（API路由已实现）
- Phase 4完成（OpenUI Library和System Prompt已生成）
- docs/specs/workflow.md（用户交互流程）
- docs/specs/session-management.md（sessionId处理）

**输出成果**:
- 流程页面 `/flows/[flowSlug]`
- 聊天界面组件
- OpenUI Renderer集成代码
- 首页和历史记录页面
- 双端适配UI

---

## 验收标准

Phase 6完成验收：
- [ ] 流程页面创建完成并可访问
- [ ] 聊天界面组件完成
- [ ] OpenUI Renderer正确集成
- [ ] 可以进行AI对话并获得响应
- [ ] AI生成的UI可以正确渲染
- [ ] 用户可以与渲染的UI交互
- [ ] 首页和历史记录页面完成
- [ ] 手机和桌面双端适配良好
- [ ] Git提交所有更改

---

## Git提交规划

预期commits：
1. `feat: create flow page with OpenUI Renderer integration`
2. `feat: create ChatInterface component`
3. `feat: implement OpenUI Renderer integration with Vercel AI SDK`
4. `feat: create homepage with flow list`
5. `feat: create history page`
6. `feat: implement responsive layout for mobile and desktop`
7. `test: add frontend component tests`

---

## 下一步

完成后进入 **Phase 7: Session管理实现**

---

## 更新日志

- **2026-04-20**: 创建Phase 6实施计划文档