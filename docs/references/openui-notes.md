# OpenUI 常用文档索引

## 文档定位与职责

**职责**: 本文档是OpenUI官方文档的精简索引，仅引用OpenUI官方文档，不引用项目工程文件。

**文档边界**:
- ✅ **索引OpenUI官方文档** - 仅引用 `docs/references/openui/` 目录下的官方文档
- ✅ **提供快速定位** - 按场景提供文档查找技巧
- ✅ **给出实施建议** - Phase分阶段的文档优先级
- ❌ **不引用项目文件** - 不引用 `tailwind.config.ts`、`app/globals.css` 等工程文件
- ❌ **不展开详细描述** - 保持简洁的file index格式，详细信息应查阅具体文档

**与openui/AGENTS.md的关系**:
- **openui/AGENTS.md**: OpenUI官方完整导航（67个文件完整索引）
- **openui-notes.md**: 项目定制精简版（15-20个核心文档，聚焦当前技术栈）

**使用方式**:
1. 先查 `openui-notes.md` → 快速定位核心文档（精简版）
2. 再查 `openui/AGENTS.md` → 查找完整文档列表（完整版）
3. 最后查阅具体文档 → 获取详细技术说明和代码示例

---

> **技术栈**: Bun + Next.js 16.2.4 + React 19.2.4 + OpenUI + Vercel AI SDK + Tailwind CSS + PostgreSQL + Prisma

**CSS系统**: Tailwind CSS + CSS变量主题（Shadcn UI风格，支持light/dark mode）

---

## 核心集成文档

| 文档路径 | 内容描述 | 使用场景 |
|---------|---------|---------|
| **openui/chat/nextjs.mdx** | Next.js集成指南，App Router配置 | 项目初始化、API路由设置 |
| **openui/openui-lang/examples/vercel-ai-chat.mdx** | Vercel AI SDK + OpenUI完整示例（包含useChat） | Chat功能实现、useChat集成 |
| **openui/chat/hooks.mdx** | useThread、useThreadList等headless hooks | OpenUI聊天状态管理（自定义UI时使用） |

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
| **openui/chat/installation.mdx** | CSS导入配置、样式引入说明 | **必需**：导入OpenUI CSS文件（components.css、styles/index.css） |
| **openui/chat/theming.mdx** | OpenUI ThemeProvider配置、主题定制 | 定制OpenUI组件颜色、字体、品牌风格（light/dark mode） |
| **openui/openui-lang/standard-library.mdx** | 标准库CSS导入示例 | Renderer使用标准库时的CSS导入参考 |
| **openui/openui-lang/examples/shadcn-chat.mdx** | shadcn/ui集成完整示例 | 将OpenUI Lang连接到shadcn/ui组件库 |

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
1. `openui/openui-lang/defining-components.mdx` → 学习defineComponent规范
2. `openui/openui-lang/system-prompts.mdx` → 学习System Prompt生成
3. `openui/api-reference/cli.mdx` → 学习CLI生成工具

**Phase 4（OpenUI组件）**:
1. `openui/openui-lang/defining-components.mdx` → 实现IdentityForm、BasicInfoForm等组件
2. `openui/openui-lang/renderer.mdx` → 学习Renderer使用
3. `openui/openui-lang/examples/vercel-ai-chat.mdx` → 参考完整示例

**Phase 5-6（API与前端）**:
1. `openui/chat/installation.mdx` → **必需**：导入OpenUI CSS文件
2. `openui/chat/nextjs.mdx` → Next.js集成配置
3. `openui/chat/api-contract.mdx` → API路由实现
4. `openui/chat/hooks.mdx` → OpenUI headless hooks（自定义UI时）
5. `openui/chat/providers.mdx` → ChatProvider配置
6. `openui/chat/theming.mdx` → OpenUI主题定制
7. `openui/openui-lang/examples/shadcn-chat.mdx` → **参考**：shadcn/ui集成示例（如需自定义组件库）

### 快速定位技巧

- **问题**: 如何定义组件？ → `openui/openui-lang/defining-components.mdx`
- **问题**: 如何渲染OpenUI输出？ → `openui/openui-lang/renderer.mdx`
- **问题**: 如何集成Next.js？ → `openui/chat/nextjs.mdx`
- **问题**: 如何导入CSS？ → `openui/chat/installation.mdx`（导入components.css、styles/index.css）
- **问题**: 如何使用OpenUI headless hooks？ → `openui/chat/hooks.mdx`（useThread、useThreadList）
- **问题**: 如何使用Vercel AI SDK的useChat？ → `openui/openui-lang/examples/vercel-ai-chat.mdx`
- **问题**: API路由格式是什么？ → `openui/chat/api-contract.mdx`
- **问题**: 如何定制主题？ → `openui/chat/theming.mdx`
- **问题**: 如何集成shadcn/ui？ → `openui/openui-lang/examples/shadcn-chat.mdx`
- **问题**: 解析错误怎么办？ → `openui/openui-lang/troubleshooting.mdx`

---

**完整文档目录**: `docs/references/openui/`（67个文件）
**导航索引**: `docs/references/openui/AGENTS.md`

---

**最后更新**: 2026-04-21
**维护者**: ChatUI Project Team