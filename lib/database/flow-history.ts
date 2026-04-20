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