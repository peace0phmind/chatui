# Task 5: 添加openuiChatLibrary使用说明

> **Task ID**: 05
> **Priority**: HIGH
> **Phase**: Phase 2（Phase 2开发前完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（组件库章节）
- **Modify**: `docs/superpowers/plans/phase4-openui-components.md`（Phase 4计划）

---

## Rationale

官方提供内置组件库，开发者可用于快速开始，无需立即自定义组件。

---

## Reference

- `docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md的组件注册章节添加两种使用方式说明**

在"组件注册（createLibrary）"章节前，添加新章节：

```markdown
## 组件库使用策略

### 两种使用方式

**方式1：使用官方内置库（快速开始）**

适用场景：Phase 1-2开发阶段，快速验证流程。

```typescript
import { openuiChatLibrary } from "@openuidev/react-ui/genui-lib";

<Renderer
  response={textContent}
  library={openuiChatLibrary}  // ← 使用官方内置库
  isStreaming={isStreaming}
  onAction={handleAction}
/>
```

**优点**：
- 无需自定义组件，快速开始开发
- 官方库包含常用组件（Stack、Card、TextContent、FormControl等）
- 适合快速验证流程设计和API集成

**限制**：
- 组件样式和布局由官方定义
- 无法添加业务特定组件（如IdentityForm、FileUploader）
- 适合Phase 1-2，Phase 3-4需切换到自定义库

---

**方式2：创建自定义组件库（业务定制）**

适用场景：Phase 3-4开发阶段，实现业务特定组件。

```typescript
import { createLibrary, defineComponent } from "@openuidev/react-lang";

const IdentityForm = defineComponent({
  name: "IdentityForm",
  props: z.object({
    fields: z.array(...),
  }),
  description: "身份验证表单组件",
  component: ({ props }) => <CustomForm {...props} />
});

const myLibrary = createLibrary({
  root: "Stack",
  components: [IdentityForm, FileUploader, BasicInfoForm],
});

<Renderer
  response={textContent}
  library={myLibrary}  // ← 使用自定义库
  isStreaming={isStreaming}
  onAction={handleAction}
/>
```

**优点**：
- 完全定制组件样式和交互
- 支持业务特定组件（IdentityForm、FileUploader）
- 符合项目设计规范和用户体验要求

**实施时机**：
- Phase 1-2：使用官方内置库，快速验证
- Phase 3-4：切换到自定义库，实现业务组件
- Phase 4任务：定义IdentityForm、FileUploader、BasicInfoForm组件

**迁移策略**：
1. Phase 1-2：使用openuiChatLibrary开发API和前端基础
2. Phase 3：开始定义自定义组件（逐步替换）
3. Phase 4：完全切换到自定义库

**相关文档**：`docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx`
```

- [ ] **Step 2: 更新Phase 4计划，明确组件定义时机**

找到Phase 4任务章节，更新说明：

```markdown
### Phase 4: OpenUI组件定义

**前置条件**：Phase 1-2使用官方内置库openuiChatLibrary快速验证流程。

**Phase 4任务**：
- Task 4.1：定义IdentityForm组件（替换官方FormControl）
- Task 4.2：定义FileUploader组件（官方库未提供）
- Task 4.3：定义BasicInfoForm组件（替换官方FormControl）
- Task 4.4：创建自定义library（包含root字段）
- Task 4.5：切换Renderer使用自定义library

**迁移验证**：
- 保留openuiChatLibrary作为fallback
- 测试自定义库渲染效果
- 确保组件props定义符合业务需求

**参考**：`docs/architecture/tech-stack.md` → "组件库使用策略"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/superpowers/plans/phase4-openui-components.md
git commit -m "docs: add openuiChatLibrary usage strategy

- Add two library usage approaches in tech-stack.md
- Document when to use official library vs custom library
- Add migration strategy from Phase 1-2 to Phase 3-4
- Update Phase 4 plan with explicit component definition tasks
- Based on official docs: openui-lang/examples/vercel-ai-chat.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证：
1. `docs/architecture/tech-stack.md`：检查是否添加了"组件库使用策略"章节
2. `docs/superpowers/plans/phase4-openui-components.md`：验证Phase 4任务更新
3. 确认两种使用方式说明完整且清晰
4. 检查迁移策略和实施时机说明

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`