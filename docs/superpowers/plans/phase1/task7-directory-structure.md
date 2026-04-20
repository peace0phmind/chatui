# Task 7: 创建基础目录结构

> 所属Phase: [Phase 1 - 基础架构搭建](./index.md)

---

## Task信息

**Task编号**: 7
**Task名称**: 创建基础目录结构
**依赖**: [Task 6](./task6-prisma-config.md)
**预计时间**: 3-5分钟

---

## Files

**将创建的文件**:
- `flows/.gitkeep`
- `generated/.gitkeep`

---

## Steps

- [ ] **Step 1: 创建flows目录**

运行命令：
```bash
mkdir -p flows
touch flows/.gitkeep
```

说明：flows目录用于存放Markdown配置文件

---

- [ ] **Step 2: 创建generated目录**

运行命令：
```bash
mkdir -p generated/flow-configs
touch generated/.gitkeep
```

说明：generated目录用于存放Markdown解析器生成的TypeScript文件

---

- [ ] **Step 3: 确认components/ui目录**

运行命令：
```bash
mkdir -p components/ui
ls -la components/
```

Expected output:
```
drwxr-xr-x  user  staff  xxx ui
```

---

- [ ] **Step 4: 验证目录结构**

运行命令：
```bash
ls -la flows generated components lib app prisma
```

Expected output: 确认所有目录都存在

---

- [ ] **Step 5: 提交目录结构**

运行命令：
```bash
git add flows/.gitkeep generated/.gitkeep
git commit -m "chore: create flows and generated directory structure"
```

---

## Task完成验证

- [ ] flows目录已创建
- [ ] generated目录已创建
- [ ] components/ui目录已创建
- [ ] git已提交更改

---

## 下一步

完成后，进入 **[Task 8: 验证项目可以启动](./task8-verification.md)**