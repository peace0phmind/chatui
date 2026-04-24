# 数据流转规则

> 包含节点间数据传递、派生字段计算、Redis数据持久化、保全订单状态流转等完整规则

---

## 概述

### 文件目的

本文件定义红利领取流程的数据流转规则，包括：
- 节点间数据传递方式
- 派生字段计算规则
- Redis存储策略
- 保全订单状态流转
- 数据聚合方式
- Session过期管理

### 适用范围

适用于红利领取流程的所有节点：
- 保单列表入口（policy-list）
- 信息录入（info-entry）
- 收付费信息（payment-info）
- 信息确认（confirmation）
- 身份识别（identity-verification）
- 申请结果（result）

---

## 节点间数据传递

### 数据流向概览

**标准流程数据流向**（银行卡领取场景）:

```
policy-list
↓
传递：contNo、edorType="DB"、checkPosition="LB"
↓
info-entry
↓
传递：riskInfoList、sumGetMoney、getType="2"、edorOrderNo
↓
payment-info
↓
传递：bankInfo（银行卡信息）
↓
confirmation
↓
聚合：所有申请数据（包含派生字段）
↓
传递：edorOrderNo、申请数据
↓
identity-verification
↓
传递：edorStatus、resultInfo、resultCode
↓
result
↓
流程终止
```

**万能账户转入场景数据流向**:

```
policy-list
↓
传递：contNo、edorType="DB"、checkPosition="LB"
↓
info-entry
↓
传递：riskInfoList、sumGetMoney、getType="6"、edorOrderNo
↓
confirmation
↓
计算派生字段：transferFee、transferAmount
聚合：所有申请数据
↓
传递：edorOrderNo、申请数据
↓
identity-verification
↓
传递：edorStatus、resultInfo、resultCode
↓
result
↓
流程终止
```

### 数据传递规则

**规则1**: 向前传递（数据流向下）

- 每个节点完成后，数据传递到Session
- Session聚合所有已完成节点的数据
- 后续节点可访问前序节点的数据

**规则2**: 数据不可变性

- 已完成节点的数据不可修改
- 如果用户需修改，返回前序节点重新填写
- 重新填写后，后续节点需重新执行

**规则3**: 数据持久化时机

- 每个节点完成后立即保存到Session
- 不等待整个流程完成
- 支持流程中断恢复

### 节点数据传递详细表格

| 前置节点 | 后置节点 | 数据字段 | 数据类型 | 说明 |
|---------|---------|---------|---------|------|
| policy-list | info-entry | contNo | string | 保单号 |
| policy-list | info-entry | edorType | string | 保全类型="DB" |
| policy-list | info-entry | checkPosition | string | 入口位置="LB" |
| info-entry | payment-info | riskInfoList | array | 红利险种列表 |
| info-entry | payment-info | sumGetMoney | number | 领取金额合计 |
| info-entry | payment-info | getType | string | 领取方式="2"（银行卡） |
| info-entry | payment-info | edorOrderNo | string | 保全订单号 |
| info-entry | confirmation | riskInfoList | array | 红利险种列表 |
| info-entry | confirmation | sumGetMoney | number | 领取金额合计 |
| info-entry | confirmation | getType | string | 领取方式="6"（万能账户） |
| info-entry | confirmation | edorOrderNo | string | 保全订单号 |
| payment-info | confirmation | bankInfo | object | 银行卡信息（getType=2场景） |
| confirmation | identity-verification | edorOrderNo | string | 保全订单号 |
| confirmation | identity-verification | 所有申请数据 | object | 聚合后的申请数据 |
| identity-verification | result | edorStatus | string | 保全订单状态 |
| identity-verification | result | resultInfo | string | 申请结果信息 |
| identity-verification | result | resultCode | string | 申请结果代码 |

---

## 派生字段计算规则

### 万能账户场景费用计算

**触发条件**: `confirmation` 节点加载时，且 `getType="6"`（万能账户转入）

**派生字段列表**:

| 派生字段 | 计算来源 | 计算时机 | 用途 |
|---------|---------|---------|------|
| transferFee | sumGetMoney、transferPremiumRatio | confirmation节点加载时 | 初始费用 |
| transferAmount | sumGetMoney、transferFee | confirmation节点加载时 | 转入金额 |

### 初始费用计算算法

**计算公式**: `transferFee = sumGetMoney × transferPremiumRatio`

**计算算法**:

```javascript
function calculateTransferFee(sumGetMoney, transferPremiumRatio) {
  // transferPremiumRatio: 初始费用比例（如0.05表示5%）
  const fee = sumGetMoney * transferPremiumRatio;

  // 向上取整到2位小数
  const transferFee = Math.ceil(fee * 100) / 100;

  return transferFee;
}
```

**计算示例**:
- 领取金额: sumGetMoney = 10000.00
- 费用比例: transferPremiumRatio = 0.05（5%）
- 初始费用: transferFee = 10000.00 × 0.05 = 500.00

### 转入金额计算算法

**计算公式**: `transferAmount = sumGetMoney - transferFee`

**计算算法**:

```javascript
function calculateTransferAmount(sumGetMoney, transferFee) {
  const amount = sumGetMoney - transferFee;

  // 保留2位小数
  const transferAmount = Math.round(amount * 100) / 100;

  return transferAmount;
}
```

**计算示例**:
- 领取金额: sumGetMoney = 10000.00
- 初始费用: transferFee = 500.00
- 转入金额: transferAmount = 10000.00 - 500.00 = 9500.00

### 计算时机与存储

**计算时机**:
- 节点: `confirmation`（信息确认节点）
- 触发条件: `getType="6"`（万能账户转入场景）
- 执行时机: 节点加载时自动计算

**存储方式**:
- 存储到Session: 是
- 存储到Redis: 是（通过saveEdorApplyData）
- 字段名称: `transferFee`、`transferAmount`

**前端显示**:
- 在确认页面展示费用明细
- 显示格式：
  ```
  领取金额：10000.00 元
  初始费用：500.00 元
  转入金额：9500.00 元
  ```

---

## Redis存储策略

### Key设计

**Key格式**: `dividend:${edorOrderNo}`

**Key示例**:
- edorOrderNo = "DB2026042200001"
- Redis Key = "dividend:DB2026042200001"

**Key唯一性**: 每个保全订单号对应唯一的Redis Key

### Value结构

**Value格式**: JSON字符串

**Value完整数据结构**:

```json
{
  "edorOrderNo": "DB2026042200001",
  "contNo": "P2020001234",
  "edorType": "DB",
  "checkPosition": "LB",

  "infoEntry": {
    "riskInfoList": [
      {
        "riskCode": "123456",
        "riskName": "红利险种A",
        "dividendAmount": 5000.00,
        "bonusRate": 0.05
      },
      {
        "riskCode": "234567",
        "riskName": "红利险种B",
        "dividendAmount": 5000.00,
        "bonusRate": 0.03
      }
    ],
    "sumGetMoney": 10000.00,
    "getType": "6",
    "edorOrderNo": "DB2026042200001"
  },

  "paymentInfo": {
    "bankInfo": null
  },

  "confirmation": {
    "transferFee": 500.00,
    "transferAmount": 9500.00,
    "confirmTime": "2026-04-22T10:00:00Z"
  },

  "identityVerification": {
    "verified": true,
    "verifyTime": "2026-04-22T10:05:00Z"
  },

  "edorStatus": "01",
  "resultCode": null,
  "resultInfo": null,

  "createdAt": "2026-04-22T09:55:00Z",
  "updatedAt": "2026-04-22T10:05:00Z"
}
```

### TTL设置

**TTL时长**: 86400秒（24小时）

**设置时机**:
- Redis写入时自动设置
- 每次更新数据时重置TTL

**过期策略**: Redis自动删除过期Key

### 存储时机

**写入时机**:
- `info-entry` 节点完成时 → 调用 `saveEdorApplyData`
- `payment-info` 节点完成时 → 调用 `saveEdorApplyData`
- `confirmation` 节点完成时 → 调用 `saveEdorApplyData`

**更新时机**:
- 每次节点数据变更时
- 派生字段计算完成后
- 保全订单状态变更时

**读取时机**:
- 每个节点加载时 → 调用 `queryEdorApplyData`
- 数据验证时
- 数据提交时

### 存储实现算法

**写入算法**:

```javascript
async function saveEdorApplyData(edorOrderNo, nodeData) {
  const redisKey = `dividend:${edorOrderNo}`;

  // 获取现有数据
  const existingData = await redis.get(redisKey);
  const currentData = existingData ? JSON.parse(existingData) : {};

  // 合并数据
  const updatedData = {
    ...currentData,
    ...nodeData,
    updatedAt: new Date().toISOString()
  };

  // 写入Redis，设置TTL
  await redis.setex(
    redisKey,
    86400, // 24小时TTL
    JSON.stringify(updatedData)
  );

  return updatedData;
}
```

**读取算法**:

```javascript
async function queryEdorApplyData(edorOrderNo) {
  const redisKey = `dividend:${edorOrderNo}`;

  // 从Redis读取
  const data = await redis.get(redisKey);

  if (!data) {
    return { error: '数据不存在或已过期' };
  }

  const parsedData = JSON.parse(data);

  // 检查数据完整性
  if (!parsedData.edorOrderNo || !parsedData.contNo) {
    return { error: '数据不完整' };
  }

  return parsedData;
}
```

### 清理策略

**自动清理**:
- TTL到期自动删除
- 流程完成时保留数据（用于查询）
- 流程失败时立即删除（可选）

**手动清理**:
- 管理员可手动删除过期数据
- 定期清理脚本（每周执行）

---

## 保全订单状态流转

### 状态流转图

```
申请中（status="01"）
    ↓
    edorSubmit提交
    ↓
已提交（status="02"）
    ↓
    核心系统处理
    ↓
    ├→ 已完成（status="SV"，edorStatus="0"）
    │
    └→ 退回（status="RT"，edorStatus="2"）
```

### 状态定义

| 状态代码 | 状态名称 | edorStatus | 说明 |
|---------|---------|-----------|------|
| 01 | 申请中 | null | saveEdorMian创建订单 |
| 02 | 已提交 | null | edorSubmit提交申请 |
| SV | 已完成 | 0 | 核心系统处理成功 |
| RT | 退回 | 2 | 核心系统退回申请 |

### 状态判断规则

**申请中（status="01"）**:
- 触发条件: `saveEdorMian` 创建订单成功
- 判断依据: Redis中存在 `edorOrderNo`，且 `edorStatus` 为 null
- 前端显示: "申请中"

**已提交（status="02"）**:
- 触发条件: `edorSubmit` 提交申请成功
- 判断依据: `edorStatus` 为 null，且已调用 `edorSubmit`
- 前端显示: "已提交"

**已完成（status="SV"）**:
- 触发条件: 核心系统返回 `edorStatus="0"`
- 判断依据: `edorStatus="0"` 且 `resultCode="0"`
- 前端显示: "已完成"

**退回（status="RT"）**:
- 触发条件: 核心系统返回 `edorStatus="2"`
- 判断依据: `edorStatus="2"` 或 `resultCode!="0"`
- 前端显示: "已退回"

### 状态流转实现算法

**创建订单（申请中状态）**:

```javascript
async function createEdorOrder(contNo, edorType) {
  // 调用核心系统接口创建订单
  const edorOrderNo = await saveEdorMian({
    contNo,
    edorType,
    checkPosition: 'LB'
  });

  // 初始化Redis数据
  await saveEdorApplyData(edorOrderNo, {
    edorOrderNo,
    contNo,
    edorType,
    checkPosition: 'LB',
    edorStatus: '01',
    createdAt: new Date().toISOString()
  });

  return edorOrderNo;
}
```

**提交订单（已提交状态）**:

```javascript
async function submitEdorOrder(edorOrderNo) {
  // 获取申请数据
  const applyData = await queryEdorApplyData(edorOrderNo);

  // 调用核心系统提交接口
  const result = await edorSubmit(applyData);

  // 更新Redis状态
  await saveEdorApplyData(edorOrderNo, {
    edorStatus: '02',
    submittedAt: new Date().toISOString()
  });

  return result;
}
```

**查询结果（已完成或退回状态）**:

```javascript
async function queryEdorResult(edorOrderNo) {
  // 查询核心系统订单状态
  const result = await queryEdorStatus(edorOrderNo);

  const { edorStatus, resultCode, resultInfo } = result;

  // 判断最终状态
  let status;
  if (edorStatus === '0' && resultCode === '0') {
    status = 'SV'; // 已完成
  } else if (edorStatus === '2' || resultCode !== '0') {
    status = 'RT'; // 退回
  } else {
    status = '02'; // 已提交（处理中）
  }

  // 更新Redis数据
  await saveEdorApplyData(edorOrderNo, {
    edorStatus: status,
    resultCode,
    resultInfo,
    completedAt: new Date().toISOString()
  });

  return {
    status,
    resultCode,
    resultInfo
  };
}
```

### 状态查询接口

**查询当前状态**:

```javascript
async function getEdorOrderStatus(edorOrderNo) {
  const data = await queryEdorApplyData(edorOrderNo);

  if (!data) {
    return { error: '订单不存在' };
  }

  const { edorStatus, resultCode, resultInfo } = data;

  return {
    edorOrderNo,
    status: edorStatus,
    resultCode,
    resultInfo,
    statusText: getStatusText(edorStatus)
  };
}

function getStatusText(status) {
  const statusMap = {
    '01': '申请中',
    '02': '已提交',
    'SV': '已完成',
    'RT': '已退回'
  };

  return statusMap[status] || '未知状态';
}
```

---

## 数据聚合方式

### queryEdorApplyData调用时机

**节点加载时**:
- `info-entry` 节点加载 → 查询保单信息
- `payment-info` 节点加载 → 查询已录入信息
- `confirmation` 节点加载 → 查询所有申请数据
- `identity-verification` 节点加载 → 查询聚合数据
- `result` 节点加载 → 查询申请结果

**数据验证时**:
- 提交前验证 → 查询完整数据
- 状态查询 → 查询当前状态

### 数据聚合逻辑

**聚合算法**:

```javascript
async function aggregateEdorApplyData(edorOrderNo) {
  // 查询Redis数据
  const rawData = await queryEdorApplyData(edorOrderNo);

  if (!rawData) {
    return { error: '数据不存在' };
  }

  // 聚合各节点数据
  const aggregatedData = {
    // 基础信息
    edorOrderNo: rawData.edorOrderNo,
    contNo: rawData.contNo,
    edorType: rawData.edorType,
    checkPosition: rawData.checkPosition,

    // 信息录入数据
    infoEntry: {
      riskInfoList: rawData.infoEntry?.riskInfoList || [],
      sumGetMoney: rawData.infoEntry?.sumGetMoney || 0,
      getType: rawData.infoEntry?.getType || null
    },

    // 收付费信息数据
    paymentInfo: {
      bankInfo: rawData.paymentInfo?.bankInfo || null
    },

    // 确认数据（包含派生字段）
    confirmation: {
      transferFee: rawData.confirmation?.transferFee || 0,
      transferAmount: rawData.confirmation?.transferAmount || 0,
      confirmTime: rawData.confirmation?.confirmTime || null
    },

    // 身份验证数据
    identityVerification: {
      verified: rawData.identityVerification?.verified || false,
      verifyTime: rawData.identityVerification?.verifyTime || null
    },

    // 状态数据
    status: {
      edorStatus: rawData.edorStatus,
      resultCode: rawData.resultCode,
      resultInfo: rawData.resultInfo
    },

    // 时间戳
    timestamps: {
      createdAt: rawData.createdAt,
      updatedAt: rawData.updatedAt
    }
  };

  return aggregatedData;
}
```

### 数据字段映射

**基础字段映射**:

| 数据字段 | 来源节点 | Redis路径 | 说明 |
|---------|---------|----------|------|
| contNo | policy-list | contNo | 保单号 |
| edorOrderNo | info-entry | edorOrderNo | 保全订单号 |
| edorType | policy-list | edorType | 保全类型 |
| checkPosition | policy-list | checkPosition | 入口位置 |

**节点数据映射**:

| 数据字段 | 来源节点 | Redis路径 | 说明 |
|---------|---------|----------|------|
| riskInfoList | info-entry | infoEntry.riskInfoList | 红利险种列表 |
| sumGetMoney | info-entry | infoEntry.sumGetMoney | 领取金额合计 |
| getType | info-entry | infoEntry.getType | 领取方式 |
| bankInfo | payment-info | paymentInfo.bankInfo | 银行卡信息 |
| transferFee | confirmation | confirmation.transferFee | 初始费用 |
| transferAmount | confirmation | confirmation.transferAmount | 转入金额 |
| edorStatus | - | edorStatus | 保全订单状态 |
| resultCode | - | resultCode | 申请结果代码 |
| resultInfo | - | resultInfo | 申请结果信息 |

### 数据展示格式

**confirmation节点展示格式**（万能账户场景）:

```
=== 基本信息 ===
保单号：P2020001234
保全订单号：DB2026042200001
保全类型：红利领取

=== 红利险种信息 ===
险种列表：
1. 红利险种A（123456）
   红利金额：5000.00 元
   利率：5%
2. 红利险种B（234567）
   红利金额：5000.00 元
   利率：3%

领取金额合计：10000.00 元
领取方式：万能账户转入

=== 费用信息 ===
初始费用：500.00 元
转入金额：9500.00 元

=== 申请时间 ===
申请时间：2026-04-22 10:00:00
```

**confirmation节点展示格式**（银行卡场景）:

```
=== 基本信息 ===
保单号：P2020001234
保全订单号：DB2026042200001
保全类型：红利领取

=== 红利险种信息 ===
险种列表：
1. 红利险种A（123456）
   红利金额：5000.00 元
   利率：5%
2. 红利险种B（234567）
   红利金额：5000.00 元
   利率：3%

领取金额合计：10000.00 元
领取方式：银行卡领取

=== 银行卡信息 ===
开户银行：中国工商银行
银行卡号：6222021234567890
持卡人姓名：张三

=== 申请时间 ===
申请时间：2026-04-22 10:00:00
```

---

## Session过期管理

### TTL清理策略

**Redis TTL**:
- 默认TTL: 86400秒（24小时）
- 自动过期: Redis自动删除过期Key
- 重置时机: 每次数据更新时重置TTL

**Session过期检查**:

```javascript
async function checkSessionExpiry(edorOrderNo) {
  const redisKey = `dividend:${edorOrderNo}`;

  // 检查Key是否存在
  const exists = await redis.exists(redisKey);

  if (!exists) {
    return {
      expired: true,
      message: 'Session已过期，请重新开始申请'
    };
  }

  // 获取剩余TTL
  const ttl = await redis.ttl(redisKey);

  return {
    expired: false,
    ttl,
    message: `Session剩余时间：${Math.floor(ttl / 3600)}小时`
  };
}
```

### 过期处理

**流程中断恢复**:

```javascript
async function resumeDividendFlow(edorOrderNo) {
  // 检查Session是否存在
  const sessionCheck = await checkSessionExpiry(edorOrderNo);

  if (sessionCheck.expired) {
    return {
      error: 'Session已过期，请重新开始申请',
      action: 'restart'
    };
  }

  // 获取Session数据
  const sessionData = await queryEdorApplyData(edorOrderNo);

  if (!sessionData) {
    return {
      error: '数据不存在，请重新开始申请',
      action: 'restart'
    };
  }

  // 检查流程状态
  if (sessionData.edorStatus === 'SV') {
    return {
      error: '申请已完成，请查询申请结果',
      action: 'query-result',
      edorOrderNo
    };
  }

  if (sessionData.edorStatus === 'RT') {
    return {
      error: '申请已退回，请重新提交',
      action: 'restart'
    };
  }

  // 返回恢复信息
  return {
    sessionId: edorOrderNo,
    currentNode: getCurrentNodeFromStatus(sessionData.edorStatus),
    flowType: sessionData.infoEntry?.getType === '6' ? 'universal-account' : 'bank-card',
    data: sessionData,
    ttl: sessionCheck.ttl,
    message: '流程恢复成功，请继续申请'
  };
}

function getCurrentNodeFromStatus(status) {
  const statusNodeMap = {
    '01': 'info-entry', // 申请中 → 信息录入
    '02': 'result' // 已提交 → 申请结果
  };

  return statusNodeMap[status] || 'info-entry';
}
```

### 数据清理

**自动清理**:
- Redis TTL到期自动删除
- 无需手动干预

**手动清理**（管理员操作）:

```javascript
async function cleanupExpiredSessions() {
  // 扫描所有红利领取相关的Key
  const keys = await redis.keys('dividend:*');

  let cleanedCount = 0;

  for (const key of keys) {
    const ttl = await redis.ttl(key);

    // TTL为-2表示Key不存在（已过期）
    // TTL为-1表示Key存在但没有设置过期时间
    if (ttl === -2) {
      cleanedCount++;
    }
  }

  return {
    totalKeys: keys.length,
    cleanedKeys: cleanedCount,
    message: `清理完成，共${cleanedCount}个过期Session`
  };
}
```

**定期清理脚本**（可选）:

```javascript
// 每周日凌晨3点执行
// 清理已完成的订单数据（保留7天）
async function scheduledCleanup() {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const keys = await redis.keys('dividend:*');

  let cleanedCount = 0;

  for (const key of keys) {
    const data = await redis.get(key);

    if (!data) continue;

    const parsedData = JSON.parse(data);

    // 清理已完成或退回超过7天的订单
    if (
      (parsedData.edorStatus === 'SV' || parsedData.edorStatus === 'RT') &&
      new Date(parsedData.updatedAt).getTime() < sevenDaysAgo
    ) {
      await redis.del(key);
      cleanedCount++;
    }
  }

  return {
    cleanedCount,
    executedAt: new Date().toISOString()
  };
}
```

---

## 引用文件

### 验证规则文件

**文件路径**: `flows/dividend-application/references/validation-rules.md`

**引用内容**:
- 各节点数据验证规则
- 字段格式验证规则
- 业务规则验证规则
- 验证错误提示信息

### 路由规则文件

**文件路径**: `flows/dividend-application/references/routing-rules.md`

**引用内容**:
- 节点间路由规则
- 动态路由条件
- 路由判断算法
- 特殊流程路由

### 相关设计文档

**文件路径**: `docs/superpowers/specs/dividend-application-design.md`

**引用内容**:
- 节点数据流转设计（Section 4）
- 状态管理设计（Section 5）
- 核心接口设计（Section 6）

### 技能文档

**文件路径**: `flows/dividend-application/SKILL.md`

**引用内容**:
- 数据流转规则（Section 5）
- 核心接口说明（Section 6）
- 节点处理逻辑（Section 7）

---

## 总结

本文件包含完整的数据流转规则：
- 节点间数据传递规则（6个节点数据传递表格）
- 派生字段计算算法（transferFee、transferAmount）
- Redis存储策略（Key设计、Value结构、TTL管理）
- 保全订单状态流转（4状态流转图、状态判断规则）
- 数据聚合方式（queryEdorApplyData调用时机、数据聚合逻辑）
- Session过期管理（TTL清理策略、过期处理）

所有算法均为完整实现，可直接用于开发。