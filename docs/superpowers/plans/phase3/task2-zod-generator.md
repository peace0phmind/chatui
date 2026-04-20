# Task 2: 创建Zod Schema生成器

**Files:**
- Create: `lib/zod-generator.ts`（Zod Schema生成器）
- Modify: `scripts/test-parser.ts`（添加Zod生成测试）
- Reference: `docs/specs/data-model.md`（Zod Schema定义示例）
- Reference: `docs/specs/markdown-config-spec.md`（字段类型映射规则）

---

## 目标

创建Zod Schema生成器，从Markdown字段定义生成Zod验证Schema，供OpenUI组件使用。

---

## 实施步骤

### Step 1: 确认Zod依赖已安装

- [ ] **检查Zod依赖**

```bash
bun pm ls | grep zod
```

Expected output:
```
zod@3.x.x
```

如果未安装：
```bash
bun add zod
```

---

### Step 2: 定义字段类型到Zod类型的映射规则

- [ ] **定义FieldType映射表**

```typescript
// lib/zod-generator.ts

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
```

---

### Step 3: 实现字段验证规则转换

- [ ] **实现parseValidationRule函数**

```typescript
// lib/zod-generator.ts（续）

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
```

---

### Step 4: 实现单个字段的Schema生成

- [ ] **实现generateFieldSchema函数**

```typescript
// lib/zod-generator.ts（续）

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
```

---

### Step 5: 实现节点Schema生成

- [ ] **实现generateNodeSchema函数**

```typescript
// lib/zod-generator.ts（续）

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
```

---

### Step 6: 实现完整流程Schema生成

- [ ] **实现generateFlowSchemas函数**

```typescript
// lib/zod-generator.ts（续）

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
```

---

### Step 7: 添加Schema导出工具函数

- [ ] **实现exportSchemasAsCode函数**

```typescript
// lib/zod-generator.ts（续）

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
  // 这里简化处理，返回schema._def的结构
  const shape = schema._def.shape();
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
  const typeName = zodType._def.typeName;

  switch (typeName) {
    case 'ZodString':
      return 'z.string()';
    case 'ZodNumber':
      return 'z.number()';
    case 'ZodBoolean':
      return 'z.boolean()';
    case 'ZodArray':
      return 'z.array(z.any())';
    case 'ZodOptional':
      return `${zodTypeToString(zodType._def.innerType)}.optional()`;
    case 'ZodEffects':
      // 有refine或transform的情况
      return zodTypeToString(zodType._def.schema);
    default:
      return 'z.any()';
  }
}
```

---

### Step 8: 更新测试脚本验证Zod生成器

- [ ] **更新scripts/test-parser.ts**

```typescript
// scripts/test-parser.ts

import { readFileSync, writeFileSync } from 'fs';
import { parseFlowMarkdown } from '../lib/markdown-parser';
import { generateFlowSchemas, exportSchemasAsCode } from '../lib/zod-generator';

const markdownPath = 'flows/pension-application.md';
const markdownContent = readFileSync(markdownPath, 'utf-8');

console.log('Parsing Markdown file:', markdownPath);
console.log('---');

const flowConfig = parseFlowMarkdown(markdownContent);

console.log('Parsed Flow Config:');
console.log(JSON.stringify(flowConfig, null, 2));
console.log('---');

console.log('Generating Zod Schemas...');
const schemas = generateFlowSchemas(flowConfig.nodes);

console.log('Generated Schemas for nodes:', Object.keys(schemas));
console.log('---');

// 测试Schema验证
console.log('Testing IdentityVerificationSchema...');
const identitySchema = schemas['identity-verification'];

try {
  const validData = {
    name: '张三',
    idNumber: '320102199001011234',
    phone: '13800138000'
  };
  identitySchema.parse(validData);
  console.log('✅ Valid data passed validation');
} catch (error) {
  console.log('❌ Validation error:', error);
}

try {
  const invalidData = {
    name: '张',
    idNumber: '123',
    phone: '123'
  };
  identitySchema.parse(invalidData);
  console.log('❌ Invalid data should have failed');
} catch (error) {
  console.log('✅ Invalid data correctly rejected:', error.errors[0].message);
}

console.log('---');

// 导出Schema代码
console.log('Exporting Schemas as TypeScript code...');
const schemaCode = exportSchemasAsCode(schemas, flowConfig.id);
writeFileSync('generated/test-schemas.ts', schemaCode);
console.log('✅ Schemas exported to generated/test-schemas.ts');
```

---

### Step 9: 运行测试脚本

- [ ] **运行测试脚本**

```bash
bun run scripts/test-parser.ts
```

Expected output:
```
Parsing Markdown file: flows/pension-application.md
---
Parsed Flow Config:
{ ... }
---
Generating Zod Schemas...
Generated Schemas for nodes: ['identity-verification', 'basic-info', 'file-upload', 'special-review']
---
Testing IdentityVerificationSchema...
✅ Valid data passed validation
✅ Invalid data correctly rejected: 姓名至少2个字符
---
Exporting Schemas as TypeScript code...
✅ Schemas exported to generated/test-schemas.ts
```

---

### Step 10: 验证生成的Schema代码

- [ ] **查看生成的Schema代码**

```bash
cat generated/test-schemas.ts
```

Expected output:
```typescript
import { z } from 'zod';

export const IdentityVerificationSchema = z.object({
  name: z.string(),
  idNumber: z.string(),
  phone: z.string().optional()
});

export type IdentityVerificationData = z.infer<typeof IdentityVerificationSchema>;

export const BasicInfoSchema = z.object({
  address: z.string(),
  province: z.string(),
  city: z.string(),
  district: z.string(),
  street: z.string().optional()
});

export type BasicInfoData = z.infer<typeof BasicInfoSchema>;

export const PensionApplicationSchemas = {
  'identity-verification': IdentityVerificationSchema,
  'basic-info': BasicInfoSchema,
  ...
};
```

**验证要点**:
- Schema导出格式正确
- 字段类型映射正确
- 验证规则应用正确
- TypeScript类型推导正确

---

### Step 11: Commit

- [ ] **提交Zod生成器代码**

```bash
git add lib/zod-generator.ts scripts/test-parser.ts generated/test-schemas.ts
git commit -m "feat: create Zod schema generator from Markdown field definitions"
```

---

## 验收标准

Task 2完成验收：
- [ ] `lib/zod-generator.ts`创建完成
- [ ] 字段类型映射规则定义完整
- [ ] 验证规则转换逻辑正确
- [ ] 单字段Schema生成正确
- [ ] 节点Schema生成正确
- [ ] 流程Schema生成正确
- [ ] Schema导出为TypeScript代码
- [ ] 测试脚本验证通过
- [ ] 生成的Schema验证功能正确
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 3: 创建OpenUI Library生成器**

---

## 更新日志

- **2026-04-20**: 创建Task 2详细文档