// tests/setup.ts
import { beforeAll, afterAll } from 'vitest';
import prisma from '@/lib/prisma';

beforeAll(async () => {
  // 测试前准备工作：确认数据库连接
  await prisma.$connect();
});

afterAll(async () => {
  // 清理所有测试数据
  await prisma.flowSession.deleteMany({});
  await prisma.flowHistory.deleteMany({});

  // 断开数据库连接
  await prisma.$disconnect();
});