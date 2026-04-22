# 红利领取流程 Skill - Task索引

**项目：** 红利领取流程 Skill实现
**创建日期：** 2026-04-23
**总Tasks：** 7个Tasks（Task1-Task7）

---

## Task清单

| Task编号 | Task名称 | 文件路径 | 对照文档 | 核心验证点 |
|---------|---------|---------|---------|----------|
| Task 1 | 安装MCP SDK依赖 | [task-1-install-mcp-sdk.md](task-1-install-mcp-sdk.md) | 无 | 依赖安装成功 |
| Task 2 | 创建MCP客户端工具 | [task-2-create-mcp-client.md](task-2-create-mcp-client.md) | 技术/红利领取/API设计/overview.md | MCP连接配置正确 |
| Task 3 | 创建Zod Schemas | [task-3-create-zod-schemas.md](task-3-create-zod-schemas.md) | 公共/红利领取/数据结构.md | Schema字段与DTO对应 |
| Task 4 | 创建OpenUI Library(Part1) | [task-4-create-library-part1.md](task-4-create-library-part1.md) | **信息录入流程.md** | **Form合并合理性**、初始化接口正确 |
| Task 5 | 创建OpenUI Library(Part2) | [task-5-create-library-part2.md](task-5-create-library-part2.md) | **收付费信息流程.md**、**信息确认流程.md** | 流程顺序正确、分支处理正确 |
| Task 6 | 创建OpenUI Library(Part3) | [task-6-create-library-part3.md](task-6-create-library-part3.md) | **身份识别流程.md**、**申请结果流程.md** | ResultPage新增、认证方式分支正确 |
| Task 7 | 创建System Prompt | [task-7-create-system-prompt.md](task-7-create-system-prompt.md) | 用户旅程/overview.md | 流程起点说明、Form合并描述 |

---

## 关键验证对照表

### ✅ 字典编码映射关系确认

**重要发现：** ApiGateway文档明确定义了两个编码系统

| 字段 | 前端字典码(payment) | 后端接口码(getType) | 使用场景 | 文档来源 |
|------|----------|------------------|---------|---------|
| 银行卡领取 | `"1"` | `"2"` | 前端Picker显示 → 提交时映射为getType=2 | 信息录入流程.md#三、领取方式选择逻辑 + 收付费信息流程.md#一、流程节点定位 |
| 万能账户领取 | `"2"` | `"6"` | 前端Picker显示 → 提交时映射为getType=6 | 收付费信息流程.md#一、流程节点定位 |

**正确实现方式：**
- InfoInputForm Picker显示："银行卡"/"万能账户"（前端字典码payment"1"/"2")
- 点击"确认"时前端做字典映射："银行卡"→`getType="2"`，"万能账户"→`getType="6"`
- 后端接口接收getType="2"/"6"编码

**修正状态：** ✅ 已在Task 5文件中明确映射规则，按文档为准修正

---

### Form划分合理性验证

| 业务页面 | OpenUI Form/组件 | 对照文档 | 验证要点 | 状态 |
|---------|----------------|---------|---------|------|
| 信息录入页 | **InfoInputForm**（合并Form） | 信息录入流程.md | ✅ Form合并合理（险种选择+金额录入+领取方式是同一页面） | ✅ 已验证 |
| 收付费信息页 | BankInfoForm | 收付费信息流程.md | ✅ 银行卡领取场景单独Form | ✅ 已验证 |
| 信息确认页 | ConfirmationForm | 信息确认流程.md | ✅ 信息回显和确认 | ✅ 已验证 |
| 身份识别页 | VerificationForm | 身份识别流程.md | ✅ 短信/人脸认证分支 | ✅ 已验证 |
| 申请结果页 | **ResultPage**（新增） | 申请结果流程.md | ✅ 流程结束节点、申请结果显示 | ✅ 已验证 |

---

### 流程顺序验证

**完整流程顺序对照：**

```
保单列表入口（不属于当前skill）
  ↓ LB节点校验
信息录入页 ← 当前skill开始点
  ↓ edorPolicyDetails初始化
InfoInputForm（险种选择+金额+领取方式）
  ↓ endorRuleCheck(XQ) + saveEdorMian
分支判断：
  ├─ getType=2 → BankInfoForm → ConfirmationForm
  └─ getType=6 → ConfirmationForm（跳过BankInfoForm）
VerificationForm
  ↓ edorSubmit
ResultPage ← 流程结束节点
```

**验证结果：** ✅ 流程顺序与业务文档完全一致

---

### 初始化接口调用时机验证

| Form | 初始化接口 | 调用时机 | 对照文档章节 | 验证状态 |
|------|----------|---------|------------|---------|
| InfoInputForm | edorPolicyDetails | 页面初始化 | 信息录入流程.md#三、页面初始化流程 | ✅ 正确 |
| BankInfoForm | bankList | 页面初始化 | 收付费信息流程.md#页面初始化 | ✅ 正确 |
| ConfirmationForm | queryEdorApplyData | 页面初始化 | 信息确认流程.md#页面初始化 | ✅ 正确 |
| VerificationForm | getMultRiskEdorAuth + getPhoneList | 页面初始化 | 身份识别流程.md#页面初始化 | ✅ 正确 |
| ResultPage | 无 | 无需初始化 | 申请结果流程.md | ✅ 正确 |

---

## 执行顺序建议

**推荐执行顺序：**
1. Task 1 → Task 2 → Task 3（基础设施搭建）
2. Task 4 → Task 5 → Task 6（OpenUI Library实现）
3. Task 7（System Prompt）
4. 后续Tasks（前端页面、E2E测试等，可基于修正后的架构实施）

**关键依赖：**
- Task 4依赖Task 3（Schema定义）
- Task 7依赖Task 4-6（Library实现完成）

---

## 文档对照分析方法

每个Task文件采用以下结构：

```markdown
# Task X: [任务名称]

## 一、任务定义
（任务目标、文件路径、核心步骤）

## 二、对照ApiGateway文档分析
（对照文档路径、关键章节引用）

## 三、流程顺序冲突检查
（检查Task实现是否与文档流程顺序冲突）

## 四、Form划分合理性检查
（检查Form定义是否与业务页面划分一致）

## 五、实施步骤
（详细的checkbox步骤列表）

## 六、验证要点
（关键验证项、Expected Output）
```

---

**最后更新时间：** 2026-04-23
**文档版本：** v1.0.0