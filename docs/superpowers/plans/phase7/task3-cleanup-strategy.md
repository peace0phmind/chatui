# Task 3: 实现过期数据清理策略

> 所属Phase: [Phase 7 - Session管理实现](./index.md)

---

## Task信息

**Task编号**: 3
**Task名称**: 实现过期数据清理策略
**依赖**: Task 2完成（首次访问处理流程已实现）
**预计时间**: 15-20分钟

---

## Files

**将创建的文件**:
- `lib/cleanup-expired-data.ts`（新建）

**可选创建的文件**:
- `app/api/admin/cleanup/route.ts`（清理API，可选）

**参考文档**:
- `docs/specs/session-management.md`（过期处理策略，行322-376）

---

## 目标

实现过期流程数据的清理策略，定期删除24小时前的session数据，保持数据库清洁。

---

## Steps

- [ ] **Step 1: 创建lib/cleanup-expired-data.ts文件**

运行命令：
```bash
touch lib/cleanup-expired-data.ts
```

Expected output:
```
Created lib/cleanup-expired-data.ts
```

说明：创建过期数据清理工具文件

---

- [ ] **Step 2: 实现cleanupExpiredFlowData函数**

编辑文件：`lib/cleanup-expired-data.ts`

```typescript
// lib/cleanup-expired-data.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * 清理过期的流程数据
 * 每天执行一次
 *
 * 过期阈值：24小时前的数据（演示系统）
 *
 * 删除范围：
 * - FlowSession（主表）
 * - FlowData（级联删除）
 * - UploadedFile（级联删除）
 * - FlowHistory（级联删除）
 */
export async function cleanupExpiredFlowData() {
  const expiredThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24小时前

  console.log(`[Cleanup] Starting cleanup for data older than ${expiredThreshold.toISOString()}`);

  try {
    // 删除过期的FlowSession（级联删除关联数据）
    const result = await prisma.flowSession.deleteMany({
      where: {
        updatedAt: {
          lt: expiredThreshold
        }
      }
    });

    console.log(`[Cleanup] Deleted ${result.count} expired FlowSession records`);

    // 注意：FlowData、UploadedFile、FlowHistory会自动级联删除
    // 因为Prisma Schema中定义了 onDelete: Cascade

    return {
      success: true,
      deletedCount: result.count,
      expiredThreshold
    };
  } catch (error) {
    console.error('[Cleanup] Error during cleanup:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * 清理所有已完成的流程数据（可选）
 * 用于清理已完成但未过期的数据
 */
export async function cleanupCompletedFlowData() {
  console.log('[Cleanup] Starting cleanup for completed flows');

  try {
    const result = await prisma.flowSession.deleteMany({
      where: {
        status: 'completed'
      }
    });

    console.log(`[Cleanup] Deleted ${result.count} completed FlowSession records`);

    return {
      success: true,
      deletedCount: result.count
    };
  } catch (error) {
    console.error('[Cleanup] Error during cleanup:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * 获取过期数据统计（不删除，仅统计）
 */
export async function getExpiredDataStats() {
  const expiredThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000);

  try {
    const count = await prisma.flowSession.count({
      where: {
        updatedAt: {
          lt: expiredThreshold
        }
      }
    });

    return {
      expiredCount: count,
      expiredThreshold
    };
  } catch (error) {
    console.error('[Stats] Error getting stats:', error);
    return {
      expiredCount: 0,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  } finally {
    await prisma.$disconnect();
  }
}
```

**核心逻辑**：
1. 定义过期阈值（24小时前）
2. 使用Prisma deleteMany批量删除
3. 级联删除自动生效（FlowData、UploadedFile、FlowHistory）
4. 返回删除统计结果
5. 错误处理和日志记录

---

- [ ] **Step 3: 创建清理API Route（可选）**

创建文件：`app/api/admin/cleanup/route.ts`

```typescript
// app/api/admin/cleanup/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { cleanupExpiredFlowData, cleanupCompletedFlowData, getExpiredDataStats } from '@/lib/cleanup-expired-data';

/**
 * 清理过期数据API（管理员使用）
 *
 * POST /api/admin/cleanup
 * Body: { action: 'expired' | 'completed' | 'stats' }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    let result;

    switch (action) {
      case 'expired':
        result = await cleanupExpiredFlowData();
        break;

      case 'completed':
        result = await cleanupCompletedFlowData();
        break;

      case 'stats':
        result = await getExpiredDataStats();
        break;

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action. Use: expired, completed, or stats'
        }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      result
    });
  } catch (error) {
    console.error('[API Cleanup] Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
```

说明：提供HTTP接口触发清理（可选）

---

- [ ] **Step 4: 配置定时任务（可选）**

**方式1：使用cron job（生产环境）**

```bash
# 编辑crontab
crontab -e

# 添加每天凌晨3点执行清理
0 3 * * * cd /Users/mind/zdjx/GuoMinPension/chatui && bun run lib/cleanup-expired-data.ts
```

**方式2：使用Node.js定时任务（可选）**

```typescript
// lib/cleanup-scheduler.ts（可选）
import { cleanupExpiredFlowData } from './cleanup-expired-data';

// 每天3:00执行清理
const CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24小时

export function startCleanupScheduler() {
  setInterval(async () => {
    console.log('[Scheduler] Running scheduled cleanup...');
    await cleanupExpiredFlowData();
  }, CLEANUP_INTERVAL);
}
```

说明：定时任务仅在长期运行的服务中使用，演示系统可手动触发

---

- [ ] **Step 5: 测试清理函数（可选）**

创建测试脚本：`tests/cleanup-test.ts`

```typescript
// tests/cleanup-test.ts
import { cleanupExpiredFlowData, getExpiredDataStats } from '@/lib/cleanup-expired-data';

async function testCleanup() {
  // 1. 获取过期数据统计
  const stats = await getExpiredDataStats();
  console.log('Expired data stats:', stats);

  // 2. 执行清理
  const result = await cleanupExpiredFlowData();
  console.log('Cleanup result:', result);

  // 3. 再次获取统计（验证清理效果）
  const statsAfter = await getExpiredDataStats();
  console.log('Stats after cleanup:', statsAfter);
}

testCleanup().catch(console.error);
```

运行测试：
```bash
bun run tests/cleanup-test.ts
```

说明：测试清理函数逻辑正确性

---

- [ ] **Step 6: 验证级联删除配置**

检查Prisma Schema级联删除定义：

```bash
grep -n "onDelete: Cascade" prisma/schema.prisma
```

Expected output:
```
85:  session         FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)
115:  session     FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)
145:  session   FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)
```

说明：确保所有关联表定义了 onDelete: Cascade

---

- [ ] **Step 7: 提交清理策略实现**

运行命令：
```bash
git add lib/cleanup-expired-data.ts app/api/admin/cleanup/route.ts tests/cleanup-test.ts
git commit -m "feat: implement expired data cleanup strategy with Prisma cascade delete"
```

Expected output:
```
[main xxx] feat: implement expired data cleanup strategy with Prisma cascade delete
```

说明：提交过期数据清理策略实现

---

## Task完成验证

Task完成后，验证：
- [ ] lib/cleanup-expired-data.ts文件存在
- [ ] cleanupExpiredFlowData函数实现完整
- [ ] cleanupCompletedFlowData函数实现完整（可选）
- [ ] getExpiredDataStats函数实现完整（可选）
- [ ] 清理API Route创建（可选）
- [ ] Prisma级联删除配置验证
- [ ] Git提交成功

---

## 清理策略说明

### 过期阈值

**演示系统**：24小时（Max-Age=86400）
**生产环境**：可能延长至7天或30天，或根据用户需求调整

### 级联删除机制

```
FlowSession删除 → 自动删除：
  ↓
  ├─ FlowData（所有关联数据）
  ├─ UploadedFile（所有关联文件）
  └─ FlowHistory（所有历史记录）
```

**优点**：
- 无需手动删除关联表数据
- 保证数据一致性
- 减少数据库操作次数

### 执行方式对比

| 方式 | 适用场景 | 说明 |
|------|---------|------|
| Cron job | 生产环境 | 定时自动执行 |
| API Route触发 | 演示系统 | 手动触发清理 |
| Node.js定时器 | 长期运行服务 | 内置定时执行 |

---

## 安全考虑

**删除前验证**：
- 确认过期阈值合理
- 统计待删除数据数量
- 验证级联删除配置正确

**防止误删**：
- 不删除status='in-progress'的数据
- 使用updatedAt字段（而非createdAt）
- 记录删除日志

---

## 下一步

完成后，进入 **[Task 4: 首次访问测试](./task4-first-visit-test.md)**

---

## 更新日志

- **2026-04-20**: 创建Task 3详细文档