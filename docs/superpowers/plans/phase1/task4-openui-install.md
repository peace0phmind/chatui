# Task 4: 安装OpenUI依赖

> 所属Phase: [Phase 1 - 基础架构搭建](./index.md)

---

## Task信息

**Task编号**: 4
**Task名称**: 安装OpenUI依赖
**依赖**: [Task 3](./task3-global-styles.md)（可与Task 5并行）
**预计时间**: 3-5分钟

---

## Files

**将修改的文件**:
- `package.json`（自动更新）

---

## Steps

- [ ] **Step 1: 安装OpenUI React包**

运行命令：
```bash
bun add @openuidev/react-lang @openuidev/react-ui
```

Expected output:
```
✓ Installed @openuidev/react-lang
✓ Installed @openuidev/react-ui
```

说明：这是OpenUI的核心React渲染引擎

---

- [ ] **Step 2: 安装Zod依赖**

运行命令：
```bash
bun add zod
```

Expected output:
```
✓ Installed zod
```

说明：OpenUI使用Zod定义组件schema

---

- [ ] **Step 3: 验证OpenUI依赖安装**

运行命令：
```bash
bun pm ls | grep "@openuidev"
```

Expected output:
```
@openuidev/react-lang@x.x.x
@openuidev/react-ui@x.x.x
```

---

- [ ] **Step 4: 提交OpenUI依赖安装**

运行命令：
```bash
git add package.json bun.lockb
git commit -m "feat: install OpenUI dependencies (@openuidev/react-lang, @openuidev/react-ui, zod)"
```

Expected output:
```
[main xxx] feat: install OpenUI dependencies (@openuidev/react-lang, @openuidev/react-ui, zod)
```

---

## Task完成验证

- [ ] @openuidev/react-lang已安装
- [ ] @openuidev/react-ui已安装
- [ ] zod已安装
- [ ] git已提交更改

---

## 下一步

完成后，进入 **[Task 6: 配置Prisma和数据库](./task6-prisma-config.md)**