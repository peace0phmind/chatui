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
  await prisma.flowHistory.deleteMany({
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
    // 注意：flowHistory不在include中（FlowHistory独立持久化，无关联关系）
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

    // 确保时间戳差异（避免同一毫秒内的排序不稳定）
    await new Promise(resolve => setTimeout(resolve, 10));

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

    // 确保时间戳差异（避免同一毫秒内的排序不稳定）
    await new Promise(resolve => setTimeout(resolve, 10));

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

  test('FlowHistory persists after FlowSession delete (independent persistence)', async () => {
    await createFlowSession(testSessionId, testFlowId, testNodeId);
    await createFlowHistory(testSessionId, testFlowId, 'step1', {});

    await deleteFlowSession(testSessionId);

    // FlowHistory应该仍然存在（独立持久化，无外键约束）
    const history = await getFlowHistory(testSessionId);
    expect(history.length).toBe(1); // 未被级联删除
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