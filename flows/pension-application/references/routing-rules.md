# 条件路由规则

> 包含完整的流程路由规则和条件分支逻辑

---

## 流程路由概览

### 标准流程（age >= 60）

**流程图**:

```
identity-verification（身份验证）
↓ [如果 age >= 60]
basic-info（基本信息）
↓
file-upload（材料上传）
↓
submit-confirmation（提交审核）
↓
流程完成
```

**执行顺序**: 4个节点

**适用人群**: 年龄 >= 60岁的申请人

### 特殊流程（age < 60）

**流程图**:

```
identity-verification（身份验证）
↓ [如果 age < 60]
special-review（特殊审核）
↓ [如果 AI判断通过]
file-upload（材料上传）
↓
submit-confirmation（提交审核）
↓
流程完成
```

**执行顺序**: 5个节点（新增 special-review）

**适用人群**: 年龄 < 60岁的申请人（需特殊审核）

**流程终止条件**: AI判断不通过时流程终止

---

## 身份验证节点路由

### 路由触发条件

**触发条件**: `identity-verification` 节点计算出的 `age` 值

### 路由分支逻辑

**标准流程分支**:

- **如果** `age >= 60`:
  - **路由到** `basic-info` 节点
  - **节点ID**: `basic-info`
  - **执行顺序**: 第2个节点
  - **说明**: 用户已达到法定退休年龄，进入标准流程

**特殊审核分支**:

- **如果** `age < 60`:
  - **路由到** `special-review` 节点
  - **节点ID**: `special-review`
  - **执行顺序**: 第2个节点（替代 basic-info）
  - **说明**: 用户未达到法定退休年龄，需提供特殊情况证明

### 边界值处理

**边界值**: age = 60（正好60岁）

**判断规则**:
- **如果** 当前日期 >= 出生日期（已过生日）: age = 60，**路由到** `basic-info`
- **否则**（未过生日）: age = 59，**路由到** `special-review`

**示例**:
- 出生日期: 1966年4月22日
- 当前日期: 2026年4月22日
- 已过生日: age = 60，**路由到** `basic-info`

- 出生日期: 1966年5月1日
- 当前日期: 2026年4月22日
- 未过生日: age = 59，**路由到** `special-review`

### 路由实现算法

```javascript
function routeFromIdentityVerification(age) {
  if (age >= 60) {
    return {
      nextNode: 'basic-info',
      flowType: 'standard',
      reason: '用户年龄达到法定退休年龄'
    };
  } else {
    return {
      nextNode: 'special-review',
      flowType: 'special',
      reason: '用户年龄未达到法定退休年龄，需特殊审核'
    };
  }
}
```

---

## 特殊审核节点路由

### 路由触发条件

**触发条件**: AI判断申请理由和证明材料是否符合特殊条件

### AI判断逻辑

**判断内容**:
- 分析申请理由文本内容
- 分析证明文件内容
- 判断是否符合特殊条件

**判断依据**:
- 申请理由是否合理（提及具体政策）
- 证明材料是否充分（包含必需证明）
- 证明材料是否有效（如医疗证明有效期）

### 路由分支逻辑

**AI判断通过分支**:

- **如果** AI判断通过:
  - **路由到** `file-upload` 节点
  - **节点ID**: `file-upload`
  - **执行顺序**: 第3个节点（特殊流程）
  - **说明**: 符合特殊条件，继续材料上传流程

**流程终止分支**:

- **否则**:
  - **路由到** 流程终止
  - **节点ID**: `flow-end`
  - **执行顺序**: 无后续节点
  - **提示信息**: "不符合申请条件"
  - **说明**: 流程结束，不生成申请编号

### 流程终止处理

**终止条件**:
- AI判断不通过
- 申请理由不合理
- 证明材料不充分或无效

**终止流程规则**:
1. 不保存最终申请记录
2. Session标记为"审核未通过"
3. 用户可重新开始流程
4. 不生成申请编号

**终止提示**:
- "不符合申请条件"
- AI判断理由（如"申请理由未提及具体政策依据"）
- 缺失材料列表（如"缺少：特殊工种证明、单位证明函"）

### 路由实现算法

```javascript
function routeFromSpecialReview(aiResult) {
  if (aiResult.approved) {
    return {
      nextNode: 'file-upload',
      flowType: 'special',
      reason: 'AI审核通过，符合特殊条件',
      aiJudgment: aiResult
    };
  } else {
    return {
      nextNode: 'flow-end',
      flowType: 'terminated',
      reason: 'AI审核未通过',
      aiJudgment: aiResult,
      message: '不符合申请条件',
      missingMaterials: aiResult.missing
    };
  }
}
```

---

## 基本信息节点路由

### 路由触发条件

**触发条件**: 无条件分支，固定路由

### 路由分支逻辑

**固定路由**:

- **路由到** `file-upload` 节点
- **节点ID**: `file-upload`
- **执行顺序**: 第3个节点（标准流程）
- **说明**: 地址信息收集完成，进入材料上传阶段

### 路由实现算法

```javascript
function routeFromBasicInfo() {
  return {
    nextNode: 'file-upload',
    flowType: 'standard',
    reason: '基本信息收集完成'
  };
}
```

---

## 材料上传节点路由

### 路由触发条件

**触发条件**: 无条件分支，固定路由

### 路由分支逻辑

**固定路由**:

- **路由到** `submit-confirmation` 节点
- **节点ID**: `submit-confirmation`
- **执行顺序**: 第4个节点（标准流程）或第5个节点（特殊流程）
- **说明**: 材料上传完成，进入提交确认阶段

### 路由实现算法

```javascript
function routeFromFileUpload() {
  return {
    nextNode: 'submit-confirmation',
    reason: '材料上传完成'
  };
}
```

---

## 提交审核节点路由

### 路由触发条件

**触发条件**: 流程完成，无后续节点

### 路由分支逻辑

**流程完成**:

- **路由到** 流程完成
- **节点ID**: `flow-complete`
- **执行顺序**: 无后续节点
- **说明**: 申请提交成功，流程结束

### 流程完成处理

**完成条件**:
- 用户确认提交
- 数据成功提交到审核系统
- 申请编号成功生成

**完成流程规则**:
1. Session标记为"已完成"
2. 生成申请编号
3. 保存完整申请记录
4. 用户可查询申请状态

**完成提示**:
- "申请提交成功"
- 申请编号（如"PA-20260422-12345"）
- "请保存申请编号，用于查询申请状态"

### 路由实现算法

```javascript
function routeFromSubmitConfirmation() {
  return {
    nextNode: 'flow-complete',
    reason: '申请提交成功',
    applicationNumber: generateApplicationNumber()
  };
}
```

---

## 流程终止规则

### 流程终止条件

**触发条件**: 特殊审核节点AI判断不通过

### 流程终止逻辑

**终止判断**:
- AI判断结果：`approved = false`
- 判断理由：申请理由不合理或证明材料不充分

### 流程终止处理规则

**Session处理**:
- Session状态标记为"审核未通过"
- Session不删除（保留审核记录）
- Session过期时间保持24小时

**数据保存**:
- 保存特殊审核节点的数据（申请理由、证明文件）
- 保存AI判断结果（approved、reason、missing）
- 不保存最终申请记录

**用户提示**:
- "不符合申请条件"
- AI判断理由
- 缺失材料列表
- "您可以重新开始流程"

### 流程终止实现算法

```javascript
function terminateFlow(sessionId, aiResult) {
  // 更新Session状态
  updateSessionStatus(sessionId, 'rejected', {
    aiJudgment: aiResult,
    terminatedAt: new Date()
  });

  // 返回终止信息
  return {
    terminated: true,
    reason: 'AI审核未通过',
    message: '不符合申请条件',
    aiJudgment: aiResult,
    allowRestart: true
  };
}
```

---

## 流程完成规则

### 流程完成条件

**触发条件**: 提交审核节点用户确认提交

### 流程完成处理规则

**申请编号生成**:

**生成规则**:
- 格式：`PA-YYYYMMDD-XXXXX`
  - PA: Pension Application（养老金申请）
  - YYYYMMDD: 申请日期
  - XXXXX: 随机序号（5位数字）

**生成算法**:

```javascript
function generateApplicationNumber() {
  const date = new Date();
  const dateStr = date.getFullYear().toString() +
                  (date.getMonth() + 1).toString().padStart(2, '0') +
                  date.getDate().toString().padStart(2, '0');

  const sequence = Math.floor(Math.random() * 90000) + 10000; // 5位随机数

  return `PA-${dateStr}-${sequence}`;
}
```

**唯一性验证**:
- 检查数据库是否已存在该编号
- 如果存在，重新生成

```javascript
async function generateUniqueApplicationNumber() {
  let applicationNumber;
  let exists;

  do {
    applicationNumber = generateApplicationNumber();
    exists = await checkApplicationNumberExists(applicationNumber);
  } while (exists);

  return applicationNumber;
}
```

**Session处理**:
- Session状态标记为"已完成"
- Session不删除（保留申请记录）
- Session过期时间延长（用于审核查询）

**数据保存**:
- 保存所有节点数据到申请记录表
- 保存申请编号
- 保存提交时间

**用户提示**:
- "申请提交成功"
- 申请编号
- "请保存申请编号"

### 流程完成实现算法

```javascript
async function completeFlow(sessionId) {
  // 生成唯一申请编号
  const applicationNumber = await generateUniqueApplicationNumber();

  // 获取Session所有数据
  const sessionData = await getSessionData(sessionId);

  // 保存申请记录
  await saveApplicationRecord({
    applicationNumber,
    sessionId,
    data: sessionData,
    submittedAt: new Date()
  });

  // 更新Session状态
  await updateSessionStatus(sessionId, 'completed', {
    applicationNumber,
    completedAt: new Date()
  });

  return {
    completed: true,
    applicationNumber,
    message: '申请提交成功'
  };
}
```

---

## 路由状态管理

### Session路由状态

**Session需要记录的路由信息**:
- `currentNode`: 当前节点ID
- `flowType`: 流程类型（standard或special）
- `nodeHistory`: 已完成节点列表
- `routingHistory`: 路由决策历史

**路由状态示例**:

```json
{
  "sessionId": "session-123",
  "currentNode": "basic-info",
  "flowType": "standard",
  "nodeHistory": [
    {
      "nodeId": "identity-verification",
      "completedAt": "2026-04-22T10:00:00Z",
      "data": { "name": "张三", "age": 66 }
    }
  ],
  "routingHistory": [
    {
      "fromNode": "identity-verification",
      "toNode": "basic-info",
      "reason": "age >= 60",
      "timestamp": "2026-04-22T10:00:00Z"
    }
  ]
}
```

### 路由决策记录

**每次路由决策需要记录**:
- `fromNode`: 从哪个节点路由
- `toNode`: 路由到哪个节点
- `reason`: 路由原因（如"age >= 60"）
- `timestamp`: 路由时间
- `aiJudgment`: AI判断结果（如果有）

---

## 路由错误处理

### 路由错误场景

**场景1**: 无效节点ID

**错误**: 路由到不存在的节点

**处理**:
- 返回错误提示："路由目标节点不存在"
- 不执行路由
- 保持当前节点状态

**场景2**: 路由循环

**错误**: 节点间形成循环路由

**处理**:
- 检查节点历史，避免重复路由
- 返回错误提示："流程路由异常，出现循环"
- 终止流程

**场景3**: 路由决策失败

**错误**: 路由条件判断失败（如age字段缺失）

**处理**:
- 返回错误提示："路由决策失败，缺少必要字段"
- 不执行路由
- 保持当前节点状态

### 路由错误恢复

**错误恢复策略**:
1. 记录路由错误到Session
2. 提供错误提示给用户
3. 允许用户返回前序节点修改
4. 或允许用户重新开始流程

---

## 总结

本文件包含完整的路由规则：
- 标准流程路由（age >= 60）
- 特殊流程路由（age < 60）
- 各节点的具体路由逻辑
- AI判断路由规则
- 流程终止和完成规则
- 路由状态管理
- 路由错误处理

所有路由规则使用中文关键字（**如果**、**否则**、**路由到**），便于理解。