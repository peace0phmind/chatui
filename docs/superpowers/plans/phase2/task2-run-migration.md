# Task 2: 运行数据库迁移

**Files:**
- Create: `prisma/migrations/001_init_flow_tables/migration.sql`（自动生成）
- Modify: `prisma/schema.prisma`（已完成）
- Reference: `docs/specs/data-model.md`（PostgreSQL Schema参考）

---

## 目标

将schema变更应用到PostgreSQL数据库，生成Prisma Client。

---

## 前置条件检查

- [ ] **确认PostgreSQL服务已启动**

检查数据库连接状态。

- [ ] **确认DATABASE_URL配置正确**

```bash
cat .env
```

Expected output包含：
```
DATABASE_URL="postgresql://user:password@localhost:5432/chatui?schema=public"
```

如果DATABASE_URL未配置，需要先配置：
```bash
echo 'DATABASE_URL="postgresql://user:password@localhost:5432/chatui?schema=public"' >> .env
```

---

## 实施步骤

### Step 1: 确认数据库连接

- [ ] **测试数据库连接**

```bash
bunx prisma db pull
```

Expected output:
```
Prisma schema pulled from your database successfully.
```

如果失败，检查：
- PostgreSQL服务是否运行
- DATABASE_URL是否正确
- 数据库是否存在（可能需要创建）

- [ ] **创建数据库（如果不存在）**

```bash
bunx prisma db push --skip-generate
```

这会创建数据库（如果不存在）并应用schema。

---

### Step 2: 创建迁移

- [ ] **运行初始迁移**

```bash
bunx prisma migrate dev --name init_flow_tables
```

Expected output:
```
Applying migration `20260420_init_flow_tables`

The following migration(s) have been created and applied:
migrations/
  └─ 20260420_init_flow_tables/
      └─ migration.sql

Your database is now in sync with your Prisma schema.

✔ Generated Prisma Client (v7.7.0) to ./node_modules/.prisma/client in XXXms
```

**迁移文件内容**（自动生成）：
```sql
-- CreateTable
CREATE TABLE "flow_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" VARCHAR(255) NOT NULL,
    "flow_id" VARCHAR(255) NOT NULL,
    "current_node" VARCHAR(255) NOT NULL,
    "completed_nodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" VARCHAR(50) NOT NULL DEFAULT 'in-progress',
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,
    "completed_at" TIMESTAMP(6),

    CONSTRAINT "flow_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flow_data" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" VARCHAR(255) NOT NULL,
    "node_id" VARCHAR(255) NOT NULL,
    "data" JSONB NOT NULL,
    "validation_status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flow_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "uploaded_files" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" VARCHAR(255) NOT NULL,
    "node_id" VARCHAR(255) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_type" VARCHAR(50) NOT NULL,
    "file_size" INTEGER NOT NULL,
    "uploaded_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uploaded_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flow_history" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" VARCHAR(255) NOT NULL,
    "flow_id" VARCHAR(255) NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "data" JSONB NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flow_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flow_sessions_session_id_key" ON "flow_sessions"("session_id");

-- CreateIndex
CREATE INDEX "flow_data_session_id_idx" ON "flow_data"("session_id");

-- CreateIndex
CREATE INDEX "uploaded_files_session_id_idx" ON "uploaded_files"("session_id");

-- AddForeignKey
ALTER TABLE "flow_data" ADD CONSTRAINT "flow_data_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "flow_sessions"("session_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "uploaded_files" ADD CONSTRAINT "uploaded_files_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "flow_sessions"("session_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flow_history" ADD CONSTRAINT "flow_history_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "flow_sessions"("session_id") ON DELETE CASCADE ON UPDATE CASCADE;
```

---

### Step 3: 验证迁移成功

- [ ] **检查迁移状态**

```bash
bunx prisma migrate status
```

Expected output:
```
Database schema is up to date!
```

- [ ] **检查数据库表结构**

使用Prisma Studio可视化查看：
```bash
bunx prisma studio
```

打开浏览器（http://localhost:5555），确认：
- 4个表已创建（flow_sessions、flow_data、uploaded_files、flow_history）
- 字段名称正确（snake_case）
- 关系正确（外键）

---

### Step 4: 生成Prisma Client

- [ ] **手动生成Prisma Client（如果未自动生成）**

```bash
bunx prisma generate
```

Expected output:
```
✔ Generated Prisma Client (v7.7.0) to ./node_modules/.prisma/client in XXXms
✔ Generated Prisma Client (v7.7.0) can be run into ./node_modules/@prisma/client in XXXms

You can now start using Prisma Client in your code:
```

**Prisma Client路径**：
- `node_modules/.prisma/client`（内部使用）
- `node_modules/@prisma/client`（导入路径）

---

### Step 5: 测试Prisma Client导入

- [ ] **创建测试文件验证导入**

创建 `lib/prisma.ts`：
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;
```

- [ ] **验证导入无错误**

```bash
bun run lib/prisma.ts
```

Expected output:
```
(no output or successful execution)
```

如果出现错误，检查：
- Prisma Client是否正确生成
- 导入路径是否正确

---

### Step 6: Commit

- [ ] **提交迁移文件和Prisma Client配置**

```bash
git add prisma/migrations/
git add lib/prisma.ts
git commit -m "feat: run database migration for flow tables and generate Prisma Client"
```

---

## 验收标准

Task 2完成验收：
- [ ] PostgreSQL数据库连接成功
- [ ] DATABASE_URL配置正确
- [ ] 迁移成功执行（4个表创建）
- [ ] 迁移文件生成正确
- [ ] Prisma Client正确生成
- [ ] Prisma Studio可视化确认表结构
- [ ] Prisma Client导入测试成功
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 3: 创建Prisma查询工具函数**

---

## 更新日志

- **2026-04-20**: 创建Task 2详细文档