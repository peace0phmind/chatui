# Task 3: 实现 /api/flow/load 路由

**Files:**
- Create: `app/api/flow/load/route.ts`（加载状态API）
- Reference: `docs/specs/data-model.md`（Prisma Schema、API格式）
- Reference: `docs/specs/workflow.md`（中断后继续流程）

---

## 目标

实现流程状态加载API路由，接收sessionId，返回完整的流程状态数据，支持用户中断后继续流程。

---

## 实施步骤

### Step 1: 创建API路由文件结构

- [ ] **创建目录和文件**

```bash
mkdir -p app/api/flow/load
touch app/api/flow/load/route.ts
```

---

### Step 2: 导入必要的依赖

- [ ] **导入Prisma Client、Next.js**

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

### Step 4: 定义查询参数验证

- [ ] **定义GET请求参数验证**

```typescript
// 定义查询参数验证Schema
const LoadFlowQuerySchema = z.object({
  sessionId: z.string().min(1, 'sessionId必须提供'),
});
```

---

### Step 5: 定义响应格式

- [ ] **定义完整响应格式**

```typescript
interface LoadResponse {
  flowSession: {
    sessionId: string;
    flowId: string;
    currentNode: string;
    completedNodes: string[];
    status: string;
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date | null;
  } | null;
  flowData: Array<{
    id: string;
    nodeId: string;
    data: Record<string, any>;
    validationStatus: string;
    createdAt: Date;
  }>;
  message: string;
}
```

---

### Step 6: 实现GET处理函数

- [ ] **实现完整GET请求处理**

```typescript
export async function GET(req: NextRequest) {
  try {
    // 1. 从URL查询参数获取sessionId
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    // 2. Zod验证
    const validatedQuery = LoadFlowQuerySchema.parse({ sessionId });
    const { sessionId: validSessionId } = validatedQuery;

    // 3. 查询FlowSession和关联的FlowData
    const flowSession = await prisma.flowSession.findUnique({
      where: { sessionId: validSessionId },
      include: {
        flowData: {
          orderBy: {
            createdAt: 'asc', // 按创建时间排序
          }
        },
        uploadedFiles: {
          orderBy: {
            uploadedAt: 'asc',
          }
        }
      }
    });

    // 4. 如果FlowSession不存在
    if (!flowSession) {
      return NextResponse.json(
        {
          flowSession: null,
          flowData: [],
          message: '流程会话不存在或已过期',
          sessionId: validSessionId,
        },
        { status: 404 }
      );
    }

    // 5. 构造响应数据
    const response: LoadResponse = {
      flowSession: {
        sessionId: flowSession.sessionId,
        flowId: flowSession.flowId,
        currentNode: flowSession.currentNode,
        completedNodes: flowSession.completedNodes,
        status: flowSession.status,
        createdAt: flowSession.createdAt,
        updatedAt: flowSession.updatedAt,
        completedAt: flowSession.completedAt,
      },
      flowData: flowSession.flowData.map((data) => ({
        id: data.id,
        nodeId: data.nodeId,
        data: data.data as Record<string, any>,
        validationStatus: data.validationStatus,
        createdAt: data.createdAt,
      })),
      message: '流程数据加载成功',
    };

    // 6. 返回成功响应
    return NextResponse.json(response);

  } catch (error) {
    console.error('API Flow Load Error:', error);

    // Zod验证错误
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          flowSession: null,
          flowData: [],
          error: '参数验证失败',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    // 其他错误
    return NextResponse.json(
      {
        flowSession: null,
        flowData: [],
        error: '加载流程数据时发生错误',
        details: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}
```

---

### Step 7: 添加文件数据（可选）

- [ ] **包含上传文件数据**

如果流程包含文件上传，可以在响应中包含：

```typescript
// 5. 构造响应数据（包含文件）
const response = {
  flowSession: {
    sessionId: flowSession.sessionId,
    flowId: flowSession.flowId,
    currentNode: flowSession.currentNode,
    completedNodes: flowSession.completedNodes,
    status: flowSession.status,
    createdAt: flowSession.createdAt,
    updatedAt: flowSession.updatedAt,
    completedAt: flowSession.completedAt,
  },
  flowData: flowSession.flowData.map((data) => ({
    id: data.id,
    nodeId: data.nodeId,
    data: data.data as Record<string, any>,
    validationStatus: data.validationStatus,
    createdAt: data.createdAt,
  })),
  uploadedFiles: flowSession.uploadedFiles?.map((file) => ({
    id: file.id,
    nodeId: file.nodeId,
    fileName: file.fileName,
    fileUrl: file.fileUrl,
    fileType: file.fileType,
    fileSize: file.fileSize,
    uploadedAt: file.uploadedAt,
  })),
  message: '流程数据加载成功',
};
```

---

### Step 8: 完整代码实现

- [ ] **完整的route.ts文件**

```typescript
// app/api/flow/load/route.ts

import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// 初始化Prisma Client
const prisma = new PrismaClient();

// 防止开发环境热更新时创建多个实例
if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

// 定义查询参数验证Schema
const LoadFlowQuerySchema = z.object({
  sessionId: z.string().min(1, 'sessionId必须提供'),
});

/**
 * GET /api/flow/load
 *
 * 加载流程状态API路由
 * - 接收sessionId查询参数
 * - 使用Prisma查询FlowSession和关联数据
 * - 返回完整流程状态（包括已完成的节点数据）
 *
 * Query Parameters:
 * - sessionId: string (必需)
 *
 * Response:
 * {
 *   flowSession: FlowSession | null,
 *   flowData: FlowData[],
 *   message: string
 * }
 */
export async function GET(req: NextRequest) {
  try {
    // 1. 从URL查询参数获取sessionId
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    // 2. Zod验证
    const validatedQuery = LoadFlowQuerySchema.parse({ sessionId });
    const { sessionId: validSessionId } = validatedQuery;

    // 3. 查询FlowSession和关联的FlowData
    const flowSession = await prisma.flowSession.findUnique({
      where: { sessionId: validSessionId },
      include: {
        flowData: {
          orderBy: {
            createdAt: 'asc', // 按创建时间排序
          }
        },
        uploadedFiles: {
          orderBy: {
            uploadedAt: 'asc',
          }
        }
      }
    });

    // 4. 如果FlowSession不存在
    if (!flowSession) {
      return NextResponse.json(
        {
          flowSession: null,
          flowData: [],
          uploadedFiles: [],
          message: '流程会话不存在或已过期',
          sessionId: validSessionId,
        },
        { status: 404 }
      );
    }

    // 5. 构造响应数据
    const response = {
      flowSession: {
        sessionId: flowSession.sessionId,
        flowId: flowSession.flowId,
        currentNode: flowSession.currentNode,
        completedNodes: flowSession.completedNodes,
        status: flowSession.status,
        createdAt: flowSession.createdAt,
        updatedAt: flowSession.updatedAt,
        completedAt: flowSession.completedAt,
      },
      flowData: flowSession.flowData.map((data) => ({
        id: data.id,
        nodeId: data.nodeId,
        data: data.data as Record<string, any>,
        validationStatus: data.validationStatus,
        createdAt: data.createdAt,
      })),
      uploadedFiles: flowSession.uploadedFiles.map((file) => ({
        id: file.id,
        nodeId: file.nodeId,
        fileName: file.fileName,
        fileUrl: file.fileUrl,
        fileType: file.fileType,
        fileSize: file.fileSize,
        uploadedAt: file.uploadedAt,
      })),
      message: '流程数据加载成功',
    };

    // 6. 返回成功响应
    return NextResponse.json(response);

  } catch (error) {
    console.error('API Flow Load Error:', error);

    // Zod验证错误
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          flowSession: null,
          flowData: [],
          uploadedFiles: [],
          error: '参数验证失败',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    // 其他错误
    return NextResponse.json(
      {
        flowSession: null,
        flowData: [],
        uploadedFiles: [],
        error: '加载流程数据时发生错误',
        details: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}
```

---

### Step 9: 测试API路由（手动测试）

- [ ] **使用curl测试API**

```bash
curl -X GET "http://localhost:3000/api/flow/load?sessionId=temp-user-12345"
```

Expected output:
```json
{
  "flowSession": {
    "sessionId": "temp-user-12345",
    "flowId": "pension-application",
    "currentNode": "identity-verification",
    "completedNodes": ["identity-verification"],
    "status": "in-progress",
    "createdAt": "2026-04-20T10:00:00Z",
    "updatedAt": "2026-04-20T10:30:00Z",
    "completedAt": null
  },
  "flowData": [
    {
      "id": "uuid-1",
      "nodeId": "identity-verification",
      "data": {
        "name": "张三",
        "idNumber": "320102199001011234",
        "phone": "13800138000"
      },
      "validationStatus": "valid",
      "createdAt": "2026-04-20T10:30:00Z"
    }
  ],
  "uploadedFiles": [],
  "message": "流程数据加载成功"
}
```

---

### Step 10: 测试不存在的sessionId

- [ ] **测试404响应**

```bash
curl -X GET "http://localhost:3000/api/flow/load?sessionId=invalid-id"
```

Expected output:
```json
{
  "flowSession": null,
  "flowData": [],
  "uploadedFiles": [],
  "message": "流程会话不存在或已过期",
  "sessionId": "invalid-id"
}
```

---

### Step 11: 验证数据完整性

- [ ] **验证响应数据包含所有必要信息**

检查响应包含：
- FlowSession完整信息
- FlowData数组（按时间排序）
- UploadedFiles数组（如果有）
- message字段

---

### Step 12: Commit

- [ ] **提交API路由实现**

```bash
git add app/api/flow/load/route.ts
git commit -m "feat: implement /api/flow/load route with Prisma include"
```

---

## 技术要点

### Prisma include关联查询

- 使用 `include` 加载关联数据（flowData、uploadedFiles）
- 一条查询获取所有相关数据，减少查询次数
- 自动处理外键关系

### orderBy排序

- FlowData按createdAt升序排序（先完成的节点在前）
- UploadedFiles按uploadedAt升序排序（先上传的文件在前）

### JSONB数据类型

- FlowData的data字段存储为JSONB
- 响应中需要类型断言：`data.data as Record<string, any>`
- Prisma自动处理JSONB到JSON的转换

### 查询参数解析

- 使用 `new URL(req.url).searchParams` 解析GET参数
- Next.js 16的NextRequest不直接提供query对象
- 需要手动从URL解析

---

## 验收标准

Task 3完成验收：
- [ ] app/api/flow/load/route.ts文件创建成功
- [ ] GET请求处理正确实现
- [ ] Zod验证完整
- [ ] Prisma include关联查询正确
- [ ] orderBy排序正确
- [ ] 响应格式完整（包含flowSession、flowData、uploadedFiles）
- [ ] 手动测试通过（存在的sessionId）
- [ ] 手动测试通过（不存在的sessionId，返回404）
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 4: 实现 /api/flow/complete 路由**

---

## 更新日志

- **2026-04-20**: 创建Task 3详细文档