# Task 10: 补充troubleshooting引用到tech-stack.md

> **Task ID**: 10
> **Priority**: LOW
> **Phase**: Phase 4（可选，根据需要执行）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（附录章节）

---

## Rationale

将常见调试问题引用添加到架构文档，便于开发者快速定位问题。

---

## Reference

- `docs/references/openui/openui-lang/troubleshooting.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md添加常见问题章节**

在文档末尾添加新章节"常见问题与调试指南"：

```markdown
## 常见问题与调试指南

**详细文档**：`docs/references/openui/openui-lang/troubleshooting.mdx`

### 常见问题速查

| 问题 | 原因 | 解决方案 |
|------|------|---------|
| **"Component was defined with a Zod 3 schema"** | Zod版本不兼容 | 使用`import { z } from "zod/v4"` |
| **"Extra arguments being dropped"** | 位置参数超限 | 检查组件props定义是否匹配 |
| **"Component not appearing"** | 组件未注册或props错误 | 检查library是否包含该组件 |
| **"Count(arr) doesn't work"** | OpenUI Lang不支持Count | 使用JavaScript计数逻辑 |
| **"Nothing renders"** | 缺少root statement | 确保`root = Component(...)`存在 |
| **"Styles not loading"** | CSS未导入 | 导入`@openuidev/react-ui/components.css` |
| **"Parse failed"** | OpenUI Lang语法错误 | 检查语法是否符合specification-v05 |

### 调试流程

1. 查看Renderer.onError回调返回的错误信息
2. 对照troubleshooting文档定位问题
3. 检查OpenUI Lang语法是否符合规范
4. 验证组件props定义是否匹配调用参数
5. 确认CSS和root配置正确

**相关文档**：`docs/references/openui/openui-lang/troubleshooting.mdx`
```

- [ ] **Step 2: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md
git commit -m "docs: add troubleshooting FAQ in tech-stack.md

- Add common issues table with causes and solutions
- Link to official troubleshooting.mdx
- Add debugging process flow
- Cover Zod version, parse errors, render failures
- Based on official docs: openui-lang/troubleshooting.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证：
1. `docs/architecture/tech-stack.md`：检查是否添加了"常见问题与调试指南"章节
2. 验证常见问题表格完整性
3. 确认调试流程步骤清晰
4. 检查文档引用路径正确

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`