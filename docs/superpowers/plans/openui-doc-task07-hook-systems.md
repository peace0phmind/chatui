# Task 7: 区分两种hook体系

> **Task ID**: 07
> **Priority**: HIGH
> **Phase**: Phase 2（Phase 2开发前完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（Vercel AI SDK章节）

---

## Rationale

项目使用Vercel AI SDK的useChat + OpenUI Renderer，需明确区分两种hook体系使用场景。

---

## Reference

- `docs/references/openui/chat/hooks.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md的Vercel AI SDK章节添加hook体系对比说明**

在"Vercel AI SDK"章节的"Chat Hooks"部分后，添加：

```markdown
### Hook体系对比与选择

**项目使用**：Vercel AI SDK `useChat` + OpenUI `Renderer`（推荐组合）

---

**两种hook体系**：

| Hook | 来源 | 职责 | 适用场景 |
|------|------|------|---------|
| `useChat` | Vercel AI SDK (`@ai-sdk/react`) | LLM对话管理 | 项目使用 ✓ |
| `useThread` | OpenUI (`@openuidev/react-headless`) | OpenUI Chat状态 | 不使用 ✗ |

---

**推荐组合（项目使用）**：

```typescript
// 组合1：useChat + Renderer（推荐，项目使用）
import { useChat } from "@ai-sdk/react";

function ChatPage() {
  const { messages, input, handleSubmit } = useChat({
    api: "/api/chat",
  });

  const lastMessage = messages[messages.length - 1];

  return (
    <div>
      {/* 对话历史 */}
      {messages.map((m) => (
        <div key={m.id}>{m.content}</div>
      ))}

      {/* OpenUI Renderer渲染最新LLM输出 */}
      <Renderer
        response={lastMessage?.content}
        library={library}
        isStreaming={lastMessage?.role === "assistant" && !lastMessage?.finished}
        onAction={handleAction}
      />

      {/* 用户输入 */}
      <form onSubmit={handleSubmit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">发送</button>
      </form>
    </div>
  );
}
```

**优点**：
- useChat管理完整对话流（历史、输入、提交）
- Renderer专注渲染LLM输出的OpenUI Lang
- 职责清晰分离（对话管理 vs UI渲染）
- 符合项目架构设计

---

**不推荐组合（OpenUI headless hooks）**：

```typescript
// 组合2：OpenUI headless hooks（不使用，自定义Chat UI）
import { ChatProvider, useThread } from "@openuidev/react-headless";

function CustomChat() {
  const { thread, sendMessage } = useThread();

  return (
    <div>
      {thread.messages.map((m) => (
        <div key={m.id}>{m.content}</div>
      ))}
      {/* 需要自己实现UI组件，不使用Renderer */}
    </div>
  );
}
```

**不使用原因**：
- OpenUI headless hooks用于完全自定义Chat UI（不使用Renderer）
- 项目使用Renderer渲染，无需headless hooks
- Vercel AI SDK的useChat功能更完善（对话管理、流式处理）

---

**明确使用场景**：

| 场景 | 推荐方案 |
|------|---------|
| **标准Chat + OpenUI渲染** | useChat + Renderer（项目使用 ✓） |
| **完全自定义Chat UI** | OpenUI headless hooks（不使用 ✗） |
| **混合场景** | useChat + Renderer（推荐） |

**相关文档**：`docs/references/openui/chat/hooks.mdx`
```

- [ ] **Step 2: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md
git commit -m "docs: clarify hook system usage: useChat vs useThread

- Add hook system comparison table in tech-stack.md
- Document recommended combination: useChat + Renderer
- Explain why not use OpenUI headless hooks
- Provide usage scenarios table
- Based on official docs: openui/chat/hooks.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证：
1. `docs/architecture/tech-stack.md`：检查是否添加了"Hook体系对比与选择"章节
2. 验证hook体系对比表格完整性
3. 确认推荐组合代码示例正确
4. 检查使用场景表格清晰度

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`