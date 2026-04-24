# Node: 欢迎与保单查询（welcome-policy-query）

**节点ID**: `welcome-policy-query`
**节点名称**: 欢迎与保单查询
**组件名称**: `WelcomePolicyQuery`
**执行顺序**: 第1个节点

---

## 字段定义

本节点无用户输入字段。

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 保单号 | `policyNo` | API查询 `/edor/listPolicy` | 显示完整保单号 |
| 产品名称 | `productName` | API查询 | 保单对应的产品名称 |
| 可领取金额 | `availableAmount` | API查询 | 格式化为货币（¥12,345.67） |
| 保单状态 | `policyStatus` | API查询 | 显示为"有效"（绿色状态指示） |

---

## 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 红利领取 | `routeTo('amount-confirmation')` | 进入领取金额确认节点 |
| 查看明细 | `showPolicyDetail()` | 弹窗显示保单详细信息 |
| 取消 | `terminateFlow()` | 终止流程，返回首页 |

---

## AI对话配置

### 节点引导对话

```json
{
  "welcomeMessage": "您好！我是您的保单服务助手。请问有什么可以帮您？",
  "queryingMessage": "好的，我来帮您办理红利领取。正在为您查询可领取的保单..."
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "红利领取|领取红利|取红利|红利",
      "action": "routeTo",
      "params": { "nodeId": "amount-confirmation" }
    },
    {
      "pattern": "查看明细|明细|详情",
      "action": "showPolicyDetail"
    },
    {
      "pattern": "取消|不领取|退出",
      "action": "terminateFlow"
    }
  ],
  "fallbackResponse": "抱歉，我没有理解您的意思。您可以点击快捷选项，或告诉我您想办理的业务。"
}
```

---

## 节点规则

1. **API调用时机**: 节点加载时自动调用 `/edor/listPolicy` 接口
2. **保单查询条件**: 根据当前登录用户的身份信息查询
3. **保单状态验证**: 只有状态为"有效"的保单才显示，否则提示"无可领取保单"

---

## 下一步路由

**固定路由**: 路由到 `amount-confirmation` 节点