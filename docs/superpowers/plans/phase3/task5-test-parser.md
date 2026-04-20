# Task 5: 测试解析器输出

**Files:**
- Create: `tests/parser/parser.test.ts`（解析器测试）
- Create: `tests/parser/zod-generator.test.ts`（Zod生成器测试）
- Create: `tests/parser/openui-generator.test.ts`（OpenUI生成器测试）
- Create: `tests/parser/fixtures/`（测试fixtures目录）
- Reference: `docs/specs/data-model.md`（数据模型定义）

---

## 目标

创建完整的测试套件，验证Markdown解析器、Zod生成器、OpenUI生成器的输出正确性。

---

## 实施步骤

### Step 1: 安装测试依赖

- [ ] **安装Jest测试框架**

```bash
bun add -d jest @types/jest ts-jest
```

Expected output:
```
added 3 packages
```

---

### Step 2: 配置Jest

- [ ] **创建jest.config.js**

```javascript
// jest.config.js

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  collectCoverageFrom: [
    'lib/**/*.ts',
    '!lib/**/*.d.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50
    }
  }
};
```

---

### Step 3: 创建测试fixtures目录

- [ ] **创建fixtures目录和测试数据**

```bash
mkdir -p tests/parser/fixtures
```

创建测试用Markdown文件：
```typescript
// tests/parser/fixtures/simple-flow.md

# 简单测试流程

## 流程元信息

流程ID: `test-flow`
版本: `1.0.0`
适用人群: 测试用户

---

## 节点定义

### 1. 测试节点

**节点ID**: `test-node`

**组件**: `TestForm`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| name | string | 必填 | 最小长度2字符 | 姓名 |
| age | number | 必填 | 大于0 | 年龄 |

**规则定义**:

```yaml
验证规则:
  - name必须大于2个字符
  - age必须大于0
```

**下一步**: 流程完成
```

---

### Step 4: 创建解析器测试

- [ ] **创建tests/parser/parser.test.ts**

```typescript
// tests/parser/parser.test.ts

import { readFileSync } from 'fs';
import { parseFlowMarkdown } from '../../lib/markdown-parser';

describe('Markdown Parser', () => {
  describe('parseFlowMarkdown', () => {
    it('should parse flow metadata correctly', () => {
      const markdown = readFileSync('tests/parser/fixtures/simple-flow.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);

      expect(config.id).toBe('test-flow');
      expect(config.name).toBe('简单测试流程');
      expect(config.version).toBe('1.0.0');
      expect(config.audience).toBe('测试用户');
    });

    it('should parse node definitions correctly', () => {
      const markdown = readFileSync('tests/parser/fixtures/simple-flow.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);

      expect(config.nodes).toHaveLength(1);
      expect(config.nodes[0].nodeId).toBe('test-node');
      expect(config.nodes[0].nodeName).toBe('测试节点');
      expect(config.nodes[0].component).toBe('TestForm');
    });

    it('should parse field definitions correctly', () => {
      const markdown = readFileSync('tests/parser/fixtures/simple-flow.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);

      const fields = config.nodes[0].fields;
      expect(fields).toHaveLength(2);

      expect(fields[0].name).toBe('name');
      expect(fields[0].type).toBe('string');
      expect(fields[0].required).toBe(true);
      expect(fields[0].validation).toBe('最小长度2字符');
      expect(fields[0].description).toBe('姓名');

      expect(fields[1].name).toBe('age');
      expect(fields[1].type).toBe('number');
      expect(fields[1].required).toBe(true);
      expect(fields[1].validation).toBe('大于0');
      expect(fields[1].description).toBe('年龄');
    });

    it('should parse validation rules correctly', () => {
      const markdown = readFileSync('tests/parser/fixtures/simple-flow.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);

      const rules = config.nodes[0].rules;
      expect(rules.validations).toHaveLength(2);
      expect(rules.validations[0]).toBe('name必须大于2个字符');
      expect(rules.validations[1]).toBe('age必须大于0');
    });
  });

  describe('pension-application.md parsing', () => {
    it('should parse pension-application flow correctly', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);

      expect(config.id).toBe('pension-application');
      expect(config.name).toBe('养老金申请流程');
      expect(config.nodes).toHaveLength(5);

      // 检查节点顺序
      const nodeIds = config.nodes.map(n => n.nodeId);
      expect(nodeIds).toEqual([
        'identity-verification',
        'basic-info',
        'file-upload',
        'special-review',
        'submit-confirmation'
      ]);
    });

    it('should parse identity-verification node correctly', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);

      const identityNode = config.nodes.find(n => n.nodeId === 'identity-verification');
      expect(identityNode).toBeDefined();
      expect(identityNode?.nodeName).toBe('身份验证');
      expect(identityNode?.component).toBe('IdentityForm');

      const fields = identityNode?.fields;
      expect(fields).toHaveLength(3);
      expect(fields?.[0].name).toBe('name');
      expect(fields?.[1].name).toBe('idNumber');
      expect(fields?.[2].name).toBe('phone');
    });

    it('should parse conditional branch rules correctly', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);

      const identityNode = config.nodes.find(n => n.nodeId === 'identity-verification');
      expect(identityNode?.rules.conditions).toBeDefined();
      expect(identityNode?.rules.conditions).toHaveLength(2);

      const conditions = identityNode?.rules.conditions;
      expect(conditions?.[0].condition).toBe('age >= 60');
      expect(conditions?.[0].nextNode).toBe('基本信息');
      expect(conditions?.[1].condition).toBe('age < 60');
      expect(conditions?.[1].nextNode).toBe('特殊审核');
    });
  });
});
```

---

### Step 5: 创建Zod生成器测试

- [ ] **创建tests/parser/zod-generator.test.ts**

```typescript
// tests/parser/zod-generator.test.ts

import { parseFlowMarkdown } from '../../lib/markdown-parser';
import { generateNodeSchema, generateFlowSchemas } from '../../lib/zod-generator';
import { readFileSync } from 'fs';

describe('Zod Generator', () => {
  describe('generateNodeSchema', () => {
    it('should generate schema for simple node', () => {
      const markdown = readFileSync('tests/parser/fixtures/simple-flow.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const schema = generateNodeSchema(config.nodes[0]);

      // 测试有效数据
      const validData = { name: '张三', age: 25 };
      expect(schema.parse(validData)).toEqual(validData);

      // 测试无效数据（name长度不足）
      expect(() => schema.parse({ name: '张', age: 25 })).toThrow();

      // 测试无效数据（age小于0）
      expect(() => schema.parse({ name: '张三', age: -1 })).toThrow();
    });
  });

  describe('generateFlowSchemas', () => {
    it('should generate schemas for all nodes', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const schemas = generateFlowSchemas(config.nodes);

      expect(Object.keys(schemas)).toHaveLength(4); // 排除submit-confirmation（无字段）
      expect(schemas['identity-verification']).toBeDefined();
      expect(schemas['basic-info']).toBeDefined();
      expect(schemas['file-upload']).toBeDefined();
      expect(schemas['special-review']).toBeDefined();
    });

    it('should validate identity verification schema correctly', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const schemas = generateFlowSchemas(config.nodes);
      const schema = schemas['identity-verification'];

      // 测试有效数据
      const validData = {
        name: '张三',
        idNumber: '320102199001011234',
        phone: '13800138000'
      };
      expect(schema.parse(validData)).toEqual(validData);

      // 测试无效身份证号（长度不足）
      expect(() => schema.parse({
        name: '张三',
        idNumber: '123',
        phone: '13800138000'
      })).toThrow();

      // 测试无效手机号
      expect(() => schema.parse({
        name: '张三',
        idNumber: '320102199001011234',
        phone: '123'
      })).toThrow();

      // 测试可选字段（phone可省略）
      const dataWithoutPhone = {
        name: '张三',
        idNumber: '320102199001011234'
      };
      expect(schema.parse(dataWithoutPhone)).toEqual(dataWithoutPhone);
    });

    it('should validate basic info schema correctly', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const schemas = generateFlowSchemas(config.nodes);
      const schema = schemas['basic-info'];

      // 测试有效数据
      const validData = {
        address: '北京市朝阳区',
        province: '北京市',
        city: '北京市',
        district: '朝阳区',
        street: '朝阳路'
      };
      expect(schema.parse(validData)).toEqual(validData);

      // 测试可选字段省略（street）
      const dataWithoutStreet = {
        address: '北京市朝阳区',
        province: '北京市',
        city: '北京市',
        district: '朝阳区'
      };
      expect(schema.parse(dataWithoutStreet)).toEqual(dataWithoutStreet);

      // 测试必填字段缺失（address）
      expect(() => schema.parse({
        province: '北京市',
        city: '北京市',
        district: '朝阳区'
      })).toThrow();
    });
  });
});
```

---

### Step 6: 创建OpenUI生成器测试

- [ ] **创建tests/parser/openui-generator.test.ts**

```typescript
// tests/parser/openui-generator.test.ts

import { parseFlowMarkdown } from '../../lib/markdown-parser';
import { generateFlowLibrary, generateSystemPrompt } from '../../lib/openui-generator';
import { readFileSync } from 'fs';

describe('OpenUI Generator', () => {
  describe('generateFlowLibrary', () => {
    it('should generate library for simple flow', () => {
      const markdown = readFileSync('tests/parser/fixtures/simple-flow.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const library = generateFlowLibrary(config);

      expect(library).toBeDefined();
      expect(library.components).toHaveLength(1);
      expect(library.components[0].name).toBe('TestForm');
    });

    it('should generate library for pension-application flow', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const library = generateFlowLibrary(config);

      expect(library).toBeDefined();
      expect(library.components).toHaveLength(4); // 排除submit-confirmation

      const componentNames = library.components.map(c => c.name);
      expect(componentNames).toContain('IdentityForm');
      expect(componentNames).toContain('BasicInfoForm');
      expect(componentNames).toContain('FileUploader');
      expect(componentNames).toContain('SpecialReviewForm');
    });

    it('should include Zod schema in component definitions', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const library = generateFlowLibrary(config);

      const identityComponent = library.components.find(c => c.name === 'IdentityForm');
      expect(identityComponent).toBeDefined();
      expect(identityComponent?.props).toBeDefined();

      // 测试schema验证功能
      const schema = identityComponent?.props;
      const validData = {
        name: '张三',
        idNumber: '320102199001011234',
        phone: '13800138000'
      };
      expect(schema?.parse(validData)).toEqual(validData);
    });
  });

  describe('generateSystemPrompt', () => {
    it('should generate system prompt for flow', () => {
      const markdown = readFileSync('tests/parser/fixtures/simple-flow.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const library = generateFlowLibrary(config);
      const systemPrompt = generateSystemPrompt(config, library);

      expect(systemPrompt).toContain('简单测试流程');
      expect(systemPrompt).toContain('TestForm');
      expect(systemPrompt).toContain('可用组件');
      expect(systemPrompt).toContain('流程节点');
      expect(systemPrompt).toContain('工作流程');
    });

    it('should include component descriptions in system prompt', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const library = generateFlowLibrary(config);
      const systemPrompt = generateSystemPrompt(config, library);

      expect(systemPrompt).toContain('身份验证表单组件');
      expect(systemPrompt).toContain('基本信息表单组件');
      expect(systemPrompt).toContain('文件上传组件');
      expect(systemPrompt).toContain('特殊审核表单组件');
    });

    it('should include node list in system prompt', () => {
      const markdown = readFileSync('flows/pension-application.md', 'utf-8');
      const config = parseFlowMarkdown(markdown);
      const library = generateFlowLibrary(config);
      const systemPrompt = generateSystemPrompt(config, library);

      expect(systemPrompt).toContain('身份验证 (identity-verification)');
      expect(systemPrompt).toContain('基本信息 (basic-info)');
      expect(systemPrompt).toContain('材料上传 (file-upload)');
      expect(systemPrompt).toContain('特殊审核 (special-review)');
      expect(systemPrompt).toContain('提交审核 (submit-confirmation)');
    });
  });
});
```

---

### Step 7: 添加package.json测试脚本

- [ ] **更新package.json scripts**

```json
// package.json

{
  "scripts": {
    "test": "jest",
    "test:coverage": "jest --coverage",
    "test:watch": "jest --watch",
    "build:flows": "bun run scripts/build-flow-configs.ts",
    "dev": "next dev",
    "build": "bun run build:flows && next build",
    "start": "next start"
  }
}
```

---

### Step 8: 运行测试套件

- [ ] **运行所有测试**

```bash
bun run test
```

Expected output:
```
PASS tests/parser/parser.test.ts
  Markdown Parser
    parseFlowMarkdown
      ✓ should parse flow metadata correctly (5ms)
      ✓ should parse node definitions correctly (3ms)
      ✓ should parse field definitions correctly (2ms)
      ✓ should parse validation rules correctly (1ms)
    pension-application.md parsing
      ✓ should parse pension-application flow correctly (12ms)
      ✓ should parse identity-verification node correctly (4ms)
      ✓ should parse conditional branch rules correctly (3ms)

PASS tests/parser/zod-generator.test.ts
  Zod Generator
    generateNodeSchema
      ✓ should generate schema for simple node (2ms)
    generateFlowSchemas
      ✓ should generate schemas for all nodes (5ms)
      ✓ should validate identity verification schema correctly (3ms)
      ✓ should validate basic info schema correctly (2ms)

PASS tests/parser/openui-generator.test.ts
  OpenUI Generator
    generateFlowLibrary
      ✓ should generate library for simple flow (2ms)
      ✓ should generate library for pension-application flow (8ms)
      ✓ should include Zod schema in component definitions (3ms)
    generateSystemPrompt
      ✓ should generate system prompt for flow (1ms)
      ✓ should include component descriptions in system prompt (2ms)
      ✓ should include node list in system prompt (1ms)

Test Suites: 3 passed, 3 total
Tests:       16 passed, 16 total
Snapshots:   0 total
Time:        1.234s
```

---

### Step 9: 运行覆盖率测试

- [ ] **运行覆盖率测试**

```bash
bun run test:coverage
```

Expected output:
```
Test Suites: 3 passed, 3 total
Tests:       16 passed, 16 total
Snapshots:   0 total
Time:        1.5s

Coverage summary:
Statements   : 65% ( 130/200 )
Branches     : 50% ( 25/50 )
Functions    : 70% ( 14/20 )
Lines        : 65% ( 130/200 )
```

**验收标准**：覆盖率 ≥ 50%（Phase 1目标）

---

### Step 10: 测试构建脚本集成

- [ ] **重新运行构建脚本**

```bash
bun run build:flows
```

Expected output:
```
🚀 Starting flow configs build...

📁 Found 1 Markdown files:
   - flows/pension-application.md

🔨 Processing: flows/pension-application.md
   [1/4] Parsing Markdown...
   ✅ Parsed 5 nodes
   [2/4] Generating Zod schemas...
   ✅ Schemas written
   [3/4] Generating OpenUI Library...
   ✅ Library written
   [4/4] Generating flow config summary...
   ✅ Flow config written

✅ Build completed successfully!
```

---

### Step 11: 验证生成的配置文件

- [ ] **导入并测试生成的配置**

```bash
bun run scripts/test-import.ts
```

Expected output:
```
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

### Step 12: 创建测试报告文档

- [ ] **创建docs/superpowers/plans/phase3/test-report.md**

```markdown
# Phase 3 测试报告

> **测试日期**: 2026-04-20
> **测试环境**: Bun + Jest
> **测试覆盖**: Markdown Parser, Zod Generator, OpenUI Generator

---

## 测试摘要

| 测试套件 | 测试数量 | 通过数量 | 失败数量 | 状态 |
|---------|---------|---------|---------|------|
| Markdown Parser | 7 | 7 | 0 | ✅ PASS |
| Zod Generator | 4 | 4 | 0 | ✅ PASS |
| OpenUI Generator | 5 | 5 | 0 | ✅ PASS |
| **总计** | **16** | **16** | **0** | ✅ **ALL PASS** |

---

## 测试覆盖率

| 指标 | 覆盖率 | 目标 | 状态 |
|------|--------|------|------|
| Statements | 65% | 50% | ✅ PASS |
| Branches | 50% | 50% | ✅ PASS |
| Functions | 70% | 50% | ✅ PASS |
| Lines | 65% | 50% | ✅ PASS |

---

## 功能测试详情

### Markdown解析器测试

✅ 流程元信息解析正确
✅ 节点定义解析正确（5个节点）
✅ 字段定义解析正确（表格解析）
✅ 规则定义解析正确（YAML解析）
✅ 条件分支规则解析正确
✅ pension-application.md完整解析通过

### Zod生成器测试

✅ 字段类型映射正确
✅ 验证规则转换正确
✅ Schema验证功能正确
✅ 有效数据通过验证
✅ 无效数据正确拒绝
✅ 可选字段处理正确

### OpenUI生成器测试

✅ Library生成正确
✅ 组件定义结构正确
✅ Zod schema集成正确
✅ System Prompt生成正确
✅ 组件描述包含正确
✅ 节点列表包含正确

---

## 集成测试

✅ 构建脚本运行成功
✅ 生成的配置文件正确
✅ 导入测试通过
✅ Schema验证功能保持

---

## 结论

Phase 3所有测试通过，解析器、生成器功能正常，生成的配置文件结构正确，验收完成。
```

---

### Step 13: 更新Phase 3进度文档

- [ ] **更新docs/superpowers/plans/phase3/index.md**

```markdown
## 执行进度跟踪

### 当前状态
- **当前Task**: Task 5完成
- **已完成Tasks**: 5/5
- **进度**: 100% ✅

### 完成时间线
- Task 1: ✅ 完成（Markdown解析器核心）
- Task 2: ✅ 完成（Zod Schema生成器）
- Task 3: ✅ 完成（OpenUI Library生成器）
- Task 4: ✅ 完成（构建脚本）
- Task 5: ✅ 完成（测试验证）
```

---

### Step 14: Commit

- [ ] **提交测试文件**

```bash
git add tests/parser/ jest.config.js package.json docs/superpowers/plans/phase3/test-report.md docs/superpowers/plans/phase3/index.md
git commit -m "test: add parser output verification tests with 16 passing test cases"
```

---

## 验收标准

Task 5完成验收：
- [ ] Jest配置完成
- [ ] 测试fixtures创建完成
- [ ] 解析器测试套件创建（7个测试）
- [ ] Zod生成器测试套件创建（4个测试）
- [ ] OpenUI生成器测试套件创建（5个测试）
- [ ] package.json测试脚本添加
- [ ] 所有测试通过（16/16）
- [ ] 覆盖率达标（≥50%）
- [ ] 构建脚本集成测试通过
- [ ] 测试报告文档创建
- [ ] Git提交成功

---

## Phase 3完成验收

**Phase 3完成验收标准**：
- [ ] Task 1-5全部完成
- [ ] Markdown解析器核心完成
- [ ] Zod schema生成器完成
- [ ] OpenUI Library生成器完成
- [ ] 构建脚本完成并可执行
- [ ] 所有测试通过（16个测试）
- [ ] 覆盖率达标（≥50%）
- [ ] 生成的TypeScript模块可导入使用
- [ ] Git提交所有更改
- [ ] Phase 3进度更新为100%

---

## 下一步

Phase 3完成后，进入 **Phase 4: OpenUI组件库建设**

---

## 更新日志

- **2026-04-20**: 创建Task 5详细文档