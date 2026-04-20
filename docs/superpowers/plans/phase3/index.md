# Phase 3: Markdown解析器开发 - 主索引

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 开发Markdown解析器，将Markdown流程配置转换为OpenUI Component Library和System Prompt

**Architecture:** 双层转换架构：Markdown → 节点提取 → Zod Schema → OpenUI Library → System Prompt → TypeScript模块输出

**Tech Stack:** TypeScript, marked/remark, Zod, OpenUI (defineComponent, createLibrary), Bun build scripts

---

## Task执行顺序和依赖关系

**顺序执行**（必须按顺序完成）：
- Task 1 → Task 2 → Task 3 → Task 4 → Task 5

**核心架构**：
```
Markdown配置（flows/*.md）
  ↓ Task 1: 解析器核心
节点、字段、规则提取
  ↓ Task 2: Zod生成器
Zod验证Schema定义
  ↓ Task 3: OpenUI生成器
defineComponent + createLibrary
  ↓ Task 4: 构建脚本
TypeScript模块输出
  ↓ Task 5: 测试验证
解析器输出正确性验证
```

---

## Task清单

| Task ID | Task名称 | 文件路径 | 依赖 | 状态 |
|---------|---------|----------|------|------|
| Task 1 | 创建Markdown解析器核心逻辑 | [task1-parser-core.md](./task1-parser-core.md) | Phase 2完成 | ⏳ Pending |
| Task 2 | 创建Zod Schema生成器 | [task2-zod-generator.md](./task2-zod-generator.md) | Task 1 | ⏳ Pending |
| Task 3 | 创建OpenUI Library生成器 | [task3-openui-generator.md](./task3-openui-generator.md) | Task 2 | ⏳ Pending |
| Task 4 | 创建构建脚本 | [task4-build-script.md](./task4-build-script.md) | Task 3 | ⏳ Pending |
| Task 5 | 测试解析器输出 | [task5-test-parser.md](./task5-test-parser.md) | Task 4 | ⏳ Pending |

---

## 执行进度跟踪

### 当前状态
- **当前Task**: 未开始
- **已完成Tasks**: 0/5
- **进度**: 0% ⏳

---

## 文件结构规划（Phase 3完成后）

```
chatui/
├── lib/
│   ├── markdown-parser.ts         # ✅ 新增：解析器核心
│   ├── zod-generator.ts           # ✅ 新增：Zod生成器
│   └── openui-generator.ts        # ✅ 新增：OpenUI生成器
├── scripts/
│   └ build-flow-configs.ts        # ✅ 新增：构建脚本
├── generated/
│   └ flow-configs/
│       ├── pension-application.ts  # ✅ 新增：养老金流程配置
│       ├── health-insurance.ts     # ✅ 新增：医保流程配置
│       └ business-license.ts       # ✅ 新增：营业执照流程配置
└── tests/
    └── parser/
        ├── parser.test.ts          # ✅ 新增：解析器测试
        ├── zod-generator.test.ts   # ✅ 新增：Zod生成器测试
        └ openui-generator.test.ts  # ✅ 新增：OpenUI生成器测试
```

---

## 关键成果（Phase 3完成时）

1. **Markdown解析器核心**：解析流程定义、节点、字段、规则
2. **Zod Schema生成器**：从字段定义生成验证Schema
3. **OpenUI Library生成器**：生成Component Library对象
4. **构建脚本**：自动化构建流程配置
5. **测试验证**：验证生成的配置正确性

---

## 下一步计划

Phase 3完成后，进入：
- **Phase 4**: OpenUI组件库建设
- **Phase 5**: API路由实现

---

## 执行方式

使用 **superpowers:subagent-driven-development** skill：
- 每个Task派遣独立subagent
- Task之间进行review
- 快速迭代，逐步完成

---

## 更新日志

- **2026-04-20**: 创建Phase 3主索引文件，拆分为5个独立Task文件