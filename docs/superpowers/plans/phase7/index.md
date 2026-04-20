# Phase 7: Session管理实现 - 主索引

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现SessionId生成和管理功能，确保用户身份和数据持久化

**Architecture:** Cookie-based SessionId（UUID）+ Next.js SSR getServerSideProps + Prisma查询 + 自动清理策略

**Tech Stack:** Next.js 16.2.4, Node.js crypto (randomUUID), Cookie, Prisma 7.7.0, TypeScript

---

## Task执行顺序和依赖关系

**顺序执行**：
- Task 1 → Task 2 → Task 3 → Task 4 → Task 5

---

## Task清单

| Task ID | Task名称 | 文件路径 | 依赖 | 状态 |
|---------|---------|----------|------|------|
| Task 1 | 实现getSessionId函数 | [task1-get-session-id.md](./task1-get-session-id.md) | Phase 6完成 | ⏳ Pending |
| Task 2 | 实现首次访问处理流程 | [task2-first-visit.md](./task2-first-visit.md) | Task 1 | ⏳ Pending |
| Task 3 | 实现过期数据清理策略 | [task3-cleanup-strategy.md](./task3-cleanup-strategy.md) | Task 2 | ⏳ Pending |
| Task 4 | 首次访问测试 | [task4-first-visit-test.md](./task4-first-visit-test.md) | Task 3 | ⏳ Pending |
| Task 5 | Session持久化测试 | [task5-persistence-test.md](./task5-persistence-test.md) | Task 4 | ⏳ Pending |

---

## 执行进度跟踪

### 当前状态
- **当前Task**: 未开始
- **已完成Tasks**: 0/5
- **进度**: 0% ⏳

---

## 文件结构规划（Phase 7完成后）

```
chatui/
├── lib/
│   ├── session.ts                  # ✅ 新增：getSessionId函数
│   └ cleanup-expired-data.ts       # ✅ 新增：清理策略
├── app/
│   └ flows/
│       └ [flowSlug]/
│           └ page.tsx              # ✅ 更新：集成Session管理
└ tests/
    └── session/
        ├── session-id.test.ts      # ✅ 新增：Session测试
        └ first-visit.test.ts       # ✅ 新增：首次访问测试
        └ persistence.test.ts      # ✅ 新增：持久化测试
```

---

## 关键成果（Phase 7完成时）

1. **getSessionId函数**：获取或创建sessionId
2. **首次访问处理流程**：getServerSideProps集成
3. **过期数据清理策略**：自动清理24小时前数据
4. **首次访问测试**：验证sessionId生成和设置
5. **Session持久化测试**：验证数据持久化正确性

---

## 下一步计划

Phase 7完成后，进入：
- **Phase 8**: 集成测试和端到端流程

---

## 执行方式

使用 **superpowers:subagent-driven-development** skill

---

## 更新日志

- **2026-04-20**: 创建Phase 7主索引文件，拆分为5个独立Task文件