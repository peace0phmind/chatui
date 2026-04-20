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
      // flowHistory: true, // 移除：FlowHistory独立持久化，无关联关系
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