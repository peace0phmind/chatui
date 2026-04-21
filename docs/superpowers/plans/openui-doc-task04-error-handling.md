# Task 4: 添加error处理机制说明

> **Task ID**: 04
> **Priority**: HIGH
> **Phase**: Phase 2（Phase 2开发前完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（Renderer章节）
- **Modify**: `docs/specs/workflow.md`（异常处理章节）

---

## Rationale

官方提供onError回调用于LLM自纠错循环，现有设计未说明。

---

## Reference

- `docs/references/openui/openui-lang/renderer.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md的Renderer章节添加onError说明**

在Renderer API说明部分，添加onError参数：

```markdown
### Renderer错误处理（onError）

**官方API**：Renderer提供`onError`回调用于处理OpenUI Lang解析错误。

**完整API签名**：

```typescript
<Renderer
  response={textContent}
  library={library}
  isStreaming={isLoading}
  onAction={handleAction}
  onError={(errors) => {        // ← 错误处理回调
    // errors: OpenUIError[]
    if (!errors.length) return;
    // 发送错误给LLM进行自纠错
    const msg = errors.map((e) =>
      `[${e.source}] ${e.statementId ? `"${e.statementId}": ` : ""}${e.message}`
    ).join("\n\n");
    sendToLLM(`Fix these errors:\n\n${msg}`);
  }}
/>
```

**官方错误类型**：

| Code | Description | Example |
|------|-------------|---------|
| `unknown-component` | Component name not in the library | LLM使用了未定义的组件 |
| `missing-required` | Required prop not provided | 缺少必填prop |
| `parse-failed` | Response produced no renderable root | 无法找到root statement |
| `parse-exception` | Parser crashed on malformed input | 语法错误 |

**错误处理流程**：
1. Renderer解析OpenUI Lang代码
2. 发现错误 → 调用onError回调
3. API将错误格式化为消息
4. 发送给LLM（追加到对话历史）
5. LLM重新生成修正后的OpenUI Lang
6. Renderer重新渲染

**LLM自纠错循环**：

```
User: 提交申请
  ↓
LLM: 输出OpenUI Lang
  ↓
Renderer: 解析 → 发现错误（unknown-component）
  ↓
onError: 格式化错误消息
  ↓
API: 发送错误给LLM: "Fix these errors: [unknown-component] 'UnknownForm' not found"
  ↓
LLM: 重新生成正确的OpenUI Lang
  ↓
Renderer: 成功渲染
```

**实现要点**：
- 错误消息必须清晰具体（包含statementId）
- 错误发送给LLM时使用明确的指令："Fix these errors"
- 自纠错循环最多3轮（避免无限循环）
- 超过3轮错误仍未修复 → 显示友好错误提示给用户

**相关文档**：`docs/references/openui/openui-lang/renderer.mdx`
```

- [ ] **Step 2: 在workflow.md的异常处理章节添加OpenUI Lang错误处理流程**

在"异常处理与错误恢复"章节，添加OpenUI Lang解析错误处理：

```markdown
### OpenUI Lang解析错误处理

**错误来源**：Renderer解析LLM输出的OpenUI Lang时发现错误。

**错误类型**（官方定义）：
- `unknown-component`：组件未定义
- `missing-required`：缺少必填props
- `parse-failed`：无法找到root
- `parse-exception`：语法错误

**处理流程**：

1. **错误捕获**：Renderer.onError回调触发
2. **错误格式化**：API将错误转换为清晰消息
3. **LLM自纠错**：发送错误消息给LLM，请求修正
4. **重试渲染**：LLM重新输出，Renderer重新渲染
5. **循环限制**：最多3轮自纠错，避免无限循环
6. **用户提示**：超过限制后显示友好错误提示

**代码示例**（API Route实现）：

```typescript
// app/api/chat/route.ts
import { OpenUIError } from "@openuidev/react-ui";

let retryCount = 0;
const MAX_RETRIES = 3;

function handleOpenUIErrors(errors: OpenUIError[]) {
  if (errors.length === 0) return;

  if (retryCount >= MAX_RETRIES) {
    // 超过限制，返回友好提示
    return {
      role: "assistant",
      content: "抱歉，系统遇到了技术问题，请稍后重试或联系客服。"
    };
  }

  retryCount++;

  // 格式化错误消息
  const errorMsg = errors.map((e) =>
    `[${e.source}] ${e.statementId ? `"${e.statementId}": ` : ""}${e.message}`
  ).join("\n\n");

  // 发送给LLM进行自纠错
  return {
    role: "user",
    content: `Fix these errors in your OpenUI Lang output:\n\n${errorMsg}`
  };
}
```

**用户体验设计**：
- 自纠错期间不显示错误给用户（避免干扰）
- 超过限制后显示友好提示："遇到技术问题，请稍后重试"
- 不暴露技术细节给用户（如OpenUI Lang错误码）
- 记录错误到日志系统（用于调试和改进Prompt）

**相关文档**：`docs/architecture/tech-stack.md` → "Renderer错误处理"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/workflow.md
git commit -m "docs: add OpenUI Lang error handling mechanism

- Add onError callback documentation in tech-stack.md Renderer section
- Document official error types (unknown-component, missing-required, etc.)
- Add LLM self-correction loop flow diagram
- Add error handling process in workflow.md
- Provide API route implementation example
- Define retry limits and user-friendly fallback
- Based on official docs: openui-lang/renderer.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证：
1. `docs/architecture/tech-stack.md`：检查是否添加了"Renderer错误处理"章节
2. `docs/specs/workflow.md`：检查是否添加了"OpenUI Lang解析错误处理"章节
3. 验证错误类型表格、处理流程图正确性
4. 确认代码示例完整且格式正确

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`