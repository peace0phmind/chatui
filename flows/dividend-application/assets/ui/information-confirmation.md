# Node: 信息确认（information-confirmation）

**节点ID**: `information-confirmation`
**节点名称**: 信息确认
**组件名称**: `InformationConfirmation`
**执行顺序**: 第4个节点

---

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| - | - | - | - | 本节点无用户输入字段，只做信息展示和确认 |

---

## 显示信息（领取信息确认单）

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 保单号 | `policyNo` | Session（节点1） | 显示完整保单号 |
| 领取金额 | `withdrawAmount` | Session（节点2） | 格式化为货币 |
| 领取方式 | `withdrawMethod` | Session（节点3） | 显示"银行卡收款"或"万能账户" |
| 收款账户 | `bankName + cardNumberMasked` | Session（节点3） | 显示"工行 ****1234" |
| 户名 | `accountName` | Session（节点3） | 显示完整户名 |
| 预计到账 | `estimatedArrival` | 固定值 | 显示"1-5 个工作日" |

---

## 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| ✅ 信息无误，提交申请 | `routeTo('identity-verification')` | 路由到身份验证节点 |
| 修改信息 | `showModifyOptions()` | 显示可修改字段列表，允许返回前序节点 |

---

## AI对话配置

### 节点引导对话

```json
{
  "message": "请核对以下领取信息 👇"
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "确认|信息无误|提交申请|没问题|是的",
      "action": "routeTo",
      "params": { "nodeId": "identity-verification" }
    },
    {
      "pattern": "修改|修改信息|改一下|不对",
      "action": "showModifyOptions",
      "response": "您可以修改以下信息：领取金额、收款账户。请告诉我您想修改哪一项？"
    },
    {
      "pattern": "修改金额|改金额|金额不对",
      "action": "routeBack",
      "params": { "nodeId": "amount-confirmation" }
    },
    {
      "pattern": "修改银行卡|改银行卡|银行卡不对",
      "action": "routeBack",
      "params": { "nodeId": "bank-account-selection" }
    }
  ],
  "fallbackResponse": "请确认领取信息是否正确，或者点击快捷选项。"
}
```

### 确认对话模板

```json
{
  "message": "信息确认无误！接下来需要进行身份验证以保障您的资金安全。"
}
```

---

## 节点规则

1. **信息聚合**: 本节点聚合前3个节点的所有数据，形成完整确认单
2. **信息展示格式**: 以卡片形式展示，类似"保单信息卡片"样式
3. **修改权限**: 用户可以返回前序节点修改信息（金额、银行卡）

---

## 下一步路由

**固定路由**: 路由到 `identity-verification` 节点