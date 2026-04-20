# Task 1: 定义完整数据库Schema

**Files:**
- Modify: `prisma/schema.prisma`（完整更新4个表定义）
- Reference: `docs/specs/data-model.md`（Prisma Schema定义参考）

---

## 目标

定义4个核心表的完整Prisma schema，包括所有字段、关系、索引、级联删除规则。

---

## 实施步骤

### Step 1: 读取现有schema和参考文档

- [ ] **读取现有Prisma schema**

```bash
cat prisma/schema.prisma
```

确认当前schema状态（Phase 1已完成基础配置）。

- [ ] **读取完整Schema参考**

参考文档：`docs/specs/data-model.md` 的 Prisma Schema定义章节（行240-316）。

---

### Step 2: 更新FlowSession表定义

- [ ] **定义FlowSession表（流程会话）**

```prisma
// 流程会话表
model FlowSession {
  id              String   @id @default(uuid())
  sessionId       String   @unique @map("session_id")
  flowId          String   @map("flow_id")
  currentNode     String   @map("current_node")
  completedNodes  String[] @default([]) @map("completed_nodes")
  status          String   @default("in-progress")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
  completedAt     DateTime? @map("completed_at")

  // 关联关系
  flowData        FlowData[]
  uploadedFiles   UploadedFile[]
  flowHistory     FlowHistory[]

  @@map("flow_sessions")
}
```

**字段说明**：
- `sessionId`: 临时会话ID（用户标识，唯一）
- `flowId`: 流程ID（如：pension-application）
- `currentNode`: 当前节点ID
- `completedNodes`: 已完成节点列表（PostgreSQL数组）
- `status`: 流程状态（in-progress、completed、abandoned）
- `onDelete: Cascade`: 稍后在FlowData等表定义

---

### Step 3: 更新FlowData表定义

- [ ] **定义FlowData表（流程数据）**

```prisma
// 流程数据表
model FlowData {
  id              String   @id @default(uuid())
  sessionId       String   @map("session_id")
  nodeId          String   @map("node_id")
  data            Json     // PostgreSQL JSONB
  validationStatus String  @default("pending") @map("validation_status")
  createdAt       DateTime @default(now()) @map("created_at")

  // 关联关系
  session         FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@index([sessionId])  // 性能优化索引
  @@map("flow_data")
}
```

**关键特性**：
- `Json`类型：使用PostgreSQL JSONB存储灵活数据
- `onDelete: Cascade`: 删除FlowSession时自动删除关联数据
- `@@index([sessionId])`: 查询性能优化

---

### Step 4: 更新UploadedFile表定义

- [ ] **定义UploadedFile表（上传文件）**

```prisma
// 上传文件表
model UploadedFile {
  id          String   @id @default(uuid())
  sessionId   String   @map("session_id")
  nodeId      String   @map("node_id")
  fileName    String   @map("file_name")
  fileUrl     String   @map("file_url")
  fileType    String   @map("file_type")
  fileSize    Int      @map("file_size")
  uploadedAt  DateTime @default(now()) @map("uploaded_at")

  // 关联关系
  session     FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@index([sessionId])  // 性能优化索引
  @@map("uploaded_files")
}
```

**字段说明**：
- `fileUrl`: 文件存储URL（如：S3 URL或本地路径）
- `fileType`: 文件类型（pdf、jpg、png）
- `fileSize`: 文件大小（字节）

---

### Step 5: 更新FlowHistory表定义

- [ ] **定义FlowHistory表（流程历史记录）**

```prisma
// 流程历史记录表
model FlowHistory {
  id        String   @id @default(uuid())
  sessionId String   @map("session_id")
  flowId    String   @map("flow_id")
  status    String
  data      Json     // PostgreSQL JSONB
  createdAt DateTime @default(now()) @map("created_at")

  // 关联关系
  session   FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@map("flow_history")
}
```

**用途**：
- 记录所有流程操作历史（审计日志）
- 用于追踪流程状态变化

---

### Step 6: 完整schema.prisma文件

- [ ] **更新完整的schema.prisma**

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 流程会话表
model FlowSession {
  id              String   @id @default(uuid())
  sessionId       String   @unique @map("session_id")
  flowId          String   @map("flow_id")
  currentNode     String   @map("current_node")
  completedNodes  String[] @default([]) @map("completed_nodes")
  status          String   @default("in-progress")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
  completedAt     DateTime? @map("completed_at")

  // 关联关系
  flowData        FlowData[]
  uploadedFiles   UploadedFile[]
  flowHistory     FlowHistory[]

  @@map("flow_sessions")
}

// 流程数据表
model FlowData {
  id              String   @id @default(uuid())
  sessionId       String   @map("session_id")
  nodeId          String   @map("node_id")
  data            Json     // PostgreSQL JSONB
  validationStatus String  @default("pending") @map("validation_status")
  createdAt       DateTime @default(now()) @map("created_at")

  // 关联关系
  session         FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@index([sessionId])  // 性能优化索引
  @@map("flow_data")
}

// 上传文件表
model UploadedFile {
  id          String   @id @default(uuid())
  sessionId   String   @map("session_id")
  nodeId      String   @map("node_id")
  fileName    String   @map("file_name")
  fileUrl     String   @map("file_url")
  fileType    String   @map("file_type")
  fileSize    Int      @map("file_size")
  uploadedAt  DateTime @default(now()) @map("uploaded_at")

  // 关联关系
  session     FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@index([sessionId])  // 性能优化索引
  @@map("uploaded_files")
}

// 流程历史记录表
model FlowHistory {
  id        String   @id @default(uuid())
  sessionId String   @map("session_id")
  flowId    String   @map("flow_id")
  status    String
  data      Json     // PostgreSQL JSONB
  createdAt DateTime @default(now()) @map("created_at")

  // 关联关系
  session   FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@map("flow_history")
}
```

**验证**：
- 所有4个表定义完整
- 所有字段映射正确（camelCase → snake_case）
- 所有关系定义正确（onDelete: Cascade）
- 所有索引定义正确

---

### Step 7: 验证schema语法

- [ ] **验证Prisma schema语法**

```bash
bunx prisma validate
```

Expected output:
```
Prisma schema validated successfully.
```

如果出现错误，检查：
- 字段名拼写
- 关系定义语法
- @map() 和 @@map() 使用

---

### Step 8: 格式化schema文件

- [ ] **格式化schema文件**

```bash
bunx prisma format
```

Expected output:
```
prisma/schema.prisma formatted successfully.
```

---

### Step 9: Commit

- [ ] **提交schema定义**

```bash
git add prisma/schema.prisma
git commit -m "feat: define complete Prisma schema with 4 tables (FlowSession, FlowData, UploadedFile, FlowHistory)"
```

---

## 验收标准

Task 1完成验收：
- [ ] prisma/schema.prisma包含4个完整表定义
- [ ] 所有字段映射正确（camelCase → snake_case）
- [ ] 所有关系定义正确（onDelete: Cascade）
- [ ] 所有索引定义正确
- [ ] Prisma validate通过
- [ ] Schema格式化完成
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 2: 运行数据库迁移**

---

## 更新日志

- **2026-04-20**: 创建Task 1详细文档