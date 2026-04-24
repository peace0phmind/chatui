# 红利领取流程AI意图解析规则

> 本文档定义红利领取流程的AI意图解析实现要点、模板变量替换和上下文管理规则。

---

## 1. 意图解析实现

### 1.1 核心技术

**技术栈**：使用Vercel AI SDK的`useChat` hook + OpenAI/Anthropic API

### 1.2 实现策略

**三层解析策略**：

1. **正则匹配优先**：对于明确意图（如"全额领取"、"领取5000元"),使用正则匹配快速识别
2. **AI理解兜底**：对于模糊意图（如"我想取一部分钱"),调用AI API理解用户意图
3. **意图验证机制**：AI解析意图后，通过确认对话让用户确认是否正确

### 1.3 意图解析函数实现

```typescript
interface IntentResult {
  action: string;
  params: Record<string, any>;
  response?: string;
}

async function parseUserIntent(userMessage: string, currentNode: string): Promise<IntentResult> {
  // 1. 正则匹配（快速）
  const currentNodeConfig = getNodeConfig(currentNode);
  const regexIntents = currentNodeConfig.aiConfig.intents;
  
  for (const intent of regexIntents) {
    const match = userMessage.match(new RegExp(intent.pattern, 'i'));
    if (match) {
      return {
        action: intent.action,
        params: extractParams(match, intent.params),
        response: intent.response
      };
    }
  }
  
  // 2. AI理解（兜底）
  const aiIntent = await callAIForIntentParsing(userMessage, currentNode);
  return aiIntent;
}
```

### 1.4 参数提取函数

```typescript
function extractParams(match: RegExpMatchArray, paramConfig: Record<string, string>): Record<string, any> {
  const params: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(paramConfig)) {
    // $1, $2, $3... 代表正则匹配组
    if (value.startsWith('$')) {
      const groupIndex = parseInt(value.slice(1));
      params[key] = match[groupIndex];
    } else {
      params[key] = value;
    }
  }
  
  return params;
}
```

---

## 2. AI对话模板变量替换

### 2.1 模板变量列表

| 变量名 | 数据来源 | 格式化方式 |
|-------|---------|-----------|
| `{withdrawAmount}` | Session.nodeData.amount-confirmation | 货币格式 ¥X,XXX.XX |
| `{availableAmount}` | Session.nodeData.welcome-policy-query | 货币格式 ¥X,XXX.XX |
| `{remainingAmount}` | 派生计算 | 货币格式 ¥X,XXX.XX |
| `{bankName}` | Session.nodeData.bank-account-selection | 直接显示 |
| `{cardNumberMasked}` | Session.nodeData.bank-account-selection | 后4位显示 |
| `{policyNo}` | Session.nodeData.welcome-policy-query | 直接显示 |
| `{productName}` | Session.nodeData.welcome-policy-query | 直接显示 |
| `{estimatedArrival}` | 固定值 | 直接显示 |
| `{applicationNo}` | Session.nodeData.application-result | 直接显示 |

### 2.2 模板替换机制

```typescript
function fillTemplate(template: string, session: DividendSession): string {
  const variables = extractTemplateVariables(template);
  let filled = template;
  
  for (const varName of variables) {
    const value = getValueFromSession(varName, session);
    filled = filled.replace(`{${varName}}`, formatValue(varName, value));
  }
  
  return filled;
}

function extractTemplateVariables(template: string): string[] {
  const regex = /\{(\w+)\}/g;
  const variables: string[] = [];
  let match;
  
  while ((match = regex.exec(template)) !== null) {
    variables.push(match[1]);
  }
  
  return variables;
}

function getValueFromSession(varName: string, session: DividendSession): any {
  // 根据变量名从Session中提取值
  const mapping: Record<string, () => any> = {
    withdrawAmount: () => session.nodeData['amount-confirmation']?.withdrawAmount,
    availableAmount: () => session.nodeData['welcome-policy-query']?.availableAmount,
    bankName: () => session.nodeData['bank-account-selection']?.selectedBankCard?.bankName 
      || session.nodeData['bank-account-selection']?.newBankCard?.bankName,
    // ... 其他变量映射
  };
  
  return mapping[varName]?.() || null;
}

function formatValue(varName: string, value: any): string {
  // 货币格式化
  if (['withdrawAmount', 'availableAmount', 'remainingAmount'].includes(varName)) {
    return `¥${(value as number).toFixed(2)}`;
  }
  
  // 银行卡号脱敏
  if (varName === 'cardNumberMasked') {
    return (value as string).slice(-4);
  }
  
  // 默认直接显示
  return String(value);
}
```

---

## 3. AI上下文管理

### 3.1 上下文内容

传递给AI的上下文包含：

| 上下文项 | 内容 | 作用 |
|---------|------|------|
| 当前节点信息 | 节点ID、节点名称、节点配置 | AI理解当前场景 |
| Session数据 | 已完成的节点数据 | AI引用用户已输入信息 |
| 对话历史 | 最近10轮对话 | AI理解对话上下文 |
| 可用快捷选项列表 | 当前节点的快捷选项 | AI推荐快捷路径 |

### 3.2 上下文结构

```typescript
interface AIContext {
  currentNode: {
    id: string;
    name: string;
    config: NodeConfig;
  };
  
  sessionData: {
    completedNodes: string[];
    nodeData: Partial<DividendSession['nodeData']>;
  };
  
  conversationHistory: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  
  availableOptions: Array<{
    label: string;
    action: string;
  }>;
}
```

### 3.3 上下文长度控制

| 控制策略 | 说明 |
|---------|------|
| 限制对话历史长度 | 只传递最近10轮对话 |
| Prompt Caching | 使用Vercel AI SDK的prompt caching减少重复内容 |
| 精简Session数据 | 只传递必要字段，不传递完整Session |
| 压缩节点配置 | 只传递意图解析规则，不传递完整节点配置 |

### 3.4 上下文构建函数

```typescript
function buildAIContext(session: DividendSession, currentNodeId: string): AIContext {
  const nodeConfig = getNodeConfig(currentNodeId);
  
  return {
    currentNode: {
      id: currentNodeId,
      name: nodeConfig.name,
      config: {
        aiConfig: nodeConfig.aiConfig  // 只传递AI配置
      }
    },
    
    sessionData: {
      completedNodes: session.nodeHistory,
      nodeData: filterRelevantNodeData(session.nodeData, currentNodeId)
    },
    
    conversationHistory: session.conversationHistory.slice(-10),  // 最近10轮
    
    availableOptions: nodeConfig.quickOptions.map(opt => ({
      label: opt.label,
      action: opt.action
    }))
  };
}
```

---

## 4. 意图解析示例

### 4.1 明确意图解析（正则匹配）

用户输入："领取5000元"

```typescript
// 节点2配置中的意图规则
{
  "intents": [
    {
      "pattern": "领取(\d+)元|取(\d+)元|领取金额(\d+)",
      "action": "setWithdrawAmount",
      "params": { "amount": "$1" }
    }
  ]
}

// 解析结果
{
  action: "setWithdrawAmount",
  params: { "amount": "5000" }
}
```

### 4.2 模糊意图解析（AI理解）

用户输入："我想取一部分钱"

```typescript
// AI调用请求
const aiResponse = await callAIForIntentParsing("我想取一部分钱", "amount-confirmation");

// AI返回结果
{
  action: "setWithdrawAmount",
  params: { "amount": "partial" },
  needsConfirmation: true,
  confirmationMessage: "您想领取多少金额呢？请告诉我具体数额。"
}
```

### 4.3 意图确认机制

```typescript
async function handleIntentWithConfirmation(
  intent: IntentResult, 
  session: DividendSession
): Promise<string> {
  if (intent.needsConfirmation) {
    // 返回确认消息
    return intent.confirmationMessage;
  }
  
  // 执行意图动作
  await executeIntentAction(intent.action, intent.params, session);
  
  // 返回响应消息
  return intent.response || fillTemplate(getSuccessMessage(intent.action), session);
}
```

---

## 5. 意图动作执行

### 5.1 意图动作映射

| 动作名称 | 触发节点 | 执行内容 |
|---------|---------|---------|
| `setWithdrawAmount` | 节点2 | 设置领取金额，验证后保存 |
| `selectAllAmount` | 节点2 | 设置金额为可领取金额全部 |
| `selectBankCard` | 节点3 | 选择已有银行卡 |
| `addNewBankCard` | 节点3 | 添加新银行卡 |
| `confirmInformation` | 节点4 | 确认信息无误 |
| `selectVerifyMethod` | 节点5 | 选择验证方式 |
| `submitVerifyCode` | 节点5 | 提交验证码 |
| `resendSmsCode` | 节点5 | 重发验证码 |

### 5.2 动作执行函数

```typescript
async function executeIntentAction(
  action: string, 
  params: Record<string, any>, 
  session: DividendSession
): Promise<void> {
  const actionHandlers: Record<string, ActionHandler> = {
    setWithdrawAmount: async (params, session) => {
      const amount = parseFloat(params.amount);
      const validation = validateWithdrawAmount(amount, session.nodeData['welcome-policy-query']?.availableAmount);
      if (!validation.valid) throw new Error(validation.error);
      
      session.nodeData['amount-confirmation'] = {
        withdrawAmount: amount,
        remainingAmount: calculateRemainingAmount(session.nodeData['welcome-policy-query']?.availableAmount, amount),
        completedAt: new Date()
      };
    },
    
    // ... 其他动作处理器
  };
  
  const handler = actionHandlers[action];
  if (!handler) throw new Error(`未知的意图动作: ${action}`);
  
  await handler(params, session);
}
```

---

## 6. 与pension-application对比

| 维度 | pension-application | dividend-application |
|------|--------------------|--------------------|
| AI对话处理 | 无AI对话，纯表单交互 | 混合模式（表单 + AI对话） |
| 意图解析配置 | 无 | 每个节点新增"AI对话配置"部分 |
| 意图解析规则文件 | 无 | 新增ai-intent-parsing.md文件 |
| 模板变量替换 | 无 | 新增模板变量替换机制 |
| AI上下文管理 | 无 | 新增AI上下文管理规则 |

---

**文档版本**：v1.0
**创建日期**：2026-04-24
**最后更新**：2026-04-24