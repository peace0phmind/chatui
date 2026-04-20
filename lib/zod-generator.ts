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

  // 处理必填/可选
  if (!required) {
    schema = schema.optional();
  }

  // 解析验证规则字符串
  // 支持的规则格式：
  // - "最小长度X字符" → .min(X)
  // - "最大长度X字符" → .max(X)
  // - "X位数字" → .length(X) 或 .regex()
  // - "手机号格式" → .regex(/^1[3-9]\d{9}$/)
  // - "身份证格式" → .regex(/^\d{18}$/)
  // - "最少X字" → .min(X)
  // - "文件类型、大小限制" → custom handling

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

  if (validation.includes('位数字')) {
    const match = validation.match(/(\d+)位数字/);
    if (match && schema instanceof z.ZodString) {
      const length = parseInt(match[1]);
      schema = schema.length(length, `必须是${length}位数字`);
      // 添加数字格式验证
      schema = schema.regex(/^\d+$/, '必须只包含数字');
    }
  }

  if (validation.includes('身份证格式')) {
    if (schema instanceof z.ZodString) {
      schema = schema.regex(/^\d{18}$/, '身份证号必须是18位数字');
      // 添加身份证有效性验证（简化版）
      schema = schema.refine((val) => {
        const year = parseInt(val.substring(6, 10));
        const month = parseInt(val.substring(10, 12));
        const day = parseInt(val.substring(12, 14));
        return year >= 1900 && year <= 2026 &&
               month >= 1 && month <= 12 &&
               day >= 1 && day <= 31;
      }, '身份证号格式无效');
    }
  }

  if (validation.includes('手机号格式')) {
    if (schema instanceof z.ZodString) {
      schema = schema.regex(/^1[3-9]\d{9}$/, '手机号格式无效');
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
 * 辅助函数：将Zod类型转换为字符串
 */
function zodTypeToString(zodType: z.ZodTypeAny): string {
  // Zod 4.x uses constructor names instead of typeName
  const constructorName = zodType.constructor.name;

  // Handle different Zod types
  if (zodType instanceof z.ZodString) {
    return 'z.string()';
  } else if (zodType instanceof z.ZodNumber) {
    return 'z.number()';
  } else if (zodType instanceof z.ZodBoolean) {
    return 'z.boolean()';
  } else if (zodType instanceof z.ZodArray) {
    return 'z.array(z.any())';
  } else if (zodType instanceof z.ZodOptional) {
    // Access inner type
    const innerType = (zodType as any)._zod.def.innerType;
    return `${zodTypeToString(innerType)}.optional()`;
  } else if (constructorName.includes('ZodEffects') || constructorName.includes('ZodPipeline')) {
    // Handle refined schemas (ZodEffects in Zod 3.x, ZodPipeline in Zod 4.x)
    const innerSchema = (zodType as any)._zod?.def?.schema || (zodType as any)._def?.schema;
    if (innerSchema) {
      return zodTypeToString(innerSchema);
    }
  }

  // Default fallback
  return 'z.any()';
}