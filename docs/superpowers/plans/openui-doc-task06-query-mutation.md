# Task 6: 添加Query/Mutation集成说明

> **Task ID**: 06
> **Priority**: HIGH
> **Phase**: Phase 2（Phase 2开发前完成）

---

## Files to Modify

- **Modify**: `docs/architecture/tech-stack.md`（数据获取章节）
- **Modify**: `docs/specs/data-model.md`（API配合章节）

---

## Rationale

OpenUI提供Query/Mutation数据获取机制，现有设计未说明是否需要使用。

---

## Reference

- `docs/references/openui/openui-lang/specification-v05.mdx`

---

## Steps

- [ ] **Step 1: 在tech-stack.md添加Query/Mutation评估章节**

在"Vercel AI SDK"章节后，添加新章节：

```markdown
## Query/Mutation数据获取评估

### OpenUI官方数据获取机制

**官方规范**：OpenUI Lang提供Query和Mutation语句用于数据获取。

**语法格式**：

```text
// Query（读取数据）
data = Query("tool_name", {arg: value}, {rows: []}, 30)

// Mutation（写入数据）
result = Mutation("tool_name", {title: $title})
```

**官方要求**：
- Query/Mutation必须是top-level statements（不能inline）
- Renderer需要`toolProvider` prop执行工具调用
- toolProvider可以是MCP client或function map

---

### 是否使用Query/Mutation的决策

**评估结论**：当前设计**不使用**Query/Mutation，原因如下：

1. **架构设计已明确职责**：
   - OpenUI：渲染UI组件（不含数据获取逻辑）
   - Vercel AI SDK：管理LLM对话流
   - API Routes：处理业务逻辑和数据存储
   - 数据获取由API Routes和前端页面负责

2. **数据流设计已完善**：
   - Session.data存储用户输入（不需要Query读取）
   - API routes写入数据库（不需要Mutation写入）
   - 数据流转：用户输入 → Session → API → Database

3. **避免职责混淆**：
   - OpenUI Renderer职责单一：渲染组件
   - 数据获取逻辑集中在API routes
   - 符合分层架构原则（Presentation层不含数据访问）

4. **官方推荐实践**：
   - Query/Mutation用于数据密集型应用（如数据表格、实时更新）
   - 当前应用是表单流程（用户输入驱动），不适合Query/Mutation

---

### 如果未来需要Query/Mutation

**适用场景**：
- 需要LLM直接查询数据库（如："查询用户历史申请记录"）
- 需要LLM调用外部API获取数据（如："查询天气数据"）
- 需要LLM动态写入数据（如："保存草稿"）

**实现方式**（如果未来启用）：

```typescript
// toolProvider配置
<Renderer
  response={textContent}
  library={library}
  toolProvider={{
    tools: {
      "query-application-history": async ({ userId }) => {
        const history = await prisma.application.findMany({
          where: { userId }
        });
        return { rows: history };
      },
      "save-draft": async ({ data }) => {
        await prisma.session.update({
          where: { id: sessionId },
          data: { draftData: data }
        });
        return { success: true };
      }
    }
  }}
/>
```

**当前决策**：Phase 1-8不使用Query/Mutation，保持架构简洁。

**相关文档**：`docs/references/openui/openui-lang/specification-v05.mdx`
```

- [ ] **Step 2: 在data-model.md添加API Routes与数据获取说明**

在"数据流转"章节后，添加：

```markdown
### 数据获取职责明确

**设计原则**：OpenUI Renderer不负责数据获取，由API Routes和前端页面负责。

**职责分配**：

| 层级 | 数据职责 | 不负责 |
|------|---------|--------|
| **OpenUI Renderer** | 渲染UI组件 | ✗ 数据获取、数据存储 |
| **Vercel AI SDK** | LLM对话管理 | ✗ 数据访问 |
| **API Routes** | 业务逻辑、数据存储 | ✗ UI渲染 |
| **前端页面** | 页面状态、数据展示 | ✗ LLM调用 |

**数据流转路径**：

```
用户输入（UI）
  ↓
onAction回调（前端）
  ↓
API route: /api/flow/[flowId]/submit
  ↓
Session.data存储
  ↓
Database写入（Prisma）
```

**不使用OpenUI Query/Mutation的原因**：
- 避免Renderer职责过重（渲染+数据获取）
- 数据逻辑集中在API routes（便于测试和维护）
- 符合分层架构原则（Presentation层不含数据访问）

详见：`docs/architecture/tech-stack.md` → "Query/Mutation数据获取评估"
```

- [ ] **Step 3: Commit文档更新**

```bash
git add docs/architecture/tech-stack.md docs/specs/data-model.md
git commit -m "docs: add Query/Mutation evaluation and decision

- Add Query/Mutation syntax explanation in tech-stack.md
- Document decision: not use Query/Mutation in Phase 1-8
- Explain architecture rationale (separation of concerns)
- Provide future implementation example if needed
- Add data fetching responsibility table in data-model.md
- Based on official docs: openui-lang/specification-v05.mdx

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification

使用Read工具验证：
1. `docs/architecture/tech-stack.md`：检查是否添加了"Query/Mutation数据获取评估"章节
2. `docs/specs/data-model.md`：检查是否添加了"数据获取职责明确"章节
3. 验证决策说明和架构原理正确性
4. 确认职责分配表格完整

---

## Parent Plan

此Task属于计划：`docs/superpowers/plans/openui-doc-improvements-index.md`