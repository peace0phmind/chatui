---
title: 红利领取Skill目录设计文档
level: L0
category: 设计文档
module: 红利领取Skill
description: 红利领取Skill目录结构设计过程记录，包括项目上下文探索、需求澄清、方案对比、完整流程核对
related_docs:
  - flows/pension-application/SKILL.md
  - ApiGateway/docs/业务/红利领取/用户旅程/完整流程图.md
created: 2026-04-23
status: 进行中
---

# 红利领取Skill目录设计文档

## 一、项目上下文探索

### 1.1 探索内容

**探索时间**: 2026-04-23

**探索范围**:
1. ApiGateway/docs目录中的红利领取相关文档（16份文档 + 2份分析报告）
2. ChatUI/flows/pension-application目录结构（模板参考）
3. ApiGateway项目MCP接口实现状态

**探索结果**:

#### ApiGateway文档完整性
- 文档覆盖率：100%（42/42）
- 界面节点文档：8份（保单列表入口 + 5个核心界面 + 2个异常分支）
- 接口文档：22份（7个系统提供 + 15个外部接口）
- 流程图文档：2份（ASCII版 + Mermaid时序图版）
- 业务规则文档：5份（规则细节文档）

#### pension-application模板结构
```
flows/pension-application/
├── SKILL.md                          # 核心技能文件（约350行）
├── README.md                         # 使用说明（约575行）
├── assets/ui/                        # 5个节点配置文件
│   ├── identity-verification.md
│   ├── basic-info.md
│   ├── file-upload.md
│   ├── special-review.md
│   └── submit-confirmation.md
└── references/                       # 3个规则文件
    ├── validation-rules.md
    ├── routing-rules.md
    └── data-flow.md
```

#### MCP接口实现状态
- 实现完成时间：2026-04-22
- 可用工具数量：16个
- 双协议支持：REST API + MCP Tool
- 测试状态：全部通过

---

## 二、需求澄清记录

### 2.1 Skill目的澄清

**问题**: 红利领取Skill目录的主要目的是什么？

**选项**:
1. 用于ChatUI项目实现红利领取流程
2. 作为独立交付包给其他团队
3. 两者都需要

**用户回答**: "用于ChatUI项目实现红利领取流程"

**澄清结论**: Skill主要用于ChatUI项目内部实现，但保持独立交付能力。

---

### 2.2 详细程度澄清

**问题**: 生成的Skill目录的详细程度？

**选项**:
1. 完整详细版本（包含完整节点配置和规则）
2. 简化版本（只包含核心节点和关键规则）
3. 与pension-application一致的详细程度

**用户回答**: "与pension-application一致的详细程度"

**澄清结论**: 采用与pension-application相同的结构和详细程度，每个文件控制在800行以内。

---

### 2.3 节点范围澄清

**问题**: 红利领取流程包含哪些节点？

**选项**:
1. 只包含核心流程的5个节点（信息录入、收付费信息、信息确认、身份识别、申请结果）
2. 包含所有节点（核心 + 辅助）
3. 根据ChatUI项目需求定制

**用户回答**: "只包含核心流程的5个节点"

**澄清结论**: 只包含核心流程5个节点，不包括保单列表入口、影像件上传、补充资料等辅助节点。

---

### 2.4 异常分支处理澄清

**问题**: 红利领取流程中存在多个异常分支场景，如何处理？

**选项**:
- 反洗钱场景（补充资料）
- 影像件上传场景
- 退回修改场景

**用户回答**: "任何业务流程方面的问题，全部从业务文档从获取，与业务文档保持一致。"

**澄清结论**: 所有业务流程、分支逻辑、异常场景处理均从ApiGateway/docs中获取，保持100%一致性。

---

### 2.5 实施方案澄清

**问题**: 红利领取Skill目录应该如何组织内容？

**选项**:
1. 方案1: 引用式结构（轻量级） - 直接引用ApiGateway/docs
2. 方案2: 自包含结构（完整版） - 从ApiGateway/docs提取内容重新组织
3. 方案3: 混合结构（平衡方案） - 核心文件重写，配置文件引用

**用户回答**: "方案2: 自包含结构（完整版）"

**澄清结论**: 采用自包含结构，完全从ApiGateway/docs中提取关键内容，重新组织成Skill格式，实现独立交付。

---

## 三、设计方案提出

### 3.1 目录结构设计

**方案**: 自包含完整版

**目录结构**:
```
flows/dividend-application/
├── SKILL.md                          # 核心技能文件（约3000行）
├── README.md                         # 使用说明（约500行）
├── assets/
│   └── ui/
│       ├── info-input.md             # 信息录入节点配置
│       ├── payment-info.md           # 收付费信息节点配置
│       ├── confirmation.md           # 信息确认节点配置
│       ├── verification.md           # 身份识别节点配置
│       └── result.md                 # 申请结果节点配置
└── references/
    ├── validation-rules.md           # 验证规则（金额、银行卡、险种）
    ├── routing-rules.md              # 路由规则（checkStatus分支、getType分支）
    └── data-flow.md                  # 数据流转规则（节点间传递、Session管理）
```

**设计理念**:
- 完全独立交付包，不依赖ApiGateway/docs目录
- 按pension-application模板组织，但内容根据红利领取业务调整
- 所有业务规则从ApiGateway/docs提取并重新组织
- 每个文件控制在800行以内

---

## 四、完整流程核对（已完成）

### 4.1 流程核对目标

**核对范围**: 从保单列表入口到申请结果结束的完整流程

**核对依据**: ApiGateway/docs完整流程文档

---

### 4.2 核心流程节点（5节点）

**标准流程（银行卡领取）：**

```
保单列表入口（LB节点校验）
  ↓
信息录入页（infoInput.tsx）
  ├─ 选择险种（Checkbox.Group）
  ├─ 输入领取金额（Input）
  ├─ 选择领取方式（Picker：银行卡/万能账户）
  └─ 点击"确认" → XQ节点规则校验
  ↓
收付费信息页（payInfo.tsx）【仅银行卡领取】
  ├─ 查询已签约银行卡（existBankInfoList）
  ├─ 填写银行卡信息（BankCard组件）
  ├─ 银行签约验证（normalBankSign → bankSignCodeSubmit）
  ├─ 银行卡鉴权（bankCardAuthentication）
  └─ 点击"确认" → saveEdorApplyData(saveType=2)
  ↓
信息确认页（confirm.tsx）
  ├─ 查询申请数据（queryEdorApplyData）
  ├─ 显示领取详情、险种详情、银行卡信息
  ├─ 万能账户场景：显示初始费用提示
  └─ 点击"确认" → 跳转身份识别页
  ↓
身份识别页（verify.tsx）
  ├─ 获取认证方式（getMultRiskEdorAuth）
  ├─ method="1"：短信验证（SMSVerify组件）
  ├─ method="2"：人脸识别（FaceVerify组件）
  ├─ method="1_2"：组合认证
  ├─ method="4"：无需识别
  └─ 点击"确认" → edorSubmit提交申请
  ↓
申请结果页（result.tsx）
  ├─ 显示申请成功/失败
  ├─ edorStatus=0+getType=2："领取金额预计在1-5个工作日内到账"
  ├─ edorStatus=0+getType=6："转入万能账户成功"
  ├─ edorStatus=2+getType=2："申请成功，请等待审批"
  ├─ edorStatus=2+getType=6："申请成功，请等待审批"
  └─ 点击"返回" → 关闭webView或跳转callbackUrl
```

**万能账户流程（跳过payInfo）：**

```
保单列表入口 → infoInput → (跳过payInfo) → confirm → verify → result
```

---

### 4.3 入口节点：保单列表入口（LB节点规则校验）

**节点位置**：保单列表页面（policyList）

**触发时机**：用户点击"红利领取"按钮

**LB节点规则校验**：
- 接口：`endorRuleCheck`
- 参数：checkPosition="LB"
- 校验内容：
  1. 保单状态是否有效
  2. 红利余额是否>=0
  3. 保单类型是否符合
  4. 保单不在DBfilter黑名单

**分支处理**：
- **checkStatus=0（阻断）**：弹窗提示"该保单暂不支持红利领取"，申请终止
- **checkStatus=1（通过）**：跳转信息录入页（infoInput）

---

### 4.4 节点1：信息录入页（XQ节点规则校验）

**节点位置**：infoInput.tsx

**核心功能**：
1. 查询保单详情（edorPolicyDetails）
2. 选择险种（Checkbox.Group）
3. 输入领取金额（Input）
4. 选择领取方式（Picker）
5. 点击"确认"触发XQ节点规则校验

**XQ节点规则校验**：
- 接口：`endorRuleCheck`
- 参数：checkPosition="XQ"、riskInfoList、spareData.getType、spareData.sumGetMoney
- 校验内容：
  1. 领取金额>=100元
  2. 领取金额<=红利余额+临时结息
  3. 领取方式为"2"或"6"
  4. 至少勾选一个险种
  5. 反洗钱阈值判断
  6. 影像件判断

**分支处理**：
- **checkStatus=0（阻断）**：弹窗提示，申请终止
- **checkStatus=1（通过）**：
  - getType=2（银行卡）→ saveEdorMian + saveEdorApplyData → 跳转payInfo
  - getType=6（万能账户）→ 弹窗初始费用 → saveEdorMian + saveEdorApplyData → 跳转confirm（跳过payInfo）
- **checkStatus=2（非阻断）**：弹窗确认 → 允许继续 → 跳转payInfo或confirm
- **checkStatus=3（反洗钱）**：跳转bbedorUrl补充资料 → 返回重新校验
- **checkStatus=4（需影像件）**：跳转certFile上传身份证 → 返回重新校验

---

### 4.5 节点2：收付费信息页（仅银行卡领取）

**节点位置**：payInfo.tsx（仅getType=2场景）

**核心功能**：
1. 查询已签约银行卡（existBankInfoList）
2. 填写银行卡信息（BankCard组件）
   - 银行名称（BankPicker）
   - 银行卡号（InputField）
   - 持卡人姓名（InputField）
   - 银行预留手机号（PhoneCode）
3. 银行签约验证（normalBankSign → bankSignCodeSubmit）
4. 银行卡鉴权（bankCardAuthentication）
5. 保存银行卡信息（saveEdorApplyData(saveType=2)）

**银行签约流程**：
- 新增银行卡场景：normalBankSign发送验证码 → 用户输入验证码 → bankSignCodeSubmit确认签约
- 已签约银行卡：直接使用，无需重新签约

**跳过场景**：
- getType=6（万能账户领取）：跳过payInfo页面，直接跳转confirm页面

---

### 4.6 节点3：信息确认页

**节点位置**：confirm.tsx

**核心功能**：
1. 查询申请数据（queryEdorApplyData）
2. 显示领取详情（领取金额、险种数量、领取方式）
3. 显示险种详情（险种名称、红利余额、领取金额）
4. 显示银行卡信息（银行卡领取场景）
5. 显示万能账户费用提示（万能账户领取场景）
   - 领取金额
   - 初始费用 = 领取金额 × transferPremiumRatio
   - 转入金额 = 领取金额 - 初始费用
6. 提供修改银行卡操作（银行卡领取场景）
7. 点击"确认" → 跳转身份识别页

---

### 4.7 节点4：身份识别页

**节点位置**：verify.tsx

**核心功能**：
1. 获取认证方式（getMultRiskEdorAuth）
2. 根据method[0]执行不同认证流程

**认证方式分支**：

| method值 | 认证方式 | 执行流程 | 后续操作 |
|---------|---------|---------|---------|
| "1" | 短信验证 | getPhoneList → SMSVerify组件 → sendSmsCode → validateSmsCode | method[1]判断 → 人脸识别或提交 |
| "2" | 人脸识别 | FaceVerify组件 → getFaceUrlDistribute → 外部人脸识别 → getFaceResultDistribute | method[1]判断 → 短信验证或提交 |
| "1_2" | 组合认证（先短信后人脸） | SMSVerify → FaceVerify → 双重验证成功 | handleSubmit提交申请 |
| "2_1" | 组合认证（先人脸后短信） | FaceVerify → SMSVerify → 双重验证成功 | handleSubmit提交申请 |
| "4" | 无需识别 | 无需身份认证步骤 | 直接handleSubmit提交申请 |

**提交申请流程**：
1. 获取可回溯码（getIseeBiz）
2. 提交申请（edorSubmit）
3. 处理提交结果
   - resultCode="1"：申请成功 → 跳转result页面
   - resultCode="2"：申请失败 → 跳转result页面

---

### 4.8 节点5：申请结果页

**节点位置**：result.tsx

**核心功能**：
1. 显示申请成功/失败状态
2. 显示edorStatus+getType组合提示
3. 提供后续操作指引

**申请成功提示组合**：

| edorStatus | getType | 提示信息 | 数据库状态 |
|-----------|---------|---------|-----------|
| "0" | "2"（银行卡） | "领取金额预计在1-5个工作日内到账，请您耐心等待" | status="SV"（已完成） |
| "0" | "6"（万能账户） | "转入万能账户成功" | status="SV"（已完成） |
| "2" | "2"（银行卡） | "申请成功，请等待审批，可在微信公众号查询变更进度" | status="02"（已提交） |
| "2" | "6"（万能账户） | "申请成功，请等待审批" | status="02"（已提交） |

**申请失败处理**：
- 显示失败原因（来自resultInfo字段）
- 提供重试指引（返回上一页重新提交）

**后续操作**：
- APP渠道：点击"返回" → closeWebView关闭webView
- H5渠道：点击"返回" → 跳转callbackUrl返回保单列表

---

### 4.9 辅助节点（异常分支）

**辅助节点1：影像件上传页（certFile.tsx）**

**触发条件**：checkStatus=4（需影像件）

**流程路径**：
```
infoInput → checkStatus=4 → certFile → 上传身份证正面、反面 → saveEdorApplyData(saveType=1) → 返回infoInput重新校验
```

---

**辅助节点2：补充资料页（bbedorUrl）**

**触发条件**：checkStatus=3（反洗钱）

**流程路径**：
```
infoInput → checkStatus=3 → bbedorUrl → 补充反洗钱资料 → 返回infoInput重新校验
```

---

**辅助节点3：退回修改（status=RM）**

**触发条件**：保全订单状态为RM（退回）

**流程路径**：
```
保单列表（退回订单） → queryEdorApplyData → infoInput显示退回原因 → 修改申请数据 → 重新提交
```

---

### 4.10 关键决策点总结

| 决策点名称 | 决策字段 | 决策节点位置 | 分支数量 | 关键分支说明 |
|-----------|---------|-------------|---------|-------------|
| LB节点规则校验 | checkStatus | 保单列表页 | 2个分支 | 0阻断终止，1通过进入 |
| XQ节点规则校验 | checkStatus | 信息录入页 | 5个分支 | 0阻断、1通过、2提示、3反洗钱、4影像件 |
| 领取方式决策 | getType | 信息录入页 | 2个分支 | 2银行卡→payInfo，6万能账户→跳过payInfo |
| 身份认证决策 | method[0] | 身份识别页 | 4个分支 | "1"短信、"2"人脸、"1_2"组合、"4"无需 |
| 提交结果决策 | edorStatus | 申请结果页 | 3个分支 | "0"无需审批、"1"发放、"2"等待审批 |

---

### 4.11 API接口调用顺序总览

**标准流程（银行卡领取）**：

```
1. edorPolicyDetails - 查询保单详情（保单列表入口）
2. endorRuleCheck(LB) - LB节点规则校验
3. edorPolicyDetails - 查询保单详情（infoInput页面）
4. endorRuleCheck(XQ) - XQ节点规则校验
5. saveEdorMian - 创建保全订单
6. saveEdorApplyData(saveType=0) - 保存申请数据到Redis
7. existBankInfoList - 查询已签约银行卡（payInfo页面）
8. bankList - 查询支持银行列表（新增银行卡）
9. normalBankSign - 银行签约验证（payInfo页面）
10. bankSignCodeSubmit - 验证码确认
11. bankCardAuthentication - 银行卡鉴权验证
12. saveEdorApplyData(saveType=2) - 保存银行卡信息到Redis
13. queryEdorApplyData - 查询申请数据（confirm页面）
14. getMultRiskEdorAuth - 获取认证方式（verify页面）
15. getPhoneList - 获取手机号列表（短信验证场景）
16. sendSmsCode - 发送短信验证码
17. validateSmsCode - 验证短信验证码
18. getFaceUrlDistribute - 获取人脸识别跳转URL（人脸识别场景）
19. getFaceResultDistribute - 获取人脸识别结果
20. getIseeBiz - 获取可回溯码
21. edorSubmit - 提交红利领取申请
```

**万能账户领取流程**：
- 跳过步骤7-12（payInfo页面银行卡相关接口）
- 其他步骤相同

---

### 4.12 数据流转完整路径

**数据流转路径**：

```
保单列表入口 → LB节点校验结果（checkStatus）
  ↓
infoInput页面 → 保单详情（PolicyDetailResp） → 险种筛选 → 领取金额输入 → 领取方式选择
  → XQ节点校验结果（checkStatus）
  → 保全订单号（edorOrderNo） → 申请数据（SaveEdorDTO）保存到Redis
  ↓
payInfo页面（银行卡领取） → 已签约银行卡列表（existBankInfoList）
  → 银行卡信息（BankInfoDTO） → 保存到Redis
  ↓
confirm页面 → 从Redis查询申请数据（queryEdorApplyData）
  → 显示领取详情、险种详情、银行卡信息
  ↓
verify页面 → 认证方式（method数组）
  → 短信验证结果 / 人脸识别结果
  → 可回溯码（iseeBiz）
  → 提交申请（edorSubmit）
  ↓
result页面 → 提交结果（resultCode、edorStatus）
  → 组合提示信息（edorStatus+getType）
  → 申请完成
```

---

### 4.13 核心数据结构

**SaveEdorDTO（保全申请数据）**：

| 字段名 | 数据类型 | 来源 | 用途 |
|-------|---------|------|------|
| edorOrderNo | String | saveEdorMian生成 | Redis缓存Key |
| edorType | String | 固定值"DB" | 保全类型 |
| contNo | String | 保单列表入口传入 | 保单号 |
| getType | String | infoInput页面选择 | 领取方式（"2"银行卡，"6"万能账户） |
| sumGetMoney | String | infoInput页面计算 | 合计领取金额 |
| riskInfoList | Array | infoInput页面勾选 | 险种领取信息列表 |
| bankInfo | Object | payInfo页面填写 | 银行卡信息（银行卡领取场景） |
| idCardFrontOssKey | String | certFile页面上传 | 身份证正面影像件OSS Key |
| idCardBackOssKey | String | certFile页面上传 | 身份证反面影像件OSS Key |

---

### 4.14 核心状态流转

**保全订单状态流转**：

| 状态值 | 状态名称 | 状态含义 | 状态变更时机 |
|-------|---------|---------|-------------|
| "01" | 申请中 | 用户正在填写申请数据 | saveEdorMian创建保全订单 |
| "02" | 已提交 | 申请已提交到核心系统 | edorSubmit提交成功 |
| "SV" | 已完成 | 申请已完成生效 | edorStatus=0自动处理 |
| "RM" | 退回 | 申请被退回修改 | 核心系统退回 |

**规则校验状态流转**：

| checkStatus值 | 状态名称 | 状态含义 | 状态流转 |
|--------------|---------|---------|---------|
| "0" | 阻断 | 规则校验未通过，不允许继续 | 申请终止 |
| "1" | 通过 | 规则校验通过，可继续下一步 | 继续流程 |
| "2" | 非阻断提示 | 提示信息，允许确认后继续 | 弹窗确认后继续 |
| "3" | 反洗钱 | 需补充反洗钱资料 | 跳转bbedorUrl补充资料 |
| "4" | 需影像件 | 需上传身份证影像件 | 跳转certFile上传影像件 |

---

### 4.15 流程核对结论

**核对结果**：✅ 完整流程核对完成

**核对发现**：
1. 核心流程5个节点定义清晰：信息录入、收付费信息、信息确认、身份识别、申请结果
2. 3个关键决策点：checkStatus、getType、method、edorStatus
3. 3个辅助节点：影像件上传、补充资料、退回修改
4. API接口调用顺序明确，数据流转路径清晰
5. 与pension-application流程对比：
   - pension-application：身份验证 → 基本信息 → 材料上传 → 特殊审核 → 提交确认（5节点）
   - dividend-application：信息录入 → 收付费信息 → 信息确认 → 身份识别 → 申请结果（5节点）
   - **关键差异**：
     - pension-application的"身份验证"在节点1，dividend-application的"身份识别"在节点4
     - dividend-application有"收付费信息"节点（银行卡填写），pension-application无对应节点
     - dividend-application的决策点更复杂（checkStatus 5个分支 vs age判断）

**下一步**：基于核对结果，设计Skill目录结构详情

---

## 五、设计迭代记录

### 5.1 第一次设计迭代

**迭代时间**: 2026-04-23

**迭代内容**:
- 探索项目上下文
- 澄清5个关键需求
- 提出目录结构设计方案
- 用户选择自包含完整版方案

**下一步**: 核对完整流程，确认节点和分支逻辑

---

## 六、变更记录

| 日期 | 变更内容 | 变更人 | 备注 |
|------|---------|-------|------|
| 2026-04-23 | 创建设计文档，记录需求澄清和方案选择 | Claude Sonnet | Brainstorming阶段 |

---

**最后更新时间**: 2026-04-23
**文档版本**: v0.1.0
**文档状态**: 进行中（流程核对待完成）