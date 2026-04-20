# 命名约定

> 定义项目中各层级、各场景的命名风格和转换规则

---

## 命名风格总览

| 层级/场景 | 命名风格 | 示例 | 说明 |
|----------|---------|------|------|
| Markdown文件名 | kebab-case | `pension-application.md` | 小写+连字符，对应流程ID |
| 流程ID | kebab-case | `pension-application` | 与文件名一致 |
| URL路径参数 | camelCase | `[flowSlug]` | Next.js动态路由参数 |
| TypeScript变量 | camelCase | `flowId`, `sessionId` | 标准JavaScript约定 |
| TypeScript类型 | PascalCase | `FlowSession`, `FlowData` | 类/接口/类型别名 |
| Zod schema名 | PascalCase | `IdentityVerificationSchema` | 与类型名对应 |
| React组件名 | PascalCase | `IdentityForm`, `ChatInterface` | React标准约定 |
| Prisma model名 | PascalCase | `FlowSession`, `FlowData` | 与TypeScript类型对应 |
| Prisma字段名 | camelCase | `flowId`, `sessionId` | TypeScript友好 |
| 数据库表名 | snake_case | `flow_sessions`, `flow_data` | PostgreSQL标准约定 |
| 数据库字段名 | snake_case | `flow_id`, `session_id` | PostgreSQL标准约定 |
| API路由 | kebab-case | `/api/flow/save` | URL友好 |

---

## 统一术语定义

### flowId vs flowSlug

**flowId**：
- 含义：流程的唯一标识符
- 值示例：`pension-application`, `health-insurance`
- 来源：Markdown文件名（去掉`.md`后缀）
- 使用位置：
  - 数据库字段（`flow_id`）
  - Prisma字段（`flowId`）
  - TypeScript变量（`flowId`）
  - API请求参数（`flowId`）

**flowSlug**：
- 含义：URL路径中的流程参数名
- 使用位置：
  - Next.js动态路由文件名：`pages/flows/[flowSlug].tsx`
  - URL路径：`/flows/pension-application`
  - 路由参数变量：`const flowSlug = params.flowSlug`

**转换关系**：
```
URL路径参数 flowSlug = 流程ID flowId

示例：
URL: /flows/pension-application
路由参数: flowSlug = "pension-application"
数据库字段: flowId = "pension-application"
```

**关键规则**：
- `flowSlug`仅用于Next.js路由层面（文件名和URL参数）
- `flowSlug`的值等于`flowId`（都是`pension-application`）
- 在TypeScript代码中，统一使用`flowId`命名（除非是路由参数）

---

## 命名转换规则

### 1. Markdown文件名 → 流程ID

**转换方式**：去掉`.md`后缀

```
flows/pension-application.md → flowId: "pension-application"
flows/health-insurance.md → flowId: "health-insurance"
```

---

### 2. 流程ID → URL路径

**转换方式**：直接使用（无需转换）

```
flowId: "pension-application" → URL: /flows/pension-application
```

---

### 3. URL路径参数 → TypeScript变量

**转换方式**：参数值直接赋值给变量，命名改为`flowId`

```typescript
// Next.js路由处理
export async function getServerSideProps(context) {
  const { params } = context;
  
  // URL参数名是 flowSlug
  const flowSlug = params.flowSlug as string; // "pension-application"
  
  // 在代码中统一使用 flowId 变量名
  const flowId = flowSlug; // 值相同，变量名统一
  
  // 数据库查询使用 flowId
  const flowSession = await prisma.flowSession.findFirst({
    where: { flowId: flowId }
  });
}
```

**命名建议**：
- 路由参数解构时：使用`flowSlug`（与文件名`[flowSlug]`对应）
- 后续代码逻辑：立即赋值给`flowId`变量，保持命名统一

---

### 4. TypeScript变量 → Prisma字段

**转换方式**：直接使用（无需转换，都是camelCase）

```typescript
const flowId = "pension-application";

await prisma.flowSession.create({
  data: {
    flowId: flowId, // TypeScript变量 → Prisma字段，命名一致
    sessionId: sessionId
  }
});
```

---

### 5. Prisma字段 → 数据库字段

**转换方式**：Prisma自动映射（使用`@map()`）

```prisma
model FlowSession {
  flowId String @map("flow_id")  // Prisma字段 flowId → 数据库字段 flow_id
}
```

**说明**：
- Prisma字段名：TypeScript友好（camelCase）
- 数据库字段名：PostgreSQL标准（snake_case）
- Prisma的`@map()`自动处理转换

---

### 6. TypeScript类型 → Prisma model

**转换方式**：名称一致（都是PascalCase）

```typescript
// TypeScript类型定义
interface FlowSession {
  flowId: string;
  sessionId: string;
}

// Prisma model定义（名称相同）
model FlowSession {
  flowId   String
  sessionId String
}
```

**说明**：
- Prisma会生成对应的TypeScript类型
- 手动定义的TypeScript类型名应与Prisma model名一致

---

## 全链路命名示例

### 示例1：养老金申请流程

**从Markdown到数据库的完整路径**：

```
1. Markdown文件
   文件名: flows/pension-application.md (kebab-case)
   
2. 流程ID提取
   flowId: "pension-application" (kebab-case)
   
3. URL路径
   /flows/pension-application
   
4. Next.js路由
   文件名: pages/flows/[flowSlug].tsx
   URL参数: flowSlug = "pension-application"
   
5. TypeScript变量
   const flowId = params.flowSlug; // 值相同，命名统一
   
6. Prisma字段
   flowId: "pension-application" (camelCase)
   
7. 数据库字段
   flow_id: "pension-application" (snake_case)
```

**关键转换点**：
- Markdown → flowId：去掉`.md`后缀
- URL参数 → TypeScript：`flowSlug`赋值给`flowId`变量
- Prisma → Database：`@map("flow_id")`自动映射

---

### 示例2：节点ID命名

**从Markdown节点定义到数据库的完整路径**：

```
1. Markdown节点定义
   ### 身份验证
   nodeId: identity-verification
   
2. TypeScript变量
   const nodeId = "identity-verification"; (kebab-case)
   
3. Prisma字段
   nodeId String @map("node_id") (camelCase)
   
4. 数据库字段
   node_id: "identity-verification" (snake_case)
```

**说明**：
- 节点ID在Markdown中定义为kebab-case
- TypeScript、Prisma、数据库中命名转换与flowId相同

---

## Prisma命名映射详解

### @map()的作用

**用途**：将Prisma字段名映射到数据库字段名

```prisma
model FlowSession {
  id            String   @id @default(uuid())
  sessionId     String   @unique @map("session_id")
  flowId        String   @map("flow_id")
  currentNode   String   @map("current_node")
  completedNodes String[] @default([]) @map("completed_nodes")
  
  @@map("flow_sessions")  // 表名映射
}
```

**映射关系**：

| Prisma字段名 | 数据库字段名 | TypeScript访问 |
|------------|------------|---------------|
| sessionId | session_id | `session.sessionId` |
| flowId | flow_id | `session.flowId` |
| currentNode | current_node | `session.currentNode` |
| completedNodes | completed_nodes | `session.completedNodes` |

**@@map()的作用**：
- 表名映射：`FlowSession` model → `flow_sessions`表

---

### TypeScript访问方式

**使用Prisma字段名（camelCase）**：

```typescript
// 创建记录
await prisma.flowSession.create({
  data: {
    sessionId: 'temp-123',
    flowId: 'pension-application',
    currentNode: 'identity-verification',
    completedNodes: []
  }
});

// 查询记录
const session = await prisma.flowSession.findFirst({
  where: {
    sessionId: 'temp-123',
    flowId: 'pension-application'
  }
});

// TypeScript访问（使用Prisma字段名）
console.log(session.sessionId);     // Prisma字段名
console.log(session.flowId);        // Prisma字段名
console.log(session.currentNode);   // Prisma字段名
```

**关键规则**：
- TypeScript代码中**始终使用Prisma字段名（camelCase）**
- Prisma自动转换为数据库字段名（snake_case）
- 无需手动处理命名转换

---

## 特殊场景命名约定

### 1. 组件命名

**React组件**：PascalCase

```typescript
// 业务组件
IdentityForm.tsx
BasicInfoForm.tsx
FileUploader.tsx

// UI组件（Shadcn UI）
Button.tsx
Card.tsx
Input.tsx
```

---

### 2. Zod Schema命名

**Schema名**：PascalCase + "Schema"后缀

```typescript
// 类型对应的Schema
IdentityVerificationSchema
BasicInfoSchema
FileUploadSchema
```

**使用示例**：

```typescript
import { IdentityVerificationSchema } from '@/lib/schemas';

const validatedData = IdentityVerificationSchema.parse(data);
```

---

### 3. API路由命名

**路由路径**：kebab-case

```
/api/flow/save
/api/flow/load
/api/flow/complete
/api/chat
```

**路由文件**：与路径对应

```
app/api/flow/save/route.ts
app/api/flow/load/route.ts
app/api/chat/route.ts
```

---

### 4. 文件和目录命名

**Markdown文件**：kebab-case
```
flows/pension-application.md
flows/health-insurance.md
```

**TypeScript文件**：camelCase
```
lib/session.ts
lib/database.ts
components/chatInterface.tsx
```

**目录名**：camelCase或kebab-case
```
docs/              // kebab-case
generated/         // kebab-case
lib/               // 简写
components/        // 简写
```

---

## 常见问题和注意事项

### 问题1：何时使用flowSlug vs flowId？

**答案**：
- **flowSlug**：仅用于Next.js路由层面（文件名`[flowSlug]`、URL参数名）
- **flowId**：所有其他场景（TypeScript变量、数据库字段、API参数）

**代码建议**：

```typescript
// ✅ 正确做法
export async function getServerSideProps(context) {
  const flowSlug = context.params?.flowSlug;  // 路由参数名
  const flowId = flowSlug;                    // 立即转换为统一命名
  
  // 后续代码全部使用 flowId
  const session = await prisma.flowSession.findFirst({
    where: { flowId }
  });
}

// ❌ 不推荐做法（整个代码中混用 flowSlug）
const session = await prisma.flowSession.findFirst({
  where: { flowId: flowSlug }  // 变量名不一致，易混淆
});
```

---

### 问题2：手动SQL查询时如何处理命名？

**答案**：使用数据库字段名（snake_case）

```typescript
// ❌ 错误：使用Prisma字段名（在原生SQL中无效）
const result = await prisma.$queryRaw`
  SELECT flowId, sessionId FROM flow_sessions
`;

// ✅ 正确：使用数据库字段名
const result = await prisma.$queryRaw`
  SELECT flow_id, session_id FROM flow_sessions
`;

// TypeScript中映射为camelCase
const sessions = result.map(row => ({
  flowId: row.flow_id,
  sessionId: row.session_id
}));
```

**建议**：
- 尽量使用Prisma的查询方法（自动处理命名）
- 避免手动SQL查询（除非有特殊需求）

---

### 问题3：前端组件props命名？

**答案**：使用camelCase

```typescript
// ✅ 正确
<ChatInterface flowId="pension-application" />

// ✅ 组件定义
interface ChatInterfaceProps {
  flowId: string;  // camelCase
}

export function ChatInterface({ flowId }: ChatInterfaceProps) {
  // 使用 flowId
}
```

---

### 问题4：JSON响应字段命名？

**答案**：使用camelCase（TypeScript友好）

```typescript
// ✅ API响应
{
  "flowId": "pension-application",
  "sessionId": "temp-123",
  "currentNode": "identity-verification"
}

// ❌ 不推荐（除非与外部API对接）
{
  "flow_id": "pension-application",
  "session_id": "temp-123"
}
```

**理由**：
- API响应主要用于前端TypeScript代码
- camelCase更符合JavaScript/TypeScript习惯
- 避免前端代码中频繁转换命名

---

## 命名约定检查清单

在编写代码时，请检查：

- [ ] Markdown文件名使用kebab-case（`pension-application.md`）
- [ ] 流程ID从文件名提取，保持kebab-case（`pension-application`）
- [ ] Next.js路由参数使用`[flowSlug]`，但代码中统一使用`flowId`变量
- [ ] TypeScript变量使用camelCase（`flowId`, `sessionId`）
- [ ] Prisma字段使用camelCase（`flowId`, `sessionId`）
- [ ] Prisma model名使用PascalCase（`FlowSession`）
- [ ] 数据库字段自动映射为snake_case（通过`@map()`）
- [ ] React组件名使用PascalCase（`IdentityForm`）
- [ ] Zod schema名使用PascalCase + "Schema"后缀
- [ ] API路由使用kebab-case（`/api/flow/save`）

---

## 相关文档

- [数据模型设计](../specs/data-model.md) - Prisma Schema详细定义
- [技术栈职责分配](./tech-stack.md) - 技术栈总览
- [Session管理设计](../specs/session-management.md) - sessionId命名使用

---

## 更新日志

- **2026-04-20**：创建本文档，统一命名约定和转换规则