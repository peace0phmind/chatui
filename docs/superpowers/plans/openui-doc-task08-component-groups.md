# Task 8: 添加componentGroups功能说明

> **Task ID**: 08
> **Priority**: MEDIUM
> **Phase**: Phase 3（Phase 3-4开发前完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（createLibrary章节）
- **Modify**: `docs/specs/markdown-config-spec.md`（Markdown元信息章节）

---

## Rationale

componentGroups优化Prompt生成，帮助LLM快速定位组件，现有设计未提及。

---

## Reference

- `docs/references/openui/openui-lang/defining-components.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md的createLibrary章节添加componentGroups说明**

在"root字段约束"章节后，添加：

```markdown
### componentGroups（Prompt优化）

**官方功能**：将组件分组，生成结构化System Prompt。

**官方优势**：
- "organize the generated system prompt into named sections"
- "helps the LLM locate relevant components quickly"
- "notes provide usage hints and constraints"

**配置示例**：

```typescript
const myLibrary = createLibrary({
  root: "Stack",
  components: [
    Stack,
    Card,
    TextContent,
    IdentityForm,
    FileUploader,
    FormControl,
    Input,
    Button,
  ],
  componentGroups: [
    {
      name: "Layout",
      components: ["Stack", "Card"],
      notes: [
        "- Use Stack for vertical layout",
        "- Use Card for section containers",
      ]
    },
    {
      name: "Forms",
      components: ["IdentityForm", "FormControl", "Input", "Button"],
      notes: [
        "- Define EACH FormControl as its own reference for progressive streaming.",
        "- NEVER nest Form inside Form.",
        "- Use Button for form submission."
      ]
    },
    {
      name: "Content",
      components: ["TextContent"],
      notes: [
        "- Use TextContent for headings and instructions",
      ]
    },
    {
      name: "Upload",
      components: ["FileUploader"],
      notes: [
        "- Use FileUploader for document uploads",
        "- Supported formats: PDF, JPG, PNG",
      ]
    }
  ],
});
```

**生成的Prompt效果**（结构化）：

```text
# Layout Components

Available: Stack, Card

Rules:
- Use Stack for vertical layout
- Use Card for section containers

# Forms Components

Available: IdentityForm, FormControl, Input, Button

Rules:
- Define EACH FormControl as its own reference for progressive streaming.
- NEVER nest Form inside Form.
- Use Button for form submission.

... (other groups)
```

**notes字段重要性**：
- 提供使用约束（如"NEVER nest Form inside Form"）
- 提示最佳实践（如"EACH FormControl as its own reference"）
- 减少LLM输出错误（通过明确约束）

**相关文档**：`docs/references/openui/openui-lang/defining-components.mdx`
```

- [ ] **Step 2: 在markdown-config-spec.md添加componentGroups配置说明**

在"Markdown元信息"章节，添加：

```markdown
### componentGroups配置（可选）

**字段名**：`componentGroups`

**说明**：定义组件分组，优化System Prompt结构。

**配置示例**：

```markdown
---
flowId: pension-application
flowName: 养老金申请流程
rootComponent: Stack
componentGroups:
  Layout:
    components: [Stack, Card]
    notes:
      - Use Stack for vertical layout
      - Use Card for section containers
  Forms:
    components: [IdentityForm, FormControl, Input, Button]
    notes:
      - Define EACH FormControl as its own reference
      - NEVER nest Form inside Form
---
```

**Markdown解析器职责**：
- 提取componentGroups元信息
- 转换为createLibrary的componentGroups参数
- 生成结构化Prompt（按分组组织）

**如果不配置componentGroups**：
- Prompt生成时组件列表扁平化（无分组）
- LLM可能难以快速定位相关组件
- 缺少使用约束提示（可能输出错误嵌套）

**最佳实践**：
- 至少定义3-4个分组（Layout、Forms、Content、Upload）
- 每个分组添加notes（使用约束和最佳实践）
- 组件数量较多时必须使用componentGroups（超过10个组件）

**相关文档**：`docs/architecture/tech-stack.md` → "componentGroups"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/markdown-config-spec.md
git commit -m "docs: add componentGroups configuration documentation

- Add componentGroups explanation in tech-stack.md
- Document benefits: structured prompt, quick component location
- Provide example with Layout, Forms, Content, Upload groups
- Add componentGroups config in markdown-config-spec.md
- Document parser responsibility to generate groups
- Based on official docs: openui-lang/defining-components.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证：
1. `docs/architecture/tech-stack.md`：检查是否添加了"componentGroups"章节
2. `docs/specs/markdown-config-spec.md`：检查是否添加了"componentGroups配置"说明
3. 验证配置示例完整性
4. 确认Markdown解析器职责说明清晰

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`