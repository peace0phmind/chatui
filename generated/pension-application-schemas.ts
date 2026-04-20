import { z } from 'zod';

export const IdentityVerificationSchema = z.object({
  name: z.string().min(2, '最小长度2字符'),
  idNumber: z.string().length(18, '身份证号必须是18位数字').regex(/^\d+$/, '身份证号必须只包含数字').refine((val) => {
    const year = parseInt(val.substring(6, 10));
    const month = parseInt(val.substring(10, 12));
    const day = parseInt(val.substring(12, 14));
    const currentYear = new Date().getFullYear();
    return year >= 1900 && year <= currentYear &&
           month >= 1 && month <= 12 &&
           day >= 1 && day <= 31;
  }, '身份证号格式无效'),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式无效').optional(),
});

export type IdentityVerificationData = z.infer<typeof IdentityVerificationSchema>;

export const BasicInfoSchema = z.object({
  address: z.string(),
  province: z.string(),
  city: z.string(),
  district: z.string(),
  street: z.string().optional(),
});

export type BasicInfoData = z.infer<typeof BasicInfoSchema>;

export const FileUploadSchema = z.object({
  files: z.array(z.any()),
});

export type FileUploadData = z.infer<typeof FileUploadSchema>;

export const SpecialReviewSchema = z.object({
  reason: z.string().min(100, '最少100字'),
  proof: z.array(z.any()),
});

export type SpecialReviewData = z.infer<typeof SpecialReviewSchema>;

export const PensionApplicationSchemas = {
  'identity-verification': IdentityVerificationSchema,
  'basic-info': BasicInfoSchema,
  'file-upload': FileUploadSchema,
  'special-review': SpecialReviewSchema,
};
