# OpenUI 集成指南（针对 ChatUI Markdown驱动平台）

> 基于 thesysdev/openui 官方网站 https://www.openui.com 的技术集成方案

---

## 重要澄清

**官方网站**：https://www.openui.com（不是 openui.dev）

---

## OpenUI 在本项目中的核心定位

### 定位：运行时 Generative UI 渲染引擎

**核心角色**：
- 用户通过自然语言与 AI 对话
- AI 根据对话内容和 Markdown 配置动态生成 UI
- OpenUI 实时渲染 UI，用户通过生成的界面完成业务流程

**这不是开发辅助工具，而是生产级运行时 UI 生成系统**

---

## 与项目需求的完美匹配

### 需求回顾

你提到："我需要在markdown中写入流程，节点，组件和规则，而openui通过与用户进行自然语言交互完成整个业务流程的操作"

### 实现架构

```
Markdown 配置（业务流程定义）
  ↓ 转换为
OpenUI Component Library（允许的组件列表）
  ↓ 自动生成
System Prompt（告诉 LLM 可用的组件和规则）
  ↓ 用户对话 + LLM推理
OpenUI Lang Stream（动态 UI 描述）
  ↓ 实时渲染
React UI（用户交互界面）
  ↓ 用户操作完成流程
```

---

## OpenUI 官方确认的核心能力

### 1. 框架兼容性（完全匹配你的技术栈）

**UI 框架**：
- React ✅（你的 Next.js 项目）
- React Native（可选移动端）
- Vue（可选）

**UI 库兼容**：
- ShadCN ✅（你已选择）
- Material Design
- DaisyUI
- Base UI

**LLM 集成**：
- OpenAI ✅
- Anthropic (Claude) ✅
- Gemini ✅
- Mistral ✅
- xAI
- DeepSeek

**AI 框架兼容**：
- **Vercel AI SDK** ✅（你的选择，完美兼容）
- LangChain
- CrewAI
- OpenAI/Anthropic Agents SDK

### 2. 核心工作流程（官方定义的4步）

**步骤1：定义组件库**
```typescript
import { defineComponent, createLibrary } from '@openuidev/react-lang';

// 从 Markdown 配置映射到 OpenUI 组件
const IdentityForm = defineComponent({
  name: 'IdentityForm',
  schema: z.object({
    name: z.string(),
    idNumber: z.string().regex(/^\d{18}$/)
  }),
  render: (props) => <IdentityFormComponent {...props} />
});

const library = createLibrary([IdentityForm, FileUploader, ...]);
```

**步骤2：System Prompt生成**

**方式1：CLI生成（推荐）**：
```bash
# 构建时生成System Prompt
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

**生成的Prompt包含**：
- OpenUI Lang语法规则
- 所有组件的签名（name + props）
- 内置函数和工具描述
- 使用示例和规则

**步骤3：LLM 输出 OpenUI Lang**
```typescript
// 用户："我想申请养老金"
// LLM（收到 systemPrompt）输出：
<IdentityForm>
  <Field name="name" label="姓名" required />
  <Field name="idNumber" label="身份证号" />
</IdentityForm>
```

**步骤4：渲染器实时解析和渲染**
```typescript
import { Renderer } from '@openuidev/react-lang';

<Renderer
  response={textContent}  // OpenUI Lang字符串
  library={library}        // Component Library对象
  isStreaming={isLoading}  // 是否正在流式输出
  onAction={handleAction}  // 用户交互处理
/>
```

### 3. 性能优势

**Token 效率**：
- 比 JSON 格式节省 67.1% tokens
- 成本降低 50%+

**渲染速度**：
- 比基于 JSON 的方法快 3x
- 流式渲染，用户立即看到 UI

---

## 技术栈适配性重新评估

### 完全兼容的技术栈

| 技术 | OpenUI 兼容性 | 说明 |
|------|-------------|------|
| **Next.js** | ✅ 官方支持 | OpenUI 示例项目就是 Next.js |
| **Vercel AI SDK** | ✅ 官方兼容 | OpenUI 文档明确提到兼容 Vercel AI SDK |
| **Shadcn UI** | ✅ 官方兼容 | OpenUI 明确支持 ShadCN |
| **Zod** | ✅ 核心依赖 | OpenUI 使用 Zod 定义组件 schema |
| **Tailwind CSS** | ✅ 默认样式 | OpenUI 组件使用 TailwindCSS |
| **Bun** | ✅ 包管理兼容 | Bun 完全兼容 npm 包 |

### 关键发现：Vercel AI SDK 与 OpenUI 的完美集成

**官方确认的兼容性**：
OpenUI 文档明确提到："Works with Vercel AI SDK"

**集成方式**：
```typescript
// 使用 Vercel AI SDK 的 useChat hook
import { useChat } from 'ai/react';
import { Renderer } from '@openuidev/react-lang';
import { myLibrary } from '@/generated/flow-configs/my-library';
import { useState } from 'react';
import type { ActionEvent } from '@openuidev/react-lang';
import { BuiltinActionType } from '@openuidev/react-lang';

export function ChatInterface() {
  const [isStreaming, setIsStreaming] = useState(false);

  const {
    messages,
    input,
    handleSubmit,
    setInput
  } = useChat({
    api: '/api/chat',
    body: {
      systemPrompt: generatedSystemPrompt  // 从CLI生成的文件读取
    },
    onStart: () => setIsStreaming(true),
    onFinish: () => setIsStreaming(false)
  });

  // 提取最后一条助手消息的文本内容
  const lastAssistantMessage = messages.filter(m => m.role === "assistant").pop();
  const textContent = lastAssistantMessage?.parts
    ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
    ?.map((p) => p.text)
    ?.join("") || "";

  // 处理Renderer内部的用户交互
  const handleAction = (event: ActionEvent) => {
    if (event.type === BuiltinActionType.ContinueConversation && event.humanFriendlyMessage) {
      setInput(event.humanFriendlyMessage);
      handleSubmit(new Event('submit'));
    }
  };

  return (
    <div>
      {/* OpenUI 渲染器渲染 LLM 输出的 UI */}
      {textContent && (
        <Renderer
          response={textContent}
          library={myLibrary}
          isStreaming={isStreaming}
          onAction={handleAction}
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

**后端 API（使用 Vercel AI SDK）**：
```typescript
// app/api/chat/route.ts
import { streamText, convertToModelMessages } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { messages, systemPrompt } = await req.json();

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

**关键点**：
- 使用 `streamText()` 而非原生OpenAI API
- 使用 `convertToModelMessages()` 转换消息格式
- 使用 `toUIMessageStreamResponse()` 返回流

---

## Markdown 与 OpenUI 的集成方案

### 推荐方案：Markdown 作为业务配置层

**架构**：
```
Markdown 配置（业务人员可读）
  ↓ 解析脚本
OpenUI Component Library（机器可执行）
  ↓ OpenUI 自动生成
System Prompt（告诉 LLM）
  ↓ 用户对话
动态 UI（运行时）
```

**实现示例**：

**1. Markdown 配置（业务人员编写）**
```markdown
# 养老金申请流程

## 流程节点

### 1. 身份验证
- 组件: IdentityForm
- 字段: name（姓名）、idNumber（身份证号）
- 规则: 身份证号必须是18位数字
- 下一步条件:
  - 如果 age >= 60 → 基本信息
  - 如果 age < 60 → 特殊审核

### 2. 基本信息
- 组件: BasicInfoForm
- 字段: address、phone
- 规则: 手机号格式验证
- 下一步: 材料上传

### 3. 材料上传
- 组件: FileUploader
- 规则: 只允许 pdf、jpg 格式
- 下一步: 提交审核
```

**2. Markdown 解析脚本**
```typescript
import { defineComponent, createLibrary } from '@openuidev/react-lang';
import { z } from 'zod';
import fs from 'fs';

// 解析 Markdown 配置
function parseMarkdownConfig(markdownPath: string) {
  const content = fs.readFileSync(markdownPath, 'utf-8');
  const nodes = extractNodes(content); // 自定义解析逻辑

  return nodes.map(node => {
    // 根据节点定义创建 OpenUI 组件
    const schema = buildZodSchema(node.fields, node.rules);

    return defineComponent({
      name: node.component,
      schema: schema,
      render: (props) => {
        // 映射到 Shadcn UI 组件
        switch(node.component) {
          case 'IdentityForm':
            return <IdentityFormComponent {...props} />;
          case 'FileUploader':
            return <FileUploaderComponent {...props} />;
          // ...
        }
      }
    });
  });
}

// 创建 OpenUI 组件库
const components = parseMarkdownConfig('flows/pension-application.md');
const library = createLibrary(components);
```

**3. 在 Next.js 页面中使用**
```typescript
import { useChat } from 'ai/react';
import { Renderer } from '@openuidev/react-lang';
import { library } from '@/generated/flow-configs/pension-application';
import systemPrompt from '@/generated/system-prompt.txt';

export default function PensionApplicationPage() {
  const { messages, input, handleSubmit, setInput } = useChat({
    api: '/api/chat',
    body: { systemPrompt }  // 从CLI生成的文件导入
  });

  return (
    <div className="flex flex-col h-screen">
      {/* 渲染区域 */}
      <div className="flex-1 p-4">
        {messages.map((msg, i) => {
          if (msg.role === 'assistant') {
            // 提取文本内容
            const textContent = msg.parts
              ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
              ?.map((p) => p.text)
              ?.join("") || "";

            return (
              <Renderer
                key={i}
                response={textContent}
                library={library}
                isStreaming={isLoading}
                onAction={handleAction}
              />
            );
          }
          return null;
        })}
      </div>

      {/* 输入区域 */}
      <form onSubmit={handleSubmit} className="p-4 border-t">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="请输入您的需求..."
          className="w-full p-2 border rounded"
        />
        <button type="submit" className="mt-2 p-2 bg-blue-500 text-white rounded">
          发送
        </button>
      </form>
    </div>
  );
}
```

---

## 实施步骤

### 阶段1：环境搭建（1天）

```bash
# 创建 Next.js 项目
bun create next-app chatui

# 安装 OpenUI
bun add @openuidev/react-lang @openuidev/react-ui

# 安装 Vercel AI SDK
bun add ai

# 安装其他依赖
bun add zod tailwindcss shadcn-ui
```

### 阶段2：Markdown 解析器开发（2-3天）

**实现内容**：
- 解析 Markdown 流程定义
- 提取节点、字段、规则
- 生成 Zod schema
- 创建 OpenUI Component Library

### 阶段3：OpenUI 组件开发（3-5天）

**开发业务组件**：
- IdentityForm（身份验证表单）
- BasicInfoForm（基本信息表单）
- FileUploader（文件上传组件）
- 等

**使用 Shadcn UI 作为基础**：
```bash
# 添加 Shadcn UI 组件
bunx shadcn-ui add input
bunx shadcn-ui add button
bunx shadcn-ui add form
bunx shadcn-ui add card
```

### 阶段4：AI 集成（2天）

**使用 Vercel AI SDK**：
- 创建 `/api/chat` 路由
- 集成 OpenAI/Claude API
- 测试流式响应

### 阶段5：完整流程测试（2-3天）

**测试场景**：
- 用户："我想申请养老金"
- AI 动态生成身份验证表单
- 用户填写并提交
- AI 判断年龄，决定下一步
- 动态生成对应界面

---

## 关键优势总结

### OpenUI 完美适配你的需求

1. **运行时动态渲染** ✅（核心能力）
2. **自然语言交互** ✅（设计目标）
3. **完成业务流程** ✅（生产级应用）
4. **Token 效率高** ✅（成本优势）
5. **流式渲染** ✅（用户体验）
6. **组件库驱动** ✅（输出可靠）
7. **Vercel AI SDK 兼容** ✅（技术栈一致）
8. **Shadcn UI 支持** ✅（样式一致）
9. **Zod 集成** ✅（验证统一）

---

## 官方资源

- **官方网站**：https://www.openui.com
- **Playground**：https://www.openui.com/playground
- **文档**：https://www.openui.com/docs
- **GitHub**：https://github.com/thesysdev/openui
- **快速开始**：`npx @openuidev/cli@latest create`

---

## 结论

你的技术栈选型**完全合理且完美适配** thesysdev/openui：

- ✅ Next.js + Vercel AI SDK + Shadcn UI + Zod + Tailwind CSS + Bun
- ✅ OpenUI 作为运行时 UI 渲染引擎
- ✅ Markdown 作为业务配置层（需自定义解析器）

唯一的开发工作是：**Markdown 解析器**（将 Markdown 流程定义转换为 OpenUI Component Library）。

其他所有功能 OpenUI 都已经提供，直接使用即可。