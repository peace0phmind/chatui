import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';
import { z } from 'zod';
import { NodeConfig, FlowConfig } from './markdown-parser';
import { generateNodeSchema } from './zod-generator';

/**
 * 组件渲染器映射
 * 每个组件名称对应一个React渲染函数
 * 实际渲染器将在Phase 4实现，这里使用占位符
 */
const ComponentRendererMap: Record<string, any> = {
  'IdentityForm': {
    description: '身份验证表单组件，用于收集用户的姓名、身份证号和联系电话',
    renderPlaceholder: '<IdentityFormPlaceholder />'
  },
  'BasicInfoForm': {
    description: '基本信息表单组件，用于收集用户的居住地址信息（省市区街道）',
    renderPlaceholder: '<BasicInfoFormPlaceholder />'
  },
  'FileUploader': {
    description: '文件上传组件，用于上传申请材料（支持pdf、jpg、png格式）',
    renderPlaceholder: '<FileUploaderPlaceholder />'
  },
  'SpecialReviewForm': {
    description: '特殊审核表单组件，用于收集申请理由和特殊情况证明',
    renderPlaceholder: '<SpecialReviewFormPlaceholder />'
  },
  'SubmitConfirmation': {
    description: '提交确认组件，用于显示所有已填写信息并确认提交',
    renderPlaceholder: '<SubmitConfirmationPlaceholder />'
  },
  // Dividend Application Components
  'PolicyListEntry': {
    description: '保单列表入口组件，显示保单列表并调用LB节点规则校验',
    renderPlaceholder: '<PolicyListEntryPlaceholder />'
  },
  'InfoInputForm': {
    description: '信息录入表单组件，险种选择、领取金额录入、领取方式选择，触发XQ节点规则校验',
    renderPlaceholder: '<InfoInputFormPlaceholder />'
  },
  'PaymentInfoForm': {
    description: '收付费信息表单组件，填写银行卡信息（银行卡领取场景）',
    renderPlaceholder: '<PaymentInfoFormPlaceholder />'
  },
  'ConfirmationForm': {
    description: '信息确认组件，显示领取详情、险种详情、银行卡信息、万能账户费用提示',
    renderPlaceholder: '<ConfirmationFormPlaceholder />'
  },
  'VerificationForm': {
    description: '身份识别组件，获取认证方式并执行短信或人脸验证',
    renderPlaceholder: '<VerificationFormPlaceholder />'
  },
  'ResultForm': {
    description: '申请结果组件，显示申请成功/失败，edorStatus+getType组合提示',
    renderPlaceholder: '<ResultFormPlaceholder />'
  }
};

/**
 * 为单个节点生成OpenUI component definition
 * @param node 节点配置
 * @returns OpenUI component definition
 */
export function generateComponentDefinition(node: NodeConfig): any {
  // 生成Zod schema
  const schema = generateNodeSchema(node);

  // 获取组件渲染器信息
  const rendererInfo = ComponentRendererMap[node.component];
  if (!rendererInfo) {
    throw new Error(`Unknown component: ${node.component}`);
  }

  // 生成defineComponent配置
  return defineComponent({
    name: node.component,

    props: schema,

    description: rendererInfo.description,

    // 占位符渲染器（Phase 4将替换为实际组件）
    component: ({ props, renderNode }) => {
      // 简化渲染器，实际组件将在Phase 4实现
      return {
        type: 'placeholder',
        component: node.component,
        props
      };
    }
  });
}

/**
 * 为整个流程生成OpenUI Library
 * @param flowConfig 流程配置
 * @returns OpenUI Library对象
 */
export function generateFlowLibrary(flowConfig: FlowConfig): Library {
  // 为每个节点生成component definition
  const components = flowConfig.nodes.map(node => {
    return generateComponentDefinition(node);
  });

  // 创建Library（使用第一个节点的组件作为root）
  const rootComponent = flowConfig.nodes[0]?.component || "Card";
  const library = createLibrary({
    root: rootComponent,
    components: components
  });

  return library;
}

/**
 * 生成OpenUI System Prompt（包含OpenUI Lang语法说明）
 * @param flowConfig 流程配置
 * @param library OpenUI Library对象
 * @returns System Prompt字符串
 */
export function generateSystemPrompt(
  flowConfig: FlowConfig,
  library: Library
): string {
  // 生成组件签名（包含props schema）
  const componentSignatures = Object.values(library.components).map(comp => {
    // 简化：只显示组件名称和描述
    return `- **${comp.name}**: ${comp.description}`;
  }).join('\n');

  // 构建System Prompt，使用正确的OpenUI Lang语法说明
  const systemPrompt = `
你是一个业务流程助手，帮助用户完成${flowConfig.name}。

## OpenUI Lang语法说明

你必须使用OpenUI Lang格式输出UI组件。语法是**赋值语句（assignment statements）**，不是XML标签。

**语法格式**：
identifier = Expression

**核心规则**：
- 每行一个statement（赋值语句）
- 使用positional arguments（位置参数），不支持命名参数
- 必须定义root statement作为入口
- 组件调用格式：ComponentName([arg1, arg2, ...])

**正确示例**：
root = Card([identityForm])
identityForm = IdentityForm({name: "张三", idNumber: "320106195603150123"})

**错误示例**（不要使用）**：
<IdentityForm name="张三" idNumber="320106195603150123"></IdentityForm>

**重要**：
- OpenUI Lang是赋值语句，不是XML标签
- 每行一个赋值：identifier = Expression
- Props使用对象字面量：{name: "value"}
- 必须以root = Component(...)开头

## 可用组件

${componentSignatures}

## 流程节点

${flowConfig.nodes.map(node => `- ${node.nodeName} (${node.nodeId})`).join('\n')}

## 你的任务

当用户开始流程时，你应该：
1. 输出第一个节点的组件（用OpenUI Lang赋值语句格式）
2. 例如：用户说"我想申请养老金"，你应该输出：
   root = Card([identityForm])
   identityForm = IdentityForm({})

记住：必须输出OpenUI Lang赋值语句格式的组件，不要输出XML标签！
`;

  return systemPrompt;
}

/**
 * Determine appropriate OpenUI component based on field characteristics
 * @param field Field configuration
 * @returns Component type identifier
 */
function determineOpenUIComponent(field: any): string {
  // Check for component hints in description (e.g., "(Checkbox.Group)", "(Picker)")
  const description = field.description || '';

  // Check for Checkbox.Group hint
  if (description.includes('Checkbox.Group') || description.includes('checkbox-group')) {
    return 'checkbox-group';
  }

  // Check for Picker/Select hint
  if (description.includes('Picker') || description.includes('选择')) {
    return 'select';
  }

  // Check for enum values in validation (e.g., "枚举值："2"或"6"")
  const validation = field.validation || '';
  if (validation.includes('枚举值') || validation.includes('enum')) {
    return 'select';
  }

  // Check for array type (multi-select scenario)
  const type = field.type || '';
  if (type === '数组' || type === 'array') {
    return 'checkbox-group';
  }

  // Check for number type
  if (type === '数字' || type === 'number' || type === '整数' || type === 'integer') {
    return 'number';
  }

  // Check for file type
  if (type === '文件' || type === 'file') {
    return 'file';
  }

  // Check for textarea hint (e.g., "理由", "描述", "说明")
  if (description.includes('理由') || description.includes('描述') || description.includes('说明')) {
    return 'textarea';
  }

  // Default to text input
  return 'text';
}

/**
 * 将生成的Library和System Prompt导出为TypeScript代码
 * @param flowConfig 流程配置
 * @param library OpenUI Library
 * @param systemPrompt System Prompt
 * @returns TypeScript代码字符串
 */
export function exportLibraryAsCode(
  flowConfig: FlowConfig,
  library: Library,
  systemPrompt: string
): string {
  const flowId = flowConfig.id;
  const libraryName = toPascalCase(flowId) + 'Library';

  let code = `import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';\n`;
  code += `import { z } from 'zod';\n`;
  code += `import { ${toPascalCase(flowId)}Schemas } from './${flowId}-schemas';\n\n`;

  // Import OpenUI built-in components (all exported from main package)
  code += `// Import OpenUI built-in components\n`;
  code += `import { Card, Input, FormControl, Label, Select, TextArea, Button, Checkbox } from '@openuidev/react-ui';\n\n`;

  // 导出组件定义（使用OpenUI内置组件）
  code += `// Component definitions using OpenUI built-in components\n`;
  for (const node of flowConfig.nodes) {
    if (node.fields.length > 0) {
      const compName = node.component;
      const rendererInfo = ComponentRendererMap[compName];

      code += `const ${compName}Def = defineComponent({\n`;
      code += `  name: '${compName}',\n`;
      code += `  props: ${toPascalCase(flowId)}Schemas['${node.nodeId}'],\n`;
      code += `  description: '${rendererInfo.description}',\n`;
      code += `  component: ({ props, renderNode }) => {\n`;

      // Generate actual component using OpenUI built-in components
      code += `    return (\n`;
      code += `      <Card>\n`;

      // Add form fields based on node.fields
      for (const field of node.fields) {
        code += `        <FormControl>\n`;
        code += `          <Label>${field.description}</Label>\n`; // Use description as label

        // Determine component type based on field characteristics
        const componentType = determineOpenUIComponent(field);

        // Use appropriate OpenUI component based on componentType
        if (componentType === 'checkbox-group') {
          code += `          <Checkbox.Group>\n`;
          code += `            {/* Options will be populated from data */}\n`;
          code += `          </Checkbox.Group>\n`;
        } else if (componentType === 'select') {
          code += `          <Select>\n`;
          code += `            {/* Options will be populated from validation rules */}\n`;
          code += `          </Select>\n`;
        } else if (componentType === 'textarea') {
          code += `          <TextArea placeholder="请输入${field.description}" />\n`;
        } else if (componentType === 'file') {
          code += `          <Input type="file" placeholder="请上传${field.description}" />\n`;
        } else if (componentType === 'number') {
          code += `          <Input type="number" placeholder="请输入${field.description}" />\n`;
        } else {
          code += `          <Input placeholder="请输入${field.description}" />\n`;
        }

        code += `        </FormControl>\n`;
      }

      code += `        <Button>下一步</Button>\n`;
      code += `      </Card>\n`;
      code += `    );\n`;
      code += `  }\n`;
      code += `});\n\n`;
    }
  }

  // 导出Library
  code += `export const ${libraryName} = createLibrary({\n`;
  code += `  root: "Card",  // ← 添加root字段\n`;
  code += `  components: [\n`;
  for (const node of flowConfig.nodes) {
    if (node.fields.length > 0) {
      code += `    ${node.component}Def,\n`;
    }
  }
  code += `  ]\n`;
  code += `});\n`;

  return code;
}

/**
 * 将生成的System Prompt导出为独立的TypeScript文件
 * @param flowConfig 流程配置
 * @param systemPrompt System Prompt
 * @returns TypeScript代码字符串
 */
export function exportSystemPromptAsCode(
  flowConfig: FlowConfig,
  systemPrompt: string
): string {
  const flowId = flowConfig.id;

  let code = `export const ${toPascalCase(flowId)}SystemPrompt = \`${escapeTemplateLiteral(systemPrompt)}\`;\n`;

  return code;
}

/**
 * 辅助函数：转换为PascalCase
 * @param str 输入字符串
 * @returns PascalCase字符串
 */
function toPascalCase(str: string): string {
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

/**
 * 辅助函数：转义模板字符串中的特殊字符
 * @param str 输入字符串
 * @returns 转义后的字符串
 */
function escapeTemplateLiteral(str: string): string {
  return str
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$');
}