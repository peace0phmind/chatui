# 分红领取申请流程路由规则

## 概述

**文件目的**: 定义分红领取申请流程的路由规则，包括节点间路由、决策点判断、流程终止条件。

**适用范围**:
- 6个节点的路由逻辑
- 5个决策点的判断规则
- 3种流程终止场景
- 路由状态管理

**路由规则分类**:
- **节点路由**: 标准节点间路由（policy-list-entry → info-input → payment-info → confirmation → verification → result）
- **决策点路由**: 基于业务规则的条件路由（checkStatus、getType、method、edorStatus）
- **终止路由**: 流程阻断和失败终止路由

---

## 标准流程路由图

### 银行卡领取完整流程（getType=2）

```
保单列表入口 (policy-list-entry)
    ↓
checkStatus判断 (LB节点规则校验)
├─ checkStatus="0" (阻断) → 流程终止，弹窗提示
├─ checkStatus="1" (通过) → 信息录入
    ↓
信息录入 (info-input)
    ↓
checkStatus判断 (XQ节点规则校验)
├─ checkStatus="0" (阻断) → 流程终止，弹窗提示
├─ checkStatus="1" (通过) → getType判断
│   ├─ getType="2" (银行卡) → 收付费信息
│   └─ getType="6" (万能账户) → 弹窗初始费用提示 → 信息确认
├─ checkStatus="2" (非阻断) → 弹窗确认
│   ├─ 用户确认继续 → getType判断
│   └─ 用户取消 → 流程终止
├─ checkStatus="3" (反洗钱) → 跳转bbedorUrl → 返回重新校验
└─ checkStatus="4" (影像件) → 跳转certFile → 返回重新校验
    ↓
收付费信息 (payment-info) [仅getType=2]
    ↓
信息确认 (confirmation)
    ↓
身份识别 (verification)
    ↓
method判断 (身份认证方式)
├─ method="1" (短信验证) → SMSVerify → 提交申请
├─ method="2" (人脸识别) → FaceVerify → 提交申请
├─ method="1_2" (组合认证) → SMSVerify → FaceVerify → 提交申请
├─ method="2_1" (组合认证) → FaceVerify → SMSVerify → 提交申请
└─ method="4" (无需识别) → 直接提交申请
    ↓
申请结果 (result)
    ↓
edorStatus判断 (申请状态)
├─ edorStatus="0" + getType="2" → "领取金额预计在1-5个工作日内到账"
├─ edorStatus="0" + getType="6" → "转入万能账户成功"
├─ edorStatus="2" + getType="2" → "申请成功，请等待审批"
├─ edorStatus="2" + getType="6" → "申请成功，请等待审批"
└─ resultCode="2" (申请失败) → 显示失败原因 → 流程终止
```

---

## 万能账户流程路由图

### 万能账户领取简化流程（getType=6）

```
保单列表入口 (policy-list-entry)
    ↓
checkStatus判断 (LB节点规则校验)
├─ checkStatus="0" → 流程终止
└─ checkStatus="1" → 信息录入
    ↓
信息录入 (info-input)
    ↓
checkStatus判断 (XQ节点规则校验)
├─ checkStatus="1" → getType判断
│   └─ getType="6" → 弹窗初始费用提示
└─ checkStatus="0"/"2"/"3"/"4" → (同标准流程处理)
    ↓
信息确认 (confirmation) [跳过收付费信息节点]
    ↓
身份识别 (verification)
    ↓
申请结果 (result)
    ↓
edorStatus判断
├─ edorStatus="0" + getType="6" → "转入万能账户成功"
├─ edorStatus="2" + getType="6" → "申请成功，请等待审批"
└─ resultCode="2" → 显示失败原因
```

**关键差异**:
- **跳过节点**: getType=6 时跳过 payment-info 节点
- **弹窗提示**: getType=6 时在 info-input → confirmation 之间弹出初始费用提示
- **结果文案**: getType=6 显示 "转入万能账户成功"

---

## 决策点路由规则详解

### 决策点1: checkStatus（LB节点规则校验）

**判断时机**: 保单列表入口 → 信息录入

**判断条件**:
```typescript
interface LBCheckStatus {
  checkStatus: "0" | "1"; // LB节点仅返回0或1
  message?: string; // 阻断原因
}
```

**路由分支**:

| checkStatus | 含义 | 路由目标 | 用户提示 |
|-------------|------|---------|---------|
| "0" | 阻断 | 流程终止 | 弹窗显示阻断原因 |
| "1" | 通过 | info-input | 无 |

**路由代码示例**:
```typescript
function routeLBCheckStatus(result: LBCheckStatus): string {
  if (result.checkStatus === "0") {
    // 弹窗显示阻断原因
    showModal({
      title: "无法办理",
      content: result.message || "该保单不满足办理条件",
      onConfirm: () => {
        // 流程终止，返回保单列表
        terminateFlow();
      }
    });
    return "terminate";
  }

  if (result.checkStatus === "1") {
    // 路由到信息录入节点
    return "info-input";
  }

  // 未知状态，记录错误
  console.error("Unknown checkStatus:", result.checkStatus);
  return "terminate";
}
```

---

### 决策点2: checkStatus（XQ节点规则校验）

**判断时机**: 信息录入 → 收付费信息/信息确认

**判断条件**:
```typescript
interface XQCheckStatus {
  checkStatus: "0" | "1" | "2" | "3" | "4";
  message?: string; // 提示信息
  bbedorUrl?: string; // 反洗钱跳转URL
  certFile?: string; // 影像件跳转URL
  getType?: "2" | "6"; // 领取方式
}
```

**路由分支**:

| checkStatus | 含义 | 路由目标 | 用户交互 |
|-------------|------|---------|---------|
| "0" | 阻断 | 流程终止 | 弹窗显示阻断原因 |
| "1" | 通过 | getType判断 | 无 |
| "2" | 非阻断 | 弹窗确认 → getType判断 | 弹窗确认，允许继续 |
| "3" | 反洗钱 | 跳转bbedorUrl → 返回重新校验 | 跳转外部系统 |
| "4" | 影像件 | 跳转certFile → 返回重新校验 | 跳转影像件页面 |

**路由代码示例**:
```typescript
async function routeXQCheckStatus(result: XQCheckStatus): Promise<string> {
  switch (result.checkStatus) {
    case "0":
      // 阻断场景
      showModal({
        title: "无法办理",
        content: result.message || "该保单不满足办理条件",
        onConfirm: () => terminateFlow()
      });
      return "terminate";

    case "1":
      // 直接进入getType判断
      return routeGetType(result.getType);

    case "2":
      // 非阻断场景，弹窗确认
      const confirmed = await showConfirmModal({
        title: "提示",
        content: result.message || "存在非阻断性规则，是否继续？",
        confirmText: "继续办理",
        cancelText: "取消"
      });

      if (confirmed) {
        return routeGetType(result.getType);
      } else {
        terminateFlow();
        return "terminate";
      }

    case "3":
      // 反洗钱场景，跳转外部系统
      window.location.href = result.bbedorUrl;
      // 用户在外部系统完成后返回，重新调用校验接口
      return "revalidate";

    case "4":
      // 影像件场景，跳转影像件页面
      window.location.href = result.certFile;
      // 用户上传影像件后返回，重新调用校验接口
      return "revalidate";

    default:
      console.error("Unknown checkStatus:", result.checkStatus);
      return "terminate";
  }
}

function routeGetType(getType: "2" | "6"): string {
  if (getType === "2") {
    return "payment-info"; // 银行卡领取
  } else if (getType === "6") {
    // 弹窗初始费用提示
    showModal({
      title: "初始费用提示",
      content: "转入万能账户将收取初始费用，是否继续？",
      onConfirm: () => {
        // 路由到信息确认节点（跳过收付费信息）
        return "confirmation";
      }
    });
    return "confirmation"; // 万能账户领取
  }
  return "terminate";
}
```

---

### 决策点3: getType（领取方式）

**判断时机**: 信息录入 → 收付费信息/信息确认

**判断条件**:
```typescript
type GetType = "2" | "6";

interface GetTypeResult {
  getType: GetType;
  bankAccountInfo?: BankAccountInfo; // 银行卡信息（getType=2）
  universalAccountInfo?: UniversalAccountInfo; // 万能账户信息（getType=6）
}
```

**路由分支**:

| getType | 含义 | 路由目标 | 节点差异 |
|---------|------|---------|---------|
| "2" | 银行卡领取 | payment-info | 需要填写收付费信息 |
| "6" | 万能账户领取 | confirmation (跳过payment-info) | 弹窗初始费用提示，跳过收付费信息 |

**路由代码示例**:
```typescript
function routeGetType(result: GetTypeResult): string {
  switch (result.getType) {
    case "2":
      // 银行卡领取，路由到收付费信息节点
      return "payment-info";

    case "6":
      // 万能账户领取，弹窗初始费用提示
      showModal({
        title: "初始费用提示",
        content: "转入万能账户将收取初始费用，具体费用标准请咨询客服。是否继续？",
        onConfirm: () => {
          // 路由到信息确认节点（跳过收付费信息）
          navigateToNode("confirmation");
        },
        onCancel: () => {
          // 用户取消，返回信息录入节点
          navigateToNode("info-input");
        }
      });
      return "confirmation";

    default:
      console.error("Unknown getType:", result.getType);
      return "terminate";
  }
}
```

---

### 决策点4: method（身份认证方式）

**判断时机**: 信息确认 → 身份识别

**判断条件**:
```typescript
type Method = "1" | "2" | "1_2" | "2_1" | "4";

interface MethodResult {
  method: Method;
  smsVerifyInfo?: SMSVerifyInfo; // 短信验证信息
  faceVerifyInfo?: FaceVerifyInfo; // 人脸识别信息
}
```

**路由分支**:

| method | 含义 | 认证流程 | 路由目标 |
|--------|------|---------|---------|
| "1" | 短信验证 | SMSVerify → 提交申请 | result |
| "2" | 人脸识别 | FaceVerify → 提交申请 | result |
| "1_2" | 组合认证 | SMSVerify → FaceVerify → 提交申请 | result |
| "2_1" | 组合认证 | FaceVerify → SMSVerify → 提交申请 | result |
| "4" | 无需识别 | 直接提交申请 | result |

**路由代码示例**:
```typescript
async function routeMethod(result: MethodResult): Promise<string> {
  const { method } = result;

  switch (method) {
    case "1":
      // 短信验证
      await performSMSVerify(result.smsVerifyInfo);
      await submitApplication();
      return "result";

    case "2":
      // 人脸识别
      await performFaceVerify(result.faceVerifyInfo);
      await submitApplication();
      return "result";

    case "1_2":
      // 组合认证：短信 → 人脸
      await performSMSVerify(result.smsVerifyInfo);
      await performFaceVerify(result.faceVerifyInfo);
      await submitApplication();
      return "result";

    case "2_1":
      // 组合认证：人脸 → 短信
      await performFaceVerify(result.faceVerifyInfo);
      await performSMSVerify(result.smsVerifyInfo);
      await submitApplication();
      return "result";

    case "4":
      // 无需识别，直接提交
      await submitApplication();
      return "result";

    default:
      console.error("Unknown method:", method);
      return "terminate";
  }
}

async function performSMSVerify(info: SMSVerifyInfo): Promise<void> {
  // 发送短信验证码
  await sendSMSCode(info.phoneNumber);

  // 用户输入验证码
  const code = await getUserInputForSMSCode();

  // 验证短信验证码
  const isValid = await verifySMSCode(code);
  if (!isValid) {
    throw new Error("短信验证失败");
  }
}

async function performFaceVerify(info: FaceVerifyInfo): Promise<void> {
  // 调用人脸识别SDK
  const result = await faceRecognitionSDK.verify(info);

  if (!result.success) {
    throw new Error("人脸识别失败");
  }
}

async function submitApplication(): Promise<void> {
  // 提交申请到后端
  const response = await fetch("/api/flow/dividend-application/submit", {
    method: "POST",
    body: JSON.stringify(flowData)
  });

  if (!response.ok) {
    throw new Error("申请提交失败");
  }
}
```

---

### 决策点5: edorStatus（申请状态）

**判断时机**: 身份识别 → 申请结果

**判断条件**:
```typescript
interface EdorStatusResult {
  edorStatus: "0" | "2"; // 0: 申请成功，2: 待审批
  getType: "2" | "6"; // 领取方式
  resultCode?: "2"; // 申请失败标识
  failReason?: string; // 失败原因
}
```

**路由分支**:

| edorStatus | getType | 含义 | 用户提示 | 流程状态 |
|------------|---------|------|---------|---------|
| "0" | "2" | 申请成功（银行卡） | "领取金额预计在1-5个工作日内到账" | 流程终止 |
| "0" | "6" | 申请成功（万能账户） | "转入万能账户成功" | 流程终止 |
| "2" | "2" | 待审批（银行卡） | "申请成功，请等待审批" | 流程终止 |
| "2" | "6" | 待审批（万能账户） | "申请成功，请等待审批" | 流程终止 |
| - | - | 申请失败 | 显示失败原因 | 流程终止 |

**路由代码示例**:
```typescript
function routeEdorStatus(result: EdorStatusResult): string {
  // 检查申请失败
  if (result.resultCode === "2") {
    showModal({
      title: "申请失败",
      content: result.failReason || "申请提交失败，请稍后重试",
      onConfirm: () => terminateFlow()
    });
    return "terminate";
  }

  // 根据edorStatus和getType显示不同结果
  const message = getSuccessMessage(result.edorStatus, result.getType);

  showModal({
    title: "申请结果",
    content: message,
    onConfirm: () => terminateFlow()
  });

  return "terminate";
}

function getSuccessMessage(edorStatus: "0" | "2", getType: "2" | "6"): string {
  if (edorStatus === "0") {
    // 申请成功
    if (getType === "2") {
      return "领取金额预计在1-5个工作日内到账";
    } else {
      return "转入万能账户成功";
    }
  } else {
    // 待审批
    return "申请成功，请等待审批";
  }
}
```

---

## 节点路由规则详解

### 节点1: policy-list-entry（保单列表入口）

**前置节点**: 无（起始节点）

**后置节点**: info-input（信息录入）

**路由判断逻辑**:
- **无前置节点**: 流程起始点，从保单列表选择保单进入
- **唯一路由**: 通过LB节点规则校验后，路由到info-input

**路由数据传递**:
```typescript
interface PolicyListEntryData {
  policyNo: string; // 保单号
  productName: string; // 产品名称
  dividendAmount: number; // 分红金额
  holderName: string; // 投保人姓名
}

function routeFromPolicyListEntry(data: PolicyListEntryData): string {
  // 调用LB节点规则校验接口
  const result = await checkLBPolicy(data.policyNo);

  if (result.checkStatus === "1") {
    // 校验通过，路由到信息录入节点
    return "info-input";
  } else {
    // 校验失败，流程终止
    return "terminate";
  }
}
```

**路由代码示例**:
```typescript
// 保单列表入口点击事件
async function onPolicySelect(policy: PolicyListEntryData) {
  // 存储流程数据
  setFlowData({
    policyNo: policy.policyNo,
    productName: policy.productName,
    dividendAmount: policy.dividendAmount,
    holderName: policy.holderName
  });

  // 路由到信息录入节点
  navigateToNode("info-input");
}
```

---

### 节点2: info-input（信息录入）

**前置节点**: policy-list-entry

**后置节点**: payment-info（getType=2）或 confirmation（getType=6）

**路由判断逻辑**:
- **LB校验通过**: 从policy-list-entry进入
- **XQ校验**: 提交信息后调用XQ节点规则校验接口
- **getType判断**: 根据领取方式决定下一个节点

**路由数据传递**:
```typescript
interface InfoInputData {
  policyNo: string; // 保单号
  dividendAmount: number; // 分红金额
  getType: "2" | "6"; // 领取方式
  bankAccountInfo?: BankAccountInfo; // 银行卡信息（getType=2）
  universalAccountInfo?: UniversalAccountInfo; // 万能账户信息（getType=6）
}

async function routeFromInfoInput(data: InfoInputData): Promise<string> {
  // 调用XQ节点规则校验接口
  const result = await checkXQPolicy(data);

  switch (result.checkStatus) {
    case "0":
      // 阻断，流程终止
      return "terminate";

    case "1":
      // 通过，根据getType路由
      if (data.getType === "2") {
        return "payment-info";
      } else {
        return "confirmation";
      }

    case "2":
      // 非阻断，弹窗确认
      const confirmed = await showConfirmModal(result.message);
      if (confirmed) {
        if (data.getType === "2") {
          return "payment-info";
        } else {
          return "confirmation";
        }
      } else {
        return "terminate";
      }

    case "3":
      // 反洗钱，跳转外部系统
      window.location.href = result.bbedorUrl;
      return "revalidate";

    case "4":
      // 影像件，跳转影像件页面
      window.location.href = result.certFile;
      return "revalidate";

    default:
      return "terminate";
  }
}
```

**路由代码示例**:
```typescript
// 信息录入选成点击事件
async function onInfoInputSubmit(data: InfoInputData) {
  try {
    // 存储流程数据
    setFlowData(data);

    // 调用XQ节点规则校验接口
    const result = await checkXQPolicy(data);

    // 路由判断
    const nextNode = await routeFromInfoInput({ ...data, ...result });

    if (nextNode === "payment-info") {
      navigateToNode("payment-info");
    } else if (nextNode === "confirmation") {
      // 万能账户领取，弹窗初始费用提示
      await showModal({
        title: "初始费用提示",
        content: "转入万能账户将收取初始费用，是否继续？"
      });
      navigateToNode("confirmation");
    } else if (nextNode === "terminate") {
      terminateFlow();
    }
  } catch (error) {
    console.error("信息录入路由失败:", error);
    showModal({
      title: "错误",
      content: "信息提交失败，请稍后重试"
    });
  }
}
```

---

### 节点3: payment-info（收付费信息）

**前置节点**: info-input（仅getType=2）

**后置节点**: confirmation（信息确认）

**路由判断逻辑**:
- **仅getType=2**: 银行卡领取方式才进入此节点
- **无路由判断**: 提交收付费信息后直接路由到confirmation

**路由数据传递**:
```typescript
interface PaymentInfoData {
  bankName: string; // 银行名称
  bankAccount: string; // 银行账号
  accountHolder: string; // 开户人姓名
  idType: string; // 证件类型
  idNo: string; // 证件号码
}

function routeFromPaymentInfo(data: PaymentInfoData): string {
  // 无路由判断，直接路由到信息确认节点
  return "confirmation";
}
```

**路由代码示例**:
```typescript
// 收付费信息提交点击事件
async function onPaymentInfoSubmit(data: PaymentInfoData) {
  try {
    // 存储流程数据
    setFlowData(data);

    // 路由到信息确认节点
    navigateToNode("confirmation");
  } catch (error) {
    console.error("收付费信息路由失败:", error);
    showModal({
      title: "错误",
      content: "信息提交失败，请稍后重试"
    });
  }
}
```

---

### 节点4: confirmation（信息确认）

**前置节点**: payment-info（getType=2）或 info-input（getType=6）

**后置节点**: verification（身份识别）

**路由判断逻辑**:
- **无路由判断**: 确认信息后直接路由到verification
- **数据汇总**: 汇总所有节点数据，传递给verification节点

**路由数据传递**:
```typescript
interface ConfirmationData {
  policyNo: string;
  dividendAmount: number;
  getType: "2" | "6";
  bankAccountInfo?: BankAccountInfo;
  universalAccountInfo?: UniversalAccountInfo;
  paymentInfo?: PaymentInfoData;
}

function routeFromConfirmation(data: ConfirmationData): string {
  // 无路由判断，直接路由到身份识别节点
  return "verification";
}
```

**路由代码示例**:
```typescript
// 信息确认提交点击事件
async function onConfirmationSubmit(data: ConfirmationData) {
  try {
    // 存储流程数据
    setFlowData(data);

    // 路由到身份识别节点
    navigateToNode("verification");
  } catch (error) {
    console.error("信息确认路由失败:", error);
    showModal({
      title: "错误",
      content: "信息提交失败，请稍后重试"
    });
  }
}
```

---

### 节点5: verification（身份识别）

**前置节点**: confirmation

**后置节点**: result（申请结果）

**路由判断逻辑**:
- **method判断**: 根据身份认证方式执行不同认证流程
- **认证完成后提交申请**

**路由数据传递**:
```typescript
interface VerificationData {
  method: "1" | "2" | "1_2" | "2_1" | "4";
  smsVerifyInfo?: SMSVerifyInfo;
  faceVerifyInfo?: FaceVerifyInfo;
}

async function routeFromVerification(data: VerificationData): Promise<string> {
  try {
    // 根据method执行认证流程
    switch (data.method) {
      case "1":
        await performSMSVerify(data.smsVerifyInfo);
        break;

      case "2":
        await performFaceVerify(data.faceVerifyInfo);
        break;

      case "1_2":
        await performSMSVerify(data.smsVerifyInfo);
        await performFaceVerify(data.faceVerifyInfo);
        break;

      case "2_1":
        await performFaceVerify(data.faceVerifyInfo);
        await performSMSVerify(data.smsVerifyInfo);
        break;

      case "4":
        // 无需认证
        break;

      default:
        throw new Error(`Unknown method: ${data.method}`);
    }

    // 提交申请
    await submitApplication();

    // 路由到申请结果节点
    return "result";
  } catch (error) {
    console.error("身份识别路由失败:", error);
    showModal({
      title: "认证失败",
      content: "身份认证失败，请重试"
    });
    return "verification"; // 重新认证
  }
}
```

**路由代码示例**:
```typescript
// 身份识别提交点击事件
async function onVerificationSubmit(data: VerificationData) {
  try {
    // 存储流程数据
    setFlowData(data);

    // 路由到申请结果节点
    const nextNode = await routeFromVerification(data);

    if (nextNode === "result") {
      navigateToNode("result");
    } else {
      // 认证失败，重新认证
      showModal({
        title: "认证失败",
        content: "身份认证失败，请重试"
      });
    }
  } catch (error) {
    console.error("身份识别路由失败:", error);
    showModal({
      title: "错误",
      content: "认证提交失败，请稍后重试"
    });
  }
}
```

---

### 节点6: result（申请结果）

**前置节点**: verification

**后置节点**: 无（终止节点）

**路由判断逻辑**:
- **edorStatus判断**: 根据申请状态和领取方式显示不同结果
- **流程终止**: 显示结果后终止流程

**路由数据传递**:
```typescript
interface ResultData {
  edorStatus: "0" | "2";
  getType: "2" | "6";
  resultCode?: "2";
  failReason?: string;
}

function routeFromResult(data: ResultData): string {
  // 申请结果节点是终止节点，无后续路由
  // 显示结果后终止流程
  return "terminate";
}
```

**路由代码示例**:
```typescript
// 申请结果节点渲染
async function onResultRender(data: ResultData) {
  try {
    // 获取申请结果
    const result = await getApplicationResult();

    // 显示申请结果
    if (result.resultCode === "2") {
      // 申请失败
      showModal({
        title: "申请失败",
        content: result.failReason || "申请提交失败，请稍后重试",
        onConfirm: () => terminateFlow()
      });
    } else {
      // 申请成功或待审批
      const message = getSuccessMessage(result.edorStatus, result.getType);
      showModal({
        title: "申请结果",
        content: message,
        onConfirm: () => terminateFlow()
      });
    }
  } catch (error) {
    console.error("获取申请结果失败:", error);
    showModal({
      title: "错误",
      content: "获取申请结果失败，请稍后重试",
      onConfirm: () => terminateFlow()
    });
  }
}
```

---

## 流程终止条件

### 阻断场景

**LB节点阻断（checkStatus=0）**:
```typescript
interface LBTermination {
  node: "policy-list-entry";
  checkStatus: "0";
  reason: string; // 阻断原因
}

function handleLBTermination(data: LBTermination) {
  showModal({
    title: "无法办理",
    content: data.reason,
    onConfirm: () => {
      // 清理流程数据
      clearFlowData();

      // 返回保单列表
      navigateTo("/policy-list");
    }
  });
}
```

**XQ节点阻断（checkStatus=0）**:
```typescript
interface XQTermination {
  node: "info-input";
  checkStatus: "0";
  reason: string; // 阻断原因
}

function handleXQTermination(data: XQTermination) {
  showModal({
    title: "无法办理",
    content: data.reason,
    onConfirm: () => {
      // 清理流程数据
      clearFlowData();

      // 返回保单列表
      navigateTo("/policy-list");
    }
  });
}
```

**用户主动取消（checkStatus=2拒绝）**:
```typescript
interface UserCancellation {
  node: "info-input";
  checkStatus: "2";
  userChoice: "cancel";
}

function handleUserCancellation(data: UserCancellation) {
  // 清理流程数据
  clearFlowData();

  // 返回保单列表
  navigateTo("/policy-list");
}
```

---

### 申请失败场景

**申请提交失败（resultCode=2）**:
```typescript
interface ApplicationFailure {
  node: "result";
  resultCode: "2";
  failReason: string; // 失败原因
}

function handleApplicationFailure(data: ApplicationFailure) {
  showModal({
    title: "申请失败",
    content: data.failReason || "申请提交失败，请稍后重试",
    onConfirm: () => {
      // 清理流程数据
      clearFlowData();

      // 返回保单列表
      navigateTo("/policy-list");
    }
  });
}
```

**认证失败**:
```typescript
interface VerificationFailure {
  node: "verification";
  method: "1" | "2" | "1_2" | "2_1";
  failReason: string;
}

function handleVerificationFailure(data: VerificationFailure) {
  showModal({
    title: "认证失败",
    content: data.failReason || "身份认证失败，请重试",
    onConfirm: () => {
      // 返回身份识别节点重新认证
      navigateToNode("verification");
    }
  });
}
```

---

### 流程终止处理

**数据清理**:
```typescript
function terminateFlow() {
  // 清理Session存储
  sessionStorage.removeItem("dividend-application-flow-data");

  // 清理流程状态
  clearFlowState();

  // 返回保单列表
  navigateTo("/policy-list");
}

function clearFlowData() {
  // 清理所有流程相关数据
  sessionStorage.removeItem("dividend-application-flow-data");
  sessionStorage.removeItem("dividend-application-current-node");
  sessionStorage.removeItem("dividend-application-verification-state");
}

function clearFlowState() {
  // 重置流程状态
  setFlowState({
    currentNode: null,
    flowData: {},
    verificationState: null
  });
}
```

**用户提示**:
```typescript
function showTerminationMessage(reason: string) {
  showModal({
    title: "流程终止",
    content: reason,
    onConfirm: () => {
      terminateFlow();
    }
  });
}
```

---

## 路由状态管理

### 路由状态存储

**Session存储结构**:
```typescript
interface FlowRoutingState {
  currentNode: string; // 当前节点名称
  previousNode: string | null; // 前置节点名称
  flowData: Record<string, any>; // 流程数据
  routingHistory: string[]; // 路由历史记录
  timestamp: number; // 时间戳
}

// 存储路由状态
function saveRoutingState(state: FlowRoutingState) {
  sessionStorage.setItem(
    "dividend-application-routing-state",
    JSON.stringify(state)
  );
}

// 读取路由状态
function loadRoutingState(): FlowRoutingState | null {
  const state = sessionStorage.getItem(
    "dividend-application-routing-state"
  );
  return state ? JSON.parse(state) : null;
}
```

**路由历史记录**:
```typescript
interface RoutingHistory {
  nodeSequence: string[]; // 节点序列
  decisionPoints: DecisionPointRecord[]; // 决策点记录
  timestamp: number; // 时间戳
}

interface DecisionPointRecord {
  node: string; // 决策点所在节点
  decisionType: "checkStatus" | "getType" | "method" | "edorStatus"; // 决策类型
  decisionValue: string; // 决策值
  routingTarget: string; // 路由目标
  timestamp: number; // 时间戳
}

// 记录路由历史
function recordRoutingHistory(
  decisionPoint: DecisionPointRecord
) {
  const history = loadRoutingHistory();
  history.decisionPoints.push(decisionPoint);
  sessionStorage.setItem(
    "dividend-application-routing-history",
    JSON.stringify(history)
  );
}

// 加载路由历史
function loadRoutingHistory(): RoutingHistory {
  const history = sessionStorage.getItem(
    "dividend-application-routing-history"
  );
  return history
    ? JSON.parse(history)
    : {
        nodeSequence: [],
        decisionPoints: [],
        timestamp: Date.now()
      };
}
```

---

### 路由状态查询

**查询当前节点**:
```typescript
function getCurrentNode(): string | null {
  const state = loadRoutingState();
  return state ? state.currentNode : null;
}

// 查询前置节点
function getPreviousNode(): string | null {
  const state = loadRoutingState();
  return state ? state.previousNode : null;
}

// 查询路由历史
function getRoutingHistory(): DecisionPointRecord[] {
  const history = loadRoutingHistory();
  return history.decisionPoints;
}
```

**查询流程数据**:
```typescript
function getFlowData(): Record<string, any> {
  const state = loadRoutingState();
  return state ? state.flowData : {};
}

// 更新流程数据
function updateFlowData(newData: Record<string, any>) {
  const state = loadRoutingState();
  if (state) {
    state.flowData = { ...state.flowData, ...newData };
    saveRoutingState(state);
  }
}
```

**查询决策记录**:
```typescript
function getDecisionRecord(
  decisionType: string
): DecisionPointRecord | null {
  const history = loadRoutingHistory();
  return history.decisionPoints.find(
    (record) => record.decisionType === decisionType
  ) || null;
}

// 查询所有决策记录
function getAllDecisionRecords(): DecisionPointRecord[] {
  const history = loadRoutingHistory();
  return history.decisionPoints;
}
```

---

### 路由状态更新

**更新当前节点**:
```typescript
function updateCurrentNode(nodeName: string) {
  const state = loadRoutingState();
  if (state) {
    state.previousNode = state.currentNode;
    state.currentNode = nodeName;
    state.routingHistory.push(nodeName);
    state.timestamp = Date.now();
    saveRoutingState(state);
  }
}

// 记录决策点
function recordDecision(
  node: string,
  decisionType: string,
  decisionValue: string,
  routingTarget: string
) {
  const record: DecisionPointRecord = {
    node,
    decisionType,
    decisionValue,
    routingTarget,
    timestamp: Date.now()
  };

  recordRoutingHistory(record);
}
```

**重置路由状态**:
```typescript
function resetRoutingState() {
  sessionStorage.removeItem("dividend-application-routing-state");
  sessionStorage.removeItem("dividend-application-routing-history");
  sessionStorage.removeItem("dividend-application-flow-data");
}
```

---

## 引用文件

### 验证规则

**文件**: `validation-rules.md`

**引用内容**:
- LB节点规则校验逻辑
- XQ节点规则校验逻辑
- 数据验证规则

**用途**:
- 决策点1（checkStatus LB）引用validation-rules.md中的LB节点规则校验逻辑
- 决策点2（checkStatus XQ）引用validation-rules.md中的XQ节点规则校验逻辑

---

### 数据流转规则

**文件**: `data-flow.md`

**引用内容**:
- 流程数据结构定义
- 节点间数据传递规则
- 数据存储规则

**用途**:
- 路由数据传递引用data-flow.md中的流程数据结构定义
- 节点路由规则引用data-flow.md中的节点间数据传递规则
- 路由状态管理引用data-flow.md中的数据存储规则

---

**最后更新**: 2026-04-23
**维护者**: Claude Agent System