# Phase 7: Session管理实现 - 实施计划

> **状态**: ⏳ Pending（等待执行）
> **依赖**: Phase 6完成
> **预计用时**: 1天

---

## Phase目标

实现SessionId生成和管理功能，确保用户身份和数据持久化。

---

## 前期准备

**Session管理已完成详细设计**，参考：
- `docs/specs/session-management.md` - 完整Session管理设计文档

Phase 7主要工作是将设计文档中的内容实现为代码。

---

## 主要任务

### Task 1: 实现getSessionId函数

**目标**: 获取或创建sessionId的核心函数

**功能设计**:
- [ ] 从cookie读取sessionId
- [ ] 首次访问时生成新sessionId（UUID）
- [ ] 设置cookie（24小时过期）
- [ ] 支持getServerSideProps和API Route调用

**文件**:
- `lib/session.ts`

**核心代码**（参考session-management.md）:
```typescript
import { randomUUID } from 'crypto';

export function getSessionId(req, res?): string {
  // 从cookie读取
  const sessionId = req.cookies.sessionId;

  if (sessionId) {
    return sessionId;
  }

  // 首次访问，生成新sessionId
  const newSessionId = randomUUID();

  // 设置cookie
  if (res) {
    res.setHeader('Set-Cookie', [
      `sessionId=${newSessionId}`,
      'Path=/',
      'Max-Age=86400',
      'HttpOnly',
      'SameSite=Lax'
    ].join('; '));
  }

  return newSessionId;
}
```

---

### Task 2: 实现首次访问处理流程

**目标**: getServerSideProps中的sessionId管理

**处理流程**:
- [ ] 检查cookie中是否有sessionId
- [ ] 无sessionId时生成并设置
- [ ] 加载未完成的流程状态
- [ ] 返回props给前端组件

**文件**:
- `app/flows/[flowSlug]/page.tsx`（getServerSideProps）

**核心代码**:
```typescript
export async function getServerSideProps(context) {
  const sessionId = getSessionId(context.req, context.res);

  const flowSession = await prisma.flowSession.findFirst({
    where: { sessionId, status: 'in-progress' }
  });

  return {
    props: {
      sessionId,
      flowSession: flowSession || null
    }
  };
}
```

---

### Task 3: 实现过期数据清理策略

**目标**: 定时清理过期的流程数据

**清理策略**:
- [ ] 清理24小时前的session数据
- [ ] 使用Prisma批量删除
- [ ] 创建清理函数
- [ ] 配置定时任务（可选）

**文件**:
- `lib/cleanup-expired-data.ts`

**清理代码**:
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function cleanupExpiredFlowData() {
  const expiredThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000);

  await prisma.flowSession.deleteMany({
    where: {
      updatedAt: {
        lt: expiredThreshold
      }
    }
  });
}
```

---

### Task 4: 首次访问测试

**目标**: 验证sessionId生成和设置正确

**测试内容**:
- [ ] 测试首次访问生成sessionId
- [ ] 测试cookie正确设置
- [ ] 测试后续访问读取sessionId
- [ ] 测试sessionId跨页面保持
- [ ] 测试过期数据清理

---

### Task 5: Session持久化测试

**目标**: 验证session数据持久化正确

**测试内容**:
- [ ] 测试用户填写数据保存
- [ ] 测试中断后继续流程
- [ ] 测试跨设备同步（相同sessionId）
- [ ] 测试流程完成后session状态

---

## Session管理要点

### Cookie配置

**关键参数**:
- Max-Age: 86400（24小时）
- HttpOnly: 防止XSS读取
- SameSite: Lax（CSRF保护）
- Path: /（全站可用）

### SessionId生成

**生成方式**:
- 使用UUID v4（randomUUID()）
- 格式：550e8400-e29b-41d4-a716-446655440000

### 数据库关联

**关联查询**:
- FlowSession通过sessionId关联所有数据
- 删除session时级联删除所有关联数据（onDelete: Cascade）

---

## 技术要点

### Next.js Cookie操作

- getServerSideProps中使用context.req.cookies读取
- 使用res.setHeader设置cookie
- API Route中使用req.cookies.get()和response.cookies.set()

### Prisma级联删除

- 定义onDelete: Cascade关系
- 删除FlowSession自动删除FlowData、UploadedFile

### 安全考虑

- HttpOnly防止XSS
- SameSite防止CSRF
- 不在URL中传递sessionId
- 不在界面显示sessionId

---

## 依赖关系

**输入依赖**:
- Phase 6完成（前端页面已创建）
- docs/specs/session-management.md（完整设计文档）

**输出成果**:
- getSessionId函数实现
- 首次访问处理流程实现
- 过期数据清理策略实现
- Session相关测试文件

---

## 验收标准

Phase 7完成验收：
- [ ] getSessionId函数实现完成
- [ ] 首次访问正确生成sessionId
- [ ] cookie正确设置（24小时过期）
- [ ] 后续访问正确读取sessionId
- [ ] 过期数据清理策略实现
- [ ] 所有Session测试通过
- [ ] Git提交所有更改

---

## Git提交规划

预期commits：
1. `feat: implement getSessionId function`
2. `feat: implement first-visit session handling in getServerSideProps`
3. `feat: implement expired data cleanup strategy`
4. `test: add session management tests`

---

## 下一步

完成后进入 **Phase 8: 集成测试和端到端流程**

---

## 更新日志

- **2026-04-20**: 创建Phase 7实施计划文档