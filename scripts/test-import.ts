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