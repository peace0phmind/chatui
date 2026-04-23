# 红利领取流程 Skill 设计文档

**设计日期**: 2026-04-24
**设计版本**: v1.0
**设计状态**: 待用户审查

---

## 1. 概述

### 1.1 设计背景

本文档定义了红利领取流程（dividend-application）的完整设计规范，基于以下需求：

1. **用户需求**：创建红利领取流程的完整skill结构，参照pension-application的规范格式
2. **交互模式**：混合交互模式（表单快捷选项 + AI自然语言对话并存）
3. **技术栈**：OpenUI组件 + Vercel AI SDK + PostgreSQL + Prisma
4. **流程特性**：纯线性流程，6个节点，无条件分支

### 1.2 流程定位

**流程名称**：红利领取流程（Dividend Application Flow）

**流程用途**：指导保单持有人完成红利领取申请，通过自然对话和表单节点混合交互方式收集必要信息并完成身份验证。

**适用场景**：
- 用户申请红利领取
- 保单状态为"有效"且有可领取金额
- 用户希望通过对话或快捷选项完成领取流程

**流程节点总数**：6个节点（纯线性流程）

---

## 2. 整体架构设计

### 2.1 技术架构

**技术栈组合**：

```
Markdown节点配置（定义字段和规则）
    ↓
OpenUI组件层（WelcomePolicyQuery、AmountConfirmation、BankAccountSelection等）
    ↓
Vercel AI SDK层（useChat hook处理对话）
    ↓
PostgreSQL + Prisma（Session数据持久化）
```

**架构职责**：

1. **Markdown层**：定义6个节点的字段、验证规则、显示信息、AI意图解析规则
2. **OpenUI层**：将Markdown配置渲染为交互组件，支持快捷选项和表单输入
3. **AI对话层**：通过Vercel AI SDK实现自然语言理解，将用户对话转化为表单操作
4. **数据层**：Session管理节点数据、对话历史、路由状态

### 2.2 混合交互模式设计

**用户交互方式**：

#### 快捷选项路径（快速推进）

用户点击预设的快捷按钮（如"全额领取 ¥12,345.67"），直接跳转到下一个节点，无需AI解析。适合熟悉流程、希望快速完成的用户。

#### 自然对话路径（灵活交互）

用户输入自然语言（如"我想领取5000元"），AI解析意图并调用对应的表单操作函数，AI生成对话回复引导用户继续。适合不确定如何操作、需要引导的用户。

#### 混合路径（推荐方式）

用户可以在任意节点选择快捷选项或自然对话，系统根据用户输入方式动态切换处理逻辑，提供最佳用户体验。

### 2.3 AI对话处理机制（关键创新）

每个节点配置中新增"AI对话配置"部分，定义：

- **节点引导对话**：AI在节点开始时生成的对话内容
- **AI意图解析规则**：定义如何将自然语言转化为表单操作
- **AI确认对话**：AI在表单数据填充后生成的确认对话

**处理流程**：

1. 用户输入自然语言（如"我想领取5000元"）
2. AI通过意图解析规则识别用户意图
3. AI调用表单操作函数：`fillAmount(5000)`
4. 表单组件自动填充金额字段
5. AI生成确认对话："好的，您本次领取金额为 ¥5,000.00..."
6. 系统等待用户下一步操作（快捷选项或自然对话）

---

## 3. 节点配置详细设计

### 3.1 节点总览

| 节点序号 | 节点ID | 节点名称 | 组件名称 | 执行顺序 |
|---------|--------|---------|----------|---------|
| 1 | `welcome-policy-query` | 欢迎与保单查询 | `WelcomePolicyQuery` | 第1个节点 |
| 2 | `amount-confirmation` | 领取金额确认 | `AmountConfirmation` | 第2个节点 |
| 3 | `bank-account-selection` | 收款账户选择 | `BankAccountSelection` | 第3个节点 |
| 4 | `information-confirmation` | 信息确认 | `InformationConfirmation` | 第4个节点 |
| 5 | `identity-verification` | 身份验证 | `IdentityVerification` | 第5个节点 |
| 6 | `application-result` | 申请结果 | `ApplicationResult` | 第6个节点 |

---

### 3.2 节点1：欢迎与保单查询

**节点ID**：`welcome-policy-query`

**节点名称**：欢迎与保单查询

**组件名称**：`WelcomePolicyQuery`

**执行顺序**：第1个节点

#### 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| - | - | - | - | 本节点无用户输入字段 |

#### 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 保单号 | `policyNo` | API查询 `/edor/listPolicy` | 显示完整保单号 |
| 产品名称 | `productName` | API查询 | 保单对应的产品名称 |
| 可领取金额 | `availableAmount` | API查询 | 格式化为货币（¥12,345.67） |
| 保单状态 | `policyStatus` | API查询 | 显示为"有效"（绿色状态指示） |

#### 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 红利领取 | `routeTo('amount-confirmation')` | 进入领取金额确认节点 |
| 查看明细 | `showPolicyDetail()` | 弹窗显示保单详细信息 |
| 取消 | `terminateFlow()` | 终止流程，返回首页 |

#### AI对话配置

**节点引导对话**：

```json
{
  "welcomeMessage": "您好！我是您的保单服务助手。请问有什么可以帮您？",
  "queryingMessage": "好的，我来帮您办理红利领取。正在为您查询可领取的保单..."
}
```

**意图解析规则**：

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

#### 节点规则

1. **API调用时机**：节点加载时自动调用 `/edor/listPolicy` 接口
2. **保单查询条件**：根据当前登录用户的身份信息查询
3. **保单状态验证**：只有状态为"有效"的保单才显示，否则提示"无可领取保单"

#### 下一步路由

**固定路由**：路由到 `amount-confirmation` 节点

---

### 3.3 节点2：领取金额确认

**节点ID**：`amount-confirmation`

**节点名称**：领取金额确认

**组件名称**：`AmountConfirmation`

**执行顺序**：第2个节点

#### 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `withdrawAmount` | number | 是 | > 0, <= availableAmount, 精度2位小数 | 用户领取金额 |

#### 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 可领取金额 | `availableAmount` | Session（节点1） | 从节点1传递过来 |
| 全额领取金额 | `fullAmount` | Session（节点1） | 显示在快捷选项中 |
| 部分领取后剩余 | `remainingAmount` | 计算字段 | availableAmount - withdrawAmount |

#### 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 全额领取 ¥{availableAmount} | `fillAmount(availableAmount)` | 自动填充全额，跳转到节点3 |
| 部分领取 | `showAmountInput()` | 显示金额输入框，等待用户输入 |
| 重新选择 | `routeBack('welcome-policy-query')` | 返回节点1，重新选择保单 |

#### AI对话配置

**节点引导对话**：

```json
{
  "message": "好的！本次可领取金额为 ¥{availableAmount}。请问您想领取多少？"
}
```

**意图解析规则**：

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

**确认对话模板**：

```json
{
  "messageTemplate": "好的，您本次领取金额为 ¥{withdrawAmount}。✅ 领取后剩余：¥{remainingAmount}。请确认领取方式 👇"
}
```

#### 节点规则

1. **金额计算**：部分领取后剩余金额实时计算（availableAmount - withdrawAmount）
2. **金额验证**：领取金额不能超过可领取金额，不能为0或负数
3. **精度处理**：金额保留2位小数

#### 下一步路由

**固定路由**：路由到 `bank-account-selection` 节点

---

### 3.4 节点3：收款账户选择

**节点ID**：`bank-account-selection`

**节点名称**：收款账户选择

**组件名称**：`BankAccountSelection`

**执行顺序**：第3个节点

#### 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `withdrawMethod` | string | 是 | enum: ['bankCard', 'universalAccount'] | 领取方式 |
| `selectedBankCard` | string | 条件必填 | 如果withdrawMethod='bankCard'则必填 | 选中的银行卡ID |
| `newBankCard` | object | 条件必填 | 如果选择添加新卡则必填 | 新银行卡信息 |

**newBankCard对象结构**：
- `bankName`：银行名称（string）
- `cardNumber`：银行卡号（string，16-19位数字）
- `accountName`：户名（string）

#### 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 已有银行卡列表 | `bankCards[]` | API查询 `/common/existBankInfoList` | 银行卡卡片列表 |
| 领取方式选项 | - | 固定选项 | 显示：银行卡收款 / 万能账户 |

**bankCards数组元素结构**：
- `bankCardId`：银行卡ID
- `bankName`：银行名称（如"工商银行"）
- `cardNumberMasked`：卡号掩码（如"****1234"）
- `accountName`：户名

#### 快捷选项定义

**领取方式选项**：

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 银行卡收款 | `selectWithdrawMethod('bankCard')` | 显示已有银行卡列表 |
| 万能账户 | `selectWithdrawMethod('universalAccount')` | 跳过银行卡选择，直接路由到节点4 |

**银行卡操作选项**：

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 使用这张卡 | `selectBankCard(bankCardId)` | 选中当前银行卡，路由到节点4 |
| 添加新卡 | `showAddNewCardForm()` | 显示添加新卡表单 |
| 换一张 | `showOtherBankCards()` | 显示其他银行卡选项 |

#### AI对话配置

**节点引导对话**：

```json
{
  "message": "请确认领取方式 👇"
}
```

**意图解析规则**：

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

**确认对话模板**：

```json
{
  "messageTemplate": "已选择收款账户：{bankName} ****{cardNumberMasked}（户名：{accountName}）。请核对以下领取信息 👇"
}
```

#### 节点规则

1. **API调用时机**：选择"银行卡收款"时调用 `/common/existBankInfoList` 接口
2. **银行卡显示**：以卡片列表形式展示，用户可以点击选择
3. **新卡添加**：如果用户选择添加新卡，需要验证银行卡格式

#### 下一步路由

**固定路由**：路由到 `information-confirmation` 节点

---

### 3.5 节点4：信息确认

**节点ID**：`information-confirmation`

**节点名称**：信息确认

**组件名称**：`InformationConfirmation`

**执行顺序**：第4个节点

#### 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| - | - | - | - | 本节点无用户输入字段，只做信息展示和确认 |

#### 显示信息（领取信息确认单）

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 保单号 | `policyNo` | Session（节点1） | 显示完整保单号 |
| 领取金额 | `withdrawAmount` | Session（节点2） | 格式化为货币 |
| 领取方式 | `withdrawMethod` | Session（节点3） | 显示"银行卡收款"或"万能账户" |
| 收款账户 | `bankName + cardNumberMasked` | Session（节点3） | 显示"工行 ****1234" |
| 户名 | `accountName` | Session（节点3） | 显示完整户名 |
| 预计到账 | `estimatedArrival` | 固定值 | 显示"1-5 个工作日" |

#### 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| ✅ 信息无误，提交申请 | `routeTo('identity-verification')` | 路由到身份验证节点 |
| 修改信息 | `showModifyOptions()` | 显示可修改字段列表，允许返回前序节点 |

#### AI对话配置

**节点引导对话**：

```json
{
  "message": "请核对以下领取信息 👇"
}
```

**意图解析规则**：

```json
{
  "intents": [
    {
      "pattern": "确认|信息无误|提交申请|没问题|是的",
      "action": "routeTo",
      "params": { "nodeId": "identity-verification" }
    },
    {
      "pattern": "修改|修改信息|改一下|不对",
      "action": "showModifyOptions",
      "response": "您可以修改以下信息：领取金额、收款账户。请告诉我您想修改哪一项？"
    },
    {
      "pattern": "修改金额|改金额|金额不对",
      "action": "routeBack",
      "params": { "nodeId": "amount-confirmation" }
    },
    {
      "pattern": "修改银行卡|改银行卡|银行卡不对",
      "action": "routeBack",
      "params": { "nodeId": "bank-account-selection" }
    }
  ],
  "fallbackResponse": "请确认领取信息是否正确，或者点击快捷选项。"
}
```

**确认对话模板**：

```json
{
  "message": "信息确认无误！接下来需要进行身份验证以保障您的资金安全。"
}
```

#### 节点规则

1. **信息聚合**：本节点聚合前3个节点的所有数据，形成完整确认单
2. **信息展示格式**：以卡片形式展示，类似"保单信息卡片"样式
3. **修改权限**：用户可以返回前序节点修改信息（金额、银行卡）

#### 下一步路由

**固定路由**：路由到 `identity-verification` 节点

---

### 3.6 节点5：身份验证

**节点ID**：`identity-verification`

**节点名称**：身份验证

**组件名称**：`IdentityVerification`

**执行顺序**：第5个节点

#### 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `verifyMethod` | string | 是 | enum: ['sms', 'face', 'password'] | 验证方式 |
| `verifyCode` | string | 条件必填 | 如果verifyMethod='sms'或'password'则必填 | 验证码或密码 |
| `faceVerifyResult` | object | 条件必填 | 如果verifyMethod='face'则必填 | 人脸识别结果对象 |

#### 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 手机号掩码 | `phoneMasked` | Session（用户信息） | 显示如"138****1234" |
| 验证倒计时 | `smsCountdown` | 前端计算 | 60秒倒计时，可重新发送 |

#### 快捷选项定义

**验证方式选项**：

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 短信验证 | `selectVerifyMethod('sms')` | 显示短信验证码输入框 |
| 人脸识别 | `selectVerifyMethod('face')` | 启动人脸识别组件 |
| 密码验证 | `selectVerifyMethod('password')` | 显示密码输入框 |

**短信验证操作**：

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 发送验证码 | `sendSmsCode()` | 调用API发送短信验证码 |
| 重新发送 ({countdown}s) | `resendSmsCode()` | 倒计时结束后可重新发送 |

#### AI对话配置

**节点引导对话**：

```json
{
  "message": "为了保障您的资金安全，需要进行身份验证。请选择验证方式 👇"
}
```

**意图解析规则**：

```json
{
  "intents": [
    {
      "pattern": "短信验证|短信|验证码|用短信",
      "action": "selectVerifyMethod",
      "params": { "method": "sms" },
      "response": "验证码已发送至 {phoneMasked}，请在下方输入验证码"
    },
    {
      "pattern": "人脸识别|人脸|刷脸",
      "action": "selectVerifyMethod",
      "params": { "method": "face" },
      "response": "正在启动人脸识别，请将面部对准摄像头..."
    },
    {
      "pattern": "密码验证|密码|用密码",
      "action": "selectVerifyMethod",
      "params": { "method": "password" },
      "response": "请输入您的账户密码"
    },
    {
      "pattern": "输入验证码|验证码是|验证码:(\\d{6})|(\\d{6})",
      "action": "fillVerifyCode",
      "params": { "code": "$1" }
    },
    {
      "pattern": "重新发送|重发|再发一次",
      "action": "resendSmsCode",
      "response": "验证码已重新发送"
    }
  ],
  "fallbackResponse": "请选择验证方式（短信验证、人脸识别或密码验证），或告诉我验证码。"
}
```

**验证成功对话模板**：

```json
{
  "message": "✅ 验证通过！正在为您提交申请..."
}
```

**验证失败对话模板**：

```json
{
  "messageTemplate": "❌ 验证失败：{errorMessage}。您可以重新尝试或选择其他验证方式。"
}
```

#### 节点规则

1. **短信验证码格式**：6位数字
2. **验证码有效期**：60秒（倒计时显示）
3. **验证失败次数限制**：最多3次，超过后提示选择其他验证方式
4. **API调用**：
   - 发送验证码：`/common/sendSmsCode`
   - 验证验证码：`/common/validateSmsCode`
   - 人脸识别：调用第三方人脸识别API
   - 密码验证：`/common/validatePassword`

#### 下一步路由

**固定路由**：路由到 `application-result` 节点

---

### 3.7 节点6：申请结果

**节点ID**：`application-result`

**节点名称**：申请结果

**组件名称**：`ApplicationResult`

**执行顺序**：第6个节点（流程结束）

#### 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| - | - | - | - | 本节点无用户输入字段，只展示申请结果 |

#### 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 申请状态 | `applicationStatus` | API返回 | 显示"🎉 申请成功！" |
| 领取金额 | `withdrawAmount` | Session（节点2） | 格式化为货币 |
| 预计到账 | `estimatedArrival` | 固定值 | 显示"1-5 个工作日" |
| 收款账户 | `bankName + cardNumberMasked` | Session（节点3） | 显示"工行 ****1234" |
| 申请编号 | `applicationNo` | API返回 | 格式如"ED20260424001" |

#### 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 查看申请记录 | `viewApplicationRecord(applicationNo)` | 跳转到申请记录查询页面 |
| 返回首页 | `routeToHome()` | 返回保单服务首页 |
| 继续办理 | `restartFlow()` | 重新开始红利领取流程 |

#### AI对话配置

**节点引导对话**：

```json
{
  "message": "🎉 申请成功！您的红利领取申请已提交。"
}
```

**申请详情展示对话**：

```json
{
  "messageTemplate": "✅ 领取金额：¥{withdrawAmount}\n📅 预计到账：{estimatedArrival}\n💳 收款账户：{bankName} ****{cardNumberMasked}\n\n📋 申请编号：{applicationNo}\n\n请保存申请编号，用于查询申请状态。"
}
```

**后续操作引导对话**：

```json
{
  "message": "接下来您可以：查看申请记录、返回首页、或继续办理其他业务。"
}
```

**意图解析规则**：

```json
{
  "intents": [
    {
      "pattern": "查看申请记录|申请记录|查询申请",
      "action": "viewApplicationRecord",
      "params": { "applicationNo": "current" }
    },
    {
      "pattern": "返回首页|首页|回到首页",
      "action": "routeToHome"
    },
    {
      "pattern": "继续办理|继续|再办一次|重新办理",
      "action": "restartFlow"
    },
    {
      "pattern": "再见|谢谢|不用了",
      "action": "closeChat",
      "response": "感谢您的使用！如有其他问题，随时联系我们。祝您生活愉快！👋"
    }
  ],
  "fallbackResponse": "您可以选择：查看申请记录、返回首页、或继续办理其他业务。"
}
```

#### 节点规则

1. **申请编号生成**：格式为 `ED + YYYYMMDD + XXXXXX`（ED代表红利领取，6位序号）
2. **API调用**：
   - 提交申请：`/edor/saveEdorApplyData`
   - 正式提交：`/edor/edorSubmit`
   - 返回申请编号
3. **Session状态更新**：标记为"已完成"，保留申请记录24小时
4. **流程完成**：本节点为流程终点，无后续节点

#### 下一步路由

**流程结束**：路由到流程完成（`flow-complete`）

---

## 4. 路由规则

### 4.1 线性流程路由图

```
welcome-policy-query（欢迎与保单查询）
↓ [用户选择红利领取]
amount-confirmation（领取金额确认）
↓ [用户输入金额]
bank-account-selection（收款账户选择）
↓ [用户选择银行卡]
information-confirmation（信息确认）
↓ [用户确认信息]
identity-verification（身份验证）
↓ [验证成功]
application-result（申请结果）
↓
流程完成（flow-complete）
```

**说明**：
- 纯线性流程，无条件分支
- 所有用户都经过相同6个节点
- 每个节点完成后自动路由到下一个节点

### 4.2 路由触发条件

| 节点 | 路由触发条件 | 下一个节点 |
|------|------------|-----------|
| welcome-policy-query | 用户选择"红利领取"或AI识别意图 | amount-confirmation |
| amount-confirmation | 用户输入金额并验证通过 | bank-account-selection |
| bank-account-selection | 用户选择银行卡或万能账户 | information-confirmation |
| information-confirmation | 用户确认信息无误 | identity-verification |
| identity-verification | 验证成功（短信/人脸/密码） | application-result |
| application-result | 申请提交成功，生成申请编号 | flow-complete（流程结束） |

---

## 5. 数据流转规则

### 5.1 Session数据结构

```typescript
interface DividendSession {
  sessionId: string;
  flowId: 'dividend-application';
  flowType: 'standard';
  
  // 节点数据（按节点存储）
  nodeData: {
    welcome-policy-query?: {
      policyNo: string;
      productName: string;
      availableAmount: number;
      policyStatus: string;
      completedAt: Date;
    };
    
    amount-confirmation?: {
      withdrawAmount: number;
      remainingAmount: number;
      completedAt: Date;
    };
    
    bank-account-selection?: {
      withdrawMethod: 'bankCard' | 'universalAccount';
      selectedBankCard?: {
        bankCardId: string;
        bankName: string;
        cardNumberMasked: string;
        accountName: string;
      };
      newBankCard?: {
        bankName: string;
        cardNumber: string;
        accountName: string;
      };
      completedAt: Date;
    };
    
    information-confirmation?: {
      confirmedAt: Date;
    };
    
    identity-verification?: {
      verifyMethod: 'sms' | 'face' | 'password';
      verifyCode?: string;
      faceVerifyResult?: object;
      verifiedAt: Date;
    };
    
    application-result?: {
      applicationNo: string;
      submittedAt: Date;
      status: 'completed';
    };
  };
  
  // 路由状态
  currentNode: string;
  nodeHistory: string[];
  
  // 对话历史
  conversationHistory: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    node?: string;
  }>;
  
  // Session元数据
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  status: 'active' | 'completed' | 'expired';
}
```

### 5.2 节点间数据传递规则

**数据流向**：

```
节点1 → policyNo, productName, availableAmount → 节点2
节点2 → withdrawAmount, remainingAmount → 节点3
节点3 → withdrawMethod, bankCardInfo → 节点4
节点4 → 聚合所有前序节点数据 → 节点5
节点5 → verifyMethod, verifyCode → 节点6
节点6 → applicationNo → 流程完成
```

### 5.3 派生字段计算规则

| 派生字段 | 计算公式 | 计算时机 | 所属节点 |
|---------|---------|---------|---------|
| `remainingAmount` | `availableAmount - withdrawAmount` | 用户输入金额后实时计算 | 节点2 |
| `estimatedArrival` | 固定值："1-5 个工作日" | 节点加载时 | 节点4、节点6 |
| `applicationNo` | `ED + YYYYMMDD + XXXXXX` | API返回后 | 节点6 |

### 5.4 Session数据持久化策略

**保存时机**：
1. 节点完成时：每个节点完成后保存节点数据到Session
2. 路由决策时：每次路由时更新`currentNode`和`nodeHistory`
3. 用户对话时：每次对话追加到`conversationHistory`
4. 流程完成时：标记Session状态为`completed`

**Session过期管理**：
- 过期时间：24小时
- 过期处理：Session过期后自动删除
- 用户提示："流程已过期，请重新开始"

**Session恢复机制**：
- 恢复条件：Session未过期且状态为`active`
- 恢复内容：加载Session数据，恢复到`currentNode`节点
- 恢复提示："您好！您有一笔未完成的红利领取申请，是否继续办理？"

---

## 6. 验证规则

### 6.1 金额验证规则

**验证字段**：`withdrawAmount`

**验证时机**：节点2用户输入后

**验证算法**：

```typescript
function validateAmountFormat(amount: any): ValidationResult {
  if (typeof amount !== 'number') {
    return { valid: false, error: '金额必须为数字' };
  }
  
  const decimalPart = (amount.toString().split('.')[1] || '').length;
  if (decimalPart > 2) {
    return { valid: false, error: '金额最多保留2位小数' };
  }
  
  return { valid: true };
}

function validateAmountRange(amount: number, availableAmount: number): ValidationResult {
  if (amount <= 0) {
    return { valid: false, error: '领取金额必须大于0' };
  }
  
  if (amount > availableAmount) {
    return { valid: false, error: `领取金额不能超过可领取金额 ¥${availableAmount.toFixed(2)}` };
  }
  
  return { valid: true };
}

function validateWithdrawAmount(amount: any, availableAmount: number): ValidationResult {
  const formatResult = validateAmountFormat(amount);
  if (!formatResult.valid) return formatResult;
  
  const rangeResult = validateAmountRange(amount, availableAmount);
  if (!rangeResult.valid) return rangeResult;
  
  return { valid: true };
}
```

### 6.2 银行卡验证规则

**验证字段**：`cardNumber`（新增银行卡时）

**验证时机**：节点3用户添加新银行卡时

**验证算法**：

```typescript
function validateCardNumberFormat(cardNumber: string): ValidationResult {
  if (cardNumber.length < 16 || cardNumber.length > 19) {
    return { valid: false, error: '银行卡号必须为16-19位数字' };
  }
  
  if (!/^\d+$/.test(cardNumber)) {
    return { valid: false, error: '银行卡号只能包含数字' };
  }
  
  return { valid: true };
}

function validateBankName(bankName: string): ValidationResult {
  if (!bankName || bankName.trim() === '') {
    return { valid: false, error: '银行名称不能为空' };
  }
  
  return { valid: true };
}

function validateAccountName(accountName: string): ValidationResult {
  if (!accountName || accountName.trim() === '') {
    return { valid: false, error: '户名不能为空' };
  }
  
  if (accountName.length < 2 || accountName.length > 20) {
    return { valid: false, error: '户名长度应为2-20字符' };
  }
  
  return { valid: true };
}

function validateNewBankCard(bankCard: NewBankCard): ValidationResult {
  const bankNameResult = validateBankName(bankCard.bankName);
  if (!bankNameResult.valid) return bankNameResult;
  
  const cardNumberResult = validateCardNumberFormat(bankCard.cardNumber);
  if (!cardNumberResult.valid) return cardNumberResult;
  
  const accountNameResult = validateAccountName(bankCard.accountName);
  if (!accountNameResult.valid) return accountNameResult;
  
  return { valid: true };
}
```

### 6.3 验证码验证规则

**验证字段**：`verifyCode`

**验证时机**：节点5用户输入验证码后

**验证算法**：

```typescript
function validateSmsCodeFormat(code: string): ValidationResult {
  if (code.length !== 6) {
    return { valid: false, error: '验证码必须为6位数字' };
  }
  
  if (!/^\d{6}$/.test(code)) {
    return { valid: false, error: '验证码只能包含数字' };
  }
  
  return { valid: true };
}

async function validateSmsCodeCorrectness(code: string, sessionId: string): ValidationResult {
  try {
    const response = await fetch('/api/common/validateSmsCode', {
      method: 'POST',
      body: JSON.stringify({ code, sessionId })
    });
    
    const result = await response.json();
    
    if (!result.success) {
      return { valid: false, error: result.message || '验证码错误' };
    }
    
    return { valid: true };
  } catch (error) {
    return { valid: false, error: '验证码验证失败，请稍后重试' };
  }
}

async function validateVerifyCode(code: string, sessionId: string, session: Session): ValidationResult {
  if (session.verifyFailureCount >= 3) {
    return { valid: false, error: '验证失败次数过多，请选择其他验证方式' };
  }
  
  const formatResult = validateSmsCodeFormat(code);
  if (!formatResult.valid) return formatResult;
  
  const correctnessResult = await validateSmsCodeCorrectness(code, sessionId);
  if (!correctnessResult.valid) {
    session.verifyFailureCount++;
    return correctnessResult;
  }
  
  session.verifyFailureCount = 0;
  return { valid: true };
}
```

### 6.4 API调用验证规则

| API路径 | 调用时机 | 验证要求 | 失败处理 |
|--------|---------|---------|---------|
| `/edor/listPolicy` | 节点1加载时 | 返回保单列表不能为空 | 提示"无可领取保单" |
| `/common/existBankInfoList` | 节点3选择银行卡收款时 | 返回银行卡列表 | 提示"无已有银行卡，请添加新卡" |
| `/common/sendSmsCode` | 节点5发送验证码时 | 发送成功 | 提示"验证码发送失败" |
| `/common/validateSmsCode` | 节点5验证验证码时 | 验证成功 | 提示"验证码错误" |
| `/edor/saveEdorApplyData` | 节点6提交申请前 | 保存成功 | 提示"申请数据保存失败" |
| `/edor/edorSubmit` | 节点6正式提交时 | 提交成功并返回申请编号 | 提示"申请提交失败" |

---

## 7. AI对话处理实现要点

### 7.1 意图解析实现

**核心技术**：使用Vercel AI SDK的`useChat` hook + OpenAI/Anthropic API

**实现策略**：

1. **正则匹配优先**：对于明确意图（如"全额领取"、"领取5000元"),使用正则匹配快速识别
2. **AI理解兜底**：对于模糊意图（如"我想取一部分钱"),调用AI API理解用户意图
3. **意图验证机制**：AI解析意图后，通过确认对话让用户确认是否正确

**示例实现**：

```typescript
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

### 7.2 AI对话模板变量替换

**模板变量**：`{withdrawAmount}`, `{availableAmount}`, `{bankName}`, `{cardNumberMasked}`等

**替换机制**：

```typescript
function fillTemplate(template: string, session: DividendSession): string {
  const variables = extractTemplateVariables(template);
  let filled = template;
  
  for (const varName of variables) {
    const value = getValueFromSession(varName, session);
    filled = filled.replace(`{${varName}}`, formatValue(value));
  }
  
  return filled;
}
```

### 7.3 AI上下文管理

**上下文内容**：
- 当前节点信息（节点ID、节点名称）
- Session数据（已完成的节点数据）
- 对话历史（最近10轮对话）
- 可用快捷选项列表

**上下文长度控制**：
- 限制对话历史长度（最近10轮）
- 使用prompt caching减少重复内容
- 精简Session数据传递（只传递必要字段）

---

## 8. 技术实现要点

### 8.1 OpenUI组件实现

**组件清单**：

```
components/dividend-application/
├── WelcomePolicyQuery.tsx
├── AmountConfirmation.tsx
├── BankAccountSelection.tsx
├── InformationConfirmation.tsx
├── IdentityVerification.tsx
├── ApplicationResult.tsx
└── DividendChatContainer.tsx（主容器组件）
```

**组件职责**：
- 读取节点配置（Markdown文件）
- 渲染显示信息（卡片、表格）
- 提供快捷选项（按钮、链接）
- 处理用户输入（表单、验证）
- 调用意图解析函数（处理自然语言）

### 8.2 Vercel AI SDK集成

**核心Hook**：`useChat`

**配置**：

```typescript
const { messages, input, handleSubmit } = useChat({
  api: '/api/dividend-application/chat',
  initialMessages: [
    { role: 'assistant', content: '您好！我是您的保单服务助手...' }
  ],
  body: {
    sessionId: currentSessionId,
    currentNode: currentNodeId
  }
});
```

### 8.3 Session管理实现

**Prisma Schema**：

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

**Session过期清理**：
- 定时任务：每小时清理过期Session
- 状态更新：流程完成时标记为`completed`

---

## 9. 交付文件结构

### 9.1 Skill目录结构

```
flows/dividend-application/
├── SKILL.md                              # 核心技能文件（Agent指令）
├── README.md                             # 使用说明
├── assets/
│   └── ui/
│       ├── welcome-policy-query.md       # 节点1配置
│       ├── amount-confirmation.md        # 节点2配置
│       ├── bank-account-selection.md     # 节点3配置
│       ├── information-confirmation.md   # 节点4配置
│       ├── identity-verification.md      # 节点5配置
│       └── application-result.md         # 节点6配置
└── references/
    ├── validation-rules.md               # 验证规则（完整算法）
    ├── routing-rules.md                  # 路由规则（完整规则）
    ├── data-flow.md                      # 数据流转规则
    └── ai-intent-parsing.md              # AI意图解析规则（新增）
```

### 9.2 生成代码文件结构

```
generated/flow-configs/
├── dividend-application-schema.ts        # TypeScript类型定义

components/dividend-application/
├── WelcomePolicyQuery.tsx                # 节点1组件
├── AmountConfirmation.tsx                # 节点2组件
├── BankAccountSelection.tsx              # 节点3组件
├── InformationConfirmation.tsx           # 节点4组件
├── IdentityVerification.tsx              # 节点5组件
├── ApplicationResult.tsx                 # 节点6组件
└── DividendChatContainer.tsx             # 主容器组件

app/dividend-application/
└── page.tsx                              # 流程主页面

api/dividend-application/
└── chat/
    └── route.ts                          # AI对话API路由

lib/dividend-application/
├── session.ts                            # Session管理
├── intent-parser.ts                      # AI意图解析
├── validation.ts                         # 验证函数
└ └── data-aggregation.ts                 # 数据聚合

__tests__/flows/
└── dividend-application.test.ts          # 集成测试
```

---

## 10. 与pension-application对比

### 10.1 相似点

1. **节点配置格式相同**：都使用Markdown定义节点字段、显示信息、快捷选项
2. **数据流转机制相同**：Session按节点存储数据，节点间数据传递
3. **验证规则文件相同**：都有validation-rules.md、routing-rules.md、data-flow.md
4. **技术栈相同**：OpenUI + Vercel AI SDK + PostgreSQL + Prisma

### 10.2 差异点

| 维度 | pension-application | dividend-application |
|------|--------------------|--------------------|
| 流程类型 | 有条件分支（age >= 60 / age < 60） | 纯线性流程，无条件分支 |
| AI对话处理 | 无AI对话，纯表单交互 | 混合模式（表单 + AI对话） |
| 节点数量 | 5个节点（标准流程）/ 5个节点（特殊流程） | 6个节点（固定） |
| AI意图解析 | 无 | 新增AI意图解析规则文件 |
| 意图解析配置 | 无 | 每个节点新增"AI对话配置"部分 |
| 验证方式 | 身份证验证为主 | 短信/人脸/密码三种验证方式 |

### 10.3 新增内容

**dividend-application新增**：

1. **AI对话配置**：每个节点新增AI引导对话、意图解析规则、确认对话模板
2. **ai-intent-parsing.md文件**：定义AI意图解析的完整规则和实现算法
3. **混合交互模式**：支持快捷选项和自然语言对话并存
4. **意图解析函数**：将自然语言转化为表单操作的函数实现
5. **AI上下文管理**：管理对话历史、Session数据、节点信息传递给AI

---

## 11. 设计决策记录

### 11.1 为什么选择混合交互模式？

**决策理由**：

1. **用户体验最佳**：用户可以根据习惯选择快速路径（快捷选项）或灵活路径（自然对话）
2. **降低学习成本**：新用户可以通过自然对话理解流程，老用户可以通过快捷选项快速推进
3. **技术可行性高**：OpenUI和Vercel AI SDK天然支持组件 + 对话混合模式
4. **符合项目定位**：项目是ChatUI平台，强调对话交互能力

### 11.2 为什么选择纯线性流程？

**决策理由**：

1. **业务需求**：红利领取流程没有复杂的条件分支（所有用户都经过相同步骤）
2. **简化实现**：纯线性流程路由规则简单，减少开发复杂度
3. **用户理解**：线性流程更容易理解，用户明确知道流程进度
4. **Demo定位**：这是Demo项目，不需要复杂的业务分支逻辑

### 11.3 为什么新增AI意图解析规则文件？

**决策理由**：

1. **规范化管理**：意图解析规则复杂，需要独立文件管理（避免节点配置膨胀）
2. **可维护性**：意图规则可能频繁调整（如添加新的对话模式），独立文件便于维护
3. **复用性**：意图解析算法可以复用到其他流程（如medical-claim流程）
4. **开发便利**：开发者可以快速查阅意图解析规则，无需阅读所有节点配置

---

## 12. 后续实施计划

### 12.1 实施阶段划分

**Phase 1**：节点配置文件撰写（预计2天）
- 撰写6个节点Markdown配置文件
- 撰写validation-rules.md、routing-rules.md、data-flow.md、ai-intent-parsing.md
- 撰写SKILL.md和README.md

**Phase 2**：OpenUI组件开发（预计5天）
- 开发6个节点组件
- 开发主容器组件DividendChatContainer
- 开发意图解析函数库

**Phase 3**：Vercel AI SDK集成（预计3天）
- 集成useChat hook
- 开发/api/dividend-application/chat路由
- 实现AI上下文管理

**Phase 4**：Session管理实现（预计2天）
- 定义Prisma Schema
- 实现Session CRUD操作
- 实现Session过期清理

**Phase 5**：API集成与测试（预计3天）
- 集成保单查询、银行卡查询、验证码等API
- 开发集成测试
- 开发E2E测试

**总计**：约15天完成完整流程

---

## 附录

### 附录A：API接口清单

| API路径 | 功能 | 调用节点 |
|--------|------|---------|
| `/edor/listPolicy` | 查询可领取保单 | 节点1 |
| `/common/existBankInfoList` | 查询已有银行卡 | 节点3 |
| `/common/sendSmsCode` | 发送短信验证码 | 节点5 |
| `/common/validateSmsCode` | 验证短信验证码 | 节点5 |
| `/common/validatePassword` | 验证密码 | 节点5 |
| `/edor/saveEdorApplyData` | 保存申请数据 | 节点6 |
| `/edor/edorSubmit` | 正式提交申请 | 节点6 |

### 附录B：申请编号生成规则

**格式**：`ED + YYYYMMDD + XXXXXX`

**说明**：
- `ED`：红利领取（Dividend）标识
- `YYYYMMDD`：申请日期
- `XXXXXX`：6位序号（随机生成，范围100000-999999）

**示例**：
- `ED20260424001`：2026年4月24日第001号申请
- `ED20260424123456`：2026年4月24日第123456号申请

**唯一性验证**：检查数据库是否已存在该编号，如果存在则重新生成

---

**设计文档结束**

**文档版本**：v1.0
**创建日期**：2026-04-24
**最后更新**：2026-04-24
**待审查**：请用户审查此设计文档后，开始撰写实施计划