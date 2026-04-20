# OpenUI 组件定义和Library创建 - 官方文档分析

> 来源：https://www.openui.com/docs/openui-lang/defining-components
>         https://www.openui.com/docs/openui-lang/system-prompts
>         https://www.openui.com/docs/openui-lang/overview
>
> 保存日期：2026-04-18

---

## 核心API

OpenUI提供两个核心API用于组件定义和Library创建：

### 1. defineComponent(config)

**作用**：定义单个组件

**必需字段**：
```typescript
import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';

const MyComponent = defineComponent({
  name: 'MyComponent',              // 组件调用名称（在OpenUI Lang中使用）
  props: z.object({                 // Zod schema定义props
    title: z.string(),              // 必需字段
    description: z.string().optional() // 可选字段
  }),
  description: '组件描述',           // 用于System Prompt中的组件签名
  component: ({ props, renderNode }) => {  // React渲染器
    return (
      <div>
        <h1>{props.title}</h1>
        {props.description && <p>{props.description}</p>}
      </div>
    );
  }
});
```

---

### 2. createLibrary(definition)

**作用**：从组件数组创建Library

**使用**：
```typescript
import { createLibrary } from '@openuidev/react-lang';

const myLibrary = createLibrary([
  MyComponent,
  AnotherComponent,
  ThirdComponent
]);
```

---

## 完整示例：自定义组件定义

### 基础组件

```typescript
import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';

// 定义单个组件
const IdentityForm = defineComponent({
  name: 'IdentityForm',
  
  props: z.object({
    name: z.string().min(2, '姓名至少2个字符'),
    idNumber: z.string().regex(/^\d{18}$/, '身份证号必须是18位数字'),
    phone: z.string().optional()
  }),
  
  description: '身份验证表单组件，用于收集用户的姓名和身份证号',
  
  component: ({ props, renderNode }) => {
    return (
      <form>
        <input
          name="name"
          placeholder="姓名"
          value={props.name}
        />
        <input
          name="idNumber"
          placeholder="身份证号"
          value={props.idNumber}
        />
        {props.phone && (
          <input name="phone" value={props.phone} />
        )}
      </form>
    );
  }
});
```

---

### 嵌套组件（使用.ref）

**概念**：`.ref`用于组件嵌套和组合

**示例**：
```typescript
const FormField = defineComponent({
  name: 'FormField',
  props: z.object({
    label: z.string(),
    type: z.enum(['text', 'email', 'number']),
    required: z.boolean().optional()
  }),
  description: '表单字段组件',
  component: ({ props }) => (
    <div>
      <label>{props.label}</label>
      <input type={props.type} required={props.required} />
    </div>
  )
});

const Form = defineComponent({
  name: 'Form',
  props: z.object({
    fields: z.array(FormField.ref),  // 使用.ref引用子组件
    onSubmit: z.string().optional()
  }),
  description: '表单容器组件',
  component: ({ props, renderNode }) => (
    <form>
      {props.fields.map((field, i) => (
        <div key={i}>
          {renderNode(field)}  {/* 渲染子节点 */}
        </div>
      ))}
      <button type="submit">{props.onSubmit || '提交'}</button>
    </form>
  )
});
```

**关键点**：
- 使用`z.array(ChildComponent.ref)`定义子组件数组
- 在React渲染器中使用`renderNode(child)`渲染子节点
- LLM会为每个子组件生成独立的OpenUI Lang行

---

### Union组件（接受多种子组件类型）

**概念**：使用`z.union()`接受多种类型的子组件

**示例**：
```typescript
const TextBlock = defineComponent({
  name: 'TextBlock',
  props: z.object({
    text: z.string()
  }),
  description: '文本块',
  component: ({ props }) => <p>{props.text}</p>
});

const CalloutBlock = defineComponent({
  name: 'CalloutBlock',
  props: z.object({
    message: z.string(),
    type: z.enum(['info', 'warning', 'error'])
  }),
  description: '提示块',
  component: ({ props }) => (
    <div className={`callout ${props.type}`}>
      {props.message}
    </div>
  )
});

const Container = defineComponent({
  name: 'Container',
  props: z.object({
    children: z.union([
      TextBlock.ref,    // 可以是TextBlock
      CalloutBlock.ref  // 或CalloutBlock
    ])
  }),
  description: '容器组件',
  component: ({ props, renderNode }) => (
    <div className="container">
      {renderNode(props.children)}
    </div>
  )
});
```

---

## System Prompt生成

### 方法1：CLI生成（推荐）

**命令**：
```bash
# 默认输出到控制台
npx @openuidev/cli@latest generate ./src/library.ts

# 输出到文件
npx @openuidev/cli@latest generate ./src/library.ts --out system-prompt.txt

# 输出JSON Schema
npx @openuidev/cli@latest generate ./src/library.ts --json-schema
```

**说明**：
- CLI自动检测导出的`PromptOptions`
- 生成的System Prompt包含：
  - OpenUI Lang语法规则
  - 所有组件的签名（name + props）
  - 内置函数（@Count、@Filter等）
  - 使用示例和规则

---

### 方法2：程序化生成（动态场景）

**使用generatePrompt**：
```typescript
import { generatePrompt } from '@openuidev/lang-core';

const systemPrompt = generatePrompt(myLibrary, {
  toolCalls: true,      // 启用Query()、Mutation()、@Run
  bindings: true,       // 启用$variables、@Set、@Reset
  editMode: false,      // 增量编辑（默认false）
  inlineMode: false,    // 文本+代码响应（默认false）
  tools: [              // 工具定义
    {
      name: 'getWeather',
      description: '获取天气信息',
      parameters: z.object({ city: z.string() })
    }
  ],
  examples: [           // 使用示例
    'root = Form([nameField, emailField])'
  ]
});
```

**适用场景**：
- 后端需要动态生成Prompt
- 不同请求不同的工具或前缀
- 根据用户权限或功能开关调整Prompt

---

## 内置Library

OpenUI提供两个预定义Library：

### 1. openuiLibrary

**导出**：
```typescript
import { openuiLibrary } from '@openuidev/react-ui';
```

**特点**：
- Root组件：`Stack`（堆栈布局）
- 用途：独立渲染、Playground、非聊天界面
- 包含组件：Button、Card、Form、Table、Charts等

---

### 2. openuiChatLibrary

**导出**：
```typescript
import { openuiChatLibrary } from '@openuidev/react-ui/genui-lib';
```

**特点**：
- Root组件：`Card`（卡片布局）
- 用途：聊天界面
- 特殊组件：
  - `FollowUpBlock`（后续操作提示）
  - `ListBlock`（列表展示）
  - `SectionBlock`（分段展示）

**示例**：
```typescript
import { Renderer } from '@openuidev/react-lang';
import { openuiChatLibrary } from '@openuidev/react-ui/genui-lib';

<Renderer
  response={openUILangString}
  library={openuiChatLibrary}
  isStreaming={isLoading}
  onAction={handleAction}
/>
```

---

## OpenUI Lang语法示例

**生成的OpenUI Lang代码**：
```typescript
root = Stack([welcomeCard])
welcomeCard = MyCard([welcomeHeader, welcomeBody])
welcomeHeader = CardHeader("Welcome", "Get started")
signupForm = Form("signup", [nameField, emailField], actions)
```

**说明**：
- `root`是入口点（必须定义）
- 每行是一个组件调用
- 格式：`变量名 = 组件名([参数列表])`
- 参数顺序对应Zod schema的字段顺序

---

## 最佳实践

### 1. Schema设计原则

**保持扁平**：
```typescript
// ✅ 好的设计（扁平）
props: z.object({
  title: z.string(),
  content: z.string()
})

// ❌ 避免深层嵌套
props: z.object({
  data: z.object({
    nested: z.object({
      deeply: z.string()
    })
  })
})
```

**字段顺序有意设计**：
```typescript
props: z.object({
  // 必需字段优先
  title: z.string(),
  
  // 最具辨识度的字段放在位置0
  type: z.enum(['form', 'table', 'chart']),
  
  // 可选字段在后
  description: z.string().optional()
})
```

**说明**：OpenUI Lang中，参数按位置传递，字段顺序决定参数顺序。

---

### 2. 使用描述性组件名

```typescript
// ✅ 好的命名
'IdentityForm', 'FileUploader', 'BasicInfoForm'

// ❌ 不好的命名
'Form1', 'Uploader', 'Info'
```

---

### 3. 控制Library大小

**建议**：Library包含的组件数量不宜过多

**理由**：
- System Prompt随组件数量增长
- Token消耗增加
- LLM容易混淆相似组件

---

### 4. 提供使用示例

**在PromptOptions中添加examples**：
```typescript
const library = createLibrary([Form, Field, Button]);

const promptOptions = {
  examples: [
    'root = Form("signup", [nameField, emailField], [submitBtn])',
    'nameField = Field("姓名", "text", true)'
  ]
};
```

**说明**：示例帮助LLM学习正确的OpenUI Lang语法。

---

### 5. 组织组件分组

**在PromptOptions中添加componentGroups**：
```typescript
const promptOptions = {
  componentGroups: {
    '表单组件': {
      components: ['Form', 'Field', 'Button'],
      notes: '用于用户信息收集'
    },
    '展示组件': {
      components: ['Table', 'Chart', 'Card'],
      notes: '用于数据可视化'
    }
  }
};
```

**说明**：分组帮助LLM根据场景选择合适的组件。

---

## 辅助工具

### tagSchemaId

**作用**：为Schema添加可读名称（用于Prompt签名）

**使用**：
```typescript
import { tagSchemaId } from '@openuidev/react-lang';

const MyContainer = defineComponent({
  name: 'MyContainer',
  props: z.object({
    child: tagSchemaId(
      z.union([TextBlock.ref, CalloutBlock.ref]),
      'Block'  // Prompt中显示"Block"而不是"any"
    )
  }),
  ...
});
```

---

## 与本项目的集成

### Markdown解析器输出

**Markdown配置**：
```markdown
### 1. 身份验证
- 组件: IdentityForm
- 字段: name（姓名）、idNumber（身份证号）
- 规则: 身份证号必须是18位数字
```

**解析器生成**：
```typescript
import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';

const IdentityForm = defineComponent({
  name: 'IdentityForm',
  props: z.object({
    name: z.string().min(2),
    idNumber: z.string().regex(/^\d{18}$/)
  }),
  description: '身份验证表单',
  component: ({ props, renderNode }) => (
    <IdentityFormComponent {...props} />
  )
});
```

**构建时生成System Prompt**：
```bash
bun run scripts/build-flow-configs.ts

# 输出：generated/flow-configs/pension-application.ts
# 包含：
# - Component definitions（Zod + React）
# - Library对象
# - System Prompt（通过CLI生成）
```

---

## 总结：修正的错误认知

### 错误认知（已修正）

**之前的假设**：
- 疑虑：是否需要`defineComponent`？
- 疑虑：Library的真实结构？
- 疑虑：自定义组件注册方式？

### 正确理解（已确认）

1. **确实使用defineComponent**：
   - ✅ 官方文档确认
   - 必需字段：name、props、description、component

2. **Library的真实结构**：
   - ✅ 由`createLibrary`创建
   - 包含所有注册的组件定义
   - 提供`.prompt()`方法生成System Prompt

3. **自定义组件注册方式**：
   - ✅ 使用`defineComponent`定义组件
   - ✅ 使用`createLibrary`组装Library
   - ✅ 使用CLI生成System Prompt

### 结论

**文档中的组件定义方式正确**，无需修正。

但需要补充：
- `.ref`的使用方法（组件嵌套）
- `renderNode`的调用（渲染子节点）
- System Prompt的生成方式（CLI推荐）

---

## 相关链接

- **组件定义文档**: https://www.openui.com/docs/openui-lang/defining-components
- **System Prompts文档**: https://www.openui.com/docs/openui-lang/system-prompts
- **Overview文档**: https://www.openui.com/docs/openui-lang/overview
- **GitHub**: https://github.com/thesysdev/openui