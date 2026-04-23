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

## 六、Skill目录结构设计（Section 1）

### 6.1 目录结构概览

**目录名称**: `flows/dividend-application/`

**设计原则**:
- 遵循Agent Skills开放规范
- 自包含完整版（不依赖ApiGateway/docs）
- 与pension-application结构保持一致
- 渐进式披露机制（discovery → activation → resource loading）

---

### 6.2 完整目录结构

```
flows/dividend-application/
├── SKILL.md                              # 核心技能文件（Agent指令）
├── README.md                             # 使用说明文档
├── assets/
│   └── ui/
│       ├── info-input.md                 # 节点1：信息录入配置（XQ节点规则校验）
│       ├── payment-info.md               # 节点2：收付费信息配置（仅银行卡领取）
│       ├── confirmation.md               # 节点3：信息确认配置
│       ├── verification.md               # 节点4：身份识别配置（method分支）
│       └── result.md                     # 节点5：申请结果配置（edorStatus+getType组合提示）
└── references/
    ├── validation-rules.md               # 验证规则（规则校验、银行卡验证、身份认证验证）
    ├── routing-rules.md                  # 路由规则（checkStatus、getType、method分支）
    └── data-flow.md                      # 数据流转规则（Redis存储、保全订单状态流转）
```

---

### 6.3 文件数量统计

**核心文件**: 2个（SKILL.md + README.md）

**节点配置文件**: 5个（对应5个核心节点）
- info-input.md：信息录入节点，包含XQ节点规则校验逻辑
- payment-info.md：收付费信息节点，仅银行卡领取场景
- confirmation.md：信息确认节点，显示领取详情和万能账户费用
- verification.md：身份识别节点，包含method分支逻辑（4种认证方式）
- result.md：申请结果节点，包含edorStatus+getType组合提示逻辑

**规则文件**: 3个（验证、路由、数据流转）
- validation-rules.md：规则校验算法（checkStatus判断）、银行卡验证算法、身份认证验证算法
- routing-rules.md：checkStatus分支路由、getType分支路由、method分支路由、异常分支路由
- data-flow.md：Redis存储策略、保全订单状态流转、节点间数据传递

---

### 6.4 自包含特性说明

**完全独立交付包**:
- 所有业务规则细节完整记录在references/目录中
- 不引用ApiGateway/docs外部文档
- 可独立交付给其他团队使用

**内容来源**:
- 从ApiGateway/docs提取关键内容
- 重新组织成Skill格式
- 保持与业务文档100%一致性

**交付范围**:
- ✅ 包含：核心技能文件、节点配置、规则文件
- ❌ 不包含：ApiGateway/docs、项目其他文档、项目源代码

---

### 6.5 与pension-application对比

| 对比项 | pension-application | dividend-application |
|-------|--------------------|--------------------|
| **目录结构** | SKILL.md + README.md + assets/ui/（5节点） + references/（3规则） | 完全相同结构 |
| **节点命名** | identity-verification, basic-info, file-upload, special-review, submit-confirmation | info-input, payment-info, confirmation, verification, result |
| **身份验证位置** | 节点1（入口） | 节点4（提交前） |
| **收付费信息节点** | 无 | 有（payment-info.md，仅银行卡领取） |
| **决策点复杂度** | age判断（2分支） | checkStatus（5分支）+ getType（2分支）+ method（4分支）+ edorStatus（3分支） |
| **异常分支** | special-review（age<60） | 影像件、补充资料、退回修改（多个异常分支） |
| **API接口数量** | 较少 | 较多（21个接口，银行卡领取完整流程） |
| **数据流转** | Session管理 | Redis存储（TTL=86400秒）+ 保全订单状态流转 |

---

### 6.6 Section 1确认过程记录

#### 确认问题1：节点范围确认

**确认时间**: 2026-04-23

**原计划**: 只包含5个核心节点（不含入口节点）

**用户反馈**: "需要包含入口节点，可以不考虑辅助节点"

**确认结果**: ✅ 调整为包含入口节点 + 5个核心节点（共6个节点）

**调整后的节点范围**：
- ✅ 入口节点：保单列表入口（LB节点规则校验）
- ✅ 核心5节点：信息录入、收付费信息、信息确认、身份识别、申请结果
- ❌ 辅助节点：影像件上传、补充资料、退回修改（不包含）

**与pension-application对比更新**：
- pension-application：身份验证（节点1，入口）+ 4个后续节点 = 5节点
- dividend-application：保单列表入口（入口）+ 5个核心节点 = 6节点
- **结构对齐**：两个Skill都包含入口节点作为第一个节点

---

#### 确认问题2：节点命名确认

**6个节点文件命名方案**：

| 序号 | 业务文档页面名称 | 当前命名 | 命名依据 |
|------|----------------|---------|---------|
| 1 | policyList.tsx（保单列表入口） | `policy-list-entry.md` | 入口节点命名 |
| 2 | infoInput.tsx（信息录入页） | `info-input.md` | 直接对应页面名称 |
| 3 | payInfo.tsx（收付费信息页） | `payment-info.md` | payInfo → payment-info |
| 4 | confirm.tsx（信息确认页） | `confirmation.md` | confirm → confirmation |
| 5 | verify.tsx（身份识别页） | `verification.md` | verify → verification |
| 6 | result.tsx（申请结果页） | `result.md` | 直接对应页面名称 |

**命名风格**：
- 采用kebab-case命名（与pension-application保持一致）
- 基于业务文档中的页面名称转换
- 入口节点使用"-entry"后缀标识入口性质

**用户确认**: ✅ 命名合适，确认通过（2026-04-23）

**确认结论**: 6个节点命名全部采用kebab-case格式，入口节点使用"-entry"后缀，其他节点基于页面名称转换。

---

#### 确认问题3：文件数量和分类确认

**确认时间**: 2026-04-23

**文件数量统计（调整后）**：
- 核心文件：2个（SKILL.md + README.md）
- 节点配置文件：6个（增加入口节点policy-list-entry.md）
- 规则文件：3个（validation-rules + routing-rules + data-flow）
- **总计：11个文件**（比原计划增加1个入口节点文件）

**完整目录结构（调整后）**：
```
flows/dividend-application/
├── SKILL.md                              # 核心技能文件
├── README.md                             # 使用说明
├── assets/
│   └── ui/
│       ├── policy-list-entry.md          # 入口节点：保单列表入口（LB节点规则校验）
│       ├── info-input.md                 # 节点2：信息录入（XQ节点规则校验）
│       ├── payment-info.md               # 节点3：收付费信息（仅银行卡领取）
│       ├── confirmation.md               # 节点4：信息确认
│       ├── verification.md               # 节点5：身份识别（method分支）
│       └── result.md                     # 节点6：申请结果（edorStatus+getType组合提示）
└── references/
    ├── validation-rules.md               # 验证规则
    ├── routing-rules.md                  # 路由规则
    └── data-flow.md                      # 数据流转规则
```

**用户确认**: ✅ 文件数量和分类合适，确认通过（2026-04-23）

**确认结论**: 11个文件数量合理，分类清晰（核心文件2个 + 节点配置6个 + 规则文件3个）。

---

#### 确认问题4：自包含特性确认

**确认时间**: 2026-04-23

**自包含特性描述**：

**完全独立交付包**：
- ✅ 所有业务规则细节完整记录在references/目录中
- ✅ 不引用ApiGateway/docs外部文档
- ✅ 可独立交付给其他团队使用

**内容来源**：
- ✅ 从ApiGateway/docs提取关键内容
- ✅ 重新组织成Skill格式
- ✅ 保持与业务文档100%一致性

**交付范围**：
- ✅ 包含：核心技能文件、节点配置、规则文件（共11个文件）
- ❌ 不包含：ApiGateway/docs、项目其他文档、项目源代码
- ❌ 不包含：辅助节点（影像件上传、补充资料、退回修改）

**独立使用场景**：
- ✅ ChatUI项目实现红利领取流程
- ✅ 其他团队独立使用此Skill目录
- ✅ 无需访问ApiGateway/docs即可理解完整流程

**用户确认**: ✅ 自包含特性描述准确，确认通过（2026-04-23）

**确认结论**: 自包含特性明确，不依赖外部文档，可独立交付。

---

#### 确认问题5：与pension-application差异对比确认（待确认）

**差异对比表格**：

| 对比项 | pension-application | dividend-application |
|-------|--------------------|--------------------|
| **目录结构** | SKILL.md + README.md + assets/ui/（5节点） + references/（3规则） | SKILL.md + README.md + assets/ui/（6节点） + references/（3规则） |
| **节点总数** | 5个节点 | 6个节点（增加入口节点） |
| **节点命名** | identity-verification, basic-info, file-upload, special-review, submit-confirmation | policy-list-entry, info-input, payment-info, confirmation, verification, result |
| **身份验证位置** | 节点1（入口） | 节点5（提交前） |
| **收付费信息节点** | 无 | 有（payment-info.md，仅银行卡领取） |
| **决策点复杂度** | age判断（2分支） | checkStatus（5分支）+ getType（2分支）+ method（4分支）+ edorStatus（3分支） |
| **异常分支** | special-review（age<60） | 影像件、补充资料、退回修改（多个异常分支，不包含在Skill中） |
| **API接口数量** | 较少 | 较多（21个接口，银行卡领取完整流程） |
| **数据流转** | Session管理 | Redis存储（TTL=86400秒）+ 保全订单状态流转 |

**关键差异说明**：
1. **节点数量差异**：dividend-application增加入口节点（保单列表入口），共6节点
2. **身份验证位置差异**：pension-application在入口节点验证身份，dividend-application在提交前验证身份
3. **收付费信息节点**：dividend-application独有的银行卡填写节点
4. **决策点复杂度**：dividend-application决策点更多（4个关键决策点 vs 1个）

**用户确认**: ✅ 差异对比准确，确认通过（2026-04-23）

**确认结论**: 与pension-application差异对比准确，4个关键差异点已明确记录。

---

### 6.7 Section 1确认完成总结

**确认时间**: 2026-04-23

**确认结果**: ✅ Section 1全部确认完成

**确认问题清单**：
1. ✅ 问题1：节点范围确认 - 包含入口节点 + 5个核心节点（共6个节点）
2. ✅ 问题2：节点命名确认 - 6个节点命名合适（policy-list-entry + 5个核心节点）
3. ✅ 问题3：文件数量确认 - 11个文件（2核心 + 6节点 + 3规则）
4. ✅ 问题4：自包含特性确认 - 不依赖外部文档，可独立交付
5. ✅ 问题5：差异对比确认 - 与pension-application差异对比准确

**Section 1结论**: 目录结构设计已完成，准备展示Section 2（SKILL.md内容大纲）。

---

## 七、Section 2：SKILL.md内容大纲设计

### 7.1 YAML Frontmatter设计

```yaml
---
name: dividend-application
description: 处理红利领取流程的配置和实现。包含保单列表入口、信息录入、收付费信息、信息确认、身份识别、申请结果6个节点。当用户提到红利领取、红利申请、保单红利提取、领取红利金额、万能账户红利转入时使用此技能。
metadata:
  version: "1.0.0"
  flowId: "dividend-application"
  targetAudience: "持有红利保单的客户"
  nodeCount: 6
  created: "2026-04-23"
  updated: "2026-04-23"
---
```

**设计要点**：
- name：`dividend-application`（红利领取）
- description：明确列出6个节点 + 触发关键词（红利领取、红利申请、保单红利提取、领取红利金额、万能账户红利转入）
- metadata.nodeCount：6个节点（比pension-application多1个入口节点）

---

### 7.2 流程概述设计

```markdown
# 红利领取流程 Skill

## 流程概述

**流程名称**: 红利领取流程

**流程用途**: 指导客户完成红利领取申请，包括保单列表入口校验、信息录入、收付费信息、信息确认、身份识别和申请结果。

**适用场景**:
- 用户申请红利领取或红利提取
- 用户选择银行卡领取或万能账户转入
- 用户持有有效红利保单（在保状态，红利余额>=0）
- 保单不在红利领取黑名单（DBfilter）

**流程节点总数**: 6个节点（包含入口节点）

**关键决策点**:
- LB节点规则校验：checkStatus（阻断或通过）
- XQ节点规则校验：checkStatus（5分支）
- 领取方式决策：getType（银行卡或万能账户）
- 身份认证决策：method（4种认证方式）
- 提交结果决策：edorStatus（无需审批或等待审批）
```

**设计要点**：
- 流程节点总数：明确说明6个节点（包含入口）
- 关键决策点：列出5个关键决策点（比pension-application多）
- 适用场景详细：列出4个关键场景

**用户确认**: ✅ YAML frontmatter和流程概述设计合适，确认通过（2026-04-23）

**确认结论**: SKILL.md开头部分设计完成，准备展示流程节点索引。

---

### 7.3 流程节点索引设计

```markdown
## 流程节点索引

| 节点序号 | 节点ID | 节点名称 | 配置文件路径 | 说明 |
|---------|--------|---------|------------|------|
| 1 | `policy-list-entry` | 保单列表入口 | [assets/ui/policy-list-entry.md](assets/ui/policy-list-entry.md) | LB节点规则校验，判断保单是否符合领取条件，checkStatus阻断或通过 |
| 2 | `info-input` | 信息录入 | [assets/ui/info-input.md](assets/ui/info-input.md) | 选择险种、输入领取金额、选择领取方式，XQ节点规则校验（5分支） |
| 3 | `payment-info` | 收付费信息 | [assets/ui/payment-info.md](assets/ui/payment-info.md) | 填写银行卡信息（仅银行卡领取场景），万能账户领取跳过此节点 |
| 4 | `confirmation` | 信息确认 | [assets/ui/confirmation.md](assets/ui/confirmation.md) | 显示领取详情、险种详情、银行卡信息、万能账户费用提示 |
| 5 | `verification` | 身份识别 | [assets/ui/verification.md](assets/ui/verification.md) | 获取认证方式，method决策（4种认证方式：短信、人脸、组合、无需） |
| 6 | `result` | 申请结果 | [assets/ui/result.md](assets/ui/result.md) | 显示申请成功/失败，edorStatus+getType组合提示，提供后续操作指引 |
```

**设计要点**：
- **节点序号明确**：1-6顺序排列，从入口到结果完整流程
- **节点ID与文件名对应**：policy-list-entry、info-input、payment-info、confirmation、verification、result
- **配置文件路径**：相对路径引用assets/ui/下的节点配置文件
- **说明列详细**：每个节点说明核心功能和关键决策点

**与pension-application对比**：
- pension-application：5节点索引（无入口节点说明）
- dividend-application：6节点索引（第1节点为保单列表入口）
- **关键差异**：dividend-application的节点索引从入口节点开始，包含完整的流程起点

**用户确认**: ✅ 流程节点索引设计合适，确认通过（2026-04-23）

**确认结论**: 6节点索引完整清晰，从入口节点到结果节点顺序明确，说明列详细描述各节点核心功能。

---

### 7.4 流程执行规则设计

```markdown
## 流程执行规则

### 标准流程（银行卡领取）

**执行顺序**:
1. `policy-list-entry` → 保单列表入口（LB节点校验）
2. `info-input` → 信息录入（选择险种、金额、领取方式）
3. `payment-info` → 收付费信息（填写银行卡）
4. `confirmation` → 信息确认（确认领取详情）
5. `verification` → 身份识别（短信或人脸验证）
6. `result` → 申请结果（显示成功或失败）

**说明**: 用户选择银行卡领取（getType=2），按标准流程执行，包含银行卡填写节点。

---

### 万能账户流程（跳过payment-info）

**执行顺序**:
1. `policy-list-entry` → 保单列表入口（LB节点校验）
2. `info-input` → 信息录入（选择险种、金额、万能账户领取）
3. `confirmation` → 信息确认（显示万能账户费用提示）
4. `verification` → 身份识别（短信或人脸验证）
5. `result` → 申请结果（显示转入万能账户成功）

**说明**: 用户选择万能账户领取（getType=6），红利直接转入保单关联的万能账户，无需填写银行卡信息，跳过payment-info节点。

**关键差异**: 万能账户流程比标准流程少1个节点（跳过payment-info），流程更简洁。

---

详细路由规则见：[references/routing-rules.md](references/routing-rules.md)
```

**设计要点**：
- **标准流程**：完整6节点流程，适合银行卡领取场景（getType=2）
- **万能账户流程**：5节点流程（跳过payment-info），适合万能账户领取场景（getType=6）
- **流程差异明确**：万能账户流程比标准流程少1个节点，说明跳过原因
- **路由规则引用**：指向references/routing-rules.md详细规则

**与pension-application对比**：
- pension-application：标准流程4节点（age>=60），特殊流程5节点（age<60需特殊审核）
- dividend-application：标准流程6节点（银行卡领取），万能账户流程5节点（跳过银行卡填写）
- **关键差异**：
  - pension-application的特殊流程是增加节点（特殊审核）
  - dividend-application的万能账户流程是减少节点（跳过payment-info）

**用户确认**: ✅ 流程执行规则设计合适，确认通过（2026-04-23）

**确认结论**: 标准流程6节点（银行卡领取）和万能账户流程5节点（跳过payment-info）清晰明确，流程差异说明准确。

---

### 7.5 条件分支规则概览设计

```markdown
## 条件分支规则概览

### 保单列表入口节点分支（LB节点）

**触发条件**: `policy-list-entry` 节点的LB节点规则校验结果 `checkStatus` 值

**分支逻辑**:
- **如果** `checkStatus = "0"`（阻断）: **流程终止**，弹窗提示"该保单暂不支持红利领取"
- **如果** `checkStatus = "1"`（通过）: **路由到** `info-input` 节点（信息录入页）

---

### 信息录入节点分支（XQ节点）

**触发条件**: `info-input` 节点的XQ节点规则校验结果 `checkStatus` 值

**分支逻辑**:
- **如果** `checkStatus = "0"`（阻断）: **流程终止**，弹窗提示规则校验未通过
- **如果** `checkStatus = "1"`（通过）:
  - getType = "2"（银行卡领取）: **路由到** `payment-info` 节点
  - getType = "6"（万能账户领取）: **路由到** `confirmation` 节点（跳过payment-info）
- **如果** `checkStatus = "2"`（非阻断提示）: 弹窗确认后，**路由到** payment-info或confirmation节点
- **如果** `checkStatus = "3"`（反洗钱）: **路由到** 外部bbedorUrl补充资料页面
- **如果** `checkStatus = "4"`（需影像件）: **路由到** 外部certFile影像件上传页面

---

### 身份识别节点分支（method决策）

**触发条件**: `verification` 节点的认证方式数组 `method` 值

**分支逻辑**:
- **如果** `method[0] = "1"`（短信验证）: 执行短信验证流程 → 判断method[1]是否为人脸识别
- **如果** `method[0] = "2"`（人脸识别）: 执行人脸识别流程 → 判断method[1]是否为短信验证
- **如果** `method[0] = "1_2"`（组合认证，先短信后人脸）: 执行双重验证流程
- **如果** `method[0] = "2_1"`（组合认证，先人脸后短信）: 执行双重验证流程
- **如果** `method[0] = "4"`（无需识别）: 直接提交申请，无需身份认证

---

### 申请结果节点分支（edorStatus决策）

**触发条件**: `result` 节点的提交结果 `edorStatus` 值

**分支逻辑**:
- **如果** `edorStatus = "0"`（无需审批）+ getType = "2"（银行卡）: 提示"领取金额预计在1-5个工作日内到账"
- **如果** `edorStatus = "0"`（无需审批）+ getType = "6"（万能账户）: 提示"转入万能账户成功"
- **如果** `edorStatus = "2"`（等待审批）+ getType = "2"（银行卡）: 提示"申请成功，请等待审批"
- **如果** `edorStatus = "2"`（等待审批）+ getType = "6"（万能账户）: 提示"申请成功，请等待审批"

详细条件分支规则见：[references/routing-rules.md](references/routing-rules.md)
```

**设计要点**：
- **4个关键决策点**：LB节点校验、XQ节点校验、method认证、edorStatus结果
- **中文关键字**：如果、否则、路由到、流程终止（与pension-application保持一致）
- **分支逻辑详细**：每个决策点列出所有分支可能性
- **路由规则引用**：指向references/routing-rules.md详细规则

**与pension-application对比**：
- pension-application：1个主要决策点（age>=60判断，2分支）
- dividend-application：4个主要决策点（checkStatus、getType、method、edorStatus，共多分支）
- **复杂度差异**：dividend-application的分支规则比pension-application复杂得多

**用户确认**: ✅ 条件分支规则概览设计合适，确认通过（2026-04-23）

**确认结论**: 4个关键决策点（LB节点、XQ节点、method、edorStatus）的分支逻辑清晰完整，中文关键字使用规范。

---

### 7.6 数据流转规则概览设计

```markdown
## 数据流转规则概览

### 节点间数据传递

**数据流向**:
- `policy-list-entry` → 保单号、LB节点校验结果传递给 `info-input`
- `info-input` → 险种列表、领取金额、领取方式、保全订单号传递给后续节点
- `payment-info` → 银行卡信息传递给 `confirmation`（仅银行卡领取场景）
- `confirmation` → 确认信息传递给 `verification`
- `verification` → 身份认证结果、可回溯码传递给提交接口
- `result` → 提交结果展示给用户

---

### Redis存储策略

**存储时机**: 每个关键节点完成后保存数据到Redis

**Redis Key**: `edorOrderNo`（保全订单号，由saveEdorMian生成）

**存储内容**:
- **SaveEdorDTO**: 保全申请数据完整对象
  - edorOrderNo: 保全订单号
  - edorType: 保全类型（固定值"DB"）
  - contNo: 保单号
  - getType: 领取方式（"2"银行卡，"6"万能账户）
  - sumGetMoney: 合计领取金额
  - riskInfoList: 险种领取信息列表
  - bankInfo: 银行卡信息（银行卡领取场景）
  - idCardFrontOssKey: 身份证正面影像件（影像件场景）
  - idCardBackOssKey: 身份证反面影像件（影像件场景）

**TTL**: 86400秒（24小时后过期）

**过期处理**: Session过期后需重新开始流程

---

### 保全订单状态流转

**状态流转路径**:
1. **申请中（status="01"）**: saveEdorMian创建保全订单时设置
2. **已提交（status="02"）**: edorSubmit提交成功后更新
3. **已完成（status="SV"）**: edorStatus=0（无需审批）自动处理完成
4. **退回（status="RM"）**: 核心系统退回申请，需用户修改后重新提交

**状态查询**: queryEdorApplyData接口查询保全订单状态和数据

---

详细数据流转规则见：[references/data-flow.md](references/data-flow.md)
```

**设计要点**：
- **节点间数据传递**：清晰描述每个节点传递给下一节点的关键数据
- **Redis存储策略**：明确Redis Key、存储内容、TTL、过期处理
- **保全订单状态流转**：4个状态（申请中、已提交、已完成、退回）流转路径清晰
- **数据流转规则引用**：指向references/data-flow.md详细规则

**与pension-application对比**：
- pension-application：身份证验证算法（18位校验、地区码、出生日期、校验码）+ 省市区联动验证
- dividend-application：规则校验算法（2节点多规则）+ 银行卡验证算法（3步骤）+ 身份认证验证算法（2方式）
- **关键差异**：
  - pension-application验证规则聚焦身份证和地址验证
  - dividend-application验证规则更复杂（规则校验、银行卡、身份认证三类别）
  - dividend-application的XQ节点校验有5种checkStatus状态，分支逻辑复杂

**用户确认**: ✅ 验证规则概览设计合适，确认通过（2026-04-23）

**确认结论**: 三大验证类别清晰（规则校验、银行卡、身份认证），LB节点+XQ节点校验规则详细，银行卡验证三步骤明确，身份认证验证算法完整。

---

### 7.8 Gotchas（关键注意事项）设计

```markdown
## Gotchas（关键注意事项）

### 跨工具使用注意事项

1. **文件路径引用**:
   - 所有节点文件和规则文件使用相对路径引用
   - 示例：`assets/ui/policy-list-entry.md`（从 SKILL.md 开始）

2. **节点文件加载顺序**:
   - Agent 应按流程执行顺序加载节点文件（节点1 → 节点6）
   - 不一次性加载所有节点文件（避免上下文膨胀）

3. **条件关键字中文**:
   - 使用中文关键字：**如果**、**否则**、**路由到**、**流程终止**
   - 使用双星号强调关键字（便于识别）

4. **checkStatus判断时机**:
   - LB节点校验结果（checkStatus）在保单列表入口节点判断
   - XQ节点校验结果（checkStatus）在信息录入节点判断
   - **不要** 在后续节点中重新判断checkStatus

5. **Redis数据持久化**:
   - 每个关键节点完成后保存数据到Redis（saveEdorApplyData）
   - Redis Key为edorOrderNo（保全订单号）
   - TTL为86400秒（24小时）

6. **Session过期管理**:
   - Session 24小时后过期（Redis TTL过期）
   - 过期后需重新开始流程，无法恢复历史数据

7. **万能账户流程跳过payment-info**:
   - getType=6（万能账户领取）时，跳过payment-info节点
   - **不要** 为万能账户场景加载payment-info.md文件
   - 直接从info-input节点路由到confirmation节点

8. **银行卡验证顺序**:
   - 新增银行卡场景：normalBankSign → 用户输入验证码 → bankSignCodeSubmit → bankCardAuthentication
   - 已签约银行卡场景：直接使用，无需重新签约
   - **注意**：bankCardAuthentication必须在bankSignCodeSubmit成功后执行

9. **身份认证method数组解析**:
   - method为数组类型，method[0]为主要认证方式
   - method[1]为次要认证方式（组合认证场景）
   - method[0]="1_2"或"2_1"表示组合认证（先执行第一个，再执行第二个）
   - **不要** 错误解析method数组顺序

10. **edorStatus+getType组合提示**:
    - 申请结果页需根据edorStatus和getType组合判断提示信息
    - **不要** 仅根据edorStatus判断提示（会遗漏场景）
    - 4种组合场景：
      - edorStatus=0 + getType=2："领取金额预计在1-5个工作日内到账"
      - edorStatus=0 + getType=6："转入万能账户成功"
      - edorStatus=2 + getType=2："申请成功，请等待审批"
      - edorStatus=2 + getType=6："申请成功，请等待审批"
```

**设计要点**：
- **10个关键注意事项**：比pension-application多2个（pension-application有8个）
- **新增注意事项**：
  - 第7项：万能账户流程跳过payment-info节点（getType=6场景特殊处理）
  - 第8项：银行卡验证顺序（签约 → 鉴权步骤顺序）
  - 第9项：身份认证method数组解析（组合认证顺序解析）
  - 第10项：edorStatus+getType组合提示（4种组合场景提示逻辑）

**与pension-application对比**：
- pension-application：8个Gotchas（关注age判断、派生字段、材料清单）
- dividend-application：10个Gotchas（关注checkStatus判断时机、Redis持久化、getType跳过节点、银行卡验证顺序、method数组解析、edorStatus+getType组合）
- **关键差异**：
  - dividend-application的Gotchas更复杂，涉及多个决策点判断时机
  - dividend-application有银行卡验证顺序和method数组解析的特殊逻辑
  - dividend-application有edorStatus+getType组合提示的复杂场景

**用户确认**: ✅ Gotchas设计合适，10个关键注意事项清晰明确，确认通过（2026-04-23）

**确认结论**: 10个Gotchas覆盖关键注意事项，新增4项特殊逻辑，与pension-application共通6项。

---

### 7.9 使用示例设计

```markdown
## 使用示例

### 示例 1：实现保单列表入口节点

**步骤**:
1. 读取节点配置文件：[assets/ui/policy-list-entry.md](assets/ui/policy-list-entry.md)
2. 按字段定义创建保单列表页面组件
3. 实现LB节点规则校验算法（见 [references/validation-rules.md](references/validation-rules.md)）
4. 根据 checkStatus 值判断下一步路由

**代码示例**（伪代码）:

```typescript
// 读取节点配置
const nodeConfig = readMarkdown('assets/ui/policy-list-entry.md');

// 创建保单列表页面
const policyListPage = createPolicyList(nodeConfig.fields);

// 用户点击"红利领取"按钮
policyListPage.onDividendButtonClick(async (contNo) => {
  // 调用LB节点规则校验接口
  const lbCheckResult = await endorRuleCheck({
    edorType: "DB",
    contNo: contNo,
    checkPosition: "LB",
    edorAcceptNo: "",
    riskInfoList: [],
    spareData: {}
  });

  // 判断checkStatus分支
  if (lbCheckResult.checkStatus === "0") {
    // 阻断：弹窗提示，流程终止
    showModal(lbCheckResult.checkStatusDesc);
    terminateFlow();
  } else if (lbCheckResult.checkStatus === "1") {
    // 通过：路由到信息录入节点
    routeTo('info-input', { contNo });
  }
});
```

---

### 示例 2：实现信息录入节点条件分支路由

**步骤**:
1. 在 `info-input` 节点完成后，获取 checkStatus 值
2. 应用条件分支规则（见 [references/routing-rules.md](references/routing-rules.md)）
3. **如果** `checkStatus = "1"`:
   - getType = "2": **路由到** `payment-info`（银行卡领取）
   - getType = "6": **路由到** `confirmation`（万能账户领取，跳过payment-info）
4. **如果** `checkStatus = "0"`: **流程终止**
5. **如果** `checkStatus = "2"`: 弹窗确认后继续
6. **如果** `checkStatus = "3"`: **路由到** bbedorUrl（补充资料）
7. **如果** `checkStatus = "4"`: **路由到** certFile（上传影像件）

**代码示例**（伪代码）:

```typescript
// 获取 XQ节点校验结果
const xqCheckResult = await endorRuleCheck({
  edorType: "DB",
  contNo: contNo,
  checkPosition: "XQ",
  edorAcceptNo: "",
  riskInfoList: selectedRisks,
  spareData: { getType, sumGetMoney }
});

// 应用路由规则
switch (xqCheckResult.checkStatus) {
  case "0":
    // 阻断：流程终止
    showModal(xqCheckResult.checkStatusDesc);
    terminateFlow();
    break;

  case "1":
    // 通过：根据getType路由
    if (getType === "2") {
      // 银行卡领取：保存保全订单 → 路由到payment-info
      const edorOrderNo = await saveEdorMian({ contNo, edorType: "DB" });
      await saveEdorApplyData({ edorOrderNo, saveType: "0", ...formData });
      routeTo('payment-info', { edorOrderNo });
    } else if (getType === "6") {
      // 万能账户领取：保存保全订单 → 路由到confirmation（跳过payment-info）
      const edorOrderNo = await saveEdorMian({ contNo, edorType: "DB" });
      await saveEdorApplyData({ edorOrderNo, saveType: "0", ...formData });
      routeTo('confirmation', { edorOrderNo });
    }
    break;

  case "2":
    // 非阻断提示：弹窗确认后继续
    const confirmed = await showModalConfirm(xqCheckResult.checkStatusDesc);
    if (confirmed) {
      routeTo(getType === "2" ? 'payment-info' : 'confirmation');
    }
    break;

  case "3":
    // 反洗钱：跳转补充资料页面
    routeToExternal(xqCheckResult.bbedorUrl);
    break;

  case "4":
    // 需影像件：跳转影像件上传页面
    routeToExternal(xqCheckResult.certFileUrl);
    break;
}
```

---

### 示例 3：处理身份认证 method 数组

**步骤**:
1. 读取 `verification` 节点配置
2. 获取认证方式数组 method
3. 解析 method[0] 值判断主要认证方式
4. **如果** method[0] = "1_2": 先短信验证，后人脸识别
5. **如果** method[0] = "2_1": 先人脸识别，后短信验证
6. **如果** method[0] = "1": 仅短信验证
7. **如果** method[0] = "2": 仅人脸识别
8. **如果** method[0] = "4": 无需认证，直接提交

**代码示例**（伪代码）:

```typescript
// 获取认证方式
const authResult = await getMultRiskEdorAuth({ edorOrderNo, sumGetMoney });
const method = authResult.method; // 数组类型

// 解析method[0]判断认证流程
if (method[0] === "1_2") {
  // 组合认证：先短信后人脸
  await executeSMSVerification();
  await executeFaceVerification();
  handleSubmit();
} else if (method[0] === "2_1") {
  // 组合认证：先人脸后短信
  await executeFaceVerification();
  await executeSMSVerification();
  handleSubmit();
} else if (method[0] === "1") {
  // 仅短信验证
  await executeSMSVerification();
  // 判断method[1]是否需要人脸识别
  if (method[1] === "2") {
    await executeFaceVerification();
  }
  handleSubmit();
} else if (method[0] === "2") {
  // 仅人脸识别
  await executeFaceVerification();
  // 判断method[1]是否需要短信验证
  if (method[1] === "1") {
    await executeSMSVerification();
  }
  handleSubmit();
} else if (method[0] === "4") {
  // 无需认证：直接提交
  handleSubmit();
}
```

---

### 示例 4：处理申请结果 edorStatus+getType 组合提示

**步骤**:
1. 提交申请后获取 edorStatus 和 getType 值
2. 根据 edorStatus+getType 组合判断提示信息
3. **如果** edorStatus=0 + getType=2: "领取金额预计在1-5个工作日内到账"
4. **如果** edorStatus=0 + getType=6: "转入万能账户成功"
5. **如果** edorStatus=2 + getType=2: "申请成功，请等待审批"
6. **如果** edorStatus=2 + getType=6: "申请成功，请等待审批"

**代码示例**（伪代码）:

```typescript
// 提交申请
const submitResult = await edorSubmit({ edorOrderNo, ...submitData });

// 判断edorStatus+getType组合提示
if (submitResult.resultCode === "1") {
  // 提交成功
  const edorStatus = submitResult.edorStatus;
  const getType = formData.getType;

  // 组合判断提示信息
  let resultMessage = "";
  if (edorStatus === "0" && getType === "2") {
    resultMessage = "领取金额预计在1-5个工作日内到账，请您耐心等待";
  } else if (edorStatus === "0" && getType === "6") {
    resultMessage = "转入万能账户成功";
  } else if (edorStatus === "2" && getType === "2") {
    resultMessage = "申请成功，请等待审批，可在微信公众号查询变更进度";
  } else if (edorStatus === "2" && getType === "6") {
    resultMessage = "申请成功，请等待审批";
  }

  // 路由到result节点
  routeTo('result', { success: "1", message: resultMessage });
} else {
  // 提交失败
  routeTo('result', { success: "2", message: submitResult.resultInfo });
}
```
```

**设计要点**：
- **4个完整示例**：保单列表入口节点、信息录入条件分支路由、身份认证method数组解析、申请结果组合提示
- **每个示例包含**：步骤说明 + 代码示例（伪代码）+ 分支逻辑展示
- **代码示例详细**：使用TypeScript伪代码，清晰展示关键逻辑和分支判断
- **示例覆盖关键场景**：LB节点校验、XQ节点5分支路由、method数组解析、edorStatus+getType组合判断

**与pension-application对比**：
- pension-application：3个示例（实现身份验证节点、实现条件分支路由、处理特殊审核AI判断）
- dividend-application：4个示例（保单列表入口节点、信息录入条件分支路由、身份认证method数组解析、申请结果组合提示）
- **关键差异**：
  - dividend-application示例更多（4个 vs 3个），覆盖更复杂场景
  - dividend-application的示例2展示XQ节点5分支路由（checkStatus="0"/"1"/"2"/"3"/"4"）
  - dividend-application的示例3展示method数组解析逻辑（组合认证场景）
  - dividend-application的示例4展示edorStatus+getType组合判断（4种组合）

**用户确认**: ✅ 使用示例设计合适，4个示例覆盖关键场景，代码示例清晰，确认通过（2026-04-23）

**确认结论**: 4个使用示例完整，示例2展示5分支路由逻辑，示例3展示method数组解析，示例4展示edorStatus+getType组合判断。

---

### 7.10 输出格式要求和Progressive Disclosure设计

```markdown
## 输出格式要求

当 Agent 使用此 skill 实现红利领取流程时，应创建以下文件结构：

```
generated/flow-configs/
├── dividend-application-schema.ts        # TypeScript 类型定义（SaveEdorDTO、CheckStatusResult等）

components/dividend-application/
├── PolicyListEntry.tsx                   # 保单列表入口组件
├── InfoInput.tsx                         # 信息录入组件
├── PaymentInfo.tsx                       # 收付费信息组件（银行卡填写）
├── Confirmation.tsx                      # 信息确认组件
├── Verification.tsx                      # 身份识别组件
└── Result.tsx                            # 申请结果组件

app/dividend-application/
└── page.tsx                              # 流程主页面（路由控制）

__tests__/flows/
└── dividend-application.test.ts          # 集成测试（覆盖6节点流程）
```

---

## Progressive Disclosure 工作原理

此 skill 使用渐进式披露来高效管理上下文：

### 1. **发现阶段**（Session 启动时）:
   - Agent 只加载 YAML frontmatter（`name`、`description`）
   - Token 消耗：约 50-100 tokens
   - 目的：判断 Skill 是否相关（用户是否提到红利领取、红利申请等关键词）

### 2. **激活阶段**（任务匹配时）:
   - Agent 加载完整 SKILL.md 内容
   - Token 消耗：约 5000-6000 tokens（符合规范推荐）
   - 目的：获取流程概览、节点索引、执行规则、条件分支、数据流转、验证规则概览

### 3. **资源加载阶段**（按需）:
   - Agent 按流程执行顺序逐个加载节点文件（assets/ui/*.md）
   - Agent 按需加载规则文件（references/*.md）
   - Token 消耗：
     - 每个节点文件约 500-1000 tokens
     - 每个规则文件约 2000-3000 tokens
   - 目的：获取详细配置和算法细节

### **关键原则**: 
- **不要**一次性加载所有节点和规则文件，避免上下文膨胀
- **推荐**按执行顺序加载：policy-list-entry → info-input → payment-info → confirmation → verification → result
- **推荐**在需要验证算法时才加载 validation-rules.md
- **推荐**在需要路由判断时才加载 routing-rules.md
- **推荐**在需要数据流转细节时才加载 data-flow.md
```

**设计要点**：
- **输出格式要求**：
  - 6个节点组件（PolicyListEntry、InfoInput、PaymentInfo、Confirmation、Verification、Result）
  - TypeScript类型定义（dividend-application-schema.ts）
  - 主页面（app/dividend-application/page.tsx）
  - 集成测试（__tests__/flows/dividend-application.test.ts）

- **Progressive Disclosure三层机制**：
  - **发现阶段**：YAML frontmatter（50-100 tokens）判断相关性
  - **激活阶段**：完整SKILL.md（5000-6000 tokens）获取概览
  - **资源加载阶段**：按需加载节点和规则文件（500-3000 tokens/文件）

- **关键原则**：
  - 不一次性加载所有文件（避免上下文膨胀）
  - 按执行顺序加载6个节点文件
  - 按需加载3个规则文件

**与pension-application对比**：
- pension-application：输出5个节点组件 + 主页面，Progressive Disclosure机制相同
- dividend-application：输出6个节点组件 + 主页面（多1个PolicyListEntry组件）
- **关键差异**：
  - dividend-application输出文件数量更多（6节点 vs 5节点）
  - dividend-application的SKILL.md内容更丰富（约6000 tokens vs 约5000 tokens）
  - Progressive Disclosure机制保持一致

**用户确认**: ✅ 输出格式要求和Progressive Disclosure设计合适，确认通过（2026-04-23）

**确认结论**: 输出文件结构清晰（6节点组件+主页面+类型定义+测试），Progressive Disclosure三层机制设计合理。

---

### 7.11 Section 2（SKILL.md内容大纲）完成总结

**完成时间**: 2026-04-23

**确认结果**: ✅ Section 2全部确认完成（共10个子section）

**Section 2确认清单**：
1. ✅ Section 2.1：YAML Frontmatter设计（name、description、metadata）
2. ✅ Section 2.2：流程概述设计（流程名称、用途、适用场景、节点总数、关键决策点）
3. ✅ Section 2.3：流程节点索引设计（6节点索引表格）
4. ✅ Section 2.4：流程执行规则设计（标准流程6节点、万能账户流程5节点）
5. ✅ Section 2.5：条件分支规则概览设计（4个关键决策点）
6. ✅ Section 2.6：数据流转规则概览设计（节点间传递、Redis存储、保全订单状态流转）
7. ✅ Section 2.7：验证规则概览设计（规则校验、银行卡验证、身份认证验证）
8. ✅ Section 2.8：Gotchas设计（10个关键注意事项）
9. ✅ Section 2.9：使用示例设计（4个完整示例）
10. ✅ Section 2.10：输出格式要求和Progressive Disclosure设计

**Section 2结论**: SKILL.md内容大纲设计完成，包含10个核心章节，符合Agent Skills规范，与pension-application结构保持一致但内容更复杂（6节点 vs 5节点，4决策点 vs 1决策点）。

---

## 八、Section 3：README.md内容大纲设计

### 8.1 README.md章节结构

**章节清单**（共15章节，与pension-application保持一致）：

```markdown
# Dividend Application Flow Skill

> 符合 Agent Skills 规范的红利领取流程技能包

## Skill 概述
（名称、描述、用途、触发关键词）

## 文件结构
（完整目录树：SKILL.md + README.md + assets/ui/（6节点） + references/（3规则））

## 如何使用此 Skill
（在Agent中使用 + 手动读取和使用）

## Progressive Disclosure 工作原理
（三层加载机制：发现、激活、资源加载）

## 跨工具使用指南
（Claude Code、GitHub Copilot、OpenAI Codex、其他兼容Agent）

## Skill 内容说明
（SKILL.md + assets/ui/*.md + references/*.md三大类文件说明）

## 交付说明
（自包含交付包说明：包含内容、不包含内容、交付方式）

## 技术栈无关性
（前端实现、后端实现、数据库实现说明）

## 验证算法说明
（规则校验算法 + 银行卡验证算法 + 身份认证验证算法）

## 条件路由说明
（路由规则概览：5种路由决策点）

## 数据流转说明
（数据流转概览：节点间传递、Redis存储、保全订单状态流转）

## 常见问题
（Q&A格式，红利领取特定问题）

## 示例项目
（伪代码示例路径）

## 更新和维护
（版本管理说明）

## 相关资源
（Agent Skills规范链接）

## 联系和反馈
（联系方式）

## 许可和版权
（许可说明）
```

**设计要点**：
- **15章节结构**：与pension-application保持一致
- **章节内容调整**：
  - 文件结构：6节点 + 3规则文件（vs pension-application的5节点 + 3规则）
  - Skill内容说明：6个节点文件说明（vs pension-application的5个）
  - 验证算法说明：规则校验算法 + 银行卡验证算法 + 身份认证验证算法（vs pension-application的身份证验证算法 + 省市区联动验证）
  - 条件路由说明：5种路由决策点（vs pension-application的age判断路由）
  - 数据流转说明：Redis存储 + 保全订单状态流转（vs pension-application的Session管理）
  - 常见问题：增加红利领取特定问题（万能账户跳过节点、银行卡验证顺序等）

**与pension-application对比**：
- pension-application：15章节，聚焦身份证验证、年龄判断路由、Session管理
- dividend-application：15章节（章节结构相同），聚焦规则校验、银行卡验证、身份认证、Redis存储、保全订单状态
- **关键差异**：
  - 节点数量差异：dividend-application的README中节点文件列表为6个（vs 5个）
  - 验证算法差异：dividend-application为规则校验+银行卡+身份认证三类别（vs 身份证+省市区二类别）
  - 路由规则差异：dividend-application为5种决策点（vs 1种age判断）
  - 数据流转差异：dividend-application为Redis存储+保全订单状态（vs Session管理）

**用户确认**: ✅ README.md章节结构合适，15章节与pension-application保持一致，内容差异明确，确认通过（2026-04-23）

**确认结论**: README.md设计完成，15章节结构清晰，Skill概述、文件结构、使用方法、Progressive Disclosure、验证算法、路由规则、数据流转等章节完整。

---

### 8.2 Section 3完成总结

**完成时间**: 2026-04-23

**确认结果**: ✅ Section 3（README.md内容大纲）确认完成

**Section 3结论**: README.md设计完成，15章节结构符合Agent Skills规范，与pension-application保持一致但内容根据红利领取业务调整（6节点、规则校验算法、银行卡验证、Redis存储等）。

---

## 九、Section 4：6个节点配置文件内容大纲设计

### 9.1 节点配置文件统一模板结构

**模板结构**（8章节，与pension-application保持一致）：

```markdown
---
name: {{节点ID}}
description: {{节点描述}}
metadata:
  nodeId: "{{节点ID}}"
  nodeName: "{{节点名称}}"
  componentName: "{{建议组件名称}}"
  executionOrder: {{执行序号}}
---

# {{节点名称}}节点配置

## 节点信息
（节点ID、节点名称、建议组件名称、执行顺序、前置节点、后置节点）

## 字段定义
（表格形式：字段名、数据类型、必填、验证规则、说明）

## 派生字段
（自动计算的衍生字段列表）

## 节点规则
（该节点特有的业务规则）

## 验证规则
（详细验证算法引用：../references/validation-rules.md）

## 下一步路由
（路由决策字段 + 分支逻辑）

## API接口列表
（该节点调用的API接口清单）

## 数据持久化
（节点数据保存策略）
```

**用户确认**: ✅ 节点配置文件统一模板结构合适，8章节完整，确认通过（2026-04-23）

**确认结论**: 模板结构与pension-application保持一致，包含节点信息、字段定义、派生字段、节点规则、验证规则、下一步路由、API接口列表、数据持久化8章节。

---

### 9.2 节点1：policy-list-entry.md内容大纲

**节点信息**：
- nodeId: "policy-list-entry"
- nodeName: "保单列表入口"
- componentName: "PolicyListEntry"
- executionOrder: 1
- 前置节点: 无（入口节点）
- 后置节点: info-input

**核心功能**：
- 显示保单列表页面
- 用户点击"红利领取"按钮触发LB节点规则校验
- 根据checkStatus判断是否允许进入流程

**字段定义**（5个字段）：
| 字段名 | 类型 | 必填 | 说明 |
|-------|-----|------|------|
| contNo | String | 是 | 保单号 |
| checkStatus | String | 是 | LB节点校验结果（"0"阻断，"1"通过） |
| checkStatusDesc | String | 否 | 校验结果描述（阻断原因） |
| edorType | String | 是 | 保全类型（固定值"DB"） |
| checkPosition | String | 是 | 校验节点位置（固定值"LB"） |

**下一步路由**：
- **如果** checkStatus = "0"（阻断）：**流程终止**，弹窗提示checkStatusDesc
- **如果** checkStatus = "1"（通过）：**路由到** info-input节点

**API接口列表**：
1. edorPolicyDetails - 查询保单详情
2. endorRuleCheck(LB) - LB节点规则校验

---

### 9.3 节点2：info-input.md内容大纲

**节点信息**：
- nodeId: "info-input"
- nodeName: "信息录入"
- componentName: "InfoInput"
- executionOrder: 2
- 前置节点: policy-list-entry
- 后置节点: payment-info（getType=2）或 confirmation（getType=6）

**核心功能**：
- 查询保单详情（险种列表、银行卡列表）
- 选择险种（Checkbox.Group）
- 输入领取金额（Input）
- 选择领取方式（Picker：银行卡/万能账户）
- 触发XQ节点规则校验（5分支）

**字段定义**（8个字段）：
| 字段名 | 类型 | 必填 | 说明 |
|-------|-----|------|------|
| riskInfoList | Array | 是 | 险种领取信息列表 |
| getType | String | 是 | 领取方式（"2"银行卡，"6"万能账户） |
| sumGetMoney | String | 是 | 合计领取金额 |
| checkStatus | String | 是 | XQ节点校验结果（"0"/"1"/"2"/"3"/"4"） |
| checkStatusDesc | String | 否 | 校验结果描述 |
| edorOrderNo | String | 是 | 保全订单号（saveEdorMian生成） |
| transferPremiumRatio | String | 否 | 万能账户初始费用比例（万能账户场景） |
| bbedorUrl | String | 否 | 补充资料跳转URL（checkStatus=3场景） |

**下一步路由**：
- **如果** checkStatus = "0"（阻断）：**流程终止**
- **如果** checkStatus = "1"（通过）：
  - getType = "2"：**路由到** payment-info
  - getType = "6"：**路由到** confirmation（跳过payment-info）
- **如果** checkStatus = "2"（非阻断提示）：弹窗确认后继续
- **如果** checkStatus = "3"（反洗钱）：**路由到** bbedorUrl（补充资料）
- **如果** checkStatus = "4"（需影像件）：**路由到** certFile（影像件上传）

**API接口列表**：
1. edorPolicyDetails - 查询保单详情
2. endorRuleCheck(XQ) - XQ节点规则校验
3. saveEdorMian - 创建保全订单
4. saveEdorApplyData(saveType=0) - 保存申请数据

---

### 9.4 节点3：payment-info.md内容大纲

**节点信息**：
- nodeId: "payment-info"
- nodeName: "收付费信息"
- componentName: "PaymentInfo"
- executionOrder: 3
- 前置节点: info-input
- 后置节点: confirmation

**核心功能**：
- 查询已签约银行卡列表
- 填写银行卡信息（BankCard组件）
- 银行签约验证（新增银行卡场景）
- 银行卡鉴权验证
- 保存银行卡信息

**字段定义**（7个字段）：
| 字段名 | 类型 | 必填 | 说明 |
|-------|-----|------|------|
| bankCode | String | 是 | 银行编码 |
| bankAccNo | String | 是 | 银行卡号 |
| accName | String | 是 | 持卡人姓名 |
| mobile | String | 是 | 银行预留手机号 |
| bankSignCode | String | 是 | 签约验证码（新增银行卡场景） |
| isSigned | Boolean | 是 | 是否已签约银行卡 |
| authenticationResult | String | 是 | 鉴权结果（"成功"或"失败"） |

**节点规则**：
- getType=6（万能账户领取）跳过此节点
- 新增银行卡需银行签约验证（normalBankSign → bankSignCodeSubmit）
- 已签约银行卡直接使用，无需重新签约

**API接口列表**：
1. existBankInfoList - 查询已签约银行卡
2. bankList - 查询支持银行列表
3. normalBankSign - 银行签约验证码发送
4. bankSignCodeSubmit - 签约验证码确认
5. bankCardAuthentication - 银行卡鉴权验证
6. saveEdorApplyData(saveType=2) - 保存银行卡信息

---

### 9.5 节点4：confirmation.md内容大纲

**节点信息**：
- nodeId: "confirmation"
- nodeName: "信息确认"
- componentName: "Confirmation"
- executionOrder: 4
- 前置节点: payment-info（银行卡）或 info-input（万能账户）
- 后置节点: verification

**核心功能**：
- 查询申请数据（queryEdorApplyData）
- 显示领取详情（领取金额、险种数量、领取方式）
- 显示险种详情（险种名称、红利余额、领取金额）
- 显示银行卡信息（银行卡领取场景）
- 显示万能账户费用提示（万能账户领取场景）

**字段定义**（6个字段）：
| 字段名 | 类型 | 必填 | 说明 |
|-------|-----|------|------|
| sumGetMoney | String | 是 | 合计领取金额 |
| riskCount | Number | 是 | 领取险种数量 |
| getType | String | 是 | 领取方式 |
| riskInfoList | Array | 是 | 险种详情列表 |
| bankInfo | Object | 否 | 银行卡信息（银行卡领取场景） |
| transferPremiumRatio | String | 否 | 万能账户初始费用比例 |

**API接口列表**：
1. queryEdorApplyData - 查询申请数据

---

### 9.6 节点5：verification.md内容大纲

**节点信息**：
- nodeId: "verification"
- nodeName: "身份识别"
- componentName: "Verification"
- executionOrder: 5
- 前置节点: confirmation
- 后置节点: result

**核心功能**：
- 获取认证方式（getMultRiskEdorAuth）
- 解析method数组判断认证流程
- 短信验证（SMSVerify组件）
- 人脸识别（FaceVerify组件）
- 组合认证（先短信后人脸 或 先人脸后短信）
- 无需认证场景（method="4"）

**字段定义**（5个字段）：
| 字段名 | 类型 | 必填 | 说明 |
|-------|-----|------|------|
| method | Array | 是 | 认证方式数组 |
| phoneList | Array | 否 | 手机号列表（短信验证场景） |
| smsCode | String | 否 | 短信验证码（短信验证场景） |
| faceNo | String | 否 | 人脸识别流水号（人脸识别场景） |
| faceStatus | String | 否 | 人脸识别结果（"1"成功，"0"失败） |

**下一步路由**：
- method[0] = "1"：短信验证 → method[1]判断
- method[0] = "2"：人脸识别 → method[1]判断
- method[0] = "1_2"：组合认证（先短信后人脸）
- method[0] = "2_1"：组合认证（先人脸后短信）
- method[0] = "4"：无需认证 → 直接提交

**API接口列表**：
1. getMultRiskEdorAuth - 获取认证方式
2. getPhoneList - 获取手机号列表
3. sendSmsCode - 发送短信验证码
4. validateSmsCode - 验证短信验证码
5. getFaceUrlDistribute - 获取人脸识别URL
6. getFaceResultDistribute - 获取人脸识别结果
7. getIseeBiz - 获取可回溯码
8. edorSubmit - 提交申请

---

### 9.7 节点6：result.md内容大纲

**节点信息**：
- nodeId: "result"
- nodeName: "申请结果"
- componentName: "Result"
- executionOrder: 6
- 前置节点: verification
- 后置节点: 无（流程结束节点）

**核心功能**：
- 显示申请成功/失败状态
- 显示edorStatus+getType组合提示
- 提供后续操作指引

**字段定义**（5个字段）：
| 字段名 | 类型 | 必填 | 说明 |
|-------|-----|------|------|
| success | String | 是 | 申请状态（"1"成功，"2"失败） |
| edorStatus | String | 是 | 提交结果状态（"0"无需审批，"2"等待审批） |
| getType | String | 是 | 领取方式 |
| resultMessage | String | 是 | 结果提示信息 |
| resultInfo | String | 否 | 失败原因详情 |

**节点规则**：
- edorStatus=0 + getType=2："领取金额预计在1-5个工作日内到账"
- edorStatus=0 + getType=6："转入万能账户成功"
- edorStatus=2 + getType=2："申请成功，请等待审批"
- edorStatus=2 + getType=6："申请成功，请等待审批"

**API接口列表**：无（此节点为结果展示，无API调用）

---

### 9.8 Section 4完成总结

**完成时间**: 2026-04-23

**确认结果**: ✅ Section 4（6个节点配置文件内容大纲）设计完成

**节点配置清单**：
1. ✅ policy-list-entry.md - 保单列表入口节点（LB节点校验，2分支）
2. ✅ info-input.md - 信息录入节点（XQ节点校验，5分支）
3. ✅ payment-info.md - 收付费信息节点（银行卡填写，getType=6跳过）
4. ✅ confirmation.md - 信息确认节点（领取详情展示）
5. ✅ verification.md - 身份识别节点（method数组解析，4认证方式）
6. ✅ result.md - 申请结果节点（edorStatus+getType组合提示）

**Section 4结论**: 6个节点配置文件大纲设计完成，每个节点包含节点信息、字段定义、核心功能、API接口列表、下一步路由等关键内容。

---

## 十、Section 5：3个规则文件内容大纲设计

### 10.1 validation-rules.md内容大纲

**文件结构**（6章节）：

```markdown
---
name: validation-rules
description: 红利领取流程验证规则完整算法
---

# 红利领取验证规则

## 一、规则校验算法
（LB节点规则校验算法 + XQ节点规则校验算法 + 算法示例伪代码）

## 二、银行卡验证算法
（银行卡号验证算法 + 银行卡鉴权验证算法 + 银行签约验证算法 + 算法示例伪代码）

## 三、身份认证验证算法
（短信验证码验证算法 + 人脸识别验证算法 + 算法示例伪代码）

## 四、完整验证规则索引
（验证规则分类总结）

## 五、验证规则与pension-application对比
（对比差异说明）

## 六、变更记录
（版本更新记录）
```

**核心内容**：
- **规则校验算法**：LB节点4项校验 + XQ节点6项校验 → checkStatus 5种状态
- **银行卡验证算法**：银行卡号验证（16-19位）+ 鉴权验证（4项）+ 签约验证（3步骤）
- **身份认证验证算法**：短信验证码（6位数字，5分钟有效期）+ 人脸识别（2步骤）
- **算法示例**：TypeScript伪代码，完整展示验证逻辑

**与pension-application对比**：
- pension-application：身份证验证算法（18位校验、地区码、校验码）+ 省市区联动验证
- dividend-application：规则校验算法 + 银行卡验证算法 + 身份认证验证算法
- **关键差异**：dividend-application验证规则更复杂，涉及多类别验证算法

**用户确认**: ✅ validation-rules.md内容大纲合适，6章节结构清晰，3大验证类别完整，算法示例详细，确认通过（2026-04-23）

---

### 10.2 routing-rules.md内容大纲

**文件结构**（6章节）：

```markdown
---
name: routing-rules
description: 红利领取流程路由规则完整逻辑
---

# 红利领取路由规则

## 一、LB节点路由规则
（checkStatus=0阻断流程终止，checkStatus=1通过路由到info-input）

## 二、XQ节点路由规则
（checkStatus 5分支路由逻辑详解：阻断、通过银行卡、通过万能账户、非阻断提示、反洗钱、需影像件）

## 三、getType分支路由规则
（getType=2银行卡领取→payment-info，getType=6万能账户领取→跳过payment-info→confirmation）

## 四、method认证路由规则
（method数组解析逻辑：method[0]=1短信、method[0]=2人脸、method[0]=1_2组合、method[0]=2_1组合、method[0]=4无需认证）

## 五、edorStatus结果路由规则
（edorStatus+getType组合提示：4种组合场景）

## 六、异常分支路由规则
（影像件上传路由、补充资料路由、退回修改路由）

## 七、完整路由流程图
（ASCII流程图：从保单列表入口到申请结果）

## 八、路由规则与pension-application对比
（对比差异说明）

## 九、变更记录
（版本更新记录）
```

**核心内容**：
- **LB节点路由**：checkStatus判断（2分支：阻断或通过）
- **XQ节点路由**：checkStatus判断（5分支：阻断、通过银行卡、通过万能账户、非阻断提示、反洗钱、需影像件）
- **getType路由**：领取方式判断（2分支：银行卡→payment-info，万能账户→跳过payment-info）
- **method路由**：认证方式判断（5分支：短信、人脸、组合1_2、组合2_1、无需认证）
- **edorStatus路由**：提交结果判断（4组合场景：edorStatus+getType）
- **异常分支路由**：影像件上传、补充资料、退回修改

**完整路由流程图示例**（ASCII）：
```
保单列表入口(LB)
  ↓ checkStatus=1
信息录入(XQ)
  ├─ checkStatus=0 → 流程终止
  ├─ checkStatus=1 + getType=2 → payment-info → confirmation → verification → result
  ├─ checkStatus=1 + getType=6 → confirmation → verification → result
  ├─ checkStatus=2 → 弹窗确认 → 继续
  ├─ checkStatus=3 → bbedorUrl补充资料 → 返回重新校验
  ├─ checkStatus=4 → certFile影像件上传 → 返回重新校验
```

**用户确认**: ✅ routing-rules.md内容大纲合适，9章节完整，5种路由决策点清晰，完整流程图详细，确认通过（2026-04-23）

---

### 10.3 data-flow.md内容大纲

**文件结构**（6章节）：

```markdown
---
name: data-flow
description: 红利领取流程数据流转完整规则
---

# 红利领取数据流转规则

## 一、节点间数据传递
（6节点数据传递路径：policy-list-entry → info-input → payment-info → confirmation → verification → result）

## 二、Redis存储策略
（Redis Key、存储内容SaveEdorDTO、TTL=86400秒、过期处理）

## 三、保全订单状态流转
（状态流转路径：申请中01 → 已提交02 → 已完成SV / 退回RM）

## 四、核心数据结构
（SaveEdorDTO字段定义、CheckStatusResult字段定义、BankInfoDTO字段定义）

## 五、数据流转完整路径图
（ASCII流程图：数据从入口到结果）

## 六、数据流转与pension-application对比
（对比差异说明）

## 七、变更记录
（版本更新记录）
```

**核心内容**：
- **节点间数据传递**：保单号、险种列表、领取金额、领取方式、银行卡信息、认证结果、提交结果
- **Redis存储策略**：
  - Redis Key：edorOrderNo（保全订单号）
  - 存储内容：SaveEdorDTO（保全申请数据完整对象）
  - TTL：86400秒（24小时后过期）
  - 过期处理：重新开始流程
- **保全订单状态流转**：
  - 申请中（status=01）：saveEdorMian创建
  - 已提交（status=02）：edorSubmit提交成功
  - 已完成（status=SV）：edorStatus=0自动处理
  - 退回（status=RM）：核心系统退回，需修改重新提交
- **核心数据结构**：
  - SaveEdorDTO：保全申请数据（9字段）
  - CheckStatusResult：规则校验结果（3字段）
  - BankInfoDTO：银行卡信息（4字段）

**用户确认**: ✅ data-flow.md内容大纲合适，7章节完整，Redis存储策略明确，保全订单4状态流转清晰，确认通过（2026-04-23）

---

### 10.4 Section 5完成总结

**完成时间**: 2026-04-23

**确认结果**: ✅ Section 5（3个规则文件内容大纲）全部确认完成

**规则文件清单**：
1. ✅ validation-rules.md - 验证规则（规则校验、银行卡验证、身份认证验证）
2. ✅ routing-rules.md - 路由规则（LB节点、XQ节点、getType、method、edorStatus、异常分支）
3. ✅ data-flow.md - 数据流转规则（节点间传递、Redis存储、保全订单状态流转）

**Section 5结论**: 3个规则文件大纲设计完成，包含完整验证算法、路由规则、数据流转规则，符合Agent Skills规范的自包含要求。

---

## 十一、Skill目录设计完整总结
**文档状态**: 进行中（Section 1已保存，等待用户确认）
### 11.1 设计完成状态

**设计时间**: 2026-04-23

**设计状态**: ✅ 全部Section设计完成

**确认清单**：
- ✅ Section 1：目录结构概览（节点范围、文件数量、自包含特性、差异对比）
- ✅ Section 2：SKILL.md内容大纲（10个子section完整）
- ✅ Section 3：README.md内容大纲（15章节结构）
- ✅ Section 4：6个节点配置文件内容大纲（完整节点信息、字段定义、路由逻辑）
- ✅ Section 5：3个规则文件内容大纲（验证算法、路由规则、数据流转规则）

---

### 11.2 最终目录结构确认

```
flows/dividend-application/
├── SKILL.md                              # 核心技能文件（约6000行）
├── README.md                             # 使用说明（约500行）
├── assets/
│   └── ui/
│       ├── policy-list-entry.md          # 节点1：保单列表入口（LB节点校验）
│       ├── info-input.md                 # 节点2：信息录入（XQ节点校验5分支）
│       ├── payment-info.md               # 节点3：收付费信息（银行卡填写）
│       ├── confirmation.md               # 节点4：信息确认
│       ├── verification.md               # 节点5：身份识别（method数组解析）
│       └── result.md                     # 节点6：申请结果（edorStatus+getType组合）
└── references/
    ├── validation-rules.md               # 验证规则（规则校验、银行卡、身份认证）
    ├── routing-rules.md                  # 路由规则（5决策点路由）
    └── data-flow.md                      # 数据流转规则（Redis存储、保全订单状态）
```

**文件总数**: 11个文件（2核心 + 6节点 + 3规则）

---

### 11.3 关键设计决策总结

1. **节点范围决策**: 包含入口节点 + 5个核心节点 = 6节点（vs pension-application的5节点）
2. **节点命名决策**: policy-list-entry + info-input + payment-info + confirmation + verification + result
3. **自包含结构决策**: 完整独立交付包，不依赖ApiGateway/docs，所有算法细节在references/目录
4. **验证规则决策**: 规则校验算法（LB+XQ节点）+ 银行卡验证算法（3步骤）+ 身份认证验证算法（2方式）
5. **路由规则决策**: 5种决策点（checkStatus LB/XQ、getType、method、edorStatus）+ 异常分支
6. **数据流转决策**: Redis存储（TTL=86400秒）+ 保全订单状态流转（4状态）

---

### 11.4 与pension-application关键差异

| 对比项 | pension-application | dividend-application |
|-------|--------------------|--------------------|
| **节点数量** | 5节点 | 6节点（增加入口节点） |
| **决策点** | 1个（age>=60判断） | 5个（checkStatus LB/XQ、getType、method、edorStatus） |
| **验证规则** | 身份证验证 + 省市区联动 | 规则校验 + 银行卡验证 + 身份认证验证 |
| **数据流转** | Session管理 | Redis存储 + 保全订单状态流转（4状态） |
| **流程复杂度** | 较简单 | 较复杂（5分支路由、4认证方式、组合提示） |

---

**设计文档已完整记录在**: `docs/superpowers/specs/2026-04-23-dividend-application-skill-design.md`

**下一步**: 提交设计文档给用户review，确认后调用writing-plans skill创建实施计划。

---

### 11.5 整体设计确认

**用户确认**: ✅ 整体设计满意，确认通过（2026-04-23）

**确认结论**: Skill目录设计全部完成，11个文件（2核心+6节点+3规则）设计完整，符合Agent Skills规范，准备进入实施计划阶段。

---

## 十二、设计完成总结

### 12.1 设计完成时间

**开始时间**: 2026-04-23
**完成时间**: 2026-04-23
**设计状态**: ✅ 已完成

---

### 12.2 设计文档状态

**文档版本**: v1.0.0
**文档状态**: 已完成（所有Section已确认）

---

### 12.3 确认过程总结

**Section确认清单**：
- ✅ Section 1：目录结构概览（5个确认问题逐个确认）
- ✅ Section 2：SKILL.md内容大纲（10个子section逐个确认）
- ✅ Section 3：README.md内容大纲（15章节结构确认）
- ✅ Section 4：6个节点配置文件内容大纲（统一模板 + 6节点详细内容）
- ✅ Section 5：3个规则文件内容大纲（验证、路由、数据流转规则）
- ✅ 整体设计确认：用户满意，准备进入实施计划

---

### 12.4 下一步行动

**下一步**: 提交设计文档到git，然后调用writing-plans skill创建dividend-application skill目录实施计划

---

## 十三、变更记录

| 日期 | 变更内容 | 变更人 | 备注 |
|------|---------|-------|------|
| 2026-04-23 | 创建设计文档，记录需求澄清和方案选择 | Claude Sonnet | Brainstorming阶段 |
| 2026-04-23 | 追加Section 1：目录结构概览，包含完整目录结构、文件数量、自包含特性、差异对比 | Claude Sonnet | Skill目录设计 |
| 2026-04-23 | 追加Section 2：SKILL.md内容大纲（10个子section） | Claude Sonnet | Skill目录设计 |
| 2026-04-23 | 追加Section 3：README.md内容大纲（15章节） | Claude Sonnet | Skill目录设计 |
| 2026-04-23 | 追加Section 4：6个节点配置文件内容大纲 | Claude Sonnet | Skill目录设计 |
| 2026-04-23 | 追加Section 5：3个规则文件内容大纲 | Claude Sonnet | Skill目录设计 |
| 2026-04-23 | 完成整体设计确认，准备进入实施计划阶段 | Claude Sonnet | 设计完成 |

---

**最后更新时间**: 2026-04-23
**文档版本**: v1.0.0
**文档状态**: ✅ 已完成
