# 红利领取流程使用说明

## 流程介绍

本流程用于指导保单持有人完成红利领取申请，通过自然对话和表单节点混合交互方式收集必要信息并完成身份验证。

### 流程特点

- **纯线性流程**：6个节点，无条件分支，所有用户经过相同步骤
- **混合交互模式**：支持快捷选项（表单）和自然语言对话并存
- **三种验证方式**：短信验证码、人脸识别、密码验证
- **Session持久化**：支持流程恢复，24小时有效期

### 流程节点

| 序号 | 节点 | 功能 |
|------|------|------|
| 1 | 欢迎与保单查询 | 选择红利领取业务，查询可领取保单 |
| 2 | 领取金额确认 | 输入领取金额（全额/部分） |
| 3 | 收款账户选择 | 选择银行卡或万能账户收款 |
| 4 | 信息确认 | 确认申请信息无误 |
| 5 | 身份验证 | 完成短信/人脸/密码验证 |
| 6 | 申请结果 | 提交申请，获取申请编号 |

---

## 快速开始

### 1. 查看流程概览

```bash
# 阅读SKILL.md了解流程概述
cat flows/dividend-application/SKILL.md
```

### 2. 查看节点配置

```bash
# 查看节点1配置（欢迎与保单查询）
cat flows/dividend-application/assets/ui/welcome-policy-query.md

# 查看节点2配置（领取金额确认）
cat flows/dividend-application/assets/ui/amount-confirmation.md

# ... 其他节点配置
```

### 3. 查看参考规则

```bash
# 验证规则
cat flows/dividend-application/references/validation-rules.md

# 路由规则
cat flows/dividend-application/references/routing-rules.md

# 数据流转规则
cat flows/dividend-application/references/data-flow.md

# AI意图解析规则
cat flows/dividend-application/references/ai-intent-parsing.md
```

### 4. 实现流程功能

按照OpenUI + Vercel AI SDK集成规范实现：

1. **定义TypeScript类型**：参考`data-flow.md`中的Session类型定义
2. **实现验证函数**：参考`validation-rules.md`中的验证算法
3. **实现路由函数**：参考`routing-rules.md`中的路由规则
4. **实现意图解析**：参考`ai-intent-parsing.md`中的意图解析算法
5. **开发OpenUI组件**：参考节点配置中的字段、显示信息、快捷选项

---

## 配置文件说明

### 节点配置文件 (`assets/ui/*.md`)

每个节点配置文件包含：

- **节点ID和名称**：节点标识和显示名称
- **字段定义**：需要用户输入的字段（类型、验证规则）
- **显示信息**：节点展示的信息项（数据来源）
- **快捷选项**：预设的快捷操作按钮
- **AI对话配置**：引导对话、意图解析规则、确认模板
- **节点规则**：业务规则和API调用说明
- **下一步路由**：路由触发条件和目标节点

### 参考规则文件 (`references/*.md`)

| 文件 | 内容 |
|------|------|
| validation-rules.md | 金额验证、银行卡验证、验证码验证的完整算法 |
| routing-rules.md | 线性流程路由图、触发条件、路由函数实现 |
| data-flow.md | Session数据结构、节点间数据传递、派生字段计算 |
| ai-intent-parsing.md | 意图解析策略、模板变量替换、AI上下文管理 |

---

## 开发者指南

### 技术栈

- **前端框架**：Next.js 16.2.4 + React 19.2.4
- **UI组件**：OpenUI（对话式UI渲染）
- **AI集成**：Vercel AI SDK（useChat hook）
- **数据库**：PostgreSQL + Prisma
- **运行时**：Bun

### 开发步骤

1. **Phase 1**: ✅ 完成 - 节点配置文件撰写（flows/dividend-application/assets/ui/*.md 和 references/*.md）
2. **Phase 2**: ✅ 完成 - 核心库函数开发（generated/flow-configs/* 和 lib/dividend-application/*）
3. **Phase 3**: ⏭️ 跳过 - OpenUI组件开发（使用Library架构替代独立组件文件）
4. **Phase 4**: ⏭️ 跳过 - API路由和页面集成（已存在，使用统一 /api/chat）
5. **Phase 5**: 🔄 进行中 - 测试和验收

### API接口

| API路径 | 功能 |
|--------|------|
| `/edor/listPolicy` | 查询可领取保单 |
| `/common/existBankInfoList` | 查询已有银行卡 |
| `/common/sendSmsCode` | 发送短信验证码 |
| `/common/validateSmsCode` | 验证短信验证码 |
| `/common/validatePassword` | 验证密码 |
| `/edor/saveEdorApplyData` | 保存申请数据 |
| `/edor/edorSubmit` | 正式提交申请 |

---

## 目录结构

```
flows/dividend-application/
├── SKILL.md                              # Skill核心文件（Agent指令）
├── README.md                             # 本文件（使用说明）
├── assets/
│   └── ui/
│       ├── welcome-policy-query.md       # 节点1配置
│       ├── amount-confirmation.md        # 节点2配置
│       ├── bank-account-selection.md     # 节点3配置
│       ├── information-confirmation.md   # 节点4配置
│       ├── identity-verification.md      # 节点5配置
│       └── application-result.md         # 节点6配置
└── references/
    ├── validation-rules.md               # 验证规则
    ├── routing-rules.md                  # 路由规则
    ├── data-flow.md                      # 数据流转规则
    └── ai-intent-parsing.md              # AI意图解析规则

generated/flow-configs/
├── dividend-application-schemas.ts       # Zod Schema定义（Phase 2）
├── dividend-application-library.tsx      # OpenUI Library定义（Phase 2）
├── dividend-application-prompt.ts        # System Prompt定义（Phase 2）
├── dividend-application.ts               # 配置汇总（Phase 2）

lib/dividend-application/
├── validation.ts                         # 验证函数库（Phase 2）
├── data-aggregation.ts                   # 数据聚合函数库（Phase 2）
└── mock-data.ts                          # Mock数据生成函数（Phase 2）

tests/
└── dividend-application-library.test.ts  # 集成测试（Phase 5）
```

---

## Phase 2 完成总结

### 完成内容（2026-04-24）

**Generated配置文件**（4个）：
- ✅ dividend-application-schemas.ts (245行) - Zod Schema定义，包含6个节点的完整Schema和验证规则
- ✅ dividend-application-library.tsx (415行) - OpenUI Library定义，6个节点组件实现
- ✅ dividend-application-prompt.ts (111行) - System Prompt定义，指导LLM生成正确的OpenUI Form
- ✅ dividend-application.ts (265行) - 配置汇总，节点列表和配置引用

**Lib库函数文件**（3个）：
- ✅ validation.ts (329行) - 金额、银行卡、验证码、密码、人脸识别验证函数
- ✅ data-aggregation.ts (264行) - 数据聚合、派生字段计算、完整性验证
- ✅ mock-data.ts (241行) - API Mock数据生成，测试辅助函数

**集成测试**：
- ✅ tests/dividend-application-library.test.ts - 28个测试全部通过

### 技术实现特点

1. **OpenUI Library架构**：使用Library定义组件，无需创建独立组件文件
2. **统一API路由**：使用 `/api/chat`，通过 `flowId` 参数区分流程
3. **完整验证规则**：所有字段验证算法已实现
4. **数据聚合支持**：节点间数据传递和派生字段计算
5. **Mock数据支持**：所有API接口的Mock响应函数

### 测试验证

运行集成测试：
```bash
bun test tests/dividend-application-library.test.ts
```

结果：✅ 28个测试全部通过

---

## 与pension-application对比

| 维度 | pension-application | dividend-application |
|------|--------------------|--------------------|
| 流程类型 | 有条件分支 | 纯线性流程 |
| AI对话 | 无 | 混合模式 |
| 节点数量 | 5个 | 6个 |
| 验证方式 | 身份证 | 短信/人脸/密码 |
| 意图解析 | 无 | 新增ai-intent-parsing.md |

---

**文档版本**：v1.0
**创建日期**：2026-04-24
**最后更新**：2026-04-24