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

1. **Phase 1**：节点配置文件撰写（已完成）
2. **Phase 2**：OpenUI组件开发
3. **Phase 3**：Vercel AI SDK集成
4. **Phase 4**：Session管理实现
5. **Phase 5**：API集成与测试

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
```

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