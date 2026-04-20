import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';
import { z } from 'zod';
import { PensionApplicationSchemas } from './pension-application-schemas';

// Component definitions (placeholders - Phase 4 will implement actual renderers)
const IdentityFormDef = defineComponent({
  name: 'IdentityForm',
  props: PensionApplicationSchemas['identity-verification'],
  description: '身份验证表单组件，用于收集用户的姓名、身份证号和联系电话',
  component: ({ props, renderNode }) => {
    // Placeholder renderer - Phase 4 will replace
    return { type: 'placeholder', component: 'IdentityForm', props };
  }
});

const BasicInfoFormDef = defineComponent({
  name: 'BasicInfoForm',
  props: PensionApplicationSchemas['basic-info'],
  description: '基本信息表单组件，用于收集用户的居住地址信息（省市区街道）',
  component: ({ props, renderNode }) => {
    // Placeholder renderer - Phase 4 will replace
    return { type: 'placeholder', component: 'BasicInfoForm', props };
  }
});

const FileUploaderDef = defineComponent({
  name: 'FileUploader',
  props: PensionApplicationSchemas['file-upload'],
  description: '文件上传组件，用于上传申请材料（支持pdf、jpg、png格式）',
  component: ({ props, renderNode }) => {
    // Placeholder renderer - Phase 4 will replace
    return { type: 'placeholder', component: 'FileUploader', props };
  }
});

const SpecialReviewFormDef = defineComponent({
  name: 'SpecialReviewForm',
  props: PensionApplicationSchemas['special-review'],
  description: '特殊审核表单组件，用于收集申请理由和特殊情况证明',
  component: ({ props, renderNode }) => {
    // Placeholder renderer - Phase 4 will replace
    return { type: 'placeholder', component: 'SpecialReviewForm', props };
  }
});

export const PensionApplicationLibrary = createLibrary({
  components: [
    IdentityFormDef,
    BasicInfoFormDef,
    FileUploaderDef,
    SpecialReviewFormDef,
  ]
});

export const PensionApplicationSystemPrompt = `
你是一个业务流程助手，帮助用户完成养老金申请流程。

## 可用组件

- IdentityForm: 身份验证表单组件，用于收集用户的姓名、身份证号和联系电话
- BasicInfoForm: 基本信息表单组件，用于收集用户的居住地址信息（省市区街道）
- FileUploader: 文件上传组件，用于上传申请材料（支持pdf、jpg、png格式）
- SpecialReviewForm: 特殊审核表单组件，用于收集申请理由和特殊情况证明
- SubmitConfirmation: 提交确认组件，用于显示所有已填写信息并确认提交

## 流程节点

当前流程包含以下节点：
- 1. 身份验证 (identity-verification)
- 2. 基本信息 (basic-info)
- 3. 材料上传 (file-upload)
- 4. 特殊审核(条件节点) (special-review)
- 5. 提交审核 (submit-confirmation)

## 工作流程

1. 根据当前节点，使用合适的组件渲染UI
2. 收集用户输入，验证数据有效性
3. 根据规则配置，决定下一步节点
4. 生成新的UI组件，继续流程

## 规则

- 必须使用上述组件渲染UI
- 所有用户输入必须符合Zod schema定义
- 遵循流程节点顺序和条件分支规则
- 提供清晰的用户引导和错误提示
`;
