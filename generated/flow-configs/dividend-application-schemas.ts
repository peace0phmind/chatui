import { z } from 'zod';

export const PolicyListEntrySchema = z.object({
  contNo: z.string().optional(),
  checkStatus: z.string().optional(),
  checkStatusDesc: z.string().optional(),
  edorType: z.string().optional(),
  checkPosition: z.string().optional(),
});

export type PolicyListEntryData = z.infer<typeof PolicyListEntrySchema>;

export const InfoInputSchema = z.object({
  contNo: z.string().optional(),
  edorType: z.string().optional(),
  riskInfoList: z.any().optional(),
  riskInfoList[].riskName: z.string().optional(),
  riskInfoList[].liveGetMoney: z.number().optional(),
  riskInfoList[].tempInterest: z.number().optional(),
  riskInfoList[].maxGetMoney: z.number().optional(),
  riskInfoList[].getMoney: z.number().optional(),
  sumGetMoney: z.number().optional(),
  getType: z.string().optional(),
  checkStatus: z.string().optional(),
  checkStatusDesc: z.string().optional(),
  bbedorUrl: z.string().optional(),
  certFile: z.any().optional(),
  可领金额上限（maxGetMoney）: z.string().optional(),
  总领取金额（sumGetMoney）: z.string().optional(),
});

export type InfoInputData = z.infer<typeof InfoInputSchema>;

export const PaymentInfoSchema = z.object({
  bankName: z.string().optional(),
  bankCode: z.string().optional(),
  bankAccNo: z.string().optional(),
  bankAccName: z.string().optional(),
  bankMobile: z.string().optional(),
  isSigned: z.any().optional(),
  verifyCode: z.string().optional(),
  method: z.string().optional(),
});

export type PaymentInfoData = z.infer<typeof PaymentInfoSchema>;

export const ConfirmationSchema = z.object({
  `edorOrderNo`: z.string().optional(),
  `sumGetMoney`: z.number().optional(),
  `getType`: z.number().optional(),
  `riskInfoList`: z.array(z.any()).optional(),
  `riskInfoList[].riskName`: z.string().optional(),
  `riskInfoList[].dividendBalance`: z.number().optional(),
  `riskInfoList[].getMoney`: z.number().optional(),
  `bankInfo`: z.any().optional(),
  `bankInfo.bankCode`: z.string().optional(),
  `bankInfo.bankName`: z.string().optional(),
  `bankInfo.accountNo`: z.string().optional(),
  `bankInfo.accountName`: z.string().optional(),
  `transferPremiumRatio`: z.number().optional(),
  `transferFee`: z.number().optional(),
  万能账户领取场景派生字段（getType=6）: z.string().optional(),
});

export type ConfirmationData = z.infer<typeof ConfirmationSchema>;

export const VerificationSchema = z.object({
  `edorOrderNo`: z.string().optional(),
  `method`: z.array(z.any()).optional(),
  `method[0]`: z.string().optional(),
  `method[1]`: z.string().optional(),
  `phoneList`: z.array(z.any()).optional(),
  `phoneList[].phoneNo`: z.string().refine((val) => val === "" || /^1[3-9]\d{9}$/.test(val), '手机号格式无效（或留空）').optional(),
  `phoneList[].isMain`: z.boolean().optional(),
  `smsCode`: z.string().optional(),
  `smsValidated`: z.boolean().optional(),
  `faceUrl`: z.string().optional(),
  `faceResult`: z.any().optional(),
  `faceResult.success`: z.boolean().optional(),
  `faceResult.score`: z.number().optional(),
  `iseeBiz`: z.string().optional(),
  `edorStatus`: z.string().optional(),
  `resultInfo`: z.any().optional(),
  `resultInfo.resultCode`: z.string().optional(),
  `resultInfo.resultMsg`: z.string().optional(),
});

export type VerificationData = z.infer<typeof VerificationSchema>;

export const ResultSchema = z.object({
  edorStatus: z.string().optional(),
  getType: z.string().optional(),
  resultInfo: z.string().optional(),
  resultCode: z.string().optional(),
  callbackUrl: z.string().optional(),
  channelType: z.string().optional(),
});

export type ResultData = z.infer<typeof ResultSchema>;

export const DividendApplicationSchemas = {
  'policy-list-entry': PolicyListEntrySchema,
  'info-input': InfoInputSchema,
  'payment-info': PaymentInfoSchema,
  'confirmation': ConfirmationSchema,
  'verification': VerificationSchema,
  'result': ResultSchema,
};
