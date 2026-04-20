# Task 1: 创建Markdown解析器核心逻辑

**Files:**
- Create: `lib/markdown-parser.ts`（Markdown解析器核心）
- Create: `flows/pension-application.md`（测试用Markdown流程配置）
- Reference: `docs/specs/markdown-config-spec.md`（Markdown格式规范）

---

## 目标

创建Markdown解析器核心逻辑，解析Markdown流程配置文件，提取流程元信息、节点定义、字段定义、规则定义。

---

## 实施步骤

### Step 1: 安装Markdown解析依赖

- [ ] **安装marked库**

```bash
bun add marked
bun add -d @types/marked
```

Expected output:
```
added 1 package, and audited 1 package in 50ms
```

**技术选型**: 使用`marked`库解析Markdown，配合自定义逻辑提取特殊结构。

---

### Step 2: 创建测试Markdown流程文件

- [ ] **创建flows/pension-application.md测试文件**

参考`docs/specs/markdown-config-spec.md`完整示例（行47-243），创建测试文件：

```markdown
# 养老金申请流程

## 流程元信息

流程ID: `pension-application`
版本: `1.0.0`
适用人群: 60岁及以上居民
创建日期: 2026-04-20

---

## 节点定义

### 1. 身份验证

**节点ID**: `identity-verification`

**组件**: `IdentityForm`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| name | string | 必填 | 最小长度2字符 | 姓名 |
| idNumber | string | 必填 | 18位数字，符合身份证格式 | 身份证号 |
| phone | string | 可选 | 手机号格式（11位数字） | 联系电话 |

**规则定义**:

```yaml
验证规则:
  - idNumber必须符合中国身份证格式（18位数字）
  - 身份证号唯一性检查（可选）

计算规则:
  - 从身份证号提取出生日期
  - 从出生日期计算年龄（age）

条件分支规则:
  - 条件: age >= 60
    下一步: 基本信息
    说明: 标准流程

  - 条件: age < 60
    下一步: 特殊审核
    说明: 需提供特殊情况证明

数据保存规则:
  - 自动保存身份信息到后端
  - 记录节点完成时间
```

**下一步**: 根据 age 动态决定

---

### 2. 基本信息

**节点ID**: `basic-info`

**组件**: `BasicInfoForm`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| address | string | 必填 | - | 居住地址 |
| province | string | 必填 | 下拉选择，省份数据源 | 省份 |
| city | string | 必填 | 下拉选择，城市数据源 | 城市 |
| district | string | 必填 | 下拉选择，区县数据源 | 区县 |
| street | string | 可选 | - | 街道 |

**规则定义**:

```yaml
验证规则:
  - 地址信息必须完整（省市区必填）
  - 省市区联动验证（选择的省份必须包含该城市）

联动规则:
  - 省份 → 城市 → 区县 三级联动
  - 选择省份后，过滤城市列表
  - 选择城市后，过滤区县列表

自动填充规则:
  - 根据身份证号提取籍贯信息
  - 自动填充省份和城市（可选）
```

**下一步**: `材料上传`

---

### 3. 材料上传

**节点ID**: `file-upload`

**组件**: `FileUploader`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| files | array | 必填 | 文件类型、大小限制 | 申请材料 |

**规则定义**:

```yaml
文件类型限制:
  - 允许: pdf, jpg, png
  - 拒绝: 其他格式

文件大小限制:
  - 单个文件: 最大 5MB
  - 总大小: 最大 50MB

文件数量限制:
  - 最少: 1个文件
  - 最多: 10个文件

必需材料清单:
  1. 身份证复印件
  2. 户口本复印件
  3. 养老保险缴费证明
  4. 退休证明（如有）

验证规则:
  - 检查文件类型和大小
  - 检查必需材料是否齐全（AI辅助判断）
```

**下一步**: `提交审核`

---

### 4. 特殊审核（条件节点）

**节点ID**: `special-review`

**触发条件**: `age < 60`

**组件**: `SpecialReviewForm`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| reason | string | 必填 | 最少100字 | 申请理由 |
| proof | array | 必填 | 文件上传限制 | 特殊情况证明 |

**规则定义**:

```yaml
说明文本:
  - "您未达到法定退休年龄（60岁），请提供特殊情况证明"

验证规则:
  - 申请理由至少100字
  - 特殊情况证明文件必须上传

AI判断规则:
  - AI分析申请理由和证明材料
  - 判断是否符合特殊条件
  - 符合 → 材料上传
  - 不符合 → 流程终止，提示："不符合申请条件"
```

**下一步**: AI判断动态决定

---

### 5. 提交审核

**节点ID**: `submit-confirmation`

**组件**: `SubmitConfirmation`

**字段定义**: 无（仅显示确认信息）

**规则定义**:

```yaml
展示规则:
  - 显示所有已填写信息
  - 显示已上传材料列表
  - 用户确认后提交

提交规则:
  - 用户点击确认提交
  - 数据提交到后端审核系统
  - 生成申请编号
  - 流程完成
```

**下一步**: 流程完成
```

---

### Step 3: 定义解析器输出类型

- [ ] **定义FlowConfig和NodeConfig类型**

```typescript
// lib/markdown-parser.ts

import { marked } from 'marked';

/**
 * 流程配置（解析器输出）
 */
export interface FlowConfig {
  id: string;
  name: string;
  version: string;
  audience: string;
  nodes: NodeConfig[];
}

/**
 * 节点配置
 */
export interface NodeConfig {
  nodeId: string;
  nodeName: string;
  component: string;
  fields: FieldConfig[];
  rules: RuleConfig;
  nextNode?: string;
  triggerCondition?: string;
}

/**
 * 字段配置
 */
export interface FieldConfig {
  name: string;
  type: string;
  required: boolean;
  validation: string;
  description: string;
}

/**
 * 规则配置
 */
export interface RuleConfig {
  validations: string[];
  calculations?: string[];
  conditions?: ConditionBranch[];
  saveRules?: string[];
  linkageRules?: string[];
  autoFillRules?: string[];
}

/**
 * 条件分支
 */
export interface ConditionBranch {
  condition: string;
  nextNode: string;
  description: string;
}
```

---

### Step 4: 创建Markdown解析器主函数

- [ ] **实现parseFlowMarkdown函数**

```typescript
// lib/markdown-parser.ts（续）

/**
 * 解析Markdown流程配置文件
 * @param markdownContent Markdown文件内容
 * @returns FlowConfig对象
 */
export function parseFlowMarkdown(markdownContent: string): FlowConfig {
  const tokens = marked.lexer(markdownContent);

  // 提取流程元信息
  const flowMeta = extractFlowMeta(tokens);

  // 提取节点定义
  const nodes = extractNodes(tokens);

  return {
    id: flowMeta.id,
    name: flowMeta.name,
    version: flowMeta.version,
    audience: flowMeta.audience,
    nodes
  };
}
```

---

### Step 5: 实现流程元信息提取

- [ ] **实现extractFlowMeta函数**

```typescript
// lib/markdown-parser.ts（续）

/**
 * 提取流程元信息
 */
function extractFlowMeta(tokens: marked.Token[]): {
  id: string;
  name: string;
  version: string;
  audience: string;
} {
  // 流程名称：第一个heading token
  const heading = tokens.find(t => t.type === 'heading' && t.depth === 1);
  const name = heading ? getText(heading) : 'Unknown Flow';

  // 流程元信息：查找"流程元信息"章节
  const metaSection = findSection(tokens, '流程元信息');
  if (!metaSection) {
    throw new Error('Missing flow metadata section');
  }

  // 解析元信息字段
  const metaText = metaSection.text || '';

  const idMatch = metaText.match(/流程ID:\s*`([^`]+)`/);
  const versionMatch = metaText.match(/版本:\s*`([^`]+)`/);
  const audienceMatch = metaText.match(/适用人群:\s*([^\n]+)/);

  return {
    id: idMatch ? idMatch[1] : '',
    name,
    version: versionMatch ? versionMatch[1] : '1.0.0',
    audience: audienceMatch ? audienceMatch[1].trim() : ''
  };
}

/**
 * 辅助函数：查找章节内容
 */
function findSection(tokens: marked.Token[], sectionName: string): marked.Token | null {
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading' && getText(token) === sectionName) {
      // 返回下一个paragraph或code token
      return tokens[i + 1] || null;
    }
  }
  return null;
}

/**
 * 辅助函数：获取token文本内容
 */
function getText(token: marked.Token): string {
  if ('text' in token) {
    return token.text;
  }
  if ('tokens' in token && Array.isArray(token.tokens)) {
    return token.tokens.map(t => getText(t)).join('');
  }
  return '';
}
```

---

### Step 6: 实现节点定义提取

- [ ] **实现extractNodes函数**

```typescript
// lib/markdown-parser.ts（续）

/**
 * 提取节点定义
 */
function extractNodes(tokens: marked.Token[]): NodeConfig[] {
  const nodes: NodeConfig[] = [];

  // 查找"节点定义"章节
  const nodeDefStart = findHeadingIndex(tokens, '节点定义');
  if (nodeDefStart === -1) {
    throw new Error('Missing node definitions section');
  }

  // 提取所有三级标题（节点名称）
  for (let i = nodeDefStart + 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading' && token.depth === 3) {
      const nodeName = getText(token);

      // 提取节点详细定义（下一个段落）
      const nodeDetailTokens = collectNodeTokens(tokens, i + 1);
      const nodeConfig = parseNodeDetail(nodeName, nodeDetailTokens);

      nodes.push(nodeConfig);
    }
  }

  return nodes;
}

/**
 * 辅助函数：查找标题索引
 */
function findHeadingIndex(tokens: marked.Token[], headingText: string): number {
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading' && getText(token) === headingText) {
      return i;
    }
  }
  return -1;
}

/**
 * 辅助函数：收集节点相关tokens（直到下一个同级标题）
 */
function collectNodeTokens(tokens: marked.Token[], startIndex: number): marked.Token[] {
  const collected: marked.Token[] = [];
  for (let i = startIndex; i < tokens.length; i++) {
    const token = tokens[i];
    // 遇到下一个三级标题，停止收集
    if (token.type === 'heading' && token.depth === 3) {
      break;
    }
    collected.push(token);
  }
  return collected;
}
```

---

### Step 7: 实现节点详细解析

- [ ] **实现parseNodeDetail函数**

```typescript
// lib/markdown-parser.ts（续）

/**
 * 解析节点详细定义
 */
function parseNodeDetail(nodeName: string, tokens: marked.Token[]): NodeConfig {
  // 提取节点ID
  const nodeId = extractNodeId(tokens);

  // 提取组件名称
  const component = extractComponent(tokens);

  // 提取触发条件（条件节点）
  const triggerCondition = extractTriggerCondition(tokens);

  // 提取字段定义
  const fields = extractFields(tokens);

  // 提取规则定义
  const rules = extractRules(tokens);

  // 提取下一步节点
  const nextNode = extractNextNode(tokens);

  return {
    nodeId,
    nodeName,
    component,
    fields,
    rules,
    nextNode,
    triggerCondition
  };
}

/**
 * 提取节点ID
 */
function extractNodeId(tokens: marked.Token[]): string {
  for (const token of tokens) {
    if (token.type === 'paragraph') {
      const text = getText(token);
      const match = text.match(/\*\*节点ID\*\*:\s*`([^`]+)`/);
      if (match) {
        return match[1];
      }
    }
  }
  throw new Error('Missing nodeId');
}

/**
 * 提取组件名称
 */
function extractComponent(tokens: marked.Token[]): string {
  for (const token of tokens) {
    if (token.type === 'paragraph') {
      const text = getText(token);
      const match = text.match(/\*\*组件\*\*:\s*`([^`]+)`/);
      if (match) {
        return match[1];
      }
    }
  }
  throw new Error('Missing component name');
}

/**
 * 提取触发条件（可选）
 */
function extractTriggerCondition(tokens: marked.Token[]): string | undefined {
  for (const token of tokens) {
    if (token.type === 'paragraph') {
      const text = getText(token);
      const match = text.match(/\*\*触发条件\*\*:\s*`([^`]+)`/);
      if (match) {
        return match[1];
      }
    }
  }
  return undefined;
}
```

---

### Step 8: 实现字段定义解析

- [ ] **实现extractFields函数（解析表格）**

```typescript
// lib/markdown-parser.ts（续）

/**
 * 提取字段定义（解析表格）
 */
function extractFields(tokens: marked.Token[]): FieldConfig[] {
  const fields: FieldConfig[] = [];

  // 查找字段定义表格
  const table = tokens.find(t => t.type === 'table') as marked.TableToken;
  if (!table) {
    return fields; // 无字段（如SubmitConfirmation节点）
  }

  // 解析表格行
  for (const row of table.rows) {
    // 第一行是表头，跳过
    if (row === table.rows[0]) continue;

    // 解析字段信息：字段名、类型、是否必填、验证规则、说明
    const cells = row.map(cell => getText(cell as marked.Token));

    if (cells.length >= 5) {
      fields.push({
        name: cells[0].trim(),
        type: cells[1].trim(),
        required: cells[2].trim() === '必填',
        validation: cells[3].trim(),
        description: cells[4].trim()
      });
    }
  }

  return fields;
}
```

---

### Step 9: 实现规则定义解析

- [ ] **实现extractRules函数（解析YAML代码块）**

```typescript
// lib/markdown-parser.ts（续）

/**
 * 提取规则定义（解析YAML代码块）
 */
function extractRules(tokens: marked.Token[]): RuleConfig {
  const rules: RuleConfig = {
    validations: [],
    calculations: [],
    conditions: [],
    saveRules: [],
    linkageRules: [],
    autoFillRules: []
  };

  // 查找规则定义代码块
  const codeBlock = tokens.find(t => t.type === 'code') as marked.CodeToken;
  if (!codeBlock) {
    return rules; // 无规则
  }

  // 解析YAML格式规则（简化解析，实际可使用yaml库）
  const yamlText = codeBlock.text;

  // 提取验证规则
  const validationsMatch = yamlText.match(/验证规则:\s*\n((?:\s+-\s+[^\n]+\n?)+)/);
  if (validationsMatch) {
    rules.validations = parseYamlList(validationsMatch[1]);
  }

  // 提取计算规则
  const calculationsMatch = yamlText.match(/计算规则:\s*\n((?:\s+-\s+[^\n]+\n?)+)/);
  if (calculationsMatch) {
    rules.calculations = parseYamlList(calculationsMatch[1]);
  }

  // 提取条件分支规则
  const conditionsMatch = yamlText.match(/条件分支规则:\s*\n((?:\s+-\s+[^\n]+\n?)+)/);
  if (conditionsMatch) {
    rules.conditions = parseConditions(conditionsMatch[1]);
  }

  // 提取数据保存规则
  const saveRulesMatch = yamlText.match(/数据保存规则:\s*\n((?:\s+-\s+[^\n]+\n?)+)/);
  if (saveRulesMatch) {
    rules.saveRules = parseYamlList(saveRulesMatch[1]);
  }

  // 提取联动规则
  const linkageRulesMatch = yamlText.match(/联动规则:\s*\n((?:\s+-\s+[^\n]+\n?)+)/);
  if (linkageRulesMatch) {
    rules.linkageRules = parseYamlList(linkageRulesMatch[1]);
  }

  // 提取自动填充规则
  const autoFillRulesMatch = yamlText.match(/自动填充规则:\s*\n((?:\s+-\s+[^\n]+\n?)+)/);
  if (autoFillRulesMatch) {
    rules.autoFillRules = parseYamlList(autoFillRulesMatch[1]);
  }

  return rules;
}

/**
 * 解析YAML列表项
 */
function parseYamlList(yamlText: string): string[] {
  const items: string[] = [];
  const lines = yamlText.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      items.push(trimmed.substring(2).trim());
    }
  }
  return items;
}

/**
 * 解析条件分支规则
 */
function parseConditions(yamlText: string): ConditionBranch[] {
  const conditions: ConditionBranch[] = [];
  const lines = yamlText.split('\n');

  let currentCondition: Partial<ConditionBranch> = {};

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('- 条件:')) {
      currentCondition.condition = trimmed.replace('- 条件:', '').trim();
    } else if (trimmed.startsWith('下一步:')) {
      currentCondition.nextNode = trimmed.replace('下一步:', '').trim();
    } else if (trimmed.startsWith('说明:')) {
      currentCondition.description = trimmed.replace('说明:', '').trim();

      // 条件分支完整，添加到列表
      if (currentCondition.condition && currentCondition.nextNode) {
        conditions.push({
          condition: currentCondition.condition,
          nextNode: currentCondition.nextNode,
          description: currentCondition.description || ''
        });
        currentCondition = {};
      }
    }
  }

  return conditions;
}
```

---

### Step 10: 实现下一步节点提取

- [ ] **实现extractNextNode函数**

```typescript
// lib/markdown-parser.ts（续）

/**
 * 提取下一步节点
 */
function extractNextNode(tokens: marked.Token[]): string | undefined {
  for (const token of tokens) {
    if (token.type === 'paragraph') {
      const text = getText(token);
      const match = text.match(/\*\*下一步\*\*:\s*([^\n]+)/);
      if (match) {
        const nextNode = match[1].trim();
        // 处理动态决定或流程完成
        if (nextNode.includes('动态决定') || nextNode.includes('流程完成')) {
          return undefined;
        }
        // 处理节点ID引用（如 `材料上传`）
        const nodeIdMatch = nextNode.match(/`([^`]+)`/);
        return nodeIdMatch ? nodeIdMatch[1] : nextNode;
      }
    }
  }
  return undefined;
}
```

---

### Step 11: 创建测试脚本验证解析器

- [ ] **创建scripts/test-parser.ts测试脚本**

```typescript
// scripts/test-parser.ts

import { readFileSync } from 'fs';
import { parseFlowMarkdown } from '../lib/markdown-parser';

const markdownPath = 'flows/pension-application.md';
const markdownContent = readFileSync(markdownPath, 'utf-8');

console.log('Parsing Markdown file:', markdownPath);
console.log('---');

const flowConfig = parseFlowMarkdown(markdownContent);

console.log('Parsed Flow Config:');
console.log(JSON.stringify(flowConfig, null, 2));
```

---

### Step 12: 运行测试脚本

- [ ] **运行测试脚本**

```bash
bun run scripts/test-parser.ts
```

Expected output:
```
Parsing Markdown file: flows/pension-application.md
---
Parsed Flow Config:
{
  "id": "pension-application",
  "name": "养老金申请流程",
  "version": "1.0.0",
  "audience": "60岁及以上居民",
  "nodes": [
    {
      "nodeId": "identity-verification",
      "nodeName": "身份验证",
      "component": "IdentityForm",
      "fields": [...],
      "rules": {...},
      "nextNode": undefined,
      "triggerCondition": undefined
    },
    ...
  ]
}
```

**验证要点**:
- 流程元信息正确提取
- 节点数量正确（5个节点）
- 字段定义正确解析
- 规则定义正确解析（包括条件分支）
- 下一步节点正确提取

---

### Step 13: Commit

- [ ] **提交解析器核心代码**

```bash
git add lib/markdown-parser.ts flows/pension-application.md scripts/test-parser.ts
git commit -m "feat: create Markdown parser core logic with marked library"
```

---

## 验收标准

Task 1完成验收：
- [ ] `lib/markdown-parser.ts`创建完成
- [ ] `flows/pension-application.md`测试文件创建
- [ ] 解析器正确提取流程元信息
- [ ] 解析器正确提取节点定义（5个节点）
- [ ] 解析器正确提取字段定义（表格解析）
- [ ] 解析器正确提取规则定义（YAML解析）
- [ ] 测试脚本运行成功，输出正确JSON
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 2: 创建Zod Schema生成器**

---

## 更新日志

- **2026-04-20**: 创建Task 1详细文档