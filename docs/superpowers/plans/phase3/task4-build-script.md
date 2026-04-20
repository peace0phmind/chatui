# Task 4: 创建构建脚本

**Files:**
- Create: `scripts/build-flow-configs.ts`（构建脚本）
- Create: `generated/flow-configs/`目录（生成输出目录）
- Modify: `package.json`（添加构建scripts）
- Reference: `docs/specs/markdown-config-spec.md`（Markdown文件命名规则）

---

## 目标

创建构建脚本，自动化执行Markdown解析、Zod生成、OpenUI生成流程，输出TypeScript配置模块到generated/flow-configs/目录。

---

## 实施步骤

### Step 1: 创建generated目录结构

- [ ] **创建输出目录**

```bash
mkdir -p generated/flow-configs
echo "# Generated Flow Configurations\n\nThis directory contains auto-generated TypeScript modules from Markdown flow definitions.\n\n**Do not edit manually** - regenerate using \`bun run build:flows\`" > generated/flow-configs/README.md
```

---

### Step 2: 实现文件扫描逻辑

- [ ] **实现scanMarkdownFiles函数**

```typescript
// scripts/build-flow-configs.ts

import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, basename, extname } from 'path';
import { parseFlowMarkdown } from '../lib/markdown-parser';
import { generateFlowSchemas, exportSchemasAsCode } from '../lib/zod-generator';
import { generateFlowLibrary, generateSystemPrompt, exportLibraryAsCode } from '../lib/openui-generator';

/**
 * 扫描flows目录下的所有Markdown文件
 * @returns Markdown文件路径列表
 */
function scanMarkdownFiles(): string[] {
  const flowsDir = 'flows';

  if (!existsSync(flowsDir)) {
    console.error('❌ flows directory not found');
    return [];
  }

  const files = readdirSync(flowsDir)
    .filter(file => extname(file) === '.md')
    .map(file => join(flowsDir, file));

  console.log(`📁 Found ${files.length} Markdown files:`);
  files.forEach(file => console.log(`   - ${file}`));

  return files;
}
```

---

### Step 3: 实现单个文件处理逻辑

- [ ] **实现processMarkdownFile函数**

```typescript
// scripts/build-flow-configs.ts（续）

/**
 * 处理单个Markdown文件，生成配置
 * @param markdownPath Markdown文件路径
 * @returns 生成的配置文件路径列表
 */
function processMarkdownFile(markdownPath: string): string[] {
  const flowId = basename(markdownPath, '.md');
  const outputDir = 'generated/flow-configs';

  console.log(`\n🔨 Processing: ${markdownPath}`);
  console.log(`   Flow ID: ${flowId}`);

  // 确保输出目录存在
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  try {
    // Step 1: 解析Markdown
    console.log('   [1/4] Parsing Markdown...');
    const markdownContent = readFileSync(markdownPath, 'utf-8');
    const flowConfig = parseFlowMarkdown(markdownContent);
    console.log(`   ✅ Parsed ${flowConfig.nodes.length} nodes`);

    // Step 2: 生成Zod Schemas
    console.log('   [2/4] Generating Zod schemas...');
    const schemas = generateFlowSchemas(flowConfig.nodes);
    const schemaCode = exportSchemasAsCode(schemas, flowConfig.id);
    const schemaPath = join(outputDir, `${flowId}-schemas.ts`);
    writeFileSync(schemaPath, schemaCode);
    console.log(`   ✅ Schemas written to ${schemaPath}`);

    // Step 3: 生成OpenUI Library
    console.log('   [3/4] Generating OpenUI Library...');
    const library = generateFlowLibrary(flowConfig);
    const systemPrompt = generateSystemPrompt(flowConfig, library);
    const libraryCode = exportLibraryAsCode(flowConfig, library, systemPrompt);
    const libraryPath = join(outputDir, `${flowId}-library.ts`);
    writeFileSync(libraryPath, libraryCode);
    console.log(`   ✅ Library written to ${libraryPath}`);

    // Step 4: 生成Flow配置汇总
    console.log('   [4/4] Generating flow config summary...');
    const flowConfigPath = join(outputDir, `${flowId}.ts`);
    const flowConfigCode = generateFlowConfigModule(flowConfig, schemaPath, libraryPath);
    writeFileSync(flowConfigPath, flowConfigCode);
    console.log(`   ✅ Flow config written to ${flowConfigPath}`);

    return [schemaPath, libraryPath, flowConfigPath];
  } catch (error) {
    console.error(`   ❌ Error processing ${markdownPath}:`, error);
    return [];
  }
}
```

---

### Step 4: 实现Flow配置汇总生成

- [ ] **实现generateFlowConfigModule函数**

```typescript
// scripts/build-flow-configs.ts（续）

/**
 * 生成Flow配置汇总模块
 * @param flowConfig 流程配置
 * @param schemaPath Schema文件路径
 * @param libraryPath Library文件路径
 * @returns TypeScript代码
 */
function generateFlowConfigModule(
  flowConfig: FlowConfig,
  schemaPath: string,
  libraryPath: string
): string {
  const flowId = flowConfig.id;
  const schemaModuleName = basename(schemaPath, '.ts');
  const libraryModuleName = basename(libraryPath, '.ts');

  return `import { ${toPascalCase(flowId)}Schemas } from './${schemaModuleName}';
import { ${toPascalCase(flowId)}Library, ${toPascalCase(flowId)}SystemPrompt } from './${libraryModuleName}';
import type { Library } from '@openuidev/react-lang';

/**
 * ${flowConfig.name}流程配置汇总
 *
 * 流程ID: ${flowConfig.id}
 * 版本: ${flowConfig.version}
 * 适用人群: ${flowConfig.audience}
 *
 * 节点列表:
${flowConfig.nodes.map(node => ` * - ${node.nodeName} (${node.nodeId})`).join('\n')}
 */

export const ${toPascalCase(flowId)}Config = {
  id: '${flowConfig.id}',
  name: '${flowConfig.name}',
  version: '${flowConfig.version}',
  audience: '${flowConfig.audience}',
  nodes: ${JSON.stringify(flowConfig.nodes, null, 2)},
  schemas: ${toPascalCase(flowId)}Schemas,
  library: ${toPascalCase(flowId)}Library,
  systemPrompt: ${toPascalCase(flowId)}SystemPrompt
};

export type ${toPascalCase(flowId)}ConfigType = typeof ${toPascalCase(flowId)}Config;
`;
}
```

---

### Step 5: 实现构建主函数

- [ ] **实现buildAllFlows函数**

```typescript
// scripts/build-flow-configs.ts（续）

/**
 * 构建所有流程配置
 */
function buildAllFlows(): void {
  console.log('🚀 Starting flow configs build...\n');

  // 扫描Markdown文件
  const markdownFiles = scanMarkdownFiles();

  if (markdownFiles.length === 0) {
    console.log('⚠️  No Markdown files found in flows/ directory');
    return;
  }

  // 处理每个文件
  const generatedFiles: string[] = [];
  for (const markdownFile of markdownFiles) {
    const files = processMarkdownFile(markdownFile);
    generatedFiles.push(...files);
  }

  // 生成汇总索引文件
  console.log('\n📦 Generating index file...');
  generateIndexFile(markdownFiles);

  // 输出构建摘要
  console.log('\n✅ Build completed successfully!');
  console.log(`📊 Generated ${generatedFiles.length} files in generated/flow-configs/`);
  console.log('\nGenerated files:');
  generatedFiles.forEach(file => console.log(`   - ${file}`));
}

/**
 * 辅助函数：转换为PascalCase
 */
function toPascalCase(str: string): string {
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}
```

---

### Step 6: 实现索引文件生成

- [ ] **实现generateIndexFile函数**

```typescript
// scripts/build-flow-configs.ts（续）

/**
 * 生成汇总索引文件（导出所有流程配置）
 * @param markdownFiles Markdown文件路径列表
 */
function generateIndexFile(markdownFiles: string[]): void {
  const indexPath = 'generated/flow-configs/index.ts';

  let code = `/**
 * 自动生成的流程配置索引
 *
 * 此文件由构建脚本自动生成，不要手动编辑。
 * 运行 \`bun run build:flows\` 重新生成。
 */

`;

  // 导入所有流程配置
  for (const markdownFile of markdownFiles) {
    const flowId = basename(markdownFile, '.md');
    const configName = toPascalCase(flowId) + 'Config';
    code += `export { ${configName} } from './${flowId}';\n`;
  }

  code += `\n// 流程配置列表\n`;
  code += `export const allFlows = [\n`;

  for (const markdownFile of markdownFiles) {
    const flowId = basename(markdownFile, '.md');
    const configName = toPascalCase(flowId) + 'Config';
    code += `  ${configName},\n`;
  }

  code += `];\n`;

  writeFileSync(indexPath, code);
  console.log(`   ✅ Index file written to ${indexPath}`);
}
```

---

### Step 7: 执行构建主函数

- [ ] **添加main执行逻辑**

```typescript
// scripts/build-flow-configs.ts（续）

// 执行构建
buildAllFlows();
```

---

### Step 8: 添加package.json构建脚本

- [ ] **更新package.json scripts**

```json
// package.json

{
  "scripts": {
    "build:flows": "bun run scripts/build-flow-configs.ts",
    "dev": "next dev",
    "build": "bun run build:flows && next build",
    "start": "next start"
  }
}
```

**说明**：
- `bun run build:flows` - 独立构建流程配置
- `bun run build` - 构建流程配置 + Next.js应用

---

### Step 9: 运行构建脚本

- [ ] **运行构建脚本**

```bash
bun run build:flows
```

Expected output:
```
🚀 Starting flow configs build...

📁 Found 1 Markdown files:
   - flows/pension-application.md

🔨 Processing: flows/pension-application.md
   Flow ID: pension-application
   [1/4] Parsing Markdown...
   ✅ Parsed 5 nodes
   [2/4] Generating Zod schemas...
   ✅ Schemas written to generated/flow-configs/pension-application-schemas.ts
   [3/4] Generating OpenUI Library...
   ✅ Library written to generated/flow-configs/pension-application-library.ts
   [4/4] Generating flow config summary...
   ✅ Flow config written to generated/flow-configs/pension-application.ts

📦 Generating index file...
   ✅ Index file written to generated/flow-configs/index.ts

✅ Build completed successfully!
📊 Generated 3 files in generated/flow-configs/

Generated files:
   - generated/flow-configs/pension-application-schemas.ts
   - generated/flow-configs/pension-application-library.ts
   - generated/flow-configs/pension-application.ts
```

---

### Step 10: 验证生成的文件结构

- [ ] **查看生成目录结构**

```bash
ls -la generated/flow-configs/
```

Expected output:
```
README.md
pension-application-schemas.ts
pension-application-library.ts
pension-application.ts
index.ts
```

---

### Step 11: 测试导入生成的配置

- [ ] **创建scripts/test-import.ts**

```typescript
// scripts/test-import.ts

import { PensionApplicationConfig } from '../generated/flow-configs/pension-application';
import { allFlows } from '../generated/flow-configs';

console.log('Testing imported flow config...\n');

console.log('Flow ID:', PensionApplicationConfig.id);
console.log('Flow Name:', PensionApplicationConfig.name);
console.log('Nodes:', PensionApplicationConfig.nodes.length);
console.log('Schemas:', Object.keys(PensionApplicationConfig.schemas));
console.log('Library components:', PensionApplicationConfig.library.components.length);
console.log('\n');

console.log('All flows:', allFlows.map(f => f.name));
console.log('\n');

// 测试Schema验证
console.log('Testing schema validation...');
const schema = PensionApplicationConfig.schemas['identity-verification'];
try {
  schema.parse({
    name: '张三',
    idNumber: '320102199001011234',
    phone: '13800138000'
  });
  console.log('✅ Schema validation passed');
} catch (error) {
  console.log('❌ Schema validation failed:', error);
}

console.log('\n✅ Import test completed successfully!');
```

---

### Step 12: 运行导入测试

- [ ] **运行导入测试**

```bash
bun run scripts/test-import.ts
```

Expected output:
```
Testing imported flow config...

Flow ID: pension-application
Flow Name: 养老金申请流程
Nodes: 5
Schemas: ['identity-verification', 'basic-info', 'file-upload', 'special-review']
Library components: 4

All flows: ['养老金申请流程']

Testing schema validation...
✅ Schema validation passed

✅ Import test completed successfully!
```

---

### Step 13: 添加.gitignore规则

- [ ] **更新.gitignore**

```bash
# Auto-generated files (regenerate with bun run build:flows)
generated/flow-configs/*.ts
generated/test-*.ts

# Keep README
!generated/flow-configs/README.md
```

**说明**：生成的配置文件不提交到Git（可随时重新生成），但保留README.md。

---

### Step 14: Commit

- [ ] **提交构建脚本**

```bash
git add scripts/build-flow-configs.ts scripts/test-import.ts package.json generated/flow-configs/README.md .gitignore
git commit -m "feat: create build script for automated flow config generation"
```

---

## 验收标准

Task 4完成验收：
- [ ] `scripts/build-flow-configs.ts`创建完成
- [ ] 文件扫描逻辑正确
- [ ] 单文件处理逻辑完整（4步）
- [ ] Flow配置汇总生成正确
- [ ] 索引文件生成正确
- [ ] package.json scripts添加完成
- [ ] 构建脚本运行成功
- [ ] 生成的文件结构正确（3个文件）
- [ ] 导入测试通过
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 5: 测试解析器输出**

---

## 更新日志

- **2026-04-20**: 创建Task 4详细文档