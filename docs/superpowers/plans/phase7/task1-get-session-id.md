# Task 1: 实现getSessionId函数

> 所属Phase: [Phase 7 - Session管理实现](./index.md)

---

## Task信息

**Task编号**: 1
**Task名称**: 实现getSessionId函数
**依赖**: Phase 6完成
**预计时间**: 15-20分钟

---

## Files

**将创建的文件**:
- `lib/session.ts`（新建）

**参考文档**:
- `docs/specs/session-management.md`（Session管理完整设计）

---

## 目标

实现获取或创建sessionId的核心函数，支持Next.js SSR和API Route调用场景。

---

## Steps

- [ ] **Step 1: 创建lib/session.ts文件**

运行命令：
```bash
touch lib/session.ts
```

Expected output:
```
Created lib/session.ts
```

说明：创建Session管理核心函数文件

---

- [ ] **Step 2: 实现getSessionId函数**

编辑文件：`lib/session.ts`

```typescript
// lib/session.ts
import { randomUUID } from 'crypto';
import { NextApiRequest, NextApiResponse } from 'next';
import type { GetServerSidePropsContext } from 'next';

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

**核心逻辑**：
1. 从cookie读取sessionId（优先）
2. 首次访问生成UUID（randomUUID()）
3. 设置cookie（24小时过期）
4. 支持可选res参数（首次访问需要设置cookie）

---

- [ ] **Step 3: 验证UUID格式**

添加测试验证（可选，确保UUID格式正确）：

```typescript
// 在getSessionId函数下方添加（临时验证）
// 可在后续测试中验证
function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}
```

说明：UUID格式为标准的v4格式（例如：550e8400-e29b-41d4-a716-446655440000）

---

- [ ] **Step 4: 添加类型导出**

在文件顶部添加类型导出（可选）：

```typescript
// lib/session.ts
import { randomUUID } from 'crypto';
import { NextApiRequest, NextApiResponse } from 'next';
import type { GetServerSidePropsContext } from 'next';

// 导出类型供其他文件使用
export type SessionRequest = NextApiRequest | GetServerSidePropsContext['req'];
export type SessionResponse = NextApiResponse | GetServerSidePropsContext['res'];

// ... 其他函数定义
```

说明：类型导出便于其他文件引用

---

- [ ] **Step 5: 验证文件语法**

运行命令：
```bash
bun run build --dry-run
```

或简单的TypeScript检查：
```bash
bunx tsc lib/session.ts --noEmit
```

Expected output:
```
No TypeScript errors
```

说明：验证TypeScript语法正确

---

- [ ] **Step 6: 提交getSessionId实现**

运行命令：
```bash
git add lib/session.ts
git commit -m "feat: implement getSessionId function with UUID generation and cookie management"
```

Expected output:
```
[main xxx] feat: implement getSessionId function with UUID generation and cookie management
```

说明：提交Session管理核心函数

---

## Task完成验证

Task完成后，验证：
- [ ] lib/session.ts文件存在
- [ ] getSessionId函数实现完整
- [ ] setSessionCookie函数实现完整
- [ ] generateNewSessionId函数实现完整
- [ ] TypeScript语法检查通过
- [ ] Git提交成功

---

## Cookie配置说明

**关键参数**:
- `Max-Age=86400`: 24小时过期（演示系统）
- `HttpOnly`: 防止XSS攻击读取cookie
- `SameSite=Lax`: CSRF保护
- `Path=/`: 全站可用

**生产环境注意**:
- 添加 `Secure` 标志（HTTPS环境）
- 可能需要延长过期时间或使用永久cookie

---

## UUID生成说明

**UUID v4格式**:
- 格式：`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`
- 其中`y`为`8`、`9`、`a`或`b`
- 示例：`550e8400-e29b-41d4-a716-446655440000`

**randomUUID()特性**:
- Node.js内置crypto模块
- 无需外部依赖
- 符合RFC 4122标准

---

## 下一步

完成后，进入 **[Task 2: 实现首次访问处理流程](./task2-first-visit.md)**

---

## 更新日志

- **2026-04-20**: 创建Task 1详细文档