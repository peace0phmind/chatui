# Task 9: 添加PromptOptions说明

> **Task ID**: 09
> **Priority**: MEDIUM
> **Phase**: Phase 3（Phase 3-4开发前完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（System Prompt生成章节）
- **Modify**: `docs/specs/markdown-config-spec.md`（Markdown元信息章节）

---

## Rationale

PromptOptions允许自定义Prompt生成，添加业务特定规则和示例。

---

## Reference

- `docs/references/openui/openui-lang/defining-components.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md的System Prompt生成章节添加PromptOptions说明**

在"System Prompt生成策略"章节，扩展PromptOptions说明：

```markdown
### PromptOptions自定义

**官方API**：PromptOptions用于自定义System Prompt生成。

**完整API签名**：

```typescript
import type { PromptOptions } from "@openuidev/react-lang";

const options: PromptOptions = {
  preamble: "You are an assistant that outputs only OpenUI Lang.",  // 前言
  additionalRules: [                                                 // 额外规则
    "Always use Card as the root for chat responses.",
    "NEVER nest Form inside Form.",
    "Use TextContent for instructions before forms.",
  ],
  examples: [                                                        // 使用示例
    `root = Stack([title, form])
title = TextContent("养老金申请", "large-heavy")
form = IdentityForm([nameField])
nameField = FormControl("姓名", Input($name))`,
  ],
};

const systemPrompt = library.prompt(options);
```

**PromptOptions字段**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `preamble` | `string` | Prompt开头的前言（定义LLM角色） |
| `additionalRules` | `string[]` | 额外规则（业务特定约束） |
| `examples` | `string[]` | OpenUI Lang示例（引导LLM输出格式） |

**生成的Prompt结构**：

```text
{preamble}

# Components
{componentGroups生成的组件说明}

# Rules
{defaultRules}
{additionalRules}

# Examples
{examples}
```

**使用场景**：
- 添加业务特定规则（如"使用TextContent提供表单说明"）
- 提供OpenUI Lang示例（引导LLM正确输出格式）
- 定义LLM角色（如"养老金申请助手"）

**相关文档**：`docs/references/openui/openui-lang/defining-components.mdx`
```

- [ ] **Step 2: 在markdown-config-spec.md添加PromptOptions配置**

在"Markdown元信息"章节，添加：

```markdown
### PromptOptions配置（可选）

**字段名**：`promptOptions`

**说明**：自定义System Prompt生成，添加业务特定规则和示例。

**配置示例**：

```markdown
---
flowId: pension-application
flowName: 养老金申请流程
rootComponent: Stack
promptOptions:
  preamble: "你是养老金申请助手，只输出OpenUI Lang代码。"
  additionalRules:
    - Always use TextContent to explain form requirements
    - Use Card for each form section
    - Never ask for sensitive information twice
  examples:
    - |
      root = Stack([title, instruction, form])
      title = TextContent("养老金申请", "large-heavy")
      instruction = TextContent("请填写以下信息", "medium")
      form = IdentityForm([nameField])
      nameField = FormControl("姓名", Input($name))
---
```

**Markdown解析器职责**：
- 提取promptOptions元信息
- 转换为PromptOptions对象
- 传递给library.prompt(options)生成System Prompt

**如果不配置promptOptions**：
- 使用默认preamble："You are an assistant..."
- 使用默认rules（OpenUI官方规则）
- 无examples（可能影响LLM输出质量）

**最佳实践**：
- preamble定义明确的LLM角色（业务场景）
- additionalRules添加关键约束（如"Never ask twice"）
- examples提供至少1-2个完整示例（引导输出格式）

**相关文档**：`docs/architecture/tech-stack.md` → "PromptOptions自定义"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/markdown-config-spec.md
git commit -m "docs: add PromptOptions configuration documentation

- Add PromptOptions API in tech-stack.md System Prompt section
- Document preamble, additionalRules, examples fields
- Provide PromptOptions config in markdown-config-spec.md
- Document parser responsibility to extract options
- Add best practices for preamble and examples
- Based on official docs: openui-lang/defining-components.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证：
1. `docs/architecture/tech-stack.md`：检查是否添加了"PromptOptions自定义"章节
2. `docs/specs/markdown-config-spec.md`：检查是否添加了"PromptOptions配置"说明
3. 验证API签名和字段表格正确性
4. 确认Markdown解析器职责说明完整

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`