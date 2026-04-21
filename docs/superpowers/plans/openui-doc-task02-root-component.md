# Task 2: 添加root组件约束说明

> **Task ID**: 02
> **Priority**: CRITICAL
> **Phase**: Phase 1（立即完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（createLibrary章节）
- **Modify**: `docs/specs/markdown-config-spec.md`（Markdown配置格式章节）

---

## Rationale

官方规范："If missing, nothing renders" - root字段必须明确定义。

---

## Reference

- `docs/references/openui/openui-lang/defining-components.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md的createLibrary章节添加root字段说明**

找到"组件注册（createLibrary）"章节，在示例代码后添加root字段说明：

```markdown
### root字段约束（CRITICAL）

**官方规范**：`root`字段指定LLM必须使用的入口组件，缺失会导致完全不渲染。

**正确配置示例**：

```typescript
// 方式1：对象形式（推荐，明确指定root）
const myLibrary = createLibrary({
  root: "Stack",  // ← LLM输出的入口组件
  components: [
    IdentityForm,
    FileUploader,
    BasicInfoForm,
  ]
});

// 方式2：数组形式（隐式root，不推荐）
const myLibrary = createLibrary([
  IdentityForm,
  FileUploader,
]); // ← 无root字段，可能导致渲染失败
```

**root字段原理**：
- Prompt告诉LLM："every program must define root = Stack(...)"
- LLM输出必须以`root = Component(...)`开头
- Renderer解析时查找root statement作为渲染入口
- **如果root缺失，Renderer无法找到渲染起点 → UI完全不显示**

**组件选择原则**：
- 使用容器组件作为root（如Stack、Card）
- 不使用单一表单组件（如IdentityForm）
- root组件应能包含多个子组件（支持复合UI）

**相关文档**：`docs/references/openui/openui-lang/defining-components.mdx`
```

---

- [ ] **Step 2: 在markdown-config-spec.md添加root组件定义要求**

在"Markdown配置格式"章节的"元信息"部分，添加root字段定义：

```markdown
### root组件定义（必填）

**字段名**：`rootComponent`

**说明**：指定流程的入口组件（LLM输出的root statement）。

**必填原因**：OpenUI官方规范要求，缺失会导致Renderer无法渲染。

**配置示例**：

```markdown
---
flowId: pension-application
flowName: 养老金申请流程
rootComponent: Stack  # ← 必填：入口组件名称
---

## Stage 1: 身份验证
...
```

**rootComponent选择规则**：
- 必须是容器组件（Stack、Card）
- 必须在组件库中已定义
- 不使用单一表单组件作为root

**错误示例**：
```markdown
---
rootComponent: IdentityForm  # ✗ 错误：单一表单无法包含子组件
---
```

**Markdown解析器职责**：
- 提取rootComponent字段
- 生成配置时包含在createLibrary的root字段
- 验证rootComponent是否在组件库中存在

**相关文档**：`docs/architecture/tech-stack.md` → "root字段约束"
```

---

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/markdown-config-spec.md
git commit -m "docs: add root component constraint documentation

- Add root field explanation in tech-stack.md createLibrary section
- Explain root field principle and component selection rules
- Add rootComponent definition in markdown-config-spec.md
- Document why root is mandatory (nothing renders if missing)
- Based on official docs: openui/defining-components.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

- 使用Read工具验证两个文件内容
- 检查markdown格式正确性
- 确认root字段说明位置正确
- 验证两个文件的引用关系正确

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`