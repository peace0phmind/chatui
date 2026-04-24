/**
 * 红利领取流程验证函数库
 *
 * 本文件实现 flows/dividend-application/references/validation-rules.md 中定义的所有验证规则
 */

// ========== 类型定义 ==========

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface NewBankCard {
  bankName: string;
  cardNumber: string;
  accountName: string;
}

export interface SessionVerifyState {
  verifyFailureCount: number;
}

// ========== 1. 金额验证规则 ==========

/**
 * 验证金额格式（最多2位小数）
 */
export function validateAmountFormat(amount: any): ValidationResult {
  if (typeof amount !== 'number') {
    return { valid: false, error: '金额必须为数字' };
  }

  if (isNaN(amount)) {
    return { valid: false, error: '金额格式无效' };
  }

  const decimalPart = (amount.toString().split('.')[1] || '').length;
  if (decimalPart > 2) {
    return { valid: false, error: '金额最多保留2位小数' };
  }

  return { valid: true };
}

/**
 * 验证金额范围（大于0，不超过可领取金额）
 */
export function validateAmountRange(amount: number, availableAmount: number): ValidationResult {
  if (amount <= 0) {
    return { valid: false, error: '领取金额必须大于0' };
  }

  if (amount > availableAmount) {
    return { valid: false, error: `领取金额不能超过可领取金额 ¥${availableAmount.toFixed(2)}` };
  }

  return { valid: true };
}

/**
 * 综合金额验证函数
 */
export function validateWithdrawAmount(amount: any, availableAmount: number): ValidationResult {
  const formatResult = validateAmountFormat(amount);
  if (!formatResult.valid) return formatResult;

  const rangeResult = validateAmountRange(amount, availableAmount);
  if (!rangeResult.valid) return rangeResult;

  return { valid: true };
}

// ========== 2. 银行卡验证规则 ==========

/**
 * 验证银行卡号格式（16-19位数字）
 */
export function validateCardNumberFormat(cardNumber: string): ValidationResult {
  if (!cardNumber || cardNumber.trim() === '') {
    return { valid: false, error: '银行卡号不能为空' };
  }

  if (cardNumber.length < 16 || cardNumber.length > 19) {
    return { valid: false, error: '银行卡号必须为16-19位数字' };
  }

  if (!/^\d+$/.test(cardNumber)) {
    return { valid: false, error: '银行卡号只能包含数字' };
  }

  return { valid: true };
}

/**
 * 验证银行名称
 */
export function validateBankName(bankName: string): ValidationResult {
  if (!bankName || bankName.trim() === '') {
    return { valid: false, error: '银行名称不能为空' };
  }

  // 支持的银行列表
  const supportedBanks = [
    '工商银行', '建设银行', '农业银行', '中国银行', '交通银行',
    '招商银行', '浦发银行', '民生银行', '光大银行', '兴业银行',
    '平安银行', '中信银行', '华夏银行', '广发银行',
    '北京银行', '上海银行'
  ];

  if (!supportedBanks.includes(bankName)) {
    return { valid: false, error: '请选择支持的银行' };
  }

  return { valid: true };
}

/**
 * 验证户名
 */
export function validateAccountName(accountName: string): ValidationResult {
  if (!accountName || accountName.trim() === '') {
    return { valid: false, error: '户名不能为空' };
  }

  if (accountName.length < 2) {
    return { valid: false, error: '户名至少需要2个字符' };
  }

  if (accountName.length > 50) {
    return { valid: false, error: '户名最多50个字符' };
  }

  return { valid: true };
}

/**
 * 新银行卡综合验证
 */
export function validateNewBankCard(bankCard: NewBankCard): ValidationResult {
  const bankNameResult = validateBankName(bankCard.bankName);
  if (!bankNameResult.valid) return bankNameResult;

  const cardNumberResult = validateCardNumberFormat(bankCard.cardNumber);
  if (!cardNumberResult.valid) return cardNumberResult;

  const accountNameResult = validateAccountName(bankCard.accountName);
  if (!accountNameResult.valid) return accountNameResult;

  return { valid: true };
}

// ========== 3. 验证码验证规则 ==========

/**
 * 验证短信验证码格式（6位数字）
 */
export function validateSmsCodeFormat(code: string): ValidationResult {
  if (!code || code.trim() === '') {
    return { valid: false, error: '验证码不能为空' };
  }

  if (code.length !== 6) {
    return { valid: false, error: '验证码必须为6位数字' };
  }

  if (!/^\d{6}$/.test(code)) {
    return { valid: false, error: '验证码只能包含数字' };
  }

  return { valid: true };
}

/**
 * 验证验证码正确性（API调用）
 */
export async function validateSmsCodeCorrectness(
  code: string,
  sessionId: string
): Promise<ValidationResult> {
  try {
    const response = await fetch('/api/common/validateSmsCode', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, sessionId }),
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

/**
 * 综合验证码验证（含失败次数限制）
 */
export async function validateVerifyCode(
  code: string,
  sessionId: string,
  session: SessionVerifyState
): Promise<ValidationResult> {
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

// ========== 4. 密码验证规则 ==========

/**
 * 验证密码格式（基础验证）
 */
export function validatePasswordFormat(password: string): ValidationResult {
  if (!password || password.trim() === '') {
    return { valid: false, error: '密码不能为空' };
  }

  if (password.length < 6) {
    return { valid: false, error: '密码至少需要6个字符' };
  }

  if (password.length > 20) {
    return { valid: false, error: '密码最多20个字符' };
  }

  return { valid: true };
}

/**
 * 验证密码正确性（API调用）
 */
export async function validatePasswordCorrectness(
  password: string,
  sessionId: string
): Promise<ValidationResult> {
  try {
    const response = await fetch('/api/common/validatePassword', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password, sessionId }),
    });

    const result = await response.json();

    if (!result.success) {
      return { valid: false, error: result.message || '密码错误' };
    }

    return { valid: true };
  } catch (error) {
    return { valid: false, error: '密码验证失败，请稍后重试' };
  }
}

// ========== 5. 人脸识别验证规则 ==========

/**
 * 验证人脸识别结果
 */
export function validateFaceVerifyResult(faceResult: any): ValidationResult {
  if (!faceResult) {
    return { valid: false, error: '人脸识别结果无效' };
  }

  if (!faceResult.success) {
    return { valid: false, error: '人脸识别未通过' };
  }

  if (faceResult.score < 80) {
    return { valid: false, error: '人脸识别得分过低，请重新识别' };
  }

  return { valid: true };
}

// ========== 6. 辅助函数 ==========

/**
 * 银行卡号掩码处理
 */
export function maskCardNumber(cardNumber: string): string {
  if (!cardNumber || cardNumber.length < 4) {
    return '****';
  }

  return '****' + cardNumber.slice(-4);
}

/**
 * 手机号掩码处理
 */
export function maskPhoneNumber(phoneNumber: string): string {
  if (!phoneNumber || phoneNumber.length !== 11) {
    return '****';
  }

  return phoneNumber.slice(0, 3) + '****' + phoneNumber.slice(-4);
}

/**
 * 格式化金额显示
 */
export function formatAmount(amount: number): string {
  return `¥${amount.toFixed(2)}`;
}