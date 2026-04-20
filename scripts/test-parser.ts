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
console.log('Library created with components:', Object.keys(library.components));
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