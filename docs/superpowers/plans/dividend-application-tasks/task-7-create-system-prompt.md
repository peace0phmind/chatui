# Task 7: 创建System Prompt

**Task类型：** System Prompt定义
**对照文档：** `/Users/mind/zdjx/GuoMinPension/ApiGateway/docs/业务/红利领取/用户旅程/overview.md`

---

## 一、任务定义

**目标：** 创建LLM System Prompt，描述完整流程、Form定义、接口契约

**文件路径：**
- Create: `generated/flow-configs/dividend-application-prompt.ts`

---

## 二、对照文档关键章节

**用户旅程概览文档关键内容：**

**流程节点：**
- 信息录入 → 收付费信息 → 信息确认 → 身份识别 → 申请结果

**分支场景：**
- 万能账户跳过payInfo场景（getType=6）

**决策点：**
- 规则校验决策点（checkStatus分支）
- 身份认证方式决策点（method数组）
- 提交结果决策点（edorStatus）

---

## 三、流程顺序冲突检查

### ✅ 无冲突项

| 检查项 | 文档定义 | Prompt实现 | 验证结果 |
|-------|---------|----------|---------|
| 流程起点说明 | 保单列表入口触发LB节点校验 | Prompt说明入口流程 | ✅ 正确 |
| Form合并描述 | InfoInputForm合并三个功能 | Prompt描述合并Form | ✅ 正确 |
| 分支处理 | getType=2→BankInfoForm，getType=6→跳过 | Prompt描述分支逻辑 | ✅ 正确 |
| ResultPage描述 | 申请结果页面 | Prompt描述ResultPage | ✅ 正确 |

---

## 四、关键修正点

**字典编码映射必须在Prompt中说明：**

```
领取方式字典映射：
- 前端Picker显示："银行卡"/"万能账户"（前端字典码）
- 提交接口使用：getType="2"/"6"（后端接口码）
- 映射规则：前端"银行卡"→后端"2"，前端"万能账户"→后端"6"
```

---

## 五、实施步骤

### Step 1: 创建System Prompt文件

核心内容：
- ✅ 流程起点说明（保单列表入口→LB节点校验→跳转信息录入页）
- ✅ InfoInputForm合并Form描述
- ✅ 字典编码映射规则说明
- ✅ 分支处理逻辑描述
- ✅ ResultPage新增描述

（详细Prompt内容参见计划文档Task 7）

---

### Step 2: 验证Prompt完整性

关键验证：
- 流程起点是否明确
- Form合并是否描述
- 字典映射是否说明
- ResultPage是否描述

---

## 六、总结

**✅ 流程起点明确：** Prompt说明保单列表入口不属于当前skill范围
**✅ Form合并描述：** Prompt明确InfoInputForm包含三个功能模块
**✅ 字典映射说明：** Prompt明确前端→后端编码映射规则
**✅ ResultPage描述：** Prompt描述申请结果页面功能

---

**最后更新时间：** 2026-04-23
**文档版本：** v1.0.0
