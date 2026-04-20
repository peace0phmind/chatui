import { z } from 'zod';
import { FieldConfig, NodeConfig } from './markdown-parser';

/**
 * 字段类型到Zod类型的映射
 */
const FieldTypeMap: Record<string, z.ZodTypeAny> = {
  'string': z.string(),
  'number': z.number(),
  'boolean': z.boolean(),
  'date': z.date(),
  'array': z.array(z.any()),
  'file': z.custom() // 自定义文件类型
};

/**
 * 解析验证规则字符串，生成Zod链式验证
 * @param baseType 基础Zod类型
 * @param validation 验证规则字符串（如："最小长度2字符"、"18位数字，符合身份证格式"）
 * @param required 是否必填
 * @returns Zod schema with validation chains
 */
function applyValidationRules(
  baseType: z.ZodTypeAny,
  validation: string,
  required: boolean
): z.ZodTypeAny {
  let schema = baseType;

  // 解析验证规则字符串（在添加optional之前）
  // 支持的规则格式：
  // - "最小长度X字符" → .min(X)
  // - "最大长度X字符" → .max(X)
  // - "X位数字" → .length(X) 或 .regex()
  // - "手机号格式" → .regex(/^1[3-9]\d{9}$/)
  // - "身份证格式" → .regex(/^\d{18}$/) + .refine()
  // - "最少X字" → .min(X)
  // - "文件类型、大小限制" → custom handling

  // 注意：先应用所有验证规则，最后添加optional()

  if (validation.includes('最小长度')) {
    const match = validation.match(/最小长度(\d+)字符/);
    if (match && schema instanceof z.ZodString) {
      schema = schema.min(parseInt(match[1]), validation);
    }
  }

  if (validation.includes('最大长度')) {
    const match = validation.match(/最大长度(\d+)字符/);
    if (match && schema instanceof z.ZodString) {
      schema = schema.max(parseInt(match[1]), validation);
    }
  }

  if (validation.includes('最少')) {
    const match = validation.match(/最少(\d+)字/);
    if (match && schema instanceof z.ZodString) {
      schema = schema.min(parseInt(match[1]), validation);
    }
  }

  // 处理身份证格式（单独逻辑，避免与其他验证规则冲突）
  if (validation.includes('身份证格式')) {
    if (schema instanceof z.ZodString) {
      schema = schema.length(18, '身份证号必须是18位数字');
      schema = schema.regex(/^\d+$/, '身份证号必须只包含数字');
      // 添加身份证有效性验证（简化版）
      schema = schema.refine((val) => {
        const year = parseInt(val.substring(6, 10));
        const month = parseInt(val.substring(10, 12));
        const day = parseInt(val.substring(12, 14));
        const currentYear = new Date().getFullYear();
        return year >= 1900 && year <= currentYear &&
               month >= 1 && month <= 12 &&
               day >= 1 && day <= 31;
      }, '身份证号格式无效');
    }
  } else if (validation.includes('手机号格式')) {
    // 手机号格式单独处理（避免与其他"位数字"规则冲突）
    if (schema instanceof z.ZodString) {
      schema = schema.regex(/^1[3-9]\d{9}$/, '手机号格式无效');
    }
  } else if (validation.includes('位数字')) {
    // 只在不包含身份证格式和手机号格式时才应用通用的"位数字"规则
    const match = validation.match(/(\d+)位数字/);
    if (match && schema instanceof z.ZodString) {
      const length = parseInt(match[1]);
      schema = schema.length(length, `必须是${length}位数字`);
      // 添加数字格式验证
      schema = schema.regex(/^\d+$/, '必须只包含数字');
    }
  }

  if (validation.includes('文件类型、大小限制')) {
    // 文件类型特殊处理
    schema = z.object({
      name: z.string(),
      url: z.string().url(),
      type: z.enum(['pdf', 'jpg', 'png']),
      size: z.number().max(5 * 1024 * 1024, '文件大小不能超过5MB')
    }).array();
  }

  // 最后处理必填/可选（在所有验证规则之后）
  if (!required) {
    schema = schema.optional();
  }

  return schema;
}

/**
 * 生成单个字段的Zod schema
 * @param field 字段配置
 * @returns Zod schema for the field
 */
function generateFieldSchema(field: FieldConfig): z.ZodTypeAny {
  // 获取基础类型
  const baseType = FieldTypeMap[field.type] || z.any();

  // 应用验证规则
  const schemaWithValidation = applyValidationRules(
    baseType,
    field.validation,
    field.required
  );

  return schemaWithValidation;
}

/**
 * 为节点生成Zod schema对象
 * @param node 节点配置
 * @returns Zod object schema
 */
export function generateNodeSchema(node: NodeConfig): z.ZodObject<any> {
  const schemaShape: Record<string, z.ZodTypeAny> = {};

  for (const field of node.fields) {
    schemaShape[field.name] = generateFieldSchema(field);
  }

  return z.object(schemaShape);
}

/**
 * 为整个流程生成所有节点的Zod schemas
 * @param nodes 节点配置列表
 * @returns Record<nodeId, ZodSchema>
 */
export function generateFlowSchemas(
  nodes: NodeConfig[]
): Record<string, z.ZodObject<any>> {
  const schemas: Record<string, z.ZodObject<any>> = {};

  for (const node of nodes) {
    if (node.fields.length > 0) {
      schemas[node.nodeId] = generateNodeSchema(node);
    }
  }

  return schemas;
}

/**
 * 将生成的Schema转换为TypeScript代码字符串
 * @param schemas 生成的Schema对象
 * @param flowId 流程ID
 * @returns TypeScript代码字符串
 */
export function exportSchemasAsCode(
  schemas: Record<string, z.ZodObject<any>>,
  flowId: string
): string {
  let code = `import { z } from 'zod';\n\n`;

  for (const [nodeId, schema] of Object.entries(schemas)) {
    const schemaName = toPascalCase(nodeId) + 'Schema';
    code += `export const ${schemaName} = ${schemaToString(schema)};\n\n`;
    code += `export type ${toPascalCase(nodeId)}Data = z.infer<typeof ${schemaName}>;\n\n`;
  }

  // 导出汇总对象
  code += `export const ${toPascalCase(flowId)}Schemas = {\n`;
  for (const nodeId of Object.keys(schemas)) {
    code += `  '${nodeId}': ${toPascalCase(nodeId)}Schema,\n`;
  }
  code += `};\n`;

  return code;
}

/**
 * 辅助函数：将kebab-case转换为PascalCase
 */
function toPascalCase(str: string): string {
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

/**
 * 辅助函数：将Zod schema转换为字符串表示（简化版）
 */
function schemaToString(schema: z.ZodObject<any>): string {
  // 实际实现需要更复杂的转换逻辑
  // 这里简化处理，返回schema.shape的结构
  const shape = schema.shape;
  let str = 'z.object({\n';

  for (const [key, value] of Object.entries(shape)) {
    str += `  ${key}: ${zodTypeToString(value as z.ZodTypeAny)},\n`;
  }

  str += '})';
  return str;
}

/**
 * 辅助函数：将Zod类型转换为字符串（完整版，包含验证规则）
 */
function zodTypeToString(zodType: z.ZodTypeAny): string {
  // 处理Optional类型（先处理innerType，再添加.optional()）
  if (zodType instanceof z.ZodOptional) {
    const innerType = zodType._def.innerType;
    return `${zodTypeToString(innerType)}.optional()`;
  }

  // 处理ZodString类型（提取checks数组中的验证规则）
  if (zodType instanceof z.ZodString) {
    return serializeZodString(zodType);
  }

  // 处理其他基础类型
  if (zodType instanceof z.ZodNumber) {
    return 'z.number()';
  }

  if (zodType instanceof z.ZodBoolean) {
    return 'z.boolean()';
  }

  if (zodType instanceof z.ZodArray) {
    const elementType = zodType._def.type;
    return `z.array(${zodTypeToString(elementType)})`;
  }

  if (zodType instanceof z.ZodObject) {
    return serializeZodObject(zodType);
  }

  // Default fallback
  return 'z.any()';
}

/**
 * 序列化ZodString，提取所有验证规则
 */
function serializeZodString(zodString: z.ZodString): string {
  let code = 'z.string()';

  // 提取checks数组
  const checks = zodString._def.checks || [];

  // 检查是否是身份证验证模式（包含length + regex + refine）
  const hasLength18 = checks.some(check =>
    check._zod?.def?.check === 'length_equals' && check._zod?.def?.length === 18
  );
  const hasDigitsOnly = checks.some(check =>
    check._zod?.def?.format === 'regex' && check._zod?.def?.pattern?.toString() === '/^\\d+$/'
  );
  const hasCustomRefine = checks.some(check =>
    check._zod?.def?.check === 'custom'
  );

  // 如果是身份证验证模式，重建完整的验证链
  if (hasLength18 && hasDigitsOnly && hasCustomRefine) {
    code += `.length(18, '身份证号必须是18位数字')`;
    code += `.regex(/^\\d+$/, '身份证号必须只包含数字')`;
    code += `.refine((val) => {
    const year = parseInt(val.substring(6, 10));
    const month = parseInt(val.substring(10, 12));
    const day = parseInt(val.substring(12, 14));
    const currentYear = new Date().getFullYear();
    return year >= 1900 && year <= currentYear &&
           month >= 1 && month <= 12 &&
           day >= 1 && day <= 31;
  }, '身份证号格式无效')`;
    return code;
  }

  // 一般情况：遍历checks，生成验证链
  for (const check of checks) {
    const checkDef = check._zod?.def || check._def;
    const checkType = checkDef?.check;

    if (!checkDef) continue;

    // 处理不同类型的验证规则
    switch (checkType) {
      case 'min_length':
        code += `.min(${checkDef.minimum}, '${getErrorMessage(checkDef)}')`;
        break;

      case 'max_length':
        code += `.max(${checkDef.maximum}, '${getErrorMessage(checkDef)}')`;
        break;

      case 'length_equals':
        code += `.length(${checkDef.length}, '${getErrorMessage(checkDef)}')`;
        break;

      case 'string_format':
        if (checkDef.format === 'regex') {
          const pattern = checkDef.pattern;
          code += `.regex(${pattern.toString()}, '${getErrorMessage(checkDef)}')`;
        }
        break;

      case 'custom':
        // 自定义refine验证（对于非身份证验证，添加注释说明）
        const message = getErrorMessage(checkDef);
        code += ` /* .refine() - Custom validation: '${message}' */`;
        break;
    }
  }

  return code;
}

/**
 * 序列化ZodObject（递归处理嵌套对象）
 */
function serializeZodObject(zodObject: z.ZodObject<any>): string {
  const shape = zodObject.shape;
  let code = 'z.object({\n';

  for (const [key, value] of Object.entries(shape)) {
    code += `  ${key}: ${zodTypeToString(value as z.ZodTypeAny)},\n`;
  }

  code += '})';
  return code;
}

/**
 * 提取错误消息
 */
function getErrorMessage(checkDef: any): string {
  // Zod 4.x中，error是一个函数，需要调用它获取message
  if (typeof checkDef.error === 'function') {
    try {
      // 调用error函数，传入一个假的validation context
      const errorResult = checkDef.error({ input: '', def: checkDef });
      if (typeof errorResult === 'string') {
        return errorResult;
      }
      if (errorResult?.message) {
        return errorResult.message;
      }
    } catch (e) {
      // 如果无法调用，返回默认消息
    }
  }

  // 返回基于check类型的默认消息
  switch (checkDef.check) {
    case 'min_length':
      return `最小长度${checkDef.minimum}字符`;
    case 'max_length':
      return `最大长度${checkDef.maximum}字符`;
    case 'length_equals':
      return `必须是${checkDef.length}位`;
    case 'string_format':
      return '格式无效';
    case 'custom':
      return '自定义验证失败';
    default:
      return '验证失败';
  }
}
