# 工作流程设计

> 定义完整的用户交互流程和系统内部流程

---

## OpenUI Lang语法规范

**官方定义**：OpenUI Lang是assignment statements（赋值语句），不是XML/HTML标签。

**语法格式**：

```text
identifier = Expression
```

**核心规则**（来自官方specification-v05.mdx）：
- 每行一个statement（赋值语句）
- 使用positional arguments（位置参数），不支持命名参数
- 必须定义root statement作为入口
- 组件调用格式：`ComponentName([arg1, arg2, ...])`

**正确示例**：

```text
// OpenUI Lang正确语法（赋值语句风格）
root = Stack([titleSection, formSection])
titleSection = TextContent("养老金申请", "large-heavy")
formSection = Card([identityForm, basicInfoForm])
identityForm = IdentityForm([nameField, idField])
nameField = FormControl("姓名", Input($name))
idField = FormControl("身份证号", Input($idNumber))
```

**错误示例（常见误解）**：

```xml
<!-- ✗ 错误：这是XML/HTML风格，不是OpenUI Lang -->
<IdentityForm>
  <Field name="name" label="姓名" required />
  <Field name="idNumber" label="身份证号" />
</IdentityForm>
```

**语法要点对比**：

| OpenUI Lang特性 | XML/HTML风格 | 正确性 |
|----------------|-------------|--------|
| 每行一个statement | 标签嵌套 | OpenUI Lang正确 |
| Positional arguments | Named attributes | OpenUI Lang正确 |
| `root = Stack([...])` | `<Stack>...</Stack>` | OpenUI Lang正确 |
| `FormControl("姓名", Input($name))` | `<Field label="姓名">` | OpenUI Lang正确 |

**相关文档**：
- `docs/references/openui/openui-lang/specification-v05.mdx`（完整语法规范）
- `docs/references/openui/openui-lang/renderer.mdx`（Renderer解析原理）

---

## 用户交互流程（外部视角）

### 流程概览

```
用户访问 → 对话引导 → 动态生成UI → 填写数据 → AI决策 → 流程推进 → 完成
```

### 详细步骤

#### 步骤1：用户访问流程页面

**场景**：用户打开养老金申请页面

**操作**：
- 用户访问 `/flows/pension-application`
- Next.js SSR加载页面
- 系统初始化：
  - 加载用户流程状态（如果有未完成的流程）
    - SessionId管理见 [Session管理设计](./session-management.md)
  - 初始化 OpenUI Renderer
  - 初始化 Vercel AI SDK `useChat` hook
  - 加载 System Prompt（从 OpenUI Library）

**界面显示**：
- 流程标题："养老金申请"
- 简要说明
- 聊天输入框："请输入您的需求..."

---

#### 步骤2：用户输入需求

**场景**：用户开始对话

**用户操作**：
- 用户在聊天输入框输入："我想申请养老金"

**系统处理**：
- `useChat` hook发送消息到 `/api/chat`
- 消息包含：
  - System Prompt（允许的组件列表）
  - 用户消息："我想申请养老金"

**后端处理**（`/api/chat`）：
```typescript
import { streamText, convertToModelMessages } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { messages, systemPrompt } = await req.json();

  // 转换UIMessage格式
  const modelMessages = await convertToModelMessages(messages);

  // 使用streamText
  const result = streamText({
    model: openai("gpt-4"),
    messages: [
      { role: "system", content: systemPrompt },
      ...modelMessages
    ],
    // tools: {...}  // 如果有工具
  });

  // 返回UIMessage格式的流
  return result.toUIMessageStreamResponse();
}
```

---

#### 步骤3：LLM输出OpenUI Lang

**场景**：LLM根据用户需求生成UI

**LLM输出**（流式，assignment statements格式）：
```text
root = IdentityForm([nameField, idNumberField, phoneField])
nameField = FormControl("姓名", Input($name), {required: true})
idNumberField = FormControl("身份证号", Input($idNumber), {pattern: "\\d{18}"})
phoneField = FormControl("联系电话", Input($phone))
```

**输出特点**：
- 每行一个赋值语句：`identifier = Expression`
- 使用root statement作为入口：`root = ...`
- 组件调用使用位置参数：`FormControl("姓名", Input($name))`
- Props使用对象字面量：`{pattern: "\\d{18}"}`

**注意**：这是OpenUI Lang标准语法，不是XML标签。详见"OpenUI Lang语法规范"章节。

**关键点**：
- LLM根据System Prompt知道可以使用 `IdentityForm` 组件
- 输出OpenUI Lang格式（节省token）
- 流式输出，逐步到达前端

---

#### 步骤4：OpenUI实时渲染UI

**场景**：前端渲染LLM生成的UI

**前端处理**：
```typescript
import { useChat } from 'ai/react';
import { Renderer } from '@openuidev/react-lang';
import { myLibrary } from '@/generated/flow-configs/my-library';

const {
  messages,
  input,
  handleSubmit,
  setInput,
  isLoading
} = useChat({
  api: '/api/chat',
  body: { systemPrompt }
});

// 提取最后一条助手消息的文本内容
const lastAssistantMessage = messages.filter(m => m.role === "assistant").pop();
const textContent = lastAssistantMessage?.parts
  ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
  ?.map((p) => p.text)
  ?.join("") || "";

// 渲染UI
<Renderer
  response={textContent}
  library={myLibrary}
  isStreaming={isLoading}
  onAction={(event) => {
    if (event.humanFriendlyMessage) {
      setInput(event.humanFriendlyMessage);
      handleSubmit(new Event('submit'));
    }
  }}
/>
```

**渲染过程**：
- OpenUI解析器解析OpenUI Lang流
- 映射到 React 组件（基于Shadcn UI）
- 实时渲染表单：
  - 姓名输入框（必填）
  - 身份证号输入框（18位验证）
  - 联系电话输入框（可选）

**界面显示**：
- 左侧：聊天对话历史
- 右侧：动态生成的表单
- 提示："请填写以下信息完成身份验证"

---

#### 步骤5：用户填写数据

**场景**：用户填写身份验证表单

**用户操作**：
- 姓名输入："张三"
- 身份证号输入："320102199001011234"
- 联系电话输入："13800138000"（可选）
- 点击"下一步"

**实时验证**：
```typescript
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(identitySchema)
});
```

**验证过程**：
- Zod实时验证字段：
  - 姓名：长度>=2 ✅
  - 身份证号：18位数字 ✅
  - 联系电话：11位数字 ✅
- 如果验证失败，显示错误提示
- 如果验证成功，启用"下一步"按钮

---

#### 步骤6：数据提交和保存

**场景**：用户提交身份验证数据

**前端处理**：
```typescript
handleSubmit((data) => {
  // 发送到后端保存
  fetch('/api/flow/save', {
    method: 'POST',
    body: JSON.stringify({
      nodeId: 'identity-verification',
      data: data
    })
  });
});
```

**后端处理**（`/api/flow/save`）：
```typescript
export async function POST(req: Request) {
  const { nodeId, data } = await req.json();

  // 保存到数据库
  await db.flowData.update({
    where: { sessionId: getSessionId() },
    data: {
      currentNode: nodeId,
      completedNodes: { push: nodeId },
      data: { ...data }
    }
  });

  return NextResponse.json({ success: true });
}
```

**数据库保存**：
- 保存用户填写的数据
- 记录当前节点和已完成节点
- 更新流程状态

---

#### 步骤7：AI决策下一步

**场景**：系统根据用户数据决定下一步

**后端计算**：
```typescript
// 从身份证号提取年龄
const idNumber = data.idNumber;
const birthDate = extractBirthDate(idNumber); // 1990-01-01
const age = calculateAge(birthDate); // 36岁

// 根据规则判断
if (age >= 60) {
  nextNode = 'basic-info'; // 基本信息
} else {
  nextNode = 'special-review'; // 特殊审核
}

// 调用AI辅助判断
const aiRecommendation = await callAI({
  context: `用户年龄${age}岁，不符合标准申请条件（60岁）`,
  options: ['基本信息', '特殊审核', '终止流程']
});

// AI返回推荐路径
// 如果age<60，AI推荐："特殊审核，请提供特殊情况证明"
```

**AI决策辅助**：
- 使用 Vercel AI SDK调用Claude/OpenAI
- 输入用户数据和上下文
- AI输出路径推荐和说明

---

#### 步骤8：流程推进，动态生成新UI

**场景**：系统推进到下一个节点

**前端处理**：
- 接收后端返回的下一步信息
- 如果 `nextNode === 'special-review'`，提示用户：
  > "您的年龄不符合标准申请条件（60岁），需提供特殊情况证明。是否继续申请？"

- 用户确认："是，继续申请"

- 前端发送新消息到 `/api/chat`：
  > "用户年龄36岁，需特殊审核，请生成特殊审核表单"

**LLM输出**（assignment statements格式）：
```text
root = SpecialReviewForm([reasonField, proofField])
reasonField = FormControl("申请理由", TextArea($reason), {required: true})
proofField = FormControl("特殊情况证明", FileUpload($proof), {required: true})
```

**OpenUI渲染**：
- 渲染特殊审核表单
- 申请理由文本域（必填，至少100字）
- 特殊情况证明文件上传（必填）

---

#### 步骤9：用户填写特殊审核信息

**场景**：用户填写特殊审核表单

**用户操作**：
- 申请理由："因病提前退休，已获得医院证明..."
- 上传特殊情况证明文件（PDF）

**验证**：
- 申请理由长度检查（>=100字）
- 文件类型检查（pdf/jpg/png）
- 文件大小检查（<=5MB）

**数据保存**：
- 提交到 `/api/flow/save`
- 保存申请理由和证明文件URL

---

#### 步骤10：AI判断是否符合特殊条件

**场景**：AI分析用户提供的材料

**后端AI判断**：
```typescript
const aiJudgment = await callAI({
  task: '判断是否符合特殊条件',
  data: {
    reason: '因病提前退休...',
    proof: '医院诊断证明.pdf'
  },
  criteria: [
    '是否有医院证明',
    '是否符合提前退休条件',
    '材料是否真实有效'
  ]
});

// AI返回判断结果
aiJudgment.result = '符合';
aiJudgment.explanation = '用户提供了医院诊断证明，符合因病提前退休条件';
```

**结果处理**：
- 如果符合：下一步 → 材料上传
- 如果不符合：流程终止，提示用户

---

#### 步骤11：材料上传

**场景**：用户上传申请材料

**LLM输出**（assignment statements格式）：
```text
root = FileUploader([hint, requiredList, uploadField])
hint = TextContent("请上传以下必需材料：")
requiredList = List([
  TextContent("身份证复印件"),
  TextContent("户口本复印件"),
  TextContent("养老保险缴费证明")
])
uploadField = FileUpload($files, {maxFiles: 10, maxSize: "5MB"})
```

**用户操作**：
- 上传身份证复印件（PDF）
- 上传户口本复印件（PDF）
- 上传养老保险缴费证明（PDF）

**验证**：
- 文件类型、大小、数量检查
- AI辅助判断必需材料是否齐全

---

#### 步骤12：提交审核

**场景**：用户确认并提交

**LLM输出**（assignment statements格式）：
```text
root = SubmitConfirmation([summary, submitButton])
summary = Summary([
  TextContent("姓名：张三"),
  TextContent("身份证号：320102199001011234"),
  TextContent("年龄：36岁"),
  TextContent("申请理由：因病提前退休"),
  TextContent("上传材料：3个文件")
])
submitButton = Button("确认提交", {action: "submit"})
```

**用户操作**：
- 审阅所有信息
- 点击"确认提交"

**系统处理**：
- 数据提交到后端审核系统
- 生成申请编号（如：`PA-2026-00001`）
- 标记流程状态为 `completed`
- 显示完成页面

---

#### 步骤13：流程完成

**场景**：显示流程完成信息

**界面显示**：
- 申请编号：PA-2026-00001
- 提交时间：2026-04-18 10:30
- 说明："您的申请已提交，将在3个工作日内审核完成"
- 操作：
  - 查看申请详情
  - 返回首页
  - 查看历史记录

---

## 系统内部流程（技术视角）

### 初始化流程

```
┌────────────────────────────────────────────────────────┐
│ 1. 构建时Markdown解析（一次性）                           │
│    - 扫描 flows/*.md                                     │
│    - 解析Markdown配置                                     │
│    - 生成TypeScript模块文件                               │
│    - 输出到 generated/flow-configs/                       │
│    - 包含：Library配置、Zod Schema、System Prompt         │
└────────────────────────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────┐
│ 2. Next.js启动                                           │
│    - 加载环境变量                                         │
│    - 初始化API Routes                                     │
│    - 前端导入生成的配置文件                                │
└────────────────────────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────┐
│ 3. 用户访问页面                                           │
│    - SSR加载用户流程状态（如果有）                          │
│    - 前端静态导入配置：                                     │
│      import config from '@/generated/flow-configs/...'   │
│    - 初始化OpenUI Renderer                                │
│    - 初始化useChat hook                                   │
│    - 初始化数据库连接                                      │
└────────────────────────────────────────────────────────┘
```

---

### 对话处理流程

```
用户输入 → useChat → POST /api/chat → LLM调用 → 流式响应 → OpenUI Renderer
```

**详细流程**：

1. **用户输入**：
```typescript
const { handleSubmit } = useChat({ api: '/api/chat' });
handleSubmit();
```

2. **发送到后端**：
```typescript
POST /api/chat
{
  "messages": [{ "role": "user", "content": "我想申请养老金" }],
  "systemPrompt": "你可以使用IdentityForm、FileUploader..."
}
```

3. **后端调用LLM**：
```typescript
const result = streamText({
  model: openai("gpt-4"),
  system: systemPrompt,
  messages: modelMessages,
});

return result.toUIMessageStreamResponse();
```

4. **流式响应**：
```typescript
// 返回UIMessage格式的流
{
  role: "assistant",
  parts: [{ type: "text", text: "root = IdentityForm([...])..." }]
}
```

5. **前端接收流**：
```typescript
const { messages } = useChat();
// messages数组自动更新，包含流式内容
```

6. **OpenUI渲染**：
```typescript
const textContent = message.parts
  .filter((p): p is { type: "text"; text: string } => p.type === "text")
  .map((p) => p.text)
  .join("");

<Renderer
  response={textContent}
  library={library}
  isStreaming={isLoading}
  onAction={handleAction}
/>
```

---

### OpenUI Lang数据绑定

**用户输入绑定**：

```text
root = IdentityForm([nameInput, idInput])
nameInput = FormControl("姓名", Input($name))        # ← $name绑定到用户输入变量
idInput = FormControl("身份证号", Input($idNumber))  # ← $idNumber绑定到用户输入变量
```

**变量作用域**：
- `$`符号表示用户输入变量
- Renderer自动提取变量值，通过`onAction`回调返回
- API收到用户提交后，将变量值存储到Session.data

---

### 数据同步流程

```
用户填写 → Zod验证 → 提交 → POST /api/flow/save → Database → 返回成功
```

**详细流程**：

1. **前端验证**：
```typescript
const { handleSubmit } = useForm({
  resolver: zodResolver(schema)
});

handleSubmit((data) => {
  // data已通过Zod验证
});
```

2. **提交到后端**：
```typescript
fetch('/api/flow/save', {
  method: 'POST',
  body: JSON.stringify({
    sessionId: getSessionId(),
    nodeId: 'identity-verification',
    data: {
      name: '张三',
      idNumber: '320102199001011234'
    }
  })
});
```

3. **后端保存**：
```typescript
await db.flowData.update({
  where: { sessionId },
  data: {
    currentNode: 'basic-info',
    completedNodes: { push: 'identity-verification' },
    data: {
      identity: {
        name: '张三',
        idNumber: '320102199001011234'
      }
    },
    updatedAt: new Date()
  }
});
```

4. **返回成功**：
```typescript
return NextResponse.json({
  success: true,
  nextNode: 'basic-info',
  message: '身份验证完成'
});
```

---

### AI决策流程

```
数据提交 → 规则计算 → AI调用 → 获取推荐 → 返回前端 → 用户确认
```

**详细流程**：

1. **规则计算**：
```typescript
// 从身份证号提取年龄
const age = calculateAge(data.idNumber);

// 简单规则判断
if (age >= 60) {
  nextNode = 'basic-info';
} else {
  // 需AI辅助判断
  callAIDecision();
}
```

2. **AI调用**（复杂情况）：
```typescript
const aiResponse = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [
    { role: 'system', content: '你是一个养老金申请审核助手...' },
    { role: 'user', content: `用户${age}岁申请养老金，提供了${reason}，判断是否符合条件` }
  ]
});

const recommendation = parseAIResponse(aiResponse);
```

3. **返回前端**：
```typescript
return NextResponse.json({
  needConfirmation: true,
  recommendation: {
    nextNode: 'special-review',
    reason: '年龄不符合标准条件，需提供特殊情况证明',
    confidence: 0.85
  }
});
```

4. **用户确认**：
- 前端显示AI推荐
- 用户选择：接受推荐 或 手动选择路径

---

### 中断后继续流程

```
用户访问 → 检查未完成流程 → SSR加载状态 → 渲染当前节点 → 继续填写
```

**详细流程**：

1. **检查未完成流程**：
```typescript
export async function getServerSideProps(context) {
  const sessionId = context.req.cookies.sessionId;

  const flowData = await db.flowData.findFirst({
    where: {
      sessionId,
      status: 'in-progress'
    },
    orderBy: { updatedAt: 'desc' }
  });

  return {
    props: {
      flowData: flowData || null
    }
  };
}
```

2. **SSR加载状态**：
```typescript
// 前端接收flowData
const { flowData } = props;

if (flowData) {
  // 用户有未完成流程
  currentNode = flowData.currentNode;
  completedNodes = flowData.completedNodes;
  savedData = flowData.data;
}
```

3. **渲染当前节点**：
```typescript
// 提示用户
<div>
  <p>您有未完成的流程：养老金申请</p>
  <p>当前节点：{currentNode}</p>
  <Button onClick={continueFlow}>继续填写</Button>
</div>
```

4. **继续填写**：
- 用户点击"继续填写"
- 系统加载已保存的数据
- 渲染当前节点的表单
- 用户继续流程

---

## 异常处理流程

### 验证失败

**场景**：用户填写数据不符合规则

**处理流程**：
1. Zod实时验证失败
2. 显示错误提示（红色边框 + 错误消息）
3. 禁用提交按钮
4. 用户修正数据
5. 验证成功，启用提交

### OpenUI Lang解析错误处理

**错误来源**：Renderer解析LLM输出的OpenUI Lang时发现错误。

**错误类型**（官方定义）：
- `unknown-component`：组件未定义
- `missing-required`：缺少必填props
- `parse-failed`：无法找到root
- `parse-exception`：语法错误

**处理流程**：

1. **错误捕获**：Renderer.onError回调触发
2. **错误格式化**：API将错误转换为清晰消息
3. **LLM自纠错**：发送错误消息给LLM，请求修正
4. **重试渲染**：LLM重新输出，Renderer重新渲染
5. **循环限制**：最多3轮自纠错，避免无限循环
6. **用户提示**：超过限制后显示友好错误提示

**代码示例**（API Route实现）：

```typescript
// app/api/chat/route.ts
import { OpenUIError } from "@openuidev/react-ui";

let retryCount = 0;
const MAX_RETRIES = 3;

function handleOpenUIErrors(errors: OpenUIError[]) {
  if (errors.length === 0) return;

  if (retryCount >= MAX_RETRIES) {
    // 超过限制，返回友好提示
    return {
      role: "assistant",
      content: "抱歉，系统遇到了技术问题，请稍后重试或联系客服。"
    };
  }

  retryCount++;

  // 格式化错误消息
  const errorMsg = errors.map((e) =>
    `[${e.source}] ${e.statementId ? `"${e.statementId}": ` : ""}${e.message}`
  ).join("\n\n");

  // 发送给LLM进行自纠错
  return {
    role: "user",
    content: `Fix these errors in your OpenUI Lang output:\n\n${errorMsg}`
  };
}
```

**用户体验设计**：
- 自纠错期间不显示错误给用户（避免干扰）
- 超过限制后显示友好提示："遇到技术问题，请稍后重试"
- 不暴露技术细节给用户（如OpenUI Lang错误码）
- 记录错误到日志系统（用于调试和改进Prompt）

**相关文档**：`docs/architecture/tech-stack.md` → "Renderer错误处理"

### LLM输出格式错误

**场景**：LLM输出不符合OpenUI Lang格式

**处理流程**：
1. OpenUI解析器捕获错误
2. 显示fallback界面（纯文本显示）
3. 提示用户："系统生成界面失败，请重新尝试"
4. 用户重新输入
5. LLM重新输出

### 网络错误

**场景**：API调用失败

**处理流程**：
1. 捕获网络错误
2. 显示错误提示："网络错误，请检查网络连接"
3. 提供重试按钮
4. 本地缓存数据（localStorage备份）
5. 用户点击重试，重新提交

### 数据库错误

**场景**：数据库保存失败

**处理流程**：
1. 后端捕获数据库错误
2. 返回错误响应
3. 前端显示："保存失败，请重试"
4. 数据已在本地缓存，不会丢失
5. 用户重试，重新保存

---

## 性能优化流程

### 流式渲染优化

- OpenUI Renderer随LLM流逐步渲染
- 用户立即看到部分UI，体验流畅
- 不需要等待完整响应

### 本地缓存优化

- localStorage缓存用户数据
- 网络错误时数据不丢失
- 减少API调用次数

### CDN缓存优化

- Markdown配置文件CDN缓存
- OpenUI Library缓存到内存
- System Prompt只生成一次

---

## 更新日志

- **2026-04-18**：创建本文档，定义完整工作流程