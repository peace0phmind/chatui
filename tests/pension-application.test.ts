/**
 * 养老金申请流程自动化测试
 *
 * 测试用例文档: docs/testing/pension-application-test-cases.md
 */

import { describe, it, expect, beforeEach } from 'vitest';

// ============================================
// 测试数据模型定义
// ============================================

interface IdentityData {
  name: string;
  idNumber: string;
  phone: string;
}

interface BasicInfoData {
  province: string;
  city: string;
  district: string;
  address: string;
  street?: string;
}

interface FileData {
  name: string;
  type: string;
  size: number;
}

interface SpecialReviewData {
  reason: string;
  proof: FileData[];
}

interface FlowState {
  currentNode: string;
  nodeStatus: Record<string, 'pending' | 'in_progress' | 'completed' | 'failed' | 'rejected'>;
  data: {
    identity?: IdentityData;
    basicInfo?: BasicInfoData;
    files?: FileData[];
    specialReview?: SpecialReviewData;
  };
  age?: number;
  applicationId?: string;
  errors: string[];
}

// ============================================
// 验证规则实现
// ============================================

/**
 * 身份证号验证
 * 规则: 18位数字,符合中国身份证格式
 */
function validateIdNumber(idNumber: string): { valid: boolean; error?: string } {
  const pattern = /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/;

  if (!pattern.test(idNumber)) {
    return { valid: false, error: '身份证号必须符合中国身份证格式(18位数字)' };
  }

  return { valid: true };
}

/**
 * 从身份证号提取出生日期
 */
function extractBirthDate(idNumber: string): Date {
  const year = parseInt(idNumber.substring(6, 10));
  const month = parseInt(idNumber.substring(10, 12));
  const day = parseInt(idNumber.substring(12, 14));

  return new Date(year, month - 1, day);
}

/**
 * 计算年龄
 */
function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
}

/**
 * 手机号验证
 */
function validatePhone(phone: string): { valid: boolean; error?: string } {
  const pattern = /^1[3-9]\d{9}$/;

  if (!pattern.test(phone)) {
    return { valid: false, error: '手机号格式不正确(需11位数字)' };
  }

  return { valid: true };
}

/**
 * 文件类型验证
 */
function validateFileType(type: string): { valid: boolean; error?: string } {
  const allowedTypes = ['pdf', 'jpg', 'png'];

  if (!allowedTypes.includes(type.toLowerCase())) {
    return { valid: false, error: '文件类型不允许,仅支持pdf, jpg, png' };
  }

  return { valid: true };
}

/**
 * 文件大小验证
 */
function validateFileSize(size: number): { valid: boolean; error?: string } {
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (size > maxSize) {
    return { valid: false, error: '单个文件最大5MB' };
  }

  return { valid: true };
}

/**
 * 文件总大小验证
 */
function validateTotalFileSize(files: FileData[]): { valid: boolean; error?: string } {
  const maxTotalSize = 50 * 1024 * 1024; // 50MB
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);

  if (totalSize > maxTotalSize) {
    return { valid: false, error: '文件总大小最大50MB' };
  }

  return { valid: true };
}

/**
 * 省市区联动验证
 */
function validateProvinceCityLinkage(
  province: string,
  city: string
): { valid: boolean; error?: string } {
  // 模拟省市区数据源
  const provinceCityMap = {
    '江苏省': ['南京市', '苏州市', '无锡市'],
    '浙江省': ['杭州市', '宁波市', '温州市'],
  };

  const cities = provinceCityMap[province as keyof typeof provinceCityMap];

  if (!cities || !cities.includes(city)) {
    return { valid: false, error: '选择的省份不包含该城市' };
  }

  return { valid: true };
}

/**
 * 申请理由字数验证
 */
function validateReasonLength(reason: string): { valid: boolean; error?: string } {
  if (reason.length < 100) {
    return { valid: false, error: '申请理由至少100字' };
  }

  return { valid: true };
}

// ============================================
// 流程节点处理器
// ============================================

/**
 * 身份验证节点处理器
 */
function processIdentityVerification(
  state: FlowState,
  data: IdentityData
): FlowState {
  const newState: FlowState = {
    ...state,
    currentNode: 'identity-verification',
    nodeStatus: { ...state.nodeStatus },
    data: { ...state.data, identity: data },
    errors: [],
  };

  // 验证身份证号
  const idValidation = validateIdNumber(data.idNumber);
  if (!idValidation.valid) {
    newState.nodeStatus['identity-verification'] = 'failed';
    newState.errors.push(idValidation.error!);
    return newState;
  }

  // 验证手机号
  const phoneValidation = validatePhone(data.phone);
  if (!phoneValidation.valid) {
    newState.nodeStatus['identity-verification'] = 'failed';
    newState.errors.push(phoneValidation.error!);
    return newState;
  }

  // 计算年龄
  const birthDate = extractBirthDate(data.idNumber);
  newState.age = calculateAge(birthDate);

  // 节点完成
  newState.nodeStatus['identity-verification'] = 'completed';

  // 条件分支
  if (newState.age >= 60) {
    newState.currentNode = 'basic-info';
    newState.nodeStatus['basic-info'] = 'pending';
  } else {
    newState.currentNode = 'special-review';
    newState.nodeStatus['special-review'] = 'pending';
  }

  return newState;
}

/**
 * 基本信息节点处理器
 */
function processBasicInfo(
  state: FlowState,
  data: BasicInfoData
): FlowState {
  const newState: FlowState = {
    ...state,
    currentNode: 'basic-info',
    nodeStatus: { ...state.nodeStatus },
    data: { ...state.data, basicInfo: data },
    errors: [],
  };

  // 省市区联动验证
  const linkageValidation = validateProvinceCityLinkage(data.province, data.city);
  if (!linkageValidation.valid) {
    newState.nodeStatus['basic-info'] = 'failed';
    newState.errors.push(linkageValidation.error!);
    return newState;
  }

  // 地址完整性验证
  if (!data.province || !data.city || !data.district || !data.address) {
    newState.nodeStatus['basic-info'] = 'failed';
    newState.errors.push('地址信息必须完整(省市区必填)');
    return newState;
  }

  // 节点完成
  newState.nodeStatus['basic-info'] = 'completed';
  newState.currentNode = 'file-upload';
  newState.nodeStatus['file-upload'] = 'pending';

  return newState;
}

/**
 * 材料上传节点处理器
 */
function processFileUpload(
  state: FlowState,
  files: FileData[]
): FlowState {
  const newState: FlowState = {
    ...state,
    currentNode: 'file-upload',
    nodeStatus: { ...state.nodeStatus },
    data: { ...state.data, files },
    errors: [],
  };

  // 验证每个文件
  for (const file of files) {
    const typeValidation = validateFileType(file.type);
    if (!typeValidation.valid) {
      newState.nodeStatus['file-upload'] = 'failed';
      newState.errors.push(typeValidation.error!);
      return newState;
    }

    const sizeValidation = validateFileSize(file.size);
    if (!sizeValidation.valid) {
      newState.nodeStatus['file-upload'] = 'failed';
      newState.errors.push(sizeValidation.error!);
      return newState;
    }
  }

  // 验证总大小
  const totalSizeValidation = validateTotalFileSize(files);
  if (!totalSizeValidation.valid) {
    newState.nodeStatus['file-upload'] = 'failed';
    newState.errors.push(totalSizeValidation.error!);
    return newState;
  }

  // 验证必需材料数量
  if (files.length < 3) {
    newState.nodeStatus['file-upload'] = 'failed';
    newState.errors.push('必需材料不齐全: 至少需要身份证复印件、户口本复印件、养老保险缴费证明');
    return newState;
  }

  // 节点完成
  newState.nodeStatus['file-upload'] = 'completed';
  newState.currentNode = 'submit-confirmation';
  newState.nodeStatus['submit-confirmation'] = 'pending';

  return newState;
}

/**
 * 提交审核节点处理器
 */
function processSubmitConfirmation(state: FlowState): FlowState {
  const newState: FlowState = {
    ...state,
    currentNode: 'submit-confirmation',
    nodeStatus: { ...state.nodeStatus },
    errors: [],
  };

  // 生成申请编号
  const date = new Date();
  const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const randomStr = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  newState.applicationId = `PENSION-${dateStr}-${randomStr}`;

  // 节点完成
  newState.nodeStatus['submit-confirmation'] = 'completed';

  return newState;
}

// ============================================
// 测试用例实现
// ============================================

describe('养老金申请流程测试', () => {
  describe('TC-001: 标准流程测试(年龄≥60)', () => {
    it('步骤1: 身份验证 - 应成功通过并计算年龄', () => {
      const initialState: FlowState = {
        currentNode: 'identity-verification',
        nodeStatus: {
          'identity-verification': 'in_progress',
        },
        data: {},
        errors: [],
      };

      const identityData: IdentityData = {
        name: '张三',
        idNumber: '320106195603150123', // 1956年出生,年龄70岁
        phone: '13812345678',
      };

      const result = processIdentityVerification(initialState, identityData);

      // 验证点
      expect(result.nodeStatus['identity-verification']).toBe('completed');
      expect(result.age).toBe(70);
      expect(result.currentNode).toBe('basic-info');
      expect(result.errors).toHaveLength(0);
    });

    it('步骤2: 基本信息 - 应成功通过省市区联动验证', () => {
      const state: FlowState = {
        currentNode: 'basic-info',
        nodeStatus: {
          'identity-verification': 'completed',
          'basic-info': 'in_progress',
        },
        data: {
          identity: {
            name: '张三',
            idNumber: '320106195603150123',
            phone: '13812345678',
          },
        },
        age: 70,
        errors: [],
      };

      const basicInfoData: BasicInfoData = {
        province: '江苏省',
        city: '南京市',
        district: '鼓楼区',
        address: '某某街道123号',
        street: '某某街道',
      };

      const result = processBasicInfo(state, basicInfoData);

      // 验证点
      expect(result.nodeStatus['basic-info']).toBe('completed');
      expect(result.currentNode).toBe('file-upload');
      expect(result.errors).toHaveLength(0);
    });

    it('步骤3: 材料上传 - 应成功通过文件验证', () => {
      const state: FlowState = {
        currentNode: 'file-upload',
        nodeStatus: {
          'identity-verification': 'completed',
          'basic-info': 'completed',
          'file-upload': 'in_progress',
        },
        data: {
          identity: {
            name: '张三',
            idNumber: '320106195603150123',
            phone: '13812345678',
          },
          basicInfo: {
            province: '江苏省',
            city: '南京市',
            district: '鼓楼区',
            address: '某某街道123号',
          },
        },
        age: 70,
        errors: [],
      };

      const files: FileData[] = [
        { name: '身份证复印件.pdf', type: 'pdf', size: 2097152 }, // 2MB
        { name: '户口本复印件.jpg', type: 'jpg', size: 1048576 }, // 1MB
        { name: '养老保险缴费证明.pdf', type: 'pdf', size: 3145728 }, // 3MB
      ];

      const result = processFileUpload(state, files);

      // 验证点
      expect(result.nodeStatus['file-upload']).toBe('completed');
      expect(result.currentNode).toBe('submit-confirmation');
      expect(result.errors).toHaveLength(0);
      expect(result.data.files).toHaveLength(3);
    });

    it('步骤4: 提交审核 - 应成功生成申请编号', () => {
      const state: FlowState = {
        currentNode: 'submit-confirmation',
        nodeStatus: {
          'identity-verification': 'completed',
          'basic-info': 'completed',
          'file-upload': 'completed',
          'submit-confirmation': 'in_progress',
        },
        data: {
          identity: {
            name: '张三',
            idNumber: '320106195603150123',
            phone: '13812345678',
          },
          basicInfo: {
            province: '江苏省',
            city: '南京市',
            district: '鼓楼区',
            address: '某某街道123号',
          },
          files: [
            { name: '身份证复印件.pdf', type: 'pdf', size: 2097152 },
            { name: '户口本复印件.jpg', type: 'jpg', size: 1048576 },
            { name: '养老保险缴费证明.pdf', type: 'pdf', size: 3145728 },
          ],
        },
        age: 70,
        errors: [],
      };

      const result = processSubmitConfirmation(state);

      // 验证点
      expect(result.nodeStatus['submit-confirmation']).toBe('completed');
      expect(result.applicationId).toMatch(/^PENSION-\d{8}-\d{4}$/);
      expect(result.errors).toHaveLength(0);
    });

    it('完整流程测试 - 应顺利完成所有节点', () => {
      let state: FlowState = {
        currentNode: 'identity-verification',
        nodeStatus: {
          'identity-verification': 'in_progress',
        },
        data: {},
        errors: [],
      };

      // 步骤1: 身份验证
      state = processIdentityVerification(state, {
        name: '张三',
        idNumber: '320106195603150123',
        phone: '13812345678',
      });

      expect(state.nodeStatus['identity-verification']).toBe('completed');
      expect(state.age).toBe(70);

      // 步骤2: 基本信息
      state = processBasicInfo(state, {
        province: '江苏省',
        city: '南京市',
        district: '鼓楼区',
        address: '某某街道123号',
      });

      expect(state.nodeStatus['basic-info']).toBe('completed');

      // 步骤3: 材料上传
      state = processFileUpload(state, [
        { name: '身份证复印件.pdf', type: 'pdf', size: 2097152 },
        { name: '户口本复印件.jpg', type: 'jpg', size: 1048576 },
        { name: '养老保险缴费证明.pdf', type: 'pdf', size: 3145728 },
      ]);

      expect(state.nodeStatus['file-upload']).toBe('completed');

      // 步骤4: 提交审核
      state = processSubmitConfirmation(state);

      expect(state.nodeStatus['submit-confirmation']).toBe('completed');
      expect(state.applicationId).toMatch(/^PENSION-\d{8}-\d{4}$/);

      // 最终验证: 所有节点已完成
      expect(state.nodeStatus['identity-verification']).toBe('completed');
      expect(state.nodeStatus['basic-info']).toBe('completed');
      expect(state.nodeStatus['file-upload']).toBe('completed');
      expect(state.nodeStatus['submit-confirmation']).toBe('completed');
      expect(state.errors).toHaveLength(0);
    });
  });
});