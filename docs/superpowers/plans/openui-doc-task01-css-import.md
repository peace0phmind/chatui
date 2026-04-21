# Task 1: 添加OpenUI CSS导入说明

> **Task ID**: 01
> **Priority**: CRITICAL
> **Phase**: Phase 1（立即完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（OpenUI章节）

---

## Rationale

官方文档明确要求导入CSS，否则组件无法正确渲染。

---

## Reference

- `docs/references/openui/chat/installation.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md的"OpenUI（渲染层）"章节添加CSS导入子章节**

在"OpenUI（渲染层）"章节的"核心职责"部分后，添加新的子章节：

```markdown
### CSS导入配置

**官方要求**：必须在root layout导入OpenUI CSS文件，否则组件无法正确渲染。

**配置方式**：

```tsx
// app/layout.tsx (root layout)
import "@openuidev/react-ui/components.css";  // OpenUI组件样式
import "@openuidev/react-ui/styles/index.css"; // OpenUI主题样式
import "./globals.css";                       // 项目自定义样式（保留）
```

**注意事项**：
- 导入顺序：先OpenUI CSS，后项目CSS（确保项目样式可覆盖）
- components.css：组件基础样式（布局、间距）
- styles/index.css：主题系统（颜色、字体、暗色模式）

**相关文档**：`docs/references/openui/chat/installation.mdx`
```

---

- [ ] **Step 2: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md
git commit -m "docs: add OpenUI CSS import configuration in tech-stack.md

- Add CSS import section in OpenUI chapter
- Explain import order and file responsibilities
- Based on official docs: openui/chat/installation.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

- 使用Read工具验证tech-stack.md内容
- 检查markdown格式正确性
- 确认CSS导入说明位置正确

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`