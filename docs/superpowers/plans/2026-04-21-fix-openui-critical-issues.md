# OpenUI层CRITICAL问题修复实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal**: 修复OpenUI层实现的3个CRITICAL问题：CSS导入缺失、root字段缺失、System Prompt语法错误，确保OpenUI组件能正确渲染。

**Architecture**: 直接修复代码文件中的问题，无需重构架构。按优先级顺序修复3个问题，每个问题独立修复并commit。

**Tech Stack**: OpenUI (@openuidev/react-lang, @openuidev/react-ui), TypeScript, Next.js 16.2.4

---

## 问题概述

### 评估来源

基于OpenUI官方文档评估报告（2026-04-21），发现以下CRITICAL问题：

| 问题 | 影响 | 文件 |
|------|------|------|
| **1. CSS导入缺失** | OpenUI组件样式丢失、布局异常 | app/layout.tsx |
| **2. root字段缺失** | UI完全不渲染 | generated/flow-configs/pension-application-library.tsx<br>lib/openui-generator.ts |
| **3. System Prompt语法错误** | LLM输出错误格式、解析失败 | lib/openui-generator.ts |

### 文档依据

- OpenUI官方文档：`docs/references/openui/chat/installation.mdx`
- OpenUI官方文档：`docs/references/openui/openui-lang/defining-components.mdx`
- OpenUI官方文档：`docs/references/openui/openui-lang/specification-v05.mdx`
- 项目文档：`docs/architecture/tech-stack.md`（已更新）

---

## Task 1: 修复CSS导入缺失

**Files:**
- Modify: `app/layout.tsx:3`

**Rationale**: OpenUI官方要求必须导入CSS文件，否则组件无法正确渲染。官方说明："These imports give you the default chat layout styling and theme tokens."

**Impact**: 如果缺少CSS导入，OpenUI组件（Card、FormControl、Input、Button等）可能无法正确显示样式，导致布局混乱或组件不可见。

---

- [ ] **Step 1: 添加OpenUI CSS导入**

修改 `app/layout.tsx` 第3行，添加OpenUI CSS导入：

**修改前**：
```tsx
import "./globals.css";
```

**修改后**：
```tsx
import "@openuidev/react-ui/components.css";  // OpenUI组件样式
import "@openuidev/react-ui/styles/index.css"; // OpenUI主题样式
import "./globals.css";                       // 项目自定义样式（保留）
```

**注意事项**：
- 导入顺序：先OpenUI CSS，后项目CSS（确保项目样式可覆盖）
- components.css：组件基础样式（布局、间距）
- styles/index.css：主题系统（颜色、字体、暗色模式）

---

- [ ] **Step 2: 验证修改正确性**

使用Read工具读取修改后的文件，确认：
- CSS导入顺序正确
- 导入路径正确
- globals.css保留

---

- [ ] **Step 3: Commit修复**

```bash
git add app/layout.tsx
git commit -m "fix: add OpenUI CSS imports to root layout

- Add @openuidev/react-ui/components.css import
- Add @openuidev/react-ui/styles/index.css import
- Ensure correct import order: OpenUI CSS before project CSS
- Fixes CRITICAL issue: components not rendering correctly

Based on official docs: openui/chat/installation.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Task 2: 修复root字段缺失

**Files:**
- Modify: `generated/flow-configs/pension-application-library.tsx:105-112`
- Modify: `lib/openui-generator.ts:74-86, 208-217`

**Rationale**: OpenUI官方规范："root字段指定LLM必须使用的入口组件，缺失会导致完全不渲染"。官方警告："If missing, nothing renders"。

**Impact**: 如果root字段缺失，Renderer解析OpenUI Lang时无法找到渲染入口，导致UI完全不显示。

---

### Sub-Task 2.1: 修复已生成的Library文件

- [ ] **Step 1: 添加root字段到pension-application-library.tsx**

修改 `generated/flow-configs/pension-application-library.tsx` 第105-112行：

**修改前**：
```tsx
export const PensionApplicationLibrary = createLibrary({
  components: [
    IdentityFormDef,
    BasicInfoFormDef,
    FileUploaderDef,
    SpecialReviewFormDef,
  ]
});
```

**修改后**：
```tsx
export const PensionApplicationLibrary = createLibrary({
  root: "Card",  // ← 添加root字段，指定Card作为入口组件
  components: [
    IdentityFormDef,
    BasicInfoFormDef,
    FileUploaderDef,
    SpecialReviewFormDef,
  ]
});
```

**root字段原理**：
- Prompt告诉LLM："every program must define root = Card(...)"
- LLM输出必须以 `root = Card([...])` 开头
- Renderer解析时查找root statement作为渲染入口
- Card是容器组件，可包含多个子组件（支持复合UI）

---

- [ ] **Step 2: 验证修改正确性**

使用Read工具读取修改后的文件，确认：
- root字段已添加
- root值为"Card"（容器组件）
- components数组保持不变

---

### Sub-Task 2.2: 修复Library生成器

- [ ] **Step 3: 更新generateFlowLibrary函数添加root字段**

修改 `lib/openui-generator.ts` 第74-86行：

**修改前**：
```typescript
export function generateFlowLibrary(flowConfig: FlowConfig): Library {
  // 为每个节点生成component definition
  const components = flowConfig.nodes.map(node => {
    return generateComponentDefinition(node);
  });

  // 创建Library（createLibrary需要对象格式）
  const library = createLibrary({
    components: components
  });

  return library;
}
```

**修改后**：
```typescript
export function generateFlowLibrary(flowConfig: FlowConfig): Library {
  // 为每个节点生成component definition
  const components = flowConfig.nodes.map(node => {
    return generateComponentDefinition(node);
  });

  // 创建Library（createLibrary需要对象格式）
  const library = createLibrary({
    root: "Card",  // ← 添加root字段，默认使用Card作为入口
    components: components
  });

  return library;
}
```

---

- [ ] **Step 4: 更新exportLibraryAsCode函数生成root字段**

修改 `lib/openui-generator.ts` 第208-217行：

**修改前**：
```typescript
// 导出Library
code += `export const ${libraryName} = createLibrary({\n`;
code += `  components: [\n`;
for (const node of flowConfig.nodes) {
  if (node.fields.length > 0) {
    code += `    ${node.component}Def,\n`;
  }
}
code += `  ]\n`;
code += `});\n`;
```

**修改后**：
```typescript
// 导出Library
code += `export const ${libraryName} = createLibrary({\n`;
code += `  root: "Card",  // ← 添加root字段\n`;
code += `  components: [\n`;
for (const node of flowConfig.nodes) {
  if (node.fields.length > 0) {
    code += `    ${node.component}Def,\n`;
  }
}
code += `  ]\n`;
code += `});\n`;
```

---

- [ ] **Step 5: 验证修改正确性**

使用Read工具读取修改后的文件，确认：
- generateFlowLibrary函数已添加root字段
- exportLibraryAsCode函数已生成root字段
- 两处修改一致（都使用"Card"）

---

- [ ] **Step 6: Commit修复**

```bash
git add generated/flow-configs/pension-application-library.tsx lib/openui-generator.ts
git commit -m "fix: add root field to OpenUI Library configuration

- Add root: \"Card\" to PensionApplicationLibrary
- Update generateFlowLibrary to include root field
- Update exportLibraryAsCode to generate root field in code output
- Fixes CRITICAL issue: UI not rendering at all without root field

Based on official docs: openui-lang/defining-components.mdx
Official warning: \"If missing, nothing renders\"

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Task 3: 修复System Prompt语法错误

**Files:**
- Modify: `lib/openui-generator.ts:94-141`

**Rationale**: OpenUI官方规范：OpenUI Lang是assignment statements（赋值语句），不是XML/HTML标签。当前Prompt使用错误的XML风格语法，会导致LLM输出错误格式。

**Impact**: 如果System Prompt使用错误的语法描述，LLM可能输出XML风格的OpenUI Lang，导致Renderer解析失败。

---

- [ ] **Step 1: 替换generateSystemPrompt中的语法说明**

修改 `lib/openui-generator.ts` 第94-141行，替换System Prompt生成逻辑：

**修改前**（错误）：
```typescript
export function generateSystemPrompt(
  flowConfig: FlowConfig,
  library: Library
): string {
  // 简化版本：只列出组件名称和描述
  const componentSignatures = Object.values(library.components).map(comp => {
    return `- **${comp.name}**: ${comp.description}`;
  }).join('\n');

  // 构建简单的System Prompt（包含OpenUI Lang语法说明）
  const systemPrompt = `
你是一个业务流程助手，帮助用户完成${flowConfig.name}。

## OpenUI Lang语法说明

你必须使用OpenUI Lang格式输出UI组件。语法是XML风格的标签：

**格式**：<ComponentName prop1="value1" prop2="value2"></ComponentName>

**示例**：
<IdentityForm name="张三" idNumber="320106195603150123"></IdentityForm>

**规则**：
1. 组件名称大写开头
2. Props用双引号
3. 必须有结束标签</ComponentName>
4. 必填字段必须提供值

## 可用组件

${componentSignatures}

## 流程节点

${flowConfig.nodes.map(node => `- ${node.nodeName} (${node.nodeId})`).join('\n')}

## 你的任务

当用户开始流程时，你应该：
1. 输出第一个节点的组件（用OpenUI Lang格式）
2. 例如：用户说"我想申请养老金"，你应该输出：
   <IdentityForm></IdentityForm>

记住：必须输出OpenUI Lang格式的组件，不要输出普通文本！
`;

  return systemPrompt;
}
```

**修改后**（正确）：
```typescript
export function generateSystemPrompt(
  flowConfig: FlowConfig,
  library: Library
): string {
  // 生成组件签名（包含props schema）
  const componentSignatures = Object.values(library.components).map(comp => {
    // 简化：只显示组件名称和描述
    return `- **${comp.name}**: ${comp.description}`;
  }).join('\n');

  // 构建System Prompt，使用正确的OpenUI Lang语法说明
  const systemPrompt = `
你是一个业务流程助手，帮助用户完成${flowConfig.name}。

## OpenUI Lang语法说明

你必须使用OpenUI Lang格式输出UI组件。语法是**赋值语句（assignment statements）**，不是XML标签。

**语法格式**：
identifier = Expression

**核心规则**：
- 每行一个statement（赋值语句）
- 使用positional arguments（位置参数），不支持命名参数
- 必须定义root statement作为入口
- 组件调用格式：ComponentName([arg1, arg2, ...])

**正确示例**：
root = Card([identityForm])
identityForm = IdentityForm({name: "张三", idNumber: "320106195603150123"})

**错误示例**（不要使用）**：
<IdentityForm name="张三" idNumber="320106195603150123"></IdentityForm>

**重要**：
- OpenUI Lang是赋值语句，不是XML标签
- 每行一个赋值：identifier = Expression
- Props使用对象字面量：{name: "value"}
- 必须以root = Component(...)开头

## 可用组件

${componentSignatures}

## 流程节点

${flowConfig.nodes.map(node => `- ${node.nodeName} (${node.nodeId})`).join('\n')}

## 你的任务

当用户开始流程时，你应该：
1. 输出第一个节点的组件（用OpenUI Lang赋值语句格式）
2. 例如：用户说"我想申请养老金"，你应该输出：
   root = Card([identityForm])
   identityForm = IdentityForm({})

记住：必须输出OpenUI Lang赋值语句格式的组件，不要输出XML标签！
`;

  return systemPrompt;
}
```

---

- [ ] **Step 2: 验证修改正确性**

使用Read工具读取修改后的文件，确认：
- System Prompt使用"赋值语句"描述
- 示例使用正确的OpenUI Lang语法（`identifier = Expression`）
- 明确标注XML风格为"错误示例"
- 包含root statement说明

---

- [ ] **Step 3: Commit修复**

```bash
git add lib/openui-generator.ts
git commit -m "fix: correct OpenUI Lang syntax in System Prompt generator

- Replace XML-style syntax with assignment statements format
- Update examples to use correct syntax: identifier = Expression
- Add explicit warning against XML/HTML style
- Document root statement requirement
- Fixes CRITICAL issue: LLM outputting wrong format

Based on official spec: openui-lang/specification-v05.mdx
OpenUI Lang is assignment statements, NOT XML tags

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification Checklist

完成所有Tasks后，验证修复效果：

### CSS导入验证
- [ ] Read `app/layout.tsx`，确认CSS导入顺序正确
- [ ] 检查import语句位置（应在文件开头）
- [ ] 确认globals.css保留（项目自定义样式）

### root字段验证
- [ ] Read `pension-application-library.tsx`，确认root字段存在
- [ ] 确认root值为"Card"
- [ ] Read `openui-generator.ts`，确认两处生成逻辑已更新

### System Prompt验证
- [ ] Read `lib/openui-generator.ts`，确认使用"赋值语句"描述
- [ ] 确认示例代码格式正确（`identifier = Expression`）
- [ ] 确认包含"错误示例"警告

---

## Testing Strategy

修复后建议进行以下测试：

### 手动测试（Phase 2准备）
1. **启动开发服务器**：`bun dev`
2. **访问流程页面**：`http://localhost:3000/flows/pension-application`
3. **检查OpenUI组件样式**：
   - Card组件是否有样式（边框、阴影）
   - FormControl组件是否正确布局
   - Input组件是否显示正常
4. **检查Console错误**：确认无CSS加载错误
5. **测试用户对话**：确认LLM输出OpenUI Lang正确格式

### 预期结果
- ✅ OpenUI组件样式正常显示
- ✅ 用户界面渲染完整（不是空白）
- ✅ LLM输出正确格式的OpenUI Lang
- ✅ Renderer成功解析LLM输出

---

## Plan Review Checklist

### 1. Spec Coverage

**评估报告要求**：
- ✓ CRITICAL问题1：CSS导入缺失 → Task 1覆盖
- ✓ CRITICAL问题2：root字段缺失 → Task 2覆盖
- ✓ CRITICAL问题3：System Prompt语法错误 → Task 3覆盖

**覆盖完整性**：100%

---

### 2. Placeholder Scan

检查计划中的placeholder：
- ✗ 无"TBD"、"TODO"、"implement later"
- ✗ 无"Add appropriate error handling"等模糊描述
- ✗ 无"Write tests for the above"等占位符
- ✗ 无"Similar to Task N"等引用
- ✓ 每个Step包含完整内容（代码、验证、commit message）

**结论**：无placeholder，符合要求。

---

### 3. Type Consistency

检查类型和签名一致性：
- ✓ Task 1: CSS导入路径一致（`@openuidev/react-ui/components.css`）
- ✓ Task 2: root字段值一致（"Card"）
- ✓ Task 3: OpenUI Lang语法格式一致（`identifier = Expression`）

**结论**：类型和签名一致，无冲突。

---

## Execution Strategy

**计划保存路径**：`docs/superpowers/plans/2026-04-21-fix-openui-critical-issues.md`

**执行方式选择**：

由于这是简单的bug修复任务（无需TDD），建议使用**Inline Execution**方式：

1. **Inline Execution（推荐）**
   - 使用superpowers:executing-plans skill
   - 按Task顺序执行（Task 1 → Task 2 → Task 3）
   - 每Task完成后验证并commit
   - 批量执行，效率高

2. **Subagent-Driven（不推荐）**
   - 每Task启动一个subagent
   - bug修复任务较轻量，不需要subagent并行
   - 增加上下文传递开销

**推荐执行方式**：Inline Execution

**执行顺序**：
- Task 1: CSS导入修复（立即执行）
- Task 2: root字段修复（立即执行）
- Task 3: System Prompt修复（立即执行）

---

**计划创建日期**：2026-04-21
**依据文档**：OpenUI层实现评估报告
**预计执行时间**：30-60分钟（3个简单bug修复）

**优先级**：CRITICAL - 必须在Phase 2开发前完成修复