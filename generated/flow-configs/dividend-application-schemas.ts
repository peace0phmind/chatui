import { z } from 'zod';

// Form 1: InfoInputForm (合并险种选择+金额录入+领取方式)
export const InfoInputFormSchema = z.object({
  contNo: z.string().describe('保单号（路由参数传入）'),
  edorType: z.string().default('DB').describe('保全类型'),
  riskInfoList: z.array(z.object({
    riskCode: z.string().describe('险种编码'),
    riskName: z.string().describe('险种名称'),
    riskType: z.string().describe('险种类型（"4"万能险）'),
    liveGetMoney: z.string().describe('红利余额'),
    tempInterest: z.string().describe('临时结息'),
    maxGetMoney: z.string().describe('最大领取金额（红利余额+临时结息）'),
    appFlag: z.string().describe('险种有效性标志'),
    invaliDate: z.string().describe('失效日期'),
    accNoType: z.string().describe('账户类型（"004"红利账户）'),
    transferPremiumRatio: z.string().optional().describe('万能账户初始费用比例')
  })).default([]).describe('险种列表（edorPolicyDetails接口返回）'),
  selectedRisks: z.array(z.string()).default([]).describe('已勾选险种编码列表'),
  amountInputs: z.array(z.object({
    riskCode: z.string().describe('险种编码'),
    liveGetMoney: z.string().describe('领取金额')
  })).default([]).describe('金额输入列表'),
  getType: z.string().default('2').describe('领取方式（"2"银行卡，"6"万能账户）'),
  sumGetMoney: z.string().default('0').describe('合计领取金额'),
  edorOrderNo: z.string().default('').describe('保全订单号（saveEdorMian接口返回）'),
  hasUniversalRisk: z.boolean().default(false).describe('是否存在万能险种'),
  payment: z.array(z.string()).default(['2']).describe('领取方式列表（edorPolicyDetails返回）')
});

// Form 2: BankInfoForm
export const BankInfoFormSchema = z.object({
  bankList: z.array(z.object({
    bankCode: z.string().describe('银行编码'),
    bankName: z.string().describe('银行名称'),
    bankAccNo: z.string().describe('银行卡号'),
    bankAccName: z.string().describe('持卡人姓名'),
    isSign: z.string().describe('签约状态'),
    isAuth: z.string().describe('鉴权状态')
  })).default([]).describe('银行卡列表（bankList接口返回）'),
  bankInfo: z.object({
    bankCode: z.string().describe('银行编码'),
    bankName: z.string().describe('银行名称'),
    bankAccNo: z.string().describe('银行卡号'),
    accName: z.string().describe('持卡人姓名'),
    bankMobile: z.string().describe('银行预留手机号')
  }).describe('银行卡信息'),
  isSigned: z.boolean().default(false).describe('签约状态'),
  authStatus: z.string().default('').describe('鉴权状态'),
  edorOrderNo: z.string().describe('保全订单号')
});

// Form 3: ConfirmationForm
export const ConfirmationFormSchema = z.object({
  edorOrderNo: z.string().describe('保全订单号'),
  sumGetMoney: z.string().describe('合计领取金额'),
  getType: z.string().describe('领取方式'),
  bankInfo: z.object({
    bankName: z.string().describe('银行名称'),
    bankAccNo: z.string().describe('银行卡号（脱敏显示）')
  }).optional().describe('银行卡信息（银行卡领取时显示）'),
  riskInfoList: z.array(z.object({
    riskName: z.string().describe('险种名称'),
    liveGetMoney: z.string().describe('领取金额')
  })).describe('领取详情列表'),
  initMoney: z.string().optional().describe('万能账户初始费用'),
  omnipotentMoney: z.string().optional().describe('万能账户转入金额')
});

// Form 4: VerificationForm
export const VerificationFormSchema = z.object({
  method: z.array(z.string()).describe('认证方式（["1"]短信，["2"]人脸，["1","2"]组合，["4"]无需认证）'),
  phoneList: z.array(z.object({
    phone: z.string().describe('手机号')
  })).default([]).describe('手机号列表'),
  selectedPhone: z.string().default('').describe('已选手机号'),
  smsCode: z.string().default('').describe('短信验证码'),
  faceNo: z.string().default('').describe('人脸识别流水号'),
  edorOrderNo: z.string().describe('保全订单号'),
  contNo: z.string().describe('保单号')
});

// Result Page: ResultPageSchema
export const ResultPageSchema = z.object({
  success: z.boolean().describe('申请成功/失败'),
  edorStatus: z.string().describe('提交结果状态（"0"无需审批，"1"发放，"2"等待审批）'),
  edorStatusDesc: z.array(z.string()).describe('提示信息'),
  getType: z.string().describe('领取方式'),
  edorAcceptNo: z.string().optional().describe('保全受理号')
});

// Export all schemas
export const DividendApplicationSchemas = {
  'info-input': InfoInputFormSchema,
  'bank-info': BankInfoFormSchema,
  'confirmation': ConfirmationFormSchema,
  'verification': VerificationFormSchema,
  'result': ResultPageSchema
};