# 红利领取流程验证规则

> 本文档定义红利领取流程各节点的验证规则和算法实现。

---

## 1. 金额验证规则

**验证字段**：`withdrawAmount`

**验证时机**：节点2用户输入后

### 1.1 金额格式验证

验证金额是否为合法数字格式（最多2位小数）。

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
```

### 1.2 金额范围验证

验证金额是否在合理范围内（大于0，不超过可领取金额）。

```typescript
function validateAmountRange(amount: number, availableAmount: number): ValidationResult {
  if (amount <= 0) {
    return { valid: false, error: '领取金额必须大于0' };
  }
  
  if (amount > availableAmount) {
    return { valid: false, error: `领取金额不能超过可领取金额 ¥${availableAmount.toFixed(2)}` };
  }
  
  return { valid: true };
}
```

### 1.3 综合验证函数

```typescript
function validateWithdrawAmount(amount: any, availableAmount: number): ValidationResult {
  const formatResult = validateAmountFormat(amount);
  if (!formatResult.valid) return formatResult;
  
  const rangeResult = validateAmountRange(amount, availableAmount);
  if (!rangeResult.valid) return rangeResult;
  
  return { valid: true };
}
```

---

## 2. 银行卡验证规则

**验证字段**：`cardNumber`（新增银行卡时）

**验证时机**：节点3用户添加新银行卡时

### 2.1 银行卡号格式验证

验证银行卡号是否为16-19位数字。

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
```

### 2.2 银行名称验证

```typescript
function validateBankName(bankName: string): ValidationResult {
  if (!bankName || bankName.trim() === '') {
    return { valid: false, error: '银行名称不能为空' };
  }
  
  return { valid: true };
}
```

### 2.3 户名验证

```typescript
function validateAccountName(accountName: string): ValidationResult {
  if (!accountName || accountName.trim() === '') {
    return { valid: false, error: '户名不能为空' };
  }
  
  if (accountName.length < 2 || accountName.length > 20) {
    return { valid: false, error: '户名长度应为2-20字符' };
  }
  
  return { valid: true };
}
```

### 2.4 新银行卡综合验证

```typescript
interface NewBankCard {
  bankName: string;
  cardNumber: string;
  accountName: string;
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

---

## 3. 验证码验证规则

**验证字段**：`verifyCode`

**验证时机**：节点5用户输入验证码后

### 3.1 验证码格式验证

验证短信验证码是否为6位数字。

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
```

### 3.2 验证码正确性验证（API调用）

```typescript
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
```

### 3.3 综合验证函数（含失败次数限制）

```typescript
interface Session {
  verifyFailureCount: number;
}

async function validateVerifyCode(code: string, sessionId: string, session: Session): ValidationResult {
  // 失败次数限制检查
  if (session.verifyFailureCount >= 3) {
    return { valid: false, error: '验证失败次数过多，请选择其他验证方式' };
  }
  
  // 格式验证
  const formatResult = validateSmsCodeFormat(code);
  if (!formatResult.valid) return formatResult;
  
  // 正确性验证
  const correctnessResult = await validateSmsCodeCorrectness(code, sessionId);
  if (!correctnessResult.valid) {
    session.verifyFailureCount++;
    return correctnessResult;
  }
  
  // 验证成功，重置失败计数
  session.verifyFailureCount = 0;
  return { valid: true };
}
```

---

## 4. API调用验证规则

| API路径 | 调用时机 | 验证要求 | 失败处理 |
|--------|---------|---------|---------|
| `/edor/listPolicy` | 节点1加载时 | 返回保单列表不能为空 | 提示"无可领取保单" |
| `/common/existBankInfoList` | 节点3选择银行卡收款时 | 返回银行卡列表 | 提示"无已有银行卡，请添加新卡" |
| `/common/sendSmsCode` | 节点5发送验证码时 | 发送成功 | 提示"验证码发送失败" |
| `/common/validateSmsCode` | 节点5验证验证码时 | 验证成功 | 提示"验证码错误" |
| `/edor/saveEdorApplyData` | 节点6提交申请前 | 保存成功 | 提示"申请数据保存失败" |
| `/edor/edorSubmit` | 节点6正式提交时 | 提交成功并返回申请编号 | 提示"申请提交失败" |

---

## 5. 类型定义

```typescript
interface ValidationResult {
  valid: boolean;
  error?: string;
}
```

---

## 6. 使用示例

### 6.1 金额验证示例

```typescript
// 正确示例
const result1 = validateWithdrawAmount(5000, 10000);
// { valid: true }

// 错误示例：金额超出范围
const result2 = validateWithdrawAmount(15000, 10000);
// { valid: false, error: '领取金额不能超过可领取金额 ¥10000.00' }

// 错误示例：金额格式错误
const result3 = validateWithdrawAmount('abc', 10000);
// { valid: false, error: '金额必须为数字' }
```

### 6.2 银行卡验证示例

```typescript
// 正确示例
const result1 = validateNewBankCard({
  bankName: '工商银行',
  cardNumber: '6222021234567890123',
  accountName: '张三'
});
// { valid: true }

// 错误示例：卡号位数不足
const result2 = validateNewBankCard({
  bankName: '工商银行',
  cardNumber: '1234567890',
  accountName: '张三'
});
// { valid: false, error: '银行卡号必须为16-19位数字' }
```

### 6.3 验证码验证示例

```typescript
// 正确示例
const session = { verifyFailureCount: 0 };
const result1 = await validateVerifyCode('123456', 'session-123', session);
// { valid: true }

// 错误示例：验证码位数错误
const result2 = await validateVerifyCode('12345', 'session-123', session);
// { valid: false, error: '验证码必须为6位数字' }

// 错误示例：失败次数过多
const session3 = { verifyFailureCount: 3 };
const result3 = await validateVerifyCode('123456', 'session-123', session3);
// { valid: false, error: '验证失败次数过多，请选择其他验证方式' }
```

---

**文档版本**：v1.0
**创建日期**：2026-04-24
**最后更新**：2026-04-24