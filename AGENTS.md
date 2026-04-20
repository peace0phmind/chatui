# ChatUI 项目导航索引

> **Human steers, Agent executes** - 这是项目的信息架构地图，所有Agent应首先阅读此文档。

---

## 项目概述

**项目名称**: Markdown驱动的业务流程平台
**当前状态**: Phase 1完成，准备进入Phase 2
**更新日期**: 2026-04-20

**核心技术栈**: Bun + Next.js 16.2.4 + React 19.2.4 + OpenUI + Vercel AI SDK + PostgreSQL + Prisma

---

## 文档导航地图

### 📊 项目进度跟踪

| 文档路径 | 内容说明 | 快速定位 |
|---------|---------|---------|
| **docs/superpowers/plans/project-progress.md** | 总体进度跟踪、Phase状态、里程碑、待办事项 | 项目总览、当前状态 |

---

### 🏗️ 架构文档 (Architecture)

**目录**: `docs/architecture/`

| 文档 | 说明 | 关键信息 |
|------|------|---------|
| **tech-stack.md** | 技术栈职责分配 | 各技术栈详细职责、协作流程、依赖关系 |
| **decisions.md** | 架构决策记录 | 关键技术选型、设计决策理由 |
| **naming-conventions.md** | 命名约定 | flowId vs flowSlug、数据库命名、文件命名规则 |
| **phase1-summary.md** | Phase 1完成总结 | 基础架构搭建成果、验收结果、关键文件清单 |

**典型使用场景**:
- 理解技术栈职责 → `tech-stack.md`
- 理解命名规则 → `naming-conventions.md`
- 查看Phase 1成果 → `phase1-summary.md`

---

### 📋 规范文档 (Specifications)

**目录**: `docs/specs/`

| 文档 | 说明 | 关键信息 |
|------|------|---------|
| **markdown-config-spec.md** | Markdown配置规范 | Markdown格式定义、节点结构、字段配置示例 |
| **workflow.md** | 工作流程设计 | 用户对话流程、数据流转、状态管理 |
| **data-model.md** | 数据模型设计 | FlowData、NodeData、Prisma Schema、数据库表结构 |
| **session-management.md** | Session管理设计 | 临时Session策略、数据清理、过期处理 |

**典型使用场景**:
- 设计Markdown流程 → `markdown-config-spec.md`
- 实现数据库 → `data-model.md`（包含完整Prisma Schema）
- 实现Session管理 → `session-management.md`

---

### 📚 参考文档 (References)

**目录**: `docs/references/`

| 文档 | 说明 | 关键信息 |
|------|------|---------|
| **OpenUI-thesysdev-official-documentation.md** | OpenUI官方文档 | API使用、组件定义、System Prompt生成 |
| **OpenUI-integration-guide.md** | OpenUI集成指南 | Next.js集成步骤、Renderer使用示例 |
| **OpenUI-component-definition-analysis.md** | OpenUI组件定义分析 | defineComponent用法、Zod Schema、嵌套组件 |
| **OpenUI-vercel-ai-chat-example-analysis.md** | Vercel AI Chat示例分析 | useChat hook、UIMessage格式、API路由 |
| **Vercel-AI-SDK-documentation-summary.md** | Vercel AI SDK文档摘要 | streamText、convertToModelMessages、UIMessage格式 |

**典型使用场景**:
- 集成OpenUI → `OpenUI-integration-guide.md`
- 定义组件 → `OpenUI-component-definition-analysis.md`
- 使用Vercel AI SDK → `Vercel-AI-SDK-documentation-summary.md`

---

### 🗺️ 实施计划 (Implementation Plans)

**目录**: `docs/superpowers/plans/`

#### Phase 1: 基础架构搭建 ✅ (已完成)

| 文档 | 说明 | 状态 |
|------|------|------|
| **phase1-infrastructure-setup.md** | Phase 1总计划 | ✅ 完成 |
| **phase1/index.md** | Phase 1任务索引 | ✅ 完成 |
| **phase1/task1-project-init.md** | Task 1: Next.js项目初始化 | ✅ 完成 |
| **phase1/task2-shadcn-config.md** | Task 2: Shadcn UI配置 | ✅ 完成 |
| **phase1/task3-global-styles.md** | Task 3: 全局样式配置 | ✅ 完成 |
| **phase1/task4-openui-install.md** | Task 4: OpenUI安装 | ✅ 完成 |
| **phase1/task5-vercel-ai-install.md** | Task 5: Vercel AI SDK安装 | ✅ 完成 |
| **phase1/task6-prisma-config.md** | Task 6: Prisma配置 | ✅ 完成 |
| **phase1/task7-directory-structure.md** | Task 7: 目录结构创建 | ✅ 完成 |
| **phase1/task8-verification.md** | Task 8: 验收测试 | ✅ 完成 |
| **phase1/task9-summary.md** | Task 9: Phase 1总结 | ✅ 完成 |

#### Phase 2-8: 待执行

| Phase | 文档 | 主要任务 | 状态 |
|-------|------|---------|------|
| **Phase 2** | phase2-database-integration.md | Prisma Schema定义、数据库迁移、查询工具 | ⏳ Pending |
| **Phase 3** | phase3-markdown-parser.md | Markdown解析器、Zod生成器、构建脚本 | ⏳ Pending |
| **Phase 4** | phase4-openui-components.md | IdentityForm、BasicInfoForm、FileUploader组件 | ⏳ Pending |
| **Phase 5** | phase5-api-routes.md | /api/chat、/api/flow/* 路由实现 | ⏳ Pending |
| **Phase 6** | phase6-frontend-pages.md | 流程页面、聊天界面、OpenUI Renderer集成 | ⏳ Pending |
| **Phase 7** | phase7-session-management.md | Session管理、数据清理策略 | ⏳ Pending |
| **Phase 8** | phase8-integration-testing.md | E2E测试、性能测试、最终验收 | ⏳ Pending |

---

## 快速查找指南

### 按场景查找文档

| 场景 | 推荐文档路径 |
|------|-------------|
| **理解项目总体状态** | docs/superpowers/plans/project-progress.md |
| **理解技术栈职责** | docs/architecture/tech-stack.md |
| **设计Markdown流程配置** | docs/specs/markdown-config-spec.md |
| **实现数据库Schema** | docs/specs/data-model.md → Prisma Schema定义 |
| **集成OpenUI** | docs/references/OpenUI-integration-guide.md |
| **定义OpenUI组件** | docs/references/OpenUI-component-definition-analysis.md |
| **使用Vercel AI SDK** | docs/references/Vercel-AI-SDK-documentation-summary.md |
| **实现Session管理** | docs/specs/session-management.md |
| **查看命名约定** | docs/architecture/naming-conventions.md |
| **查看Phase 1成果** | docs/architecture/phase1-summary.md |
| **执行Phase 2** | docs/superpowers/plans/phase2-database-integration.md |

---

## 技术栈关键文档映射

### Markdown层

**相关文档**:
- 配置规范: `docs/specs/markdown-config-spec.md`
- 解析器设计: `docs/architecture/tech-stack.md` (Markdown解析器章节)

### OpenUI层

**相关文档**:
- 官方文档: `docs/references/OpenUI-thesysdev-official-documentation.md`
- 集成指南: `docs/references/OpenUI-integration-guide.md`
- 组件定义: `docs/references/OpenUI-component-definition-analysis.md`
- 技术栈职责: `docs/architecture/tech-stack.md` (OpenUI章节)

### Vercel AI SDK层

**相关文档**:
- 文档摘要: `docs/references/Vercel-AI-SDK-documentation-summary.md`
- 示例分析: `docs/references/OpenUI-vercel-ai-chat-example-analysis.md`
- 技术栈职责: `docs/architecture/tech-stack.md` (Vercel AI SDK章节)

### 数据库层

**相关文档**:
- 数据模型: `docs/specs/data-model.md` (包含完整Prisma Schema)
- Session管理: `docs/specs/session-management.md`
- 技术栈职责: `docs/architecture/tech-stack.md` (数据库章节)

---

## 当前工作重点

**当前Phase**: Phase 1已完成，准备进入Phase 2

**Phase 2准备清单**:
- [ ] 配置PostgreSQL数据库（DATABASE_URL）
- [ ] 复习 `docs/specs/data-model.md`（Prisma Schema定义）
- [ ] 阅读 `docs/superpowers/plans/phase2-database-integration.md`

**下一步行动**: 开始Phase 2数据库集成

---

## 文档维护原则

### 信息架构设计

1. **AGENTS.md是导航中心** - 所有Agent必须首先读取此文档
2. **分类清晰** - Architecture、Specs、References、Plans四层分类
3. **快速定位** - 提供场景导向的文档查找表
4. **避免盲搜索** - 通过导航地图直接定位，减少Glob/Grep调用

### 文档更新规则

- **新增文档** → 更新AGENTS.md索引
- **文档变更** → 更新AGENTS.md中的说明
- **Phase完成** → 更新project-progress.md状态
- **架构决策** → 更新decisions.md

---

## Next.js版本警告

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

**最后更新**: 2026-04-20
**维护者**: Claude Agent System