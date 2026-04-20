# Task 2: 实现 /api/flow/save 路由

**Files:**
- Create: `app/api/flow/save/route.ts`（保存数据API）
- Reference: `docs/specs/data-model.md`（Prisma Schema、API格式）
- Reference: `docs/specs/workflow.md`（数据保存流程）

---

## 目标

实现流程数据保存API路由，接收用户填写的节点数据，保存到数据库，并返回下一步推荐。

---

## 实施步骤

### Step 1: 创建API路由文件结构

- [ ] **创建目录和文件**

```bash
mkdir -p app/api/flow/save
touch app/api/flow/save/route.ts
```

---

### Step 2: 导入必要的依赖

- [ ] **导入Prisma Client、Zod验证、Next.js**

```typescript
import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
```

**说明**：
- `PrismaClient`: 数据库查询工具
- `NextRequest/NextResponse`: Next.js 16的请求/响应类型
- `z`: Zod验证库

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

- [ ] **使用Zod定义请求验证Schema**

```typescript
// 定义请求验证Schema
const SaveFlowDataSchema = z.object({
  sessionId: z.string().min(1, 'sessionId必须提供'),
  nodeId: z.string().min(1, 'nodeId必须提供'),
  data: z.record(z.any(), 'data必须是一个对象'),
});
```

**验证规则**：
- `sessionId`: 必须是非空字符串
- `nodeId`: 必须是非空字符串
- `data`: 必须是对象（Record类型）

---

### Step 5: 定义响应格式

- [ ] **定义成功响应格式**

```typescript
interface SaveResponse {
  success: boolean;
  nextNode?: string;
  recommendation?: {
    nextNode: string;
    reason: string;
    confidence?: number;
  };
  message?: string;
}
```

---

### Step 6: 实现POST处理函数

- [ ] **实现完整POST请求处理**

```typescript
export async function POST(req: NextRequest) {
  try {
    // 1. 解析请求体
    const body = await req.json();

    // 2. Zod验证
    const validatedData = SaveFlowDataSchema.parse(body);
    const { sessionId, nodeId, data } = validatedData;

    // 3. 检查FlowSession是否存在
    const flowSession = await prisma.flowSession.findUnique({
      where: { sessionId },
      include: { flowData: true }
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

    // 4. 使用事务保存数据
    const result = await prisma.$transaction(async (tx) => {
      // 4.1 保存FlowData
      const flowData = await tx.flowData.create({
        data: {
          sessionId,
          nodeId,
          data: data, // JSONB格式
          validationStatus: 'valid',
        }
      });

      // 4.2 更新FlowSession
      const updatedSession = await tx.flowSession.update({
        where: { sessionId },
        data: {
          currentNode: nodeId, // 更新当前节点
          completedNodes: {
            push: nodeId, // 添加到已完成节点数组
          },
          updatedAt: new Date(),
        }
      });

      return { flowData, updatedSession };
    });

    // 5. 计算下一步节点（简单规则）
    const nextNode = calculateNextNode(nodeId, data);

    // 6. 返回成功响应
    return NextResponse.json({
      success: true,
      nextNode: nextNode,
      message: '数据保存成功',
      sessionId: result.updatedSession.sessionId,
      currentNode: result.updatedSession.currentNode,
      completedNodes: result.updatedSession.completedNodes,
    });

  } catch (error) {
    console.error('API Flow Save Error:', error);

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
        error: '保存数据时发生错误',
        details: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}
```

---

### Step 7: 实现calculateNextNode函数

- [ ] **实现简单规则计算**

```typescript
/**
 * 计算下一步节点（基于简单规则）
 *
 * @param nodeId 当前节点ID
 * @param data 用户填写的数据
 * @returns 下一步节点ID
 */
function calculateNextNode(nodeId: string, data: Record<string, any>): string {
  // 规则1: 身份验证 -> 基本信息
  if (nodeId === 'identity-verification') {
    // 从身份证号提取年龄
    if (data.idNumber) {
      const age = calculateAgeFromIdNumber(data.idNumber);

      // 年龄>=60岁，进入基本信息节点
      if (age >= 60) {
        return 'basic-info';
      } else {
        // 年龄<60岁，进入特殊审核节点
        return 'special-review';
      }
    }
    return 'basic-info'; // 默认下一步
  }

  // 规则2: 基本信息 -> 材料上传
  if (nodeId === 'basic-info') {
    return 'file-upload';
  }

  // 规则3: 特殊审核 -> 材料上传（如果审核通过）
  if (nodeId === 'special-review') {
    return 'file-upload';
  }

  // 规则4: 材料上传 -> 完成确认
  if (nodeId === 'file-upload') {
    return 'submit-confirmation';
  }

  // 规则5: 完成确认 -> 流程完成
  if (nodeId === 'submit-confirmation') {
    return 'completed';
  }

  // 默认：未知节点
  return 'unknown';
}

/**
 * 从身份证号计算年龄
 */
function calculateAgeFromIdNumber(idNumber: string): number {
  // 身份证号第7-14位是出生日期（YYYYMMDD）
  const birthYear = parseInt(idNumber.substring(6, 10));
  const birthMonth = parseInt(idNumber.substring(10, 12));
  const birthDay = parseInt(idNumber.substring(12, 14));

  const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
  const today = new Date();

  let age = today.getFullYear() - birthYear;

  // 如果今年生日还没到，年龄减1
  if (
    today.getMonth() < birthMonth - 1 ||
    (today.getMonth() === birthMonth - 1 && today.getDate() < birthDay)
  ) {
    age--;
  }

  return age;
}
```

---

### Step 8: 完整代码实现

- [ ] **完整的route.ts文件**

```typescript
// app/api/flow/save/route.ts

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
const SaveFlowDataSchema = z.object({
  sessionId: z.string().min(1, 'sessionId必须提供'),
  nodeId: z.string().min(1, 'nodeId必须提供'),
  data: z.record(z.any(), 'data必须是一个对象'),
});

/**
 * POST /api/flow/save
 *
 * 保存流程数据API路由
 * - 接收sessionId、nodeId、data
 * - 使用Prisma保存FlowData和更新FlowSession
 * - 返回下一步节点推荐
 *
 * Request Body:
 * {
 *   sessionId: string,
 *   nodeId: string,
 *   data: Record<string, any>
 * }
 *
 * Response:
 * {
 *   success: boolean,
 *   nextNode?: string,
 *   message?: string
 * }
 */
export async function POST(req: NextRequest) {
  try {
    // 1. 解析请求体
    const body = await req.json();

    // 2. Zod验证
    const validatedData = SaveFlowDataSchema.parse(body);
    const { sessionId, nodeId, data } = validatedData;

    // 3. 检查FlowSession是否存在
    const flowSession = await prisma.flowSession.findUnique({
      where: { sessionId },
      include: { flowData: true }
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

    // 4. 使用事务保存数据
    const result = await prisma.$transaction(async (tx) => {
      // 4.1 保存FlowData
      const flowData = await tx.flowData.create({
        data: {
          sessionId,
          nodeId,
          data: data, // JSONB格式
          validationStatus: 'valid',
        }
      });

      // 4.2 更新FlowSession
      const updatedSession = await tx.flowSession.update({
        where: { sessionId },
        data: {
          currentNode: nodeId, // 更新当前节点
          completedNodes: {
            push: nodeId, // 添加到已完成节点数组
          },
          updatedAt: new Date(),
        }
      });

      return { flowData, updatedSession };
    });

    // 5. 计算下一步节点
    const nextNode = calculateNextNode(nodeId, data);

    // 6. 返回成功响应
    return NextResponse.json({
      success: true,
      nextNode: nextNode,
      message: '数据保存成功',
      sessionId: result.updatedSession.sessionId,
      currentNode: result.updatedSession.currentNode,
      completedNodes: result.updatedSession.completedNodes,
    });

  } catch (error) {
    console.error('API Flow Save Error:', error);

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
        error: '保存数据时发生错误',
        details: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}

/**
 * 计算下一步节点（基于简单规则）
 */
function calculateNextNode(nodeId: string, data: Record<string, any>): string {
  // 规则1: 身份验证 -> 基本信息（根据年龄）
  if (nodeId === 'identity-verification') {
    if (data.idNumber) {
      const age = calculateAgeFromIdNumber(data.idNumber);

      if (age >= 60) {
        return 'basic-info';
      } else {
        return 'special-review';
      }
    }
    return 'basic-info';
  }

  // 规则2: 基本信息 -> 材料上传
  if (nodeId === 'basic-info') {
    return 'file-upload';
  }

  // 规则3: 特殊审核 -> 材料上传
  if (nodeId === 'special-review') {
    return 'file-upload';
  }

  // 规则4: 材料上传 -> 完成确认
  if (nodeId === 'file-upload') {
    return 'submit-confirmation';
  }

  // 规则5: 完成确认 -> 流程完成
  if (nodeId === 'submit-confirmation') {
    return 'completed';
  }

  return 'unknown';
}

/**
 * 从身份证号计算年龄
 */
function calculateAgeFromIdNumber(idNumber: string): number {
  const birthYear = parseInt(idNumber.substring(6, 10));
  const birthMonth = parseInt(idNumber.substring(10, 12));
  const birthDay = parseInt(idNumber.substring(12, 14));

  const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
  const today = new Date();

  let age = today.getFullYear() - birthYear;

  if (
    today.getMonth() < birthMonth - 1 ||
    (today.getMonth() === birthMonth - 1 && today.getDate() < birthDay)
  ) {
    age--;
  }

  return age;
}
```

---

### Step 9: 测试API路由（手动测试）

- [ ] **使用curl测试API**

首先创建一个FlowSession（假设已存在）：

```bash
# 创建FlowSession（手动）
curl -X POST http://localhost:3000/api/flow/create \
  -H "Content-Type: application/json" \
  -d '{"flowId": "pension-application"}'
```

然后测试save API：

```bash
curl -X POST http://localhost:3000/api/flow/save \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "temp-user-12345",
    "nodeId": "identity-verification",
    "data": {
      "name": "张三",
      "idNumber": "320102199001011234",
      "phone": "13800138000"
    }
  }'
```

Expected output:
```json
{
  "success": true,
  "nextNode": "special-review",
  "message": "数据保存成功",
  "sessionId": "temp-user-12345",
  "currentNode": "identity-verification",
  "completedNodes": ["identity-verification"]
}
```

---

### Step 10: 验证数据库数据

- [ ] **查询数据库验证数据已保存**

```bash
bunx prisma studio
```

在Prisma Studio中检查：
- `flow_data`表：新增一条记录（nodeId='identity-verification'）
- `flow_sessions`表：completedNodes包含'identity-verification'

---

### Step 11: Commit

- [ ] **提交API路由实现**

```bash
git add app/api/flow/save/route.ts
git commit -m "feat: implement /api/flow/save route with Prisma transactions"
```

---

## 技术要点

### Prisma事务处理

- 使用 `$transaction` 确保多个操作的原子性
- FlowData创建和FlowSession更新在同一个事务中
- 如果其中一个操作失败，整个事务回滚

### completedNodes数组更新

- 使用 `push` 操作添加节点到数组
- Prisma自动处理PostgreSQL数组类型

### JSONB数据存储

- `data` 字段使用 `Json` 类型（PostgreSQL JSONB）
- 可以存储任意JSON格式的数据
- 查询灵活，支持JSONB查询操作

### Zod验证

- 请求验证在API层，防止无效数据
- 返回详细的验证错误信息
- 前端也可以使用同样的Schema验证

---

## 验收标准

Task 2完成验收：
- [ ] app/api/flow/save/route.ts文件创建成功
- [ ] POST请求处理正确实现
- [ ] Zod验证完整
- [ ] Prisma事务处理正确
- [ ] FlowData和FlowSession更新成功
- [ ] calculateNextNode函数实现正确
- [ ] calculateAgeFromIdNumber函数实现正确
- [ ] 手动测试通过
- [ ] 数据库数据正确保存
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 3: 实现 /api/flow/load 路由**

---

## 更新日志

- **2026-04-20**: 创建Task 2详细文档