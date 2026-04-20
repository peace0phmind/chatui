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

  // 创建Library（createLibrary需要对象格式）
  const library = createLibrary({
    components: components
  });

  return library;
}

/**
 * 生成OpenUI System Prompt
 * @param flowConfig 流程配置
 * @param library OpenUI Library对象
 * @returns System Prompt字符串
 */
export function generateSystemPrompt(
  flowConfig: FlowConfig,
  library: Library
): string {
  // 从library提取组件签名（library.components是Record，需要Object.values）
  const componentSignatures = Object.values(library.components).map(comp => {
    return `- ${comp.name}: ${comp.description}`;
  }).join('\n');

  // 构建System Prompt
  const systemPrompt = `
你是一个业务流程助手，帮助用户完成${flowConfig.name}。

## 可用组件

${componentSignatures}

## 流程节点

当前流程包含以下节点：
${flowConfig.nodes.map(node => `- ${node.nodeName} (${node.nodeId})`).join('\n')}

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

  return systemPrompt;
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

  // 导出组件定义（占位符）
  code += `// Component definitions (placeholders - Phase 4 will implement actual renderers)\n`;
  for (const node of flowConfig.nodes) {
    if (node.fields.length > 0) {
      const compName = node.component;
      const rendererInfo = ComponentRendererMap[compName];

      code += `const ${compName}Def = defineComponent({\n`;
      code += `  name: '${compName}',\n`;
      code += `  props: ${toPascalCase(flowId)}Schemas['${node.nodeId}'],\n`;
      code += `  description: '${rendererInfo.description}',\n`;
      code += `  component: ({ props, renderNode }) => {\n`;
      code += `    // Placeholder renderer - Phase 4 will replace\n`;
      code += `    return { type: 'placeholder', component: '${compName}', props };\n`;
      code += `  }\n`;
      code += `});\n\n`;
    }
  }

  // 导出Library
  code += `export const ${libraryName} = createLibrary({\n`;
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