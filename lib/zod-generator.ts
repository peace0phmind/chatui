import { z } from 'zod';
import { FieldConfig, NodeConfig, DerivedField } from './markdown-parser';

/**
 * 字段类型到Zod类型的映射
 */
const FieldTypeMap: Record<string, z.ZodTypeAny> = {
  'string': z.string(),
  '字符串': z.string(),
  'number': z.number(),
  '数字': z.number(),
  '数字（整数）': z.number().int(),
  'boolean': z.boolean(),
  'date': z.date(),
  '日期': z.date(),
  'array': z.array(z.any()),
  'file': z.custom<File>() // 自定义文件类型
};

/**
 * 派生字段类型到Zod类型的映射
 * 注意：派生字段不会在表单中渲染，所以使用z.any()避免JSON Schema转换错误
 * 支持中文和英文类型名
 */
const DerivedFieldTypeMap: Record<string, z.ZodTypeAny> = {
  // 英文类型名
  'string': z.string().optional(),
  'number': z.number().optional(),
  'boolean': z.boolean().optional(),
  'array': z.array(z.any()).optional(),
  'date': z.string().optional(),  // 改为string避免Date类型JSON Schema错误

  // 中文类型名
  '日期': z.string().optional(),  // 改为string避免Date类型JSON Schema错误
  '数字（整数）': z.number().int().optional(),
  '数字': z.number().optional(),
  '字符串': z.string().optional(),
  '字符串（枚举）': z.enum(['male', 'female']).optional(),
  '布尔': z.boolean().optional()
};

/**
 * 为派生字段生成Zod schema
 * @param derivedField 派生字段配置
 * @returns Zod schema for the derived field
 */
function generateDerivedFieldSchema(derivedField: DerivedField): z.ZodTypeAny {
  // 从类型映射中获取基础类型
  let baseType = DerivedFieldTypeMap[derivedField.type];

  // 如果找不到匹配的类型，使用fallback
  if (!baseType) {
    console.warn(`Unknown derived field type: ${derivedField.type}, using z.any().optional()`);
    baseType = z.any().optional();
  }

  return baseType;
}

/**
 * 解析验证规则字符串，生成Zod链式验证
 * @param baseType 基础Zod类型
 * @param validation 验证规则字符串
 * @param required 是否必填
 * @returns Zod schema with validation chains
 */
function applyValidationRules(
  baseType: z.ZodTypeAny,
  validation: string,
  required: boolean
): z.ZodTypeAny {
  let schema = baseType;

  // 策略：使用宽松验证，允许空字符串通过（用于表单渲染）
  // 实际验证在用户提交表单时进行

  if (schema instanceof z.ZodString) {
    // 对于字符串字段：允许空字符串或满足验证规则
    // 使用refine实现"空值或验证通过"的逻辑

    if (validation.includes('最小长度')) {
      const match = validation.match(/最小长度(\d+)字符/);
      if (match) {
        const minLength = parseInt(match[1]);
        schema = schema.refine(
          (val) => val === "" || val.length >= minLength,
          `最小长度${minLength}字符（或留空）`
        );
      }
    }

    if (validation.includes('18位中国身份证格式') || validation.includes('身份证格式')) {
      schema = schema.refine((val) => {
        // 允许空字符串
        if (val === "") return true;

        // 验证身份证格式
        if (val.length !== 18) return false;
        if (!/^[\dXx]{18}$/.test(val)) return false;

        // 地区码验证
        const regionCode = val.substring(0, 6);
        if (!/^[1-6]\d{5}$/.test(regionCode)) return false;

        // 出生日期验证
        const year = parseInt(val.substring(6, 10));
        const month = parseInt(val.substring(10, 12));
        const day = parseInt(val.substring(12, 14));
        const currentYear = new Date().getFullYear();

        if (year < 1900 || year > currentYear) return false;
        if (month < 1 || month > 12) return false;
        if (day < 1 || day > 31) return false;

        return true;
      }, '身份证号格式无效（或留空）');
    } else if (validation.includes('手机号格式') || validation.includes('11位手机号格式')) {
      schema = schema.refine(
        (val) => val === "" || /^1[3-9]\d{9}$/.test(val),
        '手机号格式无效（或留空）'
      );
    }

    // 默认情况：允许空字符串
    if (!validation.includes('身份证') && !validation.includes('手机号') && !validation.includes('最小长度')) {
      // 不添加额外验证，只保持基础类型
    }
  }

  // 所有字段设为可选（允许undefined）
  schema = schema.optional();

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

  // 生成用户输入字段的schema
  for (const field of node.fields) {
    schemaShape[field.name] = generateFieldSchema(field);
  }

  // 生成派生字段的schema（新增）
  if (node.derivedFields && node.derivedFields.length > 0) {
    for (const derivedField of node.derivedFields) {
      schemaShape[derivedField.name] = generateDerivedFieldSchema(derivedField);
    }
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

  // 处理ZodNumber类型（提取checks数组中的验证规则）
  if (zodType instanceof z.ZodNumber) {
    return serializeZodNumber(zodType);
  }

  // 处理ZodDate类型（新增）
  if (zodType instanceof z.ZodDate) {
    return 'z.date()';
  }

  // 处理ZodEnum类型（新增）
  if (zodType instanceof z.ZodEnum) {
    // Zod 4.x: use .options array
    const values = zodType.options || [];
    return `z.enum([${values.map(v => `'${v}'`).join(', ')}])`;
  }

  // 处理其他基础类型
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
 * 序列化ZodNumber，提取所有验证规则
 */
function serializeZodNumber(zodNumber: z.ZodNumber): string {
  let code = 'z.number()';

  // 提取checks数组（Zod 4.x格式）
  const checks = zodNumber._def.checks || [];

  for (const check of checks) {
    // Zod 4.x: check._zod.def or check._def
    const checkDef = check._zod?.def || check._def;
    const checkType = checkDef?.check;

    if (!checkDef) continue;

    // Handle Zod 4.x format checks
    if (checkType === 'number_format' && checkDef.format === 'safeint') {
      code += '.int()';
    } else if (checkType === 'greater_than') {
      // min check (Zod 4.x uses greater_than)
      const minValue = checkDef.value;
      if (checkDef.inclusive) {
        code += `.min(${minValue})`;
      } else {
        code += `.gt(${minValue})`;
      }
    } else if (checkType === 'less_than') {
      // max check (Zod 4.x uses less_than)
      const maxValue = checkDef.value;
      if (checkDef.inclusive) {
        code += `.max(${maxValue})`;
      } else {
        code += `.lt(${maxValue})`;
      }
    }
  }

  return code;
}

/**
 * 序列化ZodString，提取所有验证规则
 */
function serializeZodString(zodString: z.ZodString): string {
  let code = 'z.string()';

  // 提取checks数组
  const checks = zodString._def.checks || [];

  // 处理refine验证（宽松验证：允许空字符串）
  for (const check of checks) {
    const checkDef = check._zod?.def || check._def;

    if (checkDef?.check === 'custom') {
      // 提取refine的错误消息
      const message = getErrorMessage(checkDef);

      // 为身份证验证生成特殊代码
      if (message.includes('身份证')) {
        code += `.refine((val) => {
  // 允许空字符串（表单渲染）
  if (val === "") return true;

  // 验证身份证格式
  if (val.length !== 18) return false;
  if (!/^[\\dXx]{18}$/.test(val)) return false;

  // 地区码验证（前6位）
  const regionCode = val.substring(0, 6);
  if (!/^[1-6]\\d{5}$/.test(regionCode)) return false;

  // 出生日期验证（第7-14位）
  const year = parseInt(val.substring(6, 10));
  const month = parseInt(val.substring(10, 12));
  const day = parseInt(val.substring(12, 14));
  const currentYear = new Date().getFullYear();

  if (year < 1900 || year > currentYear) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  return true;
}, '${message}')`;
      } else if (message.includes('手机号')) {
        code += `.refine((val) => val === "" || /^1[3-9]\\d{9}$/.test(val), '${message}')`;
      } else if (message.includes('最小长度') || message.includes('长度')) {
        // 从消息中提取最小长度数字
        const match = message.match(/最小长度(\d+)字符/);
        if (match) {
          const minLength = parseInt(match[1]);
          code += `.refine((val) => val === "" || val.length >= ${minLength}, '${message}')`;
        } else {
          // 其他refine验证：默认允许空字符串通过
          code += `.refine((val) => val === "", '${message}')`;
        }
      } else {
        // 其他refine验证：默认允许空字符串通过
        code += `.refine((val) => val === "", '${message}')`;
      }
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
