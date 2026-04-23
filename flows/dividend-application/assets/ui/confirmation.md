# 信息确认节点

## 节点信息

- **节点ID**: `confirmation`
- **节点名称**: 信息确认
- **组件名称**: `ConfirmationForm`
- **执行顺序**: 第4个节点
- **触发条件**: 从 `payment-info` 节点（银行卡领取场景）或 `info-input` 节点（万能账户领取场景）路由

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|----------|------|
| `edorOrderNo` | string | 是 | 非空字符串 | 申请订单号 |
| `sumGetMoney` | number | 是 | > 0 | 领取总金额（元） |
| `getType` | number | 是 | 枚举值（2或6） | 领取方式：2-银行卡领取，6-万能账户领取 |
| `riskInfoList` | array | 是 | 非空数组 | 险种信息列表 |
| `riskInfoList[].riskName` | string | 是 | 非空字符串 | 险种名称 |
| `riskInfoList[].dividendBalance` | number | 是 | ≥ 0 | 红利余额（元） |
| `riskInfoList[].getMoney` | number | 是 | > 0 | 该险种领取金额（元） |
| `bankInfo` | object | 条件必填 | getType=2时必填 | 银行卡信息（银行卡领取场景） |
| `bankInfo.bankCode` | string | 是 | 银行编码 | 银行编码 |
| `bankInfo.bankName` | string | 是 | 银行名称 | 银行名称 |
| `bankInfo.accountNo` | string | 是 | 银行卡号格式 | 银行卡号 |
| `bankInfo.accountName` | string | 是 | 非空字符串 | 账户持有人姓名 |
| `transferPremiumRatio` | number | 条件必填 | 0-1之间 | 转入保费比例（万能账户领取场景，getType=6时必填） |
| `transferFee` | number | 条件必填 | ≥ 0 | 初始费用（万能账户领取场景，getType=6时派生） |

## 派生字段

### 万能账户领取场景派生字段（getType=6）

**派生规则**:
- `transferFee` = `sumGetMoney` × `transferPremiumRatio`
- `transferAmount` = `sumGetMoney` - `transferFee`

**派生字段说明**:
- `transferFee`: 初始费用，从领取金额中扣除
- `transferAmount`: 实际转入万能账户金额

**派生示例**:
- 领取金额: 10000元
- 转入保费比例: 0.05（5%）
- 初始费用: 10000 × 0.05 = 500元
- 转入金额: 10000 - 500 = 9500元

## 节点规则

### 信息展示规则

#### 领取详情展示

**展示内容**（两种场景通用）:
- 领取总金额（sumGetMoney）
- 领取险种数量（riskInfoList.length）
- 领取方式（getType描述）
  - getType=2: "银行卡领取"
  - getType=6: "万能账户领取"

#### 险种详情展示

**展示内容**（两种场景通用）:
- 险种列表（riskInfoList）
- 每个险种展示:
  - 险种名称（riskName）
  - 红利余额（dividendBalance）
  - 领取金额（getMoney）

**展示格式**:
- 使用卡片或表格展示险种列表
- 显示险种序号
- 清晰的金额显示（格式化为元）

#### 银行卡信息展示（银行卡领取场景）

**场景条件**: getType=2

**展示内容**:
- 银行名称（bankInfo.bankName）
- 银行卡号（bankInfo.accountNo，部分隐藏显示）
- 账户持有人姓名（bankInfo.accountName）

**银行卡号隐藏规则**:
- 显示前4位和后4位
- 中间位用星号替代
- 示例: `6222 **** **** 1234`

#### 万能账户费用提示（万能账户领取场景）

**场景条件**: getType=6

**展示内容**:
- 领取金额（sumGetMoney）
- 初始费用（transferFee，派生字段）
- 转入金额（transferAmount，派生字段）

**费用说明提示**:
- "领取金额将转入万能账户"
- "初始费用 = 领取金额 × 转入保费比例"
- "实际转入金额 = 领取金额 - 初始费用"

### 场景分支规则

#### 银行卡领取场景（getType=2）

**前置节点**: payment-info（收付费信息页）

**展示内容**:
- 领取详情
- 险种详情
- 银行卡信息
- 修改银行卡操作

**用户操作**:
- 可修改银行卡信息（点击"修改银行卡"按钮）
- 确认后跳转身份识别页

#### 万能账户领取场景（getType=6）

**前置节点**: info-input（信息录入页）

**展示内容**:
- 领取详情
- 险种详情
- 万能账户费用提示

**用户操作**:
- 确认后跳转身份识别页

## 验证规则

**无用户输入验证**: 此节点仅展示信息，不收集新字段

**数据完整性验证**:
- 验证 edorOrderNo 存在
- 验证 sumGetMoney > 0
- 验证 riskInfoList 非空
- 验证getType为2或6
- 验证银行卡信息完整（getType=2）
- 验证转入保费比例有效（getType=6）

**详细验证规则**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "信息确认节点数据验证"

## 下一步路由

**路由条件**: 用户点击"确认"按钮

**固定路由**:
- **路由到** `verification` 节点（身份识别页）
- **说明**: 确认信息后进入身份识别流程

**详细路由规则**: 见 [../../references/routing-rules.md](../../references/routing-rules.md) → "信息确认节点路由"

## API接口列表

### queryEdorApplyData

**接口名称**: 查询申请数据

**接口路径**: `/api/dividend-application/queryEdorApplyData`

**请求参数**:
```json
{
  "edorOrderNo": "string"
}
```

**响应数据**:
```json
{
  "edorOrderNo": "string",
  "sumGetMoney": "number",
  "getType": "number",
  "riskInfoList": [
    {
      "riskName": "string",
      "dividendBalance": "number",
      "getMoney": "number"
    }
  ],
  "bankInfo": {
    "bankCode": "string",
    "bankName": "string",
    "accountNo": "string",
    "accountName": "string"
  },
  "transferPremiumRatio": "number"
}
```

**接口调用时机**:
- 节点加载时调用
- 获取完整的申请数据用于展示

**接口说明**:
- edorOrderNo从前序节点传递
- 返回数据包含领取详情、险种详情、银行卡或万能账户信息

## 用户界面提示

### 领取详情提示

**标题提示**:
- "领取详情"
- "请确认以下领取信息"

**金额显示提示**:
- "领取总金额：{sumGetMoney}元"
- "领取险种数量：{riskCount}个"
- "领取方式：{getTypeDesc}"

### 险种详情提示

**标题提示**:
- "险种详情"
- "以下险种红利将领取"

**险种列表提示**:
- "险种{i}: {riskName}"
- "红利余额：{dividendBalance}元"
- "领取金额：{getMoney}元"

### 银行卡信息提示（getType=2）

**标题提示**:
- "银行卡信息"
- "红利将转入以下银行卡"

**信息提示**:
- "银行名称：{bankName}"
- "银行卡号：{maskedAccountNo}"
- "账户持有人：{accountName}"

**操作提示**:
- "如需修改银行卡，请点击'修改银行卡'按钮"
- "修改后需重新确认"

### 万能账户费用提示（getType=6）

**标题提示**:
- "万能账户费用说明"
- "领取金额将转入万能账户"

**费用提示**:
- "领取金额：{sumGetMoney}元"
- "初始费用：{transferFee}元（{transferPremiumRatio}%）"
- "转入金额：{transferAmount}元"

**费用说明**:
- "初始费用将从领取金额中扣除"
- "剩余金额将转入万能账户"

### 确认按钮提示

**确认提示**:
- "请确认以上信息无误"
- "确认后进入身份识别流程"

**按钮文案**:
- "确认"（主要按钮）
- "修改银行卡"（次要按钮，getType=2）

## 实现要点

### 前端实现要点

**数据获取**:
- 调用 queryEdorApplyData 接口
- 传入 edorOrderNo
- 获取完整申请数据

**数据展示组件**:
- 使用卡片展示领取详情
- 使用表格展示险种列表
- 使用信息卡片展示银行卡信息（getType=2）
- 使用费用卡片展示万能账户费用（getType=6）

**万能账户费用计算**:
- 计算 transferFee = sumGetMoney × transferPremiumRatio
- 计算 transferAmount = sumGetMoney - transferFee
- 格式化金额显示（保留2位小数）

**银行卡号隐藏**:
- 显示前4位和后4位
- 中间位用星号替代

**修改银行卡操作**（getType=2）:
- 提供"修改银行卡"按钮
- 点击后返回 payment-info 节点
- 修改后重新路由到 confirmation 节点

**确认按钮**:
- 明显的"确认"按钮
- 点击后路由到 verification 节点

### 后端实现要点

**queryEdorApplyData接口**:
- 接收 edorOrderNo 参数
- 查询申请数据表
- 返回完整申请数据（包含领取详情、险种详情、银行卡或万能账户信息）

**数据聚合**:
- 聚合领取详情数据
- 聚合险种列表数据
- 聚合银行卡信息（getType=2）
- 聚合万能账户转入比例（getType=6）

**数据完整性验证**:
- 验证 edorOrderNo 存在
- 验证数据完整（领取详情、险种列表）
- 根据getType验证对应场景数据

## 测试要点

### 正常流程测试

**测试场景 1**: 银行卡领取场景确认

- 前置流程：payment-info节点完成（getType=2）
- 进入confirmation节点
- 展示领取详情（领取金额、险种数量、领取方式）
- 展示险种详情（险种名称、红利余额、领取金额）
- 展示银行卡信息（银行名称、银行卡号、账户持有人）
- 银行卡号部分隐藏显示正确
- 点击"确认"按钮
- 跳转到verification节点

**测试场景 2**: 万能账户领取场景确认

- 前置流程：info-input节点完成（getType=6）
- 进入confirmation节点
- 展示领取详情（领取金额、险种数量、领取方式）
- 展示险种详情（险种名称、红利余额、领取金额）
- 展示万能账户费用提示
- 计算初始费用正确
- 计算转入金额正确
- 点击"确认"按钮
- 跳转到verification节点

### 修改银行卡测试（getType=2）

**测试场景 3**: 修改银行卡操作

- 进入confirmation节点（getType=2）
- 展示银行卡信息
- 点击"修改银行卡"按钮
- 返回payment-info节点
- 修改银行卡信息
- 重新路由到confirmation节点
- 展示新的银行卡信息

### 边界值测试

**测试场景 4**: 险种数量边界

- 单险种领取（riskInfoList.length=1）
- 多险种领取（riskInfoList.length=5）
- 展示所有险种信息正确

**测试场景 5**: 领取金额范围

- 小额领取（sumGetMoney=100元）
- 大额领取（sumGetMoney=100000元）
- 万能账户费用计算正确

**测试场景 6**: 万能账户费用计算边界

- 低转入比例（transferPremiumRatio=0.01，1%）
- 高转入比例（transferPremiumRatio=0.10，10%）
- 计算初始费用和转入金额正确

### 数据完整性测试

**测试场景 7**: 数据缺失处理

- edorOrderNo不存在
- queryEdorApplyData返回错误
- 显示错误提示
- 不允许继续流程

**测试场景 8**: 场景数据缺失

- getType=2但bankInfo缺失
- getType=6但transferPremiumRatio缺失
- 显示错误提示
- 不允许继续流程

## 注意事项

### 关键 Gotchas

1. **场景分支判断**:
   - 根据getType判断场景（2-银行卡，6-万能账户）
   - **不要** 混用场景展示逻辑

2. **万能账户费用计算**:
   - 使用精确计算（避免浮点误差）
   - 格式化显示保留2位小数
   - **不要** 使用整数计算（金额应为浮点数）

3. **银行卡号隐藏**:
   - 仅隐藏中间位，保留前4位和后4位
   - **不要** 完全隐藏银行卡号（用户无法核对）

4. **修改银行卡返回**:
   - 返回payment-info节点修改银行卡
   - 修改后重新路由到confirmation节点
   - **不要** 在confirmation节点内直接修改银行卡

5. **派生字段计算时机**:
   - 在数据加载后立即计算transferFee和transferAmount
   - **不要** 每次渲染时重新计算（节省性能）

6. **险种列表展示**:
   - 使用序号标识险种
   - 清晰展示险种名称、红利余额、领取金额
   - **不要** 省略险种信息（用户需核对）

7. **领取方式描述**:
   - getType=2显示"银行卡领取"
   - getType=6显示"万能账户领取"
   - **不要** 直接显示getType数字（用户不理解）

8. **API调用时机**:
   - 节点加载时调用queryEdorApplyData
   - **不要** 每次渲染时重新调用（节省性能）

9. **确认按钮文案**:
   - 使用清晰的"确认"按钮
   - **不要** 使用模糊文案（如"下一步"）

10. **路由到verification节点**:
    - 确认后固定路由到verification节点
    - **不要** 根据其他条件路由到其他节点

## 相关文件引用

**验证规则详细说明**:
- [../../references/validation-rules.md](../../references/validation-rules.md)

**路由规则详细说明**:
- [../../references/routing-rules.md](../../references/routing-rules.md)

**数据流转详细说明**:
- [../../references/data-flow.md](../../references/data-flow.md)

**前序节点配置**:
- 银行卡领取场景: [payment-info.md](payment-info.md)（Node 3）
- 万能账户领取场景: [info-input.md](info-input.md)（Node 2）

**后序节点配置**:
- [verification.md](verification.md)（Node 5，身份识别页）
