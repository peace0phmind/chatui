'use client';

import { useState } from 'react';
import { IdentityVerificationSchema, IdentityVerificationData } from '@/generated/flow-configs/pension-application-schemas';

interface IdentityFormProps {
  onSubmit?: (data: IdentityVerificationData) => void;
  initialData?: Partial<IdentityVerificationData>;
}

export function IdentityForm({ onSubmit, initialData }: IdentityFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    idNumber: initialData?.idNumber || '',
    phone: initialData?.phone || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate form data
      const validatedData = IdentityVerificationSchema.parse(formData);

      // Call onSubmit callback
      if (onSubmit) {
        onSubmit(validatedData);
      }

      setErrors({});
    } catch (error: any) {
      if (error.errors) {
        // Zod validation errors
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          const field = err.path[0];
          fieldErrors[field] = err.message;
        });
        setErrors(fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 max-w-md">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">身份验证</h2>
      <p className="text-sm text-gray-600 mb-6">请填写您的身份信息进行验证</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            姓名 <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="请输入您的姓名"
            className={`w-full border ${errors.name ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            disabled={isSubmitting}
          />
          {errors.name && (
            <p className="text-red-600 text-sm mt-1">{errors.name}</p>
          )}
        </div>

        {/* ID Number Field */}
        <div>
          <label htmlFor="idNumber" className="block text-sm font-medium text-gray-700 mb-1">
            身份证号 <span className="text-red-500">*</span>
          </label>
          <input
            id="idNumber"
            type="text"
            value={formData.idNumber}
            onChange={(e) => handleChange('idNumber', e.target.value)}
            placeholder="请输入18位身份证号"
            maxLength={18}
            className={`w-full border ${errors.idNumber ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            disabled={isSubmitting}
          />
          {errors.idNumber && (
            <p className="text-red-600 text-sm mt-1">{errors.idNumber}</p>
          )}
        </div>

        {/* Phone Field */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            联系电话
          </label>
          <input
            id="phone"
            type="text"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="请输入11位手机号"
            maxLength={11}
            className={`w-full border ${errors.phone ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            disabled={isSubmitting}
          />
          {errors.phone && (
            <p className="text-red-600 text-sm mt-1">{errors.phone}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium px-6 py-2 rounded-lg transition-colors mt-6"
        >
          {isSubmitting ? '提交中...' : '确认提交'}
        </button>
      </form>
    </div>
  );
}