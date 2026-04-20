# Task 4: 文档完善

**Files:**
- Create: `docs/user-guide.md`
- Create: `docs/developer-guide.md`
- Create: `docs/api-reference.md`
- Reference: `docs/architecture/tech-stack.md`
- Reference: `docs/specs/markdown-config-spec.md`
- Reference: `docs/specs/data-model.md`

---

## 目标

创建完整的用户文档、开发者文档和API文档，确保项目交付时有完善的文档体系。

---

## 实施步骤

### Step 1: 创建用户使用文档

- [ ] **编写用户使用文档**

```markdown
# docs/user-guide.md
# 用户使用手册

## 系统概述

**系统名称**: Markdown驱动的业务流程平台
**版本**: v1.0.0
**更新日期**: 2026-04-20

本系统是一个智能化的业务流程平台，使用Markdown配置驱动，AI辅助填写，提供流畅的用户体验。

---

## 快速开始

### 1. 访问系统

打开浏览器访问：`http://localhost:3000`（本地开发环境）

或生产环境URL（部署后）。

### 2. 选择业务流程

在首页选择需要办理的业务流程：

- **养老金申请**: 退休人员养老金申请流程
- **医疗保险报销**: 医疗费用报销流程
- **失业保险申请**: 失业保险金申请流程
- 更多流程持续上线...

### 3. 开始填写

点击流程卡片，进入流程页面。系统会引导您逐步填写所需信息。

---

## 养老金申请流程指南

### 流程概述

养老金申请流程包含以下步骤：

1. **身份验证**: 验证您的姓名、身份证号码、手机号
2. **基本信息**: 填写年龄、住址、养老金类型
3. **文件上传**: 上传身份证复印件、户口本复印件等材料
4. **提交审核**: 确认信息并提交

### 详细步骤

#### Step 1: 身份验证

**页面**: `/flow/pension-application`

**操作步骤**:
1. 在"姓名"输入框填写您的真实姓名
   - 要求：至少2个字符

2. 在"身份证号码"输入框填写您的18位身份证号码
   - 要求：18位数字，最后一位可以是X
   - 示例：`110101199001011234`

3. 在"手机号码"输入框填写您的手机号码
   - 要求：11位数字，以13-19开头
   - 示例：`13800138000`

4. 点击"下一步"按钮

**验证规则**:
- 姓名：必填，至少2个字符
- 身份证号码：必填，格式验证（18位）
- 手机号码：必填，格式验证（11位）

**错误提示**:
- 如果输入不符合要求，会显示红色错误提示
- 请按照提示修正后再提交

---

#### Step 2: 基本信息

**页面**: 继续填写

**操作步骤**:
1. 在"年龄"输入框填写您的年龄
   - 要求：必须≥60岁（退休年龄）
   - 示例：`65`

2. 在"住址"输入框填写您的居住地址
   - 要求：详细地址，包括省市区街道
   - 示例：`北京市朝阳区建国路88号`

3. 在"养老金类型"下拉框选择类型
   - 选项：
     - `basic`: 基本养老金
     - `supplementary`: 补充养老金

4. 点击"下一步"按钮

**验证规则**:
- 年龄：必填，必须≥60
- 住址：必填
- 养老金类型：必填，下拉选择

**分支逻辑**:
- 如果年龄<60岁，系统会提示"未达到退休年龄"，流程终止
- 如果年龄≥60岁，继续下一步

---

#### Step 3: 文件上传

**页面**: 继续填写

**操作步骤**:
1. 点击"选择文件"按钮，上传身份证复印件
   - 要求：PDF或图片格式（jpg、png）
   - 文件大小：< 5MB

2. 点击"选择文件"按钮，上传户口本复印件
   - 要求：PDF或图片格式（jpg、png）
   - 文件大小：< 5MB

3. 点击"提交"按钮

**上传说明**:
- 支持拖拽上传
- 支持多文件上传
- 上传后显示文件预览

**文件要求**:
- 身份证复印件：正面和反面
- 户口本复印件：本人页
- 其他证明材料（可选）

---

#### Step 4: 提交审核

**页面**: 确认提交

**操作步骤**:
1. 系统显示所有填写的信息和上传的文件
2. 确认信息无误
3. 点击"提交申请"按钮
4. 系统显示"申请已提交"成功消息

**提交后**:
- 系统生成申请编号
- 显示预计审核时间（7个工作日）
- 发送确认短信到您的手机

---

## 流程中断和恢复

### 中断流程

如果填写过程中需要暂停：

1. 直接关闭浏览器窗口
2. 系统会自动保存您的进度
3. Session有效期：7天

### 恢复流程

重新访问系统：

1. 打开浏览器访问系统URL
2. 系统会自动识别您的Session
3. 从上次中断的地方继续填写

**Session恢复步骤**:
- 系统显示上次填写的内容
- 显示已完成的步骤
- 继续填写剩余步骤

**注意**:
- 如果Session过期（超过7天），需要重新开始
- 建议在Session有效期内完成流程

---

## 多设备同步

### 手机和桌面同步

您可以在不同设备上继续流程：

1. 手机填写：在手机浏览器填写部分信息
2. 桌面继续：在电脑浏览器继续填写
3. 数据自动同步

**同步机制**:
- 使用Session ID识别用户
- 数据存储在云端
- 多设备实时同步

**操作步骤**:
1. 在手机浏览器填写信息
2. 在电脑浏览器打开相同URL
3. 系统自动显示手机填写的内容
4. 继续填写剩余信息

---

## 常见问题解答

### Q1: 填写错误怎么办？

**答**: 在提交前可以随时修改信息。点击"返回上一步"按钮修改。

### Q2: 文件上传失败怎么办？

**答**: 检查文件格式和大小是否符合要求。常见问题：
- 文件格式不支持（仅支持PDF、jpg、png）
- 文件过大（> 5MB）
- 网络连接问题

### Q3: 流程中途退出会丢失数据吗？

**答**: 不会。系统自动保存您的进度，7天内可恢复。

### Q4: 如何查看已提交的申请？

**答**: 在首页点击"我的申请"查看所有已提交的申请记录。

### Q5: 提交后多久能审核完成？

**答**: 预计7个工作日。审核结果会短信通知。

### Q6: 年龄<60岁可以申请吗？

**答**: 不可以。养老金申请要求年龄≥60岁。系统会自动判断并提示。

### Q7: 支持哪些浏览器？

**答**: 支持：
- Chrome（推荐）
- Firefox
- Safari
- Edge

建议使用最新版本浏览器。

### Q8: 手机上可以填写吗？

**答**: 可以。系统支持移动设备，界面自动适配。

---

## 技术支持

### 遇到问题？

1. **查看帮助文档**: 本文档包含详细使用指南
2. **联系客服**: 拨打客服电话 123-456-7890
3. **提交反馈**: 在系统内提交问题反馈

### 系统更新

系统会定期更新优化，更新内容包括：
- 新增业务流程
- 优化用户体验
- 修复已知问题

---

## 附录：术语说明

**流程（Flow）**: 业务办理流程，如养老金申请、医疗保险报销等

**节点（Node）**: 流程中的一个步骤，如身份验证、基本信息填写等

**Session**: 用户会话，保存用户填写进度和数据

**Markdown配置**: 流程配置文件，定义流程节点、字段、验证规则等

**OpenUI**: AI生成的动态表单组件，根据用户输入智能生成表单

---

**更新日志**:
- **2026-04-20**: 创建用户使用手册v1.0.0
```

---

### Step 2: 创建开发者文档

- [ ] **编写开发者文档**

```markdown
# docs/developer-guide.md
# 开发者文档

## 系统架构概述

本系统采用**Markdown驱动 + AI辅助 + OpenUI渲染**的创新架构。

**核心特性**:
- Markdown配置驱动流程
- AI生成动态表单
- OpenUI组件渲染
- Session持久化
- 流式响应

---

## 技术栈

### 前端技术栈

**框架**: Next.js 16.2.4（最新版本）
- App Router
- Server Actions
- React Server Components

**UI框架**: React 19.2.4
- OpenUI集成
- Vercel AI SDK集成

**运行时**: Bun
- 快速启动
- 原生TypeScript支持

**渲染**: OpenUI
- AI生成组件
- Zod Schema验证

### 后端技术栈

**AI集成**: Vercel AI SDK
- streamText流式响应
- convertToModelMessages消息转换
- Prompt缓存

**数据库**: PostgreSQL
- Prisma ORM
- JSONB存储灵活数据

**Session管理**:
- 临时Session策略
- 7天有效期
- 自动清理过期Session

---

## 目录结构

```
chatui/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # 全局布局
│   ├── page.tsx             # 首页
│   ├── flow/[slug]/         # 流程页面
│   │   └ page.tsx           # 流程主页面
│   │   └ loading.tsx        # 加载状态
│   │   └ error.tsx          # 错误处理
│   └── api/                 # API路由
│       ├── chat/            # AI Chat API
│       │   └ route.ts       # POST handler
│       └── flow/            # Flow管理API
│           ├── session/     # Session API
│           │   └ route.ts   # Session CRUD
│           ├── data/        # Flow Data API
│           │   └ route.ts   # Data CRUD
│           └── file/        # File Upload API
│               └ route.ts   # File upload
├── components/              # React组件
│   ├── ui/                  # UI基础组件
│   │   ├── button.tsx      # Button组件
│   │   ├── input.tsx       # Input组件
│   │   └ form.tsx          # Form组件
│   ├── flow/                # 流程组件
│   │   ├── FlowRenderer.tsx # 流程渲染器
│   │   ├── ProgressIndicator.tsx # 进度指示器
│   │   └ NodeHistory.tsx   # 节点历史
│   └── openui/              # OpenUI组件
│       ├── IdentityForm.tsx # 身份表单
│       ├── BasicInfoForm.tsx # 基本信息表单
│       ├── FileUploader.tsx # 文件上传器
├── lib/                     # 工具库
│   ├── prisma.ts           # Prisma客户端
│   ├── markdown-parser.ts  # Markdown解析器
│   ├── flow-engine.ts      # 流程引擎
│   ├── session-manager.ts  # Session管理器
│   ├── ai-client.ts        # AI客户端
│   └── validators.ts       # Zod验证器
├── prisma/                  # Prisma配置
│   ├── schema.prisma       # 数据库Schema
│   └── migrations/         # 数据库迁移
├── flows/                   # Markdown流程配置
│   ├── pension-application.md # 养老金申请
│   ├── medical-insurance.md # 医疗保险报销
│   └ unemployment-insurance.md # 失业保险申请
├── tests/                   # 测试文件
│   ├── integration/         # 集成测试
│   ├── e2e/                 # E2E测试
│   └ mocks/                 # Mock数据
├── docs/                    # 文档
│   ├── architecture/        # 架构文档
│   ├── specs/               # 规范文档
│   ├── references/          # 参考文档
│   ├── user-guide.md       # 用户文档
│   ├── developer-guide.md  # 开发者文档（本文件）
│   └ api-reference.md      # API文档
├── public/                  # 静态资源
│   ├── favicon.ico
│   └ logo.svg
├── playwright.config.ts     # Playwright配置
├── vitest.config.ts         # Vitest配置
├── tsconfig.json            # TypeScript配置
├── next.config.ts           # Next.js配置
├── package.json             # 依赖配置
├── bunfig.toml              # Bun配置
└── .env                     # 环境变量
```

---

## 核心模块说明

### 1. Markdown解析器 (`lib/markdown-parser.ts`)

**功能**: 解析Markdown流程配置，生成流程定义

**输入**: Markdown配置文件（如 `flows/pension-application.md`）

**输出**: FlowConfig对象

**关键函数**:

```typescript
// 解析Markdown配置
export function parseMarkdownFlow(markdown: string): FlowConfig {
  // 解析节点、字段、验证规则
  // 返回FlowConfig对象
}

// 生成Zod Schema
export function generateZodSchema(nodeConfig: NodeConfig): ZodSchema {
  // 根据字段配置生成Zod验证Schema
}

// 构建流程图
export function buildFlowGraph(flowConfig: FlowConfig): FlowGraph {
  // 构建节点依赖图（用于条件分支）
}
```

**数据结构**:

```typescript
interface FlowConfig {
  flowId: string;
  flowName: string;
  nodes: NodeConfig[];
}

interface NodeConfig {
  nodeId: string;
  type: 'input' | 'form' | 'upload' | 'conditional';
  prompt: string;
  fields: FieldConfig[];
  nextNode?: string;
  branches?: BranchConfig[];
}

interface FieldConfig {
  name: string;
  type: string;
  required: boolean;
  validation?: ValidationConfig;
}

interface ValidationConfig {
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  min?: number;
  max?: number;
  enum?: string[];
}
```

---

### 2. 流程引擎 (`lib/flow-engine.ts`)

**功能**: 执行流程逻辑，管理节点跳转

**关键函数**:

```typescript
// 获取当前节点配置
export function getCurrentNode(session: FlowSession): NodeConfig {
  // 根据session.currentNode查找节点配置
}

// 判断条件分支
export function evaluateBranch(node: NodeConfig, data: any): string {
  // 根据数据判断分支（如年龄>=60）
  // 返回下一个节点ID
}

// 更新流程状态
export async function updateFlowState(
  sessionId: string,
  nodeId: string,
  data: any
): Promise<FlowSession> {
  // 更新session.currentNode
  // 更新session.completedNodes
  // 保存数据到FlowData表
}

// 检查流程是否完成
export function isFlowComplete(session: FlowSession): boolean {
  // 检查是否所有节点已完成
}
```

---

### 3. Session管理器 (`lib/session-manager.ts`)

**功能**: 创建、获取、更新、删除Session

**关键函数**:

```typescript
// 创建新Session
export async function createSession(flowId: string): Promise<string> {
  // 生成唯一sessionId
  // 创建FlowSession记录
  // 返回sessionId
}

// 获取Session
export async function getSession(sessionId: string): Promise<FlowSession | null> {
  // 查询FlowSession表
}

// 更新Session
export async function updateSession(
  sessionId: string,
  updates: Partial<FlowSession>
): Promise<FlowSession> {
  // 更新FlowSession表
}

// 删除Session（清理）
export async function deleteSession(sessionId: string): Promise<void> {
  // 删除FlowSession（Cascade删除关联数据）
}

// 清理过期Session
export async function cleanupExpiredSessions(): Promise<number> {
  // 删除7天前的Session
  // 返回删除数量
}
```

---

### 4. AI客户端 (`lib/ai-client.ts`)

**功能**: 调用Vercel AI SDK，生成流式响应

**关键函数**:

```typescript
// 生成AI响应（流式）
export async function generateAIResponse(
  prompt: string,
  context: FlowContext
): Promise<StreamTextResult> {
  // 调用streamText
  // 返回流式响应
}

// 构建System Prompt
export function buildSystemPrompt(node: NodeConfig): string {
  // 根据节点配置构建System Prompt
  // 包含OpenUI组件定义
}

// 构建User Prompt
export function buildUserPrompt(
  node: NodeConfig,
  userInput?: any
): string {
  // 构建用户Prompt
}
```

**Vercel AI SDK使用**:

```typescript
import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';

const result = await streamText({
  model: openai('gpt-4'),
  system: buildSystemPrompt(node),
  prompt: buildUserPrompt(node, userInput),
});

// 返回流式响应
return result.toAIStreamResponse();
```

---

### 5. Prisma客户端 (`lib/prisma.ts`)

**功能**: 数据库操作封装

**关键函数**:

```typescript
// Prisma客户端实例
export const prisma = new PrismaClient();

// 创建FlowSession
export async function createFlowSession(data: CreateFlowSessionInput) {
  return prisma.flowSession.create({ data });
}

// 查询FlowSession
export async function findFlowSession(sessionId: string) {
  return prisma.flowSession.findUnique({ where: { sessionId } });
}

// 更新FlowSession
export async function updateFlowSession(sessionId: string, data: UpdateFlowSessionInput) {
  return prisma.flowSession.update({ where: { sessionId }, data });
}

// 创建FlowData
export async function createFlowData(data: CreateFlowDataInput) {
  return prisma.flowData.create({ data });
}

// 查询FlowData列表
export async function findFlowDataBySession(sessionId: string) {
  return prisma.flowData.findMany({ where: { sessionId } });
}

// 创建UploadedFile
export async function createUploadedFile(data: CreateUploadedFileInput) {
  return prisma.uploadedFile.create({ data });
}

// 查询UploadedFile列表
export async function findUploadedFiles(sessionId: string) {
  return prisma.uploadedFile.findMany({ where: { sessionId } });
}

// 创建FlowHistory
export async function createFlowHistory(data: CreateFlowHistoryInput) {
  return prisma.flowHistory.create({ data });
}
```

---

### 6. Zod验证器 (`lib/validators.ts`)

**功能**: 根据Markdown配置生成Zod Schema

**关键函数**:

```typescript
import { z } from 'zod';

// 生成Zod Schema
export function generateValidator(fields: FieldConfig[]): ZodSchema {
  const schemaObj = {};

  fields.forEach(field => {
    let validator;

    switch (field.type) {
      case 'string':
        validator = z.string();
        if (field.validation?.minLength) {
          validator = validator.min(field.validation.minLength);
        }
        if (field.validation?.maxLength) {
          validator = validator.max(field.validation.maxLength);
        }
        if (field.validation?.pattern) {
          validator = validator.regex(field.validation.pattern);
        }
        break;

      case 'number':
        validator = z.number();
        if (field.validation?.min) {
          validator = validator.min(field.validation.min);
        }
        if (field.validation?.max) {
          validator = validator.max(field.validation.max);
        }
        break;

      case 'enum':
        validator = z.enum(field.validation?.enum || []);
        break;

      default:
        validator = z.any();
    }

    if (field.required) {
      schemaObj[field.name] = validator;
    } else {
      schemaObj[field.name] = validator.optional();
    }
  });

  return z.object(schemaObj);
}

// 验证数据
export function validateData(schema: ZodSchema, data: any) {
  return schema.safeParse(data);
}
```

---

## API路由说明

### `/api/chat/route.ts` - AI Chat API

**功能**: 处理用户输入，生成AI响应

**请求**:
```typescript
POST /api/chat
Body: {
  sessionId: string;
  nodeId: string;
  userInput: any;
}
```

**响应**:
```typescript
StreamingResponse {
  // OpenUI组件定义（流式）
}
```

**实现**:

```typescript
export async function POST(req: Request) {
  const { sessionId, nodeId, userInput } = await req.json();

  // 获取节点配置
  const node = getCurrentNode(sessionId, nodeId);

  // 构建System Prompt（包含OpenUI组件）
  const systemPrompt = buildSystemPrompt(node);

  // 调用AI生成响应
  const result = await streamText({
    model: openai('gpt-4'),
    system: systemPrompt,
    prompt: `用户输入: ${JSON.stringify(userInput)}`,
  });

  // 返回流式响应
  return result.toAIStreamResponse();
}
```

---

### `/api/flow/session/route.ts` - Session API

**功能**: Session CRUD操作

**创建Session**:
```typescript
POST /api/flow/session
Body: {
  flowId: string;
}
Response: {
  sessionId: string;
  session: FlowSession;
}
```

**获取Session**:
```typescript
GET /api/flow/session?sessionId=xxx
Response: {
  session: FlowSession;
  data: FlowData[];
  files: UploadedFile[];
}
```

**更新Session**:
```typescript
PATCH /api/flow/session
Body: {
  sessionId: string;
  currentNode: string;
  completedNodes: string[];
}
Response: {
  session: FlowSession;
}
```

**删除Session**:
```typescript
DELETE /api/flow/session?sessionId=xxx
Response: {
  success: boolean;
}
```

---

### `/api/flow/data/route.ts` - Flow Data API

**功能**: 流程数据CRUD

**保存数据**:
```typescript
POST /api/flow/data
Body: {
  sessionId: string;
  nodeId: string;
  data: any;
}
Response: {
  flowData: FlowData;
}
```

**查询数据**:
```typescript
GET /api/flow/data?sessionId=xxx&nodeId=yyy
Response: {
  flowData: FlowData;
}
```

---

### `/api/flow/file/route.ts` - File Upload API

**功能**: 文件上传和查询

**上传文件**:
```typescript
POST /api/flow/file
Body: FormData {
  sessionId: string;
  nodeId: string;
  file: File;
}
Response: {
  uploadedFile: UploadedFile;
}
```

**查询文件**:
```typescript
GET /api/flow/file?sessionId=xxx
Response: {
  files: UploadedFile[];
}
```

---

## OpenUI组件开发

### 组件定义模式

使用OpenUI的 `defineComponent` 定义组件：

```typescript
import { defineComponent } from '@openui/core';
import { z } from 'zod';

// 定义IdentityForm组件
export const IdentityForm = defineComponent({
  name: 'IdentityForm',
  schema: z.object({
    fields: z.array(z.string()),
    validation: z.object({
      name: z.object({
        required: z.boolean(),
        minLength: z.number(),
      }),
      idNumber: z.object({
        required: z.boolean(),
        pattern: z.string(),
      }),
      phone: z.object({
        required: z.boolean(),
        pattern: z.string(),
      }),
    }),
  }),
  render: ({ fields, validation }) => {
    return (
      <form>
        {fields.map(field => (
          <div>
            <label>{field}</label>
            <input name={field} />
            {/* Validation logic */}
          </div>
        ))}
      </form>
    );
  },
});
```

---

### 组件注册

在AI System Prompt中注册组件：

```typescript
const systemPrompt = `
You are a form generator for pension application flow.

Available components:
- IdentityForm: ${IdentityForm.definition}

Generate the appropriate component based on user input.
`;
```

---

## Markdown流程配置编写

### 配置文件位置

所有流程配置文件存放在 `flows/` 目录。

### 配置格式

```markdown
# 流程名称

## node-id-1
**Node ID**: node-id-1
**Type**: input|form|upload|conditional
**Prompt**: 提示用户输入的文本

### Fields
- fieldName: 字段描述 (required, validation)

## node-id-2
**Node ID**: node-id-2
**Type**: form
**Prompt**: 下一步提示

### Fields
- fieldName: 字段描述 (required, validation)

### Branches
- condition: age >= 60 → next-node-1
- condition: age < 60 → next-node-2
```

---

### 示例：养老金申请流程

参考 `flows/pension-application.md` 文件。

---

## 测试指南

### 集成测试

**位置**: `tests/integration/`

**运行**:
```bash
bun test tests/integration/
```

### E2E测试

**位置**: `tests/e2e/`

**运行**:
```bash
bunx playwright test
```

### 性能测试

**位置**: `tests/e2e/performance.spec.ts`

**运行**:
```bash
bunx playwright test tests/e2e/performance.spec.ts
```

---

## 部署指南

### 环境变量配置

创建 `.env` 文件：

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/chatui"

# AI API
OPENAI_API_KEY="sk-xxx"

# Session
SESSION_EXPIRY_DAYS=7

# File Storage
STORAGE_TYPE="local" # or "s3"
STORAGE_PATH="./uploads"
```

---

### 数据库迁移

```bash
# 生成迁移
bunx prisma migrate dev --name init

# 运行迁移
bunx prisma migrate deploy

# 生成Prisma客户端
bunx prisma generate
```

---

### 构建和部署

```bash
# 构建
bun run build

# 启动生产环境
bun run start
```

---

### Docker部署（可选）

```bash
# 构建Docker镜像
docker build -t chatui .

# 运行容器
docker run -p 3000:3000 chatui
```

---

## 性能优化建议

### 1. AI响应优化
- 使用Prompt缓存（Vercel AI SDK）
- 使用Haiku模型（更快）

### 2. 数据库优化
- 添加索引（已配置）
- 批量写入
- 连接池（PgBouncer）

### 3. 前端优化
- 代码分割
- 静态资源缓存
- CDN加速

---

## 安全注意事项

### 1. 输入验证
- 使用Zod Schema验证所有用户输入
- 防止SQL注入（Prisma自动处理）
- 防止XSS攻击（React自动处理）

### 2. Session安全
- Session ID随机生成
- Session数据加密存储
- Session过期自动清理

### 3. 文件上传安全
- 验证文件类型
- 验证文件大小
- 防止恶意文件

### 4. API安全
- Rate limiting（限制请求频率）
- CORS配置
- HTTPS传输

---

## 常见问题排查

### Q1: AI响应慢怎么办？

**排查**:
1. 检查OpenAI API响应时间
2. 检查System Prompt长度
3. 检查网络连接

**解决**:
1. 使用Prompt缓存
2. 简化System Prompt
3. 使用Haiku模型

---

### Q2: 数据库查询慢怎么办？

**排查**:
1. 检查Prisma查询语句
2. 检查数据库索引
3. 检查数据库连接数

**解决**:
1. 添加索引（已在Schema中配置）
2. 使用Prisma批量操作
3. 配置连接池

---

### Q3: 流程配置错误怎么办？

**排查**:
1. 检查Markdown格式
2. 检查节点ID拼写
3. 检查字段配置

**解决**:
1. 使用Markdown验证工具
2. 参考示例配置文件
3. 查看解析器日志

---

## 扩展开发

### 新增流程

**步骤**:
1. 在 `flows/` 创建新的Markdown配置文件
2. 定义节点、字段、验证规则
3. 在首页添加流程卡片
4. 测试流程

---

### 新增OpenUI组件

**步骤**:
1. 在 `components/openui/` 创建新组件
2. 使用 `defineComponent` 定义
3. 注册到AI System Prompt
4. 测试组件渲染

---

### 新增API路由

**步骤**:
1. 在 `app/api/` 创建新路由文件
2. 实现GET、POST、PATCH、DELETE handlers
3. 编写API文档
4. 测试API

---

## 参考文档

- **架构文档**: `docs/architecture/`
- **规范文档**: `docs/specs/`
- **API文档**: `docs/api-reference.md`
- **OpenUI文档**: `docs/references/OpenUI-thesysdev-official-documentation.md`
- **Vercel AI SDK文档**: `docs/references/Vercel-AI-SDK-documentation-summary.md`

---

**更新日志**:
- **2026-04-20**: 创建开发者文档v1.0.0
```

---

### Step 3: 创建API文档

- [ ] **编写API文档**

```markdown
# docs/api-reference.md
# API参考文档

## API概述

本系统提供RESTful API，用于流程管理、数据保存、文件上传等操作。

**Base URL**: `http://localhost:3000/api`（本地开发）

**认证**: Session ID（存储在localStorage或Cookie）

---

## API路由列表

### Chat API

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/chat` | POST | AI Chat生成响应 |

### Flow Session API

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/flow/session` | POST | 创建Session |
| `/api/flow/session` | GET | 获取Session |
| `/api/flow/session` | PATCH | 更新Session |
| `/api/flow/session` | DELETE | 删除Session |

### Flow Data API

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/flow/data` | POST | 保存Flow数据 |
| `/api/flow/data` | GET | 查询Flow数据 |

### File Upload API

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/flow/file` | POST | 上传文件 |
| `/api/flow/file` | GET | 查询文件列表 |

---

## 1. Chat API

### POST /api/chat

**功能**: 处理用户输入，生成AI流式响应

**请求**:

```typescript
{
  sessionId: string;   // Session ID
  nodeId: string;      // 当前节点ID
  userInput: any;      // 用户输入数据
}
```

**示例请求**:

```json
{
  "sessionId": "user-session-123",
  "nodeId": "identity-check",
  "userInput": {
    "name": "张三",
    "idNumber": "110101199001011234",
    "phone": "13800138000"
  }
}
```

**响应**:

```typescript
StreamingResponse {
  // OpenUI组件定义（流式JSON）
}
```

**响应示例**:

```json
{
  "component": "IdentityForm",
  "props": {
    "fields": ["name", "idNumber", "phone"],
    "validation": {
      "name": { "required": true, "minLength": 2 },
      "idNumber": { "required": true, "pattern": "^[0-9]{17}[0-9X]$" },
      "phone": { "required": true, "pattern": "^1[3-9][0-9]{9}$" }
    }
  }
}
```

**错误响应**:

```typescript
{
  error: string;       // 错误消息
  code: string;        // 错误代码
}
```

**错误代码**:
- `INVALID_INPUT`: 用户输入验证失败
- `AI_ERROR`: AI生成错误
- `SESSION_NOT_FOUND`: Session不存在
- `NODE_NOT_FOUND`: 节点不存在

**状态码**:
- `200`: 成功（流式响应）
- `400`: 请求参数错误
- `404`: Session或节点不存在
- `500`: AI生成错误

---

## 2. Flow Session API

### POST /api/flow/session

**功能**: 创建新的Flow Session

**请求**:

```typescript
{
  flowId: string;      // 流程ID（如：pension-application）
}
```

**示例请求**:

```json
{
  "flowId": "pension-application"
}
```

**响应**:

```typescript
{
  sessionId: string;   // 生成的Session ID
  session: FlowSession; // Session对象
}
```

**响应示例**:

```json
{
  "sessionId": "user-session-abc123",
  "session": {
    "id": "db-id-xxx",
    "sessionId": "user-session-abc123",
    "flowId": "pension-application",
    "currentNode": "identity-check",
    "completedNodes": [],
    "status": "in-progress",
    "createdAt": "2026-04-20T10:00:00Z",
    "updatedAt": "2026-04-20T10:00:00Z"
  }
}
```

**状态码**:
- `201`: Session创建成功
- `400`: 参数错误
- `500`: 数据库错误

---

### GET /api/flow/session

**功能**: 获取Session详情

**请求参数**:

```
?sessionId=<sessionId>
```

**示例**:

```
GET /api/flow/session?sessionId=user-session-abc123
```

**响应**:

```typescript
{
  session: FlowSession;   // Session对象
  data: FlowData[];       // 流程数据列表
  files: UploadedFile[];  // 上传文件列表
}
```

**响应示例**:

```json
{
  "session": {
    "sessionId": "user-session-abc123",
    "flowId": "pension-application",
    "currentNode": "basic-info",
    "completedNodes": ["identity-check"],
    "status": "in-progress"
  },
  "data": [
    {
      "nodeId": "identity-check",
      "data": {
        "name": "张三",
        "idNumber": "110101199001011234",
        "phone": "13800138000"
      },
      "validationStatus": "validated"
    }
  ],
  "files": []
}
```

**状态码**:
- `200`: 成功
- `404`: Session不存在
- `500`: 数据库错误

---

### PATCH /api/flow/session

**功能**: 更新Session状态

**请求**:

```typescript
{
  sessionId: string;         // Session ID
  currentNode?: string;      // 当前节点（可选）
  completedNodes?: string[]; // 已完成节点列表（可选）
  status?: string;           // 状态（可选）
}
```

**示例请求**:

```json
{
  "sessionId": "user-session-abc123",
  "currentNode": "basic-info",
  "completedNodes": ["identity-check"]
}
```

**响应**:

```typescript
{
  session: FlowSession;   // 更新后的Session
}
```

**状态码**:
- `200`: 更新成功
- `404`: Session不存在
- `400`: 参数错误
- `500`: 数据库错误

---

### DELETE /api/flow/session

**功能**: 删除Session（清理数据）

**请求参数**:

```
?sessionId=<sessionId>
```

**示例**:

```
DELETE /api/flow/session?sessionId=user-session-abc123
```

**响应**:

```typescript
{
  success: boolean;   // 是否成功
}
```

**响应示例**:

```json
{
  "success": true
}
```

**状态码**:
- `200`: 删除成功
- `404`: Session不存在
- `500`: 数据库错误

**注意**:
- 删除Session会Cascade删除所有关联数据（FlowData、UploadedFile、FlowHistory）

---

## 3. Flow Data API

### POST /api/flow/data

**功能**: 保存节点数据

**请求**:

```typescript
{
  sessionId: string;   // Session ID
  nodeId: string;      // 节点ID
  data: any;           // 节点数据（JSON）
}
```

**示例请求**:

```json
{
  "sessionId": "user-session-abc123",
  "nodeId": "identity-check",
  "data": {
    "name": "张三",
    "idNumber": "110101199001011234",
    "phone": "13800138000"
  }
}
```

**响应**:

```typescript
{
  flowData: FlowData;  // FlowData对象
}
```

**响应示例**:

```json
{
  "flowData": {
    "id": "data-id-xxx",
    "sessionId": "user-session-abc123",
    "nodeId": "identity-check",
    "data": {
      "name": "张三",
      "idNumber": "110101199001011234",
      "phone": "13800138000"
    },
    "validationStatus": "pending",
    "createdAt": "2026-04-20T10:00:00Z"
  }
}
```

**状态码**:
- `201`: 数据保存成功
- `400`: 数据验证失败
- `404`: Session不存在
- `500`: 数据库错误

---

### GET /api/flow/data

**功能**: 查询节点数据

**请求参数**:

```
?sessionId=<sessionId>&nodeId=<nodeId>
```

**示例**:

```
GET /api/flow/data?sessionId=user-session-abc123&nodeId=identity-check
```

**响应**:

```typescript
{
  flowData: FlowData;  // FlowData对象
}
```

**状态码**:
- `200`: 成功
- `404`: 数据不存在
- `500`: 数据库错误

---

## 4. File Upload API

### POST /api/flow/file

**功能**: 上传文件

**请求**: FormData

```typescript
FormData {
  sessionId: string;   // Session ID
  nodeId: string;      // 节点ID
  file: File;          // 文件对象
}
```

**示例（前端）**:

```typescript
const formData = new FormData();
formData.append('sessionId', 'user-session-abc123');
formData.append('nodeId', 'document-upload');
formData.append('file', fileBlob, '身份证复印件.pdf');

fetch('/api/flow/file', {
  method: 'POST',
  body: formData,
});
```

**响应**:

```typescript
{
  uploadedFile: UploadedFile;  // UploadedFile对象
}
```

**响应示例**:

```json
{
  "uploadedFile": {
    "id": "file-id-xxx",
    "sessionId": "user-session-abc123",
    "nodeId": "document-upload",
    "fileName": "身份证复印件.pdf",
    "fileUrl": "https://storage.example.com/files/abc123.pdf",
    "fileType": "pdf",
    "fileSize": 1024000,
    "uploadedAt": "2026-04-20T10:00:00Z"
  }
}
```

**状态码**:
- `201`: 文件上传成功
- `400`: 文件验证失败（类型、大小）
- `404`: Session不存在
- `500`: 文件存储错误

**文件要求**:
- 文件类型：pdf、jpg、png
- 文件大小：< 5MB

---

### GET /api/flow/file

**功能**: 查询Session的所有文件

**请求参数**:

```
?sessionId=<sessionId>
```

**示例**:

```
GET /api/flow/file?sessionId=user-session-abc123
```

**响应**:

```typescript
{
  files: UploadedFile[];  // 文件列表
}
```

**响应示例**:

```json
{
  "files": [
    {
      "fileName": "身份证复印件.pdf",
      "fileUrl": "https://storage.example.com/files/abc123.pdf",
      "fileType": "pdf",
      "fileSize": 1024000
    },
    {
      "fileName": "户口本复印件.jpg",
      "fileUrl": "https://storage.example.com/files/def456.jpg",
      "fileType": "jpg",
      "fileSize": 2048000
    }
  ]
}
```

**状态码**:
- `200`: 成功
- `404`: Session不存在
- `500`: 数据库错误

---

## 数据模型定义

### FlowSession

```typescript
interface FlowSession {
  id: string;               // 数据库ID
  sessionId: string;        // 用户Session ID（唯一）
  flowId: string;           // 流程ID
  currentNode: string;      // 当前节点ID
  completedNodes: string[]; // 已完成节点列表
  status: string;           // 状态（in-progress、completed、abandoned）
  createdAt: Date;          // 创建时间
  updatedAt: Date;          // 更新时间
  completedAt?: Date;       // 完成时间（可选）
}
```

---

### FlowData

```typescript
interface FlowData {
  id: string;               // 数据库ID
  sessionId: string;        // Session ID
  nodeId: string;           // 节点ID
  data: any;                // 节点数据（JSONB）
  validationStatus: string; // 验证状态（pending、validated、invalid）
  createdAt: Date;          // 创建时间
}
```

---

### UploadedFile

```typescript
interface UploadedFile {
  id: string;           // 数据库ID
  sessionId: string;    // Session ID
  nodeId: string;       // 节点ID
  fileName: string;     // 文件名
  fileUrl: string;      // 文件URL
  fileType: string;     // 文件类型（pdf、jpg、png）
  fileSize: number;     // 文件大小（字节）
  uploadedAt: Date;     // 上传时间
}
```

---

### FlowHistory

```typescript
interface FlowHistory {
  id: string;           // 数据库ID
  sessionId: string;    // Session ID
  flowId: string;       // 流程ID
  status: string;       // 状态（started、node-completed、completed）
  data: any;            // 历史数据（JSONB）
  createdAt: Date;      // 创建时间
}
```

---

## 错误处理

### 错误响应格式

```typescript
{
  error: string;       // 错误消息
  code: string;        // 错误代码
  details?: any;       // 详细信息（可选）
}
```

### 错误代码列表

| 错误代码 | 说明 | HTTP状态码 |
|---------|------|-----------|
| `INVALID_INPUT` | 用户输入验证失败 | 400 |
| `SESSION_NOT_FOUND` | Session不存在 | 404 |
| `NODE_NOT_FOUND` | 节点不存在 | 404 |
| `FILE_NOT_FOUND` | 文件不存在 | 404 |
| `FILE_TYPE_INVALID` | 文件类型不支持 | 400 |
| `FILE_SIZE_EXCEEDED` | 文件大小超限 | 400 |
| `AI_ERROR` | AI生成错误 | 500 |
| `DATABASE_ERROR` | 数据库错误 | 500 |
| `STORAGE_ERROR` | 文件存储错误 | 500 |

---

## Rate Limiting

**默认限制**:
- 每分钟60次请求
- 每小时1000次请求

**超出限制响应**:

```typescript
{
  error: "Rate limit exceeded",
  code: "RATE_LIMIT_EXCEEDED",
  retryAfter: 60  // 秒
}
```

**状态码**: `429`

---

## CORS配置

**允许的来源**:
- `http://localhost:3000`（开发）
- 生产域名（部署后配置）

**允许的方法**:
- `GET`
- `POST`
- `PATCH`
- `DELETE`

**允许的头**:
- `Content-Type`
- `Authorization`

---

## API版本

**当前版本**: v1.0.0

**版本策略**:
- 当前无版本化（单一版本）
- 未来可能引入版本化（如 `/api/v2/`）

---

## SDK示例

### JavaScript/TypeScript

```typescript
// 创建Session
const response = await fetch('/api/flow/session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ flowId: 'pension-application' }),
});

const { sessionId } = await response.json();

// 保存数据
await fetch('/api/flow/data', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sessionId,
    nodeId: 'identity-check',
    data: { name: '张三', idNumber: '110101199001011234' },
  }),
});

// 上传文件
const formData = new FormData();
formData.append('sessionId', sessionId);
formData.append('nodeId', 'document-upload');
formData.append('file', fileBlob);

await fetch('/api/flow/file', {
  method: 'POST',
  body: formData,
});
```

---

## API测试

使用Playwright或Postman测试API。

**Playwright示例**:

```typescript
test('should create session', async ({ request }) => {
  const response = await request.post('/api/flow/session', {
    data: { flowId: 'pension-application' },
  });

  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.sessionId).toBeDefined();
});
```

---

**更新日志**:
- **2026-04-20**: 创建API参考文档v1.0.0
```

---

### Step 4: 保存所有文档

- [ ] **保存文档文件**

```bash
# 创建文档目录（如果不存在）
mkdir -p docs

# 保存用户文档
cat > docs/user-guide.md << 'EOF'
[Paste user-guide.md content]
EOF

# 保存开发者文档
cat > docs/developer-guide.md << 'EOF'
[Paste developer-guide.md content]
EOF

# 保存API文档
cat > docs/api-reference.md << 'EOF'
[Paste api-reference.md content]
EOF
```

---

### Step 5: 更新AGENTS.md索引

- [ ] **更新AGENTS.md添加新文档索引**

在 `AGENTS.md` 的"快速查找指南"章节添加新文档索引：

```markdown
| 场景 | 推荐文档路径 |
|------|-------------|
| **用户使用指南** | docs/user-guide.md |
| **开发者文档** | docs/developer-guide.md |
| **API参考文档** | docs/api-reference.md |
```

---

### Step 6: Commit

- [ ] **提交所有文档**

```bash
git add docs/user-guide.md docs/developer-guide.md docs/api-reference.md AGENTS.md
git commit -m "docs: create comprehensive user guide, developer guide, and API reference documentation"
```

---

## 验收标准

Task 4完成验收：
- [ ] 用户文档完成
- [ ] 开发者文档完成
- [ ] API文档完成
- [ ] AGENTS.md更新完成
- [ ] 所有文档格式正确
- [ ] Git提交成功

---

## 文档清单

| 文档类型 | 文件路径 | 主要内容 |
|---------|----------|---------|
| **用户文档** | docs/user-guide.md | 系统概述、流程指南、常见问题 |
| **开发者文档** | docs/developer-guide.md | 架构说明、技术栈、模块说明、部署指南 |
| **API文档** | docs/api-reference.md | API路由、请求响应格式、错误代码 |

---

## 文档内容要点

### 用户文档要点
- [x] 系统概述和快速开始
- [x] 养老金申请流程详细步骤
- [x] 流程中断和恢复指南
- [x] 多设备同步说明
- [x] 常见问题解答（8个问题）

### 开发者文档要点
- [x] 系统架构概述
- [x] 技术栈说明
- [x] 目录结构说明
- [x] 核心模块说明（6个模块）
- [x] API路由说明
- [x] OpenUI组件开发指南
- [x] Markdown配置编写指南
- [x] 测试指南
- [x] 部署指南
- [x] 性能优化建议
- [x] 安全注意事项
- [x] 常见问题排查
- [x] 扩展开发指南

### API文档要点
- [x] API概述
- [x] Chat API（POST）
- [x] Flow Session API（POST、GET、PATCH、DELETE）
- [x] Flow Data API（POST、GET）
- [x] File Upload API（POST、GET）
- [x] 数据模型定义（4个模型）
- [x] 错误处理说明
- [x] Rate Limiting说明
- [x] CORS配置说明
- [x] SDK示例
- [x] API测试示例

---

## 下一步

完成后进入 **Task 5: 最终验收和交付**

---

## 更新日志

- **2026-04-20**: 创建Task 4详细文档（文档完善）