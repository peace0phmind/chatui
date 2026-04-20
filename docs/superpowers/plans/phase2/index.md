# Phase 2: 数据库集成 - 主索引

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 完成完整Prisma schema定义和数据库迁移，建立数据持久化基础

**Architecture:** 使用Prisma ORM定义4个核心表（FlowSession、FlowData、UploadedFile、FlowHistory），应用PostgreSQL特性（JSONB、UUID、级联删除），创建查询工具函数封装数据库操作

**Tech Stack:** Prisma 7.7.0, PostgreSQL, TypeScript, UUID, JSONB

---

## Task执行顺序和依赖关系

**顺序执行**（必须按顺序完成，有依赖关系）：
- Task 1 → Task 2 → Task 3 → Task 4（Schema定义 → 迁移 → 工具函数 → 测试）

**并行执行机会**：
- Task 3中的各查询工具函数文件可并行创建（4个文件）

**验证任务**（最后执行）：
- Task 4在所有其他Task完成后执行

---

## Task清单

| Task ID | Task名称 | 文件路径 | 依赖 | 状态 |
|---------|---------|----------|------|------|
| Task 1 | 定义完整数据库Schema | [task1-define-schema.md](./task1-define-schema.md) | Phase 1完成 | ⏳ Pending |
| Task 2 | 运行数据库迁移 | [task2-run-migration.md](./task2-run-migration.md) | Task 1 | ⏳ Pending |
| Task 3 | 创建Prisma查询工具函数 | [task3-create-query-utils.md](./task3-create-query-utils.md) | Task 2 | ⏳ Pending |
| Task 4 | 测试数据库连接和基础查询 | [task4-test-database.md](./task4-test-database.md) | Task 3 | ⏳ Pending |

---

## 执行进度跟踪

### 当前状态
- **当前Task**: 未开始
- **已完成Tasks**: 0/4
- **进度**: 0% ⏳

---

## 文件结构规划（Phase 2完成后）

```
chatui/
├── prisma/
│   ├── schema.prisma          # ✅ 更新：4个完整表定义
│   └── migrations/
│       └── 001_init_flow_tables/  # ✅ 新增：初始迁移
├── lib/
│   └── database/
│       ├── flow-session.ts    # ✅ 新增：FlowSession查询工具
│       ├── flow-data.ts       # ✅ 新增：FlowData查询工具
│       ├── uploaded-file.ts   # ✅ 新增：UploadedFile查询工具
│       └── flow-history.ts    # ✅ 新增：FlowHistory查询工具
└── tests/
    └── database/
        └── database.test.ts   # ✅ 新增：数据库测试文件
```

---

## 关键成果（Phase 2完成时）

1. **完整数据库Schema定义**：4个表（FlowSession、FlowData、UploadedFile、FlowHistory）
2. **数据库迁移成功**：PostgreSQL表创建完成
3. **Prisma Client生成**：类型安全的查询接口
4. **查询工具函数**：封装常用数据库操作（CRUD）
5. **数据库测试通过**：验证CRUD、关系、级联删除

---

## 技术要点

### PostgreSQL特性应用
- **JSONB**: 用于存储灵活的流程数据（data字段）
- **String[]**: 用于存储completedNodes数组
- **UUID**: 主键使用UUID函数生成
- **onDelete: Cascade**: 删除session时自动删除关联数据

### Prisma配置要点
- **@map()**: 字段名映射（camelCase → snake_case）
- **@@map()**: 表名映射（PascalCase → snake_case）
- **@relation()**: 定义关系和级联行为
- **@index()**: 定义索引（性能优化）

---

## 下一步计划

Phase 2完成后，进入：
- **Phase 3**: Markdown解析器开发
- **Phase 4**: OpenUI组件库建设

---

## 执行方式

使用 **superpowers:subagent-driven-development** skill：
- 每个Task派遣独立subagent
- Task之间进行review
- 快速迭代，逐步完成

---

## 更新日志

- **2026-04-20**: 创建Phase 2主索引文件，拆分为4个独立Task文件