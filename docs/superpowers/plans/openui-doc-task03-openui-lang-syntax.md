# Task 3: 修正OpenUI Lang语法理解偏差

> **Task ID**: 03
> **Priority**: HIGH
> **Phase**: Phase 2（Phase 2开发前完成）

---

## Files to Modify

- **Modify**: `docs/specs/workflow.md`（LLM输出示例章节）

---

## Rationale

现有示例使用错误的XML风格语法，需修正为官方assignment statement语法。

---

## Reference

- `docs/references/openui/openui-lang/specification-v05.mdx`

---

## Steps

- [ ] **Step 1: 在workflow.md添加OpenUI Lang语法说明章节**

在"工作流程设计"章节前，添加新章节：

```markdown
## OpenUI Lang语法规范

**官方定义**：OpenUI Lang是assignment statements（赋值语句），不是XML/HTML标签。

**语法格式**：

```text
identifier = Expression
```

**核心规则**（来自官方specification-v05.mdx）：
- 每行一个statement（赋值语句）
- 使用positional arguments（位置参数），不支持命名参数
- 必须定义root statement作为入口
- 组件调用格式：`ComponentName([arg1, arg2, ...])`

**正确示例**：

```text
// OpenUI Lang正确语法（赋值语句风格）
root = Stack([titleSection, formSection])
titleSection = TextContent("养老金申请", "large-heavy")
formSection = Card([identityForm, basicInfoForm])
identityForm = IdentityForm([nameField, idField])
nameField = FormControl("姓名", Input($name))
idField = FormControl("身份证号", Input($idNumber))
```

**错误示例（常见误解）**：

```xml
<!-- ✗ 错误：这是XML/HTML风格，不是OpenUI Lang -->
<IdentityForm>
  <Field name="name" label="姓名" required />
  <Field name="idNumber" label="身份证号" />
</IdentityForm>
```

**语法要点对比**：

| OpenUI Lang特性 | XML/HTML风格 | 正确性 |
|----------------|-------------|--------|
| 每行一个statement | 标签嵌套 | OpenUI Lang正确 |
| Positional arguments | Named attributes | OpenUI Lang正确 |
| `root = Stack([...])` | `<Stack>...</Stack>` | OpenUI Lang正确 |
| `FormControl("姓名", Input($name))` | `<Field label="姓名">` | OpenUI Lang正确 |

**相关文档**：
- `docs/references/openui/openui-lang/specification-v05.mdx`（完整语法规范）
- `docs/references/openui/openui-lang/renderer.mdx`（Renderer解析原理）
```

- [ ] **Step 2: 修正workflow.md中所有LLM输出示例**

找到"用户对话流程"章节的"LLM输出"部分，修正示例：

**修正前（错误）**：
```markdown
### LLM输出（生成OpenUI Lang）

LLM接收用户消息后，输出OpenUI Lang代码：

```xml
<IdentityForm>
  <Field name="name" label="姓名" required />
  <Field name="idNumber" label="身份证号" pattern="\d{18}" />
</IdentityForm>
```
```

**修正后（正确）**：
```markdown
### LLM输出（生成OpenUI Lang）

LLM接收用户消息后，输出OpenUI Lang代码（assignment statements格式）：

```text
root = IdentityForm([nameField, idNumberField])
nameField = FormControl("姓名", Input($name))
idNumberField = FormControl("身份证号", Input($idNumber), {pattern: "\\d{18}"})
```

**输出特点**：
- 每行一个赋值语句：`identifier = Expression`
- 使用root statement作为入口：`root = ...`
- 组件调用使用位置参数：`FormControl("姓名", Input($name))`
- Props使用对象字面量：`{pattern: "\\d{18}"}`

**注意**：这是OpenUI Lang标准语法，不是XML标签。详见"OpenUI Lang语法规范"章节。
```

- [ ] **Step 3: 修正数据流转章节的OpenUI Lang示例**

在"数据流转与状态管理"章节，修正OpenUI Lang示例：

```markdown
### OpenUI Lang数据绑定

**用户输入绑定**：

```text
root = IdentityForm([nameInput, idInput])
nameInput = Input($name)        # ← $name绑定到用户输入变量
idInput = Input($idNumber)      # ← $idNumber绑定到用户输入变量
```

**变量作用域**：
- `$`符号表示用户输入变量
- Renderer自动提取变量值，通过`onAction`回调返回
- API收到用户提交后，将变量值存储到Session.data
```

- [ ] **Step 4: Commit文档更新**

```bash
git add docs/specs/workflow.md
git commit -m "docs: fix OpenUI Lang syntax examples in workflow.md

- Add OpenUI Lang syntax specification chapter
- Correct all LLM output examples from XML-style to assignment statements
- Fix data binding examples with correct syntax
- Explain root statement and positional arguments
- Based on official spec: openui-lang/specification-v05.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证`docs/specs/workflow.md`：
1. 检查是否添加了"OpenUI Lang语法规范"章节
2. 验证所有LLM输出示例已修正为assignment statements格式
3. 确认数据绑定示例语法正确
4. 检查markdown格式正确性

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`