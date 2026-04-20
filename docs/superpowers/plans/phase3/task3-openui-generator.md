# Task 3: 创建OpenUI Library生成器

**Files:**
- Create: `lib/openui-generator.ts`（OpenUI Library生成器）
- Modify: `scripts/test-parser.ts`（添加OpenUI生成测试）
- Reference: `docs/references/OpenUI-integration-guide.md`（OpenUI集成指南）
- Reference: `docs/references/OpenUI-component-definition-analysis.md`（组件定义分析）
- Reference: `docs/references/OpenUI-thesysdev-official-documentation.md`（官方文档）

---

## 目标

创建OpenUI Library生成器，从解析的节点配置生成OpenUI Component Library对象（defineComponent + createLibrary）。

---

## 实施步骤

### Step 1: 确认OpenUI依赖已安装

- [ ] **检查OpenUI依赖**

```bash
bun pm ls | grep openui
```

Expected output:
```
@openuidev/react-lang@latest
```

如果未安装（Phase 1应已完成）：
```bash
bun add @openuidev/react-lang
```

---

### Step 2: 定义组件渲染器映射

- [ ] **定义ComponentRendererMap**

```typescript
// lib/openui-generator.ts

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
```

**说明**：实际React组件将在Phase 4实现，当前使用占位符。

---

### Step 3: 实现单个组件定义生成

- [ ] **实现generateComponentDefinition函数**

```typescript
// lib/openui-generator.ts（续）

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
```

**说明**：当前生成器输出占位符组件定义，Phase 4将实现实际React渲染器。

---

### Step 4: 实现Library生成

- [ ] **实现generateFlowLibrary函数**

```typescript
// lib/openui-generator.ts（续）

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

  // 创建Library
  const library = createLibrary(components);

  return library;
}
```

---

### Step 5: 实现System Prompt生成

- [ ] **实现generateSystemPrompt函数**

```typescript
// lib/openui-generator.ts（续）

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
  // 从library提取组件签名
  const componentSignatures = library.components.map(comp => {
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
```

**说明**：实际System Prompt生成可使用OpenUI CLI工具（推荐），这里提供手动生成方式。

---

### Step 6: 实现导出工具函数

- [ ] **实现exportLibraryAsCode函数**

```typescript
// lib/openui-generator.ts（续）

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
  code += `export const ${libraryName} = createLibrary([\n`;
  for (const node of flowConfig.nodes) {
    if (node.fields.length > 0) {
      code += `  ${node.component}Def,\n`;
    }
  }
  code += `]);\n\n`;

  // 导出System Prompt
  code += `export const ${toPascalCase(flowId)}SystemPrompt = \`${escapeTemplateLiteral(systemPrompt)}\`;\n`;

  return code;
}

/**
 * 辅助函数：转义模板字符串中的特殊字符
 */
function escapeTemplateLiteral(str: string): string {
  return str
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$');
}
```

---

### Step 7: 更新测试脚本验证OpenUI生成器

- [ ] **更新scripts/test-parser.ts**

```typescript
// scripts/test-parser.ts

import { readFileSync, writeFileSync } from 'fs';
import { parseFlowMarkdown } from '../lib/markdown-parser';
import { generateFlowSchemas, exportSchemasAsCode } from '../lib/zod-generator';
import { generateFlowLibrary, generateSystemPrompt, exportLibraryAsCode } from '../lib/openui-generator';

const markdownPath = 'flows/pension-application.md';
const markdownContent = readFileSync(markdownPath, 'utf-8');

console.log('Parsing Markdown file:', markdownPath);
console.log('---');

const flowConfig = parseFlowMarkdown(markdownContent);

console.log('Parsed Flow Config:');
console.log(`- Flow ID: ${flowConfig.id}`);
console.log(`- Flow Name: ${flowConfig.name}`);
console.log(`- Nodes: ${flowConfig.nodes.length}`);
console.log('---');

console.log('Generating Zod Schemas...');
const schemas = generateFlowSchemas(flowConfig.nodes);
console.log('Generated Schemas for nodes:', Object.keys(schemas));
console.log('---');

console.log('Generating OpenUI Library...');
const library = generateFlowLibrary(flowConfig);
console.log('Library created with components:', library.components.map(c => c.name));
console.log('---');

console.log('Generating System Prompt...');
const systemPrompt = generateSystemPrompt(flowConfig, library);
console.log('System Prompt preview (first 200 chars):');
console.log(systemPrompt.substring(0, 200));
console.log('---');

// 导出所有配置
console.log('Exporting configurations...');
const schemaCode = exportSchemasAsCode(schemas, flowConfig.id);
writeFileSync('generated/pension-application-schemas.ts', schemaCode);
console.log('✅ Schemas exported');

const libraryCode = exportLibraryAsCode(flowConfig, library, systemPrompt);
writeFileSync('generated/pension-application-library.ts', libraryCode);
console.log('✅ Library exported');
console.log('---');

console.log('All configurations generated successfully!');
```

---

### Step 8: 运行测试脚本

- [ ] **运行测试脚本**

```bash
bun run scripts/test-parser.ts
```

Expected output:
```
Parsing Markdown file: flows/pension-application.md
---
Parsed Flow Config:
- Flow ID: pension-application
- Flow Name: 养老金申请流程
- Nodes: 5
---
Generating Zod Schemas...
Generated Schemas for nodes: ['identity-verification', 'basic-info', 'file-upload', 'special-review']
---
Generating OpenUI Library...
Library created with components: ['IdentityForm', 'BasicInfoForm', 'FileUploader', 'SpecialReviewForm']
---
Generating System Prompt...
System Prompt preview (first 200 chars):
你是一个业务流程助手，帮助用户完成养老金申请流程。

## 可用组件

- IdentityForm: 身份验证表单组件，用于收集用户的姓名、身份证号和联系电话
- BasicInfoForm: 基...
---
Exporting configurations...
✅ Schemas exported
✅ Library exported
---
All configurations generated successfully!
```

---

### Step 9: 验证生成的Library代码

- [ ] **查看生成的Library代码**

```bash
cat generated/pension-application-library.ts
```

Expected output:
```typescript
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

export const PensionApplicationLibrary = createLibrary([
  IdentityFormDef,
  BasicInfoFormDef,
  FileUploaderDef,
  SpecialReviewFormDef
]);

export const PensionApplicationSystemPrompt = `你是一个业务流程助手...`;
```

**验证要点**:
- Library导出格式正确
- 组件定义结构正确
- System Prompt包含组件签名
- 占位符渲染器标记清晰

---

### Step 10: 创建generated目录

- [ ] **创建generated目录**

```bash
mkdir -p generated
echo "Generated configurations directory" > generated/.gitkeep
```

---

### Step 11: Commit

- [ ] **提交OpenUI生成器代码**

```bash
git add lib/openui-generator.ts scripts/test-parser.ts generated/
git commit -m "feat: create OpenUI Library generator with defineComponent and createLibrary"
```

---

## 验收标准

Task 3完成验收：
- [ ] `lib/openui-generator.ts`创建完成
- [ ] 组件渲染器映射定义完整
- [ ] 单组件定义生成正确
- [ ] Library生成正确
- [ ] System Prompt生成正确
- [ ] 导出工具函数实现
- [ ] 测试脚本验证通过
- [ ] 生成的Library结构正确
- [ ] 生成的System Prompt包含组件签名
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 4: 创建构建脚本**

---

## 更新日志

- **2026-04-20**: 创建Task 3详细文档