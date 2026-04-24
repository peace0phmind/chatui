# 红利领取流程（Dividend Application）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现完整的红利领取流程，包含6个节点，支持表单快捷选项和AI自然语言对话的混合交互模式。

**Architecture:** 采用Markdown配置驱动的流程架构，通过OpenUI组件渲染节点，使用Vercel AI SDK处理自然语言对话，PostgreSQL + Prisma管理Session数据，实现纯线性流程路由。

**Tech Stack:** Bun + Next.js 16.2.4 + React 19.2.4 + OpenUI + Vercel AI SDK + PostgreSQL + Prisma + TypeScript

---

## 实施阶段总览

**总计**: 5个阶段，15个工作日

1. **Phase 1**: Skill配置文件撰写（2天）
2. **Phase 2**: 核心库函数开发（3天）
3. **Phase 3**: OpenUI组件开发（5天）
4. **Phase 4**: API路由和页面集成（3天）
5. **Phase 5**: 测试和验收（2天）

---

## Phase 1: Skill配置文件撰写

### Task 1: 创建Skill目录结构

**Files:**
- Create: `flows/dividend-application/SKILL.md`
- Create: `flows/dividend-application/README.md`
- Create: `flows/dividend-application/assets/ui/.gitkeep`
- Create: `flows/dividend-application/references/.gitkeep`

- [ ] **Step 1: 创建目录结构**

```bash
mkdir -p flows/dividend-application/assets/ui
mkdir -p flows/dividend-application/references
touch flows/dividend-application/assets/ui/.gitkeep
touch flows/dividend-application/references/.gitkeep
```

- [ ] **Step 2: 创建SKILL.md模板**

创建文件: `flows/dividend-application/SKILL.md`

```markdown
# Dividend Application Flow Skill

## 概述
红利领取流程技能，指导保单持有人完成红利领取申请。

## 流程特性
- 6个节点，纯线性流程
- 混合交互模式（表单快捷选项 + AI自然语言对话）
- 技术栈：OpenUI + Vercel AI SDK + PostgreSQL

## 节点列表
1. welcome-policy-query - 欢迎与保单查询
2. amount-confirmation - 领取金额确认
3. bank-account-selection - 收款账户选择
4. information-confirmation - 信息确认
5. identity-verification - 身份验证
6. application-result - 申请结果

## 使用方式
待实施完成后补充...
```

- [ ] **Step 3: 创建README.md模板**

创建文件: `flows/dividend-application/README.md`

```markdown
# 红利领取流程使用说明

## 流程介绍
本流程用于指导保单持有人完成红利领取申请，通过自然对话和表单节点混合交互方式收集必要信息并完成身份验证。

## 快速开始
待实施完成后补充...

## 配置文件
- `assets/ui/*.md` - 节点配置文件（6个）
- `references/*.md` - 参考规则文件（4个）

## 开发者指南
待实施完成后补充...
```

- [ ] **Step 4: 验证目录结构**

```bash
ls -R flows/dividend-application/
```

Expected output:
```
flows/dividend-application/:
SKILL.md README.md assets references

flows/dividend-application/assets:
ui

flows/dividend-application/assets/ui:
.gitkeep

flows/dividend-application/references:
.gitkeep
```

- [ ] **Step 5: 提交基础结构**

```bash
git add flows/dividend-application/
git commit -m "feat(dividend-application): create skill directory structure"
```

---

### Task 2: 撰写节点1配置文件（welcome-policy-query.md）

**Files:**
- Create: `flows/dividend-application/assets/ui/welcome-policy-query.md`

- [ ] **Step 1: 撰写节点配置**

创建文件: `flows/dividend-application/assets/ui/welcome-policy-query.md`

```markdown
# Node: 欢迎与保单查询（welcome-policy-query）

**节点ID**: `welcome-policy-query`
**节点名称**: 欢迎与保单查询
**组件名称**: `WelcomePolicyQuery`
**执行顺序**: 第1个节点

---

## 字段定义

本节点无用户输入字段。

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 保单号 | `policyNo` | API查询 `/edor/listPolicy` | 显示完整保单号 |
| 产品名称 | `productName` | API查询 | 保单对应的产品名称 |
| 可领取金额 | `availableAmount` | API查询 | 格式化为货币（¥12,345.67） |
| 保单状态 | `policyStatus` | API查询 | 显示为"有效"（绿色状态指示） |

---

## 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 红利领取 | `routeTo('amount-confirmation')` | 进入领取金额确认节点 |
| 查看明细 | `showPolicyDetail()` | 弹窗显示保单详细信息 |
| 取消 | `terminateFlow()` | 终止流程，返回首页 |

---

## AI对话配置

### 节点引导对话

```json
{
  "welcomeMessage": "您好！我是您的保单服务助手。请问有什么可以帮您？",
  "queryingMessage": "好的，我来帮您办理红利领取。正在为您查询可领取的保单..."
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "红利领取|领取红利|取红利|红利",
      "action": "routeTo",
      "params": { "nodeId": "amount-confirmation" }
    },
    {
      "pattern": "查看明细|明细|详情",
      "action": "showPolicyDetail"
    },
    {
      "pattern": "取消|不领取|退出",
      "action": "terminateFlow"
    }
  ],
  "fallbackResponse": "抱歉，我没有理解您的意思。您可以点击快捷选项，或告诉我您想办理的业务。"
}
```

---

## 节点规则

1. **API调用时机**: 节点加载时自动调用 `/edor/listPolicy` 接口
2. **保单查询条件**: 根据当前登录用户的身份信息查询
3. **保单状态验证**: 只有状态为"有效"的保单才显示，否则提示"无可领取保单"

---

## 下一步路由

**固定路由**: 路由到 `amount-confirmation` 节点
```

- [ ] **Step 2: 验证文件格式**

```bash
cat flows/dividend-application/assets/ui/welcome-policy-query.md
```

Expected: 文件包含所有必要部分（字段定义、显示信息、快捷选项、AI对话配置、节点规则、路由）

- [ ] **Step 3: 提交节点配置**

```bash
git add flows/dividend-application/assets/ui/welcome-policy-query.md
git commit -m "feat(dividend-application): add welcome-policy-query node config"
```

---

### Task 3: 撰写节点2配置文件（amount-confirmation.md）

**Files:**
- Create: `flows/dividend-application/assets/ui/amount-confirmation.md`

- [ ] **Step 1: 撰写节点配置**

创建文件: `flows/dividend-application/assets/ui/amount-confirmation.md`

```markdown
# Node: 领取金额确认（amount-confirmation）

**节点ID**: `amount-confirmation`
**节点名称**: 领取金额确认
**组件名称**: `AmountConfirmation`
**执行顺序**: 第2个节点

---

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `withdrawAmount` | number | 是 | > 0, <= availableAmount, 精度2位小数 | 用户领取金额 |

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 可领取金额 | `availableAmount` | Session（节点1） | 从节点1传递过来 |
| 全额领取金额 | `fullAmount` | Session（节点1） | 显示在快捷选项中 |
| 部分领取后剩余 | `remainingAmount` | 计算字段 | availableAmount - withdrawAmount |

---

## 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 全额领取 ¥{availableAmount} | `fillAmount(availableAmount)` | 自动填充全额，跳转到节点3 |
| 部分领取 | `showAmountInput()` | 显示金额输入框，等待用户输入 |
| 重新选择 | `routeBack('welcome-policy-query')` | 返回节点1，重新选择保单 |

---

## AI对话配置

### 节点引导对话

```json
{
  "message": "好的！本次可领取金额为 ¥{availableAmount}。请问您想领取多少？"
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "全额领取|全部领取|都领取|全部取",
      "action": "fillAmount",
      "params": { "amount": "availableAmount" }
    },
    {
      "pattern": "领取(\\d+(\\.\\d{1,2})?)元|取(\\d+(\\.\\d{1,2})?)|(\\d+(\\.\\d{1,2})?)元",
      "action": "fillAmount",
      "params": { "amount": "$1" }
    },
    {
      "pattern": "部分领取|部分取",
      "action": "showAmountInput",
      "response": "请输入您想领取的金额（单位：元）"
    }
  ],
  "fallbackResponse": "请告诉我您想领取的金额，或者点击快捷选项。"
}
```

### 确认对话模板

```json
{
  "messageTemplate": "好的，您本次领取金额为 ¥{withdrawAmount}。✅ 领取后剩余：¥{remainingAmount}。请确认领取方式 👇"
}
```

---

## 节点规则

1. **金额计算**: 部分领取后剩余金额实时计算（availableAmount - withdrawAmount）
2. **金额验证**: 领取金额不能超过可领取金额，不能为0或负数
3. **精度处理**: 金额保留2位小数

---

## 下一步路由

**固定路由**: 路由到 `bank-account-selection` 节点
```

- [ ] **Step 2: 提交节点配置**

```bash
git add flows/dividend-application/assets/ui/amount-confirmation.md
git commit -m "feat(dividend-application): add amount-confirmation node config"
```

---

### Task 4: 撰写节点3配置文件（bank-account-selection.md）

**Files:**
- Create: `flows/dividend-application/assets/ui/bank-account-selection.md`
- Reference: `docs/superpowers/specs/2026-04-24-dividend-application-skill-design.md` (第273-385行)

- [ ] **Step 1: 读取设计文档节点定义**

使用Read工具读取设计文档3.4节（节点3：收款账户选择）的完整内容：

```bash
Read docs/superpowers/specs/2026-04-24-dividend-application-skill-design.md (lines 273-385)
```

- [ ] **Step 2: 撰写节点配置**

创建文件: `flows/dividend-application/assets/ui/bank-account-selection.md`

将设计文档第273-385行（节点3定义）完整复制到文件中，格式为：
```markdown
# Node: 收款账户选择（bank-account-selection）

**节点ID**: `bank-account-selection`
**节点名称**: 收款账户选择
**组件名称**: `BankAccountSelection`
**执行顺序**: 第3个节点

---

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `withdrawMethod` | string | 是 | enum: ['bankCard', 'universalAccount'] | 领取方式 |
| `selectedBankCard` | string | 条件必填 | 如果withdrawMethod='bankCard'则必填 | 选中的银行卡ID |
| `newBankCard` | object | 条件必填 | 如果选择添加新卡则必填 | 新银行卡信息 |

**newBankCard对象结构**:
- `bankName`：银行名称（string）
- `cardNumber`：银行卡号（string，16-19位数字）
- `accountName`：户名（string）

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 已有银行卡列表 | `bankCards[]` | API查询 `/common/existBankInfoList` | 银行卡卡片列表 |
| 领取方式选项 | - | 固定选项 | 显示：银行卡收款 / 万能账户 |

**bankCards数组元素结构**:
- `bankCardId`：银行卡ID
- `bankName`：银行名称（如"工商银行"）
- `cardNumberMasked`：卡号掩码（如"****1234"）
- `accountName`：户名

---

## 快捷选项定义

**领取方式选项**:

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 银行卡收款 | `selectWithdrawMethod('bankCard')` | 显示已有银行卡列表 |
| 万能账户 | `selectWithdrawMethod('universalAccount')` | 跳过银行卡选择，直接路由到节点4 |

**银行卡操作选项**:

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 使用这张卡 | `selectBankCard(bankCardId)` | 选中当前银行卡，路由到节点4 |
| 添加新卡 | `showAddNewCardForm()` | 显示添加新卡表单 |
| 换一张 | `showOtherBankCards()` | 显示其他银行卡选项 |

---

## AI对话配置

### 节点引导对话

```json
{
  "message": "请确认领取方式 👇"
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "银行卡|银行卡收款|用银行卡",
      "action": "selectWithdrawMethod",
      "params": { "method": "bankCard" },
      "response": "请选择收款银行卡"
    },
    {
      "pattern": "万能账户|万能险账户",
      "action": "selectWithdrawMethod",
      "params": { "method": "universalAccount" }
    },
    {
      "pattern": "用(工商|建设|农业|中国)银行|用那张卡|用第一张卡|用.*卡",
      "action": "selectBankCardByName",
      "params": { "bankName": "$1" }
    },
    {
      "pattern": "添加新卡|新卡|添加银行卡",
      "action": "showAddNewCardForm",
      "response": "请输入新银行卡信息：银行名称、卡号、户名"
    }
  ],
  "fallbackResponse": "请选择领取方式（银行卡收款或万能账户），或者点击快捷选项。"
}
```

### 确认对话模板

```json
{
  "messageTemplate": "已选择收款账户：{bankName} ****{cardNumberMasked}（户名：{accountName}）。请核对以下领取信息 👇"
}
```

---

## 节点规则

1. **API调用时机**: 选择"银行卡收款"时调用 `/common/existBankInfoList` 接口
2. **银行卡显示**: 以卡片列表形式展示，用户可以点击选择
3. **新卡添加**: 如果用户选择添加新卡，需要验证银行卡格式

---

## 下一步路由

**固定路由**: 路由到 `information-confirmation` 节点
```

---

### Task 5: 撰写节点4配置文件（information-confirmation.md）

**Files:**
- Create: `flows/dividend-application/assets/ui/information-confirmation.md`

- [ ] **Step 1: 撰写节点配置**

创建文件: `flows/dividend-application/assets/ui/information-confirmation.md`

根据设计文档3.5节的内容，完整复制节点定义，包括：
- 字段定义（本节点无用户输入字段）
- 显示信息（领取信息确认单：保单号、领取金额、领取方式、收款账户、户名、预计到账）
- 快捷选项（信息无误提交申请、修改信息）
- AI对话配置（意图解析规则 + 确认对话模板）
- 节点规则（信息聚合、信息展示格式、修改权限）

- [ ] **Step 2: 提交节点配置**

```bash
git add flows/dividend-application/assets/ui/information-confirmation.md
git commit -m "feat(dividend-application): add information-confirmation node config"
```

---

### Task 6: 撰写节点5配置文件（identity-verification.md）

**Files:**
- Create: `flows/dividend-application/assets/ui/identity-verification.md`

- [ ] **Step 1: 撰写节点配置**

创建文件: `flows/dividend-application/assets/ui/identity-verification.md`

根据设计文档3.6节的内容，完整复制节点定义，包括：
- 字段定义（verifyMethod, verifyCode, faceVerifyResult）
- 显示信息（手机号掩码、验证倒计时）
- 快捷选项（验证方式选项 + 短信验证操作）
- AI对话配置（意图解析规则 + 验证成功/失败对话模板）
- 节点规则（验证码格式、有效期、失败次数限制、API调用）

- [ ] **Step 2: 提交节点配置**

```bash
git add flows/dividend-application/assets/ui/identity-verification.md
git commit -m "feat(dividend-application): add identity-verification node config"
```

---

### Task 7: 撰写节点6配置文件（application-result.md）

**Files:**
- Create: `flows/dividend-application/assets/ui/application-result.md`

- [ ] **Step 1: 撰写节点配置**

创建文件: `flows/dividend-application/assets/ui/application-result.md`

根据设计文档3.7节的内容，完整复制节点定义，包括：
- 字段定义（本节点无用户输入字段）
- 显示信息（申请状态、领取金额、预计到账、收款账户、申请编号）
- 快捷选项（查看申请记录、返回首页、继续办理）
- AI对话配置（节点引导对话 + 申请详情展示对话 + 后续操作引导对话 + 意图解析规则）
- 节点规则（申请编号生成、API调用、Session状态更新）

- [ ] **Step 2: 提交节点配置**

```bash
git add flows/dividend-application/assets/ui/application-result.md
git commit -m "feat(dividend-application): add application-result node config"
```

---

### Task 8: 撰写validation-rules.md参考文档

**Files:**
- Create: `flows/dividend-application/references/validation-rules.md`

- [ ] **Step 1: 撰写验证规则文档**

创建文件: `flows/dividend-application/references/validation-rules.md`

从设计文档第6节完整复制所有验证规则算法：
1. 金额验证规则（validateAmountFormat + validateAmountRange + validateWithdrawAmount）
2. 银行卡验证规则（validateCardNumberFormat + validateBankName + validateAccountName + validateNewBankCard）
3. 验证码验证规则（validateSmsCodeFormat + validateSmsCodeCorrectness + validateVerifyCode）
4. API调用验证规则表

- [ ] **Step 2: 提交参考文档**

```bash
git add flows/dividend-application/references/validation-rules.md
git commit -m "feat(dividend-application): add validation rules reference"
```

---

### Task 9: 撰写routing-rules.md参考文档

**Files:**
- Create: `flows/dividend-application/references/routing-rules.md`

- [ ] **Step 1: 撰写路由规则文档**

创建文件: `flows/dividend-application/references/routing-rules.md`

从设计文档第4节完整复制路由规则：
1. 线性流程路由图
2. 路由触发条件表

- [ ] **Step 2: 提交参考文档**

```bash
git add flows/dividend-application/references/routing-rules.md
git commit -m "feat(dividend-application): add routing rules reference"
```

---

### Task 10: 撰写data-flow.md参考文档

**Files:**
- Create: `flows/dividend-application/references/data-flow.md`

- [ ] **Step 1: 撰写数据流转规则文档**

创建文件: `flows/dividend-application/references/data-flow.md`

从设计文档第5节完整复制数据流转规则：
1. Session数据结构（DividendSession TypeScript接口）
2. 节点间数据传递规则
3. 派生字段计算规则表
4. Session数据持久化策略

- [ ] **Step 2: 提交参考文档**

```bash
git add flows/dividend-application/references/data-flow.md
git commit -m "feat(dividend-application): add data flow reference"
```

---

### Task 11: 撰写ai-intent-parsing.md参考文档

**Files:**
- Create: `flows/dividend-application/references/ai-intent-parsing.md`

- [ ] **Step 1: 撰写AI意图解析规则文档**

创建文件: `flows/dividend-application/references/ai-intent-parsing.md`

从设计文档第7节完整复制AI对话处理实现要点：
1. 意图解析实现（正则匹配优先 + AI理解兜底 + 意图验证机制 + 示例实现代码）
2. AI对话模板变量替换（模板变量列表 + 替换机制代码）
3. AI上下文管理（上下文内容 + 上下文长度控制）

- [ ] **Step 2: 提交参考文档**

```bash
git add flows/dividend-application/references/ai-intent-parsing.md
git commit -m "feat(dividend-application): add AI intent parsing reference"
```

---

### Task 12: 更新SKILL.md和README.md

**Files:**
- Modify: `flows/dividend-application/SKILL.md`
- Modify: `flows/dividend-application/README.md`

- [ ] **Step 1: 更新SKILL.md完整内容**

编辑文件: `flows/dividend-application/SKILL.md`

补充完整的技能文件内容，包括：
- 流程节点列表（已完成）
- 节点配置文件索引（指向assets/ui/*.md）
- 参考文档索引（指向references/*.md）
- 技术实现要点（简述OpenUI、Vercel AI SDK、Session管理）
- API接口清单（附录A内容）

- [ ] **Step 2: 更新README.md完整内容**

编辑文件: `flows/dividend-application/README.md`

补充完整的使用说明，包括：
- 流程介绍（已完成）
- 快速开始（如何启动流程）
- 配置文件说明（6个节点 + 4个参考文档）
- 开发者指南（如何修改节点配置、如何添加新字段）

- [ ] **Step 3: 提交Skill文档更新**

```bash
git add flows/dividend-application/SKILL.md flows/dividend-application/README.md
git commit -m "docs(dividend-application): update SKILL and README with complete content"
```

---

## Phase 1验收检查

- [ ] **验收Step: 验证所有配置文件完整性**

```bash
ls -l flows/dividend-application/assets/ui/
ls -l flows/dividend-application/references/
```

Expected: 6个节点配置文件 + 4个参考文档 + SKILL.md + README.md

- [ ] **验收Step: 提交Phase 1完成标记**

```bash
git add flows/dividend-application/
git commit -m "feat(dividend-application): complete Phase 1 - skill configuration files"
```

---

## Phase 2: 核心库函数开发

### Task 13: 创建TypeScript类型定义

**Files:**
- Create: `generated/flow-configs/dividend-application-schema.ts`

- [ ] **Step 1: 创建类型定义文件**

创建文件: `generated/flow-configs/dividend-application-schema.ts`

```typescript
// 红利领取流程TypeScript类型定义

export interface WelcomePolicyQueryData {
  policyNo: string;
  productName: string;
  availableAmount: number;
  policyStatus: string;
  completedAt: Date;
}

export interface AmountConfirmationData {
  withdrawAmount: number;
  remainingAmount: number;
  completedAt: Date;
}

export interface BankCardInfo {
  bankCardId: string;
  bankName: string;
  cardNumberMasked: string;
  accountName: string;
}

export interface NewBankCard {
  bankName: string;
  cardNumber: string;
  accountName: string;
}

export interface BankAccountSelectionData {
  withdrawMethod: 'bankCard' | 'universalAccount';
  selectedBankCard?: BankCardInfo;
  newBankCard?: NewBankCard;
  completedAt: Date;
}

export interface InformationConfirmationData {
  confirmedAt: Date;
}

export interface IdentityVerificationData {
  verifyMethod: 'sms' | 'face' | 'password';
  verifyCode?: string;
  faceVerifyResult?: object;
  verifiedAt: Date;
}

export interface ApplicationResultData {
  applicationNo: string;
  submittedAt: Date;
  status: 'completed';
}

export interface DividendSessionNodeData {
  'welcome-policy-query'?: WelcomePolicyQueryData;
  'amount-confirmation'?: AmountConfirmationData;
  'bank-account-selection'?: BankAccountSelectionData;
  'information-confirmation'?: InformationConfirmationData;
  'identity-verification'?: IdentityVerificationData;
  'application-result'?: ApplicationResultData;
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  node?: string;
}

export interface DividendSession {
  sessionId: string;
  flowId: 'dividend-application';
  flowType: 'standard';
  nodeData: DividendSessionNodeData;
  currentNode: string;
  nodeHistory: string[];
  conversationHistory: ConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  status: 'active' | 'completed' | 'expired';
}

export type NodeId =
  | 'welcome-policy-query'
  | 'amount-confirmation'
  | 'bank-account-selection'
  | 'information-confirmation'
  | 'identity-verification'
  | 'application-result';

export const NODE_SEQUENCE: NodeId[] = [
  'welcome-policy-query',
  'amount-confirmation',
  'bank-account-selection',
  'information-confirmation',
  'identity-verification',
  'application-result'
];
```

- [ ] **Step 2: 提交类型定义**

```bash
git add generated/flow-configs/dividend-application-schema.ts
git commit -m "feat(dividend-application): add TypeScript type definitions"
```

---

### Task 14: 创建Session管理库

**Files:**
- Create: `lib/dividend-application/session.ts`
- Modify: `prisma/schema.prisma`（添加DividendSession模型）

- [ ] **Step 1: 添加Prisma Schema**

编辑文件: `prisma/schema.prisma`

在文件末尾添加：

```prisma
model DividendSession {
  id          String   @id @default(uuid())
  flowId      String   @default("dividend-application")
  flowType    String   @default("standard")

  nodeData    Json     // 存储节点数据对象
  currentNode String
  nodeHistory Json     // 存储节点历史数组

  conversationHistory Json // 存储对话历史数组

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  expiresAt   DateTime // 24小时后过期
  status      String   @default("active") // active, completed, expired

  @@index([status, expiresAt])
}
```

- [ ] **Step 2: 运行Prisma迁移**

```bash
bunx prisma migrate dev --name add_dividend_session
bunx prisma generate
```

Expected: 迁移成功，生成Prisma Client

- [ ] **Step 3: 创建Session管理库**

创建文件: `lib/dividend-application/session.ts`

```typescript
import { PrismaClient } from '@prisma/client';
import type { DividendSession, NodeId, ConversationMessage } from '@/generated/flow-configs/dividend-application-schema';

const prisma = new PrismaClient();

// Session过期时间：24小时
const SESSION_EXPIRY_HOURS = 24;

// 创建新Session
export async function createSession(): Promise<DividendSession> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000);

  const session = await prisma.dividendSession.create({
    data: {
      nodeData: {},
      currentNode: 'welcome-policy-query',
      nodeHistory: [],
      conversationHistory: [],
      expiresAt,
      status: 'active'
    }
  });

  return session as DividendSession;
}

// 获取Session
export async function getSession(sessionId: string): Promise<DividendSession | null> {
  const session = await prisma.dividendSession.findUnique({
    where: { id: sessionId }
  });

  if (!session) return null;

  // 检查是否过期
  if (new Date() > session.expiresAt) {
    await deleteSession(sessionId);
    return null;
  }

  return session as DividendSession;
}

// 更新Session节点数据
export async function updateNodeData(
  sessionId: string,
  nodeId: NodeId,
  data: any
): Promise<DividendSession> {
  const session = await getSession(sessionId);
  if (!session) throw new Error('Session not found');

  const nodeData = session.nodeData as any;
  nodeData[nodeId] = {
    ...data,
    completedAt: new Date()
  };

  const updated = await prisma.dividendSession.update({
    where: { id: sessionId },
    data: {
      nodeData,
      updatedAt: new Date()
    }
  });

  return updated as DividendSession;
}

// 更新当前节点
export async function updateCurrentNode(
  sessionId: string,
  nodeId: NodeId
): Promise<DividendSession> {
  const session = await getSession(sessionId);
  if (!session) throw new Error('Session not found');

  const nodeHistory = session.nodeHistory as string[];
  nodeHistory.push(nodeId);

  const updated = await prisma.dividendSession.update({
    where: { id: sessionId },
    data: {
      currentNode: nodeId,
      nodeHistory,
      updatedAt: new Date()
    }
  });

  return updated as DividendSession;
}

// 添加对话消息
export async function addConversationMessage(
  sessionId: string,
  message: ConversationMessage
): Promise<DividendSession> {
  const session = await getSession(sessionId);
  if (!session) throw new Error('Session not found');

  const conversationHistory = session.conversationHistory as ConversationMessage[];
  conversationHistory.push(message);

  const updated = await prisma.dividendSession.update({
    where: { id: sessionId },
    data: {
      conversationHistory,
      updatedAt: new Date()
    }
  });

  return updated as DividendSession;
}

// 标记Session完成
export async function completeSession(sessionId: string): Promise<DividendSession> {
  const updated = await prisma.dividendSession.update({
    where: { id: sessionId },
    data: {
      status: 'completed',
      updatedAt: new Date()
    }
  });

  return updated as DividendSession;
}

// 删除Session
export async function deleteSession(sessionId: string): Promise<void> {
  await prisma.dividendSession.delete({
    where: { id: sessionId }
  });
}

// 清理过期Session
export async function cleanExpiredSessions(): Promise<number> {
  const result = await prisma.dividendSession.deleteMany({
    where: {
      status: 'expired',
      expiresAt: { lt: new Date() }
    }
  });

  return result.count;
}
```

- [ ] **Step 4: 提交Session管理库**

```bash
git add prisma/schema.prisma lib/dividend-application/session.ts
git commit -m "feat(dividend-application): add Prisma schema and session management"
```

---

### Task 15: 创建验证函数库

**Files:**
- Create: `lib/dividend-application/validation.ts`

- [ ] **Step 1: 创建验证函数库**

创建文件: `lib/dividend-application/validation.ts`

从设计文档第6节和`flows/dividend-application/references/validation-rules.md`复制所有验证函数：
1. validateAmountFormat
2. validateAmountRange
3. validateWithdrawAmount
4. validateCardNumberFormat
5. validateBankName
6. validateAccountName
7. validateNewBankCard
8. validateSmsCodeFormat
9. validateSmsCodeCorrectness（异步函数）
10. validateVerifyCode（异步函数）

- [ ] **Step 2: 提交验证函数库**

```bash
git add lib/dividend-application/validation.ts
git commit -m "feat(dividend-application): add validation functions library"
```

---

### Task 16: 创建AI意图解析库

**Files:**
- Create: `lib/dividend-application/intent-parser.ts`

- [ ] **Step 1: 创建意图解析库**

创建文件: `lib/dividend-application/intent-parser.ts`

```typescript
import type { DividendSession, NodeId } from '@/generated/flow-configs/dividend-application-schema';

// 意图解析结果
export interface IntentResult {
  action: string;
  params?: any;
  response?: string;
}

// 节点配置（从Markdown配置加载）
export interface NodeIntentConfig {
  intents: Array<{
    pattern: string;
    action: string;
    params?: any;
    response?: string;
  }>;
  fallbackResponse: string;
}

// 从Session中提取模板变量值
function getValueFromSession(varName: string, session: DividendSession): any {
  const currentNodeData = session.nodeData as any;

  // 处理派生字段
  if (varName === 'remainingAmount') {
    const availableAmount = currentNodeData['welcome-policy-query']?.availableAmount || 0;
    const withdrawAmount = currentNodeData['amount-confirmation']?.withdrawAmount || 0;
    return availableAmount - withdrawAmount;
  }

  // 从节点数据中查找
  for (const nodeId of Object.keys(currentNodeData)) {
    if (currentNodeData[nodeId][varName] !== undefined) {
      return currentNodeData[nodeId][varName];
    }
  }

  return null;
}

// 格式化值
function formatValue(value: any): string {
  if (typeof value === 'number') {
    return value.toFixed(2);
  }
  return String(value);
}

// 填充模板变量
export function fillTemplate(template: string, session: DividendSession): string {
  const regex = /\{(\w+)\}/g;
  let filled = template;

  let match;
  while ((match = regex.exec(template)) !== null) {
    const varName = match[1];
    const value = getValueFromSession(varName, session);
    if (value !== null) {
      filled = filled.replace(match[0], formatValue(value));
    }
  }

  return filled;
}

// 提取正则匹配的参数
function extractParams(match: RegExpMatchArray, paramsTemplate: any): any {
  if (!paramsTemplate) return {};

  const params: any = {};

  for (const [key, value] of Object.entries(paramsTemplate)) {
    if (typeof value === 'string' && value.startsWith('$')) {
      // 从正则匹配组中提取
      const groupIndex = parseInt(value.substring(1));
      params[key] = match[groupIndex];
    } else if (value === 'availableAmount') {
      // 特殊处理：从Session中提取
      const sessionData = {} as DividendSession; // 需要传入session
      params[key] = getValueFromSession('availableAmount', sessionData);
    } else {
      params[key] = value;
    }
  }

  return params;
}

// 正则匹配优先的意图解析
export function parseIntentByRegex(
  userMessage: string,
  nodeConfig: NodeIntentConfig,
  session: DividendSession
): IntentResult | null {
  for (const intent of nodeConfig.intents) {
    const match = userMessage.match(new RegExp(intent.pattern, 'i'));
    if (match) {
      return {
        action: intent.action,
        params: extractParams(match, intent.params),
        response: intent.response ? fillTemplate(intent.response, session) : undefined
      };
    }
  }

  return null;
}

// AI理解兜底的意图解析（调用Vercel AI SDK）
export async function parseIntentByAI(
  userMessage: string,
  currentNode: NodeId,
  session: DividendSession
): Promise<IntentResult> {
  // TODO: 调用Vercel AI SDK实现AI理解
  // 这里返回fallback，实际实现时需要调用AI API
  return {
    action: 'fallback',
    response: '抱歉，我没有理解您的意思。您可以点击快捷选项，或告诉我您想办理的业务。'
  };
}

// 主意图解析函数（组合正则 + AI）
export async function parseUserIntent(
  userMessage: string,
  currentNode: NodeId,
  session: DividendSession
): Promise<IntentResult> {
  // 1. 加载节点配置（从Markdown文件）
  const nodeConfig = await loadNodeIntentConfig(currentNode);

  // 2. 正则匹配优先
  const regexResult = parseIntentByRegex(userMessage, nodeConfig, session);
  if (regexResult) return regexResult;

  // 3. AI理解兜底
  return parseIntentByAI(userMessage, currentNode, session);
}

// 加载节点意图配置（从Markdown配置文件）
async function loadNodeIntentConfig(nodeId: NodeId): Promise<NodeIntentConfig> {
  // TODO: 从Markdown配置文件加载意图解析规则
  // 这里返回默认配置，实际实现时需要解析Markdown文件
  return {
    intents: [],
    fallbackResponse: '抱歉，我没有理解您的意思。'
  };
}
```

- [ ] **Step 2: 提交意图解析库**

```bash
git add lib/dividend-application/intent-parser.ts
git commit -m "feat(dividend-application): add AI intent parser library"
```

---

### Task 17: 创建数据聚合库

**Files:**
- Create: `lib/dividend-application/data-aggregation.ts`

- [ ] **Step 1: 创建数据聚合库**

创建文件: `lib/dividend-application/data-aggregation.ts`

```typescript
import type { DividendSession } from '@/generated/flow-configs/dividend-application-schema';

// 获取领取信息确认单数据（节点4需要）
export function getConfirmationInfo(session: DividendSession) {
  const nodeData = session.nodeData as any;

  return {
    policyNo: nodeData['welcome-policy-query']?.policyNo,
    withdrawAmount: nodeData['amount-confirmation']?.withdrawAmount,
    withdrawMethod: nodeData['bank-account-selection']?.withdrawMethod,
    bankName: nodeData['bank-account-selection']?.selectedBankCard?.bankName ||
              nodeData['bank-account-selection']?.newBankCard?.bankName,
    cardNumberMasked: nodeData['bank-account-selection']?.selectedBankCard?.cardNumberMasked ||
                      maskCardNumber(nodeData['bank-account-selection']?.newBankCard?.cardNumber),
    accountName: nodeData['bank-account-selection']?.selectedBankCard?.accountName ||
                nodeData['bank-account-selection']?.newBankCard?.accountName,
    estimatedArrival: '1-5 个工作日'
  };
}

// 获取申请结果数据（节点6需要）
export function getApplicationResultInfo(session: DividendSession, applicationNo: string) {
  const nodeData = session.nodeData as any;

  return {
    applicationStatus: '🎉 申请成功！',
    withdrawAmount: nodeData['amount-confirmation']?.withdrawAmount,
    estimatedArrival: '1-5 个工作日',
    bankName: nodeData['bank-account-selection']?.selectedBankCard?.bankName ||
              nodeData['bank-account-selection']?.newBankCard?.bankName,
    cardNumberMasked: nodeData['bank-account-selection']?.selectedBankCard?.cardNumberMasked ||
                      maskCardNumber(nodeData['bank-account-selection']?.newBankCard?.cardNumber),
    applicationNo
  };
}

// 银行卡号掩码
function maskCardNumber(cardNumber: string): string {
  if (!cardNumber || cardNumber.length < 4) return '****';
  return '****' + cardNumber.slice(-4);
}

// 计算派生字段
export function calculateDerivedFields(session: DividendSession): DividendSession {
  const nodeData = session.nodeData as any;

  // 计算剩余金额
  if (nodeData['amount-confirmation']?.withdrawAmount) {
    const availableAmount = nodeData['welcome-policy-query']?.availableAmount || 0;
    const withdrawAmount = nodeData['amount-confirmation']?.withdrawAmount;
    nodeData['amount-confirmation'].remainingAmount = availableAmount - withdrawAmount;
  }

  return session;
}
```

- [ ] **Step 2: 提交数据聚合库**

```bash
git add lib/dividend-application/data-aggregation.ts
git commit -m "feat(dividend-application): add data aggregation library"
```

---

## Phase 2验收检查

- [ ] **验收Step: 验证所有库函数文件**

```bash
ls -l generated/flow-configs/
ls -l lib/dividend-application/
```

Expected: dividend-application-schema.ts + 4个库文件

- [ ] **验收Step: 提交Phase 2完成标记**

```bash
git add generated/ lib/
git commit -m "feat(dividend-application): complete Phase 2 - core library functions"
```

---

## Phase 3: OpenUI组件开发

### Task 18: 创建WelcomePolicyQuery组件

**Files:**
- Create: `components/dividend-application/WelcomePolicyQuery.tsx`

- [ ] **Step 1: 创建组件**

创建文件: `components/dividend-application/WelcomePolicyQuery.tsx`

实现节点1的OpenUI组件，包括：
- 显示保单信息卡片（policyNo、productName、availableAmount、policyStatus）
- 快捷选项按钮（红利领取、查看明细、取消）
- AI对话消息显示（welcomeMessage + queryingMessage）
- API调用 `/edor/listPolicy`
- 路由函数 routeTo('amount-confirmation')

- [ ] **Step 2: 提交组件**

```bash
git add components/dividend-application/WelcomePolicyQuery.tsx
git commit -m "feat(dividend-application): add WelcomePolicyQuery component"
```

---

### Task 19: 创建AmountConfirmation组件

**Files:**
- Create: `components/dividend-application/AmountConfirmation.tsx`

- [ ] **Step 1: 创建组件**

创建文件: `components/dividend-application/AmountConfirmation.tsx`

实现节点2的OpenUI组件，包括：
- 显示可领取金额卡片
- 快捷选项按钮（全额领取、部分领取、重新选择）
- 金额输入框（支持手动输入）
- 实时计算剩余金额
- 金额验证（调用validation.ts）
- AI对话消息显示（引导对话 + 确认对话）
- 路由函数 routeTo('bank-account-selection')

- [ ] **Step 2: 提交组件**

```bash
git add components/dividend-application/AmountConfirmation.tsx
git commit -m "feat(dividend-application): add AmountConfirmation component"
```

---

### Task 20: 创建BankAccountSelection组件

**Files:**
- Create: `components/dividend-application/BankAccountSelection.tsx`

- [ ] **Step 1: 创建组件**

创建文件: `components/dividend-application/BankAccountSelection.tsx`

实现节点3的OpenUI组件，包括：
- 领取方式选择卡片（银行卡收款、万能账户）
- 已有银行卡列表卡片（调用API `/common/existBankInfoList`）
- 银行卡操作按钮（使用这张卡、添加新卡、换一张）
- 新卡添加表单（bankName、cardNumber、accountName）
- 银行卡验证（调用validation.ts）
- AI对话消息显示
- 路由函数 routeTo('information-confirmation')

- [ ] **Step 2: 提交组件**

```bash
git add components/dividend-application/BankAccountSelection.tsx
git commit -m "feat(dividend-application): add BankAccountSelection component"
```

---

### Task 21: 创建InformationConfirmation组件

**Files:**
- Create: `components/dividend-application/InformationConfirmation.tsx`

- [ ] **Step 1: 创建组件**

创建文件: `components/dividend-application/InformationConfirmation.tsx`

实现节点4的OpenUI组件，包括：
- 领取信息确认单卡片（保单号、领取金额、领取方式、收款账户、户名、预计到账）
- 快捷选项按钮（信息无误提交申请、修改信息）
- 修改选项菜单（修改金额、修改银行卡）
- AI对话消息显示
- 路由函数 routeTo('identity-verification')、routeBack()

- [ ] **Step 2: 提交组件**

```bash
git add components/dividend-application/InformationConfirmation.tsx
git commit -m "feat(dividend-application): add InformationConfirmation component"
```

---

### Task 22: 创建IdentityVerification组件

**Files:**
- Create: `components/dividend-application/IdentityVerification.tsx`

- [ ] **Step 1: 创建组件**

创建文件: `components/dividend-application/IdentityVerification.tsx`

实现节点5的OpenUI组件，包括：
- 验证方式选择卡片（短信验证、人脸识别、密码验证）
- 短信验证码输入框（发送验证码按钮、倒计时显示）
- API调用（/common/sendSmsCode、/common/validateSmsCode）
- 验证码验证（调用validation.ts）
- 验证失败次数限制（最多3次）
- AI对话消息显示（引导对话 + 验证成功/失败对话）
- 路由函数 routeTo('application-result')

- [ ] **Step 2: 提交组件**

```bash
git add components/dividend-application/IdentityVerification.tsx
git commit -m "feat(dividend-application): add IdentityVerification component"
```

---

### Task 23: 创建ApplicationResult组件

**Files:**
- Create: `components/dividend-application/ApplicationResult.tsx`

- [ ] **Step 1: 创建组件**

创建文件: `components/dividend-application/ApplicationResult.tsx`

实现节点6的OpenUI组件，包括：
- 申请成功状态卡片（申请状态、领取金额、预计到账、收款账户、申请编号）
- 快捷选项按钮（查看申请记录、返回首页、继续办理）
- API调用（/edor/saveEdorApplyData、/edor/edorSubmit）
- Session状态更新（标记为completed）
- AI对话消息显示（节点引导对话 + 申请详情展示对话 + 后续操作引导对话）
- 流程完成标记

- [ ] **Step 2: 提交组件**

```bash
git add components/dividend-application/ApplicationResult.tsx
git commit -m "feat(dividend-application): add ApplicationResult component"
```

---

### Task 24: 创建主容器组件DividendChatContainer

**Files:**
- Create: `components/dividend-application/DividendChatContainer.tsx`

- [ ] **Step 1: 创建主容器组件**

创建文件: `components/dividend-application/DividendChatContainer.tsx`

```typescript
'use client';

import { useChat } from 'ai/react';
import { useState, useEffect } from 'react';
import type { DividendSession, NodeId } from '@/generated/flow-configs/dividend-application-schema';
import { createSession, getSession, updateCurrentNode, addConversationMessage } from '@/lib/dividend-application/session';

// 导入所有节点组件
import WelcomePolicyQuery from './WelcomePolicyQuery';
import AmountConfirmation from './AmountConfirmation';
import BankAccountSelection from './BankAccountSelection';
import InformationConfirmation from './InformationConfirmation';
import IdentityVerification from './IdentityVerification';
import ApplicationResult from './ApplicationResult';

export default function DividendChatContainer() {
  const [session, setSession] = useState<DividendSession | null>(null);

  // 初始化Session
  useEffect(() => {
    async function initSession() {
      const newSession = await createSession();
      setSession(newSession);
    }
    initSession();
  }, []);

  // Vercel AI SDK useChat hook
  const { messages, input, handleSubmit, append } = useChat({
    api: '/api/dividend-application/chat',
    initialMessages: [
      { role: 'assistant', content: '您好！我是您的保单服务助手...' }
    ],
    body: {
      sessionId: session?.sessionId,
      currentNode: session?.currentNode
    }
  });

  // 路由到下一个节点
  async function routeTo(nodeId: NodeId) {
    if (!session) return;

    const updatedSession = await updateCurrentNode(session.sessionId, nodeId);
    setSession(updatedSession);
  }

  // 渲染当前节点组件
  function renderCurrentNode() {
    if (!session) return null;

    switch (session.currentNode) {
      case 'welcome-policy-query':
        return <WelcomePolicyQuery session={session} routeTo={routeTo} />;
      case 'amount-confirmation':
        return <AmountConfirmation session={session} routeTo={routeTo} />;
      case 'bank-account-selection':
        return <BankAccountSelection session={session} routeTo={routeTo} />;
      case 'information-confirmation':
        return <InformationConfirmation session={session} routeTo={routeTo} />;
      case 'identity-verification':
        return <IdentityVerification session={session} routeTo={routeTo} />;
      case 'application-result':
        return <ApplicationResult session={session} routeTo={routeTo} />;
      default:
        return null;
    }
  }

  return (
    <div className="dividend-chat-container">
      {/* 对话历史 */}
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
      </div>

      {/* 当前节点组件 */}
      {renderCurrentNode()}

      {/* 用户输入框 */}
      <form onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入消息..."
        />
        <button type="submit">发送</button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: 提交主容器组件**

```bash
git add components/dividend-application/DividendChatContainer.tsx
git commit -m "feat(dividend-application): add main container component with useChat"
```

---

## Phase 3验收检查

- [ ] **验收Step: 验证所有组件文件**

```bash
ls -l components/dividend-application/
```

Expected: 6个节点组件 + DividendChatContainer.tsx

- [ ] **验收Step: 提交Phase 3完成标记**

```bash
git add components/
git commit -m "feat(dividend-application): complete Phase 3 - OpenUI components"
```

---

## Phase 4: API路由和页面集成

### Task 25: 创建AI对话API路由

**Files:**
- Create: `app/api/dividend-application/chat/route.ts`

- [ ] **Step 1: 创建API路由**

创建文件: `app/api/dividend-application/chat/route.ts`

```typescript
import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

// 创建OpenAI客户端（或使用Anthropic）
const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function POST(req: Request) {
  const { messages, sessionId, currentNode } = await req.json();

  // AI系统提示：当前节点信息 + 可用操作
  const systemPrompt = `
你是一个保单服务助手，正在协助用户完成红利领取流程。

当前节点：${currentNode}
Session ID：${sessionId}

你可以帮助用户：
1. 理解用户的自然语言输入
2. 将用户意图转化为表单操作
3. 引导用户完成流程

请简洁地回复，使用中文。
`;

  const result = streamText({
    model: openai('gpt-4o-mini'),
    system: systemPrompt,
    messages
  });

  return result.toDataStreamResponse();
}
```

- [ ] **Step 2: 提交API路由**

```bash
git add app/api/dividend-application/chat/route.ts
git commit -m "feat(dividend-application): add AI chat API route"
```

---

### Task 26: 创建流程主页面

**Files:**
- Create: `app/dividend-application/page.tsx`

- [ ] **Step 1: 创建页面**

创建文件: `app/dividend-application/page.tsx`

```typescript
import DividendChatContainer from '@/components/dividend-application/DividendChatContainer';

export default function DividendApplicationPage() {
  return (
    <div className="dividend-application-page">
      <h1>红利领取流程</h1>
      <DividendChatContainer />
    </div>
  );
}
```

- [ ] **Step 2: 提交页面**

```bash
git add app/dividend-application/page.tsx
git commit -m "feat(dividend-application): add main application page"
```

---

## Phase 4验收检查

- [ ] **验收Step: 验证API和页面文件**

```bash
ls -l app/api/dividend-application/chat/
ls -l app/dividend-application/
```

Expected: route.ts + page.tsx

- [ ] **验收Step: 提交Phase 4完成标记**

```bash
git add app/
git commit -m "feat(dividend-application): complete Phase 4 - API routes and page"
```

---

## Phase 5: 测试和验收

### Task 27: 创建集成测试

**Files:**
- Create: `__tests__/flows/dividend-application.test.ts`

- [ ] **Step 1: 创建集成测试**

创建文件: `__tests__/flows/dividend-application.test.ts`

```typescript
import { describe, test, expect, beforeEach } from 'bun:test';
import { createSession, getSession, updateNodeData, updateCurrentNode, completeSession } from '@/lib/dividend-application/session';
import { validateWithdrawAmount, validateNewBankCard, validateSmsCodeFormat } from '@/lib/dividend-application/validation';
import { getConfirmationInfo, getApplicationResultInfo } from '@/lib/dividend-application/data-aggregation';

describe('红利领取流程集成测试', () => {
  let sessionId: string;

  beforeEach(async () => {
    const session = await createSession();
    sessionId = session.sessionId;
  });

  test('创建Session成功', async () => {
    const session = await getSession(sessionId);
    expect(session).toBeDefined();
    expect(session?.currentNode).toBe('welcome-policy-query');
  });

  test('节点1：保单查询', async () => {
    await updateNodeData(sessionId, 'welcome-policy-query', {
      policyNo: 'PN123456',
      productName: '分红终身寿险',
      availableAmount: 10000,
      policyStatus: '有效'
    });

    const session = await getSession(sessionId);
    expect(session?.nodeData['welcome-policy-query']?.policyNo).toBe('PN123456');
  });

  test('节点2：金额验证', () => {
    const result = validateWithdrawAmount(5000, 10000);
    expect(result.valid).toBe(true);
  });

  test('节点2：金额超限验证', () => {
    const result = validateWithdrawAmount(15000, 10000);
    expect(result.valid).toBe(false);
  });

  test('节点3：银行卡验证', () => {
    const result = validateNewBankCard({
      bankName: '工商银行',
      cardNumber: '1234567890123456',
      accountName: '张三'
    });
    expect(result.valid).toBe(true);
  });

  test('节点5：验证码验证', () => {
    const result = validateSmsCodeFormat('123456');
    expect(result.valid).toBe(true);
  });

  test('数据聚合：获取确认信息', async () => {
    await updateNodeData(sessionId, 'welcome-policy-query', {
      policyNo: 'PN123456',
      productName: '分红终身寿险',
      availableAmount: 10000,
      policyStatus: '有效'
    });

    await updateNodeData(sessionId, 'amount-confirmation', {
      withdrawAmount: 5000
    });

    await updateNodeData(sessionId, 'bank-account-selection', {
      withdrawMethod: 'bankCard',
      selectedBankCard: {
        bankCardId: 'BC001',
        bankName: '工商银行',
        cardNumberMasked: '****1234',
        accountName: '张三'
      }
    });

    const session = await getSession(sessionId);
    const info = getConfirmationInfo(session!);

    expect(info.policyNo).toBe('PN123456');
    expect(info.withdrawAmount).toBe(5000);
    expect(info.bankName).toBe('工商银行');
  });

  test('流程路由', async () => {
    await updateCurrentNode(sessionId, 'amount-confirmation');
    const session = await getSession(sessionId);
    expect(session?.currentNode).toBe('amount-confirmation');

    await updateCurrentNode(sessionId, 'bank-account-selection');
    const session2 = await getSession(sessionId);
    expect(session2?.currentNode).toBe('bank-account-selection');
  });

  test('Session完成', async () => {
    await completeSession(sessionId);
    const session = await getSession(sessionId);
    expect(session?.status).toBe('completed');
  });
});
```

- [ ] **Step 2: 运行测试**

```bash
bun test __tests__/flows/dividend-application.test.ts
```

Expected: 所有测试通过

- [ ] **Step 3: 提交测试**

```bash
git add __tests__/flows/dividend-application.test.ts
git commit -m "test(dividend-application): add integration tests"
```

---

### Task 28: E2E测试（手动验收）

**Files:**
- 无新文件

- [ ] **Step 1: 启动开发服务器**

```bash
bun run dev
```

Expected: 服务器启动在 http://localhost:3000

- [ ] **Step 2: 访问流程页面**

访问: http://localhost:3000/dividend-application

Expected: 页面加载成功，显示DividendChatContainer

- [ ] **Step 3: 测试完整流程**

手动测试：
1. 节点1：点击"红利领取"快捷选项
2. 节点2：点击"全额领取"快捷选项
3. 节点3：点击"银行卡收款" → 选择已有银行卡
4. 节点4：点击"信息无误，提交申请"
5. 节点5：选择"短信验证" → 输入验证码"123456"
6. 节点6：查看申请结果

Expected: 流程顺利完成，Session状态标记为completed

- [ ] **Step 4: 测试AI对话**

手动测试：
1. 输入自然语言："我想领取5000元"
2. 查看AI回复："好的，您本次领取金额为 ¥5,000.00..."
3. 查看表单是否自动填充金额字段

Expected: AI正确解析意图，表单自动填充

---

### Task 29: 文档更新

**Files:**
- Modify: `flows/dividend-application/README.md`
- Modify: `CLAUDE.md`（添加红利领取流程索引）

- [ ] **Step 1: 更新README**

编辑文件: `flows/dividend-application/README.md`

补充：
- 快速开始（如何启动流程：访问 /dividend-application）
- API接口说明（/api/dividend-application/chat）
- 测试运行说明（bun test）

- [ ] **Step 2: 更新CLAUDE.md**

编辑文件: `CLAUDE.md`

在"当前工作重点"章节添加红利领取流程的索引。

- [ ] **Step 3: 提交文档更新**

```bash
git add flows/dividend-application/README.md CLAUDE.md
git commit -m "docs(dividend-application): update README and CLAUDE.md"
```

---

## Phase 5验收检查

- [ ] **验收Step: 运行所有测试**

```bash
bun test __tests__/flows/dividend-application.test.ts
```

Expected: 所有测试通过

- [ ] **验收Step: 提交Phase 5完成标记**

```bash
git add __tests__ flows/ CLAUDE.md
git commit -m "feat(dividend-application): complete Phase 5 - testing and verification"
```

---

## 最终验收检查

- [ ] **验收Step: 验证所有文件完整性**

```bash
ls -R flows/dividend-application/
ls -l generated/flow-configs/
ls -l lib/dividend-application/
ls -l components/dividend-application/
ls -l app/dividend-application/
ls -l app/api/dividend-application/
ls -l __tests__/flows/
```

Expected: 所有文件按计划创建

- [ ] **验收Step: 运行完整流程**

启动服务器，访问页面，手动测试完整流程（节点1→节点6）。

Expected: 流程顺利完成，无错误

- [ ] **验收Step: 创建最终提交**

```bash
git add .
git commit -m "feat(dividend-application): complete implementation - all phases finished"
```

---

## 实施计划完成

计划保存到: `docs/superpowers/plans/2026-04-24-dividend-application-implementation.md`

总计: 29个任务，5个阶段，15个工作日