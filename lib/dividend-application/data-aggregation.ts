/**
 * 红利领取流程数据聚合函数库
 *
 * 本文件实现 flows/dividend-application/references/data-flow.md 中定义的数据聚合规则
 */

import type { DividendApplicationNodeData } from '@/generated/flow-configs/dividend-application-schemas';

// ========== 类型定义 ==========

export interface InformationSummary {
  // 保单信息（节点1）
  policyNo?: string;
  productName?: string;
  availableAmount?: number;

  // 领取金额（节点2）
  withdrawAmount?: number;
  remainingAmount?: number;

  // 收款账户（节点3）
  withdrawMethod?: string;
  bankName?: string;
  cardNumberMasked?: string;
  accountName?: string;

  // 预计到账时间
  estimatedArrival: string;
}

export interface ApplicationResultInfo {
  applicationStatus: string;
  withdrawAmount?: number;
  estimatedArrival: string;
  bankName?: string;
  cardNumberMasked?: string;
  applicationNo?: string;
}

export interface ApplicationSubmitData {
  policyNo?: string;
  withdrawAmount?: number;
  withdrawMethod?: string;
  bankInfo?: {
    bankCode?: string;
    bankName?: string;
    accountNo?: string;
    accountName?: string;
  };
  verifyMethod?: string;
  verifiedAt?: Date;
}

// ========== 数据聚合函数 ==========

/**
 * 获取领取信息确认单数据（节点4需要）
 *
 * 聚合节点1、节点2、节点3的数据进行完整信息展示
 */
export function getConfirmationInfo(nodeData: DividendApplicationNodeData): InformationSummary {
  const node1 = nodeData['welcome-policy-query'];
  const node2 = nodeData['amount-confirmation'];
  const node3 = nodeData['bank-account-selection'];

  // 提取银行卡信息（优先使用已有银行卡，其次使用新银行卡）
  let bankName: string | undefined;
  let cardNumberMasked: string | undefined;
  let accountName: string | undefined;

  if (node3?.selectedBankCard) {
    bankName = node3.selectedBankCard.bankName;
    cardNumberMasked = node3.selectedBankCard.cardNumberMasked;
    accountName = node3.selectedBankCard.accountName;
  } else if (node3?.newBankCard) {
    bankName = node3.newBankCard.bankName;
    cardNumberMasked = maskCardNumber(node3.newBankCard.cardNumber);
    accountName = node3.newBankCard.accountName;
  }

  return {
    // 保单信息
    policyNo: node1?.policyNo,
    productName: node1?.productName,
    availableAmount: node1?.availableAmount,

    // 领取金额
    withdrawAmount: node2?.withdrawAmount,
    remainingAmount: node2?.remainingAmount,

    // 收款账户
    withdrawMethod: node3?.withdrawMethod,
    bankName,
    cardNumberMasked,
    accountName,

    // 预计到账时间
    estimatedArrival: '1-5 个工作日',
  };
}

/**
 * 获取申请结果数据（节点6需要）
 */
export function getApplicationResultInfo(
  nodeData: DividendApplicationNodeData,
  applicationNo: string
): ApplicationResultInfo {
  const node2 = nodeData['amount-confirmation'];
  const node3 = nodeData['bank-account-selection'];

  // 提取银行卡信息
  let bankName: string | undefined;
  let cardNumberMasked: string | undefined;

  if (node3?.selectedBankCard) {
    bankName = node3.selectedBankCard.bankName;
    cardNumberMasked = node3.selectedBankCard.cardNumberMasked;
  } else if (node3?.newBankCard) {
    bankName = node3.newBankCard.bankName;
    cardNumberMasked = maskCardNumber(node3.newBankCard.cardNumber);
  }

  return {
    applicationStatus: '🎉 申请成功！',
    withdrawAmount: node2?.withdrawAmount,
    estimatedArrival: '1-5 个工作日',
    bankName,
    cardNumberMasked,
    applicationNo,
  };
}

/**
 * 获取申请提交数据（节点6提交API需要）
 *
 * 聚合所有节点数据用于API提交
 */
export function getApplicationSubmitData(nodeData: DividendApplicationNodeData): ApplicationSubmitData {
  const node1 = nodeData['welcome-policy-query'];
  const node2 = nodeData['amount-confirmation'];
  const node3 = nodeData['bank-account-selection'];
  const node5 = nodeData['identity-verification'];

  // 提取银行卡信息
  let bankInfo: any = undefined;

  if (node3?.selectedBankCard) {
    bankInfo = {
      bankName: node3.selectedBankCard.bankName,
      accountNo: node3.selectedBankCard.cardNumberMasked, // 注意：实际提交需要完整卡号，这里用掩码示例
      accountName: node3.selectedBankCard.accountName,
    };
  } else if (node3?.newBankCard) {
    bankInfo = {
      bankName: node3.newBankCard.bankName,
      accountNo: node3.newBankCard.cardNumber,
      accountName: node3.newBankCard.accountName,
    };
  }

  return {
    policyNo: node1?.policyNo,
    withdrawAmount: node2?.withdrawAmount,
    withdrawMethod: node3?.withdrawMethod,
    bankInfo,
    verifyMethod: node5?.verifyMethod,
    verifiedAt: node5?.verifiedAt,
  };
}

// ========== 派生字段计算函数 ==========

/**
 * 计算剩余金额
 */
export function calculateRemainingAmount(availableAmount: number, withdrawAmount: number): number {
  return availableAmount - withdrawAmount;
}

/**
 * 生成申请编号
 *
 * 格式：ED + YYYYMMDD + XXXXXX（6位序号）
 */
export function generateApplicationNo(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const serial = Math.floor(Math.random() * 900000) + 100000; // 100000-999999
  return `ED${dateStr}${serial}`;
}

// ========== 辅助函数 ==========

/**
 * 银行卡号掩码处理
 */
function maskCardNumber(cardNumber: string): string {
  if (!cardNumber || cardNumber.length < 4) {
    return '****';
  }

  return '****' + cardNumber.slice(-4);
}

/**
 * 格式化金额显示
 */
export function formatAmount(amount: number): string {
  return `¥${amount.toFixed(2)}`;
}

// ========== Session数据处理函数 ==========

/**
 * 计算并更新派生字段
 */
export function calculateDerivedFields(nodeData: DividendApplicationNodeData): DividendApplicationNodeData {
  const data = { ...nodeData };

  // 计算剩余金额（节点2）
  if (data['amount-confirmation']?.withdrawAmount && data['welcome-policy-query']?.availableAmount) {
    data['amount-confirmation'] = {
      ...data['amount-confirmation'],
      remainingAmount: calculateRemainingAmount(
        data['welcome-policy-query'].availableAmount,
        data['amount-confirmation'].withdrawAmount
      ),
    };
  }

  return data;
}

/**
 * 验证节点数据完整性
 *
 * 检查前序节点数据是否完整，用于路由决策
 */
export function validateNodeDataCompleteness(
  nodeData: DividendApplicationNodeData,
  targetNodeId: string
): { complete: boolean; missingNodes: string[] } {
  const requiredNodes: Record<string, string[]> = {
    'amount-confirmation': ['welcome-policy-query'],
    'bank-account-selection': ['welcome-policy-query', 'amount-confirmation'],
    'information-confirmation': ['welcome-policy-query', 'amount-confirmation', 'bank-account-selection'],
    'identity-verification': ['welcome-policy-query', 'amount-confirmation', 'bank-account-selection', 'information-confirmation'],
    'application-result': ['welcome-policy-query', 'amount-confirmation', 'bank-account-selection', 'identity-verification'],
  };

  const required = requiredNodes[targetNodeId] || [];
  const missing: string[] = [];

  for (const nodeId of required) {
    if (!nodeData[nodeId as keyof DividendApplicationNodeData]) {
      missing.push(nodeId);
    }
  }

  return {
    complete: missing.length === 0,
    missingNodes: missing,
  };
}