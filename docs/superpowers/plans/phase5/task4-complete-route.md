# Task 4: 实现 /api/flow/complete 路由

**Files:**
- Create: `app/api/flow/complete/route.ts`（完成流程API）
- Reference: `docs/specs/data-model.md`（Prisma Schema、API格式）
- Reference: `docs/specs/workflow.md`（流程完成）

---

## 目标

实现流程完成API路由，标记流程状态为completed，记录完成时间，创建FlowHistory审计记录，返回申请编号。

---

## 实施步骤

### Step 1: 创建API路由文件结构

- [ ] **创建目录和文件**

```bash
mkdir -p app/api/flow/complete
touch app/api/flow/complete/route.ts
```

---

### Step 2: 导入必要的依赖

- [ ] **导入Prisma Client、Next.js、Zod**

```typescript
import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
```

---

### Step 3: 初始化Prisma Client

- [ ] **创建Prisma实例**

```typescript
const prisma = new PrismaClient();

// 防止开发环境热更新时创建多个实例
if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}
```

---

### Step 4: 定义请求验证Schema

- [ ] **定义请求验证Schema**

```typescript
// 定义请求验证Schema
const CompleteFlowSchema = z.object({
  sessionId: z.string().min(1, 'sessionId必须提供'),
});
```

---

### Step 5: 定义响应格式

- [ ] **定义成功响应格式**

```typescript
interface CompleteResponse {
  success: boolean;
  applicationId: string; // 申请编号
  sessionId: string;
  flowId: string;
  status: string;
  completedAt: Date;
  message: string;
}
```

---

### Step 6: 实现申请编号生成函数

- [ ] **生成申请编号**

```typescript
/**
 * 生成申请编号
 *
 * 格式：PA-YYYY-NNNNN
 * - PA: Pension Application（养老金申请）
 * - YYYY: 当前年份
 * - NNNNN: 5位流水号（00001-99999）
 *
 * @returns 申请编号
 */
function generateApplicationId(): string {
  const year = new Date().getFullYear();
  const sequence = Math.floor(Math.random() * 99999) + 1;
  const paddedSequence = sequence.toString().padStart(5, '0');

  return `PA-${year}-${paddedSequence}`;
}
```

**示例**：
- `PA-2026-00001`
- `PA-2026-12345`
- `PA-2026-99999`

---

### Step 7: 实现POST处理函数

- [ ] **实现完整POST请求处理**

```typescript
export async function POST(req: NextRequest) {
  try {
    // 1. 解析请求体
    const body = await req.json();

    // 2. Zod验证
    const validatedData = CompleteFlowSchema.parse(body);
    const { sessionId } = validatedData;

    // 3. 查询FlowSession和所有关联数据
    const flowSession = await prisma.flowSession.findUnique({
      where: { sessionId },
      include: {
        flowData: true,
        uploadedFiles: true,
      }
    });

    if (!flowSession) {
      return NextResponse.json(
        {
          success: false,
          error: 'FlowSession不存在',
          message: '请先创建流程会话'
        },
        { status: 404 }
      );
    }

    // 4. 检查流程状态（不允许重复完成）
    if (flowSession.status === 'completed') {
      return NextResponse.json(
        {
          success: false,
          error: '流程已完成',
          message: '该流程已经完成，不能重复提交'
        },
        { status: 400 }
      );
    }

    // 5. 生成申请编号
    const applicationId = generateApplicationId();

    // 6. 使用事务完成流程
    const result = await prisma.$transaction(async (tx) => {
      // 6.1 更新FlowSession状态
      const updatedSession = await tx.flowSession.update({
        where: { sessionId },
        data: {
          status: 'completed',
          currentNode: 'completed',
          completedAt: new Date(),
          updatedAt: new Date(),
        }
      });

      // 6.2 创建FlowHistory审计记录
      const flowHistory = await tx.flowHistory.create({
        data: {
          sessionId,
          flowId: flowSession.flowId,
          status: 'completed',
          data: {
            applicationId,
            completedNodes: flowSession.completedNodes,
            flowDataCount: flowSession.flowData.length,
            uploadedFilesCount: flowSession.uploadedFiles.length,
            createdAt: new Date().toISOString(),
          }
        }
      });

      return { updatedSession, flowHistory };
    });

    // 7. 返回成功响应
    const response: CompleteResponse = {
      success: true,
      applicationId: applicationId,
      sessionId: result.updatedSession.sessionId,
      flowId: result.updatedSession.flowId,
      status: result.updatedSession.status,
      completedAt: result.updatedSession.completedAt!,
      message: '流程已完成，您的申请编号为：' + applicationId,
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('API Flow Complete Error:', error);

    // Zod验证错误
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: '数据验证失败',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    // 其他错误
    return NextResponse.json(
      {
        success: false,
        error: '完成流程时发生错误',
        details: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}
```

---

### Step 8: 完整代码实现

- [ ] **完整的route.ts文件**

```typescript
// app/api/flow/complete/route.ts

import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// 初始化Prisma Client
const prisma = new PrismaClient();

// 防止开发环境热更新时创建多个实例
if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

// 定义请求验证Schema
const CompleteFlowSchema = z.object({
  sessionId: z.string().min(1, 'sessionId必须提供'),
});

/**
 * POST /api/flow/complete
 *
 * 完成流程API路由
 * - 接收sessionId
 * - 更新FlowSession.status为completed
 * - 记录completedAt时间
 * - 创建FlowHistory审计记录
 * - 返回申请编号
 *
 * Request Body:
 * {
 *   sessionId: string
 * }
 *
 * Response:
 * {
 *   success: boolean,
 *   applicationId: string,
 *   message: string
 * }
 */
export async function POST(req: NextRequest) {
  try {
    // 1. 解析请求体
    const body = await req.json();

    // 2. Zod验证
    const validatedData = CompleteFlowSchema.parse(body);
    const { sessionId } = validatedData;

    // 3. 查询FlowSession和所有关联数据
    const flowSession = await prisma.flowSession.findUnique({
      where: { sessionId },
      include: {
        flowData: true,
        uploadedFiles: true,
      }
    });

    if (!flowSession) {
      return NextResponse.json(
        {
          success: false,
          error: 'FlowSession不存在',
          message: '请先创建流程会话'
        },
        { status: 404 }
      );
    }

    // 4. 检查流程状态（不允许重复完成）
    if (flowSession.status === 'completed') {
      return NextResponse.json(
        {
          success: false,
          error: '流程已完成',
          message: '该流程已经完成，不能重复提交'
        },
        { status: 400 }
      );
    }

    // 5. 生成申请编号
    const applicationId = generateApplicationId();

    // 6. 使用事务完成流程
    const result = await prisma.$transaction(async (tx) => {
      // 6.1 更新FlowSession状态
      const updatedSession = await tx.flowSession.update({
        where: { sessionId },
        data: {
          status: 'completed',
          currentNode: 'completed',
          completedAt: new Date(),
          updatedAt: new Date(),
        }
      });

      // 6.2 创建FlowHistory审计记录
      const flowHistory = await tx.flowHistory.create({
        data: {
          sessionId,
          flowId: flowSession.flowId,
          status: 'completed',
          data: {
            applicationId,
            completedNodes: flowSession.completedNodes,
            flowDataCount: flowSession.flowData.length,
            uploadedFilesCount: flowSession.uploadedFiles.length,
            createdAt: new Date().toISOString(),
          }
        }
      });

      return { updatedSession, flowHistory };
    });

    // 7. 返回成功响应
    const response = {
      success: true,
      applicationId: applicationId,
      sessionId: result.updatedSession.sessionId,
      flowId: result.updatedSession.flowId,
      status: result.updatedSession.status,
      completedAt: result.updatedSession.completedAt!,
      message: '流程已完成，您的申请编号为：' + applicationId,
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('API Flow Complete Error:', error);

    // Zod验证错误
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: '数据验证失败',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    // 其他错误
    return NextResponse.json(
      {
        success: false,
        error: '完成流程时发生错误',
        details: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}

/**
 * 生成申请编号
 *
 * 格式：PA-YYYY-NNNNN
 * - PA: Pension Application（养老金申请）
 * - YYYY: 当前年份
 * - NNNNN: 5位流水号（00001-99999）
 */
function generateApplicationId(): string {
  const year = new Date().getFullYear();
  const sequence = Math.floor(Math.random() * 99999) + 1;
  const paddedSequence = sequence.toString().padStart(5, '0');

  return `PA-${year}-${paddedSequence}`;
}
```

---

### Step 9: 测试API路由（手动测试）

- [ ] **使用curl测试API**

首先确保有一个in-progress状态的FlowSession：

```bash
curl -X POST http://localhost:3000/api/flow/complete \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "temp-user-12345"
  }'
```

Expected output:
```json
{
  "success": true,
  "applicationId": "PA-2026-12345",
  "sessionId": "temp-user-12345",
  "flowId": "pension-application",
  "status": "completed",
  "completedAt": "2026-04-20T12:00:00Z",
  "message": "流程已完成，您的申请编号为：PA-2026-12345"
}
```

---

### Step 10: 测试重复完成

- [ ] **测试重复完成请求**

```bash
# 再次调用complete API
curl -X POST http://localhost:3000/api/flow/complete \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "temp-user-12345"
  }'
```

Expected output:
```json
{
  "success": false,
  "error": "流程已完成",
  "message": "该流程已经完成，不能重复提交"
}
```

---

### Step 11: 验证数据库数据

- [ ] **查询数据库验证状态更新**

```bash
bunx prisma studio
```

检查：
- `flow_sessions`表：status='completed'，completedAt有值
- `flow_history`表：新增一条审计记录，包含applicationId

---

### Step 12: Commit

- [ ] **提交API路由实现**

```bash
git add app/api/flow/complete/route.ts
git commit -m "feat: implement /api/flow/complete route with audit history"
```

---

## 技术要点

### Prisma事务处理

- FlowSession更新和FlowHistory创建在同一个事务中
- 确保审计记录和状态更新的原子性
- 如果其中一个失败，整个事务回滚

### FlowHistory审计记录

- 记录流程完成的关键信息
- 包含applicationId、completedNodes、统计数据
- 用于后续审计和查询

### 状态检查

- 检查流程是否已完成，防止重复提交
- 返回400错误，提示用户流程已完成

### 申请编号生成

- 格式：PA-YYYY-NNNNN
- 使用随机数生成流水号（简化实现）
- 生产环境应该使用数据库序列或计数器

---

## 验收标准

Task 4完成验收：
- [ ] app/api/flow/complete/route.ts文件创建成功
- [ ] POST请求处理正确实现
- [ ] Zod验证完整
- [ ] Prisma事务处理正确
- [ ] FlowSession状态更新正确
- [ ] FlowHistory审计记录创建成功
- [ ] generateApplicationId函数实现正确
- [ ] 状态检查防止重复完成
- [ ] 手动测试通过（首次完成）
- [ ] 手动测试通过（重复完成，返回400）
- [ ] 数据库数据正确更新
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 5: API测试和验证**

---

## 更新日志

- **2026-04-20**: 创建Task 4详细文档