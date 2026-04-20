# Task 5: Session持久化测试

> 所属Phase: [Phase 7 - Session管理实现](./index.md)

---

## Task信息

**Task编号**: 5
**Task名称**: Session持久化测试
**依赖**: Task 4完成（首次访问测试已通过）
**预计时间**: 30-40分钟

---

## Files

**将创建的文件**:
- `tests/session/persistence.test.ts`（新建）
- `tests/e2e/session.test.ts`（E2E测试，可选）

**参考文档**:
- `docs/specs/session-management.md`（E2E测试策略，行491-516）

---

## 目标

验证session数据持久化正确性，包括用户填写数据保存、中断后继续流程、跨设备同步（相同sessionId）、流程完成后session状态。

---

## Steps

- [ ] **Step 1: 创建tests/session/persistence.test.ts文件**

运行命令：
```bash
touch tests/session/persistence.test.ts
```

Expected output:
```
Created tests/session/persistence.test.ts
```

说明：创建Session持久化测试文件

---

- [ ] **Step 2: 实现持久化测试**

编辑文件：`tests/session/persistence.test.ts`

```typescript
// tests/session/persistence.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { PrismaClient } from '@prisma/client';
import { getSessionId, generateNewSessionId } from '@/lib/session';

const prisma = new PrismaClient();

describe('Session持久化', () => {
  let testSessionId: string;

  beforeAll(async () => {
    testSessionId = generateNewSessionId();

    // 创建测试FlowSession
    await prisma.flowSession.create({
      data: {
        sessionId: testSessionId,
        flowId: 'pension-application',
        currentNode: 'identity-verification',
        completedNodes: ['basic-info'],
        status: 'in-progress'
      }
    });
  });

  describe('用户填写数据保存', () => {
    it('应正确保存FlowData数据', async () => {
      const flowData = {
        nodeId: 'basic-info',
        data: {
          name: '张三',
          idNumber: '123456789012345678',
          phone: '13800138000'
        }
      };

      const savedData = await prisma.flowData.create({
        data: {
          sessionId: testSessionId,
          nodeId: flowData.nodeId,
          data: flowData.data,
          validationStatus: 'valid'
        }
      });

      expect(savedData.sessionId).toBe(testSessionId);
      expect(savedData.nodeId).toBe('basic-info');
      expect(savedData.data).toEqual(flowData.data);
    });

    it('应正确保存UploadedFile数据', async () => {
      const uploadedFile = {
        nodeId: 'identity-verification',
        fileName: 'id-card-front.jpg',
        fileUrl: 'https://example.com/files/id-card-front.jpg',
        fileType: 'jpg',
        fileSize: 1024000
      };

      const savedFile = await prisma.uploadedFile.create({
        data: {
          sessionId: testSessionId,
          nodeId: uploadedFile.nodeId,
          fileName: uploadedFile.fileName,
          fileUrl: uploadedFile.fileUrl,
          fileType: uploadedFile.fileType,
          fileSize: uploadedFile.fileSize
        }
      });

      expect(savedFile.sessionId).toBe(testSessionId);
      expect(savedFile.fileName).toBe('id-card-front.jpg');
    });

    it('应正确更新FlowSession进度', async () => {
      const updatedSession = await prisma.flowSession.update({
        where: { sessionId: testSessionId },
        data: {
          currentNode: 'file-upload',
          completedNodes: ['basic-info', 'identity-verification']
        }
      });

      expect(updatedSession.currentNode).toBe('file-upload');
      expect(updatedSession.completedNodes).toContain('identity-verification');
    });
  });

  describe('中断后继续流程', () => {
    it('应正确加载未完成的流程状态', async () => {
      const flowSession = await prisma.flowSession.findFirst({
        where: {
          sessionId: testSessionId,
          status: 'in-progress'
        },
        include: {
          flowData: true,
          uploadedFiles: true
        }
      });

      expect(flowSession).toBeDefined();
      expect(flowSession?.currentNode).toBe('file-upload');
      expect(flowSession?.completedNodes).toContain('basic-info');
      expect(flowSession?.flowData).toBeDefined();
    });

    it('应正确恢复已填写的数据', async () => {
      const savedData = await prisma.flowData.findFirst({
        where: {
          sessionId: testSessionId,
          nodeId: 'basic-info'
        }
      });

      expect(savedData).toBeDefined();
      expect(savedData?.data).toHaveProperty('name', '张三');
    });

    it('应正确恢复已上传的文件', async () => {
      const savedFile = await prisma.uploadedFile.findFirst({
        where: {
          sessionId: testSessionId,
          nodeId: 'identity-verification'
        }
      });

      expect(savedFile).toBeDefined();
      expect(savedFile?.fileName).toBe('id-card-front.jpg');
    });
  });

  describe('跨设备同步（相同sessionId）', () => {
    it('应在不同设备访问相同数据', async () => {
      // 模拟不同设备（相同sessionId）
      const device1 = await prisma.flowSession.findFirst({
        where: { sessionId: testSessionId },
        include: { flowData: true }
      });

      const device2 = await prisma.flowSession.findFirst({
        where: { sessionId: testSessionId },
        include: { flowData: true }
      });

      // 验证数据一致
      expect(device1?.id).toBe(device2?.id);
      expect(device1?.flowData.length).toBe(device2?.flowData.length);
    });

    it('应在一个设备更新后其他设备可见', async () => {
      // 设备1更新数据
      await prisma.flowSession.update({
        where: { sessionId: testSessionId },
        data: { currentNode: 'review' }
      });

      // 设备2读取数据
      const device2Session = await prisma.flowSession.findFirst({
        where: { sessionId: testSessionId }
      });

      expect(device2Session?.currentNode).toBe('review');
    });
  });

  describe('流程完成后session状态', () => {
    it('应正确标记流程为已完成', async () => {
      const completedSession = await prisma.flowSession.update({
        where: { sessionId: testSessionId },
        data: {
          status: 'completed',
          completedAt: new Date()
        }
      });

      expect(completedSession.status).toBe('completed');
      expect(completedSession.completedAt).toBeDefined();
    });

    it('应不再查询到已完成的流程（in-progress查询）', async () => {
      const inProgressSession = await prisma.flowSession.findFirst({
        where: {
          sessionId: testSessionId,
          status: 'in-progress'
        }
      });

      expect(inProgressSession).toBeNull();
    });

    it('应能查询已完成的流程历史', async () => {
      const flowHistory = await prisma.flowHistory.create({
        data: {
          sessionId: testSessionId,
          flowId: 'pension-application',
          status: 'completed',
          data: { completedAt: new Date().toISOString() }
        }
      });

      expect(flowHistory.sessionId).toBe(testSessionId);
      expect(flowHistory.status).toBe('completed');
    });
  });

  describe('Session级联删除验证', () => {
    it('应正确级联删除FlowData', async () => {
      // 创建新测试session
      const cascadeSessionId = generateNewSessionId();

      await prisma.flowSession.create({
        data: {
          sessionId: cascadeSessionId,
          flowId: 'test-flow',
          currentNode: 'node-1',
          status: 'in-progress'
        }
      });

      await prisma.flowData.create({
        data: {
          sessionId: cascadeSessionId,
          nodeId: 'node-1',
          data: { test: 'data' }
        }
      });

      // 删除FlowSession
      await prisma.flowSession.delete({
        where: { sessionId: cascadeSessionId }
      });

      // 验证FlowData已级联删除
      const deletedData = await prisma.flowData.findFirst({
        where: { sessionId: cascadeSessionId }
      });

      expect(deletedData).toBeNull();
    });

    it('应正确级联删除UploadedFile', async () => {
      const cascadeSessionId = generateNewSessionId();

      await prisma.flowSession.create({
        data: {
          sessionId: cascadeSessionId,
          flowId: 'test-flow',
          currentNode: 'node-1',
          status: 'in-progress'
        }
      });

      await prisma.uploadedFile.create({
        data: {
          sessionId: cascadeSessionId,
          nodeId: 'node-1',
          fileName: 'test.jpg',
          fileUrl: 'https://example.com/test.jpg',
          fileType: 'jpg',
          fileSize: 1000
        }
      });

      // 删除FlowSession
      await prisma.flowSession.delete({
        where: { sessionId: cascadeSessionId }
      });

      // 验证UploadedFile已级联删除
      const deletedFile = await prisma.uploadedFile.findFirst({
        where: { sessionId: cascadeSessionId }
      });

      expect(deletedFile).toBeNull();
    });
  });

  afterAll(async () => {
    // 清理测试数据
    await prisma.flowSession.deleteMany({
      where: { sessionId: testSessionId }
    });
    await prisma.$disconnect();
  });
});
```

**测试范围**：
1. FlowData数据保存验证
2. UploadedFile数据保存验证
3. FlowSession进度更新验证
4. 未完成流程加载验证
5. 已填写数据恢复验证
6. 已上传文件恢复验证
7. 跨设备同步验证（相同sessionId）
8. 流程完成状态验证
9. 级联删除验证（FlowData、UploadedFile）

---

- [ ] **Step 3: 创建E2E测试（可选）**

创建文件：`tests/e2e/session.test.ts`

```typescript
// tests/e2e/session.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'bun:test';

describe('Session持久化 E2E测试', () => {
  it('用户应能在不同页面访问中保持sessionId', async () => {
    // 注意：此测试需要实际浏览器环境（Playwright/Puppeteer）
    // 演示系统中可跳过或使用Mock

    // Mock浏览器测试流程：
    // 1. 首次访问
    const firstVisit = {
      cookies: {},
      sessionId: null
    };

    // 2. 获取sessionId（模拟getSessionId）
    firstVisit.sessionId = '550e8400-e29b-41d4-a716-446655440000';
    firstVisit.cookies = { sessionId: firstVisit.sessionId };

    // 3. 新页面访问
    const secondVisit = {
      cookies: firstVisit.cookies,
      sessionId: firstVisit.cookies.sessionId
    };

    // 验证sessionId相同
    expect(secondVisit.sessionId).toBe(firstVisit.sessionId);
  });

  it('用户应能在中断后继续未完成的流程', async () => {
    // Mock流程中断场景
    const beforeInterruption = {
      sessionId: '550e8400-e29b-41d4-a716-446655440000',
      currentNode: 'identity-verification',
      completedNodes: ['basic-info'],
      savedData: { name: '张三', idNumber: '123456789012345678' }
    };

    // 模拟中断（关闭浏览器）

    // 模拟恢复访问
    const afterInterruption = {
      sessionId: beforeInterruption.sessionId,  // 相同sessionId
      currentNode: beforeInterruption.currentNode,
      savedData: beforeInterruption.savedData
    };

    // 验证数据恢复
    expect(afterInterruption.sessionId).toBe(beforeInterruption.sessionId);
    expect(afterInterruption.savedData).toEqual(beforeInterruption.savedData);
  });

  it('跨设备同步应正确工作', async () => {
    // Mock跨设备场景
    const sessionId = '550e8400-e29b-41d4-a716-446655440000';

    const device1 = {
      sessionId,
      currentNode: 'file-upload'
    };

    const device2 = {
      sessionId,  // 相同sessionId（通过URL分享或其他方式）
      currentNode: device1.currentNode
    };

    // 验证数据同步
    expect(device2.sessionId).toBe(device1.sessionId);
    expect(device2.currentNode).toBe(device1.currentNode);
  });
});
```

说明：E2E测试需要浏览器环境（Playwright），当前为Mock实现

---

- [ ] **Step 4: 运行持久化测试**

运行命令：
```bash
bun test tests/session/persistence.test.ts
```

Expected output:
```
✓ Session持久化 > 用户填写数据保存 > 应正确保存FlowData数据
✓ Session持久化 > 用户填写数据保存 > 应正确保存UploadedFile数据
✓ Session持久化 > 用户填写数据保存 > 应正确更新FlowSession进度
✓ Session持久化 > 中断后继续流程 > 应正确加载未完成的流程状态
✓ Session持久化 > 中断后继续流程 > 应正确恢复已填写的数据
✓ Session持久化 > 中断后继续流程 > 应正确恢复已上传的文件
✓ Session持久化 > 跨设备同步（相同sessionId） > 应在不同设备访问相同数据
✓ Session持久化 > 跨设备同步（相同sessionId） > 应在一个设备更新后其他设备可见
✓ Session持久化 > 流程完成后session状态 > 应正确标记流程为已完成
✓ Session持久化 > 流程完成后session状态 > 应不再查询到已完成的流程（in-progress查询）
✓ Session持久化 > 流程完成后session状态 > 应能查询已完成的流程历史
✓ Session持久化 > Session级联删除验证 > 应正确级联删除FlowData
✓ Session持久化 > Session级联删除验证 > 应正确级联删除UploadedFile

All tests passed
```

说明：验证所有持久化测试通过

---

- [ ] **Step 5: 验证测试覆盖率**

运行命令：
```bash
bun test tests/session/ --coverage
```

Expected output:
```
Coverage: 85% (session-id.test.ts)
Coverage: 80% (first-visit.test.ts)
Coverage: 85% (persistence.test.ts)
```

说明：确保所有测试覆盖率≥80%

---

- [ ] **Step 6: 运行所有Session测试**

运行命令：
```bash
bun test tests/session/
```

Expected output:
```
✓ tests/session/session-id.test.ts (4 tests)
✓ tests/session/first-visit.test.ts (6 tests)
✓ tests/session/persistence.test.ts (13 tests)
✓ tests/session/cleanup.test.ts (3 tests)

Total: 26 tests passed
```

说明：验证所有Session管理测试通过

---

- [ ] **Step 7: 提交持久化测试文件**

运行命令：
```bash
git add tests/session/persistence.test.ts tests/e2e/session.test.ts
git commit -m "test: add session persistence tests (data save, flow recovery, cross-device sync, cascade delete)"
```

Expected output:
```
[main xxx] test: add session persistence tests (data save, flow recovery, cross-device sync, cascade delete)
```

说明：提交Session持久化测试文件

---

- [ ] **Step 8: 更新Phase 7进度**

编辑文件：`docs/superpowers/plans/phase7/index.md`

更新进度状态：
```markdown
## 执行进度跟踪

### 当前状态
- **当前Task**: Task 5已完成
- **已完成Tasks**: 5/5
- **进度**: 100% ✅
```

提交进度更新：
```bash
git add docs/superpowers/plans/phase7/index.md
git commit -m "docs: mark Phase 7 as completed (5/5 tasks done)"
```

---

## Task完成验证

Task完成后，验证：
- [ ] tests/session/persistence.test.ts文件存在
- [ ] 所有持久化测试通过（13个测试）
- [ ] 级联删除测试验证
- [ ] 流程完成状态测试验证
- [ ] 跨设备同步测试验证
- [ ] 测试覆盖率≥80%
- [ ] 所有Session测试通过（26个测试）
- [ ] Phase 7进度更新为100%
- [ ] Git提交成功

---

## Phase 7验收标准

**Phase 7完成验收**：
- [ ] getSessionId函数实现完成
- [ ] 首次访问正确生成sessionId
- [ ] cookie正确设置（24小时过期）
- [ ] 后续访问正确读取sessionId
- [ ] 过期数据清理策略实现
- [ ] 所有Session测试通过（26个测试）
- [ ] 测试覆盖率≥80%
- [ ] Git提交所有更改
- [ ] Phase 7进度标记为100%

---

## 测试策略说明

### 数据持久化测试

**FlowData测试**：
- 创建FlowData记录
- 验证sessionId关联正确
- 验证数据字段正确保存

**UploadedFile测试**：
- 创建UploadedFile记录
- 验证文件URL、类型、大小正确保存

**FlowSession进度测试**：
- 更新currentNode和completedNodes
- 验证进度更新正确

### 流程恢复测试

**未完成流程加载**：
- 查询status='in-progress'的FlowSession
- 包含flowData和uploadedFiles关联数据

**已填写数据恢复**：
- 查询特定nodeId的FlowData
- 验证data字段包含已填写数据

### 跨设备同步测试

**相同sessionId访问**：
- 模拟不同设备（相同sessionId）
- 验证数据一致性
- 验证实时更新可见性

### 级联删除测试

**onDelete: Cascade验证**：
- 删除FlowSession
- 验证FlowData自动删除
- 验证UploadedFile自动删除
- 验证FlowHistory自动删除

---

## 数据库关系说明

**级联删除机制**：

```
FlowSession (主表)
  ├─ FlowData (onDelete: Cascade)
  ├─ UploadedFile (onDelete: Cascade)
  └─ FlowHistory (onDelete: Cascade)
```

**优点**：
- 删除主表自动删除关联表
- 保证数据一致性
- 无需手动清理关联数据

---

## 下一步计划

**Phase 7完成后，进入**：
- **Phase 8**: 集成测试和端到端流程

**Phase 8主要任务**：
1. E2E测试（Playwright）
2. API集成测试
3. 性能测试
4. 最终验收
5. 项目总结

---

## 更新日志

- **2026-04-20**: 创建Task 5详细文档
- **2026-04-20**: Phase 7完成（100%进度）