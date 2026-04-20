# Task 1: 项目初始化和核心依赖安装

> 所属Phase: [Phase 1 - 基础架构搭建](./index.md)

---

## Task信息

**Task编号**: 1
**Task名称**: 项目初始化和核心依赖安装
**依赖**: 无（首个Task）
**预计时间**: 10-15分钟

---

## Files

**将创建的文件**:
- `package.json`（自动生成）
- `.gitignore`（自动生成）

---

## Steps

- [ ] **Step 1: 创建Next.js项目**

运行命令：
```bash
bun create next-app chatui --typescript --tailwind --app --src-dir=false --import-alias="@/*"
```

Expected output:
```
✓ Created chatui directory
✓ Installed Next.js 14.x
✓ Installed TypeScript
✓ Installed Tailwind CSS
✓ Created app directory with App Router
```

说明：此命令会自动创建package.json、tsconfig.json、tailwind.config.ts、app/目录等基础结构

---

- [ ] **Step 2: 进入项目目录**

运行命令：
```bash
cd chatui
pwd
```

Expected output:
```
/Users/mind/zdjx/GuoMinPension/chatui
```

说明：确保在正确的项目目录中执行后续命令

---

- [ ] **Step 3: 检查已安装的依赖**

运行命令：
```bash
cat package.json
```

Expected output:
```json
{
  "name": "chatui",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.x",
    "react": "^18",
    "react-dom": "^18",
    "typescript": "^5"
  },
  "devDependencies": {
    "tailwindcss": "^3",
    "postcss": "^8",
    "autoprefixer": "^10"
  }
}
```

说明：验证Next.js项目初始化成功，核心依赖已安装

---

- [ ] **Step 4: 安装Shadcn UI依赖**

运行命令：
```bash
bun add class-variance-authority clsx tailwind-merge lucide-react
```

Expected output:
```
✓ Installed class-variance-authority
✓ Installed clsx
✓ Installed tailwind-merge
✓ Installed lucide-react
```

说明：这些是Shadcn UI的核心依赖，用于组件样式管理

---

- [ ] **Step 5: 验证依赖安装成功**

运行命令：
```bash
bun pm ls | grep "class-variance-authority"
```

Expected output:
```
class-variance-authority@x.x.x
```

说明：确认Shadcn UI依赖已正确安装

---

- [ ] **Step 6: 提交初始化更改**

运行命令：
```bash
git add package.json bun.lockb .gitignore
git commit -m "chore: initialize Next.js project with Bun and install Shadcn UI dependencies"
```

Expected output:
```
[main xxx] chore: initialize Next.js project with Bun and install Shadcn UI dependencies
```

说明：提交基础项目初始化的更改到git

---

## Task完成验证

Task完成后，验证：
- [ ] package.json文件存在
- [ ] .gitignore文件存在
- [ ] class-variance-authority依赖已安装
- [ ] git已提交初始化更改

---

## 下一步

完成后，进入 **[Task 2: 配置Shadcn UI和创建基础组件](./task2-shadcn-config.md)**