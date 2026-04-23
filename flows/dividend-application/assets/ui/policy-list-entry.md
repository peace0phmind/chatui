---
name: policy-list-entry
description: 保单列表入口节点配置。LB节点规则校验，判断保单是否符合红利领取条件，checkStatus阻断或通过。
metadata:
  nodeId: "policy-list-entry"
  nodeName: "保单列表入口"
  componentName: "PolicyListEntry"
  executionOrder: 1
---

# 保单列表入口节点配置

## 节点信息

- **节点ID**: `policy-list-entry`
- **节点名称**: 保单列表入口
- **建议组件名称**: `PolicyListEntry`
- **执行顺序**: 第1个节点（入口节点）
- **前置节点**: 无（入口节点）
- **后置节点**: info-input（信息录入节点）
- **触发条件**: 用户在保单列表页面点击"红利领取"按钮

## 字段定义

| 字段名 | 字段类型 | 是否必填 | 验证规则 | 字段说明 |
|--------|---------|---------|---------|---------|
| contNo | 字符串 | 必填 | 保单号格式验证 | 保单号 |
| checkStatus | 字符串 | 必填 | 枚举值："0"或"1" | LB节点校验结果（"0"阻断，"1"通过） |
| checkStatusDesc | 字符串 | 可选 | 无验证规则 | 校验结果描述（阻断原因） |
| edorType | 字符串 | 必填 | 固定值："DB" | 保全类型（红利领取） |
| checkPosition | 字符串 | 必填 | 固定值："LB" | 校验节点位置 |

## 派生字段

**无派生字段**

此节点为入口节点，不计算派生字段。所有字段均为用户操作触发后从API响应直接获取。

## 节点规则

### LB节点规则校验触发规则

**触发时机**: 用户在保单列表页面点击"红利领取"按钮

**触发流程**:
1. 用户在保单列表页面选择保单
2. 用户点击"红利领取"按钮
3. 系统调用 `endorRuleCheck(LB)` 接口
4. 接口返回 `checkStatus` 和 `checkStatusDesc`
5. 根据 `checkStatus` 判断是否允许进入流程

### LB节点规则校验内容

**校验规则**:
- 保单状态校验（保单是否有效）
- 红利余额校验（红利余额是否大于0）
- 保单类型校验（是否支持红利领取）
- 黑名单校验（保单是否在黑名单中）

**校验结果**:
- **如果** 校验通过: `checkStatus = "1"`，允许进入流程
- **如果** 校验失败: `checkStatus = "0"`，流程阻断，返回 `checkStatusDesc`

## 验证规则

### 保单号验证规则

**验证要求**:
- 保单号格式验证（根据实际业务规则）
- 保单号必须存在且有效

**详细验证逻辑**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "保单号验证规则"

### LB节点规则校验算法

**校验算法**:
- 保单状态校验算法
- 红利余额校验算法
- 保单类型校验算法
- 黑名单校验算法

**详细算法实现**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "LB节点规则校验算法"

## 下一步路由

**路由条件**: 根据 `checkStatus` 的值决定

**分支逻辑**:

### 流程阻断分支

- **如果** `checkStatus = "0"`:
  - **流程终止**
  - **弹窗提示**: 显示 `checkStatusDesc`（阻断原因）
  - **用户操作**: 用户关闭弹窗，返回保单列表页面
  - **说明**: 保单不符合红利领取条件，不允许进入流程

### 流程通过分支

- **如果** `checkStatus = "1"`:
  - **路由到** `info-input` 节点
  - **执行顺序**: 第2个节点
  - **传递数据**: `contNo`、`edorType`
  - **说明**: 保单符合红利领取条件，进入信息录入环节

**详细路由规则**: 见 [../../references/routing-rules.md](../../references/routing-rules.md) → "policy-list-entry节点路由"

---

## API接口列表

| 接口名称 | 接口功能 | 调用时机 | 请求参数 | 响应数据 |
|---------|---------|---------|---------|---------|
| edorPolicyDetails | 查询保单详情 | 保单列表页面加载时 | contNo | 保单详情信息 |
| endorRuleCheck(LB) | LB节点规则校验 | 用户点击"红利领取"按钮时 | contNo, edorType="DB", checkPosition="LB" | checkStatus, checkStatusDesc |

### API调用顺序

**页面加载阶段**:
1. 调用 `edorPolicyDetails` 接口查询保单详情
2. 显示保单列表页面

**用户操作阶段**:
1. 用户点击"红利领取"按钮
2. 调用 `endorRuleCheck(LB)` 接口进行规则校验
3. 接口返回 `checkStatus` 和 `checkStatusDesc`
4. 根据 `checkStatus` 判断路由

---

## 用户界面提示

### 保单列表页面提示

**保单列表标题**:
- "请选择需要领取红利的保单"

**红利领取按钮**:
- 按钮文字: "红利领取"
- 按钮说明: "点击领取该保单的红利"

### 校验阻断提示

**阻断弹窗标题**:
- "无法办理红利领取"

**阻断弹窗内容**:
- 显示 `checkStatusDesc`（阻断原因）
- 示例提示:
  - "该保单红利余额为0，无法领取"
  - "该保单状态异常，暂不支持红利领取"
  - "该保单类型不支持红利领取"

**阻断弹窗按钮**:
- "返回" 按钮：关闭弹窗，返回保单列表页面

---

## 实现要点

### 前端实现要点

**保单列表页面**:
- 显示保单列表（保单号、保单状态、红利余额等）
- 每个保单旁边有"红利领取"按钮
- 点击按钮触发LB节点规则校验

**LB节点规则校验调用**:
- 调用 `endorRuleCheck(LB)` 接口
- 请求参数: `contNo`, `edorType="DB"`, `checkPosition="LB"`
- 等待接口返回 `checkStatus` 和 `checkStatusDesc`

**路由判断**:
- 根据 `checkStatus` 判断路由
- `checkStatus = "0"`：弹窗提示阻断原因，流程终止
- `checkStatus = "1"`：路由到 `info-input` 节点

**数据传递**:
- 传递 `contNo` 和 `edorType` 到下一个节点
- 下一个节点使用 `contNo` 查询保单详情

### 后端实现要点

**endorRuleCheck(LB)接口实现**:
- 接收请求参数: `contNo`, `edorType`, `checkPosition`
- 执行LB节点规则校验算法
- 返回校验结果: `checkStatus`, `checkStatusDesc`

**LB节点规则校验算法**:
- 保单状态校验: 查询保单状态，判断是否有效
- 红利余额校验: 查询红利余额，判断是否大于0
- 保单类型校验: 查询保单类型，判断是否支持红利领取
- 黑名单校验: 查询黑名单，判断保单是否在黑名单中

**校验结果返回**:
- 校验通过: `checkStatus = "1"`，`checkStatusDesc` 可为空
- 校验失败: `checkStatus = "0"`，`checkStatusDesc` 为阻断原因描述

---

## 测试要点

### 正常流程测试

**测试场景 1**: checkStatus = "1"（校验通过）

- 保单红利余额 > 0
- 保单状态有效
- 保单类型支持红利领取
- 保单不在黑名单中
- LB节点规则校验通过
- `checkStatus = "1"`
- **路由到** `info-input`

### 阻断流程测试

**测试场景 2**: checkStatus = "0"（红利余额为0）

- 保单红利余额 = 0
- LB节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "该保单红利余额为0，无法领取"`
- **流程终止**，弹窗提示

**测试场景 3**: checkStatus = "0"（保单状态异常）

- 保单状态异常（如失效、退保等）
- LB节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "该保单状态异常，暂不支持红利领取"`
- **流程终止**，弹窗提示

**测试场景 4**: checkStatus = "0"（保单类型不支持）

- 保单类型不支持红利领取
- LB节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "该保单类型不支持红利领取"`
- **流程终止**，弹窗提示

**测试场景 5**: checkStatus = "0"（黑名单保单）

- 保单在黑名单中
- LB节点规则校验失败
- `checkStatus = "0"`
- `checkStatusDesc = "该保单暂不支持办理"`
- **流程终止**，弹窗提示

---

## 注意事项

### 关键 Gotchas

1. **LB节点规则校验时机**:
   - 用户点击"红利领取"按钮时触发
   - **不要** 在保单列表页面加载时预先调用

2. **checkStatus判断顺序**:
   - 先判断 `checkStatus` 值
   - `checkStatus = "0"` → 流程终止
   - `checkStatus = "1"` → 路由到下一个节点

3. **checkStatusDesc显示**:
   - `checkStatus = "0"` 时必须显示 `checkStatusDesc`
   - `checkStatusDesc` 是用户友好的阻断原因描述

4. **固定值字段**:
   - `edorType = "DB"`（固定值，表示红利领取）
   - `checkPosition = "LB"`（固定值，表示LB节点校验）

5. **数据传递到下一个节点**:
   - 传递 `contNo`（保单号）
   - 传递 `edorType`（保全类型）
   - 下一个节点使用 `contNo` 查询保单详情

---

## 相关文件引用

**验证算法详细实现**:
- [../../references/validation-rules.md](../../references/validation-rules.md)

**路由规则详细说明**:
- [../../references/routing-rules.md](../../references/routing-rules.md)

**下一个节点配置**:
- [info-input.md](info-input.md)