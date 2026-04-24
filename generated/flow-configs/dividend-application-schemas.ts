import { z } from 'zod';

/**
 * 红利领取流程 Schema 定义（新版本）
 *
 * 流程ID: dividend-application
 * 版本: 2.0.0
 * 节点命名: welcome-policy-query、amount-confirmation等（新版本）
 *
 * 节点列表:
 * - 欢迎与保单查询 (welcome-policy-query)
 * - 领取金额确认 (amount-confirmation)
 * - 收款账户选择 (bank-account-selection)
 * - 信息确认 (information-confirmation)
 * - 身份验证 (identity-verification)
 * - 申请结果 (application-result)
 */

// ========== 节点1: 欢迎与保单查询 (welcome-policy-query) ==========

export const WelcomePolicyQuerySchema = z.object({
  // 显示字段（来自API）
  policyNo: z.string().optional(),
  productName: z.string().optional(),
  availableAmount: z.number().positive().optional(),
  policyStatus: z.string().optional(),

  // 元数据
  completedAt: z.string().datetime().optional(),
});

export type WelcomePolicyQueryData = z.infer<typeof WelcomePolicyQuerySchema>;

// ========== 节点2: 领取金额确认 (amount-confirmation) ==========

export const AmountConfirmationSchema = z.object({
  // 用户输入字段
  withdrawAmount: z.number()
    .positive('领取金额必须大于0')
    .max(999999999.99, '领取金额超出上限')
    .refine(val => {
      // 精度验证：最多2位小数
      const decimalPart = (val.toString().split('.')[1] || '');
      return decimalPart.length <= 2;
    }, '金额最多保留2位小数'),

  // 显示字段（派生计算）
  availableAmount: z.number().optional(), // 从节点1传递
  remainingAmount: z.number().optional(), // 计算字段: availableAmount - withdrawAmount

  // 元数据
  completedAt: z.string().datetime().optional(),
});

export type AmountConfirmationData = z.infer<typeof AmountConfirmationSchema>;

// ========== 节点3: 收款账户选择 (bank-account-selection) ==========

// 银行卡信息对象
export const BankCardInfoSchema = z.object({
  bankCardId: z.string().optional(),
  bankName: z.string().optional(),
  cardNumberMasked: z.string().optional(),
  accountName: z.string().optional(),
});

export type BankCardInfo = z.infer<typeof BankCardInfoSchema>;

// 新银行卡信息对象
export const NewBankCardSchema = z.object({
  bankName: z.string()
    .min(1, '银行名称不能为空')
    .refine(val => ['工商银行', '建设银行', '农业银行', '中国银行', '交通银行', '招商银行', '浦发银行', '民生银行', '光大银行', '兴业银行', '平安银行', '中信银行', '华夏银行', '广发银行', '北京银行', '上海银行'].includes(val), '请选择支持的银行'),

  cardNumber: z.string()
    .min(16, '银行卡号至少16位')
    .max(19, '银行卡号最多19位')
    .regex(/^\d+$/, '银行卡号只能包含数字'),

  accountName: z.string()
    .min(1, '户名不能为空')
    .max(50, '户名最多50个字符'),
});

export type NewBankCard = z.infer<typeof NewBankCardSchema>;

export const BankAccountSelectionSchema = z.object({
  // 用户输入字段
  withdrawMethod: z.enum(['bankCard', 'universalAccount']),

  // 条件必填字段
  selectedBankCard: BankCardInfoSchema.optional(),
  newBankCard: NewBankCardSchema.optional(),

  // 显示字段（来自API）
  bankCards: z.array(BankCardInfoSchema).optional(), // 已有银行卡列表

  // 元数据
  completedAt: z.string().datetime().optional(),
}).refine(data => {
  // 验证条件必填逻辑
  if (data.withdrawMethod === 'bankCard') {
    // 如果选择银行卡收款，必须有 selectedBankCard 或 newBankCard
    return !!data.selectedBankCard || !!data.newBankCard;
  }
  // 如果选择万能账户，不需要银行卡信息
  return true;
}, {
  message: '选择银行卡收款时，必须选择已有银行卡或添加新银行卡',
});

export type BankAccountSelectionData = z.infer<typeof BankAccountSelectionSchema>;

// ========== 节点4: 信息确认 (information-confirmation) ==========

export const InformationConfirmationSchema = z.object({
  // 本节点无用户输入字段，只做信息展示和确认

  // 显示字段（聚合前序节点）
  policyNo: z.string().optional(),
  withdrawAmount: z.number().optional(),
  withdrawMethod: z.string().optional(),
  bankName: z.string().optional(),
  cardNumberMasked: z.string().optional(),
  accountName: z.string().optional(),
  estimatedArrival: z.string().default('1-5 个工作日'),

  // 元数据
  confirmedAt: z.string().datetime().optional(),
});

export type InformationConfirmationData = z.infer<typeof InformationConfirmationSchema>;

// ========== 节点5: 身份验证 (identity-verification) ==========

// 人脸识别结果对象
export const FaceVerifyResultSchema = z.object({
  success: z.boolean().optional(),
  score: z.number().min(0).max(100).optional(),
  timestamp: z.string().datetime().optional(),
});

export type FaceVerifyResult = z.infer<typeof FaceVerifyResultSchema>;

export const IdentityVerificationSchema = z.object({
  // 用户输入字段
  verifyMethod: z.enum(['sms', 'face', 'password']),

  // 条件必填字段
  verifyCode: z.string()
    .length(6, '验证码必须是6位')
    .regex(/^\d+$/, '验证码只能包含数字')
    .optional(),

  faceVerifyResult: FaceVerifyResultSchema.optional(),

  // 显示字段
  phoneMasked: z.string().optional(), // 手机号掩码
  smsCountdown: z.number().min(0).max(60).optional(), // 倒计时

  // 元数据
  verifiedAt: z.string().datetime().optional(),
  verificationAttempts: z.number().min(0).max(3).default(0), // 验证尝试次数
}).refine(data => {
  // 验证条件必填逻辑
  if (data.verifyMethod === 'sms' || data.verifyMethod === 'password') {
    return !!data.verifyCode;
  }
  if (data.verifyMethod === 'face') {
    return !!data.faceVerifyResult;
  }
  return false;
}, {
  message: '根据验证方式，必须提供相应的验证信息',
});

export type IdentityVerificationData = z.infer<typeof IdentityVerificationSchema>;

// ========== 节点6: 申请结果 (application-result) ==========

export const ApplicationResultSchema = z.object({
  // 本节点无用户输入字段，只展示申请结果

  // 显示字段
  applicationStatus: z.string().default('🎉 申请成功！'),
  withdrawAmount: z.number().optional(),
  estimatedArrival: z.string().default('1-5 个工作日'),
  bankName: z.string().optional(),
  cardNumberMasked: z.string().optional(),
  applicationNo: z.string().optional(), // 申请编号

  // 元数据
  submittedAt: z.string().datetime().optional(),
  status: z.enum(['completed', 'failed', 'pending']).default('completed'),
});

export type ApplicationResultData = z.infer<typeof ApplicationResultSchema>;

// ========== 节点数据汇总 Schema ==========

export const DividendApplicationNodeDataSchema = z.object({
  'welcome-policy-query': WelcomePolicyQuerySchema.optional(),
  'amount-confirmation': AmountConfirmationSchema.optional(),
  'bank-account-selection': BankAccountSelectionSchema.optional(),
  'information-confirmation': InformationConfirmationSchema.optional(),
  'identity-verification': IdentityVerificationSchema.optional(),
  'application-result': ApplicationResultSchema.optional(),
});

export type DividendApplicationNodeData = z.infer<typeof DividendApplicationNodeDataSchema>;

// ========== 节点ID类型定义 ==========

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
  'application-result',
];

// ========== DividendApplicationSchemas 汇总导出 ==========

export const DividendApplicationSchemas = {
  'welcome-policy-query': WelcomePolicyQuerySchema,
  'amount-confirmation': AmountConfirmationSchema,
  'bank-account-selection': BankAccountSelectionSchema,
  'information-confirmation': InformationConfirmationSchema,
  'identity-verification': IdentityVerificationSchema,
  'application-result': ApplicationResultSchema,
};