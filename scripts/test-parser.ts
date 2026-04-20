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
} catch (error: any) {
  if (error.errors && error.errors[0]) {
    console.log('✅ Invalid data correctly rejected:', error.errors[0].message);
  } else {
    console.log('✅ Invalid data correctly rejected:', error.message || error);
  }
}

console.log('---');

// 导出Schema代码
console.log('Exporting Schemas as TypeScript code...');
const schemaCode = exportSchemasAsCode(schemas, flowConfig.id);
writeFileSync('generated/test-schemas.ts', schemaCode);
console.log('✅ Schemas exported to generated/test-schemas.ts');