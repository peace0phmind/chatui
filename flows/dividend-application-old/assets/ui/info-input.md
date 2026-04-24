# 信息录入节点配置

## 节点信息

- **节点ID**: `info-input`
- **节点名称**: 信息录入
- **组件名称**: `InfoInputForm`
- **执行顺序**: 第2个节点（信息录入节点）
- **前置节点**: policy-list-entry（保单列表入口节点）
- **后置节点**: payment-info（收付费信息节点，getType=2场景）或 confirmation（信息确认节点，getType=6场景）
- **触发条件**: 从 `policy-list-entry` 节点路由（checkStatus="1"，LB节点校验通过）

## 字段定义

| 字段名 | 字段类型 | 是否必填 | 验证规则 | 字段说明 |
|--------|---------|---------|---------|---------|
| contNo | 字符串 | 必填 | 保单号格式验证 | 保单号（从前序节点传递） |
| edorType | 字符串 | 必填 | 固定值："DB" | 保全类型（红利领取） |
| riskInfoList | 数组 | 必填 | 至少选择一个险种 | 选择的险种列表（Checkbox.Group） |
| riskInfoList[].riskName | 字符串 | 必填 | 非空字符串 | 险种名称（显示字段） |
| riskInfoList[].liveGetMoney | 数字 | 必填 | ≥ 0 | 红利余额（元）- 从edorPolicyDetails接口返回 |
| riskInfoList[].tempInterest | 数字 | 必填 | ≥ 0 | 临时结息（元）- 从edorPolicyDetails接口返回 |
| riskInfoList[].maxGetMoney | 数字 | 派生 | liveGetMoney + tempInterest | 可领金额上限（派生字段） |
| riskInfoList[].getMoney | 数字 | 必填 | 最小值100，最大值maxGetMoney | 本次领取金额（元）- 用户输入 |
| sumGetMoney | 数字 | 必填 | 最小值100，最大值红利余额+临时结息之和 | 总领取金额（元）- 各险种领取金额之和 |
| getType | 字符串 | 必填 | 枚举值："2"或"6" | 领取方式（"2"银行卡，"6"万能账户） |
| checkStatus | 字符串 | 必填 | 枚举值："0"、"1"、"2"、"3"、"4" | XQ节点校验结果 |
| checkStatusDesc | 字符串 | 可选 | 无验证规则 | 校验结果描述（阻断原因） |
| bbedorUrl | 字符串 | 可选 | URL格式验证 | 反洗钱补充资料页面URL（checkStatus=3时返回） |
| certFile | 文件 | 可选 | 身份证文件验证 | 身份证影像件（checkStatus=4时需要） |

## 派生字段

### 可领金额上限（maxGetMoney）

**派生规则**:
- `maxGetMoney = liveGetMoney + tempInterest`
- 每个险种的可领金额上限 = 红利余额 + 临时结息
- 从 `edorPolicyDetails` 接口返回数据计算

**用途**:
- 用于验证用户输入的领取金额是否超过上限
- 用于界面显示"可领金额"提示

### 总领取金额（sumGetMoney）

**派生规则**:
- `sumGetMoney = Σ riskInfoList[].getMoney`
- 总领取金额 = 所有险种领取金额之和
- 实时计算，动态更新

**用途**:
- 用于合计金额显示
- 用于API提交数据

## 节点规则

### XQ节点规则校验触发规则

**触发时机**: 用户填写完信息并点击"确认"按钮

**触发流程**:
1. 用户查询保单详情（edorPolicyDetails）
2. 用户选择险种（Checkbox.Group）
3. 用户输入领取金额（Input）
4. 用户选择领取方式（Picker）
5. 用户点击"确认"按钮
6. 系统调用 `endorRuleCheck(XQ)` 接口
7. 接口返回 `checkStatus` 和 `checkStatusDesc`
8. 根据 `checkStatus` 判断下一步路由

### XQ节点规则校验内容

**校验规则**:
1. 领取金额最小值校验：领取金额 >= 100元
2. 领取金额最大值校验：领取金额 <= 红利余额 + 临时结息
3. 领取方式校验：领取方式为"2"（银行卡）或"6"（万能账户）
4. 险种选择校验：至少勾选一个险种
5. 反洗钱阈值判断：领取金额是否超过反洗钱阈值
6. 影像件判断：是否需要上传身份证影像件

**校验结果**:
- **如果** 校验阻断: `checkStatus = "0"`，流程阻断，返回 `checkStatusDesc`
- **如果** 校验通过: `checkStatus = "1"`，允许继续流程
- **如果** 非阻断提示: `checkStatus = "2"`，弹窗确认，允许继续
- **如果** 反洗钱: `checkStatus = "3"`，跳转bbedorUrl补充资料
- **如果** 需影像件: `checkStatus = "4"`，跳转certFile上传身份证

## 验证规则

### 领取金额验证规则

**验证要求**:
- 领取金额 >= 100元（最小值）
- 领取金额 <= 红利余额 + 临时结息（最大值）
- 领取金额必须为数字类型
- 领取金额不能为空

**详细验证逻辑**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "领取金额验证规则"

### 领取方式验证规则

**验证要求**:
- 领取方式必须为"2"或"6"
- "2": 银行卡领取
- "6": 万能账户领取

**详细验证逻辑**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "领取方式验证规则"

### 险种选择验证规则

**验证要求**:
- 至少选择一个险种
- riskInfoList 数组长度 >= 1

**详细验证逻辑**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "险种选择验证规则"

### XQ节点规则校验算法

**校验算法**:
- 领取金额最小值校验算法
- 领取金额最大值校验算法（红利余额 + 临时结息）
- 领取方式校验算法
- 险种选择校验算法
- 反洗钱阈值判断算法
- 影像件判断算法

**详细算法实现**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "XQ节点规则校验算法"

## 下一步路由

**路由条件**: 根据 `checkStatus` 和 `getType` 的值决定

**分支逻辑**:

### 流程阻断分支

- **如果** `checkStatus = "0"`:
  - **流程终止**
  - **弹窗提示**: 显示 `checkStatusDesc`（阻断原因）
  - **用户操作**: 用户关闭弹窗，返回保单列表页面
  - **说明**: 不符合红利领取条件，申请终止

### 流程通过分支

- **如果** `checkStatus = "1"`:
  - 调用 `saveEdorMian` 接口保存申请主信息
  - 调用 `saveEdorApplyData` 接口保存申请数据
  - **根据 `getType` 判断路由**:
    - **如果** `getType = "2"`（银行卡领取）:
      - **路由到** `payment-info` 节点
      - **执行顺序**: 第3个节点
      - **传递数据**: contNo、edorType、riskInfoList、sumGetMoney、getType
      - **说明**: 进入收付费信息录入环节
    - **如果** `getType = "6"`（万能账户领取）:
      - **弹窗提示**: 显示初始费用信息
      - 用户确认后
      - **路由到** `confirmation` 节点
      - **执行顺序**: 第4个节点（跳过payment-info）
      - **传递数据**: contNo、edorType、riskInfoList、sumGetMoney、getType
      - **说明**: 万能账户领取，跳过收付费信息，直接进入信息确认

### 非阻断提示分支

- **如果** `checkStatus = "2"`:
  - **弹窗确认**: 显示 `checkStatusDesc`（非阻断提示）
  - 用户点击"继续"按钮
  - **允许继续流程**
  - **根据 `getType` 判断路由**:
    - **如果** `getType = "2"`: **路由到** `payment-info`
    - **如果** `getType = "6"`: **路由到** `confirmation`

### 反洗钱补充资料分支

- **如果** `checkStatus = "3"`:
  - **跳转页面**: 跳转到 `bbedorUrl`（反洗钱补充资料页面）
  - 用户补充资料完成后返回
  - **重新校验**: 再次调用 `endorRuleCheck(XQ)` 接口
  - **重新判断**: 根据新的 `checkStatus` 判断路由

### 影像件上传分支

- **如果** `checkStatus = "4"`:
  - **跳转页面**: 跳转到身份证上传页面（certFile）
  - 用户上传身份证影像件完成后返回
  - **重新校验**: 再次调用 `endorRuleCheck(XQ)` 接口
  - **重新判断**: 根据 `checkStatus` 判断路由

**详细路由规则**: 见 [../../references/routing-rules.md](../../references/routing-rules.md) → "info-input节点路由"

---

## API接口列表

| 接口名称 | 接口功能 | 调用时机 | 请求参数 | 响应数据 |
|---------|---------|---------|---------|---------|
| edorPolicyDetails | 查询保单详情 | 节点加载时 | contNo | 保单详情信息（红利余额、临时结息、险种列表） |
| endorRuleCheck(XQ) | XQ节点规则校验 | 用户点击"确认"按钮时 | contNo, edorType="DB", checkPosition="XQ", riskInfoList, sumGetMoney, getType | checkStatus, checkStatusDesc, bbedorUrl（可选） |
| saveEdorMian | 保存申请主信息 | checkStatus="1"时 | contNo, edorType, sumGetMoney, getType | 申请号（edorNo） |
| saveEdorApplyData | 保存申请数据 | checkStatus="1"时 | edorNo, riskInfoList, sumGetMoney, getType | 保存结果 |

### API调用顺序

**节点加载阶段**:
1. 调用 `edorPolicyDetails` 接口查询保单详情
2. 显示保单红利余额、临时结息、险种列表
3. 用户填写信息（选择险种、输入金额、选择领取方式）

**用户提交阶段**:
1. 用户点击"确认"按钮
2. 调用 `endorRuleCheck(XQ)` 接口进行规则校验
3. 接口返回 `checkStatus` 和 `checkStatusDesc`
4. 根据 `checkStatus` 判断路由

**校验通过阶段**（checkStatus="1"）:
1. 调用 `saveEdorMian` 接口保存申请主信息
2. 调用 `saveEdorApplyData` 接口保存申请数据
3. 根据 `getType` 路由到下一个节点

---

## 用户界面提示

### 信息录入页面提示

**页面标题**:
- "红利领取信息录入"

**险种选择提示**:
- "请选择需要领取红利的险种"
- **如果** 未选择险种: "请至少选择一个险种"

**领取金额提示**:
- "请输入领取金额（元）"
- "领取金额最低100元"
- "领取金额最高不超过红利余额+临时结息"
- **如果** 金额小于100: "领取金额不能低于100元"
- **如果** 金额超过最大值: "领取金额不能超过红利余额+临时结息"

**领取方式提示**:
- "请选择领取方式"
- "银行卡领取"（getType=2）
- "万能账户领取"（getType=6）
- **如果** 未选择领取方式: "请选择领取方式"

### 校验阻断提示

**阻断弹窗标题**:
- "无法办理红利领取"

**阻断弹窗内容**:
- 显示 `checkStatusDesc`（阻断原因）
- 示例提示:
  - "领取金额不能低于100元"
  - "领取金额超过红利余额，无法领取"
  - "领取方式不正确"
  - "未选择险种"

**阻断弹窗按钮**:
- "返回" 按钮：关闭弹窗，返回保单列表页面

### 非阻断提示

**确认弹窗标题**:
- "提示"

**确认弹窗内容**:
- 显示 `checkStatusDesc`（非阻断提示）
- 示例提示: "您的领取金额较大，请注意资金安全"

**确认弹窗按钮**:
- "继续" 按钮：允许继续流程
- "返回" 按钮：返回信息录入页面修改信息

### 反洗钱补充资料提示

**跳转提示**:
- "您的领取金额需要补充反洗钱资料"
- "请前往补充资料页面完成资料填写"
- 跳转到 `bbedorUrl`

**返回提示**:
- "资料补充完成，请重新提交申请"

### 影像件上传提示

**跳转提示**:
- "需要上传身份证影像件"
- "请前往上传页面完成身份证上传"
- 跳转到身份证上传页面

**返回提示**:
- "身份证上传完成，请重新提交申请"

### 万能账户领取初始费用提示

**初始费用弹窗标题**:
- "万能账户领取初始费用"

**初始费用弹窗内容**:
- "万能账户领取将产生初始费用，费用金额为XX元"
- "确认后将从领取金额中扣除初始费用"

**初始费用弹窗按钮**:
- "确认" 按钮：确认继续，路由到confirmation节点
- "返回" 按钮：返回信息录入页面修改领取方式

---

## 实现要点

### 前端实现要点

**保单详情展示**:
- 调用 `edorPolicyDetails` 接口查询保单详情
- 显示红利余额、临时结息、险种列表
- 计算最大领取金额（红利余额 + 临时结息）

**险种选择组件**:
- 使用 Checkbox.Group 组件
- 数据源: 保单险种列表（edorPolicyDetails返回）
- 至少选择一个险种

**领取金额输入组件**:
- 使用 Input 组件（数字类型）
- 实时验证金额范围（100元 ~ 最大值）
- 显示金额范围提示

**领取方式选择组件**:
- 使用 Picker 组件
- 选项: "银行卡领取"（getType=2）、"万能账户领取"（getType=6）
- 选择后触发不同的路由逻辑

**XQ节点规则校验调用**:
- 点击"确认"按钮触发校验
- 调用 `endorRuleCheck(XQ)` 接口
- 请求参数: `contNo`, `edorType="DB"`, `checkPosition="XQ"`, `riskInfoList`, `sumGetMoney`, `getType`
- 等待接口返回 `checkStatus` 和 `checkStatusDesc`

**路由判断**:
- 根据 `checkStatus` 判断路由
- `checkStatus = "0"`：弹窗提示阻断原因，流程终止
- `checkStatus = "1"`：保存数据，根据 `getType` 路由
- `checkStatus = "2"`：弹窗确认，允许继续
- `checkStatus = "3"`：跳转bbedorUrl，返回重新校验
- `checkStatus = "4"`：跳转certFile上传，返回重新校验

**getType决策逻辑**:
- `getType = "2"`：路由到payment-info节点
- `getType = "6"`：弹窗初始费用提示，路由到confirmation节点（跳过payment-info）

**数据传递**:
- 传递 `contNo`、`edorType`、`riskInfoList`、`sumGetMoney`、`getType` 到下一个节点
- 下一个节点使用这些数据进行后续处理

### 后端实现要点

**edorPolicyDetails接口实现**:
- 接收请求参数: `contNo`
- 查询保单详情（红利余额、临时结息、险种列表）
- 返回保单详情信息

**endorRuleCheck(XQ)接口实现**:
- 接收请求参数: `contNo`, `edorType`, `checkPosition`, `riskInfoList`, `sumGetMoney`, `getType`
- 执行XQ节点规则校验算法
- 返回校验结果: `checkStatus`, `checkStatusDesc`, `bbedorUrl`（可选）

**XQ节点规则校验算法**:
- 领取金额最小值校验: 判断 `sumGetMoney >= 100`
- 领取金额最大值校验: 查询红利余额 + 临时结息，判断 `sumGetMoney <= 最大值`
- 领取方式校验: 判断 `getType` 为"2"或"6"
- 险种选择校验: 判断 `riskInfoList` 数组长度 >= 1
- 反洗钱阈值判断: 判断领取金额是否超过反洗钱阈值
- 影像件判断: 判断是否需要上传身份证影像件

**校验结果返回**:
- 校验阻断: `checkStatus = "0"`，`checkStatusDesc` 为阻断原因
- 校验通过: `checkStatus = "1"`，`checkStatusDesc` 可为空
- 非阻断提示: `checkStatus = "2"`，`checkStatusDesc` 为提示信息
- 反洗钱: `checkStatus = "3"`，`bbedorUrl` 为补充资料页面URL
- 需影像件: `checkStatus = "4"`

**saveEdorMian接口实现**:
- 接收请求参数: `contNo`, `edorType`, `sumGetMoney`, `getType`
- 保存申请主信息到数据库
- 返回申请号（edorNo）

**saveEdorApplyData接口实现**:
- 接收请求参数: `edorNo`, `riskInfoList`, `sumGetMoney`, `getType`
- 保存申请数据到数据库
- 返回保存结果

---

## 测试要点

### 正常流程测试

**测试场景 1**: checkStatus = "1"，getType = "2"（银行卡领取）

- 保单红利余额 = 1000元
- 临时结息 = 100元
- 选择险种: 险种A、险种B
- 输入领取金额: 500元
- 选择领取方式: 银行卡领取（getType=2）
- XQ节点规则校验通过
- `checkStatus = "1"`
- 保存申请数据
- **路由到** `payment-info`

**测试场景 2**: checkStatus = "1"，getType = "6"（万能账户领取）

- 保单红利余额 = 1000元
- 临时结息 = 100元
- 选择险种: 险种A
- 输入领取金额: 800元
- 选择领取方式: 万能账户领取（getType=6）
- XQ节点规则校验通过
- `checkStatus = "1"`
- 弹窗初始费用提示
- 用户确认
- 保存申请数据
- **路由到** `confirmation`（跳过payment-info）

### 阻断流程测试

**测试场景 3**: checkStatus = "0"（领取金额低于100元）

- 输入领取金额: 50元（低于100元）
- XQ节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "领取金额不能低于100元"`
- **流程终止**，弹窗提示

**测试场景 4**: checkStatus = "0"（领取金额超过最大值）

- 保单红利余额 = 500元
- 临时结息 = 50元
- 输入领取金额: 600元（超过550元最大值）
- XQ节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "领取金额不能超过红利余额+临时结息"`
- **流程终止**，弹窗提示

**测试场景 5**: checkStatus = "0"（未选择险种）

- 未选择险种
- XQ节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "请至少选择一个险种"`
- **流程终止**，弹窗提示

**测试场景 6**: checkStatus = "0"（领取方式不正确）

- 选择领取方式: 其他方式（非"2"或"6"）
- XQ节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "领取方式不正确"`
- **流程终止**，弹窗提示

### 非阻断提示测试

**测试场景 7**: checkStatus = "2"（非阻断提示）

- 领取金额较大，触发非阻断提示
- `checkStatus = "2"`
- `checkStatusDesc = "您的领取金额较大，请注意资金安全"`
- 弹窗确认提示
- 用户点击"继续"
- **允许继续流程**
- **根据 `getType` 路由**

### 反洗钱补充资料测试

**测试场景 8**: checkStatus = "3"（反洗钱）

- 领取金额超过反洗钱阈值
- `checkStatus = "3"`
- `bbedorUrl = "https://example.com/anti-money-laundering"`
- 跳转到补充资料页面
- 用户补充资料完成
- 返回重新校验
- `checkStatus = "1"`
- **路由到** 下一个节点

### 影像件上传测试

**测试场景 9**: checkStatus = "4"（需影像件）

- 判断需要上传身份证影像件
- `checkStatus = "4"`
- 跳转到身份证上传页面
- 用户上传身份证完成
- 返回重新校验
- `checkStatus = "1"`
- **路由到** 下一个节点

---

## 注意事项

### 关键 Gotchas

1. **XQ节点规则校验时机**:
   - 用户点击"确认"按钮时触发
   - **不要** 在节点加载时预先调用

2. **checkStatus判断顺序**:
   - 先判断 `checkStatus` 值
   - `checkStatus = "0"` → 流程终止
   - `checkStatus = "1"` → 保存数据，根据 `getType` 路由
   - `checkStatus = "2"` → 弹窗确认，允许继续
   - `checkStatus = "3"` → 跳转bbedorUrl，返回重新校验
   - `checkStatus = "4"` → 跳转certFile上传，返回重新校验

3. **getType决策逻辑**:
   - `getType = "2"` → 银行卡领取 → 路由到payment-info
   - `getType = "6"` → 万能账户领取 → 路由到confirmation（跳过payment-info）
   - **注意**: getType=6时需要弹窗初始费用提示

4. **领取金额最大值计算**:
   - 最大值 = 红利余额 + 临时结息
   - 从 `edorPolicyDetails` 接口获取红利余额和临时结息
   - 实时显示最大值提示

5. **险种列表数据源**:
   - 从 `edorPolicyDetails` 接口获取险种列表
   - 使用 Checkbox.Group 组件展示
   - 至少选择一个险种

6. **固定值字段**:
   - `edorType = "DB"`（固定值，表示红利领取）
   - `checkPosition = "XQ"`（固定值，表示XQ节点校验）

7. **数据传递到下一个节点**:
   - 传递 `contNo`、`edorType`、`riskInfoList`、`sumGetMoney`、`getType`
   - 下一个节点使用这些数据进行后续处理

8. **跳过payment-info节点**:
   - **如果** `getType = "6"`（万能账户领取）: 跳过payment-info节点
   - 直接路由到confirmation节点
   - **注意**: 需要弹窗初始费用提示

9. **重新校验逻辑**:
   - `checkStatus = "3"` 或 `checkStatus = "4"` 时
   - 用户完成补充资料或上传身份证后返回
   - 需要重新调用 `endorRuleCheck(XQ)` 接口
   - 根据新的 `checkStatus` 判断路由

---

## 相关文件引用

**验证算法详细实现**:
- [../../references/validation-rules.md](../../references/validation-rules.md)

**路由规则详细说明**:
- [../../references/routing-rules.md](../../references/routing-rules.md)

**前序节点配置**:
- [policy-list-entry.md](policy-list-entry.md)

**下一个节点配置**:
- [payment-info.md](payment-info.md)（getType=2场景）
- [confirmation.md](confirmation.md)（getType=6场景）
