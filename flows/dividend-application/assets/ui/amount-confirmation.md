# Node: 领取金额确认（amount-confirmation）

**节点ID**: `amount-confirmation`
**节点名称**: 领取金额确认
**组件名称**: `AmountConfirmation`
**执行顺序**: 第2个节点

---

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `withdrawAmount` | number | 是 | > 0, <= availableAmount, 精度2位小数 | 用户领取金额 |

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 可领取金额 | `availableAmount` | Session（节点1） | 从节点1传递过来 |
| 全额领取金额 | `fullAmount` | Session（节点1） | 显示在快捷选项中 |
| 部分领取后剩余 | `remainingAmount` | 计算字段 | availableAmount - withdrawAmount |

---

## 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 全额领取 ¥{availableAmount} | `fillAmount(availableAmount)` | 自动填充全额，跳转到节点3 |
| 部分领取 | `showAmountInput()` | 显示金额输入框，等待用户输入 |
| 重新选择 | `routeBack('welcome-policy-query')` | 返回节点1，重新选择保单 |

---

## AI对话配置

### 节点引导对话

```json
{
  "message": "好的！本次可领取金额为 ¥{availableAmount}。请问您想领取多少？"
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "全额领取|全部领取|都领取|全部取",
      "action": "fillAmount",
      "params": { "amount": "availableAmount" }
    },
    {
      "pattern": "领取(\\d+(\\.\\d{1,2})?)元|取(\\d+(\\.\\d{1,2})?)|(\\d+(\\.\\d{1,2})?)元",
      "action": "fillAmount",
      "params": { "amount": "$1" }
    },
    {
      "pattern": "部分领取|部分取",
      "action": "showAmountInput",
      "response": "请输入您想领取的金额（单位：元）"
    }
  ],
  "fallbackResponse": "请告诉我您想领取的金额，或者点击快捷选项。"
}
```

### 确认对话模板

```json
{
  "messageTemplate": "好的，您本次领取金额为 ¥{withdrawAmount}。✅ 领取后剩余：¥{remainingAmount}。请确认领取方式 👇"
}
```

---

## 节点规则

1. **金额计算**: 部分领取后剩余金额实时计算（availableAmount - withdrawAmount）
2. **金额验证**: 领取金额不能超过可领取金额，不能为0或负数
3. **精度处理**: 金额保留2位小数

---

## 下一步路由

**固定路由**: 路由到 `bank-account-selection` 节点