# Node: 申请结果（application-result）

**节点ID**: `application-result`
**节点名称**: 申请结果
**组件名称**: `ApplicationResult`
**执行顺序**: 第6个节点（流程结束）

---

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| - | - | - | - | 本节点无用户输入字段，只展示申请结果 |

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 申请状态 | `applicationStatus` | API返回 | 显示"🎉 申请成功！" |
| 领取金额 | `withdrawAmount` | Session（节点2） | 格式化为货币 |
| 预计到账 | `estimatedArrival` | 固定值 | 显示"1-5 个工作日" |
| 收款账户 | `bankName + cardNumberMasked` | Session（节点3） | 显示"工行 ****1234" |
| 申请编号 | `applicationNo` | API返回 | 格式如"ED20260424001" |

---

## 快捷选项定义

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 查看申请记录 | `viewApplicationRecord(applicationNo)` | 跳转到申请记录查询页面 |
| 返回首页 | `routeToHome()` | 返回保单服务首页 |
| 继续办理 | `restartFlow()` | 重新开始红利领取流程 |

---

## AI对话配置

### 节点引导对话

```json
{
  "message": "🎉 申请成功！您的红利领取申请已提交。"
}
```

### 申请详情展示对话

```json
{
  "messageTemplate": "✅ 领取金额：¥{withdrawAmount}\n📅 预计到账：{estimatedArrival}\n💳 收款账户：{bankName} ****{cardNumberMasked}\n\n📋 申请编号：{applicationNo}\n\n请保存申请编号，用于查询申请状态。"
}
```

### 后续操作引导对话

```json
{
  "message": "接下来您可以：查看申请记录、返回首页、或继续办理其他业务。"
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "查看申请记录|申请记录|查询申请",
      "action": "viewApplicationRecord",
      "params": { "applicationNo": "current" }
    },
    {
      "pattern": "返回首页|首页|回到首页",
      "action": "routeToHome"
    },
    {
      "pattern": "继续办理|继续|再办一次|重新办理",
      "action": "restartFlow"
    },
    {
      "pattern": "再见|谢谢|不用了",
      "action": "closeChat",
      "response": "感谢您的使用！如有其他问题，随时联系我们。祝您生活愉快！👋"
    }
  ],
  "fallbackResponse": "您可以选择：查看申请记录、返回首页、或继续办理其他业务。"
}
```

---

## 节点规则

1. **申请编号生成**: 格式为 `ED + YYYYMMDD + XXXXXX`（ED代表红利领取，6位序号）
2. **API调用**:
   - 提交申请：`/edor/saveEdorApplyData`
   - 正式提交：`/edor/edorSubmit`
   - 返回申请编号
3. **Session状态更新**: 标记为"已完成"，保留申请记录24小时
4. **流程完成**: 本节点为流程终点，无后续节点

---

## 下一步路由

**流程结束**: 路由到流程完成（`flow-complete`）