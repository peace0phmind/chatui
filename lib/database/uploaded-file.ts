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