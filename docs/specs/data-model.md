# 数据模型设计

> 定义用户数据、流程状态和数据库结构

---

## 核心数据模型

### 1. 流程数据（FlowData）

**用途**：记录用户的完整流程数据

**数据结构**：

```typescript
interface FlowData {
  sessionId: string;           // 会话ID（临时ID，无需认证）
                               // 详细管理策略见 session-management.md
  flowId: string;              // 流程ID（如：pension-application）
  currentNode: string;         // 当前节点ID
  completedNodes: string[];    // 已完成节点列表
  data: Record<string, any>;   // 用户填写的数据（按节点分组）
  status: FlowStatus;          // 流程状态
  createdAt: Date;             // 创建时间
  updatedAt: Date;             // 最后更新时间
}

enum FlowStatus {
  'in-progress' = 'in-progress',  // 进行中
  'completed' = 'completed',      // 已完成
  'abandoned' = 'abandoned'       // 已放弃
}
```

**示例数据**：

```json
{
  "sessionId": "temp-user-12345",
  "flowId": "pension-application",
  "currentNode": "basic-info",
  "completedNodes": ["identity-verification"],
  "data": {
    "identity-verification": {
      "name": "张三",
      "idNumber": "320102199001011234",
      "phone": "13800138000"
    }
  },
  "status": "in-progress",
  "createdAt": "2026-04-18T10:00:00Z",
  "updatedAt": "2026-04-18T10:30:00Z"
}
```

---

### 2. 节点数据（NodeData）

**用途**：单个节点的配置和数据

**数据结构**：

```typescript
interface NodeData {
  nodeId: string;              // 节点ID
  nodeName: string;            // 节点名称（如：身份验证）
  component: string;           // 组件名称（如：IdentityForm）
  fields: FieldConfig[];       // 字段配置
  rules: RuleConfig;           // 规则配置
  nextNode?: string;           // 下一步节点（固定）
  conditions?: ConditionBranch[]; // 条件分支
}

interface FieldConfig {
  name: string;                // 字段名
  type: FieldType;             // 字段类型
  required: boolean;           // 是否必填
  validation: string;          // 验证规则描述
  description: string;         // 字段说明
}

enum FieldType {
  'string' = 'string',
  'number' = 'number',
  'boolean' = 'boolean',
  'date' = 'date',
  'array' = 'array',
  'file' = 'file'
}
```

---

### 3. 规则配置（RuleConfig）

**用途**：节点的规则定义

**数据结构**：

```typescript
interface RuleConfig {
  validations: ValidationRule[];     // 验证规则
  calculations?: CalculationRule[];  // 计算规则
  conditions?: ConditionBranch[];    // 条件分支规则
  saveRules?: string[];              // 数据保存规则
}

interface ValidationRule {
  field: string;              // 字段名
  type: string;               // 验证类型（如：regex、length）
  value: string;              // 验证值（如："\d{18}"）
  message: string;            // 错误消息
}

interface CalculationRule {
  input: string[];            // 输入字段
  output: string;             // 输出字段
  formula: string;            // 计算公式（如：extractAgeFromIdNumber）
}

interface ConditionBranch {
  condition: string;          // 条件表达式（如：age >= 60）
  nextNode: string;           // 下一步节点
  description: string;        // 条件说明
}
```

---

### 4. 用户提交数据（UserData）

**用途**：用户在某个节点填写的数据

**数据结构**：

```typescript
interface UserData {
  nodeId: string;             // 节点ID
  timestamp: Date;            // 提交时间
  values: Record<string, any>; // 字段值
  validationStatus: ValidationStatus; // 验证状态
}

enum ValidationStatus {
  'pending' = 'pending',
  'valid' = 'valid',
  'invalid' = 'invalid'
}
```

**示例数据**：

```json
{
  "nodeId": "identity-verification",
  "timestamp": "2026-04-18T10:30:00Z",
  "values": {
    "name": "张三",
    "idNumber": "320102199001011234",
    "phone": "13800138000"
  },
  "validationStatus": "valid"
}
```

---

## Zod Schema定义

### 身份验证Schema

```typescript
import { z } from 'zod';

export const IdentityVerificationSchema = z.object({
  name: z.string()
    .min(2, '姓名至少2个字符')
    .max(50, '姓名最多50个字符'),

  idNumber: z.string()
    .regex(/^\d{18}$/, '身份证号必须是18位数字')
    .refine((val) => {
      // 验证身份证号有效性（简化）
      const year = parseInt(val.substring(6, 10));
      const month = parseInt(val.substring(10, 12));
      const day = parseInt(val.substring(12, 14));

      return year >= 1900 && year <= 2026 &&
             month >= 1 && month <= 12 &&
             day >= 1 && day <= 31;
    }, '身份证号格式无效'),

  phone: z.string()
    .regex(/^1[3-9]\d{9}$/, '手机号格式无效')
    .optional()
});

export type IdentityVerificationData = z.infer<typeof IdentityVerificationSchema>;
```

### 基本信息 Schema

```typescript
export const BasicInfoSchema = z.object({
  address: z.string().min(1, '地址不能为空'),
  province: z.string().min(1, '省份不能为空'),
  city: z.string().min(1, '城市不能为空'),
  district: z.string().min(1, '区县不能为空'),
  street: z.string().optional()
});

export type BasicInfoData = z.infer<typeof BasicInfoSchema>;
```

### 文件上传 Schema

```typescript
export const FileUploadSchema = z.object({
  files: z.array(
    z.object({
      name: z.string(),
      url: z.string().url(),
      type: z.enum(['pdf', 'jpg', 'png']),
      size: z.number().max(5 * 1024 * 1024, '文件大小不能超过5MB')
    })
  ).min(1, '至少上传1个文件').max(10, '最多上传10个文件')
});

export type FileUploadData = z.infer<typeof FileUploadSchema>;
```

---

## 数据库Schema设计

> **ORM**: 使用 Prisma 管理数据库迁移和访问
> **数据库**: PostgreSQL

### Prisma Schema定义

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 流程会话表
model FlowSession {
  id              String   @id @default(uuid())
  sessionId       String   @unique @map("session_id")
  flowId          String   @map("flow_id")
  currentNode     String   @map("current_node")
  completedNodes  String[] @default([]) @map("completed_nodes")
  status          String   @default("in-progress")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
  completedAt     DateTime? @map("completed_at")

  // 关联关系
  flowData        FlowData[]
  uploadedFiles   UploadedFile[]
  flowHistory     FlowHistory[]

  @@map("flow_sessions")
}

// 流程数据表
model FlowData {
  id              String   @id @default(uuid())
  sessionId       String   @map("session_id")
  nodeId          String   @map("node_id")
  data            Json     // PostgreSQL JSONB
  validationStatus String  @default("pending") @map("validation_status")
  createdAt       DateTime @default(now()) @map("created_at")

  // 关联关系
  session         FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@map("flow_data")
}

// 上传文件表
model UploadedFile {
  id          String   @id @default(uuid())
  sessionId   String   @map("session_id")
  nodeId      String   @map("node_id")
  fileName    String   @map("file_name")
  fileUrl     String   @map("file_url")
  fileType    String   @map("file_type")
  fileSize    Int      @map("file_size")
  uploadedAt  DateTime @default(now()) @map("uploaded_at")

  // 关联关系
  session     FlowSession @relation(fields: [sessionId], references: [sessionId], onDelete: Cascade)

  @@map("uploaded_files")
}

// 流程历史记录表
model FlowHistory {
  id        String   @id @default(uuid())
  sessionId String   @map("session_id")
  flowId    String   @map("flow_id")
  status    String
  data      Json     // PostgreSQL JSONB
  createdAt DateTime @default(now()) @map("created_at")

  @@map("flow_history")
}
```

**关键设计说明**：
- `@map()`：将Prisma字段名映射到数据库snake_case命名
- `Json`类型：使用PostgreSQL JSONB存储灵活数据
- `String[]`：使用PostgreSQL数组类型存储completedNodes
- `onDelete: Cascade`：删除session时自动删除关联数据
- `uuid()`：使用PostgreSQL UUID函数生成主键

---

### PostgreSQL Schema参考

以下为Prisma schema对应的原生SQL定义（供参考，实际使用Prisma管理）：

```sql
-- 表1：flow_sessions（流程会话）
CREATE TABLE flow_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255) NOT NULL UNIQUE,
  flow_id VARCHAR(255) NOT NULL,
  current_node VARCHAR(255) NOT NULL,
  completed_nodes TEXT[] DEFAULT '{}',
  status VARCHAR(50) NOT NULL DEFAULT 'in-progress',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP NULL
);

-- 表2：flow_data（流程数据）
CREATE TABLE flow_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255) NOT NULL REFERENCES flow_sessions(session_id) ON DELETE CASCADE,
  node_id VARCHAR(255) NOT NULL,
  data JSONB NOT NULL,
  validation_status VARCHAR(50) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- 表3：uploaded_files（上传文件）
CREATE TABLE uploaded_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255) NOT NULL REFERENCES flow_sessions(session_id) ON DELETE CASCADE,
  node_id VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_at TIMESTAMP DEFAULT NOW()
);

-- 表4：flow_history（流程历史记录）
CREATE TABLE flow_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255) NOT NULL,
  flow_id VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**字段说明**：

**flow_sessions表**：
- `session_id`：临时会话ID（用户标识）
- `flow_id`：流程ID（如：pension-application）
- `current_node`：当前节点ID
- `completed_nodes`：已完成节点列表（PostgreSQL数组）
- `status`：流程状态（in-progress、completed、abandoned）

**flow_data表**：
- `session_id`：关联流程会话（级联删除）
- `node_id`：节点ID
- `data`：用户数据（JSONB格式，灵活存储）
- `validation_status`：验证状态（pending、valid、invalid）

**uploaded_files表**：
- `file_url`：文件存储URL（如：S3 URL或本地路径）
- `file_type`：文件类型（pdf、jpg、png）
- `file_size`：文件大小（字节）

**flow_history表**：
- 记录所有流程操作历史（审计日志）

---

### 示例数据

**flow_data示例**：
```json
{
  "session_id": "temp-user-12345",
  "node_id": "identity-verification",
  "data": {
    "name": "张三",
    "idNumber": "320102199001011234",
    "phone": "13800138000"
  },
  "validation_status": "valid"
}
```

---

## API数据流

### API请求/响应格式

#### POST /api/flow/save

**请求**：
```typescript
{
  sessionId: string;
  nodeId: string;
  data: Record<string, any>;
}
```

**响应**：
```typescript
{
  success: boolean;
  nextNode?: string;
  recommendation?: {
    nextNode: string;
    reason: string;
  };
  message?: string;
}
```

---

#### GET /api/flow/load

**请求参数**：
```
sessionId: string
```

**响应**：
```typescript
{
  flowData: FlowData | null;
  message: string;
}
```

---

#### POST /api/flow/complete

**请求**：
```typescript
{
  sessionId: string;
}
```

**响应**：
```typescript
{
  success: boolean;
  applicationId: string; // 申请编号
  message: string;
}
```

---

### 数据获取职责明确

**设计原则**：OpenUI Renderer不负责数据获取，由API Routes和前端页面负责。

**职责分配**：

| 层级 | 数据职责 | 不负责 |
|------|---------|--------|
| **OpenUI Renderer** | 渲染UI组件 | ✗ 数据获取、数据存储 |
| **Vercel AI SDK** | LLM对话管理 | ✗ 数据访问 |
| **API Routes** | 业务逻辑、数据存储 | ✗ UI渲染 |
| **前端页面** | 页面状态、数据展示 | ✗ LLM调用 |

**数据流转路径**：

```
用户输入（UI）
  ↓
onAction回调（前端）
  ↓
API route: /api/flow/[flowId]/submit
  ↓
Session.data存储
  ↓
Database写入（Prisma）
```

**不使用OpenUI Query/Mutation的原因**：
- 避免Renderer职责过重（渲染+数据获取）
- 数据逻辑集中在API routes（便于测试和维护）
- 符合分层架构原则（Presentation层不含数据访问）

详见：`docs/architecture/tech-stack.md` → "Query/Mutation数据获取评估"

---

## 数据验证流程

### 前端验证

```typescript
// 使用 React Hook Form + Zod Resolver
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(IdentityVerificationSchema)
});

// 实时验证，显示错误
{errors.name && <p className="error">{errors.name.message}</p>}
```

---

### 后端验证

```typescript
// API路由中再次验证
import { IdentityVerificationSchema } from '@/lib/schemas';

export async function POST(req: Request) {
  const data = await req.json();

  try {
    const validatedData = IdentityVerificationSchema.parse(data);
    // 验证成功，保存数据
    await saveData(validatedData);
  } catch (error) {
    // 验证失败，返回错误
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 400 });
  }
}
```

---

### 双重验证的意义

- **前端验证**：即时反馈，提升用户体验
- **后端验证**：安全性，防止绕过前端验证

---

## 数据安全考虑

### 敏感数据处理

- 身份证号、手机号等敏感信息
- 不在前端明文显示（仅显示必要部分）
- 后端加密存储（可选）

### 数据访问权限

- 基于 sessionId 的数据隔离
- 演示系统简化权限管理
- 生产环境需认证和权限控制

### 数据清理策略

- 定期清理过期会话数据
- 演示系统可设置自动清理规则（如7天后删除）

---

## 数据迁移和扩展

### 数据库迁移

使用 Prisma 管理数据库迁移：

```bash
# 安装Prisma
bun add prisma @prisma/client

# 初始化Prisma（PostgreSQL）
bunx prisma init --datasource-provider postgresql

# 创建初始迁移
bunx prisma migrate dev --name init

# 生成Prisma Client
bunx prisma generate
```

**迁移工作流**：
1. 修改`prisma/schema.prisma`文件
2. 运行`bunx prisma migrate dev --name <migration-name>`创建迁移
3. Prisma自动应用迁移到数据库
4. Prisma Client自动更新类型定义

**生产环境部署**：
```bash
bunx prisma migrate deploy  # 应用所有待执行的迁移
```

---

### Prisma使用示例

**查询未完成的流程**：
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 查询用户的未完成流程
const flowSession = await prisma.flowSession.findFirst({
  where: {
    sessionId: 'temp-user-12345',
    status: 'in-progress'
  },
  include: {
    flowData: true  // 包含关联的流程数据
  }
});
```

**保存流程数据**：
```typescript
// 创建新流程会话
const session = await prisma.flowSession.create({
  data: {
    sessionId: 'temp-user-12345',
    flowId: 'pension-application',
    currentNode: 'identity-verification',
    status: 'in-progress'
  }
});

// 保存节点数据
const flowData = await prisma.flowData.create({
  data: {
    sessionId: 'temp-user-12345',
    nodeId: 'identity-verification',
    data: {
      name: '张三',
      idNumber: '320102199001011234',
      phone: '13800138000'
    },
    validationStatus: 'valid'
  }
});
```

**更新流程状态**：
```typescript
// 更新当前节点
await prisma.flowSession.update({
  where: { sessionId: 'temp-user-12345' },
  data: {
    currentNode: 'basic-info',
    completedNodes: {
      push: 'identity-verification'  // 添加到数组
    }
  }
});
```

---

### 数据扩展策略

- JSONB字段灵活，可随时添加新字段
- 无需频繁修改数据库结构
- 新增节点和字段只需更新Schema定义

---

## 更新日志

- **2026-04-18**：创建本文档，定义核心数据模型和数据库结构