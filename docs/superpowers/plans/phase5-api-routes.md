# Phase 5: API路由实现 - 实施计划

> **状态**: ⏳ Pending（等待执行）
> **依赖**: Phase 4完成
> **预计用时**: 2天

---

## Phase目标

实现后端API路由，包括AI对话、流程管理、数据持久化等功能。

---

## 主要任务

### Task 1: 实现 /api/chat 路由

**目标**: AI对话API，返回流式响应

**功能设计**:
- [ ] 接收用户消息和System Prompt
- [ ] 使用Vercel AI SDK streamText()
- [ ] 集成OpenAI/Claude API
- [ ] 返回UIMessage流式响应
- [ ] 错误处理和超时控制

**文件**:
- `app/api/chat/route.ts`

**核心代码**:
```typescript
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { messages, systemPrompt } = await req.json();

  const result = streamText({
    model: openai("gpt-4"),
    system: systemPrompt,
    messages: messages,
  });

  return result.toUIMessageStreamResponse();
}
```

---

### Task 2: 实现 /api/flow/save 路由

**目标**: 保存流程数据到数据库

**功能设计**:
- [ ] 接收sessionId、nodeId、data
- [ ] 使用Prisma保存FlowData
- [ ] 更新FlowSession的currentNode
- [ ] 返回成功状态和下一步推荐
- [ ] 数据验证（使用Zod）

**文件**:
- `app/api/flow/save/route.ts`

**请求格式**:
```typescript
{
  sessionId: string;
  nodeId: string;
  data: Record<string, any>;
}
```

**响应格式**:
```typescript
{
  success: boolean;
  nextNode?: string;
  recommendation?: {
    nextNode: string;
    reason: string;
  };
}
```

---

### Task 3: 实现 /api/flow/load 路由

**目标**: 加载用户的流程状态

**功能设计**:
- [ ] 接收sessionId
- [ ] 使用Prisma查询FlowSession和FlowData
- [ ] 返回完整流程状态
- [ ] 支持包含历史数据（include flowData）

**文件**:
- `app/api/flow/load/route.ts`

**请求格式**:
```
GET /api/flow/load?sessionId={sessionId}
```

**响应格式**:
```typescript
{
  flowSession: {
    sessionId: string;
    flowId: string;
    currentNode: string;
    completedNodes: string[];
    status: string;
  };
  flowData: Array<{
    nodeId: string;
    data: any;
  }>;
}
```

---

### Task 4: 实现 /api/flow/complete 路由

**目标**: 标记流程完成

**功能设计**:
- [ ] 接收sessionId
- [ ] 更新FlowSession.status为completed
- [ ] 记录completedAt时间
- [ ] 创建FlowHistory记录（审计）
- [ ] 返回完成状态

**文件**:
- `app/api/flow/complete/route.ts`

---

### Task 5: API测试和验证

**目标**: 验证所有API路由正确性

**测试内容**:
- [ ] 测试 /api/chat 流式响应
- [ ] 测试 /api/flow/save 数据保存
- [ ] 测试 /api/flow/load 数据加载
- [ ] 测试 /api/flow/complete 流程完成
- [ ] 测试错误处理
- [ ] 测试并发请求

**测试工具**:
- 使用 Jest 或 Vitest
- 使用 mock 数据测试

---

## API路由清单

| 路由 | 方法 | 用途 | 输入 | 输出 |
|------|------|------|------|------|
| /api/chat | POST | AI对话 | messages, systemPrompt | UIMessage stream |
| /api/flow/save | POST | 保存数据 | sessionId, nodeId, data | success, nextNode |
| /api/flow/load | GET | 加载状态 | sessionId | flowSession, flowData |
| /api/flow/complete | POST | 完成流程 | sessionId | success |

---

## 技术要点

### Vercel AI SDK使用

参考 `docs/references/Vercel-AI-SDK-documentation-summary.md`:
- 使用 `streamText()` 而非原生OpenAI API
- 使用 `convertToModelMessages()` 转换消息格式
- 使用 `toUIMessageStreamResponse()` 返回流

### Prisma查询优化

- 使用 `include` 加载关联数据
- 使用事务处理多个操作
- 使用索引优化查询性能

### 数据验证

- 使用Zod schema验证输入数据
- API层验证（防御性编程）
- 返回详细的错误信息

---

## 依赖关系

**输入依赖**:
- Phase 4完成（System Prompt已生成）
- Phase 2完成（数据库查询函数已创建）
- docs/specs/workflow.md（API请求/响应格式）

**输出成果**:
- /api/chat 路由实现
- /api/flow/save 路由实现
- /api/flow/load 路由实现
- /api/flow/complete 路由实现
- API测试文件

---

## 验收标准

Phase 5完成验收：
- [ ] /api/chat 路由完成并测试通过
- [ ] /api/flow/save 路由完成并测试通过
- [ ] /api/flow/load 路由完成并测试通过
- [ ] /api/flow/complete 路由完成并测试通过
- [ ] 所有API返回正确格式
- [ ] 错误处理正确
- [ ] Git提交所有更改

---

## Git提交规划

预期commits：
1. `feat: implement /api/chat route with streaming`
2. `feat: implement /api/flow/save route`
3. `feat: implement /api/flow/load route`
4. `feat: implement /api/flow/complete route`
5. `test: add API route tests`

---

## 下一步

完成后进入 **Phase 6: 前端页面开发**

---

## 更新日志

- **2026-04-20**: 创建Phase 5实施计划文档