# OpenUI文档改进任务索引

> **计划类型**: 任务拆解索引
> **创建日期**: 2026-04-21
> **修正日期**: 2026-04-21（删除对openui-notes.md的修改，符合职责边界）

---

## 计划概述

**目标**: 根据OpenUI官方文档评估结果，修复现有设计文档中的关键遗漏和错误，确保后续Phase开发符合最佳实践。

**依据文档**: OpenUI架构设计评估报告

**执行策略**: 按Phase顺序执行（CRITICAL → HIGH → MEDIUM → LOW）

---

## 评估问题分类

| 优先级 | 问题数量 | 影响范围 | Tasks覆盖 |
|--------|---------|---------|----------|
| **CRITICAL** | 2 | 组件无法渲染、完全不渲染 | Task 01-02 |
| **HIGH** | 5 | LLM输出错误、调试困难、增加开发成本 | Task 03-07 |
| **MEDIUM** | 3 | Prompt冗长、无法自定义、混淆使用场景 | Task 08-09 |
| **LOW** | 1 | 调试文档引用不充分 | Task 10 |

---

## Tasks清单（10个独立文件）

### Phase 1: CRITICAL问题修复（立即完成）

| Task ID | 文件路径 | 任务标题 | 涉及文件 |
|---------|---------|---------|---------|
| **01** | [openui-doc-task01-css-import.md](./openui-doc-task01-css-import.md) | 添加OpenUI CSS导入说明 | docs/architecture/tech-stack.md |
| **02** | [openui-doc-task02-root-component.md](./openui-doc-task02-root-component.md) | 添加root组件约束说明 | docs/architecture/tech-stack.md<br>docs/specs/markdown-config-spec.md |

---

### Phase 2: HIGH问题修复（Phase 2开发前完成）

| Task ID | 文件路径 | 任务标题 | 涉及文件 |
|---------|---------|---------|---------|
| **03** | [openui-doc-task03-openui-lang-syntax.md](./openui-doc-task03-openui-lang-syntax.md) | 修正OpenUI Lang语法理解偏差 | docs/specs/workflow.md |
| **04** | [openui-doc-task04-error-handling.md](./openui-doc-task04-error-handling.md) | 添加error处理机制说明 | docs/architecture/tech-stack.md<br>docs/specs/workflow.md |
| **05** | [openui-doc-task05-openui-library.md](./openui-doc-task05-openui-library.md) | 添加openuiChatLibrary使用说明 | docs/architecture/tech-stack.md<br>docs/superpowers/plans/phase4-openui-components.md |
| **06** | [openui-doc-task06-query-mutation.md](./openui-doc-task06-query-mutation.md) | 添加Query/Mutation集成说明 | docs/architecture/tech-stack.md<br>docs/specs/data-model.md |
| **07** | [openui-doc-task07-hook-systems.md](./openui-doc-task07-hook-systems.md) | 区分两种hook体系 | docs/architecture/tech-stack.md |

---

### Phase 3: MEDIUM问题修复（Phase 3-4开发前完成）

| Task ID | 文件路径 | 任务标题 | 涉及文件 |
|---------|---------|---------|---------|
| **08** | [openui-doc-task08-component-groups.md](./openui-doc-task08-component-groups.md) | 添加componentGroups功能说明 | docs/architecture/tech-stack.md<br>docs/specs/markdown-config-spec.md |
| **09** | [openui-doc-task09-prompt-options.md](./openui-doc-task09-prompt-options.md) | 添加PromptOptions说明 | docs/architecture/tech-stack.md<br>docs/specs/markdown-config-spec.md |

---

### Phase 4: LOW问题补充（可选）

| Task ID | 文件路径 | 任务标题 | 涉及文件 |
|---------|---------|---------|---------|
| **10** | [openui-doc-task10-troubleshooting.md](./openui-doc-task10-troubleshooting.md) | 补充troubleshooting引用到tech-stack.md | docs/architecture/tech-stack.md |

---

## 文件分配汇总

| 文件路径 | Tasks数量 | Task IDs |
|---------|----------|---------|
| **docs/architecture/tech-stack.md** | 9 | 01, 02, 04, 05, 06, 07, 08, 09, 10 |
| **docs/specs/markdown-config-spec.md** | 3 | 02, 08, 09 |
| **docs/specs/workflow.md** | 2 | 03, 04 |
| **docs/specs/data-model.md** | 1 | 06 |
| **docs/superpowers/plans/phase4-openui-components.md** | 1 | 05 |
| **docs/references/openui-notes.md** | 0 | **不修改**（保持file index职责） |

---

## 执行顺序建议

### 立即执行（Phase 1）

```bash
# 顺序执行Task 01和02（CRITICAL）
1. openui-doc-task01-css-import.md
2. openui-doc-task02-root-component.md
```

### Phase 2开发前执行（Phase 2）

```bash
# 顺序执行Task 03-07（HIGH）
3. openui-doc-task03-openui-lang-syntax.md
4. openui-doc-task04-error-handling.md
5. openui-doc-task05-openui-library.md
6. openui-doc-task06-query-mutation.md
7. openui-doc-task07-hook-systems.md
```

### Phase 3-4开发前执行（Phase 3）

```bash
# 顺序执行Task 08-09（MEDIUM）
8. openui-doc-task08-component-groups.md
9. openui-doc-task09-prompt-options.md
```

### 可选执行（Phase 4）

```bash
# 根据需要执行（LOW）
10. openui-doc-task10-troubleshooting.md
```

---

## 执行方式

### 方式1：Inline Execution（推荐）

**适用场景**: 文档更新任务（轻量级）

**执行工具**: 使用 `superpowers:executing-plans` skill

**执行流程**:
1. 按Phase顺序执行所有Tasks
2. 每Phase完成后checkpoint验证
3. 使用Read工具验证文档内容
4. 检查markdown格式正确性

**优点**:
- 批量执行，效率高
- 减少上下文传递开销
- 适合文档更新任务

---

### 方式2：Subagent-Driven（不推荐）

**适用场景**: 代码实现任务（当前不适用）

**执行工具**: 使用 `superpowers:subagent-driven-development` skill

**不推荐原因**:
- 文档更新任务较轻量，不需要并行
- 增加上下文传递开销
- Task之间存在文件修改重叠（tech-stack.md）

---

## 验证方法

每个Task完成后验证：

1. **内容验证**: 使用Read工具读取修改后的文件，确认内容正确
2. **格式验证**: 检查markdown格式、代码块、引用路径
3. **引用验证**: 确认文档间引用关系正确
4. **Commit验证**: 检查commit message符合规范

---

## Review Checklist

### ✅ 符合原则

1. **Spec Coverage**: ✓ 问题覆盖完整（95%）
2. **Placeholder Scan**: ✓ 无placeholder，每个Step包含完整内容
3. **Type Consistency**: ✓ 类型签名一致
4. **职责边界**: ✓ 符合文档分层原则（openui-notes.md不修改）

### ✗ 待改进

- LOW优先级的inlineMode/editMode未覆盖（符合优先级原则，可选）

---

## 修正记录

**2026-04-21修正**:
- 删除Task 01 Step 2（原计划修改openui-notes.md）
- 修改Task 10 Files（从openui-notes.md改为tech-stack.md）
- 符合openui-notes.md职责边界：只做file index，不引用项目内部文档
- 符合文档分层原则：Reference层不引用Architecture层

---

## 预计执行时间

- **Phase 1**（CRITICAL）: 1-2小时
- **Phase 2**（HIGH）: 2-3小时
- **Phase 3**（MEDIUM）: 1-2小时
- **Phase 4**（LOW）: 0.5小时（可选）

**总计**: 4.5-7.5小时

---

## 下一步行动

选择执行方式：

1. **开始执行所有Tasks** - Inline Execution（推荐）
2. **开始执行Phase 1** - 仅执行CRITICAL Tasks（Task 01-02）
3. **开始执行Phase 2** - 仅执行HIGH Tasks（Task 03-07）
4. **暂不执行，保存索引**

---

**维护者**: Claude Agent System
**最后更新**: 2026-04-21