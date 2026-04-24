# 红利领取流程路由规则

> 本文档定义红利领取流程的线性路由规则和触发条件。

---

## 1. 线性流程路由图

```
welcome-policy-query（欢迎与保单查询）
↓ [用户选择红利领取]
amount-confirmation（领取金额确认）
↓ [用户输入金额]
bank-account-selection（收款账户选择）
↓ [用户选择银行卡]
information-confirmation（信息确认）
↓ [用户确认信息]
identity-verification（身份验证）
↓ [验证成功]
application-result（申请结果）
↓
流程完成（flow-complete）
```

---

## 2. 路由说明

**流程特性**：
- 纯线性流程，无条件分支
- 所有用户都经过相同6个节点
- 每个节点完成后自动路由到下一个节点

---

## 3. 路由触发条件

| 节点 | 节点ID | 路由触发条件 | 下一个节点 |
|------|--------|------------|-----------|
| 欢迎与保单查询 | welcome-policy-query | 用户选择"红利领取"或AI识别意图 | amount-confirmation |
| 领取金额确认 | amount-confirmation | 用户输入金额并验证通过 | bank-account-selection |
| 收款账户选择 | bank-account-selection | 用户选择银行卡或万能账户 | information-confirmation |
| 信息确认 | information-confirmation | 用户确认信息无误 | identity-verification |
| 身份验证 | identity-verification | 验证成功（短信/人脸/密码） | application-result |
| 申请结果 | application-result | 申请提交成功，生成申请编号 | flow-complete（流程结束） |

---

## 4. 节点路由实现

### 4.1 路由函数类型定义

```typescript
type NodeId = 
  | 'welcome-policy-query'
  | 'amount-confirmation'
  | 'bank-account-selection'
  | 'information-confirmation'
  | 'identity-verification'
  | 'application-result'
  | 'flow-complete';

interface RoutingResult {
  nextNode: NodeId;
  shouldRoute: boolean;
  reason?: string;
}
```

### 4.2 路由函数示例

```typescript
function getNextNode(currentNode: NodeId, nodeCompleted: boolean): RoutingResult {
  const routingMap: Record<NodeId, NodeId> = {
    'welcome-policy-query': 'amount-confirmation',
    'amount-confirmation': 'bank-account-selection',
    'bank-account-selection': 'information-confirmation',
    'information-confirmation': 'identity-verification',
    'identity-verification': 'application-result',
    'application-result': 'flow-complete',
    'flow-complete': 'flow-complete' // 流程终点
  };
  
  if (!nodeCompleted) {
    return {
      shouldRoute: false,
      reason: '当前节点尚未完成'
    };
  }
  
  const nextNode = routingMap[currentNode];
  
  return {
    nextNode,
    shouldRoute: nextNode !== 'flow-complete'
  };
}
```

---

## 5. 特殊路由场景

### 5.1 流程恢复

当用户重新进入流程时，根据Session中的`currentNode`恢复到相应节点。

```typescript
function resumeFlow(session: DividendSession): NodeId {
  return session.currentNode;
}
```

### 5.2 流程重置

用户选择"继续办理"时，清除Session数据，重新开始流程。

```typescript
function restartFlow(): NodeId {
  // 清除Session数据
  clearSessionData();
  // 返回起始节点
  return 'welcome-policy-query';
}
```

---

## 6. 路由状态管理

### 6.1 Session路由状态

Session中存储路由相关字段：

```typescript
interface DividendSession {
  currentNode: NodeId;         // 当前节点
  nodeHistory: NodeId[];       // 已完成节点历史
  status: 'active' | 'completed' | 'expired';  // Session状态
}
```

### 6.2 路由时机

- **节点完成时**：节点数据验证成功后，触发路由决策
- **用户确认时**：用户明确确认后（如节点4信息确认），触发路由
- **验证成功时**：身份验证成功后（节点5），触发路由

---

## 7. 与pension-application对比

| 维度 | pension-application | dividend-application |
|------|--------------------|--------------------|
| 流程类型 | 有条件分支（age >= 60 / age < 60） | 纯线性流程，无条件分支 |
| 节点数量 | 5个节点（两种流程） | 6个节点（固定） |
| 路由复杂度 | 需要条件判断 | 固定路由表，无判断 |

---

**文档版本**：v1.0
**创建日期**：2026-04-24
**最后更新**：2026-04-24