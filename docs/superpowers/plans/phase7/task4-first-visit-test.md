# Task 4: 首次访问测试

> 所属Phase: [Phase 7 - Session管理实现](./index.md)

---

## Task信息

**Task编号**: 4
**Task名称**: 首次访问测试
**依赖**: Task 3完成（过期数据清理策略已实现）
**预计时间**: 30-40分钟

---

## Files

**将创建的文件**:
- `tests/session/session-id.test.ts`（新建）
- `tests/session/first-visit.test.ts`（新建）

**参考文档**:
- `docs/specs/session-management.md`（测试策略，行456-516）

---

## 目标

验证sessionId生成和设置正确，包括首次访问生成、cookie设置、后续访问读取、sessionId跨页面保持。

---

## Steps

- [ ] **Step 1: 创建tests/session目录**

运行命令：
```bash
mkdir -p tests/session
```

Expected output:
```
Created tests/session directory
```

说明：创建Session测试专用目录

---

- [ ] **Step 2: 实现session-id.test.ts（单元测试）**

创建文件：`tests/session/session-id.test.ts`

```typescript
// tests/session/session-id.test.ts
import { describe, it, expect, jest } from 'bun:test';
import { getSessionId, generateNewSessionId } from '@/lib/session';

describe('SessionId管理', () => {
  describe('generateNewSessionId', () => {
    it('应生成有效的UUID格式sessionId', () => {
      const sessionId = generateNewSessionId();

      // UUID v4格式验证
      expect(sessionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('应生成唯一的sessionId', () => {
      const sessionId1 = generateNewSessionId();
      const sessionId2 = generateNewSessionId();

      expect(sessionId1).not.toBe(sessionId2);
    });

    it('应生成符合RFC 4122标准的UUID', () => {
      const sessionId = generateNewSessionId();

      // 验证版本号（v4）
      const versionDigit = sessionId.split('-')[2][0];
      expect(versionDigit).toBe('4');

      // 验证变体位（8、9、a、b）
      const variantDigit = sessionId.split('-')[3][0];
      expect(['8', '9', 'a', 'b']).toContain(variantDigit.toLowerCase());
    });
  });

  describe('getSessionId', () => {
    it('应从cookie中读取已有sessionId', () => {
      const req = {
        cookies: { sessionId: 'existing-session-id' }
      };

      const sessionId = getSessionId(req as any);

      expect(sessionId).toBe('existing-session-id');
    });

    it('首次访问时应生成新sessionId并设置cookie', () => {
      const req = { cookies: {} };
      const res = {
        setHeader: jest.fn()
      };

      const sessionId = getSessionId(req as any, res as any);

      // 验证sessionId已生成
      expect(sessionId).toBeDefined();
      expect(sessionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);

      // 验证cookie已设置
      expect(res.setHeader).toHaveBeenCalledWith('Set-Cookie', expect.any(String));

      // 验证cookie内容
      const cookieValue = res.setHeader.mock.calls[0][1];
      expect(cookieValue).toContain('sessionId=');
      expect(cookieValue).toContain('Max-Age=86400');
      expect(cookieValue).toContain('HttpOnly');
      expect(cookieValue).toContain('SameSite=Lax');
    });

    it('首次访问但未提供res对象时应生成sessionId但不设置cookie', () => {
      const req = { cookies: {} };

      const sessionId = getSessionId(req as any);

      expect(sessionId).toBeDefined();
      expect(sessionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('应对无效cookie格式返回新sessionId', () => {
      const req = {
        cookies: { sessionId: '' } // 空字符串视为无效
      };

      const sessionId = getSessionId(req as any);

      expect(sessionId).toBeDefined();
      expect(sessionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });
  });
});
```

**测试范围**：
1. UUID格式验证（正则表达式）
2. UUID唯一性验证
3. UUID标准符合性验证（版本号、变体位）
4. cookie读取验证
5. 首次访问生成验证
6. cookie设置验证（Max-Age、HttpOnly、SameSite）
7. 无res对象场景验证

---

- [ ] **Step 3: 实现first-visit.test.ts（集成测试）**

创建文件：`tests/session/first-visit.test.ts`

```typescript
// tests/session/first-visit.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { getSessionId } from '@/lib/session';

describe('首次访问处理流程', () => {
  describe('getServerSideProps模拟', () => {
    it('应正确处理首次访问场景', () => {
      const context = {
        req: { cookies: {} },
        res: { setHeader: jest.fn() },
        params: { flowSlug: 'pension-application' }
      };

      const sessionId = getSessionId(context.req as any, context.res as any);

      // 验证sessionId生成
      expect(sessionId).toBeDefined();

      // 验证cookie设置
      expect(context.res.setHeader).toHaveBeenCalled();

      // 验证flowSlug参数
      const flowSlug = context.params?.flowSlug as string;
      expect(flowSlug).toBe('pension-application');
    });

    it('应正确处理已有sessionId场景', () => {
      const existingSessionId = '550e8400-e29b-41d4-a716-446655440000';

      const context = {
        req: { cookies: { sessionId: existingSessionId } },
        res: { setHeader: jest.fn() },
        params: { flowSlug: 'pension-application' }
      };

      const sessionId = getSessionId(context.req as any, context.res as any);

      // 验证sessionId读取（不生成新sessionId）
      expect(sessionId).toBe(existingSessionId);

      // 验证未设置cookie（已有sessionId）
      expect(context.res.setHeader).not.toHaveBeenCalled();
    });
  });

  describe('Cookie配置验证', () => {
    it('应设置正确的cookie参数', () => {
      const req = { cookies: {} };
      const res = { setHeader: jest.fn() };

      getSessionId(req as any, res as any);

      const cookieValue = res.setHeader.mock.calls[0][1];

      // 验证所有关键参数
      expect(cookieValue).toContain('Path=/');
      expect(cookieValue).toContain('Max-Age=86400');  // 24小时
      expect(cookieValue).toContain('HttpOnly');       // XSS防护
      expect(cookieValue).toContain('SameSite=Lax');   // CSRF防护
    });

    it('应生成有效的cookie格式', () => {
      const req = { cookies: {} };
      const res = { setHeader: jest.fn() };

      const sessionId = getSessionId(req as any, res as any);

      const cookieValue = res.setHeader.mock.calls[0][1];

      // 验证cookie格式：sessionId=UUID; Path=/; ...
      expect(cookieValue).toMatch(/^sessionId=[0-9a-f-]+;/);
      expect(cookieValue.split(';').length).toBe(4);  // 4个参数
    });
  });

  describe('SessionId跨页面保持', () => {
    it('应在不同页面访问中保持sessionId', () => {
      const sessionId = '550e8400-e29b-41d4-a716-446655440000';

      // 模拟访问不同页面
      const pages = [
        'pension-application',
        'medical-insurance',
        'social-security'
      ];

      pages.forEach(flowSlug => {
        const context = {
          req: { cookies: { sessionId } },
          res: { setHeader: jest.fn() },
          params: { flowSlug }
        };

        const retrievedSessionId = getSessionId(context.req as any, context.res as any);

        // 验证sessionId保持不变
        expect(retrievedSessionId).toBe(sessionId);
      });
    });
  });
});
```

**测试场景**：
1. getServerSideProps首次访问模拟
2. getServerSideProps已有sessionId模拟
3. Cookie配置参数验证
4. Cookie格式验证
5. SessionId跨页面保持验证

---

- [ ] **Step 4: 运行测试**

运行命令：
```bash
bun test tests/session/session-id.test.ts
bun test tests/session/first-visit.test.ts
```

Expected output:
```
✓ SessionId管理 > generateNewSessionId > 应生成有效的UUID格式sessionId
✓ SessionId管理 > generateNewSessionId > 应生成唯一的sessionId
✓ SessionId管理 > generateNewSessionId > 应生成符合RFC 4122标准的UUID
✓ SessionId管理 > getSessionId > 应从cookie中读取已有sessionId
✓ SessionId管理 > getSessionId > 首次访问时应生成新sessionId并设置cookie
...

All tests passed
```

说明：验证所有测试通过

---

- [ ] **Step 5: 添加过期数据清理测试**

创建文件：`tests/session/cleanup.test.ts`

```typescript
// tests/session/cleanup.test.ts
import { describe, it, expect, beforeAll } from 'bun:test';
import { cleanupExpiredFlowData, getExpiredDataStats } from '@/lib/cleanup-expired-data';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('过期数据清理', () => {
  beforeAll(async () => {
    // 创建测试数据（24小时前的数据）
    const expiredDate = new Date(Date.now() - 25 * 60 * 60 * 1000); // 25小时前

    await prisma.flowSession.create({
      data: {
        sessionId: 'test-expired-session',
        flowId: 'test-flow',
        currentNode: 'node-1',
        status: 'in-progress',
        updatedAt: expiredDate
      }
    });

    // 创建测试数据（未过期）
    await prisma.flowSession.create({
      data: {
        sessionId: 'test-active-session',
        flowId: 'test-flow',
        currentNode: 'node-1',
        status: 'in-progress'
      }
    });
  });

  it('应正确统计过期数据数量', async () => {
    const stats = await getExpiredDataStats();

    expect(stats.expiredCount).toBeGreaterThan(0);
    expect(stats.expiredThreshold).toBeDefined();
  });

  it('应正确清理过期数据', async () => {
    const result = await cleanupExpiredFlowData();

    expect(result.success).toBe(true);
    expect(result.deletedCount).toBeGreaterThan(0);
  });

  it('应保留未过期数据', async () => {
    // 清理后检查未过期数据
    const activeSession = await prisma.flowSession.findUnique({
      where: { sessionId: 'test-active-session' }
    });

    expect(activeSession).toBeDefined();
  });

  afterAll(async () => {
    // 清理测试数据
    await prisma.flowSession.deleteMany({
      where: { sessionId: { in: ['test-expired-session', 'test-active-session'] } }
    });
    await prisma.$disconnect();
  });
});
```

运行测试：
```bash
bun test tests/session/cleanup.test.ts
```

说明：验证清理策略正确性

---

- [ ] **Step 6: 测试覆盖率验证**

运行命令：
```bash
bun test tests/session/ --coverage
```

Expected output:
```
Coverage: 85% (session-id.test.ts)
Coverage: 80% (first-visit.test.ts)
```

说明：确保测试覆盖率≥80%

---

- [ ] **Step 7: 提交测试文件**

运行命令：
```bash
git add tests/session/
git commit -m "test: add session management tests (UUID validation, first visit, cleanup strategy)"
```

Expected output:
```
[main xxx] test: add session management tests (UUID validation, first visit, cleanup strategy)
```

说明：提交Session管理测试文件

---

## Task完成验证

Task完成后，验证：
- [ ] tests/session目录创建
- [ ] session-id.test.ts文件存在
- [ ] first-visit.test.ts文件存在
- [ ] cleanup.test.ts文件存在
- [ ] 所有测试通过
- [ ] 测试覆盖率≥80%
- [ ] Git提交成功

---

## 测试策略说明

### 单元测试覆盖

**UUID生成测试**：
- 格式验证（正则表达式）
- 唯一性验证（多次生成对比）
- RFC 4122标准符合性验证

**getSessionId测试**：
- Cookie读取验证
- 首次访问生成验证
- Cookie设置验证
- 参数配置验证

### 集成测试覆盖

**首次访问流程**：
- getServerSideProps模拟
- flowSlug参数处理
- SessionId跨页面保持

**Cookie配置**：
- Max-Age、HttpOnly、SameSite验证
- Cookie格式验证

**过期清理**：
- 过期数据统计
- 清理执行验证
- 未过期数据保留验证

---

## UUID验证说明

**UUID v4格式**：
```
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx

x: 任意十六进制字符（0-9, a-f）
y: 变体位（8, 9, a, b）
4: 版本号（UUID v4）
```

**正则表达式验证**：
```regex
^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$
```

---

## 下一步

完成后，进入 **[Task 5: Session持久化测试](./task5-persistence-test.md)**

---

## 更新日志

- **2026-04-20**: 创建Task 4详细文档