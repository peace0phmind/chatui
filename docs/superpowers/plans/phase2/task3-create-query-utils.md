# Task 3: 创建Prisma查询工具函数

**Files:**
- Create: `lib/database/flow-session.ts`
- Create: `lib/database/flow-data.ts`
- Create: `lib/database/uploaded-file.ts`
- Create: `lib/database/flow-history.ts`
- Modify: `lib/prisma.ts`（已在Task 2创建）

---

## 目标

创建常用的数据库查询工具函数，封装Prisma操作，提供简洁的API接口。

---

## 实施步骤

### Step 1: 创建flow-session.ts工具函数

- [ ] **创建FlowSession查询工具**

```typescript
// lib/database/flow-session.ts
import prisma from '../prisma';
import { FlowSession } from '@prisma/client';

/**
 * 创建新的流程会话
 */
export async function createFlowSession(
  sessionId: string,
  flowId: string,
  currentNode: string
): Promise<FlowSession> {
  return await prisma.flowSession.create({
    data: {
      sessionId,
      flowId,
      currentNode,
      status: 'in-progress',
      completedNodes: [],
    },
  });
}

/**
 * 获取流程会话（包含关联数据）
 */
export async function getFlowSession(sessionId: string) {
  return await prisma.flowSession.findFirst({
    where: { sessionId },
    include: {
      flowData: true,
      uploadedFiles: true,
      flowHistory: true,
    },
  });
}

/**
 * 更新流程会话的当前节点
 */
export async function updateFlowSession(
  sessionId: string,
  currentNode: string,
  completedNode?: string
) {
  return await prisma.flowSession.update({
    where: { sessionId },
    data: {
      currentNode,
      completedNodes: completedNode
        ? { push: completedNode }
        : undefined,
      updatedAt: new Date(),
    },
  });
}

/**
 * 更新流程状态为completed
 */
export async function completeFlowSession(sessionId: string) {
  return await prisma.flowSession.update({
    where: { sessionId },
    data: {
      status: 'completed',
      completedAt: new Date(),
      updatedAt: new Date(),
    },
  });
}

/**
 * 删除流程会话（级联删除关联数据）
 */
export async function deleteFlowSession(sessionId: string) {
  return await prisma.flowSession.delete({
    where: { sessionId },
  });
}

/**
 * 获取用户未完成的流程会话
 */
export async function getIncompleteFlowSession(sessionId: string) {
  return await prisma.flowSession.findFirst({
    where: {
      sessionId,
      status: 'in-progress',
    },
    include: {
      flowData: true,
    },
  });
}
```

**功能清单**：
- createFlowSession(): 创建新会话
- getFlowSession(): 获取会话（包含关联数据）
- updateFlowSession(): 更新当前节点
- completeFlowSession(): 完成流程
- deleteFlowSession(): 删除会话（级联删除）
- getIncompleteFlowSession(): 获取未完成会话

---

### Step 2: 创建flow-data.ts工具函数

- [ ] **创建FlowData查询工具**

```typescript
// lib/database/flow-data.ts
import prisma from '../prisma';
import { FlowData } from '@prisma/client';

/**
 * 保存节点数据
 */
export async function saveFlowData(
  sessionId: string,
  nodeId: string,
  data: Record<string, any>,
  validationStatus: string = 'pending'
): Promise<FlowData> {
  return await prisma.flowData.create({
    data: {
      sessionId,
      nodeId,
      data,
      validationStatus,
    },
  });
}

/**
 * 获取节点数据
 */
export async function getFlowData(sessionId: string, nodeId: string) {
  return await prisma.flowData.findFirst({
    where: {
      sessionId,
      nodeId,
    },
  });
}

/**
 * 更新节点数据
 */
export async function updateFlowData(
  sessionId: string,
  nodeId: string,
  data: Record<string, any>,
  validationStatus?: string
) {
  return await prisma.flowData.updateMany({
    where: {
      sessionId,
      nodeId,
    },
    data: {
      data,
      validationStatus: validationStatus || 'valid',
    },
  });
}

/**
 * 获取所有节点数据（按sessionId）
 */
export async function getAllFlowData(sessionId: string) {
  return await prisma.flowData.findMany({
    where: { sessionId },
    orderBy: { createdAt: 'asc' },
  });
}

/**
 * 删除节点数据
 */
export async function deleteFlowData(sessionId: string, nodeId: string) {
  return await prisma.flowData.deleteMany({
    where: {
      sessionId,
      nodeId,
    },
  });
}
```

**功能清单**：
- saveFlowData(): 保存节点数据
- getFlowData(): 获取节点数据
- updateFlowData(): 更新节点数据
- getAllFlowData(): 获取所有节点数据
- deleteFlowData(): 删除节点数据

---

### Step 3: 创建uploaded-file.ts工具函数

- [ ] **创建UploadedFile查询工具**

```typescript
// lib/database/uploaded-file.ts
import prisma from '../prisma';
import { UploadedFile } from '@prisma/client';

/**
 * 创建上传文件记录
 */
export async function createUploadedFile(
  sessionId: string,
  nodeId: string,
  fileName: string,
  fileUrl: string,
  fileType: string,
  fileSize: number
): Promise<UploadedFile> {
  return await prisma.uploadedFile.create({
    data: {
      sessionId,
      nodeId,
      fileName,
      fileUrl,
      fileType,
      fileSize,
    },
  });
}

/**
 * 获取节点的上传文件列表
 */
export async function getUploadedFiles(sessionId: string, nodeId?: string) {
  return await prisma.uploadedFile.findMany({
    where: {
      sessionId,
      nodeId: nodeId || undefined,
    },
    orderBy: { uploadedAt: 'desc' },
  });
}

/**
 * 删除上传文件记录
 */
export async function deleteUploadedFile(fileId: string) {
  return await prisma.uploadedFile.delete({
    where: { id: fileId },
  });
}

/**
 * 删除节点的所有上传文件
 */
export async function deleteUploadedFilesByNode(sessionId: string, nodeId: string) {
  return await prisma.uploadedFile.deleteMany({
    where: {
      sessionId,
      nodeId,
    },
  });
}
```

**功能清单**：
- createUploadedFile(): 创建上传文件记录
- getUploadedFiles(): 获取上传文件列表
- deleteUploadedFile(): 删除单个文件
- deleteUploadedFilesByNode(): 删除节点的所有文件

---

### Step 4: 创建flow-history.ts工具函数

- [ ] **创建FlowHistory查询工具**

```typescript
// lib/database/flow-history.ts
import prisma from '../prisma';
import { FlowHistory } from '@prisma/client';

/**
 * 创建流程历史记录
 */
export async function createFlowHistory(
  sessionId: string,
  flowId: string,
  status: string,
  data: Record<string, any>
): Promise<FlowHistory> {
  return await prisma.flowHistory.create({
    data: {
      sessionId,
      flowId,
      status,
      data,
    },
  });
}

/**
 * 获取流程历史记录（按sessionId）
 */
export async function getFlowHistory(sessionId: string) {
  return await prisma.flowHistory.findMany({
    where: { sessionId },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * 获取流程历史记录（按flowId）
 */
export async function getFlowHistoryByFlowId(flowId: string) {
  return await prisma.flowHistory.findMany({
    where: { flowId },
    orderBy: { createdAt: 'desc' },
  });
}
```

**功能清单**：
- createFlowHistory(): 创建历史记录
- getFlowHistory(): 获取历史记录（按sessionId）
- getFlowHistoryByFlowId(): 获取历史记录（按flowId）

---

### Step 5: 创建工具函数索引文件

- [ ] **创建lib/database/index.ts统一导出**

```typescript
// lib/database/index.ts
export * from './flow-session';
export * from './flow-data';
export * from './uploaded-file';
export * from './flow-history';
```

便于统一导入：
```typescript
import { createFlowSession, saveFlowData } from '@/lib/database';
```

---

### Step 6: 验证工具函数类型

- [ ] **验证TypeScript类型检查**

```bash
bunx tsc --noEmit lib/database/*.ts
```

Expected output:
```
(no errors)
```

如果出现类型错误，检查：
- Prisma Client类型是否正确导入
- 函数参数类型是否匹配
- 返回类型是否正确

---

### Step 7: Commit

- [ ] **提交查询工具函数**

```bash
git add lib/database/
git commit -m "feat: create Prisma query utility functions (flow-session, flow-data, uploaded-file, flow-history)"
```

---

## 验收标准

Task 3完成验收：
- [ ] lib/database/flow-session.ts创建完成（6个函数）
- [ ] lib/database/flow-data.ts创建完成（5个函数）
- [ ] lib/database/uploaded-file.ts创建完成（4个函数）
- [ ] lib/database/flow-history.ts创建完成（3个函数）
- [ ] lib/database/index.ts创建完成
- [ ] TypeScript类型检查通过
- [ ] 所有函数导出正确
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 4: 测试数据库连接和基础查询**

---

## 更新日志

- **2026-04-20**: 创建Task 3详细文档