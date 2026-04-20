# Task 5: API测试和验证

**Files:**
- Create: `tests/api/chat.test.ts`（Chat API测试）
- Create: `tests/api/flow-save.test.ts`（Flow Save API测试）
- Create: `tests/api/flow-load.test.ts`（Flow Load API测试）
- Create: `tests/api/flow-complete.test.ts`（Flow Complete API测试）

---

## 目标

验证所有API路由正确性，包括流式响应、数据保存、数据加载、流程完成等功能。

---

## 实施步骤

### Step 1: 安装测试框架

- [ ] **安装Vitest或Jest**

推荐使用Vitest（更快的测试执行）：

```bash
bun add -d vitest @vitest/ui
```

或使用Jest：

```bash
bun add -d jest @types/jest ts-jest
```

---

### Step 2: 配置测试框架

- [ ] **创建vitest配置文件**

```typescript
// vitest.config.ts

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['app/api/**/*.ts'],
    }
  }
});
```

---

### Step 3: 创建测试目录结构

- [ ] **创建测试目录**

```bash
mkdir -p tests/api
touch tests/api/chat.test.ts
touch tests/api/flow-save.test.ts
touch tests/api/flow-load.test.ts
touch tests/api/flow-complete.test.ts
```

---

### Step 4: 测试 /api/chat 路由

- [ ] **创建chat.test.ts**

```typescript
// tests/api/chat.test.ts

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { POST } from '@/app/api/chat/route';

describe('/api/chat', () => {
  it('应该返回流式响应', async () => {
    const request = new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            id: 'msg-1',
            role: 'user',
            parts: [{ type: 'text', text: '我想申请养老金' }]
          }
        ],
        systemPrompt: '你可以使用IdentityForm组件帮助用户填写身份信息。输出OpenUI Lang格式的组件定义。'
      })
    });

    const response = await POST(request as any);

    // 验证响应状态
    expect(response.status).toBe(200);

    // 验证响应类型是流式
    expect(response.body).toBeDefined();

    // 读取流式响应内容
    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let result = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      result += decoder.decode(value);
    }

    // 验证响应内容包含OpenUI Lang格式
    expect(result).toContain('IdentityForm');
    expect(result).toContain('Field');
  });

  it('应该拒绝缺少messages的请求', async () => {
    const request = new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemPrompt: '你可以使用IdentityForm组件。'
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toContain('messages字段必须是一个数组');
  });

  it('应该拒绝缺少systemPrompt的请求', async () => {
    const request = new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            id: 'msg-1',
            role: 'user',
            parts: [{ type: 'text', text: '我想申请养老金' }]
          }
        ]
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toContain('systemPrompt字段必须提供');
  });
});
```

---

### Step 5: 测试 /api/flow/save 路由

- [ ] **创建flow-save.test.ts**

```typescript
// tests/api/flow-save.test.ts

import { describe, it, expect, beforeEach } from 'vitest';
import { POST } from '@/app/api/flow/save/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('/api/flow/save', () => {
  let testSessionId: string;

  beforeEach(async () => {
    // 创建测试用的FlowSession
    const session = await prisma.flowSession.create({
      data: {
        sessionId: 'test-session-' + Date.now(),
        flowId: 'pension-application',
        currentNode: 'start',
        status: 'in-progress',
      }
    });

    testSessionId = session.sessionId;
  });

  it('应该保存身份验证数据', async () => {
    const request = new Request('http://localhost:3000/api/flow/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: testSessionId,
        nodeId: 'identity-verification',
        data: {
          name: '张三',
          idNumber: '320102199001011234',
          phone: '13800138000'
        }
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.nextNode).toBeDefined();
    expect(data.message).toContain('数据保存成功');

    // 验证数据库数据
    const flowData = await prisma.flowData.findFirst({
      where: {
        sessionId: testSessionId,
        nodeId: 'identity-verification'
      }
    });

    expect(flowData).toBeDefined();
    expect(flowData?.data).toMatchObject({
      name: '张三',
      idNumber: '320102199001011234',
      phone: '13800138000'
    });
  });

  it('应该根据年龄计算nextNode', async () => {
    // 测试年龄<60岁（身份证号：1990年出生）
    const request1 = new Request('http://localhost:3000/api/flow/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: testSessionId,
        nodeId: 'identity-verification',
        data: {
          name: '张三',
          idNumber: '320102199001011234' // 1990年出生，36岁
        }
      })
    });

    const response1 = await POST(request1 as any);
    const data1 = await response1.json();

    expect(data1.nextNode).toBe('special-review'); // 年龄<60，需要特殊审核

    // 测试年龄>=60岁（身份证号：1960年出生）
    const session2 = await prisma.flowSession.create({
      data: {
        sessionId: 'test-session-2-' + Date.now(),
        flowId: 'pension-application',
        currentNode: 'start',
        status: 'in-progress',
      }
    });

    const request2 = new Request('http://localhost:3000/api/flow/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: session2.sessionId,
        nodeId: 'identity-verification',
        data: {
          name: '李四',
          idNumber: '320102196001011234' // 1960年出生，66岁
        }
      })
    });

    const response2 = await POST(request2 as any);
    const data2 = await response2.json();

    expect(data2.nextNode).toBe('basic-info'); // 年龄>=60，进入基本信息
  });

  it('应该拒绝不存在的sessionId', async () => {
    const request = new Request('http://localhost:3000/api/flow/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: 'invalid-session-id',
        nodeId: 'identity-verification',
        data: {
          name: '张三'
        }
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(404);

    const data = await response.json();
    expect(data.error).toContain('FlowSession不存在');
  });

  it('应该验证请求数据', async () => {
    const request = new Request('http://localhost:3000/api/flow/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: testSessionId,
        // 缺少nodeId
        data: {
          name: '张三'
        }
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toContain('数据验证失败');
  });
});
```

---

### Step 6: 测试 /api/flow/load 路由

- [ ] **创建flow-load.test.ts**

```typescript
// tests/api/flow-load.test.ts

import { describe, it, expect, beforeEach } from 'vitest';
import { GET } from '@/app/api/flow/load/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('/api/flow/load', () => {
  let testSessionId: string;

  beforeEach(async () => {
    // 创建测试用的FlowSession和数据
    const session = await prisma.flowSession.create({
      data: {
        sessionId: 'test-session-' + Date.now(),
        flowId: 'pension-application',
        currentNode: 'identity-verification',
        completedNodes: ['identity-verification'],
        status: 'in-progress',
      }
    });

    testSessionId = session.sessionId;

    // 创建测试用的FlowData
    await prisma.flowData.create({
      data: {
        sessionId: testSessionId,
        nodeId: 'identity-verification',
        data: {
          name: '张三',
          idNumber: '320102199001011234',
          phone: '13800138000'
        },
        validationStatus: 'valid',
      }
    });
  });

  it('应该加载完整的流程状态', async () => {
    const url = new URL('http://localhost:3000/api/flow/load');
    url.searchParams.set('sessionId', testSessionId);

    const request = new Request(url.toString(), {
      method: 'GET',
    });

    const response = await GET(request as any);

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.message).toContain('流程数据加载成功');

    // 验证flowSession
    expect(data.flowSession).toBeDefined();
    expect(data.flowSession.sessionId).toBe(testSessionId);
    expect(data.flowSession.flowId).toBe('pension-application');
    expect(data.flowSession.currentNode).toBe('identity-verification');
    expect(data.flowSession.completedNodes).toContain('identity-verification');

    // 验证flowData
    expect(data.flowData).toBeDefined();
    expect(data.flowData.length).toBeGreaterThan(0);
    expect(data.flowData[0].nodeId).toBe('identity-verification');
    expect(data.flowData[0].data.name).toBe('张三');
  });

  it('应该返回404对于不存在的sessionId', async () => {
    const url = new URL('http://localhost:3000/api/flow/load');
    url.searchParams.set('sessionId', 'invalid-session-id');

    const request = new Request(url.toString(), {
      method: 'GET',
    });

    const response = await GET(request as any);

    expect(response.status).toBe(404);

    const data = await response.json();
    expect(data.message).toContain('流程会话不存在或已过期');
    expect(data.flowSession).toBeNull();
    expect(data.flowData).toEqual([]);
  });

  it('应该验证sessionId参数', async () => {
    const url = new URL('http://localhost:3000/api/flow/load');
    // 不设置sessionId

    const request = new Request(url.toString(), {
      method: 'GET',
    });

    const response = await GET(request as any);

    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toContain('参数验证失败');
  });
});
```

---

### Step 7: 测试 /api/flow/complete 路由

- [ ] **创建flow-complete.test.ts**

```typescript
// tests/api/flow-complete.test.ts

import { describe, it, expect, beforeEach } from 'vitest';
import { POST } from '@/app/api/flow/complete/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('/api/flow/complete', () => {
  let testSessionId: string;

  beforeEach(async () => {
    // 创建测试用的FlowSession
    const session = await prisma.flowSession.create({
      data: {
        sessionId: 'test-session-' + Date.now(),
        flowId: 'pension-application',
        currentNode: 'submit-confirmation',
        completedNodes: ['identity-verification', 'basic-info', 'file-upload', 'submit-confirmation'],
        status: 'in-progress',
      }
    });

    testSessionId = session.sessionId;
  });

  it('应该完成流程并返回申请编号', async () => {
    const request = new Request('http://localhost:3000/api/flow/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: testSessionId
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.applicationId).toMatch(/^PA-2026-\d{5}$/);
    expect(data.status).toBe('completed');
    expect(data.completedAt).toBeDefined();
    expect(data.message).toContain('流程已完成');

    // 验证数据库状态
    const flowSession = await prisma.flowSession.findUnique({
      where: { sessionId: testSessionId }
    });

    expect(flowSession?.status).toBe('completed');
    expect(flowSession?.completedAt).toBeDefined();

    // 验证FlowHistory审计记录
    const flowHistory = await prisma.flowHistory.findFirst({
      where: { sessionId: testSessionId }
    });

    expect(flowHistory).toBeDefined();
    expect(flowHistory?.status).toBe('completed');
    expect(flowHistory?.data).toHaveProperty('applicationId');
  });

  it('应该拒绝重复完成', async () => {
    // 先完成一次
    const request1 = new Request('http://localhost:3000/api/flow/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: testSessionId
      })
    });

    await POST(request1 as any);

    // 再次尝试完成
    const request2 = new Request('http://localhost:3000/api/flow/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: testSessionId
      })
    });

    const response2 = await POST(request2 as any);

    expect(response2.status).toBe(400);

    const data2 = await response2.json();
    expect(data2.error).toContain('流程已完成');
    expect(data2.message).toContain('该流程已经完成，不能重复提交');
  });

  it('应该拒绝不存在的sessionId', async () => {
    const request = new Request('http://localhost:3000/api/flow/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: 'invalid-session-id'
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(404);

    const data = await response.json();
    expect(data.error).toContain('FlowSession不存在');
  });

  it('应该验证请求数据', async () => {
    const request = new Request('http://localhost:3000/api/flow/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // 缺少sessionId
      })
    });

    const response = await POST(request as any);

    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toContain('数据验证失败');
  });
});
```

---

### Step 8: 运行所有测试

- [ ] **运行测试**

```bash
bunx vitest run
```

Expected output:
```
 ✓ tests/api/chat.test.ts (3 tests)
 ✓ tests/api/flow-save.test.ts (4 tests)
 ✓ tests/api/flow-load.test.ts (3 tests)
 ✓ tests/api/flow-complete.test.ts (4 tests)

Test Files  4 passed (4)
Tests       14 passed (14)
```

---

### Step 9: 运行测试覆盖率

- [ ] **运行覆盖率报告**

```bash
bunx vitest run --coverage
```

Expected coverage:
```
Coverage:
  - app/api/chat/route.ts      80%+
  - app/api/flow/save/route.ts 85%+
  - app/api/flow/load/route.ts 85%+
  - app/api/flow/complete/route.ts 85%+
```

---

### Step 10: 添加测试脚本

- [ ] **添加package.json测试脚本**

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage"
  }
}
```

---

### Step 11: Commit

- [ ] **提交测试文件**

```bash
git add tests/
git add vitest.config.ts
git commit -m "test: add API route tests with vitest"
```

---

## 技术要点

### Vitest配置

- `globals: true`: 全局测试API（describe、it、expect等）
- `environment: 'node'`: Node.js测试环境（API路由）
- `include: ['tests/**/*.test.ts']`: 测试文件匹配规则

### Request模拟

- 使用标准的 `Request` 对象模拟HTTP请求
- 设置method、headers、body
- GET请求使用URLSearchParams设置查询参数

### Prisma测试数据

- 使用 `beforeEach` 创建测试数据
- 每个测试独立的数据，避免相互影响
- 测试完成后自动清理（使用事务或手动删除）

### 数据库断言

- 验证API响应数据
- 验证数据库中的数据正确性
- 验证关联数据（FlowSession、FlowData、FlowHistory）

---

## 验收标准

Task 5完成验收：
- [ ] Vitest配置完成
- [ ] 测试目录结构创建完成
- [ ] chat.test.ts创建并通过
- [ ] flow-save.test.ts创建并通过
- [ ] flow-load.test.ts创建并通过
- [ ] flow-complete.test.ts创建并通过
- [ ] 所有测试运行通过（14个测试）
- [ ] 测试覆盖率>=80%
- [ ] package.json测试脚本添加完成
- [ ] Git提交成功

---

## Phase 5完成总结

Phase 5全部完成后：
- [ ] Task 1: /api/chat 路由实现完成
- [ ] Task 2: /api/flow/save 路由实现完成
- [ ] Task 3: /api/flow/load 路由实现完成
- [ ] Task 4: /api/flow/complete 路由实现完成
- [ ] Task 5: API测试和验证完成

**下一步**：进入 **Phase 6: 前端页面开发**

---

## 更新日志

- **2026-04-20**: 创建Task 5详细文档