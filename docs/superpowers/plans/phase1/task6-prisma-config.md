# Task 6: 配置Prisma和数据库

> 所属Phase: [Phase 1 - 基础架构搭建](./index.md)

---

## Task信息

**Task编号**: 6
**Task名称**: 配置Prisma和数据库
**依赖**: [Task 3](./task3-global-styles.md)（需Task 4/5完成）
**预计时间**: 5-10分钟

---

## Files

**将创建的文件**:
- `.env`
- `.env.example`
- `prisma/schema.prisma`

---

## Steps

- [ ] **Step 1: 安装Prisma依赖**

运行命令：
```bash
bun add prisma @prisma/client
```

Expected output:
```
✓ Installed prisma
✓ Installed @prisma/client
```

---

- [ ] **Step 2: 初始化Prisma**

运行命令：
```bash
bunx prisma init --datasource-provider postgresql
```

Expected output:
```
✔ Your Prisma schema was created at prisma/schema.prisma
✔ You now have a .env file with the DATABASE_URL variable
```

说明：此命令会创建prisma/schema.prisma和.env文件

---

- [ ] **Step 3: 更新.env文件**

修改文件 `.env`：
```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/chatui?schema=public"

# OpenAI API（用于Vercel AI SDK）
OPENAI_API_KEY="sk-..."
```

说明：替换为实际的数据库连接字符串和OpenAI API key

---

- [ ] **Step 4: 创建.env.example文件**

创建文件 `.env.example`：
```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/chatui?schema=public"

# OpenAI API（用于Vercel AI SDK）
OPENAI_API_KEY="sk-..."
```

---

- [ ] **Step 5: 更新Prisma schema**

修改文件 `prisma/schema.prisma`：
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 基础测试模型（后续会替换为完整schema）
model TestModel {
  id        String   @id @default(uuid())
  createdAt DateTime @default(now())
}
```

---

- [ ] **Step 6: 验证Prisma文件**

运行命令：
```bash
ls -la prisma/schema.prisma .env
```

Expected output:
```
-rw-r--r--  1 user  staff  xxx .env
-rw-r--r--  1 user  staff  xxx prisma/schema.prisma
```

---

- [ ] **Step 7: 添加.env到.gitignore**

运行命令：
```bash
grep "^\.env$" .gitignore || echo ".env" >> .gitignore
```

说明：确保.env文件不被提交到git（包含敏感信息）

---

- [ ] **Step 8: 提交Prisma配置**

运行命令：
```bash
git add prisma/schema.prisma .env.example .gitignore package.json bun.lockb
git commit -m "feat: initialize Prisma with PostgreSQL and configure database connection"
```

注意：不要提交.env文件

---

## Task完成验证

- [ ] prisma/schema.prisma已创建
- [ ] .env已创建
- [ ] .env.example已创建
- [ ] .env已添加到.gitignore
- [ ] prisma和@prisma/client已安装
- [ ] git已提交更改（不含.env）

---

## 下一步

完成后，进入 **[Task 7: 创建基础目录结构](./task7-directory-structure.md)**