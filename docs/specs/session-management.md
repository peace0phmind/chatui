# Session管理设计

> 定义演示系统中sessionId的生成、存储和管理策略

---

## 设计目标

- **无需认证**：演示系统简化，无需真实用户登录
- **跨设备同步**：用户可在不同设备继续未完成的流程
- **数据隔离**：基于sessionId隔离不同用户的数据
- **SSR支持**：支持Next.js服务端渲染时获取sessionId

---

## SessionId生成策略

### 生成时机

**首次访问流程页面时生成**

```
用户访问 → 检查cookie → 无sessionId → 生成新sessionId → 写入cookie → 返回页面
用户访问 → 检查cookie → 有sessionId → 直接使用
```

### 生成方式

使用UUID v4格式：

```typescript
import { randomUUID } from 'crypto';

// 或者使用简单的随机字符串（演示系统）
function generateSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

// 完整UUID格式（推荐）
function generateSessionId(): string {
  return randomUUID(); // 例如："550e8400-e29b-41d4-a716-446655440000"
}
```

**格式选择**：
- UUID格式（推荐）：标准、唯一性强、易于识别
- 简单格式（可选）：`session-{timestamp}-{random}`，更直观

---

## 存储策略

### Cookie存储（主存储）

**配置参数**：

```typescript
// Next.js API Route或middleware中设置cookie
import { NextApiResponse } from 'next';

function setSessionCookie(res: NextApiResponse, sessionId: string) {
  res.setHeader('Set-Cookie', [
    `sessionId=${sessionId}`,
    'Path=/',
    'Max-Age=86400',     // 24小时（演示系统）
    'HttpOnly',          // 防止客户端JS访问（安全）
    'SameSite=Lax',      // CSRF保护
    // 生产环境需添加：'Secure' (HTTPS)
  ].join('; '));
}
```

**参数说明**：
- `Max-Age=86400`：24小时后过期（演示系统）
- `HttpOnly`：防止XSS攻击读取cookie
- `SameSite=Lax`：防止CSRF攻击
- `Path=/`：全站可用

### localStorage备份（可选）

**用途**：客户端快速访问sessionId

```typescript
// 客户端组件中
function getSessionIdFromLocalStorage(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('sessionId');
}

function saveSessionIdToLocalStorage(sessionId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('sessionId', sessionId);
}
```

**注意**：localStorage仅在客户端可用，SSR无法访问。

---

## getSessionId()函数实现

### 完整实现

```typescript
// lib/session.ts
import { randomUUID } from 'crypto';

/**
 * 获取或创建sessionId
 *
 * 使用场景：
 * - API Route中获取sessionId
 * - getServerSideProps中获取sessionId
 *
 * @param req - Next.js请求对象
 * @param res - Next.js响应对象（可选，首次访问时需要设置cookie）
 * @returns sessionId字符串
 */
export function getSessionId(
  req: NextApiRequest | GetServerSidePropsContext['req'],
  res?: NextApiResponse | GetServerSidePropsContext['res']
): string {
  // 1. 从cookie中读取
  const sessionId = req.cookies.sessionId;

  if (sessionId) {
    // 已有sessionId，直接返回
    return sessionId;
  }

  // 2. 首次访问，生成新sessionId
  const newSessionId = randomUUID();

  // 3. 写入cookie（如果提供了res对象）
  if (res) {
    setSessionCookie(res, newSessionId);
  }

  return newSessionId;
}

/**
 * 设置sessionId cookie
 */
function setSessionCookie(
  res: NextApiResponse | GetServerSidePropsContext['res'],
  sessionId: string
): void {
  res.setHeader('Set-Cookie', [
    `sessionId=${sessionId}`,
    'Path=/',
    'Max-Age=86400',     // 24小时
    'HttpOnly',
    'SameSite=Lax',
  ].join('; '));
}

/**
 * 生成新sessionId（仅在需要重新生成时使用）
 */
export function generateNewSessionId(): string {
  return randomUUID();
}
```

### 使用示例

**API Route中使用**：

```typescript
// app/api/flow/save/route.ts
import { getSessionId } from '@/lib/session';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  // 从请求中获取sessionId
  const sessionId = req.cookies.get('sessionId')?.value;

  if (!sessionId) {
    // 首次访问，生成新sessionId
    const newSessionId = generateNewSessionId();
    const response = NextResponse.json({ sessionId: newSessionId });

    // 设置cookie
    response.cookies.set('sessionId', newSessionId, {
      path: '/',
      maxAge: 86400,  // 24小时
      httpOnly: true,
      sameSite: 'lax',
    });

    return response;
  }

  // 已有sessionId，正常处理
  // ...
}
```

**getServerSideProps中使用**：

```typescript
// pages/flows/[flowSlug].tsx
import { getSessionId } from '@/lib/session';

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const sessionId = getSessionId(context.req, context.res);

  // 查询用户未完成的流程
  const flowData = await db.flowData.findFirst({
    where: {
      sessionId,
      status: 'in-progress'
    },
    orderBy: { updatedAt: 'desc' }
  });

  return {
    props: {
      sessionId,  // 可选：传递给前端组件
      flowData: flowData || null
    }
  };
}
```

**客户端组件中使用**（如果有需要）：

```typescript
// components/ChatInterface.tsx
import { useChat } from 'ai/react';

export function ChatInterface({ sessionId }: { sessionId: string }) {
  const { messages, input, handleSubmit, setInput } = useChat({
    api: '/api/chat',
    body: {
      sessionId,  // 发送sessionId到后端
      systemPrompt: generatedSystemPrompt
    }
  });

  // ...
}
```

---

## 首次访问处理流程

### 完整流程图

```
用户首次访问 /flows/pension-application
  ↓
getServerSideProps执行
  ↓
检查 req.cookies.sessionId
  ↓
无sessionId → 生成新sessionId
  ↓
设置cookie（通过res.setHeader）
  ↓
返回页面（包含sessionId）
  ↓
用户浏览器保存cookie
  ↓
后续请求自动携带sessionId
```

### 代码实现

> **命名约定**：URL参数使用`flowSlug`，但代码中统一转换为`flowId`变量。详见 [命名约定](../architecture/naming-conventions.md)

```typescript
// pages/flows/[flowSlug].tsx
import { getSessionId } from '@/lib/session';
import { PrismaClient } from '@prisma/client';
import { GetServerSidePropsContext } from 'next';

const prisma = new PrismaClient();

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { params } = context;

  // URL参数名为 flowSlug（与路由文件名 [flowSlug] 对应）
  const flowSlug = params?.flowSlug as string;

  // 在代码逻辑中统一使用 flowId 变量名（命名约定）
  const flowId = flowSlug; // 值相同，变量名统一

  // 1. 获取或创建sessionId
  const sessionId = getSessionId(context.req, context.res);

  // 2. 检查未完成的流程（使用 flowId）
  const flowSession = await prisma.flowSession.findFirst({
    where: {
      sessionId,
      status: 'in-progress',
      flowId: flowId  // Prisma字段名为 flowId
    },
    orderBy: { updatedAt: 'desc' },
    include: {
      flowData: true  // 包含关联的流程数据
    }
  });

  // 3. 加载流程配置（使用 flowId）
  const flowConfig = await loadFlowConfig(flowId);

  return {
    props: {
      sessionId,
      flowSession: flowSession || null,
      flowConfig
    }
  };
}
```

---

## 过期处理策略

### Cookie过期

**自动处理**：
- Cookie设置`Max-Age=86400`（24小时）
- 24小时后浏览器自动删除cookie
- 用户再次访问时生成新sessionId

### 数据库数据过期

**清理策略**：

```typescript
// 定时任务清理过期数据（可选）
// lib/cleanup-expired-data.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * 清理过期的流程数据
 * 每天执行一次
 */
export async function cleanupExpiredFlowData() {
  const expiredThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24小时前

  await prisma.flowSession.deleteMany({
    where: {
      updatedAt: {
        lt: expiredThreshold
      }
    }
  });
}
```

**执行方式**：
- 方式1：使用cron job（生产环境）
- 方式2：手动执行（演示系统）
- 方式3：API Route触发（可选）

```typescript
// app/api/admin/cleanup/route.ts
export async function POST(req: NextRequest) {
  await cleanupExpiredFlowData();

  return NextResponse.json({
    success: true,
    message: '清理完成'
  });
}
```

---

## 安全考虑

### 演示系统简化

**无认证风险较低**：
- SessionId仅用于数据隔离，不涉及敏感信息
- 用户无法访问他人数据（需知道他人的sessionId）
- Cookie设置HttpOnly防止XSS读取

### 潜在风险

**SessionId泄露**：
- 如果用户分享包含sessionId的URL（查询参数）或截图
- 他人可使用该sessionId访问其数据

**缓解措施**：
- 不在URL中传递sessionId（仅在cookie）
- 不在界面显示sessionId
- 定期清理过期数据

### 生产环境增强

**改为真实认证**：

```typescript
// 生产环境：使用真实用户ID替换sessionId
export async function getServerSideProps(context: GetServerSidePropsContext) {
  const user = await getCurrentUser(context.req); // 从认证系统获取

  if (!user) {
    // 未认证，重定向到登录页
    return {
      redirect: {
        destination: '/login',
        permanent: false
      }
    };
  }

  // 使用真实用户ID
  const userId = user.id;

  // ...
}
```

---

## 数据库Schema适配

> 完整的Prisma Schema定义见 [数据模型设计](./data-model.md)

### FlowSession表（简化视图）

```prisma
// 完整定义见 data-model.md
model FlowSession {
  id              String   @id @default(uuid())
  sessionId       String   @unique @map("session_id")  // 演示系统：临时ID
  // userId       String   // 生产环境：真实用户ID（替换sessionId）
  flowId          String   @map("flow_id")             // 流程标识
  currentNode     String   @map("current_node")
  status          String   @default("in-progress")
  data            Json     // PostgreSQL JSONB
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
}
```

**生产环境迁移**：
- 添加`userId`字段（真实用户ID）
- 移除`sessionId`字段
- 数据关联到真实用户账户
- 保持`flowId`字段不变

---

## 测试策略

### 单元测试

```typescript
// tests/lib/session.test.ts
import { getSessionId, generateNewSessionId } from '@/lib/session';

describe('SessionId管理', () => {
  it('应生成有效的UUID格式sessionId', () => {
    const sessionId = generateNewSessionId();
    expect(sessionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('应从cookie中读取已有sessionId', () => {
    const req = {
      cookies: { sessionId: 'existing-session-id' }
    };
    const sessionId = getSessionId(req as any);
    expect(sessionId).toBe('existing-session-id');
  });

  it('首次访问时应生成新sessionId并设置cookie', () => {
    const req = { cookies: {} };
    const res = { setHeader: jest.fn() };

    const sessionId = getSessionId(req as any, res as any);

    expect(sessionId).toBeDefined();
    expect(res.setHeader).toHaveBeenCalledWith('Set-Cookie', expect.any(String));
  });
});
```

### E2E测试

```typescript
// tests/e2e/session.test.ts
describe('Session持久化', () => {
  it('用户应能在不同页面访问中保持sessionId', async () => {
    // 1. 首次访问
    const page1 = await browser.newPage();
    await page1.goto('/flows/pension-application');

    // 2. 获取sessionId cookie
    const cookies = await page1.cookies();
    const sessionCookie = cookies.find(c => c.name === 'sessionId');
    expect(sessionCookie).toBeDefined();

    // 3. 关闭页面，新开页面访问
    await page1.close();
    const page2 = await browser.newPage();
    await page2.goto('/flows/pension-application');

    // 4. 验证sessionId相同
    const cookies2 = await page2.cookies();
    const sessionCookie2 = cookies2.find(c => c.name === 'sessionId');
    expect(sessionCookie2?.value).toBe(sessionCookie?.value);
  });
});
```

---

## 总结

| 策略 | 配置 | 说明 |
|------|------|------|
| 生成时机 | 首次访问 | getServerSideProps或API Route |
| 生成方式 | UUID v4 | 标准、唯一性强 |
| 存储 | Cookie（主） + localStorage（备） | Cookie支持SSR，localStorage客户端快速访问 |
| 过期时间 | 24小时 | 演示系统，Cookie和数据库数据同步过期 |
| HttpOnly | 启用 | 防止XSS读取 |
| SameSite | Lax | CSRF保护 |

**核心函数**：
- `getSessionId(req, res)` - 获取或创建sessionId
- `setSessionCookie(res, sessionId)` - 设置cookie
- `generateNewSessionId()` - 生成新sessionId

**生产环境迁移**：
- 替换为真实用户认证系统
- 使用userId替换sessionId
- 数据关联到真实用户账户