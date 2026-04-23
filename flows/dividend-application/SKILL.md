---
name: dividend-application
description: 处理红利领取流程的配置和实现。包含保单列表入口、信息录入、收付费信息、信息确认、身份识别、申请结果6个节点。当用户提到红利领取、红利申请、保单红利提取、领取红利金额、万能账户红利转入时使用此技能。
metadata:
  version: "1.0.0"
  flowId: "dividend-application"
  targetAudience: "持有红利保单的客户"
  nodeCount: 6
  created: "2026-04-23"
  updated: "2026-04-23"
---

# 红利领取流程 Skill

## 流程概述

**流程名称**: 红利领取流程

**流程用途**: 指导客户完成红利领取申请，包括保单列表入口校验、信息录入、收付费信息、信息确认、身份识别和申请结果。

**适用场景**:
- 用户申请红利领取或红利提取
- 用户选择银行卡领取或万能账户转入
- 用户持有有效红利保单（在保状态，红利余额>=0）
- 保单不在红利领取黑名单（DBfilter）

**流程节点总数**: 6个节点（包含入口节点）

**关键决策点**:
- LB节点规则校验：checkStatus（阻断或通过）
- XQ节点规则校验：checkStatus（5分支）
- 领取方式决策：getType（银行卡或万能账户）
- 身份认证决策：method（4种认证方式）
- 提交结果决策：edorStatus（无需审批或等待审批）

---

## 流程节点索引

| 节点序号 | 节点ID | 节点名称 | 配置文件路径 | 说明 |
|---------|--------|---------|------------|------|
| 1 | `policy-list-entry` | 保单列表入口 | [assets/ui/policy-list-entry.md](assets/ui/policy-list-entry.md) | LB节点规则校验，判断保单是否符合领取条件，checkStatus阻断或通过 |
| 2 | `info-input` | 信息录入 | [assets/ui/info-input.md](assets/ui/info-input.md) | 选择险种、输入领取金额、选择领取方式，XQ节点规则校验（5分支） |
| 3 | `payment-info` | 收付费信息 | [assets/ui/payment-info.md](assets/ui/payment-info.md) | 填写银行卡信息（仅银行卡领取场景），万能账户领取跳过此节点 |
| 4 | `confirmation` | 信息确认 | [assets/ui/confirmation.md](assets/ui/confirmation.md) | 显示领取详情、险种详情、银行卡信息、万能账户费用提示 |
| 5 | `verification` | 身份识别 | [assets/ui/verification.md](assets/ui/verification.md) | 获取认证方式，method决策（4种认证方式：短信、人脸、组合、无需） |
| 6 | `result` | 申请结果 | [assets/ui/result.md](assets/ui/result.md) | 显示申请成功/失败，edorStatus+getType组合提示，提供后续操作指引 |

---

## 流程执行规则

### 标准流程（银行卡领取）

**执行顺序**:
1. `policy-list-entry` → 保单列表入口（LB节点校验）
2. `info-input` → 信息录入（选择险种、金额、领取方式）
3. `payment-info` → 收付费信息（填写银行卡）
4. `confirmation` → 信息确认（确认领取详情）
5. `verification` → 身份识别（短信或人脸验证）
6. `result` → 申请结果（显示成功或失败）

**说明**: 用户选择银行卡领取（getType=2），按标准流程执行，包含银行卡填写节点。

---

### 万能账户流程（跳过payment-info）

**执行顺序**:
1. `policy-list-entry` → 保单列表入口（LB节点校验）
2. `info-input` → 信息录入（选择险种、金额、万能账户领取）
3. `confirmation` → 信息确认（显示万能账户费用提示）
4. `verification` → 身份识别（短信或人脸验证）
5. `result` → 申请结果（显示转入万能账户成功）

**说明**: 用户选择万能账户领取（getType=6），红利直接转入保单关联的万能账户，无需填写银行卡信息，跳过payment-info节点。

**关键差异**: 万能账户流程比标准流程少1个节点（跳过payment-info），流程更简洁。

---

详细路由规则见：[references/routing-rules.md](references/routing-rules.md)

---

## 条件分支规则概览

### 保单列表入口节点分支（LB节点）

**触发条件**: `policy-list-entry` 节点的LB节点规则校验结果 `checkStatus` 值

**分支逻辑**:
- **如果** `checkStatus = "0"`（阻断）: **流程终止**，弹窗提示"该保单暂不支持红利领取"
- **如果** `checkStatus = "1"`（通过）: **路由到** `info-input` 节点（信息录入页）

---

### 信息录入节点分支（XQ节点）

**触发条件**: `info-input` 节点的XQ节点规则校验结果 `checkStatus` 值

**分支逻辑**:
- **如果** `checkStatus = "0"`（阻断）: **流程终止**，弹窗提示规则校验未通过
- **如果** `checkStatus = "1"`（通过）:
  - getType = "2"（银行卡领取）: **路由到** `payment-info` 节点
  - getType = "6"（万能账户领取）: **路由到** `confirmation` 节点（跳过payment-info）
- **如果** `checkStatus = "2"`（非阻断提示）: 弹窗确认后，**路由到** payment-info或confirmation节点
- **如果** `checkStatus = "3"`（反洗钱）: **路由到** 外部bbedorUrl补充资料页面
- **如果** `checkStatus = "4"`（需影像件）: **路由到** 外部certFile影像件上传页面

---

### 身份识别节点分支（method决策）

**触发条件**: `verification` 节点的认证方式数组 `method` 值

**分支逻辑**:
- **如果** `method[0] = "1"`（短信验证）: 执行短信验证流程 → 判断method[1]是否为人脸识别
- **如果** `method[0] = "2"`（人脸识别）: 执行人脸识别流程 → 判断method[1]是否为短信验证
- **如果** `method[0] = "1_2"`（组合认证，先短信后人脸）: 执行双重验证流程
- **如果** `method[0] = "2_1"`（组合认证，先人脸后短信）: 执行双重验证流程
- **如果** `method[0] = "4"`（无需识别）: 直接提交申请，无需身份认证

---

### 申请结果节点分支（edorStatus决策）

**触发条件**: `result` 节点的提交结果 `edorStatus` 值

**分支逻辑**:
- **如果** `edorStatus = "0"`（无需审批）+ getType = "2"（银行卡）: 提示"领取金额预计在1-5个工作日内到账"
- **如果** `edorStatus = "0"`（无需审批）+ getType = "6"（万能账户）: 提示"转入万能账户成功"
- **如果** `edorStatus = "2"`（等待审批）+ getType = "2"（银行卡）: 提示"申请成功，请等待审批"
- **如果** `edorStatus = "2"`（等待审批）+ getType = "6"（万能账户）: 提示"申请成功，请等待审批"

详细条件分支规则见：[references/routing-rules.md](references/routing-rules.md)

---

## 数据流转规则概览

### 节点间数据传递

**数据流向**:
- `policy-list-entry` → 保单号、LB节点校验结果传递给 `info-input`
- `info-input` → 险种列表、领取金额、领取方式、保全订单号传递给后续节点
- `payment-info` → 银行卡信息传递给 `confirmation`（仅银行卡领取场景）
- `confirmation` → 确认信息传递给 `verification`
- `verification` → 身份认证结果、可回溯码传递给提交接口
- `result` → 提交结果展示给用户

---

### Redis存储策略

**存储时机**: 每个关键节点完成后保存数据到Redis

**Redis Key**: `edorOrderNo`（保全订单号，由saveEdorMian生成）

**存储内容**:
- **SaveEdorDTO**: 保全申请数据完整对象
  - edorOrderNo: 保全订单号
  - edorType: 保全类型（固定值"DB"）
  - contNo: 保单号
  - getType: 领取方式（"2"银行卡，"6"万能账户）
  - sumGetMoney: 合计领取金额
  - riskInfoList: 险种领取信息列表
  - bankInfo: 银行卡信息（银行卡领取场景）
  - idCardFrontOssKey: 身份证正面影像件（影像件场景）
  - idCardBackOssKey: 身份证反面影像件（影像件场景）

**TTL**: 86400秒（24小时后过期）

**过期处理**: Session过期后需重新开始流程

---

### 保全订单状态流转

**状态流转路径**:
1. **申请中（status="01"）**: saveEdorMian创建保全订单时设置
2. **已提交（status="02"）**: edorSubmit提交成功后更新
3. **已完成（status="SV"）**: edorStatus=0（无需审批）自动处理完成
4. **退回（status="RM"）**: 核心系统退回申请，需用户修改后重新提交

**状态查询**: queryEdorApplyData接口查询保全订单状态和数据

---

详细数据流转规则见：[references/data-flow.md](references/data-flow.md)

---

## 验证规则概览

### 规则校验算法

**LB节点校验**（保单列表入口）:
- 校验保单是否符合红利领取条件
- 校验规则：保单状态、红利余额、黑名单过滤等
- 返回结果：checkStatus（"0"阻断，"1"通过）
- 详细算法：见 [references/validation-rules.md](references/validation-rules.md) → "LB节点规则校验算法"

**XQ节点校验**（信息录入）:
- 校验领取金额、领取方式、险种组合等规则
- 5种校验结果：checkStatus（"0"/"1"/"2"/"3"/"4"）
- 详细算法：见 [references/validation-rules.md](references/validation-rules.md) → "XQ节点规则校验算法"

---

### 银行卡验证算法

**验证步骤**（新增银行卡场景）:
1. **银行签约验证**: normalBankSign发送验证码
2. **签约验证码确认**: bankSignCodeSubmit确认签约
3. **银行卡鉴权验证**: bankCardAuthentication验证银行卡有效性

**验证步骤**（已签约银行卡场景）:
- 直接使用已签约银行卡，无需重新签约验证
- 仅执行银行卡鉴权验证（可选）

**详细规则**: 见 [references/validation-rules.md](references/validation-rules.md) → "银行卡验证算法"

---

### 身份认证验证算法

**短信验证**:
- 发送短信验证码到用户手机
- 用户输入验证码确认
- 验证码有效期：5分钟

**人脸识别**:
- 调用第三方人脸识别服务
- 比对身份证照片和实时人脸
- 返回识别结果（通过/失败）

**组合认证**:
- 先执行主要认证方式（method[0]）
- 再执行次要认证方式（method[1]）
- 两种认证都通过才算成功

**详细规则**: 见 [references/validation-rules.md](references/validation-rules.md) → "身份认证验证算法"

---

## Gotchas（关键注意事项）

### 跨工具使用注意事项

1. **文件路径引用**:
   - 所有节点文件和规则文件使用相对路径引用
   - 示例：`assets/ui/policy-list-entry.md`（从 SKILL.md 开始）

2. **节点文件加载顺序**:
   - Agent 应按流程执行顺序加载节点文件（节点1 → 节点6）
   - 不一次性加载所有节点文件（避免上下文膨胀）

3. **条件关键字中文**:
   - 使用中文关键字：**如果**、**否则**、**路由到**、**流程终止**
   - 使用双星号强调关键字（便于识别）

4. **checkStatus判断时机**:
   - LB节点校验结果（checkStatus）在保单列表入口节点判断
   - XQ节点校验结果（checkStatus）在信息录入节点判断
   - **不要** 在后续节点中重新判断checkStatus

5. **Redis数据持久化**:
   - 每个关键节点完成后保存数据到Redis（saveEdorApplyData）
   - Redis Key为edorOrderNo（保全订单号）
   - TTL为86400秒（24小时）

6. **Session过期管理**:
   - Session 24小时后过期（Redis TTL过期）
   - 过期后需重新开始流程，无法恢复历史数据

7. **万能账户流程跳过payment-info**:
   - getType=6（万能账户领取）时，跳过payment-info节点
   - **不要** 为万能账户场景加载payment-info.md文件
   - 直接从info-input节点路由到confirmation节点

8. **银行卡验证顺序**:
   - 新增银行卡场景：normalBankSign → 用户输入验证码 → bankSignCodeSubmit → bankCardAuthentication
   - 已签约银行卡场景：直接使用，无需重新签约
   - **注意**：bankCardAuthentication必须在bankSignCodeSubmit成功后执行

9. **身份认证method数组解析**:
   - method为数组类型，method[0]为主要认证方式
   - method[1]为次要认证方式（组合认证场景）
   - method[0]="1_2"或"2_1"表示组合认证（先执行第一个，再执行第二个）
   - **不要** 错误解析method数组顺序

10. **edorStatus+getType组合提示**:
    - 申请结果页需根据edorStatus和getType组合判断提示信息
    - **不要** 仅根据edorStatus判断提示（会遗漏场景）
    - 4种组合场景：
      - edorStatus=0 + getType=2："领取金额预计在1-5个工作日内到账"
      - edorStatus=0 + getType=6："转入万能账户成功"
      - edorStatus=2 + getType=2："申请成功，请等待审批"
      - edorStatus=2 + getType=6："申请成功，请等待审批"

---

## 使用示例

### 示例 1：实现保单列表入口节点

**步骤**:
1. 读取节点配置文件：[assets/ui/policy-list-entry.md](assets/ui/policy-list-entry.md)
2. 按字段定义创建保单列表页面组件
3. 实现LB节点规则校验算法（见 [references/validation-rules.md](references/validation-rules.md))
4. 根据 checkStatus 值判断下一步路由

**代码示例**（伪代码）:

```typescript
// 读取节点配置
const nodeConfig = readMarkdown('assets/ui/policy-list-entry.md');

// 创建保单列表页面
const policyListPage = createPolicyList(nodeConfig.fields);

// 用户点击"红利领取"按钮
policyListPage.onDividendButtonClick(async (contNo) => {
  // 调用LB节点规则校验接口
  const lbCheckResult = await endorRuleCheck({
    edorType: "DB",
    contNo: contNo,
    checkPosition: "LB",
    edorAcceptNo: "",
    riskInfoList: [],
    spareData: {}
  });

  // 判断checkStatus分支
  if (lbCheckResult.checkStatus === "0") {
    // 阻断：弹窗提示，流程终止
    showModal(lbCheckResult.checkStatusDesc);
    terminateFlow();
  } else if (lbCheckResult.checkStatus === "1") {
    // 通过：路由到信息录入节点
    routeTo('info-input', { contNo });
  }
});
```

---

### 示例 2：实现信息录入节点条件分支路由

**步骤**:
1. 在 `info-input` 节点完成后，获取 checkStatus 值
2. 应用条件分支规则（见 [references/routing-rules.md](references/routing-rules.md))
3. **如果** `checkStatus = "1"`:
   - getType = "2": **路由到** `payment-info`（银行卡领取）
   - getType = "6": **路由到** `confirmation`（万能账户领取，跳过payment-info）
4. **如果** `checkStatus = "0"`: **流程终止**
5. **如果** `checkStatus = "2"`: 弹窗确认后继续
6. **如果** `checkStatus = "3"`: **路由到** bbedorUrl（补充资料）
7. **如果** `checkStatus = "4"`: **路由到** certFile（上传影像件）

**代码示例**（伪代码）:

```typescript
// 获取 XQ节点校验结果
const xqCheckResult = await endorRuleCheck({
  edorType: "DB",
  contNo: contNo,
  checkPosition: "XQ",
  edorAcceptNo: "",
  riskInfoList: selectedRisks,
  spareData: { getType, sumGetMoney }
});

// 应用路由规则
switch (xqCheckResult.checkStatus) {
  case "0":
    // 阻断：流程终止
    showModal(xqCheckResult.checkStatusDesc);
    terminateFlow();
    break;

  case "1":
    // 通过：根据getType路由
    if (getType === "2") {
      // 银行卡领取：保存保全订单 → 路由到payment-info
      const edorOrderNo = await saveEdorMian({ contNo, edorType: "DB" });
      await saveEdorApplyData({ edorOrderNo, saveType: "0", ...formData });
      routeTo('payment-info', { edorOrderNo });
    } else if (getType === "6") {
      // 万能账户领取：保存保全订单 → 路由到confirmation（跳过payment-info）
      const edorOrderNo = await saveEdorMian({ contNo, edorType: "DB" });
      await saveEdorApplyData({ edorOrderNo, saveType: "0", ...formData });
      routeTo('confirmation', { edorOrderNo });
    }
    break;

  case "2":
    // 非阻断提示：弹窗确认后继续
    const confirmed = await showModalConfirm(xqCheckResult.checkStatusDesc);
    if (confirmed) {
      routeTo(getType === "2" ? 'payment-info' : 'confirmation');
    }
    break;

  case "3":
    // 反洗钱：跳转补充资料页面
    routeToExternal(xqCheckResult.bbedorUrl);
    break;

  case "4":
    // 需影像件：跳转影像件上传页面
    routeToExternal(xqCheckResult.certFileUrl);
    break;
}
```

---

### 示例 3：处理身份认证 method 数组

**步骤**:
1. 读取 `verification` 节点配置
2. 获取认证方式数组 method
3. 解析 method[0] 值判断主要认证方式
4. **如果** method[0] = "1_2": 先短信验证，后人脸识别
5. **如果** method[0] = "2_1": 先人脸识别，后短信验证
6. **如果** method[0] = "1": 仅短信验证
7. **如果** method[0] = "2": 仅人脸识别
8. **如果** method[0] = "4": 无需认证，直接提交

**代码示例**（伪代码）:

```typescript
// 获取认证方式
const authResult = await getMultRiskEdorAuth({ edorOrderNo, sumGetMoney });
const method = authResult.method; // 数组类型

// 解析method[0]判断认证流程
if (method[0] === "1_2") {
  // 组合认证：先短信后人脸
  await executeSMSVerification();
  await executeFaceVerification();
  handleSubmit();
} else if (method[0] === "2_1") {
  // 组合认证：先人脸后短信
  await executeFaceVerification();
  await executeSMSVerification();
  handleSubmit();
} else if (method[0] === "1") {
  // 仅短信验证
  await executeSMSVerification();
  // 判断method[1]是否需要人脸识别
  if (method[1] === "2") {
    await executeFaceVerification();
  }
  handleSubmit();
} else if (method[0] === "2") {
  // 仅人脸识别
  await executeFaceVerification();
  // 判断method[1]是否需要短信验证
  if (method[1] === "1") {
    await executeSMSVerification();
  }
  handleSubmit();
} else if (method[0] === "4") {
  // 无需认证：直接提交
  handleSubmit();
}
```

---

### 示例 4：处理申请结果 edorStatus+getType 组合提示

**步骤**:
1. 提交申请后获取 edorStatus 和 getType 值
2. 根据 edorStatus+getType 组合判断提示信息
3. **如果** edorStatus=0 + getType=2: "领取金额预计在1-5个工作日内到账"
4. **如果** edorStatus=0 + getType=6: "转入万能账户成功"
5. **如果** edorStatus=2 + getType=2: "申请成功，请等待审批"
6. **如果** edorStatus=2 + getType=6: "申请成功，请等待审批"

**代码示例**（伪代码）:

```typescript
// 提交申请
const submitResult = await edorSubmit({ edorOrderNo, ...submitData });

// 判断edorStatus+getType组合提示
if (submitResult.resultCode === "1") {
  // 提交成功
  const edorStatus = submitResult.edorStatus;
  const getType = formData.getType;

  // 组合判断提示信息
  let resultMessage = "";
  if (edorStatus === "0" && getType === "2") {
    resultMessage = "领取金额预计在1-5个工作日内到账，请您耐心等待";
  } else if (edorStatus === "0" && getType === "6") {
    resultMessage = "转入万能账户成功";
  } else if (edorStatus === "2" && getType === "2") {
    resultMessage = "申请成功，请等待审批，可在微信公众号查询变更进度";
  } else if (edorStatus === "2" && getType === "6") {
    resultMessage = "申请成功，请等待审批";
  }

  // 路由到result节点
  routeTo('result', { success: "1", message: resultMessage });
} else {
  // 提交失败
  routeTo('result', { success: "2", message: submitResult.resultInfo });
}
```

---

## 输出格式要求

当 Agent 使用此 skill 实现红利领取流程时，应创建以下文件结构：

```
generated/flow-configs/
├── dividend-application-schema.ts        # TypeScript 类型定义（SaveEdorDTO、CheckStatusResult等）

components/dividend-application/
├── PolicyListEntry.tsx                   # 保单列表入口组件
├── InfoInput.tsx                         # 信息录入组件
├── PaymentInfo.tsx                       # 收付费信息组件（银行卡填写）
├── Confirmation.tsx                      # 信息确认组件
├── Verification.tsx                      # 身份识别组件
└── Result.tsx                            # 申请结果组件

app/dividend-application/
└── page.tsx                              # 流程主页面（路由控制）

__tests__/flows/
└── dividend-application.test.ts          # 集成测试（覆盖6节点流程）
```

---

## Progressive Disclosure 工作原理

此 skill 使用渐进式披露来高效管理上下文：

### 1. **发现阶段**（Session 启动时）:
   - Agent 只加载 YAML frontmatter（`name`、`description`）
   - Token 消耗：约 50-100 tokens
   - 目的：判断 Skill 是否相关（用户是否提到红利领取、红利申请等关键词）

### 2. **激活阶段**（任务匹配时）:
   - Agent 加载完整 SKILL.md 内容
   - Token 消耗：约 5000-6000 tokens（符合规范推荐）
   - 目的：获取流程概览、节点索引、执行规则、条件分支、数据流转、验证规则概览

### 3. **资源加载阶段**（按需）:
   - Agent 按流程执行顺序逐个加载节点文件（assets/ui/*.md）
   - Agent 按需加载规则文件（references/*.md）
   - Token 消耗：
     - 每个节点文件约 500-1000 tokens
     - 每个规则文件约 2000-3000 tokens
   - 目的：获取详细配置和算法细节

### **关键原则**:
- **不要**一次性加载所有节点和规则文件，避免上下文膨胀
- **推荐**按执行顺序加载：policy-list-entry → info-input → payment-info → confirmation → verification → result
- **推荐**在需要验证算法时才加载 validation-rules.md
- **推荐**在需要路由判断时才加载 routing-rules.md
- **推荐**在需要数据流转细节时才加载 data-flow.md

---

## 交付说明

此 skill 目录为**独立交付包**，可提供给其他团队独立使用：

**交付内容包括**:
- 本文件（SKILL.md）：核心技能定义
- README.md：完整使用说明
- assets/ui/：6个节点配置文件
- references/：3个规则文件（包含完整算法和规则）

**交付目录不包含**:
- 项目其他技术文档（docs/）
- 项目源代码
- 项目依赖库

**自包含特性**:
- 所有必需的算法细节都在 `references/` 目录中
- 不依赖外部文档或项目资源
- 其他团队可以直接使用此 skill 目录

---

## 版本管理

**当前版本**: `1.0.0`

**版本号规则**:
- **major**: 重大架构变更（如节点大幅调整）
- **minor**: 功能新增（如新增节点、新增字段）
- **patch**: 小修复（如修改验证规则）

**更新记录**:
- `1.0.0` (2026-04-23): 初始版本，包含6个节点
