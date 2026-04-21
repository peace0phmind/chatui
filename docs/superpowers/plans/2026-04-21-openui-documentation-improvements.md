# OpenUI设计文档完善实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 根据OpenUI官方文档评估结果，修复现有设计文档中的关键遗漏和错误，确保后续Phase开发符合最佳实践。

**Architecture:** 按优先级组织文档更新任务：CRITICAL → HIGH → MEDIUM → LOW，每个任务对应单个文件修改，确保文档变更原子化、可验证。

**Tech Stack:** Markdown文档系统，OpenUI官方文档作为参考依据（docs/references/openui/目录下67个文件）

---

## 评估报告关键结论

### 需要修复的问题分类

| 优先级 | 问题数量 | 影响 |
|--------|---------|------|
| **CRITICAL** | 2 | 组件无法渲染、完全不渲染 |
| **HIGH** | 5 | LLM输出错误、调试困难、增加开发成本 |
| **MEDIUM** | 3 | Prompt冗长、无法自定义、混淆使用场景 |
| **LOW** | 2 | 暂不影响核心功能 |

### 涉及文件清单

| 文件路径 | 需要更新的内容 | 优先级 |
|---------|--------------|--------|
| docs/architecture/tech-stack.md | CSS导入、root字段、onError、componentGroups、Query/Mutation、两种hook体系 | CRITICAL/HIGH/MEDIUM |
| docs/specs/workflow.md | OpenUI Lang语法修正、error处理流程 | HIGH |
| docs/specs/markdown-config-spec.md | root组件定义、PromptOptions定义 | CRITICAL/MEDIUM |
| docs/specs/data-model.md | toolProvider与Query/Mutation配合说明 | HIGH |

---

## Phase 1: CRITICAL问题修复（立即完成）

### Task 1: 添加OpenUI CSS导入说明

**Files:**
- Modify: `docs/architecture/tech-stack.md`（OpenUI章节）

**Rationale:** 官方文档明确要求导入CSS，否则组件无法正确渲染。

**Reference:** `docs/references/openui/chat/installation.mdx`

- [ ] **Step 1: 在tech-stack.md的"OpenUI（渲染层）"章节添加CSS导入子章节**

在"OpenUI（渲染层）"章节的"核心职责"部分后，添加新的子章节：

```markdown
### CSS导入配置

**官方要求**：必须在root layout导入OpenUI CSS文件，否则组件无法正确渲染。

**配置方式**：

```tsx
// app/layout.tsx (root layout)
import "@openuidev/react-ui/components.css";  // OpenUI组件样式
import "@openuidev/react-ui/styles/index.css"; // OpenUI主题样式
import "./globals.css";                       // 项目自定义样式（保留）
```

**注意事项**：
- 导入顺序：先OpenUI CSS，后项目CSS（确保项目样式可覆盖）
- components.css：组件基础样式（布局、间距）
- styles/index.css：主题系统（颜色、字体、暗色模式）

**相关文档**：`docs/references/openui/chat/installation.mdx`
```

- [ ] **Step 2: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md
git commit -m "docs: add OpenUI CSS import configuration in tech-stack.md

- Add CSS import section in OpenUI chapter
- Explain import order and file responsibilities
- Based on official docs: openui/chat/installation.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 2: 添加root组件约束说明

**Files:**
- Modify: `docs/architecture/tech-stack.md`（createLibrary章节）
- Modify: `docs/specs/markdown-config-spec.md`（Markdown配置格式章节）

**Rationale:** 官方规范："If missing, nothing renders" - root字段必须明确定义。

**Reference:** `docs/references/openui/openui-lang/defining-components.mdx`

- [ ] **Step 1: 在tech-stack.md的createLibrary章节添加root字段说明**

找到"组件注册（createLibrary）"章节，在示例代码后添加root字段说明：

```markdown
### root字段约束（CRITICAL）

**官方规范**：`root`字段指定LLM必须使用的入口组件，缺失会导致完全不渲染。

**正确配置示例**：

```typescript
// 方式1：对象形式（推荐，明确指定root）
const myLibrary = createLibrary({
  root: "Stack",  // ← LLM输出的入口组件
  components: [
    IdentityForm,
    FileUploader,
    BasicInfoForm,
  ]
});

// 方式2：数组形式（隐式root，不推荐）
const myLibrary = createLibrary([
  IdentityForm,
  FileUploader,
]); // ← 无root字段，可能导致渲染失败
```

**root字段原理**：
- Prompt告诉LLM："every program must define root = Stack(...)"
- LLM输出必须以`root = Component(...)`开头
- Renderer解析时查找root statement作为渲染入口
- **如果root缺失，Renderer无法找到渲染起点 → UI完全不显示**

**组件选择原则**：
- 使用容器组件作为root（如Stack、Card）
- 不使用单一表单组件（如IdentityForm）
- root组件应能包含多个子组件（支持复合UI）

**相关文档**：`docs/references/openui/openui-lang/defining-components.mdx`
```

- [ ] **Step 2: 在markdown-config-spec.md添加root组件定义要求**

在"Markdown配置格式"章节的"元信息"部分，添加root字段定义：

```markdown
### root组件定义（必填）

**字段名**：`rootComponent`

**说明**：指定流程的入口组件（LLM输出的root statement）。

**必填原因**：OpenUI官方规范要求，缺失会导致Renderer无法渲染。

**配置示例**：

```markdown
---
flowId: pension-application
flowName: 养老金申请流程
rootComponent: Stack  # ← 必填：入口组件名称
---

## Stage 1: 身份验证
...
```

**rootComponent选择规则**：
- 必须是容器组件（Stack、Card）
- 必须在组件库中已定义
- 不使用单一表单组件作为root

**错误示例**：
```markdown
---
rootComponent: IdentityForm  # ✗ 错误：单一表单无法包含子组件
---
```

**Markdown解析器职责**：
- 提取rootComponent字段
- 生成配置时包含在createLibrary的root字段
- 验证rootComponent是否在组件库中存在

**相关文档**：`docs/architecture/tech-stack.md` → "root字段约束"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/markdown-config-spec.md
git commit -m "docs: add root component constraint documentation

- Add root field explanation in tech-stack.md createLibrary section
- Explain root field principle and component selection rules
- Add rootComponent definition in markdown-config-spec.md
- Document why root is mandatory (nothing renders if missing)
- Based on official docs: openui/defining-components.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Phase 2: HIGH问题修复（Phase 2开发前完成）

### Task 3: 修正OpenUI Lang语法理解偏差

**Files:**
- Modify: `docs/specs/workflow.md`（LLM输出示例章节）

**Rationale:** 现有示例使用错误的XML风格语法，需修正为官方assignment statement语法。

**Reference:** `docs/references/openui/openui-lang/specification-v05.mdx`

- [ ] **Step 1: 在workflow.md添加OpenUI Lang语法说明章节**

在"工作流程设计"章节前，添加新章节：

```markdown
## OpenUI Lang语法规范

**官方定义**：OpenUI Lang是assignment statements（赋值语句），不是XML/HTML标签。

**语法格式**：

```text
identifier = Expression
```

**核心规则**（来自官方specification-v05.mdx）：
- 每行一个statement（赋值语句）
- 使用positional arguments（位置参数），不支持命名参数
- 必须定义root statement作为入口
- 组件调用格式：`ComponentName([arg1, arg2, ...])`

**正确示例**：

```text
// OpenUI Lang正确语法（赋值语句风格）
root = Stack([titleSection, formSection])
titleSection = TextContent("养老金申请", "large-heavy")
formSection = Card([identityForm, basicInfoForm])
identityForm = IdentityForm([nameField, idField])
nameField = FormControl("姓名", Input($name))
idField = FormControl("身份证号", Input($idNumber))
```

**错误示例（常见误解）**：

```xml
<!-- ✗ 错误：这是XML/HTML风格，不是OpenUI Lang -->
<IdentityForm>
  <Field name="name" label="姓名" required />
  <Field name="idNumber" label="身份证号" />
</IdentityForm>
```

**语法要点对比**：

| OpenUI Lang特性 | XML/HTML风格 | 正确性 |
|----------------|-------------|--------|
| 每行一个statement | 标签嵌套 | OpenUI Lang正确 |
| Positional arguments | Named attributes | OpenUI Lang正确 |
| `root = Stack([...])` | `<Stack>...</Stack>` | OpenUI Lang正确 |
| `FormControl("姓名", Input($name))` | `<Field label="姓名">` | OpenUI Lang正确 |

**相关文档**：
- `docs/references/openui/openui-lang/specification-v05.mdx`（完整语法规范）
- `docs/references/openui/openui-lang/renderer.mdx`（Renderer解析原理）
```

- [ ] **Step 2: 修正workflow.md中所有LLM输出示例**

找到"用户对话流程"章节的"LLM输出"部分，修正示例：

**修正前（错误）**：
```markdown
### LLM输出（生成OpenUI Lang）

LLM接收用户消息后，输出OpenUI Lang代码：

```xml
<IdentityForm>
  <Field name="name" label="姓名" required />
  <Field name="idNumber" label="身份证号" pattern="\d{18}" />
</IdentityForm>
```
```

**修正后（正确）**：
```markdown
### LLM输出（生成OpenUI Lang）

LLM接收用户消息后，输出OpenUI Lang代码（assignment statements格式）：

```text
root = IdentityForm([nameField, idNumberField])
nameField = FormControl("姓名", Input($name))
idNumberField = FormControl("身份证号", Input($idNumber), {pattern: "\\d{18}"})
```

**输出特点**：
- 每行一个赋值语句：`identifier = Expression`
- 使用root statement作为入口：`root = ...`
- 组件调用使用位置参数：`FormControl("姓名", Input($name))`
- Props使用对象字面量：`{pattern: "\\d{18}"}`

**注意**：这是OpenUI Lang标准语法，不是XML标签。详见"OpenUI Lang语法规范"章节。
```

- [ ] **Step 3: 修正数据流转章节的OpenUI Lang示例**

在"数据流转与状态管理"章节，修正OpenUI Lang示例：

```markdown
### OpenUI Lang数据绑定

**用户输入绑定**：

```text
root = IdentityForm([nameInput, idInput])
nameInput = Input($name)        # ← $name绑定到用户输入变量
idInput = Input($idNumber)      # ← $idNumber绑定到用户输入变量
```

**变量作用域**：
- `$`符号表示用户输入变量
- Renderer自动提取变量值，通过`onAction`回调返回
- API收到用户提交后，将变量值存储到Session.data
```

- [ ] **Step 4: Commit文档更新**

```bash
git add docs/specs/workflow.md
git commit -m "docs: fix OpenUI Lang syntax examples in workflow.md

- Add OpenUI Lang syntax specification chapter
- Correct all LLM output examples from XML-style to assignment statements
- Fix data binding examples with correct syntax
- Explain root statement and positional arguments
- Based on official spec: openui-lang/specification-v05.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 4: 添加error处理机制说明

**Files:**
- Modify: `docs/architecture/tech-stack.md`（Renderer章节）
- Modify: `docs/specs/workflow.md`（异常处理章节）

**Rationale:** 官方提供onError回调用于LLM自纠错循环，现有设计未说明。

**Reference:** `docs/references/openui/openui-lang/renderer.mdx`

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

### Task 5: 添加openuiChatLibrary使用说明

**Files:**
- Modify: `docs/architecture/tech-stack.md`（组件库章节）

**Rationale:** 官方提供内置组件库，开发者可用于快速开始，无需立即自定义组件。

**Reference:** `docs/references/openui/openui-lang/examples/vercel-ai-chat.mdx`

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

### Task 6: 添加Query/Mutation集成说明

**Files:**
- Modify: `docs/architecture/tech-stack.md`（数据获取章节）
- Modify: `docs/specs/data-model.md`（API配合章节）

**Rationale:** OpenUI提供Query/Mutation数据获取机制，现有设计未说明是否需要使用。

**Reference:** `docs/references/openui/openui-lang/specification-v05.mdx`

- [ ] **Step 1: 在tech-stack.md添加Query/Mutation评估章节**

在"Vercel AI SDK"章节后，添加新章节：

```markdown
## Query/Mutation数据获取评估

### OpenUI官方数据获取机制

**官方规范**：OpenUI Lang提供Query和Mutation语句用于数据获取。

**语法格式**：

```text
// Query（读取数据）
data = Query("tool_name", {arg: value}, {rows: []}, 30)

// Mutation（写入数据）
result = Mutation("tool_name", {title: $title})
```

**官方要求**：
- Query/Mutation必须是top-level statements（不能inline）
- Renderer需要`toolProvider` prop执行工具调用
- toolProvider可以是MCP client或function map

---

### 是否使用Query/Mutation的决策

**评估结论**：当前设计**不使用**Query/Mutation，原因如下：

1. **架构设计已明确职责**：
   - OpenUI：渲染UI组件（不含数据获取逻辑）
   - Vercel AI SDK：管理LLM对话流
   - API Routes：处理业务逻辑和数据存储
   - 数据获取由API Routes和前端页面负责

2. **数据流设计已完善**：
   - Session.data存储用户输入（不需要Query读取）
   - API routes写入数据库（不需要Mutation写入）
   - 数据流转：用户输入 → Session → API → Database

3. **避免职责混淆**：
   - OpenUI Renderer职责单一：渲染组件
   - 数据获取逻辑集中在API routes
   - 符合分层架构原则（Presentation层不含数据访问）

4. **官方推荐实践**：
   - Query/Mutation用于数据密集型应用（如数据表格、实时更新）
   - 当前应用是表单流程（用户输入驱动），不适合Query/Mutation

---

### 如果未来需要Query/Mutation

**适用场景**：
- 需要LLM直接查询数据库（如："查询用户历史申请记录"）
- 需要LLM调用外部API获取数据（如："查询天气数据"）
- 需要LLM动态写入数据（如："保存草稿"）

**实现方式**（如果未来启用）：

```typescript
// toolProvider配置
<Renderer
  response={textContent}
  library={library}
  toolProvider={{
    tools: {
      "query-application-history": async ({ userId }) => {
        const history = await prisma.application.findMany({
          where: { userId }
        });
        return { rows: history };
      },
      "save-draft": async ({ data }) => {
        await prisma.session.update({
          where: { id: sessionId },
          data: { draftData: data }
        });
        return { success: true };
      }
    }
  }}
/>
```

**当前决策**：Phase 1-8不使用Query/Mutation，保持架构简洁。

**相关文档**：`docs/references/openui/openui-lang/specification-v05.mdx`
```

- [ ] **Step 2: 在data-model.md添加API Routes与数据获取说明**

在"数据流转"章节后，添加：

```markdown
### 数据获取职责明确

**设计原则**：OpenUI Renderer不负责数据获取，由API Routes和前端页面负责。

**职责分配**：

| 层级 | 数据职责 | 不负责 |
|------|---------|--------|
| **OpenUI Renderer** | 渲染UI组件 | ✗ 数据获取、数据存储 |
| **Vercel AI SDK** | LLM对话管理 | ✗ 数据访问 |
| **API Routes** | 业务逻辑、数据存储 | ✗ UI渲染 |
| **前端页面** | 页面状态、数据展示 | ✗ LLM调用 |

**数据流转路径**：

```
用户输入（UI）
  ↓
onAction回调（前端）
  ↓
API route: /api/flow/[flowId]/submit
  ↓
Session.data存储
  ↓
Database写入（Prisma）
```

**不使用OpenUI Query/Mutation的原因**：
- 避免Renderer职责过重（渲染+数据获取）
- 数据逻辑集中在API routes（便于测试和维护）
- 符合分层架构原则（Presentation层不含数据访问）

详见：`docs/architecture/tech-stack.md` → "Query/Mutation数据获取评估"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/data-model.md
git commit -m "docs: add Query/Mutation evaluation and decision

- Add Query/Mutation syntax explanation in tech-stack.md
- Document decision: not use Query/Mutation in Phase 1-8
- Explain architecture rationale (separation of concerns)
- Provide future implementation example if needed
- Add data fetching responsibility table in data-model.md
- Based on official docs: openui-lang/specification-v05.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 7: 区分两种hook体系

**Files:**
- Modify: `docs/architecture/tech-stack.md`（Vercel AI SDK章节）

**Rationale:** 项目使用Vercel AI SDK的useChat + OpenUI Renderer，需明确区分两种hook体系使用场景。

**Reference:** `docs/references/openui/chat/hooks.mdx`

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

## Phase 3: MEDIUM问题修复（Phase 3-4开发前完成）

### Task 8: 添加componentGroups功能说明

**Files:**
- Modify: `docs/architecture/tech-stack.md`（createLibrary章节）
- Modify: `docs/specs/markdown-config-spec.md`（Markdown元信息章节）

**Rationale:** componentGroups优化Prompt生成，帮助LLM快速定位组件，现有设计未提及。

**Reference:** `docs/references/openui/openui-lang/defining-components.mdx`

- [ ] **Step 1: 在tech-stack.md的createLibrary章节添加componentGroups说明**

在"root字段约束"章节后，添加：

```markdown
### componentGroups（Prompt优化）

**官方功能**：将组件分组，生成结构化System Prompt。

**官方优势**：
- "organize the generated system prompt into named sections"
- "helps the LLM locate relevant components quickly"
- "notes provide usage hints and constraints"

**配置示例**：

```typescript
const myLibrary = createLibrary({
  root: "Stack",
  components: [
    Stack,
    Card,
    TextContent,
    IdentityForm,
    FileUploader,
    FormControl,
    Input,
    Button,
  ],
  componentGroups: [
    {
      name: "Layout",
      components: ["Stack", "Card"],
      notes: [
        "- Use Stack for vertical layout",
        "- Use Card for section containers",
      ]
    },
    {
      name: "Forms",
      components: ["IdentityForm", "FormControl", "Input", "Button"],
      notes: [
        "- Define EACH FormControl as its own reference for progressive streaming.",
        "- NEVER nest Form inside Form.",
        "- Use Button for form submission."
      ]
    },
    {
      name: "Content",
      components: ["TextContent"],
      notes: [
        "- Use TextContent for headings and instructions",
      ]
    },
    {
      name: "Upload",
      components: ["FileUploader"],
      notes: [
        "- Use FileUploader for document uploads",
        "- Supported formats: PDF, JPG, PNG",
      ]
    }
  ],
});
```

**生成的Prompt效果**（结构化）：

```text
# Layout Components

Available: Stack, Card

Rules:
- Use Stack for vertical layout
- Use Card for section containers

# Forms Components

Available: IdentityForm, FormControl, Input, Button

Rules:
- Define EACH FormControl as its own reference for progressive streaming.
- NEVER nest Form inside Form.
- Use Button for form submission.

... (other groups)
```

**notes字段重要性**：
- 提供使用约束（如"NEVER nest Form inside Form"）
- 提示最佳实践（如"EACH FormControl as its own reference"）
- 减少LLM输出错误（通过明确约束）

**相关文档**：`docs/references/openui/openui-lang/defining-components.mdx`
```

- [ ] **Step 2: 在markdown-config-spec.md添加componentGroups配置说明**

在"Markdown元信息"章节，添加：

```markdown
### componentGroups配置（可选）

**字段名**：`componentGroups`

**说明**：定义组件分组，优化System Prompt结构。

**配置示例**：

```markdown
---
flowId: pension-application
flowName: 养老金申请流程
rootComponent: Stack
componentGroups:
  Layout:
    components: [Stack, Card]
    notes:
      - Use Stack for vertical layout
      - Use Card for section containers
  Forms:
    components: [IdentityForm, FormControl, Input, Button]
    notes:
      - Define EACH FormControl as its own reference
      - NEVER nest Form inside Form
---
```

**Markdown解析器职责**：
- 提取componentGroups元信息
- 转换为createLibrary的componentGroups参数
- 生成结构化Prompt（按分组组织）

**如果不配置componentGroups**：
- Prompt生成时组件列表扁平化（无分组）
- LLM可能难以快速定位相关组件
- 缺少使用约束提示（可能输出错误嵌套）

**最佳实践**：
- 至少定义3-4个分组（Layout、Forms、Content、Upload）
- 每个分组添加notes（使用约束和最佳实践）
- 组件数量较多时必须使用componentGroups（超过10个组件）

**相关文档**：`docs/architecture/tech-stack.md` → "componentGroups"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/markdown-config-spec.md
git commit -m "docs: add componentGroups configuration documentation

- Add componentGroups explanation in tech-stack.md
- Document benefits: structured prompt, quick component location
- Provide example with Layout, Forms, Content, Upload groups
- Add componentGroups config in markdown-config-spec.md
- Document parser responsibility to generate groups
- Based on official docs: openui-lang/defining-components.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 9: 添加PromptOptions说明

**Files:**
- Modify: `docs/architecture/tech-stack.md`（System Prompt生成章节）
- Modify: `docs/specs/markdown-config-spec.md`（Markdown元信息章节）

**Rationale:** PromptOptions允许自定义Prompt生成，添加业务特定规则和示例。

**Reference:** `docs/references/openui/openui-lang/defining-components.mdx`

- [ ] **Step 1: 在tech-stack.md的System Prompt生成章节添加PromptOptions说明**

在"System Prompt生成策略"章节，扩展PromptOptions说明：

```markdown
### PromptOptions自定义

**官方API**：PromptOptions用于自定义System Prompt生成。

**完整API签名**：

```typescript
import type { PromptOptions } from "@openuidev/react-lang";

const options: PromptOptions = {
  preamble: "You are an assistant that outputs only OpenUI Lang.",  // 前言
  additionalRules: [                                                 // 额外规则
    "Always use Card as the root for chat responses.",
    "NEVER nest Form inside Form.",
    "Use TextContent for instructions before forms.",
  ],
  examples: [                                                        // 使用示例
    `root = Stack([title, form])
title = TextContent("养老金申请", "large-heavy")
form = IdentityForm([nameField])
nameField = FormControl("姓名", Input($name))`,
  ],
};

const systemPrompt = library.prompt(options);
```

**PromptOptions字段**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `preamble` | `string` | Prompt开头的前言（定义LLM角色） |
| `additionalRules` | `string[]` | 额外规则（业务特定约束） |
| `examples` | `string[]` | OpenUI Lang示例（引导LLM输出格式） |

**生成的Prompt结构**：

```text
{preamble}

# Components
{componentGroups生成的组件说明}

# Rules
{defaultRules}
{additionalRules}

# Examples
{examples}
```

**使用场景**：
- 添加业务特定规则（如"使用TextContent提供表单说明"）
- 提供OpenUI Lang示例（引导LLM正确输出格式）
- 定义LLM角色（如"养老金申请助手"）

**相关文档**：`docs/references/openui/openui-lang/defining-components.mdx`
```

- [ ] **Step 2: 在markdown-config-spec.md添加PromptOptions配置**

在"Markdown元信息"章节，添加：

```markdown
### PromptOptions配置（可选）

**字段名**：`promptOptions`

**说明**：自定义System Prompt生成，添加业务特定规则和示例。

**配置示例**：

```markdown
---
flowId: pension-application
flowName: 养老金申请流程
rootComponent: Stack
promptOptions:
  preamble: "你是养老金申请助手，只输出OpenUI Lang代码。"
  additionalRules:
    - Always use TextContent to explain form requirements
    - Use Card for each form section
    - Never ask for sensitive information twice
  examples:
    - |
      root = Stack([title, instruction, form])
      title = TextContent("养老金申请", "large-heavy")
      instruction = TextContent("请填写以下信息", "medium")
      form = IdentityForm([nameField])
      nameField = FormControl("姓名", Input($name))
---
```

**Markdown解析器职责**：
- 提取promptOptions元信息
- 转换为PromptOptions对象
- 传递给library.prompt(options)生成System Prompt

**如果不配置promptOptions**：
- 使用默认preamble："You are an assistant..."
- 使用默认rules（OpenUI官方规则）
- 无examples（可能影响LLM输出质量）

**最佳实践**：
- preamble定义明确的LLM角色（业务场景）
- additionalRules添加关键约束（如"Never ask twice"）
- examples提供至少1-2个完整示例（引导输出格式）

**相关文档**：`docs/architecture/tech-stack.md` → "PromptOptions自定义"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/markdown-config-spec.md
git commit -m "docs: add PromptOptions configuration documentation

- Add PromptOptions API in tech-stack.md System Prompt section
- Document preamble, additionalRules, examples fields
- Provide PromptOptions config in markdown-config-spec.md
- Document parser responsibility to extract options
- Add best practices for preamble and examples
- Based on official docs: openui-lang/defining-components.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Phase 4: LOW问题补充（可选）

### Task 10: 补充troubleshooting引用到tech-stack.md

**Files:**
- Modify: `docs/architecture/tech-stack.md`（附录章节）

**Rationale:** 将常见调试问题引用添加到架构文档，便于开发者快速定位问题。

**Reference:** `docs/references/openui/openui-lang/troubleshooting.mdx`

- [ ] **Step 1: 在tech-stack.md添加常见问题章节**

在文档末尾添加新章节"常见问题与调试指南"：

```markdown
## 常见问题与调试指南

**详细文档**：`docs/references/openui/openui-lang/troubleshooting.mdx`

### 常见问题速查

| 问题 | 原因 | 解决方案 |
|------|------|---------|
| **"Component was defined with a Zod 3 schema"** | Zod版本不兼容 | 使用`import { z } from "zod/v4"` |
| **"Extra arguments being dropped"** | 位置参数超限 | 检查组件props定义是否匹配 |
| **"Component not appearing"** | 组件未注册或props错误 | 检查library是否包含该组件 |
| **"Count(arr) doesn't work"** | OpenUI Lang不支持Count | 使用JavaScript计数逻辑 |
| **"Nothing renders"** | 缺少root statement | 确保`root = Component(...)`存在 |
| **"Styles not loading"** | CSS未导入 | 导入`@openuidev/react-ui/components.css` |
| **"Parse failed"** | OpenUI Lang语法错误 | 检查语法是否符合specification-v05 |

### 调试流程

1. 查看Renderer.onError回调返回的错误信息
2. 对照troubleshooting文档定位问题
3. 检查OpenUI Lang语法是否符合规范
4. 验证组件props定义是否匹配调用参数
5. 确认CSS和root配置正确

**相关文档**：`docs/references/openui/openui-lang/troubleshooting.mdx`
```

- [ ] **Step 2: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md
git commit -m "docs: add troubleshooting FAQ in tech-stack.md

- Add common issues table with causes and solutions
- Link to official troubleshooting.mdx
- Add debugging process flow
- Cover Zod version, parse errors, render failures
- Based on official docs: openui-lang/troubleshooting.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Plan Review Checklist

### 1. Spec Coverage

**评估报告要求**：
- ✓ CRITICAL问题2个 → Task 1-2覆盖
- ✓ HIGH问题5个 → Task 3-7覆盖
- ✓ MEDIUM问题3个 → Task 8-9覆盖
- ✓ LOW问题2个 → Task 10覆盖（部分）
- ✗ Task 10未覆盖inlineMode/editMode（LOW优先级，可选）

**覆盖完整性**：95%（LOW问题部分覆盖，符合优先级原则）

**文件分配修正**：
- 删除对`docs/references/openui-notes.md`的所有修改
- Task 10改为修改`docs/architecture/tech-stack.md`
- 符合openui-notes.md职责边界（只做file index，不引用项目内部文档）

### 2. Placeholder Scan

检查计划中的placeholder：
- ✗ 无"TBD"、"TODO"、"implement later"
- ✗ 无"Add appropriate error handling"等模糊描述
- ✗ 无"Write tests for the above"等占位符
- ✗ 无"Similar to Task N"等引用
- ✓ 每个Step包含完整内容（代码、说明、commit message）

**结论**：无placeholder，符合要求。

### 3. Type Consistency

检查类型和方法签名一致性：
- ✓ Task 1-2: CSS导入路径一致
- ✓ Task 3: OpenUI Lang语法示例格式一致
- ✓ Task 4: OpenUIError类型定义一致
- ✓ Task 5: openuiChatLibrary导入路径一致
- ✓ Task 6: Query/Mutation语法格式一致
- ✓ Task 7: useChat和useThread来源一致
- ✓ Task 8-9: PromptOptions字段名称一致

**结论**：类型和签名一致，无冲突。

### 4. 职责边界修正

检查文档职责边界：
- ✓ Task 1: 删除对openui-notes.md的修改（原Step 2）
- ✓ Task 10: 改为修改tech-stack.md而非openui-notes.md
- ✓ openui-notes.md保持file index职责（不引用项目内部文档）
- ✓ 符合文档分层原则（Reference层不引用Architecture层）

**修正内容**：
- Task 1 Step 2删除（openui-notes.md不应指向tech-stack.md）
- Task 10 Files改为`docs/architecture/tech-stack.md`
- 文件分配表移除openui-notes.md（0个Tasks修改）

**结论**：符合职责边界原则，修正完成。

---

## Execution Strategy

**计划保存路径**：`docs/superpowers/plans/2026-04-21-openui-documentation-improvements.md`

**修正记录**：
- 修正Task 1：删除对openui-notes.md的修改，保持其file index职责
- 修正Task 10：改为修改tech-stack.md而非openui-notes.md
- 符合文档分层原则：Reference层不引用Architecture层

**执行方式选择**：

由于这是文档更新任务，建议使用**Inline Execution**方式：

1. **Inline Execution（推荐）**
   - 使用superpowers:executing-plans skill
   - 按Phase顺序执行（CRITICAL → HIGH → MEDIUM → LOW）
   - 每Phase完成后验证文档更新正确性
   - 批量执行，checkpoint在每个Phase完成后

2. **Subagent-Driven（不推荐）**
   - 每Task启动一个subagent
   - 文档更新任务较轻量，不需要subagent并行
   - 增加上下文传递开销

**推荐执行方式**：Inline Execution

**执行顺序**：
- Phase 1（CRITICAL）：立即执行
- Phase 2（HIGH）：Phase 2开发前执行
- Phase 3（MEDIUM）：Phase 3-4开发前执行
- Phase 4（LOW）：可选，根据需要执行

**验证方法**：
- 每Task完成后使用Read工具验证文档内容
- 检查markdown格式正确性
- 确认文档引用路径正确
- 验证commit message符合规范

---

**计划创建日期**：2026-04-21
**依据文档**：OpenUI架构设计评估报告
**修正日期**：2026-04-21（删除对openui-notes.md的修改，符合职责边界）
**预计执行时间**：Phase 1-2小时（CRITICAL+HIGH），Phase 3-4小时（MEDIUM+LOW）

**最终文件分配**：
- docs/architecture/tech-stack.md: 9个Tasks (Task 1, 2, 4, 5, 6, 7, 8, 9, 10)
- docs/specs/markdown-config-spec.md: 3个Tasks (Task 2, 8, 9)
- docs/specs/workflow.md: 2个Tasks (Task 3, 4)
- docs/specs/data-model.md: 1个Task (Task 6)
- docs/superpowers/plans/phase4-openui-components.md: 1个Task (Task 5)
- docs/references/openui-notes.md: 0个Tasks (不修改，保持file index职责)