# Dividend Application Flow Skill

## 概述

红利领取流程技能，指导保单持有人完成红利领取申请。

## 流程特性

- **节点数量**：6个节点
- **流程类型**：纯线性流程，无条件分支
- **交互模式**：混合模式（表单快捷选项 + AI自然语言对话）
- **技术栈**：OpenUI + Vercel AI SDK + PostgreSQL + Prisma

---

## 节点列表

| 序号 | 节点ID | 节点名称 | 主要功能 |
|------|--------|---------|---------|
| 1 | welcome-policy-query | 欢迎与保单查询 | 查询可领取保单列表，引导用户选择红利领取业务 |
| 2 | amount-confirmation | 领取金额确认 | 确认领取金额，支持全额领取或部分领取 |
| 3 | bank-account-selection | 收款账户选择 | 选择收款账户（已有银行卡或新增银行卡/万能账户） |
| 4 | information-confirmation | 信息确认 | 汇总展示申请信息，用户确认无误 |
| 5 | identity-verification | 身份验证 | 选择验证方式（短信/人脸/密码），完成身份验证 |
| 6 | application-result | 申请结果 | 提交申请，展示申请编号和结果信息 |

---

## API接口清单

| API路径 | 功能 | 调用节点 |
|--------|------|---------|
| `/edor/listPolicy` | 查询可领取保单 | 节点1 |
| `/common/existBankInfoList` | 查询已有银行卡 | 节点3 |
| `/common/sendSmsCode` | 发送短信验证码 | 节点5 |
| `/common/validateSmsCode` | 验证短信验证码 | 节点5 |
| `/common/validatePassword` | 验证密码 | 节点5 |
| `/edor/saveEdorApplyData` | 保存申请数据 | 节点6 |
| `/edor/edorSubmit` | 正式提交申请 | 节点6 |

---

## 参考规则文件

| 文件名 | 内容说明 |
|-------|---------|
| validation-rules.md | 金额、银行卡、验证码验证规则和算法实现 |
| routing-rules.md | 线性流程路由规则和触发条件 |
| data-flow.md | Session数据结构、节点间数据传递、派生字段计算 |
| ai-intent-parsing.md | AI意图解析实现、模板变量替换、上下文管理 |

---

## 配置文件结构

```
flows/dividend-application/
├── SKILL.md                              # 本文件
├── README.md                             # 使用说明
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

### 相似点

- Markdown节点配置格式相同
- Session数据流转机制相同
- 参考规则文件结构相同（validation/routing/data-flow）
- 技术栈完全相同

### 差异点

| 维度 | pension-application | dividend-application |
|------|--------------------|--------------------|
| 流程类型 | 有条件分支 | 纯线性流程 |
| AI对话处理 | 无AI对话 | 混合模式（表单 + AI） |
| 节点数量 | 5个节点 | 6个节点 |
| 验证方式 | 身份证验证为主 | 短信/人脸/密码三种 |
| 意图解析配置 | 无 | 每个节点新增AI对话配置 |

---

## 使用方式

本Skill用于指导开发人员实现红利领取流程：

1. **阅读节点配置**：查看`assets/ui/*.md`了解每个节点的字段、显示信息、快捷选项
2. **理解验证规则**：查看`references/validation-rules.md`了解验证算法
3. **理解路由规则**：查看`references/routing-rules.md`了解线性流程路由
4. **理解数据流转**：查看`references/data-flow.md`了解Session数据结构
5. **理解AI意图解析**：查看`references/ai-intent-parsing.md`了解AI对话处理机制

---

## Agent指令

当用户请求实现红利领取流程功能时，应：

1. 首先阅读本SKILL.md了解流程概览
2. 根据任务类型查阅对应的节点配置文件
3. 根据任务类型查阅对应的参考规则文件
4. 按照OpenUI + Vercel AI SDK集成规范实现功能

---

**文档版本**：v1.0
**创建日期**：2026-04-24
**最后更新**：2026-04-24