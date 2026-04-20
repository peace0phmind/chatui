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