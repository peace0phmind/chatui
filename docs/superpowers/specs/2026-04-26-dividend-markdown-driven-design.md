# 红利领取流程 Markdown驱动设计方案

**设计日期**: 2026-04-26
**设计版本**: v1.0
**设计状态**: 待用户审查

---

## 1. 设计概述

### 1.1 设计背景

当前红利领取流程（dividend-application）的所有OpenUI Library和Zod Schemas都是手写的TSX/TS代码。业务人员修改流程需要技术人员修改代码，效率低且容易出错。

本设计目标是将红利领取流程完全重构为**Markdown驱动**，所有节点定义来源于markdown文件，通过解析器和生成器自动生成OpenUI Library和Zod Schemas代码。

### 1.2 设计目标

**核心目标**：
- 所有节点定义来源于markdown文件
- 业务人员可直接编辑markdown文件定义流程
- 运行构建脚本自动生成OpenUI Library和Zod Schemas
- 生成的代码风格与现有手写代码一致
- 支持AI对话配置（意图解析规则、节点引导对话）

**预期效果**：
- 提升业务人员编辑流程的效率
- 减少技术人员手写代码的工作量
- 降低代码维护成本
- 便于流程版本管理和迭代

### 1.3 方案选择

经过分析，选择了**方案A：单文件Markdown驱动**（推荐方案）。

**方案A优势**：
- 实现最简单，符合现有markdown-config-spec规范
- 一个文件集中管理所有节点，便于业务人员维护
- 可以快速验证整个方案的可行性
- 解析器逻辑简单，不易出错

**实施时间**：约8.5天完成完整方案

---

## 2. Markdown文件格式设计

### 2.1 文件位置和命名

**文件位置**：`flows/dividend-application.md`

**文件大小**：约400-500行（6个节点 + 验证规则）

**纳入版本控制**：markdown文件纳入git，generated目录不纳入

### 2.2 文件结构

基于 `docs/specs/markdown-config-spec.md` 规范扩展，新增AI对话配置部分。

**完整结构**：

```markdown
# 红利领取流程

## 流程元信息

流程ID: `dividend-application`
rootComponent: `Card`
版本: `2.0.0`
适用人群: 保单持有人（有红利可领取）
创建日期: 2026-04-26

---

## 节点定义

### 1. 欢迎与保单查询

**节点ID**: `welcome-policy-query`

**组件**: `WelcomePolicyQuery`

**显示字段**:

| 字段名 | 类型 | 数据来源 | 说明 |
|--------|------|----------|------|
| policyNo | string | API `/edor/listPolicy` | 保单号 |
| productName | string | API查询 | 产品名称 |
| availableAmount | number | API查询 | 可领取金额 |
| policyStatus | string | API查询 | 保单状态 |

**快捷选项定义**:

| 选项文本 | 触发动作 | 参数 |
|---------|---------|------|
| 红利领取 | routeTo | nodeId: 'amount-confirmation' |
| 查看明细 | showPolicyDetail | - |
| 取消 | terminateFlow | - |

**AI对话配置**:

```yaml
节点引导对话:
  welcomeMessage: "您好！我是您的保单服务助手。请问有什么可以帮您？"
  queryingMessage: "好的，我来帮您办理红利领取。正在为您查询可领取的保单..."

意图解析规则:
  - pattern: "红利领取|领取红利|取红利"
    action: routeTo
    params: { nodeId: 'amount-confirmation' }
  - pattern: "查看明细|明细|详情"
    action: showPolicyDetail
  - pattern: "取消|不领取|退出"
    action: terminateFlow

fallbackResponse: "抱歉，我没有理解您的意思。您可以点击快捷选项，或告诉我您想办理的业务。"
```

**节点规则**:

```yaml
API调用时机: 节点加载时自动调用 `/edor/listPolicy`
保单状态验证: 只有状态为"有效"的保单才显示
```

**下一步路由**: `amount-confirmation`（固定路由）

---

### 2-6. 其他节点

（类似格式，包含字段定义、快捷选项、AI对话配置、验证规则）

---

## 验证规则定义

### 金额验证规则

```yaml
验证字段: withdrawAmount
验证时机: 用户输入金额后
验证算法:
  - 类型检查: 必须为number类型
  - 精度检查: 最多2位小数
  - 范围检查: > 0 且 <= availableAmount
```

（其他验证规则...）
```

### 2.3 关键扩展点

相对于现有markdown-config-spec.md，新增以下部分：

**1. AI对话配置部分**（每个节点包含）：
- 节点引导对话（welcomeMessage、queryingMessage、message）
- 意图解析规则（pattern、action、params、response）
- fallbackResponse（默认回复）
- 确认对话模板（可选）

**2. 快捷选项定义表格**：
- 选项文本（按钮显示文本）
- 触发动作（action名称）
- 参数（JSON格式的参数）
- AI确认对话（可选）

**3. 验证规则独立章节**：
- 所有验证规则集中在文件末尾
- 包含验证字段、验证时机、验证算法

### 2.4 格式特点

- 严格遵循markdown-config-spec.md的基础格式
- 每个节点使用YAML代码块定义AI对话配置
- 表格形式定义字段和快捷选项
- 单文件约400-500行

---

## 3. 解析器设计

### 3.1 解析器职责

读取 `flows/dividend-application.md`，提取节点配置、验证规则、AI对话配置，生成中间JSON格式（FlowConfig）。

### 3.2 解析器输出结构

```typescript
interface FlowConfig {
  flowId: string;
  version: string;
  rootComponent: string;
  nodes: NodeConfig[];
  validationRules: ValidationRuleConfig[];
}

interface NodeConfig {
  nodeId: string;
  nodeName: string;
  component: string;
  sequence: number;

  // 字段配置
  displayFields: FieldConfig[];      // 显示字段（无用户输入）
  inputFields: FieldConfig[];        // 用户输入字段

  // 快捷选项配置
  quickOptions: QuickOptionConfig[];

  // AI对话配置（新增）
  aiDialogConfig: {
    nodeGuidingDialog: {
      welcomeMessage?: string;
      queryingMessage?: string;
      message?: string;
    };
    intentParsingRules: IntentRule[];
    fallbackResponse: string;
    confirmationDialogTemplate?: string;
  };

  // 节点规则
  rules: {
    apiCallTiming?: string;
    validation?: string[];
    calculation?: string[];
    routing?: string;
  };

  // 路由配置
  nextNode: string;
  routingType: 'fixed' | 'conditional';
  conditions?: ConditionBranch[];
}

interface FieldConfig {
  name: string;
  type: string;
  required: boolean;
  validation?: string;
  dataSource?: string;
  description: string;
}

interface QuickOptionConfig {
  label: string;
  action: string;
  params: Record<string, any>;
  response?: string;  // AI确认对话（可选）
}

interface IntentRule {
  pattern: string;
  action: string;
  params?: Record<string, any>;
  response?: string;  // AI确认对话（可选）
}

interface ValidationRuleConfig {
  ruleId: string;
  targetField: string;
  validationTiming: string;
  validationAlgorithm: string[];
}
```

### 3.3 解析器实现逻辑

**主解析函数**：

```typescript
// scripts/parsers/flow-markdown-parser.ts

import yaml from 'yaml';

export function parseFlowMarkdown(content: string): FlowConfig {
  // 1. 提取流程元信息
  const flowMeta = extractFlowMeta(content);

  // 2. 提取所有节点定义
  const nodes = extractNodes(content);

  // 3. 提取验证规则定义
  const validationRules = extractValidationRules(content);

  return {
    flowId: flowMeta.flowId,
    version: flowMeta.version,
    rootComponent: flowMeta.rootComponent,
    nodes,
    validationRules
  };
}
```

**关键解析函数**：

1. `extractFlowMeta()`：从"## 流程元信息"章节提取flowId、version、rootComponent
2. `extractNodes()`：提取所有节点定义（### 标题）
3. `extractFieldTable()`：解析字段定义表格
4. `extractQuickOptionsTable()`：解析快捷选项表格
5. `extractAIDialogConfig()`：解析AI对话配置YAML代码块
6. `extractNodeRules()`：解析节点规则YAML代码块
7. `extractValidationRules()`：解析验证规则章节

**解析器依赖**：
- `yaml` npm包：解析YAML代码块
- 无需gray-matter（不使用frontmatter格式）

### 3.4 解析器错误处理

```typescript
export function parseFlowMarkdown(content: string): FlowConfig {
  try {
    const flowMeta = extractFlowMeta(content);

    if (!flowMeta.flowId) {
      throw new Error('流程ID未定义');
    }

    if (!flowMeta.rootComponent) {
      throw new Error('rootComponent未定义（OpenUI规范要求）');
    }

    const nodes = extractNodes(content);

    if (nodes.length === 0) {
      throw new Error('未找到节点定义');
    }

    return { flowId, version, rootComponent, nodes, validationRules };

  } catch (error) {
    console.error('❌ 解析失败:', error.message);
    console.error('   请检查markdown格式是否符合规范');
    throw error;
  }
}
```

---

## 4. 生成器设计

### 4.1 生成器职责

从解析器输出的 `FlowConfig` JSON，生成两个TypeScript文件：
1. `dividend-application-library.tsx`（OpenUI Library代码）
2. `dividend-application-schemas.ts`（Zod Schema定义）

### 4.2 生成策略

**保持现有代码风格**：
- 使用 `defineComponent` 定义组件
- 使用 `createLibrary` 创建Library
- 保持现有的事件处理逻辑（`window.dispatchEvent`）
- 保持现有的React组件结构（Card、FormControl、Label、Input等）

**代码风格一致性**：
- 生成的代码应该和现有手写的 `dividend-application-library.tsx` 代码风格一致
- 方便后续替换现有代码，无需大规模修改

### 4.3 OpenUI Library生成器

**主生成函数**：

```typescript
// scripts/generators/openui-library-generator.ts

export function generateOpenUILibrary(flowConfig: FlowConfig): string {
  const codeLines: string[] = [];

  // 1. 文件头部（imports）
  codeLines.push(generateFileHeader(flowConfig));

  // 2. 生成每个节点的组件定义
  for (const node of flowConfig.nodes) {
    codeLines.push('');
    codeLines.push(`// ========== 节点${node.sequence}: ${node.nodeName} (${node.nodeId}) ==========`);
    codeLines.push('');
    codeLines.push(generateNodeComponent(node, flowConfig));
  }

  // 3. 生成Root组件（Card容器）
  codeLines.push(generateRootComponent(flowConfig));

  // 4. 生成Library汇总导出
  codeLines.push(generateLibraryExport(flowConfig));

  return codeLines.join('\n');
}
```

**关键生成函数**：

1. `generateFileHeader()`：生成imports和注释
2. `generateNodeComponent()`：生成节点组件定义（defineComponent）
3. `generateComponentContent()`：生成组件内容（Callout、FormControl、Input、Button）
4. `generateDisplayField()`：生成显示字段（Input组件，onChange事件）
5. `generateInputField()`：生成输入字段（Input组件，validation）
6. `generateQuickOptionButton()`：生成快捷选项按钮（Button组件，onClick事件）
7. `generateOnClickLogic()`：生成onClick事件处理逻辑
8. `generateRootComponent()`：生成Root组件（Card容器）
9. `generateLibraryExport()`：生成Library导出（createLibrary）

### 4.4 Zod Schema生成器

**主生成函数**：

```typescript
// scripts/generators/zod-schema-generator.ts

export function generateZodSchemas(flowConfig: FlowConfig): string {
  const codeLines: string[] = [];

  // 1. 文件头部
  codeLines.push(generateSchemaFileHeader(flowConfig));

  // 2. 生成每个节点的Schema定义
  for (const node of flowConfig.nodes) {
    codeLines.push(generateNodeSchema(node));
  }

  // 3. 生成节点数据汇总Schema
  codeLines.push(generateNodeDataSchema(flowConfig));

  // 4. 生成节点ID类型定义
  codeLines.push(generateNodeIdTypes(flowConfig));

  // 5. 生成Schemas汇总导出
  codeLines.push(generateSchemasExport(flowConfig));

  return codeLines.join('\n');
}
```

**关键生成函数**：

1. `generateNodeSchema()`：生成节点Schema（z.object）
2. `generateZodField()`：生成Zod字段定义（根据字段类型）
3. `addValidationRules()`：添加验证规则（validation字符串解析）
4. `generateNodeDataSchema()`：生成节点数据汇总Schema
5. `generateNodeIdTypes()`：生成节点ID类型定义（NodeId type）
6. `generateSchemasExport()`：生成Schemas导出（DividendApplicationSchemas）

### 4.5 生成器关键能力

1. **保持现有代码风格**：生成的代码和现有手写代码风格一致
2. **支持AI对话配置**：生成Callout组件显示节点引导对话
3. **支持快捷选项**：生成Button组件，onClick事件处理逻辑
4. **支持字段验证**：根据validation规则生成Zod验证链
5. **支持字段类型**：string、number、boolean、array、enum等类型映射到Zod类型

---

## 5. 构建脚本和工作流程设计

### 5.1 主构建脚本

```typescript
// scripts/build-flow-configs.ts

import { parseFlowMarkdown } from './parsers/flow-markdown-parser';
import { generateOpenUILibrary } from './generators/openui-library-generator';
import { generateZodSchemas } from './generators/zod-schema-generator';
import fs from 'fs';
import path from 'path';

const FLOW_DIR = 'flows';
const OUTPUT_DIR = 'generated/flow-configs';

function buildFlowConfigs() {
  console.log('🚀 开始构建流程配置...');

  // 1. 扫描flows目录，找到所有markdown文件
  const flowFiles = fs.readdirSync(FLOW_DIR)
    .filter(file => file.endsWith('.md'));

  console.log(`📁 找到 ${flowFiles.length} 个流程文件`);

  for (const flowFile of flowFiles) {
    const flowId = path.basename(flowFile, '.md');
    const markdownPath = path.join(FLOW_DIR, flowFile);

    console.log(`\n📝 处理流程: ${flowId}`);

    // 2. 读取markdown文件
    const markdownContent = fs.readFileSync(markdownPath, 'utf-8');
    console.log(`   ✓ 读取markdown文件`);

    // 3. 解析为中间JSON格式
    const flowConfig = parseFlowMarkdown(markdownContent);
    console.log(`   ✓ 解析markdown → FlowConfig`);

    // 4. 生成OpenUI Library
    const libraryCode = generateOpenUILibrary(flowConfig);
    const libraryPath = path.join(OUTPUT_DIR, `${flowId}-library.tsx`);
    fs.writeFileSync(libraryPath, libraryCode);
    console.log(`   ✓ 生成OpenUI Library: ${libraryPath}`);

    // 5. 生成Zod Schemas
    const schemasCode = generateZodSchemas(flowConfig);
    const schemasPath = path.join(OUTPUT_DIR, `${flowId}-schemas.ts`);
    fs.writeFileSync(schemasPath, schemasCode);
    console.log(`   ✓ 生成Zod Schemas: ${schemasPath}`);

    // 6. 生成中间JSON文件（可选，用于调试）
    const jsonPath = path.join(OUTPUT_DIR, `${flowId}-config.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(flowConfig, null, 2));
    console.log(`   ✓ 生成中间JSON: ${jsonPath}（调试用）`);
  }

  console.log('\n✅ 所有流程配置生成完成！');
}

// 执行构建
buildFlowConfigs();
```

### 5.2 package.json构建命令

```json
{
  "scripts": {
    "build:flows": "bun run scripts/build-flow-configs.ts",
    "dev:flows": "bun run scripts/build-flow-configs.ts --watch"
  }
}
```

**使用方式**：

```bash
# 一次性构建所有流程
bun run build:flows

# 监听模式（文件变化时自动构建）
bun run dev:flows
```

### 5.3 文件组织结构

```
项目根目录/
├── flows/                                    # Markdown流程定义目录
│   └ dividend-application.md               # 红利领取流程定义（400-500行）
│
├── scripts/                                  # 构建脚本目录
│   ├── build-flow-configs.ts                 # 主构建脚本
│   ├── parsers/
│   │   └ flow-markdown-parser.ts          # Markdown解析器
│   └ generators/
│       ├── openui-library-generator.ts       # OpenUI Library生成器
│       └ zod-schema-generator.ts           # Zod Schema生成器
│
├── generated/                                # 生成代码目录（git忽略）
│   └ flow-configs/
│       ├── dividend-application-library.tsx  # 生成的OpenUI Library
│       ├── dividend-application-schemas.ts   # 生成的Zod Schemas
│       └ dividend-application-config.json   # 中间JSON（调试用）
│
├── app/
│   └ dividend-application/
│       └ page.tsx                            # 流程页面（导入生成的Library）
│
└── .gitignore                                # 忽略generated目录
```

### 5.4 开发工作流程

**业务人员修改流程的步骤**：

1. **编辑markdown文件**：
   - 打开 `flows/dividend-application.md`
   - 修改节点定义、字段、快捷选项、AI对话配置
   - 保存文件

2. **运行构建脚本**：
   ```bash
   bun run build:flows
   ```

3. **验证生成的代码**：
   - 查看 `generated/flow-configs/dividend-application-library.tsx`
   - 查看 `generated/flow-configs/dividend-application-schemas.ts`
   - 运行类型检查：`bun run type-check`

4. **测试流程**：
   ```bash
   bun run dev
   # 打开浏览器 http://localhost:3000/dividend-application
   # 测试流程是否正常工作
   ```

5. **提交到git**：
   ```bash
   git add flows/dividend-application.md
   git commit -m "docs: update dividend-application flow definition"
   git push
   ```

### 5.5 CI/CD集成

**GitHub Actions workflow**：

```yaml
# .github/workflows/build.yml

name: Build Flow Configs

on:
  push:
    paths:
      - 'flows/**.md'  # 监听markdown文件变化
  pull_request:
    paths:
      - 'flows/**.md'

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Bun
        uses: oven-sh/setup-bun@v1

      - name: Install dependencies
        run: bun install

      - name: Build flow configs
        run: bun run build:flows

      - name: Type check
        run: bun run type-check

      - name: Run tests
        run: bun run test
```

---

## 6. 技术架构层次

```
┌─────────────────────────────────────────┐
│ Markdown源文件层           │
│ flows/dividend-application.md           │
│ - 6个节点定义                           │
│ - 字段定义、验证规则                    │
│ - AI对话配置（意图解析规则）            │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ 解析层                      │
│ scripts/parsers/flow-markdown-parser.ts │
│ - Markdown表格解析                      │
│ - YAML代码块解析                        │
│ - 节点配置提取                          │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ 中间层             │
│ FlowConfig JSON                         │
│ - flowId, version, rootComponent        │
│ - nodes: NodeConfig[]                   │
│ - validationRules: ValidationRule[]     │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ 生成层                    │
│ scripts/generators/*.ts                 │
│ - OpenUI Library生成器                  │
│ - Zod Schema生成器                      │
│ - 保持现有代码风格                       │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ 代码层           │
│ generated/flow-configs/*.tsx/*.ts       │
│ - dividend-application-library.tsx      │
│ - dividend-application-schemas.ts       │
│ - 类型安全、运行时使用                   │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ 应用层                     │
│ app/dividend-application/page.tsx       │
│ - 导入生成的Library                     │
│ - 渲染OpenUI组件                        │
│ - 集成Vercel AI SDK                     │
└─────────────────────────────────────────┘
```

---

## 7. 数据流转路径

```dot
digraph markdown_driven_flow {
    "业务人员编辑Markdown" [shape=box];
    "flows/dividend-application.md" [shape=note];
    "构建脚本运行" [shape=box];
    "解析器提取配置" [shape=box];
    "FlowConfig JSON" [shape=note];
    "生成器生成代码" [shape=box];
    "OpenUI Library TSX" [shape=note];
    "Zod Schemas TS" [shape=note];
    "类型检查" [shape=box];
    "Schema验证测试" [shape=box];
    "开发服务器测试" [shape=box];
    "提交到git" [shape=box];
    "CI/CD自动构建" [shape=box];

    "业务人员编辑Markdown" -> "flows/dividend-application.md";
    "flows/dividend-application.md" -> "构建脚本运行";
    "构建脚本运行" -> "解析器提取配置";
    "解析器提取配置" -> "FlowConfig JSON";
    "FlowConfig JSON" -> "生成器生成代码";
    "生成器生成代码" -> "OpenUI Library TSX";
    "生成器生成代码" -> "Zod Schemas TS";
    "OpenUI Library TSX" -> "类型检查";
    "Zod Schemas TS" -> "Schema验证测试";
    "类型检查" -> "开发服务器测试";
    "Schema验证测试" -> "开发服务器测试";
    "开发服务器测试" -> "提交到git";
    "提交到git" -> "CI/CD自动构建";
    "CI/CD自动构建" -> "flows/dividend-application.md" [label="监听变化", style=dashed];
}
```

---

## 8. 风险评估和缓解策略

| 风险 | 影响 | 概率 | 缓解策略 |
|------|------|------|---------|
| **解析器复杂度** | 解析markdown表格和YAML可能出错 | 中 | 1. 严格遵循markdown-config-spec规范<br>2. 编写详细的解析器单元测试<br>3. 提供详细的错误提示信息 |
| **生成器风格不一致** | 生成的代码和现有手写代码风格不同 | 低 | 1. 对比现有手写代码，保持风格一致<br>2. 使用相同的imports和组件结构<br>3. 保持相同的事件处理逻辑 |
| **AI对话配置格式复杂** | YAML格式容易写错 | 中 | 1. 提供详细的YAML格式示例<br>2. 解析器验证YAML格式正确性<br>3. 提供格式校验工具 |
| **验证规则映射错误** | validation字符串解析错误 | 中 | 1. 定义标准化的validation字符串格式<br>2. 解析器支持常见验证规则<br>3. 提供验证规则文档 |
| **构建流程不稳定** | 构建脚本可能失败 | 低 | 1. CI/CD中运行构建脚本验证<br>2. 提供错误日志和调试模式<br>3. 生成中间JSON用于调试 |

---

## 9. 实施计划（分阶段）

### Phase 1: Markdown文件创建（预计1天）

**目标**：创建完整的markdown文件，定义6个节点

**任务清单**：
- [ ] 创建 `flows/dividend-application.md` 文件
- [ ] 定义流程元信息（flowId, version, rootComponent）
- [ ] 定义节点1：欢迎与保单查询
- [ ] 定义节点2：领取金额确认
- [ ] 定义节点3：收款账户选择
- [ ] 定义节点4：信息确认
- [ ] 定义节点5：身份验证
- [ ] 定义节点6：申请结果
- [ ] 定义验证规则章节
- [ ] 验证markdown格式符合规范

**验收标准**：
- Markdown文件约400-500行
- 包含6个节点定义、字段、快捷选项、AI对话配置
- 包含验证规则定义
- 符合markdown-config-spec.md规范

---

### Phase 2: 解析器实现（预计2天）

**目标**：实现解析器，从markdown提取FlowConfig JSON

**任务清单**：
- [ ] 创建 `scripts/parsers/flow-markdown-parser.ts`
- [ ] 实现extractFlowMeta函数（提取流程元信息）
- [ ] 实现extractNodes函数（提取节点定义）
- [ ] 实现extractFieldTable函数（解析字段表格）
- [ ] 实现extractQuickOptionsTable函数（解析快捷选项表格）
- [ ] 实现extractAIDialogConfig函数（解析AI对话YAML）
- [ ] 实现extractNodeRules函数（解析节点规则YAML）
- [ ] 实现extractValidationRules函数（解析验证规则章节）
- [ ] 编写解析器单元测试
- [ ] 测试解析器输出FlowConfig JSON正确性

**验收标准**：
- 解析器能正确提取所有节点配置
- 解析器能正确提取AI对话配置
- 解析器能正确提取验证规则
- 解析器单元测试覆盖率80%+
- 解析器错误提示清晰

---

### Phase 3: 生成器实现（预计3天）

**目标**：实现生成器，从FlowConfig生成OpenUI Library和Zod Schemas

**任务清单**：
- [ ] 创建 `scripts/generators/openui-library-generator.ts`
- [ ] 实现generateFileHeader函数（生成imports和注释）
- [ ] 实现generateNodeComponent函数（生成节点组件定义）
- [ ] 实现generateComponentContent函数（生成组件内容）
- [ ] 实现generateDisplayField函数（生成显示字段）
- [ ] 实现generateInputField函数（生成输入字段）
- [ ] 实现generateQuickOptionButton函数（生成快捷选项按钮）
- [ ] 实现generateOnClickLogic函数（生成onClick事件逻辑）
- [ ] 实现generateRootComponent函数（生成Root组件）
- [ ] 实现generateLibraryExport函数（生成Library导出）
- [ ] 创建 `scripts/generators/zod-schema-generator.ts`
- [ ] 实现generateNodeSchema函数（生成节点Schema）
- [ ] 实现generateZodField函数（生成Zod字段定义）
- [ ] 实现addValidationRules函数（添加验证规则）
- [ ] 实现generateSchemasExport函数（生成Schemas导出）
- [ ] 对比生成代码和现有手写代码风格
- [ ] 编写生成器单元测试

**验收标准**：
- 生成的OpenUI Library代码风格与现有手写代码一致
- 生成的Zod Schemas包含完整的验证规则
- 生成的代码能通过TypeScript类型检查
- 生成的代码能通过Zod Schema验证测试
- 生成器单元测试覆盖率80%+

---

### Phase 4: 构建脚本和工作流程（预计1天）

**目标**：实现构建脚本，整合解析器和生成器

**任务清单**：
- [ ] 创建 `scripts/build-flow-configs.ts`
- [ ] 实现buildFlowConfigs函数（协调解析和生成）
- [ ] 实现文件扫描逻辑（扫描flows目录）
- [ ] 实现错误处理和日志输出
- [ ] 实现调试模式（输出FlowConfig JSON）
- [ ] 在package.json添加构建命令
- [ ] 创建.gitignore规则（忽略generated目录）
- [ ] 编写构建脚本集成测试
- [ ] 测试完整构建流程

**验收标准**：
- 构建脚本能成功解析markdown并生成代码
- 构建脚本能正确处理错误并输出清晰日志
- 构建脚本能生成中间JSON用于调试
- package.json包含 `build:flows` 和 `dev:flows` 命令
- generated目录不纳入git版本控制

---

### Phase 5: 替换现有代码并测试（预计1天）

**目标**：替换现有手写代码，验证生成的代码能正常工作

**任务清单**：
- [ ] 备份现有手写代码
- [ ] 运行构建脚本生成新代码
- [ ] 更新 `app/dividend-application/page.tsx` 导入路径
- [ ] 运行TypeScript类型检查
- [ ] 运行Zod Schema验证测试
- [ ] 运行集成测试
- [ ] 启动开发服务器测试流程
- [ ] 测试所有6个节点正常工作
- [ ] 测试快捷选项功能
- [ ] 测试字段验证功能
- [ ] 测试AI对话配置（如果已集成Vercel AI SDK）
- [ ] 修复发现的问题

**验收标准**：
- 生成的代码能完全替换现有手写代码
- 所有类型检查通过
- 所有测试通过
- 流程在浏览器中正常工作
- 6个节点依次正常执行
- 快捷选项功能正常
- 字段验证功能正常

---

### Phase 6: 文档和交付（预计0.5天）

**目标**：编写使用文档，交付完整方案

**任务清单**：
- [ ] 编写README.md（使用说明）
- [ ] 编写本设计文档
- [ ] 更新docs/specs/markdown-config-spec.md（补充AI对话配置说明）
- [ ] 编写业务人员编辑指南
- [ ] 编写开发者调试指南
- [ ] 提交所有文件到git
- [ ] 清理备份的手写代码

**验收标准**：
- README.md包含完整的使用说明
- 设计文档包含完整的设计细节
- markdown-config-spec.md包含AI对话配置扩展说明
- 业务人员编辑指南清晰易懂
- 开发者调试指南详细实用
- 所有文件提交到git

---

### 实施时间估算

| Phase | 预计时间 | 累计时间 |
|-------|---------|---------|
| Phase 1: Markdown文件创建 | 1天 | 1天 |
| Phase 2: 解析器实现 | 2天 | 3天 |
| Phase 3: 生成器实现 | 3天 | 6天 |
| Phase 4: 构建脚本和工作流程 | 1天 | 7天 |
| Phase 5: 替换现有代码并测试 | 1天 | 8天 |
| Phase 6: 文档和交付 | 0.5天 | 8.5天 |

**总计**：约8.5天完成完整方案

---

## 10. 后续扩展计划（可选）

### Phase 7: 多流程支持（预计2天）

**目标**：支持其他流程（如pension-application）

**任务清单**：
- [ ] 创建pension-application.md文件
- [ ] 测试解析器支持多个markdown文件
- [ ] 测试生成器支持不同流程的代码生成
- [ ] 验证多流程构建流程

---

### Phase 8: AI对话集成（预计3天）

**目标**：集成Vercel AI SDK，实现意图解析

**任务清单**：
- [ ] 集成Vercel AI SDK的useChat hook
- [ ] 实现意图解析函数（从AI对话配置生成）
- [ ] 实现AI上下文管理
- [ ] 测试混合交互模式（快捷选项 + 自然对话）

---

### Phase 9: 监听模式和CI/CD（预计1天）

**目标**：实现监听模式，自动构建

**任务清单**：
- [ ] 实现监听模式（文件变化自动构建）
- [ ] 配置GitHub Actions workflow
- [ ] 测试CI/CD自动构建流程

---

## 11. 核心组件清单

| 组件 | 位置 | 职责 | 文件数量 |
|------|------|------|---------|
| **Markdown源文件** | `flows/dividend-application.md` | 定义6个节点、字段、验证规则、AI对话配置 | 1个文件（400-500行） |
| **解析器** | `scripts/parsers/flow-markdown-parser.ts` | 读取markdown，提取配置，生成中间JSON | 1个文件（约300行） |
| **生成器（Library）** | `scripts/generators/openui-library-generator.ts` | 从FlowConfig生成OpenUI Library代码 | 1个文件（约400行） |
| **生成器（Schema）** | `scripts/generators/zod-schema-generator.ts` | 从FlowConfig生成Zod Schema代码 | 1个文件（约200行） |
| **构建脚本** | `scripts/build-flow-configs.ts` | 协调解析和生成流程 | 1个文件（约80行） |
| **生成的代码** | `generated/flow-configs/*.tsx/*.ts` | OpenUI Library和Zod Schemas（运行时使用） | 3个文件（自动生成） |

---

## 12. 关键创新点

**相对于现有手写代码的改进**：

1. **Markdown驱动**：所有节点定义来源于markdown文件，业务人员可编辑
2. **AI对话配置结构化**：意图解析规则在markdown中以YAML格式定义，便于维护
3. **验证规则集中管理**：验证规则集中在markdown文件末尾，避免散落在多个文件
4. **自动生成**：运行构建脚本自动生成Library和Schemas，减少手写工作量
5. **类型安全**：生成的代码包含完整的TypeScript类型定义和Zod验证
6. **版本控制友好**：只提交markdown源文件，generated目录自动生成

---

**设计文档结束**

**文档版本**：v1.0
**创建日期**：2026-04-26
**最后更新**：2026-04-26
**待审查**：请用户审查此设计文档后，开始撰写实施计划