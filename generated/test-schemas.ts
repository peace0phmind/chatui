import { z } from 'zod';

export const IdentityVerificationSchema = z.object({
  name: z.string(),
  idNumber: z.string(),
  phone: z.string().optional(),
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
  reason: z.string(),
  proof: z.array(z.any()),
});

export type SpecialReviewData = z.infer<typeof SpecialReviewSchema>;

export const PensionApplicationSchemas = {
  'identity-verification': IdentityVerificationSchema,
  'basic-info': BasicInfoSchema,
  'file-upload': FileUploadSchema,
  'special-review': SpecialReviewSchema,
};
