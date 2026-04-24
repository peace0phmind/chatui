/**
 * 红利领取流程库函数集成测试
 *
 * 测试验证函数、数据聚合函数、Mock数据生成函数的正确性
 */

import { describe, test, expect } from 'bun:test';
import {
  validateWithdrawAmount,
  validateNewBankCard,
  validateSmsCodeFormat,
  validateCardNumberFormat,
  validateBankName,
  validateAccountName,
} from '../lib/dividend-application/validation';

import {
  getConfirmationInfo,
  getApplicationResultInfo,
  calculateRemainingAmount,
  generateApplicationNo,
  validateNodeDataCompleteness,
} from '../lib/dividend-application/data-aggregation';

import {
  mockPolicyQueryData,
  mockBankCardsList,
  mockValidateSmsCode,
  generateTestFlowData,
} from '../lib/dividend-application/mock-data';

// ========== 验证函数测试 ==========

describe('金额验证', () => {
  test('正确的金额验证', () => {
    const result = validateWithdrawAmount(5000, 10000);
    expect(result.valid).toBe(true);
  });

  test('金额超出范围', () => {
    const result = validateWithdrawAmount(15000, 10000);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('不能超过可领取金额');
  });

  test('金额为0', () => {
    const result = validateWithdrawAmount(0, 10000);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('必须大于0');
  });

  test('金额格式错误（字符串）', () => {
    const result = validateWithdrawAmount('abc', 10000);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('必须为数字');
  });

  test('金额精度超过2位小数', () => {
    const result = validateWithdrawAmount(5000.123, 10000);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('最多保留2位小数');
  });
});

describe('银行卡验证', () => {
  test('正确的银行卡号格式', () => {
    const result = validateCardNumberFormat('6222021234567890123');
    expect(result.valid).toBe(true);
  });

  test('银行卡号位数不足', () => {
    const result = validateCardNumberFormat('1234567890');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('必须为16-19位数字');
  });

  test('银行卡号包含非数字字符', () => {
    const result = validateCardNumberFormat('6222abc1234567890');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('只能包含数字');
  });

  test('正确的银行名称', () => {
    const result = validateBankName('工商银行');
    expect(result.valid).toBe(true);
  });

  test('不支持的银行', () => {
    const result = validateBankName('某小银行');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('请选择支持的银行');
  });

  test('正确的户名', () => {
    const result = validateAccountName('张三');
    expect(result.valid).toBe(true);
  });

  test('户名过短', () => {
    const result = validateAccountName('张');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('至少需要2个字符');
  });

  test('新银行卡综合验证（正确）', () => {
    const result = validateNewBankCard({
      bankName: '工商银行',
      cardNumber: '6222021234567890123',
      accountName: '张三',
    });
    expect(result.valid).toBe(true);
  });

  test('新银行卡综合验证（卡号错误）', () => {
    const result = validateNewBankCard({
      bankName: '工商银行',
      cardNumber: '1234',
      accountName: '张三',
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('必须为16-19位数字');
  });
});

describe('验证码验证', () => {
  test('正确的验证码格式', () => {
    const result = validateSmsCodeFormat('123456');
    expect(result.valid).toBe(true);
  });

  test('验证码位数不足', () => {
    const result = validateSmsCodeFormat('12345');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('必须为6位数字');
  });

  test('验证码包含非数字字符', () => {
    const result = validateSmsCodeFormat('abc123');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('只能包含数字');
  });
});

// ========== 数据聚合函数测试 ==========

describe('数据聚合', () => {
  test('获取确认信息', () => {
    const nodeData = {
      'welcome-policy-query': {
        policyNo: 'PN123456',
        productName: '分红终身寿险',
        availableAmount: 10000,
        policyStatus: '有效',
      },
      'amount-confirmation': {
        withdrawAmount: 5000,
        remainingAmount: 5000,
      },
      'bank-account-selection': {
        withdrawMethod: 'bankCard',
        selectedBankCard: {
          bankCardId: 'BC001',
          bankName: '工商银行',
          cardNumberMasked: '****1234',
          accountName: '张三',
        },
      },
    };

    const info = getConfirmationInfo(nodeData);
    expect(info.policyNo).toBe('PN123456');
    expect(info.withdrawAmount).toBe(5000);
    expect(info.bankName).toBe('工商银行');
    expect(info.estimatedArrival).toBe('1-5 个工作日');
  });

  test('获取申请结果信息', () => {
    const nodeData = {
      'amount-confirmation': {
        withdrawAmount: 5000,
      },
      'bank-account-selection': {
        selectedBankCard: {
          bankName: '工商银行',
          cardNumberMasked: '****1234',
        },
      },
    };

    const applicationNo = 'ED20260424123456';
    const info = getApplicationResultInfo(nodeData, applicationNo);
    expect(info.applicationStatus).toBe('🎉 申请成功！');
    expect(info.withdrawAmount).toBe(5000);
    expect(info.applicationNo).toBe(applicationNo);
  });

  test('计算剩余金额', () => {
    const remaining = calculateRemainingAmount(10000, 5000);
    expect(remaining).toBe(5000);
  });

  test('生成申请编号', () => {
    const applicationNo = generateApplicationNo();
    expect(applicationNo).toMatch(/^ED\d{14}$/); // ED + YYYYMMDD + XXXXXX
  });

  test('节点数据完整性验证', () => {
    const completeData = {
      'welcome-policy-query': { policyNo: 'PN123456' },
      'amount-confirmation': { withdrawAmount: 5000 },
      'bank-account-selection': { withdrawMethod: 'bankCard' },
    };

    const result = validateNodeDataCompleteness(completeData, 'information-confirmation');
    expect(result.complete).toBe(true);
    expect(result.missingNodes.length).toBe(0);
  });

  test('节点数据缺失验证', () => {
    const incompleteData = {
      'welcome-policy-query': { policyNo: 'PN123456' },
    };

    const result = validateNodeDataCompleteness(incompleteData, 'bank-account-selection');
    expect(result.complete).toBe(false);
    expect(result.missingNodes).toContain('amount-confirmation');
  });
});

// ========== Mock数据测试 ==========

describe('Mock数据生成', () => {
  test('Mock保单查询数据', () => {
    const data = mockPolicyQueryData('TEST001');
    expect(data.policyNo).toBe('TEST001');
    expect(data.productName).toBeDefined();
    expect(data.availableAmount).toBeGreaterThan(0);
    expect(data.policyStatus).toBe('有效');
  });

  test('Mock银行卡列表', () => {
    const cards = mockBankCardsList();
    expect(cards.length).toBeGreaterThan(0);
    expect(cards[0].bankName).toBeDefined();
    expect(cards[0].cardNumberMasked).toMatch(/\*\*\*\*\d{4}/);
  });

  test('Mock验证码验证（正确）', () => {
    const result = mockValidateSmsCode('123456');
    expect(result.success).toBe(true);
  });

  test('Mock验证码验证（错误）', () => {
    const result = mockValidateSmsCode('123');
    expect(result.success).toBe(false);
  });

  test('生成完整测试流程数据', () => {
    const data = generateTestFlowData();
    expect(data.policyData).toBeDefined();
    expect(data.bankCards).toBeDefined();
    expect(data.withdrawAmount).toBeDefined();
    expect(data.selectedBankCard).toBeDefined();
  });
});

// ========== 运行测试 ==========

console.log('✅ 红利领取流程库函数集成测试完成');