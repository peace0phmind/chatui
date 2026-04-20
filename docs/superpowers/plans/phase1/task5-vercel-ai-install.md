# Task 5: 安装Vercel AI SDK

> 所属Phase: [Phase 1 - 基础架构搭建](./index.md)

---

## Task信息

**Task编号**: 5
**Task名称**: 安装Vercel AI SDK
**依赖**: [Task 3](./task3-global-styles.md)（可与Task 4并行）
**预计时间**: 3-5分钟

---

## Files

**将修改的文件**:
- `package.json`（自动更新）

---

## Steps

- [ ] **Step 1: 安装Vercel AI SDK**

运行命令：
```bash
bun add ai @ai-sdk/openai
```

Expected output:
```
✓ Installed ai
✓ Installed @ai-sdk/openai
```

说明：ai是Vercel AI SDK核心包，@ai-sdk/openai是OpenAI provider

---

- [ ] **Step 2: 验证AI SDK安装**

运行命令：
```bash
bun pm ls | grep "ai"
```

Expected output:
```
ai@x.x.x
@ai-sdk/openai@x.x.x
```

---

- [ ] **Step 3: 提交Vercel AI SDK安装**

运行命令：
```bash
git add package.json bun.lockb
git commit -m "feat: install Vercel AI SDK and OpenAI provider"
```

Expected output:
```
[main xxx] feat: install Vercel AI SDK and OpenAI provider
```

---

## Task完成验证

- [ ] ai已安装
- [ ] @ai-sdk/openai已安装
- [ ] git已提交更改

---

## 下一步

完成后，进入 **[Task 6: 配置Prisma和数据库](./task6-prisma-config.md)**