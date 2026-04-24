# 红利领取流程字段映射表

**文档版本**: v1.0.0
**更新日期**: 2026-04-23
**维护说明**: 本文档记录ApiGateway文档字段与chatui flows字段的标准映射关系，确保后续维护一致性

---

## 一、映射表说明

### 1.1 映射表用途

本映射表用于：
- ✅ 确保ApiGateway文档与chatui flows文档字段一致性
- ✅ 提供字段查找和引用的标准化索引
- ✅ 记录字段来源、必填性、验证规则
- ✅ 作为字段维护和变更的基准文档

### 1.2 字段映射规则

**映射字段格式**:
```
ApiGateway字段名 → chatui字段名
字段来源 | 使用节点 | 必填性 | 验证规则
```

**字段来源类型**:
- `API返回`: 从后端接口返回
- `用户输入`: 用户在界面输入
- `派生计算`: 前端计算生成
- `前序传递`: 从前序节点传递

---

## 二、全局通用字段映射

### 2.1 保单信息字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 保单号 | contNo | 入口参数 | 所有节点 | 必填 | 保单号格式验证 |
| 保全类型 | edorType | 固定值 | 所有节点 | 必填 | 固定值"DB" |
| 保全订单号 | edorOrderNo | saveEdorMian返回 | confirm、result | 必填 | UUID格式 |

### 2.2 状态字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| XQ节点校验状态 | checkStatus | endorRuleCheck返回 | info-input | 必填 | 枚举值："0"、"1"、"2"、"3"、"4" |
| 校验结果描述 | checkStatusDesc | endorRuleCheck返回 | info-input | 可选 | 字符串 |
| 提交结果状态 | edorStatus | edorSubmit返回 | result | 必填 | 枚举值："0"、"1"、"2" |
| 结果代码 | resultCode | edorSubmit返回 | result | 必填 | 枚举值："0000"成功，其他失败 |
| 结果信息 | resultInfo | edorSubmit返回 | result | 可选 | 字符串（失败原因） |

---

## 三、信息录入节点字段映射

### 3.1 险种信息字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 险种列表 | riskInfoList | 用户选择 | info-input | 必填 | 至少选择一个险种 |
| 险种名称 | riskInfoList[].riskName | edorPolicyDetails返回 | info-input | 必填 | 非空字符串 |
| 红利余额 | riskInfoList[].liveGetMoney | edorPolicyDetails返回 | info-input | 必填 | 数字 ≥ 0 |
| 临时结息 | riskInfoList[].tempInterest | edorPolicyDetails返回 | info-input | 必填 | 数字 ≥ 0 |
| 可领金额 | riskInfoList[].maxGetMoney | 派生计算 | info-input | 派生 | liveGetMoney + tempInterest |
| 本次领取金额 | riskInfoList[].getMoney | 用户输入 | info-input | 必填 | 100 ≤ getMoney ≤ maxGetMoney |

### 3.2 领取信息字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 领取金额（总计） | sumGetMoney | 派生计算 | info-input、confirm | 必填 | sumGetMoney = Σ riskInfoList[].getMoney |
| 领取方式 | getType | 用户选择 | info-input、payment-info、confirm、result | 必填 | 枚举值："2"银行卡，"6"万能账户 |

### 3.3 异常分支字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 反洗钱补充资料URL | bbedorUrl | endorRuleCheck返回 | info-input | 可选 | URL格式（checkStatus=3时返回） |
| 身份证影像件 | certFile | 用户上传 | info-input | 可选 | 身份证文件验证（checkStatus=4时需要） |

---

## 四、收付费信息节点字段映射

### 4.1 银行卡信息字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 银行名称 | bankName | 用户选择/API返回 | payment-info、confirm | 必填 | 非空字符串 |
| 银行代码 | bankCode | bankList返回 | payment-info、confirm | 必填 | 银行代码格式 |
| 银行卡号 | bankAccNo | 用户输入/API返回 | payment-info、confirm | 必填 | 16-19位数字 |
| 持卡人姓名 | bankAccName | 用户输入/API返回 | payment-info、confirm | 必填 | 与投保人姓名一致 |
| 银行预留手机号 | bankMobile | 用户输入/API返回 | payment-info、confirm | 必填 | 11位手机号 |
| 银行卡信息对象 | bankInfo | 组合对象 | payment-info、confirm | 条件必填 | getType=2时必填 |

### 4.2 签约验证字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 签约状态 | isSigned | bankSignCodeSubmit返回 | payment-info | 必填 | true/false |
| 签约方式 | method | 系统判断 | payment-info | 系统判断 | "signed"已签约，"new"新增银行卡 |
| 验证码 | verifyCode | 用户输入 | payment-info | 条件必填 | 6位数字（新增银行卡时必填） |

---

## 五、信息确认节点字段映射

### 5.1 显示字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 本次申请金额 | sumGetMoney | 前序节点传递 | confirm | 必填 | > 0 |
| 领取至 | getType | 前序节点传递 | confirm | 必填 | 枚举值：2或6 |
| 收款银行卡 | bankInfo.bankName | 前序节点传递 | confirm | 条件显示 | getType=2时显示 |

### 5.2 万能账户派生字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 转入保费比例 | transferPremiumRatio | 保单配置获取 | confirm | 条件必填 | 0-1之间（getType=6时必填） |
| 初始费用 | transferFee | 派生计算 | confirm | 条件显示 | transferFee = sumGetMoney × transferPremiumRatio |
| 转入金额 | transferAmount | 派生计算 | confirm | 条件显示 | transferAmount = sumGetMoney - transferFee |

**派生字段说明**:
- `transferFee`: 从领取金额中扣除的初始费用
- `transferAmount`: 实际转入万能账户的金额
- 仅在万能账户领取场景（getType=6）时计算和显示

---

## 六、申请结果节点字段映射

### 6.1 状态字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 提交结果状态 | edorStatus | edorSubmit返回 | result | 必填 | 枚举值："0"、"1"、"2" |
| 领取方式 | getType | 前序节点传递 | result | 必填 | 枚举值："2"、"6" |
| 结果代码 | resultCode | edorSubmit返回 | result | 必填 | "0000"成功，其他失败 |
| 结果信息 | resultInfo | edorSubmit返回 | result | 可选 | 字符串（失败原因） |

### 6.2 渠道字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 回调地址 | callbackUrl | 入口参数传递 | result | 可选 | URL格式（H5渠道） |
| 渠道类型 | channelType | 入口参数传递 | result | 必填 | 枚举值："APP"、"H5" |

### 6.3 订单字段

| ApiGateway字段 | chatui字段 | 字段来源 | 使用节点 | 必填性 | 验证规则 |
|--------------|-----------|---------|---------|-------|---------|
| 保全订单号 | edorOrderNo | edorSubmit返回 | result | 必填 | UUID格式 |
| 保全受理号 | edorAcceptNo | edorSubmit返回 | result | 必填 | 保全受理号格式 |

---

## 七、字段状态流转映射

### 7.1 校验状态流转

| 状态值 | checkStatus | 流程行为 | 下一步路由 |
|-------|-----------|---------|-----------|
| 阻断 | "0" | 流程终止 | 返回保单列表 |
| 通过 | "1" | 继续流程 | payment-info（getType=2）或 confirmation（getType=6） |
| 非阻断提示 | "2" | 弹窗确认后继续 | payment-info或confirmation |
| 反洗钱 | "3" | 跳转补充资料 | bbedorUrl |
| 需影像件 | "4" | 跳转上传身份证 | certFile上传页面 |

### 7.2 提交结果状态流转

| 状态值 | edorStatus | getType | 提示信息 | 数据库状态 |
|-------|-----------|---------|---------|-----------|
| 无需审批 | "0" | "2"银行卡 | "领取金额预计在1-5个工作日内到账" | "SV"已完成 |
| 无需审批 | "0" | "6"万能账户 | "转入万能账户成功" | "SV"已完成 |
| 等待审批 | "2" | "2"银行卡 | "申请成功，请等待审批" | "02"已提交 |
| 等待审批 | "2" | "6"万能账户 | "申请成功，请等待审批" | "02"已提交 |

---

## 八、字段验证规则汇总

### 8.1 金额字段验证

| 字段名 | 最小值 | 最大值 | 格式要求 | 特殊规则 |
|-------|-------|-------|---------|---------|
| sumGetMoney | 100元 | 红利余额+临时结息之和 | 数字 | 整数金额 |
| riskInfoList[].getMoney | 100元 | riskInfoList[].maxGetMoney | 数字 | 整数金额 |
| transferFee | 0 | sumGetMoney | 数字 | 派生计算 |
| transferAmount | 0 | sumGetMoney | 数字 | 派生计算 |

### 8.2 银行卡字段验证

| 字段名 | 长度要求 | 格式要求 | 特殊规则 |
|-------|---------|---------|---------|
| bankAccNo | 16-19位 | 数字 | 银行卡号格式验证 |
| bankAccName | 非空 | 字符串 | 必须与投保人姓名一致 |
| bankMobile | 11位 | 数字 | 手机号格式验证/^1[3-9]\d{9}$/ |
| verifyCode | 6位 | 数字 | 验证码格式验证 |

### 8.3 枚举字段验证

| 字段名 | 枚举值列表 | 默认值 | 说明 |
|-------|-----------|-------|------|
| getType | "2"、"6" | 无默认值 | "2"银行卡，"6"万能账户 |
| checkStatus | "0"、"1"、"2"、"3"、"4" | 无默认值 | XQ节点校验状态 |
| edorStatus | "0"、"1"、"2" | 无默认值 | 提交结果状态 |
| channelType | "APP"、"H5" | 无默认值 | 渠道类型 |

---

## 九、字段维护规则

### 9.1 新增字段规则

**新增字段流程**:
1. 在对应节点文档中定义字段
2. 在本映射表中添加字段映射关系
3. 标注字段来源、使用节点、必填性、验证规则
4. 更新相关节点的字段定义表
5. 测试字段流转和验证规则

### 9.2 字段变更规则

**字段变更流程**:
1. 更新字段定义（字段名、验证规则等）
2. 同步更新本映射表中的字段映射
3. 检查所有使用该字段的节点文档
4. 更新字段验证规则汇总表
5. 测试字段变更后的兼容性

### 9.3 字段删除规则

**字段删除流程**:
1. 确认字段不再使用（所有节点都不依赖）
2. 从所有节点文档中删除字段定义
3. 从本映射表中删除字段映射
4. 清理字段验证规则汇总表中的相关规则
5. 测试字段删除后的流程完整性

---

## 十、字段命名规范

### 10.1 命名一致性要求

**命名统一性**:
- ✅ ApiGateway文档和chatui文档使用相同的字段名
- ✅ 字段名使用英文命名（符合API规范）
- ✅ 字段名遵循驼峰命名法（camelCase）
- ✅ 嵌套字段使用点号表示（如bankInfo.bankName）

**命名差异处理**:
- ⚠️ 如果发现命名差异，立即更新为统一命名
- ⚠️ 历史遗留的差异命名应在映射表中标注
- ⚠️ 优先使用chatui文档的字段名（符合技术规范）

### 10.2 标准字段命名对照

**已统一的标准命名**:
- ✅ bankAccName（持卡人姓名）- 已统一
- ✅ bankAccNo（银行卡号）- 已统一
- ✅ sumGetMoney（领取金额）- 已统一
- ✅ getType（领取方式）- 已统一
- ✅ riskInfoList（险种列表）- 已统一

---

## 十一、变更记录

| 变更日期 | 变更内容 | 变更原因 | 变更影响 |
|---------|---------|---------|---------|
| 2026-04-23 | 创建字段映射表 | 字段对比优化建议 | 建立字段维护基准 |
| 2026-04-23 | 统一bankAccName命名 | 字段命名一致性 | 更新ApiGateway文档 |
| 2026-04-23 | 补充派生字段定义 | 字段完整性优化 | 更新confirmation文档 |
| 2026-04-23 | 补充技术字段定义 | 字段完整性优化 | 更新result文档 |

---

## 十二、维护检查清单

### 12.1 定期检查项

**每月检查**:
- [ ] 检查字段映射表的完整性
- [ ] 检查字段命名一致性
- [ ] 检查字段验证规则有效性
- [ ] 检查字段流转状态准确性

**季度检查**:
- [ ] 审查字段变更记录
- [ ] 评估字段维护规则有效性
- [ ] 优化字段映射表结构
- [ ] 更新字段命名规范

---

**最后更新时间**: 2026-04-23
**维护者**: Claude Sonnet 4.6
**文档状态**: 已完成
**下次检查时间**: 2026-05-23