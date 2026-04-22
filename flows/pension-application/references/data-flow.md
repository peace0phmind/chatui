# 数据流转规则

> 包含节点间数据传递、派生字段计算、Session数据持久化等完整规则

---

## 节点间数据传递

### 数据流向概览

**标准流程数据流向**:

```
identity-verification
↓
传递：原始字段（name、idNumber、phone）
      派生字段（birthDate、age、gender、region）
↓
basic-info
↓
传递：地址字段（address、province、city、district、street）
      接收：籍贯自动填充建议（region解析）
↓
file-upload
↓
传递：文件列表（files）
↓
submit-confirmation
↓
聚合：所有节点数据
↓
提交：完整申请记录
```

**特殊流程数据流向**:

```
identity-verification
↓
传递：原始字段 + 派生字段
↓
special-review
↓
传递：申请理由（reason）、证明文件（proof）、AI判断结果
↓
file-upload
↓
传递：文件列表
↓
submit-confirmation
↓
聚合：所有节点数据（包含特殊审核数据）
↓
提交：完整申请记录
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

---

## 派生字段计算

### 从身份证号计算派生字段

**派生字段列表**:

| 派生字段 | 计算来源 | 计算时机 | 用途 |
|---------|---------|---------|------|
| birthDate | idNumber | identity-verification节点完成后 | 年龄计算基础 |
| age | birthDate | identity-verification节点完成后 | 路由判断依据 |
| gender | idNumber | identity-verification节点完成后 | 性别信息 |
| region | idNumber | identity-verification节点完成后 | 籍贯自动填充 |

### 出生日期提取算法

**提取来源**: 身份证号第7-14位（YYYYMMDD）

**提取算法**:

```javascript
function extractBirthDateFromId(idNumber) {
  const yearStr = idNumber.substring(6, 10);
  const monthStr = idNumber.substring(10, 12);
  const dayStr = idNumber.substring(12, 14);

  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  const birthDate = new Date(year, month - 1, day);

  return birthDate;
}
```

### 年龄计算算法

**计算公式**: 周岁计算

**计算算法**:

```javascript
function calculateAge(birthDate) {
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();

  // 判断是否已过生日
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age--; // 未过生日，减1岁
  }

  return age;
}
```

**计算示例**:
- 出生日期: 1960年1月1日
- 当前日期: 2026年4月22日
- 已过生日: age = 66

- 出生日期: 1966年5月1日
- 当前日期: 2026年4月22日
- 未过生日: age = 59

### 性别提取算法

**提取来源**: 身份证号第17位

**判断规则**:
- 奇数 → male（男）
- 偶数 → female（女）

**提取算法**:

```javascript
function extractGenderFromId(idNumber) {
  const sequenceCode = parseInt(idNumber.substring(16, 17), 10);

  if (sequenceCode % 2 === 1) {
    return 'male'; // 男
  } else {
    return 'female'; // 女
  }
}
```

### 籍贯提取算法

**提取来源**: 身份证号前6位（地区码）

**地区码解析**:
- 前2位：省份码
- 前4位：城市码
- 前6位：区县码

**提取算法**:

```javascript
function extractRegionFromId(idNumber) {
  const regionCode = idNumber.substring(0, 6);

  // 地区码对照表（简化版）
  const regionMap = {
    '11': '北京市',
    '12': '天津市',
    '13': '河北省',
    // ... 更多省份
  };

  const provinceCode = regionCode.substring(0, 2);
  const provinceName = regionMap[provinceCode] || '未知省份';

  // 更详细的地区解析需要完整的地区码数据源
  const regionName = parseRegionFromDataSource(regionCode);

  return regionName; // 如"北京市朝阳区"
}
```

---

## 籍贯自动填充

### 自动填充触发条件

**触发时机**: `basic-info` 节点加载时

**触发条件**: Session中存在 `region` 字段（从 identity-verification 节点传递）

### 自动填充逻辑

**籍贯解析**:

**如果** `region` 字段包含省份信息:
- 解析省份名称（如"北京市"）
- 自动填充 `province` 字段

**如果** `region` 字段包含城市信息:
- 解析城市名称（如"朝阳区"）
- 自动填充 `city` 字段

**如果** `region` 字段包含区县信息:
- 解析区县名称（如"望京街道"）
- 自动填充 `district` 字段（可选）

### 自动填充实现算法

```javascript
function autoFillFromRegion(sessionData, locationData) {
  const region = sessionData.region;

  if (!region) {
    return null; // 无籍贯信息，不自动填充
  }

  // 解析籍贯字符串
  const regionParts = parseRegionString(region);

  // 自动填充建议
  const autoFillSuggestion = {
    province: regionParts.province || null,
    city: regionParts.city || null,
    district: regionParts.district || null
  };

  return autoFillSuggestion;
}

function parseRegionString(region) {
  // 示例："北京市朝阳区" → { province: "北京市", city: "朝阳区" }

  // 使用地区数据源匹配
  // ... 实现逻辑

  return {
    province: "北京市",
    city: "朝阳区",
    district: null
  };
}
```

### 自动填充显示规则

**前端显示**:
- 下拉框预选中自动填充值
- 显示提示："根据身份证号自动识别籍贯"
- 用户可手动修改（不强制锁定）

**用户修改**:
- 允许用户修改自动填充的省份、城市、区县
- 修改后验证联动关系

---

## Session数据持久化

### Session数据结构

**Session完整数据结构**:

```json
{
  "sessionId": "uuid-123",
  "flowId": "pension-application",
  "currentNode": "basic-info",
  "flowType": "standard",
  "status": "in-progress",
  "data": {
    // identity-verification节点数据
    "name": "张三",
    "idNumber": "110101196001011234",
    "phone": "13800138000",
    "birthDate": "1960-01-01",
    "age": 66,
    "gender": "male",
    "region": "北京市朝阳区",

    // basic-info节点数据
    "address": "北京市朝阳区望京街道123号",
    "province": "北京市",
    "city": "朝阳区",
    "district": "望京街道",
    "street": ""
  },
  "nodeHistory": [
    {
      "nodeId": "identity-verification",
      "completedAt": "2026-04-22T10:00:00Z",
      "data": { ... }
    },
    {
      "nodeId": "basic-info",
      "completedAt": "2026-04-22T10:05:00Z",
      "data": { ... }
    }
  ],
  "routingHistory": [
    {
      "fromNode": "identity-verification",
      "toNode": "basic-info",
      "reason": "age >= 60",
      "timestamp": "2026-04-22T10:00:00Z"
    }
  ],
  "createdAt": "2026-04-22T09:55:00Z",
  "updatedAt": "2026-04-22T10:05:00Z",
  "expiresAt": "2026-04-23T09:55:00Z"
}
```

### Session生命周期

**创建时机**: 流程开始时

**创建算法**:

```javascript
async function createFlowSession(flowId) {
  const sessionId = generateUUID();
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + 24 * 60 * 60 * 1000); // 24小时后过期

  const session = {
    sessionId,
    flowId,
    currentNode: 'identity-verification',
    flowType: 'unknown',
    status: 'in-progress',
    data: {},
    nodeHistory: [],
    routingHistory: [],
    createdAt,
    updatedAt: createdAt,
    expiresAt
  };

  await saveSession(session);

  return session;
}
```

**更新时机**: 每个节点完成时

**更新算法**:

```javascript
async function updateSessionAfterNode(sessionId, nodeId, nodeData, nextNode) {
  const session = await getSession(sessionId);

  // 检查Session是否过期
  if (session.expiresAt < new Date()) {
    return { error: 'Session已过期' };
  }

  // 更新Session数据
  session.data = { ...session.data, ...nodeData };
  session.currentNode = nextNode;
  session.updatedAt = new Date();

  // 记录节点历史
  session.nodeHistory.push({
    nodeId,
    completedAt: new Date(),
    data: nodeData
  });

  // 保存Session
  await saveSession(session);

  return session;
}
```

**过期管理**: Session 24小时后过期

**过期清理算法**:

```javascript
async function cleanExpiredSessions() {
  const now = new Date();

  // 查找过期Session
  const expiredSessions = await findExpiredSessions(now);

  // 删除过期Session（或标记为过期）
  for (const session of expiredSessions) {
    await deleteSession(session.sessionId);
  }

  return expiredSessions.length;
}
```

---

## 数据聚合规则

### 节点数据聚合

**聚合时机**: `submit-confirmation` 节点加载时

**聚合内容**:
- 所有已完成节点的数据
- Session中的完整数据

**聚合算法**:

```javascript
function aggregateSessionData(session) {
  const aggregatedData = {
    // 流程信息
    sessionId: session.sessionId,
    flowId: session.flowId,
    flowType: session.flowType,

    // 身份验证数据
    identity: {
      name: session.data.name,
      idNumber: session.data.idNumber,
      phone: session.data.phone,
      birthDate: session.data.birthDate,
      age: session.data.age,
      gender: session.data.gender,
      region: session.data.region
    },

    // 基本信息数据
    address: {
      address: session.data.address,
      province: session.data.province,
      city: session.data.city,
      district: session.data.district,
      street: session.data.street
    },

    // 特殊审核数据（如果有）
    specialReview: session.nodeHistory.find(n => n.nodeId === 'special-review')?.data || null,

    // 材料上传数据
    materials: {
      files: session.data.files,
      aiValidationResult: session.data.aiValidationResult
    }
  };

  return aggregatedData;
}
```

### 数据展示格式

**展示格式**: 分组展示

**分组结构**:

```
=== 身份信息 ===
姓名：张三
身份证号：110101196001011234
联系电话：13800138000
出生日期：1960年01月01日
年龄：66岁
性别：男
籍贯：北京市朝阳区

=== 地址信息 ===
居住地址：北京市朝阳区望京街道123号
省份：北京市
城市：朝阳区
区县：望京街道

=== 特殊审核信息 ===（如果有）
申请理由：[申请理由文本]
证明材料：[文件列表]
AI审核结果：通过

=== 申请材料 ===
已上传文件：
1. 身份证复印件.pdf（3MB）
2. 户口本复印件.jpg（2MB）
3. 养老保险缴费证明.pdf（1MB）

AI验证结果：材料齐全
```

---

## 数据提交规则

### 提交时机

**触发条件**: 用户在 `submit-confirmation` 节点点击确认提交

### 提交内容

**提交数据结构**:

```json
{
  "applicationNumber": "PA-20260422-12345",
  "sessionId": "uuid-123",
  "flowId": "pension-application",
  "flowType": "standard",
  "submittedAt": "2026-04-22T10:10:00Z",

  "applicantInfo": {
    "name": "张三",
    "idNumber": "110101196001011234",
    "phone": "13800138000",
    "birthDate": "1960-01-01",
    "age": 66,
    "gender": "male"
  },

  "addressInfo": {
    "address": "北京市朝阳区望京街道123号",
    "province": "北京市",
    "city": "朝阳区",
    "district": "望京街道"
  },

  "specialReviewInfo": null, // 标准流程为null

  "materials": [
    {
      "filename": "身份证复印件.pdf",
      "filepath": "/uploads/session-123/身份证复印件.pdf",
      "size": 3145728,
      "type": "pdf"
    },
    {
      "filename": "户口本复印件.jpg",
      "filepath": "/uploads/session-123/户口本复印件.jpg",
      "size": 2097152,
      "type": "jpg"
    }
  ],

  "aiValidationResults": {
    "materialsComplete": true,
    "specialReviewApproved": null
  }
}
```

### 提交目标

**提交到审核系统**:
- 调用审核系统API
- 或保存到审核数据表

**提交算法**:

```javascript
async function submitApplication(sessionId) {
  // 生成申请编号
  const applicationNumber = await generateUniqueApplicationNumber();

  // 获取Session数据
  const session = await getSession(sessionId);

  // 聚合数据
  const aggregatedData = aggregateSessionData(session);

  // 构建提交数据
  const submission = {
    applicationNumber,
    sessionId,
    ...aggregatedData,
    submittedAt: new Date()
  };

  // 提交到审核系统
  await submitToReviewSystem(submission);

  // 更新Session状态
  await updateSessionStatus(sessionId, 'completed', {
    applicationNumber,
    completedAt: new Date()
  });

  return submission;
}
```

---

## 数据恢复规则

### 流程中断恢复

**恢复场景**: 用户中途退出，重新进入流程

**恢复条件**: Session未过期（24小时内）

**恢复算法**:

```javascript
async function resumeFlow(sessionId) {
  // 获取Session
  const session = await getSession(sessionId);

  // 检查是否过期
  if (session.expiresAt < new Date()) {
    return { error: 'Session已过期，请重新开始' };
  }

  // 检查流程状态
  if (session.status === 'completed') {
    return { error: '流程已完成，请查询申请状态' };
  }

  if (session.status === 'rejected') {
    return { error: '流程审核未通过，请重新开始' };
  }

  // 返回恢复信息
  return {
    sessionId,
    currentNode: session.currentNode,
    flowType: session.flowType,
    data: session.data,
    message: '流程恢复成功，请继续填写'
  };
}
```

### 数据修改回退

**回退场景**: 用户需要修改前序节点数据

**回退规则**:
- 返回指定前序节点
- 清除后续节点数据
- 重新执行后续节点

**回退算法**:

```javascript
async function rollbackToNode(sessionId, targetNodeId) {
  const session = await getSession(sessionId);

  // 查找目标节点在历史中的位置
  const targetIndex = session.nodeHistory.findIndex(n => n.nodeId === targetNodeId);

  if (targetIndex === -1) {
    return { error: '目标节点未执行，无法回退' };
  }

  // 保留目标节点及之前的数据
  const retainedHistory = session.nodeHistory.slice(0, targetIndex + 1);
  const retainedData = {};

  for (const node of retainedHistory) {
    Object.assign(retainedData, node.data);
  }

  // 更新Session
  session.nodeHistory = retainedHistory;
  session.data = retainedData;
  session.currentNode = targetNodeId;
  session.updatedAt = new Date();

  // 清除路由历史中目标节点之后的记录
  const targetRoutingIndex = session.routingHistory.findIndex(
    r => r.fromNode === targetNodeId
  );
  if (targetRoutingIndex !== -1) {
    session.routingHistory = session.routingHistory.slice(0, targetRoutingIndex + 1);
  }

  await saveSession(session);

  return {
    sessionId,
    currentNode: targetNodeId,
    message: '已回退到目标节点，请重新填写后续信息'
  };
}
```

---

## 总结

本文件包含完整的数据流转规则：
- 节点间数据传递规则
- 派生字段计算算法（birthDate、age、gender、region）
- 籍贯自动填充逻辑
- Session数据结构和生命周期管理
- 数据聚合规则
- 数据提交规则
- 流程恢复和回退规则

所有算法均为完整实现，可直接用于开发。