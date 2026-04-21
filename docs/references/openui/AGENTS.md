# OpenUI 官方文档索引

> **Human steers, Agent executes** - 这是OpenUI官方文档的信息架构地图，所有Agent应首先阅读此文档以快速定位所需内容。

---

## 文档概述

**来源**: OpenUI官方文档（thesysdev）
**核心内容**: Generative UI框架 - 语言规范、组件库、聊天UI、API参考
**更新日期**: 2026-04-21

**核心概念**: OpenUI是一个全栈Generative UI框架，包含：
- **OpenUI Lang**: 专为LLM设计的紧凑流式语言（比JSON节省67% tokens）
- **React Runtime**: 流式渲染器、组件库、状态管理
- **Chat Interfaces**: 生产级聊天UI（Copilot、FullScreen、BottomTray）

---

## 文档导航地图

### 📖 核心概念与入门

**目录**: `openui-lang/` | **文件数**: 23个 .mdx 文件

| 文档 | 说明 | 快速定位 |
|------|------|---------|
| **index.mdx** | OpenUI核心概念、Generative UI定义、架构概览 | 入门必读 |
| **quickstart.mdx** | 快速开始指南 | 第一个示例 |
| **how-it-works.mdx** | 架构详解、数据流、工具集成 | 理解原理 |
| **overview.mdx** | 整体概览 | 框架全貌 |
| **benchmarks.mdx** | Token效率基准测试（67%节省） | 性能对比 |
| **evolution-guide.mdx** | 版本演进指南 | 版本迁移 |

**典型使用场景**:
- 初次接触 → `index.mdx` → `quickstart.mdx`
- 理解架构原理 → `how-it-works.mdx`
- 性能数据参考 → `benchmarks.mdx`

---

### 🎨 语言规范与语法

**目录**: `openui-lang/` | **核心规范文档**

| 文档 | 说明 | 关键信息 |
|------|------|---------|
| **specification-v05.mdx** | OpenUI Lang v0.5规范（最新版） | **完整语法定义** |
| **specification-v01.mdx** | OpenUI Lang v0.1规范（历史版） | 旧版参考 |
| **syntax.mdx** | 语法详解 | 语法规则 |
| **builtins.mdx** | 内置组件与函数 | 标准组件 |
| **standard-library.mdx** | 标准库参考 | 库函数 |
| **patterns.mdx** | 常见模式与最佳实践 | 设计模式 |
| **troubleshooting.mdx** | 问题诊断与调试 | 调试指南 |

**典型使用场景**:
- 学习语法 → `specification-v05.mdx` → `syntax.mdx`
- 查询内置组件 → `builtins.mdx` → `standard-library.mdx`
- 调试问题 → `troubleshooting.mdx`

---

### 🔧 组件开发

**目录**: `openui-lang/` | **组件定义与渲染**

| 文档 | 说明 | 关键信息 |
|------|------|---------|
| **defining-components.mdx** | defineComponent、createLibrary | **组件定义核心** |
| **renderer.mdx** | Renderer组件、流式渲染 | **渲染器使用** |
| **interactivity.mdx** | 交互设计、事件处理 | 交互实现 |
| **reactive-state.mdx** | 响应式状态管理 | 状态管理 |
| **queries-mutations.mdx** | 数据查询与变更 | 数据操作 |
| **system-prompts.mdx** | System Prompt生成 | Prompt生成 |
| **prompts.mdx** | Prompt配置详解 | Prompt选项 |
| **incremental-editing.mdx** | 增量编辑策略 | 编辑优化 |

**典型使用场景**:
- 定义组件 → `defining-components.mdx`
- 使用渲染器 → `renderer.mdx`
- 生成Prompt → `system-prompts.mdx`

---

### 💬 聊天UI实现

**目录**: `chat/` | **文件数**: 20个 .mdx 文件

| 文档 | 说明 | 快速定位 |
|------|------|---------|
| **index.mdx** | Chat模块概览、核心特性 | 入门必读 |
| **quick-start.mdx** | 快速开始 | 第一个聊天应用 |
| **installation.mdx** | 安装指南 | 安装配置 |
| **nextjs.mdx** | Next.js集成详解 | Next.js集成 |
| **from-scratch.mdx** | 从零构建聊天UI | 自定义实现 |
| **fullscreen.mdx** | FullScreen布局 | 全屏聊天 |
| **bottom-tray.mdx** | BottomTray布局 | 底部托盘聊天 |
| **copilot.mdx** | Copilot布局 | 助手模式 |
| **genui.mdx** | Generative UI聊天 | GenUI聊天 |
| **hooks.mdx** | useChat、useThread等hooks | Hooks API |
| **providers.mdx** | ChatProvider配置 | Provider配置 |
| **connecting.mdx** | 连接LLM提供商 | Provider集成 |
| **persistence.mdx** | 消息持久化 | 数据持久化 |
| **theming.mdx** | 主题定制 | 样式定制 |
| **custom-chat-components.mdx** | 自定义聊天组件 | 组件定制 |
| **custom-ui-guide.mdx** | 自定义UI指南 | UI定制 |
| **headless-intro.mdx** | Headless模式介绍 | Headless使用 |
| **api-contract.mdx** | API契约定义 | API规范 |
| **artifacts.mdx** | Artifacts功能 | 附件处理 |
| **welcome.mdx** | Welcome消息配置 | 初始消息 |

**典型使用场景**:
- 快速开始 → `quick-start.mdx` → `installation.mdx`
- Next.js集成 → `nextjs.mdx`
- 选择布局 → `fullscreen.mdx` / `bottom-tray.mdx` / `copilot.mdx`
- 自定义聊天 → `from-scratch.mdx` → `custom-chat-components.mdx`
- 配置Provider → `providers.mdx` → `connecting.mdx`

---

### 📚 API参考

**目录**: `api-reference/` | **文件数**: 6个 .mdx 文件

| 文档 | 说明 | 关键信息 |
|------|------|---------|
| **index.mdx** | SDK包概览 | **包依赖关系图** |
| **react-lang.mdx** | @openuidev/react-lang API | 核心runtime |
| **react-headless.mdx** | @openuidev/react-headless API | Headless状态管理 |
| **react-ui.mdx** | @openuidev/react-ui API | UI组件库 |
| **react-email.mdx** | @openuidev/react-email API | Email模板库 |
| **cli.mdx** | @openuidev/cli API | CLI工具 |

**包依赖关系**:
```
react-lang (核心runtime) → react-headless (状态管理) → react-ui (UI组件)
```

**典型使用场景**:
- 理解包架构 → `index.mdx`
- 核心runtime API → `react-lang.mdx`
- Headless hooks → `react-headless.mdx`
- UI布局API → `react-ui.mdx`

---

### 🤖 AI辅助开发

**目录**: `mcp/` | **文件数**: 1个 .mdx 文件

| 文档 | 说明 | 关键信息 |
|------|------|---------|
| **index.mdx** | MCP集成、Agent Skills、LLM-friendly docs | AI工具集成 |

**集成方式**:
1. **MCP Server**: Context7集成（`use library /thesysdev/openui`）
2. **Agent Skill**: agentskills.io标准（Claude Code、Cursor等）
3. **LLM-friendly docs**: `/llms.txt`、`/llms-full.txt`

**典型使用场景**:
- 配置AI工具 → `mcp/index.mdx`

---

### 🎯 示例与应用场景

**目录**: `openui-lang/examples/` | **文件数**: 5个 .mdx 文件

| 文档 | 说明 | 应用场景 |
|------|------|---------|
| **vercel-ai-chat.mdx** | Vercel AI SDK聊天示例 | **Chat应用** |
| **dashboard.mdx** | Dashboard示例 | 数据仪表盘 |
| **shadcn-chat.mdx** | shadcn/ui聊天示例 | UI集成 |
| **react-native.mdx** | React Native示例 | 移动端 |
| **react-email.mdx** | Email生成示例 | Email模板 |

**典型使用场景**:
- Chat应用 → `vercel-ai-chat.mdx`
- Dashboard → `dashboard.mdx`

---

## 快速查找指南

### 按场景查找文档

| 场景 | 推荐文档路径 |
|------|-------------|
| **初次接触OpenUI** | `openui-lang/index.mdx` → `openui-lang/quickstart.mdx` |
| **学习OpenUI Lang语法** | `openui-lang/specification-v05.mdx` → `openui-lang/syntax.mdx` |
| **定义组件** | `openui-lang/defining-components.mdx` → `openui-lang/renderer.mdx` |
| **生成System Prompt** | `openui-lang/system-prompts.mdx` |
| **构建聊天应用** | `chat/quick-start.mdx` → `chat/nextjs.mdx` |
| **选择聊天布局** | `chat/fullscreen.mdx` / `bottom-tray.mdx` / `copilot.mdx` |
| **自定义聊天UI** | `chat/from-scratch.mdx` → `chat/custom-chat-components.mdx` |
| **查询API** | `api-reference/index.mdx` → 对应包的文档 |
| **集成Vercel AI SDK** | `openui-lang/examples/vercel-ai-chat.mdx` |
| **配置AI工具** | `mcp/index.mdx` |
| **调试问题** | `openui-lang/troubleshooting.mdx` |

---

## 关键文件清单

### 必读文档（入门优先级）

1. **`openui-lang/index.mdx`** - 核心概念、架构概览
2. **`openui-lang/quickstart.mdx`** - 快速开始
3. **`openui-lang/specification-v05.mdx`** - 完整语法规范
4. **`openui-lang/defining-components.mdx`** - 组件定义核心
5. **`chat/index.mdx`** - Chat模块概览
6. **`chat/nextjs.mdx`** - Next.js集成详解
7. **`api-reference/index.mdx`** - SDK包依赖关系

### 核心技术栈文档

| 技术栈 | 核心文档 |
|--------|---------|
| **OpenUI Lang** | `openui-lang/specification-v05.mdx` |
| **Component定义** | `openui-lang/defining-components.mdx` |
| **Renderer** | `openui-lang/renderer.mdx` |
| **Chat布局** | `chat/fullscreen.mdx` / `bottom-tray.mdx` / `copilot.mdx` |
| **Chat Hooks** | `chat/hooks.mdx` |
| **react-lang API** | `api-reference/react-lang.mdx` |

---

## 文档结构总览

```
docs/references/openui/
├── openui-lang/          # 核心语言规范（23个文档）
│   ├── index.mdx         # 入门概览
│   ├── quickstart.mdx    # 快速开始
│   ├── specification-v05.mdx  # 最新语法规范
│   ├── defining-components.mdx  # 组件定义
│   ├── renderer.mdx      # 渲染器
│   ├── examples/         # 应用示例（5个）
│   └── components/       # 示例组件代码
├── chat/                 # 聊天UI（20个文档）
│   ├── index.mdx         # Chat概览
│   ├── quick-start.mdx   # 快速开始
│   ├── nextjs.mdx        # Next.js集成
│   └── [布局文档]        # fullscreen/bottom-tray/copilot
├── api-reference/        # API参考（6个文档）
│   ├── index.mdx         # SDK包概览
│   ├── react-lang.mdx    # 核心runtime API
│   ├── react-headless.mdx  # Headless API
│   └── react-ui.mdx      # UI API
├── mcp/                  # AI工具集成（1个文档）
│   └── index.mdx         # MCP/Skills集成
└── images/               # 图片资源
```

---

## 文档维护原则

### 信息架构设计

1. **AGENTS.md是导航中心** - 所有Agent必须首先读取此文档
2. **分类清晰** - openui-lang、chat、api-reference、mcp四层分类
3. **快速定位** - 提供场景导向的文档查找表
4. **避免盲搜索** - 通过导航地图直接定位，减少Glob/Grep调用

### 文档更新规则

- **新增文档** → 更新AGENTS.md索引
- **文档变更** → 更新AGENTS.md中的说明
- **版本更新** → 更新规范文档版本号

---

**最后更新**: 2026-04-21
**维护者**: Claude Agent System