import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, basename, extname } from 'path';
import { parseFlowMarkdown } from '../lib/markdown-parser';
import { generateFlowSchemas, exportSchemasAsCode } from '../lib/zod-generator';
import { generateFlowLibrary, generateSystemPrompt, exportLibraryAsCode, exportSystemPromptAsCode } from '../lib/openui-generator';
import type { FlowConfig } from '../lib/markdown-parser';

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
 * 生成Flow配置汇总模块
 * @param flowConfig 流程配置
 * @param schemaPath Schema文件路径
 * @param libraryPath Library文件路径
 * @param promptPath System Prompt文件路径
 * @returns TypeScript代码
 */
function generateFlowConfigModule(
  flowConfig: FlowConfig,
  schemaPath: string,
  libraryPath: string,
  promptPath: string
): string {
  const flowId = flowConfig.id;
  const schemaModuleName = basename(schemaPath, '.ts');
  const libraryModuleName = basename(libraryPath, '.ts');
  const promptModuleName = basename(promptPath, '.ts');

  return `import { ${toPascalCase(flowId)}Schemas } from './${schemaModuleName}';
import { ${toPascalCase(flowId)}Library } from './${libraryModuleName}';
import { ${toPascalCase(flowId)}SystemPrompt } from './${promptModuleName}';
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

    // Step 3: 生成OpenUI Library和System Prompt
    console.log('   [3/5] Generating OpenUI Library...');
    const library = generateFlowLibrary(flowConfig);
    const systemPrompt = generateSystemPrompt(flowConfig, library);
    const libraryCode = exportLibraryAsCode(flowConfig, library);
    const libraryPath = join(outputDir, `${flowId}-library.tsx`);
    writeFileSync(libraryPath, libraryCode, 'utf8');
    console.log(`   ✅ Library written to ${libraryPath}`);

    // Step 4: 生成System Prompt（独立文件）
    console.log('   [4/5] Generating System Prompt...');
    const promptCode = exportSystemPromptAsCode(flowConfig, systemPrompt);
    const promptPath = join(outputDir, `${flowId}-prompt.ts`);
    writeFileSync(promptPath, promptCode);
    console.log(`   ✅ System Prompt written to ${promptPath}`);

    // Step 5: 生成Flow配置汇总
    console.log('   [5/5] Generating flow config summary...');
    const flowConfigPath = join(outputDir, `${flowId}.ts`);
    const flowConfigCode = generateFlowConfigModule(flowConfig, schemaPath, libraryPath, promptPath);
    writeFileSync(flowConfigPath, flowConfigCode);
    console.log(`   ✅ Flow config written to ${flowConfigPath}`);

    return [schemaPath, libraryPath, promptPath, flowConfigPath];
  } catch (error) {
    console.error(`   ❌ Error processing ${markdownPath}:`, error);
    return [];
  }
}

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
    code += `import { ${configName} } from './${flowId}';\n`;
  }

  code += `\n// 导出所有流程配置\n`;
  for (const markdownFile of markdownFiles) {
    const flowId = basename(markdownFile, '.md');
    const configName = toPascalCase(flowId) + 'Config';
    code += `export { ${configName} };\n`;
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

// 执行构建
buildAllFlows();