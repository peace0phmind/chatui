import { marked } from 'marked';

/**
 * 流程配置(解析器输出)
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
  derivedFields?: DerivedField[];  // 新增：派生字段列表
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
 * 派生字段配置（新增）
 */
export interface DerivedField {
  name: string;
  type: string;
  calculation: string;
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
    throw new Error(`Missing flow metadata section in flow "${name || 'unknown'}"`);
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
      // 跳过space token,返回下一个paragraph或code token
      for (let j = i + 1; j < tokens.length; j++) {
        const nextToken = tokens[j];
        if (nextToken.type === 'paragraph' || nextToken.type === 'code') {
          return nextToken;
        }
        // 如果不是space,停止查找
        if (nextToken.type !== 'space') {
          break;
        }
      }
      return null;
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

/**
 * 提取节点定义
 */
function extractNodes(tokens: marked.Token[]): NodeConfig[] {
  const nodes: NodeConfig[] = [];

  // 查找"节点定义"章节
  const nodeDefStart = findHeadingIndex(tokens, '节点定义');
  if (nodeDefStart === -1) {
    throw new Error('Missing "节点定义" section - check markdown structure');
  }

  // 提取所有三级标题(节点名称)
  for (let i = nodeDefStart + 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading' && token.depth === 3) {
      const nodeName = getText(token);

      // 提取节点详细定义(下一个段落)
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
 * 辅助函数：收集节点相关tokens(直到下一个同级标题)
 */
function collectNodeTokens(tokens: marked.Token[], startIndex: number): marked.Token[] {
  const collected: marked.Token[] = [];
  for (let i = startIndex; i < tokens.length; i++) {
    const token = tokens[i];
    // 遇到下一个三级标题,停止收集
    if (token.type === 'heading' && token.depth === 3) {
      break;
    }
    collected.push(token);
  }
  return collected;
}

/**
 * 解析节点详细定义
 */
function parseNodeDetail(nodeName: string, tokens: marked.Token[]): NodeConfig {
  // 提取节点ID
  const nodeId = extractNodeId(tokens, nodeName);

  // 提取组件名称
  const component = extractComponent(tokens, nodeName);

  // 提取触发条件(条件节点)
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
function extractNodeId(tokens: marked.Token[], nodeName?: string): string {
  for (const token of tokens) {
    if (token.type === 'paragraph') {
      const text = getText(token);
      const match = text.match(/\*\*节点ID\*\*:\s*`([^`]+)`/);
      if (match) {
        return match[1];
      }
    }
  }
  throw new Error(`Missing nodeId in node "${nodeName || 'unknown'}" - check node definition format`);
}

/**
 * 提取组件名称
 */
function extractComponent(tokens: marked.Token[], nodeName?: string): string {
  for (const token of tokens) {
    if (token.type === 'paragraph') {
      const text = getText(token);
      const match = text.match(/\*\*组件\*\*:\s*`([^`]+)`/);
      if (match) {
        return match[1];
      }
    }
  }
  throw new Error(`Missing component name in node "${nodeName || 'unknown'}" - check node definition`);
}

/**
 * 提取触发条件(可选)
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

/**
 * 提取字段定义(解析表格)
 */
function extractFields(tokens: marked.Token[]): FieldConfig[] {
  const fields: FieldConfig[] = [];

  // 查找字段定义表格
  const table = tokens.find(t => t.type === 'table') as marked.TableToken;
  if (!table) {
    return fields; // 无字段(如SubmitConfirmation节点)
  }

  // 解析表格行(rows数组不包含header)
  for (const row of table.rows) {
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

/**
 * 提取规则定义(解析YAML代码块)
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

  // 解析YAML格式规则(简化解析,实际可使用yaml库)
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

  // 提取条件分支规则(特殊处理,需要匹配多行块)
  const conditionsStart = yamlText.indexOf('条件分支规则:');
  if (conditionsStart !== -1) {
    // 找到条件分支规则的结束位置(下一个规则块或文件结束)
    let conditionsEnd = yamlText.length;
    const nextRuleKeywords = ['数据保存规则:', '联动规则:', '自动填充规则:', '文件类型限制:', '文件大小限制:', '文件数量限制:', '必需材料清单:', '说明文本:', '展示规则:', '提交规则:', 'AI判断规则:'];
    for (const keyword of nextRuleKeywords) {
      const keywordPos = yamlText.indexOf(keyword, conditionsStart + '条件分支规则:'.length);
      if (keywordPos !== -1 && keywordPos < conditionsEnd) {
        conditionsEnd = keywordPos;
      }
    }
    const conditionsBlock = yamlText.substring(conditionsStart + '条件分支规则:'.length, conditionsEnd);
    rules.conditions = parseConditions(conditionsBlock);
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

      // 条件分支完整,添加到列表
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
        // 处理节点ID引用(如 `材料上传`)
        const nodeIdMatch = nextNode.match(/`([^`]+)`/);
        return nodeIdMatch ? nodeIdMatch[1] : nextNode;
      }
    }
  }
  return undefined;
}

/**
 * 解析Skill目录结构（新增）
 * @param skillDirPath Skill目录路径
 * @returns FlowConfig对象
 */
export function parseFlowSkill(skillDirPath: string): FlowConfig {
  // 读取SKILL.md文件
  const skillMdPath = join(skillDirPath, 'SKILL.md');
  const skillMdContent = readFileSync(skillMdPath, 'utf-8');

  // 解析YAML frontmatter提取元信息
  const flowMeta = extractYAMLMeta(skillMdContent);

  // 解析节点索引表格
  const nodeIndexList = extractNodeIndex(skillMdContent);

  // 按节点索引逐个读取节点文件
  const nodes: NodeConfig[] = [];
  for (const nodeIndex of nodeIndexList) {
    const nodeFilePath = join(skillDirPath, nodeIndex.filePath);
    const nodeContent = readFileSync(nodeFilePath, 'utf-8');
    const nodeConfig = parseNodeMarkdown(nodeContent, nodeIndex);
    nodes.push(nodeConfig);
  }

  return {
    id: flowMeta.id,
    name: flowMeta.name,
    version: flowMeta.version,
    audience: flowMeta.audience,
    nodes
  };
}

/**
 * 从YAML frontmatter提取流程元信息（新增）
 */
function extractYAMLMeta(skillMd: string): {
  id: string;
  name: string;
  version: string;
  audience: string;
} {
  // 匹配YAML frontmatter块（---包围）
  const frontmatterMatch = skillMd.match(/^---\n([\s\S]+?)\n---/);
  if (!frontmatterMatch) {
    throw new Error('Missing YAML frontmatter in SKILL.md');
  }

  const yamlContent = frontmatterMatch[1];

  // 简化解析YAML（不使用yaml库）
  const metadata = parseSimpleYAML(yamlContent);

  // 从metadata中提取flowId（作为id）
  const flowId = metadata.metadata?.flowId || metadata.name || '';
  const version = metadata.metadata?.version || '1.0.0';
  const audience = metadata.metadata?.targetAudience || '';

  // 流程名称从第一个标题提取
  const tokens = marked.lexer(skillMd);
  const heading = tokens.find(t => t.type === 'heading' && t.depth === 1);
  const name = heading ? getText(heading) : metadata.name || 'Unknown Flow';

  return {
    id: flowId,
    name,
    version,
    audience
  };
}

/**
 * 简化YAML解析（支持嵌套对象）（新增）
 */
function parseSimpleYAML(yaml: string): Record<string, any> {
  const result: Record<string, any> = {};
  const lines = yaml.split('\n');

  let currentKey = '';
  let currentObject: Record<string, any> = {};
  let inNestedObject = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) continue;

    // 匹配键值对（key: value）
    const match = trimmed.match(/^(\w+):\s*(.*)$/);

    if (match) {
      const key = match[1];
      const value = match[2];

      // 判断是否进入嵌套对象
      if (value === '' && lines[lines.indexOf(line) + 1]?.trim().startsWith('-')) {
        // 嵌套对象开始（value为空，下一行是列表）
        currentKey = key;
        currentObject = {};
        inNestedObject = true;
      } else if (value === '') {
        // 嵌套对象开始（value为空）
        currentKey = key;
        currentObject = {};
        inNestedObject = true;
      } else {
        // 简单键值对
        // 处理字符串值（去除引号）
        let parsedValue = value;
        if (value.startsWith('"') && value.endsWith('"')) {
          parsedValue = value.slice(1, -1);
        } else if (value.startsWith("'") && value.endsWith("'")) {
          parsedValue = value.slice(1, -1);
        } else if (value.startsWith('[')) {
          // 处理数组（简化处理）
          parsedValue = value.slice(1, -1).split(',').map(s => s.trim());
        }

        if (inNestedObject) {
          currentObject[key] = parsedValue;
        } else {
          result[key] = parsedValue;
        }
      }
    } else if (trimmed.startsWith('- ') && inNestedObject) {
      // 嵌套对象中的列表项
      const itemKey = trimmed.substring(2).trim();
      currentObject[itemKey] = true;  // 列表项标记为true
    }

    // 嵌套对象结束条件：遇到非缩进行或文件结束
    if (inNestedObject && !line.startsWith('  ') && !trimmed.startsWith('-') && trimmed !== '') {
      result[currentKey] = currentObject;
      inNestedObject = false;
      currentKey = '';
      currentObject = {};
    }
  }

  // 处理最后一个嵌套对象
  if (inNestedObject && Object.keys(currentObject).length > 0) {
    result[currentKey] = currentObject;
  }

  return result;
}

/**
 * 从节点索引表格提取节点列表（新增）
 */
function extractNodeIndex(skillMd: string): Array<{
  nodeId: string;
  nodeName: string;
  filePath: string;
  description: string;
}> {
  const tokens = marked.lexer(skillMd);

  // 查找节点索引表格
  const table = tokens.find(t => t.type === 'table') as marked.TableToken;
  if (!table) {
    throw new Error('Missing node index table in SKILL.md');
  }

  const nodes: Array<{
    nodeId: string;
    nodeName: string;
    filePath: string;
    description: string;
  }> = [];

  // 解析表格行（提取节点ID、名称、路径）
  for (const row of table.rows) {
    const cells = row.map(cell => getText(cell as marked.Token));

    if (cells.length >= 5) {
      // 提取节点ID（去除代码块标记）
      const nodeId = cells[1].replace(/`/g, '').trim();

      // 从markdown链接提取路径（如 [assets/ui/identity-verification.md](...)）
      const pathCell = cells[3];
      const pathMatch = pathCell.match(/\[([^\]]+)\]/);
      const filePath = pathMatch ? pathMatch[1] : pathCell;

      nodes.push({
        nodeId,
        nodeName: cells[2].trim(),
        filePath: filePath.trim(),
        description: cells[4].trim()
      });
    }
  }

  return nodes;
}

/**
 * 解析单个节点Markdown文件（新增）
 */
function parseNodeMarkdown(nodeContent: string, nodeIndex?: {
  nodeId: string;
  nodeName: string;
}): NodeConfig {
  const tokens = marked.lexer(nodeContent);

  // 提取节点信息（节点ID、组件名称）
  const nodeInfo = extractNodeInfo(tokens, nodeIndex);

  // 提取字段定义
  const fields = extractFields(tokens);

  // 提取派生字段（新增）
  const derivedFields = extractDerivedFields(tokens);

  // 提取规则定义
  const rules = extractRules(tokens);

  // 提取下一步节点
  const nextNode = extractNextNode(tokens);

  return {
    nodeId: nodeInfo.nodeId,
    nodeName: nodeInfo.nodeName,
    component: nodeInfo.component,
    fields,
    derivedFields,  // ← 新增字段
    rules,
    nextNode
  };
}

/**
 * 提取节点基本信息（节点ID、组件名称）（修复）
 */
function extractNodeInfo(tokens: marked.Token[], nodeIndex?: {
  nodeId: string;
  nodeName: string;
}): {
  nodeId: string;
  nodeName: string;
  component: string;
} {
  // 查找"节点信息"章节（二级标题 ##）
  let nodeInfoStart = -1;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading' && token.depth === 2) {
      const headingText = getText(token);
      if (headingText.includes('节点信息')) {
        nodeInfoStart = i;
        break;
      }
    }
  }

  if (nodeInfoStart !== -1) {
    // 从节点信息章节后的列表项提取
    let nodeId = '';
    let nodeName = '';
    let component = '';

    // 查找章节后的第一个list token（跳过space tokens）
    for (let i = nodeInfoStart + 1; i < tokens.length; i++) {
      const token = tokens[i];

      // 遇到下一个二级标题，停止
      if (token.type === 'heading' && token.depth === 2) {
        break;
      }

      // 找到list token，提取节点信息
      if (token.type === 'list' && 'items' in token) {
        const items = token.items as marked.ListItem[];
        for (const item of items) {
          const text = getText(item);

          if (text.includes('节点ID')) {
            const match = text.match(/\*?\*?节点ID\*?\*?:\s*`([^`]+)`/);
            nodeId = match ? match[1] : '';
          } else if (text.includes('节点名称')) {
            const match = text.match(/\*?\*?节点名称\*?\*?:\s*([^\n`]+)/);
            nodeName = match ? match[1].trim() : '';
          } else if (text.includes('组件名称')) {
            const match = text.match(/\*?\*?组件名称\*?\*?:\s*`([^`]+)`/);
            component = match ? match[1] : '';
          }
        }
        break;  // 找到list后停止
      }
    }

    return {
      nodeId: nodeId || (nodeIndex?.nodeId || ''),
      nodeName: nodeName || (nodeIndex?.nodeName || ''),
      component
    };
  }

  // 如果没有节点信息章节，使用nodeIndex中的值
  return {
    nodeId: nodeIndex?.nodeId || '',
    nodeName: nodeIndex?.nodeName || '',
    component: ''
  };
}

/**
 * 辅助函数：根据章节名称查找章节内容（新增）
 */
function findSectionByText(tokens: marked.Token[], sectionName: string): marked.Token | null {
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading') {
      const headingText = getText(token);
      if (headingText.includes(sectionName)) {
        // 返回下一个非heading token（章节内容）
        for (let j = i + 1; j < tokens.length; j++) {
          const nextToken = tokens[j];
          if (nextToken.type !== 'heading' && nextToken.type !== 'space') {
            return nextToken;
          }
        }
      }
    }
  }
  return null;
}

/**
 * 提取派生字段定义（新增）
 */
function extractDerivedFields(tokens: marked.Token[]): DerivedField[] {
  const derivedFields: DerivedField[] = [];

  // 查找"派生字段计算"章节（二级标题 ##）
  let derivedSectionStart = -1;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading' && token.depth === 2) {
      const headingText = getText(token);
      if (headingText.includes('派生字段')) {
        derivedSectionStart = i;
        break;
      }
    }
  }

  if (derivedSectionStart === -1) {
    return derivedFields;  // 无派生字段章节
  }

  // 解析派生字段定义（三级标题 ###）
  for (let i = derivedSectionStart + 1; i < tokens.length; i++) {
    const token = tokens[i];

    // 遇到下一个二级标题，停止解析
    if (token.type === 'heading' && token.depth === 2) {
      break;
    }

    // 解析三级标题（派生字段名称）
    if (token.type === 'heading' && token.depth === 3) {
      const fieldName = getText(token);

      // 提取派生字段属性（列表项）
      const fieldProps: Record<string, string> = {};

      // 找下一个list token
      for (let j = i + 1; j < tokens.length; j++) {
        const nextToken = tokens[j];

        if (nextToken.type === 'heading') {
          break;  // 遇到下一个标题，停止
        }

        if (nextToken.type === 'list') {
          const list = nextToken as marked.ListToken;
          for (const item of list.items) {
            const text = getText(item);

            // 解析列表项：**属性名**: 值
            const match = text.match(/\*\*([^*]+)\*\*:\s*([^\n]+)/);
            if (match) {
              const propName = match[1].trim();
              let propValue = match[2].trim();

              // 去除代码块标记
              propValue = propValue.replace(/`/g, '');

              fieldProps[propName] = propValue;
            }
          }
          break;  // 找到list后停止
        }
      }

      // 构建DerivedField对象
      derivedFields.push({
        name: fieldProps['字段名'] || fieldName,
        type: fieldProps['字段类型'] || 'string',
        calculation: fieldProps['计算方式'] || '',
        description: fieldName
      });
    }
  }

  return derivedFields;
}

/**
 * 辅助函数：读取文件（Node.js fs模块）
 */
function readFileSync(path: string, encoding: string): string {
  // 在TypeScript中需要使用fs模块
  // 这里使用动态导入，避免编译错误
  const fs = require('fs');
  return fs.readFileSync(path, encoding);
}

/**
 * 辅助函数：拼接路径
 */
function join(...paths: string[]): string {
  const path = require('path');
  return path.join(...paths);
}