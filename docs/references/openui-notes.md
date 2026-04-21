# OpenUI 常用文档索引

> **技术栈**: Bun + Next.js 16.2.4 + React 19.2.4 + OpenUI + Vercel AI SDK + Tailwind CSS + PostgreSQL + Prisma

**CSS系统**: Tailwind CSS + CSS变量主题（Shadcn UI风格，支持light/dark mode）

---

## 核心集成文档

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/chat/nextjs.mdx** | Next.js集成指南，App Router配置 | 项目初始化、API路由设置 |
| **openui/openui-lang/examples/vercel-ai-chat.mdx** | Vercel AI SDK + OpenUI完整示例 | Chat功能实现、useChat集成 |
| **openui/chat/hooks.mdx** | useChat、useThread等hooks API | 前端聊天状态管理 |

---

## 组件开发文档

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/openui-lang/defining-components.mdx** | defineComponent、createLibrary完整指南 | 定义IdentityForm、BasicInfoForm等组件 |
| **openui/openui-lang/renderer.mdx** | Renderer组件使用、流式渲染配置 | 前端渲染OpenUI Lang输出 |
| **openui/openui-lang/system-prompts.mdx** | System Prompt生成、CLI工具使用 | 生成ChatUI Library的System Prompt |

---

## 流式处理文档

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/chat/api-contract.mdx** | API请求/响应格式定义 | 实现/api/chat路由 |
| **openui/chat/providers.mdx** | ChatProvider配置、状态传递 | 全局聊天状态管理 |
| **openui/chat/connecting.mdx** | 连接LLM提供商（OpenAI等） | 配置AI模型provider |

---

## 样式与主题定制

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/chat/theming.mdx** | OpenUI主题系统、ThemeProvider配置 | 定制OpenUI组件颜色、字体、品牌风格 |
| **tailwind.config.ts** | 项目Tailwind CSS配置（Shadcn UI风格） | 配置项目CSS变量、颜色、动画 |
| **app/globals.css** | CSS变量主题系统（light/dark mode） | 定义项目主题变量、全局样式 |

**重要说明**:
- **项目使用**: Tailwind CSS + CSS变量系统（符合Shadcn UI规范）
- **OpenUI自带**: ThemeProvider（可定制或禁用）
- **协调策略**: 如果项目已有ThemeProvider，在OpenUI布局中设置 `disableThemeProvider`
- **主题变量**: globals.css定义了light/dark两套CSS变量（background、foreground、primary、secondary等）
- **OpenUI主题**: 使用oklch颜色空间，可通过createTheme覆盖token

**典型集成场景**:
```typescript
// 场景1: 使用OpenUI内置ThemeProvider（推荐初期使用）
<FullScreen apiUrl="/api/chat" theme={{ mode: "dark" }} />

// 场景2: 禁用OpenUI ThemeProvider，使用项目主题（推荐后期集成）
<FullScreen apiUrl="/api/chat" disableThemeProvider />

// 场景3: 定制OpenUI主题tokens
<FullScreen apiUrl="/api/chat" theme={{
  mode: "dark",
  darkTheme: createTheme({
    interactiveAccentDefault: "oklch(0.72 0.18 260)"
  })
}} />
```

---

## 调试与问题诊断

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/openui-lang/troubleshooting.mdx** | 常见问题诊断、解析错误处理 | 调试OpenUI Lang输出、验证错误 |
| **openui/openui-lang/benchmarks.mdx** | Token效率对比、性能数据 | 评估OpenUI Lang性能优势 |

---

## API参考文档

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/api-reference/react-lang.mdx** | @openuidev/react-lang核心API | defineComponent、createLibrary、Renderer API查询 |
| **openui/api-reference/react-headless.mdx** | @openuidev/react-headless API | ChatProvider、useThread API查询 |
| **openui/api-reference/cli.mdx** | @openuidev/cli工具命令 | openui generate命令使用 |

---

## 入门文档

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/AGENTS.md** | OpenUI官方文档完整导航地图 | 快速定位所需文档 |
| **openui/openui-lang/quickstart.mdx** | 10分钟快速开始指南 | 初次上手OpenUI |
| **openui/chat/quick-start.mdx** | Chat功能快速开始 | 快速搭建聊天界面 |

---

## 使用建议

### Phase 3-4实施优先级

**Phase 3（Markdown解析器）**:
1. `defining-components.mdx` → 学习defineComponent规范
2. `system-prompts.mdx` → 学习System Prompt生成
3. `api-reference/cli.mdx` → 学习CLI生成工具

**Phase 4（OpenUI组件）**:
1. `defining-components.mdx` → 实现IdentityForm、BasicInfoForm等组件
2. `renderer.mdx` → 学习Renderer使用
3. `examples/vercel-ai-chat.mdx` → 参考完整示例

**Phase 5-6（API与前端）**:
1. `nextjs.mdx` → Next.js集成配置
2. `api-contract.mdx` → API路由实现
3. `hooks.mdx` → useChat集成
4. `providers.mdx` → ChatProvider配置
5. `theming.mdx` → OpenUI主题定制（**重要**：协调项目CSS变量系统）

### 快速定位技巧

- **问题**: 如何定义组件？ → `defining-components.mdx`
- **问题**: 如何渲染OpenUI输出？ → `renderer.mdx`
- **问题**: 如何集成Next.js？ → `chat/nextjs.mdx`
- **问题**: 如何使用useChat？ → `chat/hooks.mdx`
- **问题**: API路由格式是什么？ → `chat/api-contract.mdx`
- **问题**: 如何定制样式？ → `chat/theming.mdx` + `tailwind.config.ts` + `app/globals.css`
- **问题**: OpenUI和项目主题冲突？ → 在布局中设置 `disableThemeProvider`
- **问题**: 解析错误怎么办？ → `openui-lang/troubleshooting.mdx`

---

**完整文档目录**: `docs/references/openui/`（67个文件）
**导航索引**: `docs/references/openui/AGENTS.md`

---

**最后更新**: 2026-04-21
**维护者**: ChatUI Project Team

---

## CSS架构说明

### 项目CSS系统（Tailwind + CSS变量）

**核心配置文件**:
- `tailwind.config.ts` - Tailwind配置（颜色、动画、响应式）
- `app/globals.css` - CSS变量主题定义（light/dark mode）

**CSS变量体系**（Shadcn UI风格）:
```css
:root {
  --background: 0 0% 100%;      /* 背景色 */
  --foreground: 222.2 84% 4.9%; /* 前景色 */
  --primary: 222.2 47.4% 11.2%; /* 主要按钮颜色 */
  --secondary: 210 40% 96.1%;   /* 次要按钮颜色 */
  --muted: 210 40% 96.1%;       /* 弱化颜色 */
  --accent: 210 40% 96.1%;      /* 强调颜色 */
  --border: 214.3 31.8% 91.4%;  /* 边框颜色 */
  --radius: 0.5rem;             /* 圆角半径 */
}
```

**动画系统**:
- `tailwindcss-animate`插件提供动画支持
- accordion-down/up动画已在配置中

### OpenUI样式系统

**自带CSS文件**:
- `@openuidev/react-ui`包包含100+个组件CSS文件
- 每个组件有独立的样式定义

**ThemeProvider机制**:
- OpenUI布局（FullScreen、Copilot、BottomTray）自带ThemeProvider
- 支持light/dark mode切换
- 支持token级别的颜色覆盖（使用oklch颜色空间）

### 集成建议

**Phase 1-2（初期）**:
- 使用OpenUI内置ThemeProvider
- 直接在布局中设置 `theme={{ mode: "dark" }}`

**Phase 5-6（后期）**:
- 禁用OpenUI ThemeProvider（`disableThemeProvider`）
- 统一使用项目的Tailwind CSS变量系统
- 确保OpenUI组件继承项目主题变量