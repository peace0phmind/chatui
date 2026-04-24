# 节点配置：申请结果页（result）

## 节点信息

- **节点ID**: `result`
- **节点名称**: 申请结果页
- **组件名称**: `ResultForm`
- **执行顺序**: 第6个节点（流程终止节点）
- **触发条件**: 从 verification 节点（身份识别页）路由，申请提交后进入结果展示
- **前置节点**: verification（身份识别节点）
- **后置节点**: 无（流程终止节点）

## 2. 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|----------|------|
| edorStatus | string | 是 | 枚举值："0", "2" | 申请状态：0=成功无需审批，2=成功需审批 |
| getType | string | 是 | 枚举值："2", "6" | 领取方式：2=银行卡，6=万能账户 |
| resultInfo | string | 否 | - | 结果信息，申请失败时包含失败原因 |
| resultCode | string | 是 | 枚举值："0", "2" | 结果代码：0=成功，2=失败 |
| callbackUrl | string | 否 | URL格式 | H5渠道回调地址，用于返回保单列表 |
| channelType | string | 是 | 枚举值："APP", "H5" | 渠道类型：APP或H5 |

## 3. 派生字段

本节点无派生字段。

## 4. 节点规则

### 4.1 申请成功提示规则

根据 `edorStatus` 和 `getType` 组合显示不同提示信息：

| edorStatus | getType | 提示信息 | 数据库状态 |
|-----------|---------|---------|-----------|
| "0" | "2"（银行卡） | "领取金额预计在1-5个工作日内到账，请您耐心等待" | status="SV"（已完成） |
| "0" | "6"（万能账户） | "转入万能账户成功" | status="SV"（已完成） |
| "2" | "2"（银行卡） | "申请成功，请等待审批，可在微信公众号查询变更进度" | status="02"（已提交） |
| "2" | "6"（万能账户） | "申请成功，请等待审批" | status="02"（已提交） |

### 4.2 申请失败提示规则

- 显示失败原因：`resultInfo` 字段内容
- 提供重试指引：返回上一页重新提交

### 4.3 后续操作规则

根据 `channelType` 决定返回行为：

| channelType | 操作 | 说明 |
|-------------|------|------|
| "APP" | closeWebView | 关闭webView，返回APP |
| "H5" | 跳转 callbackUrl | 返回保单列表页 |

## 5. 验证规则

本节点为结果展示节点，无用户输入，无需验证规则。

字段验证规则详见：[../../references/validation-rules.md](../../references/validation-rules.md)

## 6. 下一步路由

本节点为**流程终止**节点，无下一步路由。

流程结束处理：
- 申请成功：显示成功提示，等待用户点击"返回"
- 申请失败：显示失败原因，引导用户重试

## 7. API接口列表

本节点无API接口调用。

所有申请结果数据由前置节点（verification）通过流程上下文传递。

## 8. 用户界面提示

### 8.1 申请成功提示

**标题**: "申请成功"

**提示信息**: 根据 edorStatus 和 getType 组合显示对应提示（见4.1节）

**操作按钮**: "返回"

### 8.2 申请失败提示

**标题**: "申请失败"

**提示信息**: `resultInfo` 字段内容

**操作按钮**: "重新提交"

### 8.3 后续操作提示

**APP渠道**: "点击返回按钮关闭页面"

**H5渠道**: "点击返回按钮跳转保单列表"

## 9. 实现要点

### 9.1 前端实现

**结果展示**:
- 根据 `resultCode` 判断成功/失败
- 成功时根据 `edorStatus` 和 `getType` 组合显示提示
- 失败时显示 `resultInfo` 内容

**提示文案判断**:
```typescript
const getSuccessMessage = (edorStatus: string, getType: string): string => {
  if (edorStatus === "0" && getType === "2") {
    return "领取金额预计在1-5个工作日内到账，请您耐心等待";
  } else if (edorStatus === "0" && getType === "6") {
    return "转入万能账户成功";
  } else if (edorStatus === "2" && getType === "2") {
    return "申请成功，请等待审批，可在微信公众号查询变更进度";
  } else if (edorStatus === "2" && getType === "6") {
    return "申请成功，请等待审批";
  }
  return "申请成功";
};
```

**后续操作判断**:
```typescript
const handleReturn = () => {
  if (channelType === "APP") {
    // 调用APP的closeWebView方法
    window.closeWebView?.();
  } else if (channelType === "H5" && callbackUrl) {
    // 跳转到回调地址
    window.location.href = callbackUrl;
  }
};
```

### 9.2 后端实现

本节点无后端API调用。

## 10. 测试要点

### 10.1 正常流程测试

**申请成功场景**:

1. **场景1**: edorStatus="0", getType="2"（银行卡，无需审批）
   - 预期提示："领取金额预计在1-5个工作日内到账，请您耐心等待"
   - 数据库状态："SV"

2. **场景2**: edorStatus="0", getType="6"（万能账户，无需审批）
   - 预期提示："转入万能账户成功"
   - 数据库状态："SV"

3. **场景3**: edorStatus="2", getType="2"（银行卡，需审批）
   - 预期提示："申请成功，请等待审批，可在微信公众号查询变更进度"
   - 数据库状态："02"

4. **场景4**: edorStatus="2", getType="6"（万能账户，需审批）
   - 预期提示："申请成功，请等待审批"
   - 数据库状态："02"

**申请失败场景**:

5. **场景5**: resultCode="2"
   - 显示 `resultInfo` 失败原因
   - 提供"重新提交"按钮

**渠道返回测试**:

6. **场景6**: channelType="APP"
   - 点击"返回"调用 closeWebView

7. **场景7**: channelType="H5"
   - 点击"返回"跳转 callbackUrl

### 10.2 边界值测试

本节点无边界值测试场景。

### 10.3 错误场景测试

本节点无错误场景测试（无用户输入，无API调用）。

## 11. 注意事项

### 11.1 状态组合判断

- **关键点**: 必须同时判断 `edorStatus` 和 `getType` 组合，不能单独判断
- **原因**: 同一个 edorStatus 状态下，不同 getType 显示不同提示

### 11.2 渠道判断逻辑

- **关键点**: `channelType` 决定返回行为，必须正确判断
- **APP渠道**: 调用原生方法 `closeWebView`，不是页面跳转
- **H5渠道**: 使用 `window.location.href` 跳转，不是路由跳转

### 11.3 失败原因显示

- **关键点**: `resultInfo` 字段可能为空，需要默认提示
- **建议**: 当 `resultInfo` 为空时，显示"申请失败，请重试"

### 11.4 流程终止标识

- **关键点**: 本节点为流程终止节点，不再流转到下一节点
- **数据**: 前端应清理流程缓存数据，避免影响下次申请

### 11.5 前置节点数据依赖

- **关键点**: 本节点依赖 verification 节点的结果数据
- **字段**: `edorStatus`, `getType`, `resultInfo`, `resultCode`, `callbackUrl`, `channelType`
- **验证**: 确保前置节点正确传递所有必需字段

## 12. 相关文件引用

- 前置节点配置：[verification.md](verification.md)
- 字段验证规则：[../../references/validation-rules.md](../../references/validation-rules.md)
- 流程路由规则：[../../references/routing-rules.md](../../references/routing-rules.md)
