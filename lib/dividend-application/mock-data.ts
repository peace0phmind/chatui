/**
 * 红利领取流程 Mock数据生成函数库
 *
 * 用于开发和测试阶段的API Mock数据生成
 */

import type {
  WelcomePolicyQueryData,
  BankCardInfo,
  AmountConfirmationData,
} from '@/generated/flow-configs/dividend-application-schemas';

// ========== Mock数据生成函数 ==========

/**
 * Mock保单查询数据（节点1）
 */
export function mockPolicyQueryData(contNo?: string): WelcomePolicyQueryData {
  return {
    policyNo: contNo || 'PN' + Date.now().toString().slice(-10),
    productName: '分红终身寿险',
    availableAmount: 10000 + Math.random() * 50000, // 10,000 - 60,000
    policyStatus: '有效',
    completedAt: new Date(),
  };
}

/**
 * Mock已有银行卡列表（节点3）
 */
export function mockBankCardsList(): BankCardInfo[] {
  return [
    {
      bankCardId: 'BC001',
      bankName: '工商银行',
      cardNumberMasked: '****1234',
      accountName: '张三',
    },
    {
      bankCardId: 'BC002',
      bankName: '建设银行',
      cardNumberMasked: '****5678',
      accountName: '张三',
    },
    {
      bankCardId: 'BC003',
      bankName: '招商银行',
      cardNumberMasked: '****9012',
      accountName: '张三',
    },
  ];
}

/**
 * Mock短信验证码发送
 */
export function mockSendSmsCode(): { success: boolean; message: string } {
  return {
    success: true,
    message: '验证码已发送至您的手机',
  };
}

/**
 * Mock验证码验证
 */
export function mockValidateSmsCode(code: string): { success: boolean; message: string } {
  // Mock验证：任何6位数字验证码都通过（测试用）
  if (code.length === 6 && /^\d{6}$/.test(code)) {
    return {
      success: true,
      message: '验证通过',
    };
  }

  return {
    success: false,
    message: '验证码错误',
  };
}

/**
 * Mock密码验证
 */
export function mockValidatePassword(password: string): { success: boolean; message: string } {
  // Mock验证：密码长度>=6就通过（测试用）
  if (password.length >= 6) {
    return {
      success: true,
      message: '密码验证通过',
    };
  }

  return {
    success: false,
    message: '密码错误',
  };
}

/**
 * Mock人脸识别结果
 */
export function mockFaceVerification(): { success: boolean; score: number; message: string } {
  // Mock结果：90分通过
  return {
    success: true,
    score: 90,
    message: '人脸识别通过',
  };
}

/**
 * Mock申请数据保存
 */
export function mockSaveEdorApplyData(): { success: boolean; edorOrderNo: string; message: string } {
  return {
    success: true,
    edorOrderNo: 'ED' + Date.now().toString().slice(-10),
    message: '申请数据保存成功',
  };
}

/**
 * Mock申请提交
 */
export function mockEdorSubmit(): {
  success: boolean;
  applicationNo: string;
  edorStatus: string;
  message: string;
} {
  return {
    success: true,
    applicationNo: 'ED' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + (Math.floor(Math.random() * 900000) + 100000),
    edorStatus: '0', // 0=成功无需审批，2=成功需审批
    message: '申请提交成功',
  };
}

// ========== Mock API响应封装 ==========

/**
 * Mock保单查询接口响应
 */
export function mockListPolicyResponse(contNo?: string) {
  return {
    success: true,
    data: {
      policyList: [mockPolicyQueryData(contNo)],
    },
    message: '保单查询成功',
  };
}

/**
 * Mock银行卡列表接口响应
 */
export function mockExistBankInfoListResponse() {
  return {
    success: true,
    data: {
      bankCards: mockBankCardsList(),
    },
    message: '银行卡查询成功',
  };
}

/**
 * Mock发送验证码接口响应
 */
export function mockSendSmsCodeResponse() {
  return mockSendSmsCode();
}

/**
 * Mock验证验证码接口响应
 */
export function mockValidateSmsCodeResponse(code: string) {
  return mockValidateSmsCode(code);
}

/**
 * Mock验证密码接口响应
 */
export function mockValidatePasswordResponse(password: string) {
  return mockValidatePassword(password);
}

/**
 * Mock人脸识别接口响应
 */
export function mockFaceVerificationResponse() {
  return mockFaceVerification();
}

/**
 * Mock保存申请数据接口响应
 */
export function mockSaveEdorApplyDataResponse() {
  return mockSaveEdorApplyData();
}

/**
 * Mock正式提交申请接口响应
 */
export function mockEdorSubmitResponse() {
  return mockEdorSubmit();
}

// ========== 开发环境辅助函数 ==========

/**
 * 生成测试用的完整流程数据
 */
export function generateTestFlowData() {
  const policyData = mockPolicyQueryData('TEST001');
  const bankCards = mockBankCardsList();
  const withdrawAmount = policyData.availableAmount ? Math.floor(policyData.availableAmount * 0.5) : 5000;

  return {
    policyData,
    bankCards,
    withdrawAmount,
    selectedBankCard: bankCards[0],
    verifyCode: '123456', // 测试验证码
  };
}

/**
 * 生成随机保单号
 */
export function generateRandomPolicyNo(): string {
  return 'PN' + Math.floor(Math.random() * 9000000000 + 1000000000).toString();
}

/**
 * 生成随机银行卡号（测试用）
 */
export function generateRandomCardNumber(): string {
  // 生成16位随机银行卡号
  return Math.floor(Math.random() * 9000000000000000 + 1000000000000000).toString();
}