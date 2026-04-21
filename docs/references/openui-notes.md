# OpenUI 常用文档索引

> **技术栈**: Bun + Next.js 16.2.4 + React 19.2.4 + OpenUI + Vercel AI SDK + PostgreSQL + Prisma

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

### 快速定位技巧

- **问题**: 如何定义组件？ → `defining-components.mdx`
- **问题**: 如何渲染OpenUI输出？ → `renderer.mdx`
- **问题**: 如何集成Next.js？ → `chat/nextjs.mdx`
- **问题**: 如何使用useChat？ → `chat/hooks.mdx`
- **问题**: API路由格式是什么？ → `chat/api-contract.mdx`
- **问题**: 解析错误怎么办？ → `openui-lang/troubleshooting.mdx`

---

**完整文档目录**: `docs/references/openui/`（67个文件）
**导航索引**: `docs/references/openui/AGENTS.md`

---

**最后更新**: 2026-04-21
**维护者**: ChatUI Project Team