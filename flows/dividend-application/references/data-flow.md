# 红利领取流程数据流转规则

> 本文档定义红利领取流程的Session数据结构、节点间数据传递和派生字段计算规则。

---

## 1. Session数据结构

### 1.1 类型定义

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

---

## 2. 节点间数据传递规则

### 2.1 数据流向图

```
节点1 → policyNo, productName, availableAmount → 节点2
节点2 → withdrawAmount, remainingAmount → 节点3
节点3 → withdrawMethod, bankCardInfo → 节点4
节点4 → 聚合所有前序节点数据 → 节点5
节点5 → verifyMethod, verifyCode → 节点6
节点6 → applicationNo → 流程完成
```

### 2.2 节点间数据依赖

| 目标节点 | 需要的前序节点数据 | 使用目的 |
|---------|------------------|---------|
| 节点2 | 节点1: availableAmount | 金额范围验证上限 |
| 节点3 | 节点2: withdrawAmount | 显示"领取金额" |
| 节点4 | 节点1+节点2+节点3 | 信息汇总展示 |
| 节点5 | 节点1+节点2+节点3+节点4 | 完整信息验证 |
| 节点6 | 节点1+节点2+节点3+节点5 | 申请提交数据 |

---

## 3. 派生字段计算规则

### 3.1 派生字段清单

| 派生字段 | 计算公式 | 计算时机 | 所属节点 |
|---------|---------|---------|---------|
| `remainingAmount` | `availableAmount - withdrawAmount` | 用户输入金额后实时计算 | 节点2 |
| `estimatedArrival` | 固定值："1-5 个工作日" | 节点加载时 | 节点4、节点6 |
| `applicationNo` | `ED + YYYYMMDD + XXXXXX` | API返回后 | 节点6 |

### 3.2 派生字段计算函数

```typescript
// 计算剩余金额
function calculateRemainingAmount(availableAmount: number, withdrawAmount: number): number {
  return availableAmount - withdrawAmount;
}

// 生成申请编号
function generateApplicationNo(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const serial = Math.floor(Math.random() * 900000) + 100000; // 100000-999999
  return `ED${dateStr}${serial}`;
}
```

---

## 4. Session数据持久化策略

### 4.1 保存时机

| 触发时机 | 操作内容 | 说明 |
|---------|---------|------|
| 节点完成时 | 保存节点数据到Session.nodeData | 每个节点完成后保存 |
| 路由决策时 | 更新Session.currentNode和nodeHistory | 每次路由时更新 |
| 用户对话时 | 追加到Session.conversationHistory | 每次对话后追加 |
| 流程完成时 | 标记Session.status为completed | 流程结束时标记 |

### 4.2 Session过期管理

- **过期时间**：24小时
- **过期处理**：Session过期后自动删除
- **用户提示**："流程已过期，请重新开始"

### 4.3 Session恢复机制

- **恢复条件**：Session未过期且状态为active
- **恢复内容**：加载Session数据，恢复到currentNode节点
- **恢复提示**："您好！您有一笔未完成的红利领取申请，是否继续办理？"

```typescript
async function resumeSession(sessionId: string): Promise<ResumeResult> {
  const session = await getSession(sessionId);
  
  if (!session) {
    return { success: false, reason: 'Session不存在' };
  }
  
  if (session.status === 'expired' || session.expiresAt < new Date()) {
    return { success: false, reason: 'Session已过期' };
  }
  
  if (session.status === 'completed') {
    return { success: false, reason: '流程已完成' };
  }
  
  return {
    success: true,
    currentNode: session.currentNode,
    nodeData: session.nodeData,
    message: '您好！您有一笔未完成的红利领取申请，是否继续办理？'
  };
}
```

---

## 5. 数据聚合规则

### 5.1 节点4信息确认聚合

节点4需要聚合节点1、节点2、节点3的数据进行完整信息展示。

```typescript
function aggregateInformationConfirmationData(session: DividendSession): InformationSummary {
  return {
    // 保单信息（节点1）
    policyNo: session.nodeData['welcome-policy-query']?.policyNo,
    productName: session.nodeData['welcome-policy-query']?.productName,
    availableAmount: session.nodeData['welcome-policy-query']?.availableAmount,
    
    // 领取金额（节点2）
    withdrawAmount: session.nodeData['amount-confirmation']?.withdrawAmount,
    remainingAmount: session.nodeData['amount-confirmation']?.remainingAmount,
    
    // 收款账户（节点3）
    withdrawMethod: session.nodeData['bank-account-selection']?.withdrawMethod,
    bankCardInfo: session.nodeData['bank-account-selection']?.selectedBankCard 
      || session.nodeData['bank-account-selection']?.newBankCard,
    
    // 预计到账时间
    estimatedArrival: '1-5 个工作日'
  };
}
```

### 5.2 节点6申请提交聚合

节点6需要聚合所有节点数据用于API提交。

```typescript
function aggregateApplicationSubmitData(session: DividendSession): ApplicationSubmitData {
  return {
    policyNo: session.nodeData['welcome-policy-query']?.policyNo,
    withdrawAmount: session.nodeData['amount-confirmation']?.withdrawAmount,
    withdrawMethod: session.nodeData['bank-account-selection']?.withdrawMethod,
    bankCardInfo: session.nodeData['bank-account-selection']?.selectedBankCard 
      || session.nodeData['bank-account-selection']?.newBankCard,
    verifyMethod: session.nodeData['identity-verification']?.verifyMethod,
    verifiedAt: session.nodeData['identity-verification']?.verifiedAt
  };
}
```

---

## 6. 数据验证时机

| 验证时机 | 验证内容 | 验证结果 |
|---------|---------|---------|
| 节点2输入后 | 金额格式、金额范围 | 通过后保存到Session |
| 节点3选择后 | 银行卡信息完整性 | 通过后保存到Session |
| 节点5验证后 | 验证码正确性 | 通过后保存到Session |

---

**文档版本**：v1.0
**创建日期**：2026-04-24
**最后更新**：2026-04-24