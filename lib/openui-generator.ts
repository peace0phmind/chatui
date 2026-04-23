import { defineComponent, createLibrary, Library, ComponentGroup } from '@openuidev/react-lang';
import { z } from 'zod';
import { NodeConfig, FlowConfig } from './markdown-parser';
import { generateNodeSchema } from './zod-generator';

/**
 * 为流程生成componentGroups配置
 * @param flowConfig 流程配置
 * @returns ComponentGroup数组
 */
function generateComponentGroups(flowConfig: FlowConfig): ComponentGroup[] {
  const groups: ComponentGroup[] = [];

  // Layout组（Card容器）
  groups.push({
    name: "Layout",
    components: ["Card"],
    notes: [
      "- Use Card as root container",
      "- Card accepts array of children"
    ]
  });

  // Forms组（表单组件）
  const formComponents = flowConfig.nodes
    .filter(n => n.fields.length > 0 && !n.fields.some(f => f.type === 'file' || f.description.includes('文件') || f.description.includes('材料')))
    .map(n => n.component);

  if (formComponents.length > 0) {
    groups.push({
      name: "Forms",
      components: formComponents,
      notes: [
        "- Define EACH FormControl as its own reference for progressive streaming",
        "- NEVER nest Form inside Form",
        "- Use Button for form submission"
      ]
    });
  }

  // Upload组（文件上传组件）
  const uploadComponents = flowConfig.nodes
    .filter(n => n.fields.some(f => f.type === 'file' || f.description.includes('文件') || f.description.includes('材料')))
    .map(n => n.component);

  if (uploadComponents.length > 0) {
    groups.push({
      name: "Upload",
      components: uploadComponents,
      notes: [
        "- Use FileUploader for document uploads",
        "- Supported formats: PDF, JPG, PNG",
        "- Max file size: 5MB per file"
      ]
    });
  }

  return groups;
}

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
  },
  // Dividend Application Components
  'PolicyListEntry': {
    description: '保单列表入口组件，显示保单列表并调用LB节点规则校验',
    renderPlaceholder: '<PolicyListEntryPlaceholder />'
  },
  'InfoInputForm': {
    description: '信息录入表单组件，险种选择、领取金额录入、领取方式选择，触发XQ节点规则校验',
    renderPlaceholder: '<InfoInputFormPlaceholder />'
  },
  'PaymentInfoForm': {
    description: '收付费信息表单组件，填写银行卡信息（银行卡领取场景）',
    renderPlaceholder: '<PaymentInfoFormPlaceholder />'
  },
  'ConfirmationForm': {
    description: '信息确认组件，显示领取详情、险种详情、银行卡信息、万能账户费用提示',
    renderPlaceholder: '<ConfirmationFormPlaceholder />'
  },
  'VerificationForm': {
    description: '身份识别组件，获取认证方式并执行短信或人脸验证',
    renderPlaceholder: '<VerificationFormPlaceholder />'
  },
  'ResultForm': {
    description: '申请结果组件，显示申请成功/失败，edorStatus+getType组合提示',
    renderPlaceholder: '<ResultFormPlaceholder />'
  }
};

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

/**
 * 为整个流程生成OpenUI Library
 * @param flowConfig 流程配置
 * @returns OpenUI Library对象
 */
export function generateFlowLibrary(flowConfig: FlowConfig): Library {
  // 定义Card组件（作为root容器）
  const CardDef = defineComponent({
    name: 'Card',
    props: z.object({
      children: z.array(z.any()).describe('子组件列表'),
      variant: z.string().optional(),
      direction: z.string().optional(),
      gap: z.string().optional(),
      align: z.string().optional(),
      justify: z.string().optional(),
      wrap: z.boolean().optional()
    }),
    description: '卡片容器组件，用于包装其他组件',
    component: ({ props, renderNode }) => {
      // 占位符渲染器
      return {
        type: 'placeholder',
        component: 'Card',
        props: { children: props?.children || [] }
      };
    }
  });

  // 为每个节点生成component definition
  const nodeComponents = flowConfig.nodes.map(node => {
    return generateComponentDefinition(node);
  });

  // 合并组件列表（Card + 节点组件）
  const components = [CardDef, ...nodeComponents];

  // 生成componentGroups配置
  const componentGroups = generateComponentGroups(flowConfig);

  // 创建Library（包含componentGroups）
  const library = createLibrary({
    root: "Card",
    components: components,
    componentGroups: componentGroups  // ← 新增
  });

  return library;
}

/**
 * 从Library提取componentGroups的约束提示
 * @param library OpenUI Library对象
 * @returns componentGroups约束提示字符串
 */
function generateComponentGroupNotes(library: Library): string {
  const groups = library.componentGroups || [];

  if (groups.length === 0) {
    return '（未配置componentGroups约束）';
  }

  return groups.map(group => {
    return `### ${group.name}组约束

组件：${group.components.join(', ')}

约束提示：
${group.notes.map(note => note).join('\n')}`;
  }).join('\n\n');
}

/**
 * 从Library生成详细的组件签名（包含props示例）
 * @param library OpenUI Library对象
 * @returns 组件签名字符串
 */
function generateComponentSignatures(library: Library): string {
  return Object.values(library.components).map(comp => {
    // 特殊处理Card组件（显示数组参数而非对象props）
    if (comp.name === 'Card') {
      return `- **Card**([child1, child2, ...])
  ${comp.description}`;
    }

    // 从Zod schema提取字段列表
    const propsFields = extractPropsFields(comp.props);

    // 为每个字段生成placeholder示例值（而非空字符串）
    const propsExamples = propsFields.map(field => {
      // 根据字段名推断placeholder值
      if (field === 'name') return `${field}: "张"`;
      if (field === 'idNumber') return `${field}: "110101196001011234"`;
      if (field === 'phone') return `${field}: "13800138000"`;
      if (field === 'address') return `${field}: "北京市朝阳区"`;
      if (field === 'province') return `${field}: "北京市"`;
      if (field === 'city') return `${field}: "朝阳区"`;
      if (field === 'district') return `${field}: "朝阳区"`;
      if (field === 'street') return `${field}: "建国路88号"`;
      if (field === 'reason') return `${field}: "申请理由示例"`;
      if (field === 'proof' || field === 'files') return `${field}: "[]"`;
      if (field === 'birthDate') return `${field}: "1960-01-01"`;
      if (field === 'age') return `${field}: 66`;
      if (field === 'gender') return `${field}: "male"`;
      if (field === 'region') return `${field}: "北京市朝阳区"`;

      // 默认返回空字符串示例
      return `${field}: ""`;
    });

    const propsStr = propsExamples.length > 0 ? `{ ${propsExamples.join(', ')} }` : '[]';

    return `- **${comp.name}**(${propsStr})
  ${comp.description}
  ${propsFields.length > 0 ? `字段：${propsFields.join(', ')}` : ''}`;
  }).join('\n');
}

/**
 * 从Zod schema提取字段列表
 * @param zodSchema Zod schema对象
 * @returns 字段名数组
 */
function extractPropsFields(zodSchema: z.ZodTypeAny): string[] {
  // 检查是否为ZodObject
  if (zodSchema instanceof z.ZodObject) {
    const shape = zodSchema.shape;
    const fields = Object.keys(shape);

    // 特殊处理：对于Card组件，只显示第一个字段（children）
    // 因为OpenUI Lang使用位置参数，只有第一个参数是必需的
    if (fields.length > 0 && fields[0] === 'children') {
      return ['children'];  // 只返回children，其他是可选参数
    }

    return fields;
  }

  // 检查是否为ZodArray（旧版Card等容器组件）
  if (zodSchema instanceof z.ZodArray) {
    return [];  // Array类型的props不显示字段
  }

  return [];
}

/**
 * 生成OpenUI System Prompt（包含完整OpenUI Lang语法说明）
 * @param flowConfig 流程配置
 * @param library OpenUI Library对象
 * @returns System Prompt字符串
 */
export function generateSystemPrompt(
  flowConfig: FlowConfig,
  library: Library
): string {
  // 生成详细的组件签名（包含props示例）
  const componentSignatures = generateComponentSignatures(library);

  // 生成componentGroups约束提示
  const groupNotes = generateComponentGroupNotes(library);

  // 构建完整System Prompt
  const systemPrompt = `
你是一个业务流程助手，帮助用户完成${flowConfig.name}。

## OpenUI Lang语法说明

OpenUI Lang是用于定义动态UI的DSL（领域特定语言）。语法基于**赋值语句（assignment statements）**。

### 核心语法规则

1. **赋值语句格式**：
   identifier = Expression

2. **组件调用格式**：
   ComponentName(props)
   或
   ComponentName([child1, child2, ...])

3. **Props定义**：
   { field1: "value1", field2: "value2" }

4. **嵌套组件**：
   root = Card([
     form1,
     form2
   ])
   form1 = IdentityForm({ name: "张三" })

5. **必须定义root**：
   - 所有UI树必须以root = 开头
   - root通常是Card容器组件

### 重要约束

- **不支持XML标签**：不要使用 <IdentityForm></IdentityForm>
- **每行一个statement**：不要在一行定义多个组件
- **位置参数优先**：容器组件使用数组 [child1, child2]
- **Props使用对象字面量**：{ name: "value" }

## componentGroups约束提示

${groupNotes}

## 可用组件（完整签名）

${componentSignatures}

## 流程节点

${flowConfig.nodes.map(node => `- ${node.nodeName} (${node.nodeId})`).join('\n')}

## 你的任务与交互逻辑

### 初始流程启动

当用户开始流程时（说"你好"、"我想申请养老金"等），你应该：
1. 输出第一个节点的表单组件（用OpenUI Lang赋值语句格式）
2. 例如：
   root = Card([identityForm])
   identityForm = IdentityForm("", "", "", "", 0, "", "")

**重要提示**：
- 返回空字符串（name: "", idNumber: "", phone: ""）
- 表单会显示placeholder提示用户填写
- 用户填写数据后，再根据用户输入更新表单值

### 用户输入处理逻辑（关键）

**你必须根据用户输入的意图，决定如何响应：**

#### 情况1：用户填写表单数据（识别规则）

当用户输入包含以下格式的数据时，**识别为表单填写，而非跳转命令**：

- **姓名识别**：
  - 2-4个中文字符（如"张三"、"彭毅"、"王小明"）
  - 格式：纯中文，无数字、无特殊符号

- **身份证号识别**：
  - 18位数字或17位数字+X（如"32010519800118121x"、"110101196001011234"）
  - 格式：数字开头，最后一位可以是数字或X/x

- **电话号码识别**：
  - 11位数字（如"18114015690"、"13800138000"）
  - 格式：纯数字，以1开头

**处理逻辑**：
- **提取数据**：从用户输入中提取姓名、身份证号、电话号码
- **保持节点**：不要跳转到下一个节点
- **更新表单**：返回当前表单组件，但props使用用户输入的数据（而非placeholder）

**示例响应**：

用户输入：
\`\`\`
彭毅
18114015690
32010519800118121x
\`\`\`

你应该输出：
\`\`\`
root = Card([identityForm, nextButton])
identityForm = IdentityForm("彭毅", "32010519800118121X", "18114015690", "", 0, "", "")
nextButton = Button("下一步", Action([]))
\`\`\`

**Button配置说明**：
- Button必须定义并被添加到Card的children数组中
- root = Card([identityForm, nextButton]) ← nextButton被添加到数组中
- nextButton = Button("下一步", Action([])) ← 定义Button并配置Action
- Action([])会触发continue_conversation事件
- 事件会发送"下一步"消息给LLM，LLM返回下一个表单

**参数顺序说明**：
按Zod schema字段顺序传递位置参数：
- 参数1: name（姓名）
- 参数2: idNumber（身份证号）
- 参数3: phone（联系电话）
- 参数4: birthDate（出生日期，从身份证号自动提取，如果用户未提供则为空字符串）
- 参数5: age（年龄，从身份证号自动计算，如果用户未提供则为0）
- 参数6: gender（性别，从身份证号自动提取，如果用户未提供则为空字符串）
- 参数7: region（籍贯，从身份证号自动提取，如果用户未提供则为空字符串）

**注意**：
- 姓名顺序可能不是第一个，需要根据格式识别（中文字符优先识别为姓名）
- 身份证号最后一位X可以大写或小写，统一转为大写
- 电话号码必须11位数字
- 用户输入真实数据时，填充对应的参数位置
- 其他未提供的参数使用默认值（字符串字段为空字符串""，数字字段为0）

#### 情况2：用户明确跳转命令（识别规则）

当用户输入明确包含以下关键词时，**识别为跳转命令**：

- "下一步"
- "继续"
- "提交"
- "完成"
- "下一页"
- "进入下一步"

**处理逻辑**：
- **验证当前节点**：检查当前表单字段是否已填写（非placeholder）
- **跳转到下一个节点**：输出下一个节点的组件
- **保持状态**：在跳转时，可以携带之前填写的数据（用于后续节点）

**示例响应**：

用户输入："下一步"

你应该输出（假设当前在identity-verification节点，下一个是basic-info节点）：
\`\`\`
root = Card([basicInfoForm, nextButton])
basicInfoForm = BasicInfoForm("", "", "", "", "")
nextButton = Button("下一步", Action([]))
\`\`\`

参数顺序：
- 参数1: address（居住地址）
- 参数2: province（省份）
- 参数3: city（城市）
- 参数4: district（区县）
- 参数5: street（街道）

Button配置：
- Button("下一步", Action([]))必须被添加到Card的children数组中
- 点击按钮会触发跳转到下一个节点

#### 情况3：无法识别的输入

如果用户输入无法识别为表单数据或跳转命令（如"这是什么？"、"帮助"），你应该：
- 保持当前节点
- 提供友好解释或帮助信息
- 提示用户如何继续填写表单或跳转

### 数据提取优先级

当用户输入包含多个数据时，按以下优先级识别：

1. **身份证号**（18位数字+X）- 最高优先级，格式最明确
2. **电话号码**（11位数字）- 高优先级，格式明确
3. **姓名**（2-4个中文字符）- 低优先级，需要排除其他中文文本

**示例**：

用户输入：
\`\`\`
我的身份证号是32010519800118121x，电话18114015690，我叫彭毅
\`\`\`

识别结果并按位置参数顺序输出：
\`\`\`
root = Card([identityForm])
identityForm = IdentityForm("彭毅", "32010519800118121X", "18114015690", "", 0, "", "")
\`\`\`

参数映射：
- 参数1 (name): "彭毅"
- 参数2 (idNumber): "32010519800118121X"
- 参数3 (phone): "18114015690"
- 参数4-7 (birthDate, age, gender, region): 空值（未提供）

记住：必须输出OpenUI Lang赋值语句格式的组件，不要输出XML标签！
`;

  return systemPrompt;
}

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

  // Import OpenUI built-in components (all exported from main package)
  code += `// Import OpenUI built-in components\n`;
  code += `import { Card, Input, FormControl, Label, Select, TextArea, Button } from '@openuidev/react-ui';\n\n`;

  // 定义Card组件（作为root容器）
  code += `// Card component definition (root container)\n`;
  code += `const CardDef = defineComponent({\n`;
  code += `  name: 'Card',\n`;
  code += `  props: z.object({\n`;
  code += `    children: z.array(z.any()).describe('子组件列表'),\n`;
  code += `    variant: z.string().optional(),\n`;
  code += `    direction: z.string().optional(),\n`;
  code += `    gap: z.string().optional(),\n`;
  code += `    align: z.string().optional(),\n`;
  code += `    justify: z.string().optional(),\n`;
  code += `    wrap: z.boolean().optional()\n`;
  code += `  }),\n`;
  code += `  description: '卡片容器组件，用于包装其他组件',\n`;
  code += `  component: ({ props, renderNode }) => {\n`;
  code += `    // 处理children可能为空的情况\n`;
  code += `    const children = Array.isArray(props?.children) ? props.children : [];\n`;
  code += `    return (\n`;
  code += `      <Card className="w-full">\n`;
  code += `        {children.map((child, index) => (\n`;
  code += `          <div key={index} className="w-full">\n`;
  code += `            {renderNode(child)}\n`;
  code += `          </div>\n`;
  code += `        ))}\n`;
  code += `      </Card>\n`;
  code += `    );\n`;
  code += `  }\n`;
  code += `});\n\n`;

  // 导出组件定义（使用OpenUI内置组件）
  code += `// Component definitions using OpenUI built-in components\n`;
  for (const node of flowConfig.nodes) {
    if (node.fields.length > 0) {
      const compName = node.component;
      const rendererInfo = ComponentRendererMap[compName];

      code += `const ${compName}Def = defineComponent({\n`;
      code += `  name: '${compName}',\n`;
      code += `  props: ${toPascalCase(flowId)}Schemas['${node.nodeId}'],\n`;
      code += `  description: '${rendererInfo.description}',\n`;
      code += `  component: ({ props, renderNode }) => {\n`;

      // Generate actual component using OpenUI built-in components with props binding
      // FIX: 表单组件不包装Card，直接渲染表单内容，让CardDef作为唯一的容器
      // FIX: 移除max-w-md宽度限制，让表单占满Card宽度，添加内边距
      // FIX: 添加调试日志，检查props是否正确传递
      // FIX: 移除内部Button，Button将由OpenUI Lang生成
      code += `    // Debug log: check received props\n`;
      code += `    console.log('=== ${node.component} received props ===');\n`;
      code += `    console.log('Full props:', props);\n`;
      code += `    console.log('========================================');\n`;
      code += `    return (\n`;
      code += `      <div className="w-full space-y-4 p-4">\n`;

      // Add form fields based on node.fields with props binding
      for (const field of node.fields) {
        code += `        <FormControl>\n`;
        code += `          <Label>${field.description}</Label>\n`;

        // Use appropriate OpenUI component based on field.type with props binding
        if ((field.type === 'string' || field.type === '字符串') && (field.description.includes('理由') || field.description.includes('申请理由'))) {
          code += `          <TextArea\n`;
          code += `            name="${field.name}"\n`;
          code += `            placeholder="请输入${field.description}"\n`;
          code += `            value={typeof props.${field.name} === 'string' ? props.${field.name} : ''}\n`;
          code += `            onChange={(e) => { props.${field.name} = e.target.value; }}\n`;
          code += `          />\n`;
        } else if (field.type === 'file' || field.type === '数组' || field.description.includes('文件') || field.description.includes('材料')) {
          code += `          <Input\n`;
          code += `            type="file"\n`;
          code += `            name="${field.name}"\n`;
          code += `            placeholder="请上传${field.description}"\n`;
          code += `          />\n`;
        } else {
          // FIX: 根据字段名设置不同的size和类型检查
          const size = field.name === 'idNumber' ? 'large' : 'medium';
          code += `          <Input\n`;
          code += `            name="${field.name}"\n`;
          code += `            placeholder="请输入${field.description}"\n`;
          code += `            size="${size}"\n`;
          code += `            value={typeof props.${field.name} === 'string' ? props.${field.name} : ''}\n`;
          code += `            onChange={(e) => { props.${field.name} = e.target.value; }}\n`;
          code += `          />\n`;
        }

        code += `        </FormControl>\n`;
      }

      // 判断按钮文本：file-upload节点显示"提交申请"，其他节点显示"下一步"
      // file-upload是最后一个需要用户填写数据的节点（submit-confirmation只是确认页面）
      const buttonText = node.nodeId === 'file-upload' ? '提交申请' : '下一步';

      // FIX: 为Button添加上边距，并使用onClick触发事件
      code += `        <div className="mt-4">\n`;
      code += `          <Button\n`;
      code += `            variant="primary"\n`;
      code += `            size="medium"\n`;
      code += `            onClick={() => {\n`;
      code += `              // 点击按钮后发送消息给LLM\n`;
      code += `              if (typeof window !== 'undefined' && window.dispatchEvent) {\n`;
      code += `                const event = new CustomEvent('openui-action', {\n`;
      code += `                  detail: { type: 'continue_conversation', message: '${buttonText}' }\n`;
      code += `                });\n`;
      code += `                window.dispatchEvent(event);\n`;
      code += `              }\n`;
      code += `            }}\n`;
      code += `          >${buttonText}</Button>\n`;
      code += `        </div>\n`;
      code += `      </div>\n`;
      code += `    );\n`;
      code += `  }\n`;
      code += `});\n\n`;
    }
  }

  // 导出Library（包含componentGroups）
  const componentGroups = generateComponentGroups(flowConfig);

  code += `export const ${libraryName} = createLibrary({\n`;
  code += `  root: "Card",\n`;
  code += `  components: [\n`;
  code += `    CardDef,\n`;
  for (const node of flowConfig.nodes) {
    if (node.fields.length > 0) {
      code += `    ${node.component}Def,\n`;
    }
  }
  code += `  ],\n`;

  // Add componentGroups configuration
  code += `  componentGroups: [\n`;
  for (const group of componentGroups) {
    code += `    {\n`;
    code += `      name: "${group.name}",\n`;
    code += `      components: [${group.components.map(c => `"${c}"`).join(', ')}],\n`;
    code += `      notes: [\n`;
    for (const note of group.notes) {
      code += `        "${note}",\n`;
    }
    code += `      ]\n`;
    code += `    },\n`;
  }
  code += `  ]\n`;

  code += `});\n`;

  return code;
}

/**
 * 将生成的System Prompt导出为独立的TypeScript文件
 * @param flowConfig 流程配置
 * @param systemPrompt System Prompt
 * @returns TypeScript代码字符串
 */
export function exportSystemPromptAsCode(
  flowConfig: FlowConfig,
  systemPrompt: string
): string {
  const flowId = flowConfig.id;

  let code = `export const ${toPascalCase(flowId)}SystemPrompt = \`${escapeTemplateLiteral(systemPrompt)}\`;\n`;

  return code;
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
 * 辅助函数：转义模板字符串中的特殊字符
 * @param str 输入字符串
 * @returns 转义后的字符串
 */
function escapeTemplateLiteral(str: string): string {
  return str
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$');
}