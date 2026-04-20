# Task 4: 测试数据库连接和基础查询

**Files:**
- Create: `tests/database/database.test.ts`（数据库测试文件）
- Modify: `lib/database/*.ts`（验证函数正确性）

---

## 目标

验证数据库操作正确性，测试CRUD、关系查询、级联删除等功能。

---

## 实施步骤

### Step 1: 创建测试文件

- [ ] **创建数据库测试文件**

```typescript
// tests/database/database.test.ts
import {
  createFlowSession,
  getFlowSession,
  updateFlowSession,
  completeFlowSession,
  deleteFlowSession,
  getIncompleteFlowSession,
} from '@/lib/database/flow-session';
import {
  saveFlowData,
  getFlowData,
  updateFlowData,
  getAllFlowData,
} from '@/lib/database/flow-data';
import {
  createUploadedFile,
  getUploadedFiles,
} from '@/lib/database/uploaded-file';
import {
  createFlowHistory,
  getFlowHistory,
} from '@/lib/database/flow-history';
import prisma from '@/lib/prisma';

// 测试数据
const testSessionId = 'test-session-001';
const testFlowId = 'pension-application';
const testNodeId = 'identity-verification';

// 清理测试数据（每个测试前）
beforeEach(async () => {
  await prisma.flowSession.deleteMany({
    where: { sessionId: testSessionId },
  });
});

// 清理所有测试数据（所有测试后）
afterAll(async () => {
  await prisma.$disconnect();
});

describe('FlowSession CRUD Operations', () => {
  test('createFlowSession', async () => {
    const session = await createFlowSession(
      testSessionId,
      testFlowId,
      testNodeId
    );

    expect(session.sessionId).toBe(testSessionId);
    expect(session.flowId).toBe(testFlowId);
    expect(session.currentNode).toBe(testNodeId);
    expect(session.status).toBe('in-progress');
    expect(session.completedNodes).toEqual([]);
  });

  test('getFlowSession', async () => {
    // 创建测试数据
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const session = await getFlowSession(testSessionId);

    expect(session).not.toBeNull();
    expect(session?.sessionId).toBe(testSessionId);
    expect(session?.flowData).toEqual([]);
    expect(session?.uploadedFiles).toEqual([]);
  });

  test('updateFlowSession', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const updated = await updateFlowSession(
      testSessionId,
      'basic-info',
      testNodeId
    );

    expect(updated.currentNode).toBe('basic-info');
    expect(updated.completedNodes).toContain(testNodeId);
  });

  test('completeFlowSession', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const completed = await completeFlowSession(testSessionId);

    expect(completed.status).toBe('completed');
    expect(completed.completedAt).not.toBeNull();
  });

  test('deleteFlowSession', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    await deleteFlowSession(testSessionId);

    const session = await getFlowSession(testSessionId);
    expect(session).toBeNull();
  });

  test('getIncompleteFlowSession', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const session = await getIncompleteFlowSession(testSessionId);

    expect(session).not.toBeNull();
    expect(session?.status).toBe('in-progress');
  });
});

describe('FlowData CRUD Operations', () => {
  test('saveFlowData', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const testData = {
      name: '张三',
      idNumber: '320102199001011234',
      phone: '13800138000',
    };

    const flowData = await saveFlowData(
      testSessionId,
      testNodeId,
      testData,
      'valid'
    );

    expect(flowData.sessionId).toBe(testSessionId);
    expect(flowData.nodeId).toBe(testNodeId);
    expect(flowData.data).toEqual(testData);
    expect(flowData.validationStatus).toBe('valid');
  });

  test('getFlowData', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const testData = { name: '张三' };
    await saveFlowData(testSessionId, testNodeId, testData);

    const data = await getFlowData(testSessionId, testNodeId);

    expect(data).not.toBeNull();
    expect(data?.data).toEqual(testData);
  });

  test('updateFlowData', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);
    await saveFlowData(testSessionId, testNodeId, { name: '张三' });

    const updatedData = { name: '李四', phone: '13900139000' };
    await updateFlowData(testSessionId, testNodeId, updatedData, 'valid');

    const data = await getFlowData(testSessionId, testNodeId);
    expect(data?.data).toEqual(updatedData);
    expect(data?.validationStatus).toBe('valid');
  });

  test('getAllFlowData', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    await saveFlowData(testSessionId, 'node1', { data1: 'value1' });
    await saveFlowData(testSessionId, 'node2', { data2: 'value2' });

    const allData = await getAllFlowData(testSessionId);

    expect(allData.length).toBe(2);
    expect(allData[0].nodeId).toBe('node1');
    expect(allData[1].nodeId).toBe('node2');
  });
});

describe('UploadedFile CRUD Operations', () => {
  test('createUploadedFile', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const file = await createUploadedFile(
      testSessionId,
      testNodeId,
      'test.pdf',
      'https://example.com/test.pdf',
      'pdf',
      1024000
    );

    expect(file.fileName).toBe('test.pdf');
    expect(file.fileType).toBe('pdf');
    expect(file.fileSize).toBe(1024000);
  });

  test('getUploadedFiles', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    await createUploadedFile(
      testSessionId,
      testNodeId,
      'test1.pdf',
      'https://example.com/test1.pdf',
      'pdf',
      1024000
    );
    await createUploadedFile(
      testSessionId,
      testNodeId,
      'test2.jpg',
      'https://example.com/test2.jpg',
      'jpg',
      2048000
    );

    const files = await getUploadedFiles(testSessionId, testNodeId);

    expect(files.length).toBe(2);
    expect(files[0].fileName).toBe('test2.jpg'); // 最新的先
    expect(files[1].fileName).toBe('test1.pdf');
  });
});

describe('FlowHistory Operations', () => {
  test('createFlowHistory', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const history = await createFlowHistory(
      testSessionId,
      testFlowId,
      'completed',
      { result: 'success' }
    );

    expect(history.sessionId).toBe(testSessionId);
    expect(history.status).toBe('completed');
    expect(history.data).toEqual({ result: 'success' });
  });

  test('getFlowHistory', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    await createFlowHistory(testSessionId, testFlowId, 'step1', {});
    await createFlowHistory(testSessionId, testFlowId, 'step2', {});

    const history = await getFlowHistory(testSessionId);

    expect(history.length).toBe(2);
    expect(history[0].status).toBe('step2'); // 最新的先
  });
});

describe('Relation Queries', () => {
  test('FlowSession include FlowData', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);
    await saveFlowData(testSessionId, 'node1', { data1: 'value1' });
    await saveFlowData(testSessionId, 'node2', { data2: 'value2' });

    const session = await getFlowSession(testSessionId);

    expect(session?.flowData.length).toBe(2);
    expect(session?.flowData[0].nodeId).toBe('node1');
  });

  test('FlowSession include UploadedFiles', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);
    await createUploadedFile(
      testSessionId,
      testNodeId,
      'test.pdf',
      'https://example.com/test.pdf',
      'pdf',
      1024000
    );

    const session = await getFlowSession(testSessionId);

    expect(session?.uploadedFiles.length).toBe(1);
    expect(session?.uploadedFiles[0].fileName).toBe('test.pdf');
  });
});

describe('Cascade Delete', () => {
  test('delete FlowSession cascades to FlowData', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);
    await saveFlowData(testSessionId, 'node1', { data1: 'value1' });

    await deleteFlowSession(testSessionId);

    const flowData = await getAllFlowData(testSessionId);
    expect(flowData.length).toBe(0); // 级联删除
  });

  test('delete FlowSession cascades to UploadedFiles', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);
    await createUploadedFile(
      testSessionId,
      testNodeId,
      'test.pdf',
      'https://example.com/test.pdf',
      'pdf',
      1024000
    );

    await deleteFlowSession(testSessionId);

    const files = await getUploadedFiles(testSessionId);
    expect(files.length).toBe(0); // 级联删除
  });

  test('delete FlowSession cascades to FlowHistory', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);
    await createFlowHistory(testSessionId, testFlowId, 'step1', {});

    await deleteFlowSession(testSessionId);

    const history = await getFlowHistory(testSessionId);
    expect(history.length).toBe(0); // 级联删除
  });
});

describe('JSONB Operations', () => {
  test('JSONB field can store complex object', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    const complexData = {
      personalInfo: {
        name: '张三',
        age: 30,
      },
      documents: [
        { type: 'id', number: '123456' },
        { type: 'phone', number: '13800138000' },
      ],
      metadata: {
        createdAt: '2026-04-20',
        updatedAt: '2026-04-20',
      },
    };

    await saveFlowData(testSessionId, testNodeId, complexData);

    const data = await getFlowData(testSessionId, testNodeId);
    expect(data?.data).toEqual(complexData);
  });
});

describe('String Array Operations', () => {
  test('completedNodes array push', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);

    await updateFlowSession(testSessionId, 'node2', 'node1');
    await updateFlowSession(testSessionId, 'node3', 'node2');

    const session = await getFlowSession(testSessionId);

    expect(session?.completedNodes).toEqual(['node1', 'node2']);
  });
});
```

---

### Step 2: 配置测试环境

- [ ] **安装测试框架（如果未安装）**

```bash
bun add -d vitest @vitest/expect
```

- [ ] **创建vitest配置文件**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
  },
});
```

- [ ] **创建测试setup文件**

```typescript
// tests/setup.ts
import { beforeAll, afterAll } from 'vitest';
import prisma from '@/lib/prisma';

beforeAll(async () => {
  // 测试前准备工作
});

afterAll(async () => {
  // 清理测试数据
  await prisma.$disconnect();
});
```

---

### Step 3: 运行测试

- [ ] **运行所有数据库测试**

```bash
bun test tests/database/database.test.ts
```

Expected output:
```
✓ FlowSession CRUD Operations (6 tests)
✓ FlowData CRUD Operations (4 tests)
✓ UploadedFile CRUD Operations (2 tests)
✓ FlowHistory Operations (2 tests)
✓ Relation Queries (2 tests)
✓ Cascade Delete (3 tests)
✓ JSONB Operations (1 test)
✓ String Array Operations (1 test)

Test Files  1 passed (1)
Tests       19 passed (19)
```

如果出现失败，检查：
- 数据库连接是否正确
- Prisma Client是否正确生成
- 函数实现是否正确

---

### Step 4: 验证级联删除

- [ ] **手动验证级联删除**

使用Prisma Studio：
```bash
bunx prisma studio
```

操作步骤：
1. 创建FlowSession记录
2. 创建关联的FlowData、UploadedFile记录
3. 删除FlowSession记录
4. 验证关联记录自动删除

---

### Step 5: 验证关系查询

- [ ] **验证include关系查询**

检查 `getFlowSession()` 函数返回的数据结构：
- 包含flowData数组
- 包含uploadedFiles数组
- 包含flowHistory数组

确认数据正确加载，无遗漏。

---

### Step 6: Commit

- [ ] **提交测试文件**

```bash
git add tests/database/
git add vitest.config.ts
git add tests/setup.ts
git commit -m "test: add database operation tests (CRUD, relations, cascade delete, JSONB, arrays)"
```

---

## 验收标准

Task 4完成验收：
- [ ] tests/database/database.test.ts创建完成
- [ ] 所有CRUD测试通过（19个测试）
- [ ] FlowSession测试通过（6个）
- [ ] FlowData测试通过（4个）
- [ ] UploadedFile测试通过（2个）
- [ ] FlowHistory测试通过（2个）
- [ ] 关系查询测试通过（2个）
- [ ] 级联删除测试通过（3个）
- [ ] JSONB测试通过（1个）
- [ ] String Array测试通过（1个）
- [ ] Git提交成功

---

## Phase 2完成验收

Phase 2整体验收：
- [ ] 所有4个Tasks完成
- [ ] 数据库Schema完整定义
- [ ] 数据库迁移成功
- [ ] Prisma Client正确生成
- [ ] 查询工具函数完成
- [ ] 所有测试通过
- [ ] Git提交完成

---

## 下一步

Phase 2完成后，进入 **Phase 3: Markdown解析器开发**

---

## 更新日志

- **2026-04-20**: 创建Task 4详细文档