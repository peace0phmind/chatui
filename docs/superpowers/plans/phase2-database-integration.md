# Phase 2: 数据库集成 - 实施计划

> **状态**: ⏳ Pending（等待执行）
> **依赖**: Phase 1完成
> **预计用时**: 1-2天

---

## Phase目标

完成完整Prisma schema定义和数据库迁移，建立数据持久化基础。

---

## 主要任务

### Task 1: 定义完整数据库Schema

**目标**: 定义4个核心表的完整Prisma schema

**表结构**:
1. **FlowSession** - 流程会话表
   - 字段：sessionId、flowId、currentNode、completedNodes、status等
   - 关系：关联FlowData、UploadedFile、FlowHistory

2. **FlowData** - 流程数据表
   - 字段：sessionId、nodeId、data（JSONB）、validationStatus等
   - 关系：关联FlowSession

3. **UploadedFile** - 上传文件表
   - 字段：sessionId、nodeId、fileName、fileUrl、fileType等
   - 关系：关联FlowSession

4. **FlowHistory** - 流程历史表
   - 字段：sessionId、flowId、status、data（JSONB）等
   - 用途：审计日志

**实施步骤**:
- [ ] 参考 docs/specs/data-model.md 的完整schema定义
- [ ] 更新 prisma/schema.prisma 文件
- [ ] 定义所有字段、关系、索引
- [ ] 添加 onDelete: Cascade 级联删除

---

### Task 2: 运行数据库迁移

**目标**: 将schema变更应用到数据库

**步骤**:
- [ ] 确认PostgreSQL服务已启动
- [ ] 确认DATABASE_URL配置正确
- [ ] 运行迁移命令：`bunx prisma migrate dev --name init_flow_tables`
- [ ] 验证迁移成功
- [ ] 生成Prisma Client：`bunx prisma generate`

---

### Task 3: 创建Prisma查询工具函数

**目标**: 创建常用的数据库查询工具函数

**函数清单**:
- [ ] `lib/database/flow-session.ts`
  - createFlowSession()
  - getFlowSession()
  - updateFlowSession()
  - deleteFlowSession()

- [ ] `lib/database/flow-data.ts`
  - saveFlowData()
  - getFlowData()
  - updateFlowData()

- [ ] `lib/database/uploaded-file.ts`
  - createUploadedFile()
  - getUploadedFiles()

- [ ] `lib/database/flow-history.ts`
  - createFlowHistory()
  - getFlowHistory()

---

### Task 4: 测试数据库连接和基础查询

**目标**: 验证数据库操作正确性

**测试内容**:
- [ ] 测试Prisma Client连接
- [ ] 测试FlowSession CRUD操作
- [ ] 测试FlowData JSONB存储和查询
- [ ] 测试级联删除（onDelete: Cascade）
- [ ] 测试数据关系查询（include）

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

## 依赖关系

**输入依赖**:
- Phase 1完成（Prisma已初始化）
- docs/specs/data-model.md（完整schema定义）
- docs/specs/session-management.md（sessionId设计）

**输出成果**:
- 完整数据库schema（4个表）
- Prisma迁移文件
- 数据库查询工具函数
- 测试通过的数据库操作

---

## 验收标准

Phase 2完成验收：
- [ ] prisma/schema.prisma包含4个完整表定义
- [ ] 数据库迁移成功执行
- [ ] Prisma Client正确生成
- [ ] 所有查询工具函数已创建
- [ ] 所有测试通过（CRUD、关系、级联删除）
- [ ] Git提交所有更改

---

## Git提交规划

预期commits：
1. `feat: define complete Prisma schema with 4 tables`
2. `feat: run database migration for flow tables`
3. `feat: create Prisma query utility functions`
4. `test: add database operation tests`

---

## 下一步

完成后进入 **Phase 3: Markdown解析器开发**

---

## 更新日志

- **2026-04-20**: 创建Phase 2实施计划文档