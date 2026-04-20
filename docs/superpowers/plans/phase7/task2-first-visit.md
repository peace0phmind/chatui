# Task 2: 实现首次访问处理流程

> 所属Phase: [Phase 7 - Session管理实现](./index.md)

---

## Task信息

**Task编号**: 2
**Task名称**: 实现首次访问处理流程
**依赖**: Task 1完成（getSessionId函数已实现）
**预计时间**: 20-30分钟

---

## Files

**将修改的文件**:
- `app/flows/[flowSlug]/page.tsx`（添加getServerSideProps）

**参考文档**:
- `docs/specs/session-management.md`（首次访问处理流程，行248-318）
- `docs/architecture/naming-conventions.md`（flowSlug vs flowId命名约定）

---

## 目标

在流程页面中实现首次访问处理，包括sessionId管理、未完成流程加载、流程配置加载。

---

## Steps

- [ ] **Step 1: 创建getServerSideProps函数**

编辑文件：`app/flows/[flowSlug]/page.tsx`

在文件底部添加getServerSideProps函数：

```typescript
// app/flows/[flowSlug]/page.tsx

import { getSessionId } from '@/lib/session';
import { GetServerSidePropsContext } from 'next';
import { loadFlowConfig } from '@/lib/flow-config';

// ... 现有组件代码

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { params } = context;

  // URL参数名为 flowSlug（与路由文件名 [flowSlug] 对应）
  const flowSlug = params?.flowSlug as string;

  // 在代码逻辑中统一使用 flowId 变量名（命名约定）
  const flowId = flowSlug; // 值相同，变量名统一

  // 1. 获取或创建sessionId
  const sessionId = getSessionId(context.req, context.res);

  // 2. 检查未完成的流程（使用 flowId）
  const flowSession = await prisma.flowSession.findFirst({
    where: {
      sessionId,
      status: 'in-progress',
      flowId: flowId  // Prisma字段名为 flowId
    },
    orderBy: { updatedAt: 'desc' },
    include: {
      flowData: true  // 包含关联的流程数据
    }
  });

  // 3. 加载流程配置（使用 flowId）
  const flowConfig = await loadFlowConfig(flowId);

  return {
    props: {
      sessionId,
      flowSession: flowSession || null,
      flowConfig
    }
  };
}
```

**关键点**：
1. 使用getSessionId获取或创建sessionId
2. 遵循命名约定：URL参数为`flowSlug`，代码变量为`flowId`
3. 查询未完成的流程（status: 'in-progress'）
4. 包含关联的flowData数据
5. 返回props给前端组件

---

- [ ] **Step 2: 添加Prisma客户端导入**

在文件顶部添加Prisma导入：

```typescript
// app/flows/[flowSlug]/page.tsx

import { PrismaClient } from '@prisma/client';
import { getSessionId } from '@/lib/session';
import { GetServerSidePropsContext } from 'next';
import { loadFlowConfig } from '@/lib/flow-config';

const prisma = new PrismaClient();

// ... 组件定义
```

说明：确保Prisma客户端已正确导入

---

- [ ] **Step 3: 添加flow-config工具导入**

检查是否存在loadFlowConfig函数（Phase 3应已实现）：

```bash
ls lib/flow-config.ts
```

如果不存在，创建临时占位函数：

```typescript
// lib/flow-config.ts（临时占位，Phase 3将完整实现）

export async function loadFlowConfig(flowId: string) {
  // TODO: Phase 3完整实现
  // 当前返回简单配置
  return {
    flowId,
    nodes: []
  };
}
```

说明：确保getServerSideProps可调用loadFlowConfig

---

- [ ] **Step 4: 更新组件Props类型**

更新组件Props类型定义：

```typescript
// app/flows/[flowSlug]/page.tsx

interface FlowPageProps {
  sessionId: string;
  flowSession: {
    id: string;
    sessionId: string;
    flowId: string;
    currentNode: string;
    completedNodes: string[];
    status: string;
    flowData: Array<{
      id: string;
      nodeId: string;
      data: any;
    }>;
  } | null;
  flowConfig: any;
}

export default function FlowPage({ sessionId, flowSession, flowConfig }: FlowPageProps) {
  // 组件逻辑
  // ...
}
```

说明：Props类型与getServerSideProps返回值对应

---

- [ ] **Step 5: 验证首次访问流程**

运行命令：
```bash
bun run build
```

Expected output:
```
Build successful
```

如果出现错误，检查：
- getSessionId导入路径正确
- Prisma客户端初始化正确
- Props类型定义正确

---

- [ ] **Step 6: 测试首次访问（可选）**

启动开发服务器：
```bash
bun run dev
```

访问流程页面：
```bash
curl http://localhost:3000/flows/pension-application
```

或使用浏览器访问，检查：
- Cookie中sessionId已设置
- 返回页面包含sessionId
- 无未完成流程时flowSession为null

---

- [ ] **Step 7: 提交首次访问处理实现**

运行命令：
```bash
git add app/flows/[flowSlug]/page.tsx lib/flow-config.ts
git commit -m "feat: implement first-visit session handling in getServerSideProps with flowId naming convention"
```

Expected output:
```
[main xxx] feat: implement first-visit session handling in getServerSideProps with flowId naming convention
```

说明：提交首次访问处理流程实现

---

## Task完成验证

Task完成后，验证：
- [ ] getServerSideProps函数已添加
- [ ] getSessionId函数正确调用
- [ ] Prisma查询逻辑正确（使用flowId变量）
- [ ] Props类型定义正确
- [ ] loadFlowConfig导入正确
- [ ] TypeScript编译通过
- [ ] Git提交成功

---

## 命名约定说明

**关键约定**：
- **URL参数**: `flowSlug`（与路由文件名`[flowSlug]`对应）
- **代码变量**: `flowId`（统一使用，避免混淆）
- **Prisma字段**: `flowId`（数据库字段名）

**示例**：
```typescript
// URL: /flows/pension-application
const flowSlug = params?.flowSlug as string;  // 'pension-application'
const flowId = flowSlug;                      // 变量名统一为 flowId

// Prisma查询
where: { flowId: flowId }  // Prisma字段名为 flowId
```

详见：`docs/architecture/naming-conventions.md`

---

## 首次访问流程图

```
用户首次访问 /flows/pension-application
  ↓
getServerSideProps执行
  ↓
检查 req.cookies.sessionId
  ↓
无sessionId → 生成新sessionId
  ↓
设置cookie（通过res.setHeader）
  ↓
查询未完成流程（Prisma）
  ↓
加载流程配置（loadFlowConfig）
  ↓
返回页面（包含sessionId、flowSession、flowConfig）
  ↓
用户浏览器保存cookie
  ↓
后续请求自动携带sessionId
```

---

## 下一步

完成后，进入 **[Task 3: 实现过期数据清理策略](./task3-cleanup-strategy.md)**

---

## 更新日志

- **2026-04-20**: 创建Task 2详细文档