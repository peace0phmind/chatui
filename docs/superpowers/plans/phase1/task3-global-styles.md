# Task 3: 配置全局样式和CSS变量

> 所属Phase: [Phase 1 - 基础架构搭建](./index.md)

---

## Task信息

**Task编号**: 3
**Task名称**: 配置全局样式和CSS变量
**依赖**: [Task 2](./task2-shadcn-config.md)
**预计时间**: 5-10分钟

---

## Files

**将修改的文件**:
- `app/globals.css`

---

## Steps

- [ ] **Step 1: 更新globals.css文件**

修改文件 `app/globals.css`，替换为以下内容：
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

说明：这是Shadcn UI的标准CSS变量配置，支持light和dark模式

---

- [ ] **Step 2: 验证globals.css文件**

运行命令：
```bash
head -20 app/globals.css
```

Expected output:
```
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
```

---

- [ ] **Step 3: 提交全局样式更改**

运行命令：
```bash
git add app/globals.css
git commit -m "feat: configure Shadcn UI CSS variables and global styles"
```

Expected output:
```
[main xxx] feat: configure Shadcn UI CSS variables and global styles
```

---

## Task完成验证

- [ ] app/globals.css已更新
- [ ] CSS变量已定义（light和dark模式）
- [ ] git已提交更改

---

## 下一步

完成后，可并行执行：
- **[Task 4: 安装OpenUI依赖](./task4-openui-install.md)**
- **[Task 5: 安装Vercel AI SDK](./task5-vercel-ai-install.md)**