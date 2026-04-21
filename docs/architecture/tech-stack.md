# 技术栈职责分配

> 详细说明各技术栈的具体职责和协作方式

---

## 技术栈总览

| 层级 | 技术 | 核心职责 |
|------|------|---------|
| **配置层** | Markdown | 业务流程配置（节点、字段、规则） |
| **解析层** | Markdown解析器（自定义） | 转换Markdown为OpenUI Component Library |
| **渲染层** | OpenUI | 运行时UI渲染引擎 |
| **AI层** | Vercel AI SDK | LLM统一调用接口 |
| **前端框架** | Next.js | 路由、SSR/CSR、API Routes |
| **组件库** | Shadcn UI + Tailwind | UI组件和样式系统 |
| **验证层** | Zod | 数据验证和类型推导 |
| **运行时** | Bun | 更快的包管理和运行 |
| **数据库** | PostgreSQL | 数据持久化存储 |
| **ORM** | Prisma | 数据库访问和迁移管理 |

---

## 各技术栈详细职责

### Markdown（配置层）

**职责**：
- 业务流程定义（业务人员编写）
- 节点定义（节点名称、字段、规则）
- 字段定义（字段名称、类型、验证规则）
- 规则定义（验证规则、条件分支规则）
- 组件映射（节点到组件的对应关系）

**文件位置**：
```
flows/pension-application.md
flows/health-insurance.md
flows/business-license.md
```
（项目根目录，不暴露给客户端）

**格式要求**：
- 人类可读（业务人员可理解和编辑）
- 结构化（机器可解析）
- 包含完整的流程信息（节点、字段、规则集中）

**示例**（见 [Markdown配置规范](../specs/markdown-config-spec.md)）

---

### Markdown解析器（自定义开发）

**职责**：
- 解析Markdown流程配置（构建时执行）
- 提取节点定义、字段、规则
- 生成Zod Schema定义
- 创建OpenUI Component Library配置
- 生成System Prompt（告诉LLM可用的组件）
- 输出TypeScript模块文件供前端导入

**技术选型**：
- 使用 `marked` 或 `remark` 解析基础Markdown语法
- 自定义解析逻辑提取特殊结构
- TypeScript代码生成工具

**执行时机**：
- **构建时**：`bun run build` 前执行解析脚本
- 一次性生成静态配置文件
- 前端直接导入，无需运行时解析

**输入**：
- Markdown配置文件：`flows/*.md`

**输出**：
- TypeScript模块文件：`generated/flow-configs/*.ts`
  - 包含：OpenUI Component Library配置对象
  - 包含：Zod Schema定义
  - 包含：System Prompt字符串

**实现位置**：
```
scripts/build-flow-configs.ts（构建脚本）
lib/markdown-parser.ts（解析器核心）
lib/code-generator.ts（TS代码生成器）
generated/flow-configs/（输出目录）
```

**构建流程**：
```bash
# 构建时执行
bun run scripts/build-flow-configs.ts

# 生成的文件结构
generated/flow-configs/
├── pension-application.ts
├── health-insurance.ts
└── business-license.ts
```

**生成的文件示例**：
```typescript
// generated/flow-configs/pension-application.ts
import { defineComponent, createLibrary } from '@openuidev/react-lang';
import { z } from 'zod';

export const pensionApplicationConfig = {
  flowId: 'pension-application',

  // 组件定义
  components: [
    defineComponent({
      name: 'IdentityForm',
      props: z.object({
        name: z.string().min(2),
        idNumber: z.string().regex(/^\d{18}$/),
        phone: z.string().optional()
      }),
      description: '身份验证表单',
      component: ({ props, renderNode }) => (
        <IdentityFormComponent {...props} />
      )
    }),
    
    defineComponent({
      name: 'Form',
      props: z.object({
        title: z.string(),
        fields: z.array(FormField.ref),  // 使用.ref引用子组件
        onSubmit: z.string().optional()
      }),
      description: '表单容器',
      component: ({ props, renderNode }) => (
        <form>
          <h2>{props.title}</h2>
          {props.fields.map((field, i) => (
            <div key={i}>
              {renderNode(field)}  {/* 渲染子节点 */}
            </div>
          ))}
        </form>
      )
    })
  ],

  // Library创建
  library: createLibrary(components),

  // Zod Schema（可选，用于验证）
  schemas: {
    identityVerification: z.object({
      name: z.string().min(2),
      idNumber: z.string().regex(/^\d{18}$/)
    })
  }
};
```

**关键概念**：

1. **组件嵌套**：
   - 使用`z.array(ChildComponent.ref)`定义子组件数组
   - `.ref`引用其他组件类型

2. **渲染子节点**：
   - 在React渲染器中使用`renderNode(child)`渲染子节点
   - LLM会为每个子组件生成独立的OpenUI Lang行

3. **Union组件**：
   - 使用`z.union([TypeA.ref, TypeB.ref])`接受多种子组件类型
   - 示例：
   ```typescript
   props: z.object({
     child: z.union([
       TextBlock.ref,
       CalloutBlock.ref
     ])
   })
   ```

**前端导入**：
```typescript
// 在Next.js页面中直接导入
import { pensionApplicationConfig } from '@/generated/flow-configs/pension-application';
import systemPrompt from '@/generated/system-prompt.txt';

const { library } = pensionApplicationConfig;
```

**完整使用流程**：
```typescript
// 1. 导入Library和System Prompt
import { Renderer } from '@openuidev/react-lang';
import { pensionApplicationConfig } from '@/generated/flow-configs/pension-application';
import systemPrompt from '@/generated/system-prompt.txt';

// 2. 在页面中使用
const { library } = pensionApplicationConfig;

<Renderer
  response={textContent}
  library={library}
  isStreaming={isLoading}
  onAction={handleAction}
/>
```

---

### OpenUI（渲染层）

**职责**：
- Component Library管理（允许的组件列表）
- 自动生成System Prompt
- OpenUI Lang字符串解析器
- React组件渲染器（运行时）
- 实时UI渲染（解析LLM输出的OpenUI Lang）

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

**使用的包**：
```bash
bun add @openuidev/react-lang @openuidev/react-ui
```

**核心功能**：

1. **Renderer组件**：
```typescript
import { Renderer } from '@openuidev/react-lang';

<Renderer
  response={textContent}         // OpenUI Lang字符串（从message.parts提取）
  library={library}              // Component Library对象
  isStreaming={isStreaming}      // 布尔值（是否正在流式输出）
  onAction={handleAction}        // 用户交互事件回调
/>
```

**说明**：
- `Renderer`组件（不是`OpenUIRenderer`）
- 接收字符串格式的OpenUI Lang（通过`response`属性）
- 需要从Vercel AI SDK的UIMessage.parts中提取文本内容
- 必须传递`isStreaming`状态和`onAction`回调

2. **Component Library配置**：
```typescript
import { createLibrary } from '@openuidev/react-lang';

const myLibrary = createLibrary([
  IdentityForm,
  FileUploader,
  BasicInfoForm
]);
```

**说明**：
- Library通过`createLibrary()`创建
- 包含所有注册的组件定义
- System Prompt通过CLI生成（独立文件）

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

3. **System Prompt生成**：

**方式1：CLI生成（推荐）**：
```bash
# 在构建时生成System Prompt
npx @openuidev/cli@latest generate ./src/library.ts --out generated/system-prompt.txt
```

**方式2：程序化生成（动态场景）**：
```typescript
import { generatePrompt } from '@openuidev/lang-core';

const systemPrompt = generatePrompt(library, {
  examples: [...],
  tools: [...]
});
```

**说明**：
- CLI生成的Prompt包含完整的语法规则和组件签名
- 生成的Prompt文件在构建时读取，传递给LLM
- 程序化生成适用于动态Prompt场景（不同用户、不同工具）

3. **渲染器使用**：
```typescript
import { Renderer } from '@openuidev/react-lang';

<Renderer
  response={textContent}  // OpenUI Lang字符串
  library={library}       // Component Library对象
  isStreaming={isLoading} // 是否正在流式输出
  onAction={handleAction} // 用户交互事件处理
/>
```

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

**工作流程**：
```
LLM输出 OpenUI Lang → UIMessage.parts → 提取文本 → Renderer解析 → 渲染 → 用户交互
```

---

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

---

### Vercel AI SDK（AI层）

**职责**：
- LLM统一调用接口（OpenAI、Claude、Gemini等）
- 对话状态管理（`useChat` hook）
- 流式响应处理
- API Routes集成
- 多LLM提供商支持
- UIMessage格式管理（parts数组结构）

**使用的包**：
```bash
bun add ai @ai-sdk/openai
```

**核心功能**：

1. **useChat Hook（前端）**：
```typescript
import { useChat } from 'ai/react';

const {
  messages,      // UIMessage[] - 消息数组（包含parts）
  input,         // string - 当前输入
  handleSubmit,  // 提交函数
  setInput       // 设置输入值
} = useChat({
  api: '/api/chat',
  body: { systemPrompt },  // 附加参数
  onStart: () => setIsStreaming(true),
  onFinish: () => setIsStreaming(false)
});
```

**说明**：
- 返回的`messages`是UIMessage数组
- 每条消息包含`parts`数组（不是简单字符串）
- 需要从parts中提取文本内容

2. **UIMessage类型**：
```typescript
interface UIMessage {
  id: string;
  role: "user" | "assistant" | "system";
  parts: Array<{ type: "text"; text: string } | { type: "tool-call"; ... }>;
  createdAt?: Date;
}
```

**提取文本内容**：
```typescript
const textContent = message.parts
  .filter((p): p is { type: "text"; text: string } => p.type === "text")
  .map((p) => p.text)
  .join("");
```

3. **API路由（后端）**：
```typescript
import { streamText, convertToModelMessages } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { messages } = await req.json();
  
  // 转换UIMessage格式为模型格式
  const modelMessages = await convertToModelMessages(messages);

  // 使用streamText
  const result = streamText({
    model: openai("gpt-4"),
    system: systemPrompt,
    messages: modelMessages,
  });

  // 返回UIMessage格式的流式响应
  return result.toUIMessageStreamResponse();
}
```

**说明**：
- 使用`streamText()`而非原生OpenAI API
- 使用`convertToModelMessages()`转换消息格式
- 使用`toUIMessageStreamResponse()`返回流

**与OpenUI集成**：
- Vercel AI SDK返回UIMessage格式的流式响应
- 前端从message.parts提取OpenUI Lang文本
- OpenUI Renderer解析并渲染UI

**关键流程**：
```
用户输入 → useChat → POST /api/chat → streamText → toUIMessageStreamResponse
→ 前端接收UIMessage → 提取parts中的text → Renderer解析渲染
```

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

---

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

---

### Next.js（前端框架）

**职责**：
- **路由管理**：流程页面、历史记录等
- **SSR**：首屏加载用户流程状态
- **CSR**：动态渲染节点切换
- **API Routes**：后端API端点
- **静态文件服务**：构建生成的配置文件（generated/flow-configs/*.ts）

**路由结构**：
```
app/
├── page.tsx（首页）
├── flows/
│   └── [flowSlug]/page.tsx（流程页面）
├── history/page.tsx（历史记录）
└── api/
    ├── chat/route.ts（AI对话）
    ├── flow/
    │   ├── save/route.ts（保存数据）
    │   ├── load/route.ts（加载流程）
    │   └── status/route.ts（流程状态）
    └── ...
```

> **命名约定**：路由文件名使用 `[flowSlug]`（URL参数名），代码中统一转换为 `flowId` 变量。详见 [命名约定](./naming-conventions.md)

**App Router优势**：
- 支持SSR和CSR混合
- API Routes天然支持
- 文件系统路由清晰

---

### Shadcn UI + Tailwind CSS（组件和样式）

**职责**：
- **Shadcn UI**：高质量基础组件（Button、Input、Form、Card等）
- **Tailwind CSS**：响应式布局、快速样式定制

**安装**：
```bash
bunx shadcn-ui@latest init
bunx shadcn-ui@latest add button input form card
bun add -D tailwindcss postcss autoprefixer
```

**组件复用**：
- OpenUI业务组件基于Shadcn UI构建
- 如：IdentityForm组件使用Shadcn UI的Input和Button

**示例**：
```typescript
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function IdentityForm({ onSubmit }) {
  return (
    <form onSubmit={onSubmit}>
      <Input placeholder="姓名" />
      <Button type="submit">下一步</Button>
    </form>
  );
}
```

**响应式设计**：
- 手机端：`sm:`、`md:` 断点
- 桌面端：`lg:`、`xl:` 断点

---

### Zod（验证层）

**职责**：
- **表单验证**：用户输入实时验证
- **组件Schema定义**：OpenUI组件属性契约
- **类型推导**：从Schema自动生成TypeScript类型
- **前后端数据校验一致性**：同一Schema前后端共用

**使用的包**：
```bash
bun add zod
```

**OpenUI集成**：
```typescript
import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';

const IdentityForm = defineComponent({
  name: 'IdentityForm',
  schema: z.object({
    name: z.string().min(2, '姓名至少2个字符'),
    idNumber: z.string().regex(/^\d{18}$/)
  }),
  render: (props) => <IdentityFormComponent {...props} />
});
```

**前端验证**：
```typescript
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

const { register, handleSubmit } = useForm({
  resolver: zodResolver(schema)
});
```

---

### Bun（运行时）

**职责**：
- **运行时**：替代Node.js，更快
- **包管理器**：`bun install`替代npm/yarn
- **开发服务器**：`bun dev`启动开发环境
- **构建工具**：`bun build`构建生产版本

**优势**：
- 安装速度快（比npm快20-30倍）
- 运行速度快（比Node.js快4倍）
- 完全兼容npm包

**使用**：
```bash
# 创建项目
bun create next-app chatui

# 安装依赖
bun install

# 启动开发服务器
bun dev

# 构建
bun build
```

---

### 后端API + Database

**职责**：
- **数据持久化**：保存用户流程数据
- **流程状态管理**：跟踪当前节点、已完成节点
- **中断后继续**：支持用户中断后恢复流程
- **多设备同步**：基于临时ID同步数据

**API端点**：
```
POST /api/flow/save - 保存流程数据
GET  /api/flow/load - 加载流程状态
GET  /api/flow/status - 查询流程进度
POST /api/flow/complete - 标记流程完成
```

**数据模型**（见 [数据模型设计](../specs/data-model.md)）

**数据库选择**：PostgreSQL + Prisma

**选择理由**：
- PostgreSQL：功能强大，支持JSONB、数组类型、UUID函数，与data-model.md设计匹配
- Prisma：Next.js生态首选ORM，TypeScript类型安全，与Vercel AI SDK集成良好
- 演示系统部署：可使用Supabase免费托管PostgreSQL，部署简单
- 生产环境迁移：无缝衔接，无需重新设计数据模型

**安装命令**：
```bash
bun add prisma @prisma/client
bunx prisma init --datasource-provider postgresql
bunx prisma migrate dev --name init
```

---

## 技术栈协作流程

### 完整工作流程

```
┌─────────────────────────────────────────────┐
│ 1. Markdown配置（业务人员编写）               │
│    flows/pension-application.md       │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 2. Markdown解析器（构建时）                   │
│    提取节点、字段、规则                       │
│    生成TypeScript模块文件                    │
│    输出到generated/flow-configs/             │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 3. Next.js页面加载                           │
│    SSR加载用户流程状态                        │
│    初始化useChat（Vercel AI SDK）            │
│    初始化OpenUI Renderer                     │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 4. 用户对话                                   │
│    用户输入："我想申请养老金"                  │
│    useChat发送到/api/chat                    │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 5. 后端调用LLM（Vercel AI SDK）               │
│    POST /api/chat                            │
│    System Prompt + 用户消息                   │
│    流式响应                                   │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 6. LLM输出OpenUI Lang                        │
│    <IdentityForm>...</IdentityForm>          │
│    流式输出                                   │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 7. OpenUI Renderer实时渲染                    │
│    解析OpenUI Lang                           │
│    映射到Shadcn UI组件                        │
│    渲染交互式表单                             │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 8. 用户填写数据                               │
│    填写姓名、身份证号                          │
│    Zod实时验证                                │
│    提交                                       │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 9. 后端处理 + AI决策                          │
│    保存数据（Database）                       │
│    根据规则计算年龄                            │
│    AI推荐下一步路径                           │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│ 10. 流程推进                                  │
│    用户确认下一步                              │
│    LLM输出新UI                                │
│    OpenUI渲染新的表单                         │
│    循环直到流程完成                            │
└─────────────────────────────────────────────┘
```

---

## 技术栈依赖关系图

```
Markdown
  ↓
Markdown解析器
  ↓
OpenUI Component Library
  ↓
System Prompt
  ↓
Vercel AI SDK (useChat)
  ↓
LLM
  ↓
OpenUI Lang Stream
  ↓
OpenUI Renderer
  ↓
Shadcn UI + Tailwind CSS
  ↓
React UI
  ↓
用户交互
  ↓
Zod验证
  ↓
API Routes (Next.js)
  ↓
Database
```

---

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

---

## 更新日志

- **2026-04-18**：创建本文档，详细说明各技术栈职责