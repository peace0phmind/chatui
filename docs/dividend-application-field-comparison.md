# 红利领取流程字段对比分析报告

**对比日期**: 2026-04-23
**对比范围**: ApiGateway文档 vs chatui flows文档
**对比目的**: 验证字段定义的一致性和完整性

---

## 一、对比总结

### ✅ 核心字段对应关系

两个文档的**核心业务字段**基本一致，但存在以下差异：

1. **文档侧重点不同**:
   - ApiGateway文档：侧重界面显示字段（用户看到的字段）
   - chatui文档：侧重数据交互字段（API传递的字段）

2. **字段命名一致性**: 核心字段命名基本一致

3. **字段完整性**: chatui文档包含更多技术实现字段（如校验字段、状态字段）

---

## 二、逐节点对比结果

### 2.1 信息录入页面（info-input）

#### ApiGateway文档字段（界面显示）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 险种信息字段 | 险种名称、红利余额、临时结息、可领金额 | 界面显示字段 |
| 用户输入字段 | 领取金额（Input）、领取方式（Picker） | 用户交互字段 |
| 数据结构字段 | riskInfoList、sumGetMoney、getType | 数据传递字段 |

#### chatui文档字段（数据交互）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 必填字段 | contNo、edorType、riskInfoList、sumGetMoney、getType | 数据传递字段 |
| 校验字段 | checkStatus、checkStatusDesc | XQ节点校验结果 |
| 分支字段 | bbedorUrl、certFile | 异常分支处理 |

#### ✅ 对应关系

| ApiGateway字段 | chatui字段 | 对应关系 |
|---------------|-----------|---------|
| 领取金额 | sumGetMoney | ✓ 一致 |
| 领取方式 | getType | ✓ 一致 |
| 险种列表 | riskInfoList | ✓ 一致 |
| 险种名称 | riskInfoList[].riskName | ✓ 一致（嵌套字段） |
| 红利余额 | 未明确定义 | ⚠️ chatui文档缺少 |
| 临时结息 | 未明确定义 | ⚠️ chatui文档缺少 |

#### ⚠️ 差异说明

1. **红利余额和临时结息**: ApiGateway文档明确定义了界面显示字段，但chatui文档在字段定义表中未明确列出这两个字段，可能在风险信息列表中隐含定义
2. **校验字段**: chatui文档新增了checkStatus、checkStatusDesc、bbedorUrl等校验相关字段，用于流程分支判断
3. **固定字段**: chatui文档明确标注edorType="DB"为固定值，ApiGateway文档未明确标注

---

### 2.2 收付费信息页面（payment-info）

#### ApiGateway文档字段（界面显示）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 银行卡信息字段 | bankName、bankCode、bankAccNo、bankAccName、bankMobile | 界面显示和输入字段 |
| 状态字段 | isSigned（签约状态）、authStatus（鉴权状态） | 验证状态显示 |

#### chatui文档字段（数据交互）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 必填字段 | bankName、bankCode、bankAccNo、bankAccName、bankMobile | 银行卡信息 |
| 状态字段 | isSigned、method | 签约方式和状态 |
| 验证字段 | verifyCode | 银行签约验证码 |

#### ✅ 对应关系

| ApiGateway字段 | chatui字段 | 对应关系 |
|---------------|-----------|---------|
| 银行名称 | bankName | ✓ 一致 |
| 银行代码 | bankCode | ✓ 一致 |
| 银行卡号 | bankAccNo | ✓ 一致 |
| 持卡人姓名 | bankAccName | ✓ 一致（字段名有差异：bankAccName vs accName） |
| 银行预留手机号 | bankMobile | ✓ 一致 |
| 签约状态 | isSigned | ✓ 一致 |
| 验证码 | verifyCode | ✓ chatui新增 |

#### ⚠️ 差异说明

1. **字段命名**: ApiGateway使用accName，chatui使用bankAccName（更规范）
2. **验证码字段**: chatui文档新增verifyCode字段，用于签约验证流程
3. **method字段**: chatui文档新增method字段（signed/new），用于判断银行卡选择方式
4. **鉴权状态**: ApiGateway文档提到authStatus，但chatui文档未在字段表中定义（可能在验证规则中隐含）

---

### 2.3 信息确认页面（confirmation）

#### ApiGateway文档字段（界面显示）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 领取详情字段 | 本次申请金额、领取至、收款银行卡 | 界面显示字段 |
| 险种详情字段 | 险种名称、红利余额、领取金额 | 界面显示字段 |
| 万能账户字段 | 未明确定义，但在交互行为中提到初始费用和转入金额 | 万能账户场景隐含字段 |

#### chatui文档字段（数据交互）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 订单字段 | edorOrderNo | 申请订单号 |
| 领取字段 | sumGetMoney、getType | 领取金额和方式 |
| 险种字段 | riskInfoList（riskName、dividendBalance、getMoney） | 险种详细信息 |
| 银行卡字段 | bankInfo（bankCode、bankName、accountNo、accountName） | 银行卡信息 |
| 万能账户字段 | transferPremiumRatio、transferFee、transferAmount | 万能账户费用字段 |

#### ✅ 对应关系

| ApiGateway字段 | chatui字段 | 对应关系 |
|---------------|-----------|---------|
| 本次申请金额 | sumGetMoney | ✓ 一致 |
| 领取至 | getType | ✓ 一致（需要描述转换：2→银行卡，6→万能账户） |
| 收款银行卡 | bankInfo.bankName | ✓ 一致（嵌套字段） |
| 险种名称 | riskInfoList[].riskName | ✓ 一致 |
| 红利余额 | riskInfoList[].dividendBalance | ✓ 一致 |
| 领取金额 | riskInfoList[].getMoney | ✓ 一致 |
| 初始费用 | transferFee | ✓ chatui明确定义（ApiGateway隐含） |
| 转入金额 | transferAmount | ✓ chatui新增派生字段 |

#### ⚠️ 差异说明

1. **派生字段**: chatui文档明确定义了万能账户场景的派生字段（transferFee、transferAmount），ApiGateway文档只在交互行为中提到，未在字段表中定义
2. **订单号字段**: chatui文档新增edorOrderNo字段，用于追踪申请订单
3. **字段嵌套结构**: chatui文档使用嵌套对象（bankInfo、riskInfoList[]）定义字段，结构更清晰

---

### 2.4 申请结果页面（result）

#### ApiGateway文档字段（界面显示）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 结果状态字段 | edorStatus、getType | 提交结果状态和领取方式 |
| 提示信息字段 | 提示信息内容 | 根据edorStatus+getType组合显示 |
| 渠道字段 | callbackUrl、channelType | 返回保单列表或关闭webView |

#### chatui文档字段（数据交互）

| 字段类型 | 字段列表 | 说明 |
|---------|---------|------|
| 状态字段 | edorStatus、getType | 申请状态和领取方式 |
| 结果字段 | resultInfo、resultCode | 结果信息和代码 |
| 渠道字段 | callbackUrl、channelType | 返回渠道信息 |

#### ✅ 对应关系

| ApiGateway字段 | chatui字段 | 对应关系 |
|---------------|-----------|---------|
| 提交结果状态 | edorStatus | ✓ 一致 |
| 领取方式 | getType | ✓ 一致 |
| 提示信息 | 未定义 | ⚠️ chatui缺少（可能通过派生规则生成） |
| 回调地址 | callbackUrl | ✓ 一致 |
| 渠道类型 | channelType | ✓ 一致 |
| 失败原因 | resultInfo | ✓ chatui新增（申请失败时） |

#### ⚠️ 差异说明

1. **提示信息字段**: ApiGateway文档定义了提示信息字段，chatui文档未在字段表中定义，但通过派生规则（edorStatus+getType组合）生成提示文案
2. **结果代码**: chatui文档新增resultCode字段（成功/失败标识），ApiGateway文档未明确定义
3. **失败原因**: chatui文档新增resultInfo字段，用于显示失败原因

---

## 三、整体差异总结

### 3.1 文档定位差异

| 对比维度 | ApiGateway文档 | chatui文档 |
|---------|---------------|-----------|
| **文档定位** | 业务界面文档（L3级别） | Agent Skill节点配置 |
| **主要读者** | 业务人员、前端开发 | Agent、AI开发者 |
| **字段侧重点** | 界面显示字段 | 数据交互字段 |
| **字段命名风格** | 中文描述为主 | 英文字段名为主（符合API规范） |
| **字段组织方式** | 按界面区域组织 | 按节点数据结构组织 |

### 3.2 字段完整性对比

| 字段类型 | ApiGateway文档 | chatui文档 | 说明 |
|---------|---------------|-----------|------|
| **核心业务字段** | ✓ 完整 | ✓ 完整 | 两边核心字段一致 |
| **界面显示字段** | ✓ 详细 | ⚠️ 部分缺失 | chatui缺少红利余额、临时结息等界面字段 |
| **校验字段** | ⚠️ 部分缺失 | ✓ 完整 | chatui包含checkStatus、checkStatusDesc等校验字段 |
| **派生字段** | ⚠️ 隐含定义 | ✓ 明确定义 | chatui明确定义万能账户派生字段 |
| **技术字段** | ⚠️ 缺失 | ✓ 完整 | chatui包含edorType、edorOrderNo等技术字段 |

### 3.3 字段命名一致性

| 字段类型 | 一致性 | 说明 |
|---------|-------|------|
| **领取金额** | ✓ 一致 | sumGetMoney |
| **领取方式** | ✓ 一致 | getType |
| **险种列表** | ✓ 一致 | riskInfoList |
| **银行卡信息** | ⚠️ 部分差异 | bankAccName vs accName |
| **签约状态** | ✓ 一致 | isSigned |
| **申请状态** | ✓ 一致 | edorStatus |

---

## 四、关键发现和建议

### 4.1 关键发现

#### ✅ 核心字段一致性

**核心业务字段命名一致**: sumGetMoney、getType、riskInfoList、edorStatus等关键字段在两边文档中命名一致，体现了良好的设计一致性。

#### ⚠️ 字段定位差异

**文档定位导致字段差异**:
- ApiGateway文档作为业务界面文档（L3级别），重点关注用户界面显示字段
- chatui文档作为Agent Skill配置，重点关注数据交互和API传递字段
- 这种定位差异导致字段定义侧重点不同，但核心字段一致

#### ⚠️ 缺失字段

**chatui文档缺失的界面字段**:
- 红利余额（liveGetMoney）: 在字段定义表中未明确列出，可能在险种信息中隐含
- 临时结息（tempInterest）: 在字段定义表中未明确列出
- 这些字段在保单详情接口中返回，应在chatui字段表中补充

#### ✅ chatui新增字段的价值

**chatui文档新增字段的合理性**:
- checkStatus、checkStatusDesc: 用于流程分支判断，符合Agent Skill设计
- verifyCode: 用于银行卡签约验证，符合技术实现需求
- transferFee、transferAmount: 明确定义万能账户派生字段，提高了字段完整性
- edorOrderNo: 用于订单追踪，符合技术实现需求

### 4.2 建议

#### 建议1: 补充chatui缺失的界面字段

**建议chatui文档补充以下字段**:

**信息录入节点（info-input）**:
- 在字段定义表中补充红利余额（liveGetMoney）、临时结息（tempInterest）
- 明确标注这两个字段来源：edorPolicyDetails接口返回
- 确保Agent能理解完整的保单详情信息

#### 建议2: 统一字段命名规范

**建议统一以下字段命名**:

- 持卡人姓名: 统一使用bankAccName（chatui文档更规范）
- 银行卡号: 统一使用bankAccNo
- 保持其他字段命名一致性

#### 建议3: 明确派生字段规则

**建议ApiGateway文档明确派生字段定义**:

**信息确认页面**:
- 在字段表中明确定义万能账户派生字段：transferFee（初始费用）、transferAmount（转入金额）
- 补充派生规则：transferFee = sumGetMoney × transferPremiumRatio
- 提高字段表的完整性

#### 建议4: 补充ApiGateway缺失的技术字段

**建议ApiGateway文档补充以下技术字段**:

**信息确认页面**:
- 补充edorOrderNo（申请订单号）
- 补充resultCode（结果代码）
- 补充resultInfo（失败原因）

**申请结果页面**:
- 补充resultCode字段定义
- 补充resultInfo字段定义

#### 建议5: 增强字段映射表

**建议创建完整的字段映射表**:

创建一个字段映射文档，明确记录：
- ApiGateway字段名 ↔ chatui字段名
- 字段来源（接口返回、用户输入、派生计算）
- 字段在哪个节点使用
- 字段的必填性和验证规则

这样可以在后续维护中确保字段一致性。

---

## 五、结论

### 5.1 核心结论

**✅ 核心字段一致性良好**: 两边文档的核心业务字段命名一致，体现了良好的设计基础。

**⚠️ 字段定位差异合理**: ApiGateway文档侧重界面显示，chatui文档侧重数据交互，这种差异符合文档定位，但需要补充缺失字段。

**⚠️ 部分字段缺失**: chatui文档缺少红利余额、临时结息等界面字段；ApiGateway文档缺少部分技术字段和派生字段定义。

### 5.2 整体评估

| 评估维度 | 评分 | 说明 |
|---------|-----|------|
| **核心字段一致性** | ★★★★★ | 核心业务字段命名一致 |
| **字段完整性** | ★★★☆☆ | 两边文档都存在字段缺失 |
| **字段命名规范** | ★★★★☆ | 大部分字段命名一致，少数字段有差异 |
| **字段定位合理性** | ★★★★★ | 字段定位符合文档定位 |

### 5.3 下一步行动

**建议执行以下优化**:
1. 补充chatui文档缺失的界面字段（红利余额、临时结息）
2. 补充ApiGateway文档缺失的技术字段（edorOrderNo、resultCode、resultInfo）
3. 明确派生字段定义（transferFee、transferAmount）
4. 创建字段映射表，确保后续维护一致性

---

**对比完成时间**: 2026-04-23
**对比人员**: Claude Sonnet 4.6
**对比文档版本**: ApiGateway v1.0.0 vs chatui v1.0.0