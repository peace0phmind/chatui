# Node: 收款账户选择（bank-account-selection）

**节点ID**: `bank-account-selection`
**节点名称**: 收款账户选择
**组件名称**: `BankAccountSelection`
**执行顺序**: 第3个节点

---

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `withdrawMethod` | string | 是 | enum: ['bankCard', 'universalAccount'] | 领取方式 |
| `selectedBankCard` | string | 条件必填 | 如果withdrawMethod='bankCard'则必填 | 选中的银行卡ID |
| `newBankCard` | object | 条件必填 | 如果选择添加新卡则必填 | 新银行卡信息 |

**newBankCard对象结构**:
- `bankName`：银行名称（string）
- `cardNumber`：银行卡号（string，16-19位数字）
- `accountName`：户名（string）

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 已有银行卡列表 | `bankCards[]` | API查询 `/common/existBankInfoList` | 银行卡卡片列表 |
| 领取方式选项 | - | 固定选项 | 显示：银行卡收款 / 万能账户 |

**bankCards数组元素结构**:
- `bankCardId`：银行卡ID
- `bankName`：银行名称（如"工商银行"）
- `cardNumberMasked`：卡号掩码（如"****1234"）
- `accountName`：户名

---

## 快捷选项定义

**领取方式选项**:

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 银行卡收款 | `selectWithdrawMethod('bankCard')` | 显示已有银行卡列表 |
| 万能账户 | `selectWithdrawMethod('universalAccount')` | 跳过银行卡选择，直接路由到节点4 |

**银行卡操作选项**:

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 使用这张卡 | `selectBankCard(bankCardId)` | 选中当前银行卡，路由到节点4 |
| 添加新卡 | `showAddNewCardForm()` | 显示添加新卡表单 |
| 换一张 | `showOtherBankCards()` | 显示其他银行卡选项 |

---

## AI对话配置

### 节点引导对话

```json
{
  "message": "请确认领取方式 👇"
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "银行卡|银行卡收款|用银行卡",
      "action": "selectWithdrawMethod",
      "params": { "method": "bankCard" },
      "response": "请选择收款银行卡"
    },
    {
      "pattern": "万能账户|万能险账户",
      "action": "selectWithdrawMethod",
      "params": { "method": "universalAccount" }
    },
    {
      "pattern": "用(工商|建设|农业|中国)银行|用那张卡|用第一张卡|用.*卡",
      "action": "selectBankCardByName",
      "params": { "bankName": "$1" }
    },
    {
      "pattern": "添加新卡|新卡|添加银行卡",
      "action": "showAddNewCardForm",
      "response": "请输入新银行卡信息：银行名称、卡号、户名"
    }
  ],
  "fallbackResponse": "请选择领取方式（银行卡收款或万能账户），或者点击快捷选项。"
}
```

### 确认对话模板

```json
{
  "messageTemplate": "已选择收款账户：{bankName} ****{cardNumberMasked}（户名：{accountName}）。请核对以下领取信息 👇"
}
```

---

## 节点规则

1. **API调用时机**: 选择"银行卡收款"时调用 `/common/existBankInfoList` 接口
2. **银行卡显示**: 以卡片列表形式展示，用户可以点击选择
3. **新卡添加**: 如果用户选择添加新卡，需要验证银行卡格式

---

## 下一步路由

**固定路由**: 路由到 `information-confirmation` 节点