# 分红领取申请验证规则

## 概述

**文件目的**: 定义分红领取申请流程的验证规则，包括规则校验算法、银行卡验证算法、身份认证验证算法。

**适用范围**:
- LB节点规则校验（保单列表入口校验）
- XQ节点规则校验（信息录入校验）
- 银行卡验证（签约、验证码、鉴权）
- 身份认证验证（短信验证、人脸识别）

**验证规则分类**:
- **规则校验**: 业务规则校验（endorRuleCheck接口调用）
- **字段验证**: 表单字段格式验证（前端验证）
- **身份验证**: 用户身份认证验证（短信、人脸）

---

## LB节点规则校验算法

### 校验目的

**校验节点**: 保单列表入口节点（policy-list-entry）

**校验时机**: 用户在保单列表页面点击"红利领取"按钮

**校验目的**: 判断保单是否符合红利领取条件

### 校验规则内容

#### 1. 保单状态校验

**规则名称**: 保单状态验证

**校验内容**: 保单是否处于"在保"状态

**校验算法**:
```
输入: contNo (保单号)
调用接口: queryPolicyStatus(contNo)
返回字段: policyStatus (保单状态)

校验逻辑:
如果 policyStatus != "在保":
  checkStatus = "0" (阻断)
  checkStatusDesc = "保单状态不在保，无法办理红利领取"
否则:
  继续下一个校验规则
```

**阻断条件**: 保单状态不为"在保"

---

#### 2. 红利余额校验

**规则名称**: 红利余额验证

**校验内容**: 保单红利余额是否大于等于0

**校验算法**:
```
输入: contNo (保单号)
调用接口: queryDividendBalance(contNo)
返回字段: dividendBalance (红利余额)

校验逻辑:
如果 dividendBalance < 0:
  checkStatus = "0" (阻断)
  checkStatusDesc = "红利余额不足，无法领取"
否则:
  继续下一个校验规则
```

**阻断条件**: 红利余额 < 0

**通过条件**: 红利余额 >= 0

---

#### 3. 保单类型校验

**规则名称**: 保单类型验证

**校验内容**: 保单类型是否支持红利领取

**校验算法**:
```
输入: contNo (保单号)
调用接口: queryPolicyType(contNo)
返回字段: policyType (保单类型)

校验逻辑:
如果 policyType 不在红利领取保单类型白名单:
  checkStatus = "0" (阻断)
  checkStatusDesc = "该保单类型不支持红利领取"
否则:
  继续下一个校验规则
```

**红利领取保单类型白名单**:
- "分红型"
- "万能分红型"
- "投连分红型"

**阻断条件**: 保单类型不在白名单

---

#### 4. DBfilter黑名单校验

**规则名称**: 红利领取黑名单验证

**校验内容**: 保单是否在红利领取黑名单（DBfilter）

**校验算法**:
```
输入: contNo (保单号)
调用接口: checkDBfilter(contNo, edorType="DB")
返回字段: isFiltered (是否在黑名单)

校验逻辑:
如果 isFiltered = true:
  checkStatus = "0" (阻断)
  checkStatusDesc = "该保单暂不支持红利领取"
否则:
  checkStatus = "1" (通过)
  checkStatusDesc = ""
```

**阻断条件**: 保单在DBfilter黑名单

---

### LB节点校验完整调用示例

**接口名称**: `endorRuleCheck`

**接口参数**:
```typescript
interface LBRuleCheckRequest {
  edorType: string;       // 保全类型，固定值"DB"
  contNo: string;         // 保单号
  checkPosition: string;  // 校验节点位置，固定值"LB"
  edorAcceptNo: string;   // 保全受理号，初始为空""
  riskInfoList: [];       // 险种列表，LB节点为空数组
  spareData: {};          // 扩展数据，LB节点为空对象
}
```

**接口响应**:
```typescript
interface LBRuleCheckResponse {
  checkStatus: string;      // 校验结果："0"阻断，"1"通过
  checkStatusDesc: string;  // 校验结果描述
}
```

**调用示例**:
```typescript
// 用户点击"红利领取"按钮
async function handleDividendApply(contNo: string) {
  try {
    // 调用LB节点规则校验接口
    const response = await endorRuleCheck({
      edorType: "DB",
      contNo: contNo,
      checkPosition: "LB",
      edorAcceptNo: "",
      riskInfoList: [],
      spareData: {}
    });

    // 判断校验结果
    if (response.checkStatus === "0") {
      // 阻断：弹窗提示，流程终止
      showModal({
        title: "无法办理",
        content: response.checkStatusDesc,
        onConfirm: () => {
          terminateFlow(); // 流程终止
        }
      });
    } else if (response.checkStatus === "1") {
      // 通过：路由到信息录入节点
      routeToNode("info-input", { contNo });
    }
  } catch (error) {
    // 接口调用失败
    showModal({
      title: "校验失败",
      content: "网络异常，请稍后重试",
    });
  }
}
```

---

## XQ节点规则校验算法

### 校验目的

**校验节点**: 信息录入节点（info-input）

**校验时机**: 用户填写完信息并点击"确认"按钮

**校验目的**: 校验领取金额、领取方式、险种组合等规则

### 校验规则内容

#### 1. 领取金额阈值校验

**规则名称**: 领取金额最小值验证

**校验内容**: 领取金额是否大于等于100元

**校验算法**:
```
输入: sumGetMoney (领取金额)
校验逻辑:
如果 sumGetMoney < 100:
  checkStatus = "0" (阻断)
  checkStatusDesc = "领取金额不得低于100元"
否则:
  继续下一个校验规则
```

**阻断条件**: 领取金额 < 100元

---

#### 2. 领取金额上限校验

**规则名称**: 领取金额最大值验证

**校验内容**: 领取金额是否小于等于红利余额+临时结息

**校验算法**:
```
输入: sumGetMoney (领取金额), contNo (保单号)
调用接口: queryDividendBalance(contNo)
返回字段: dividendBalance (红利余额), tempInterest (临时结息)

计算最大领取金额:
maxGetMoney = dividendBalance + tempInterest

校验逻辑:
如果 sumGetMoney > maxGetMoney:
  checkStatus = "0" (阻断)
  checkStatusDesc = "领取金额超出可领取余额"
否则:
  继续下一个校验规则
```

**阻断条件**: 领取金额 > 红利余额 + 临时结息

---

#### 3. 领取方式校验

**规则名称**: 领取方式验证

**校验内容**: 领取方式是否为银行卡（"2"）或万能账户（"6"）

**校验算法**:
```
输入: getType (领取方式)
校验逻辑:
如果 getType != "2" 且 getType != "6":
  checkStatus = "0" (阻断)
  checkStatusDesc = "领取方式不支持"
否则:
  继续下一个校验规则
```

**阻断条件**: getType不在["2", "6"]

---

#### 4. 险种勾选校验

**规则名称**: 险种选择验证

**校验内容**: 是否至少勾选一个险种

**校验算法**:
```
输入: riskInfoList (险种列表)
校验逻辑:
如果 riskInfoList.length === 0:
  checkStatus = "0" (阻断)
  checkStatusDesc = "请至少选择一个险种"
否则:
  继续下一个校验规则
```

**阻断条件**: 未勾选任何险种

---

#### 5. 反洗钱阈值判断

**规则名称**: 反洗钱阈值验证

**校验内容**: 领取金额是否达到反洗钱阈值

**校验算法**:
```
输入: sumGetMoney (领取金额)
反洗钱阈值: 50000元

校验逻辑:
如果 sumGetMoney >= 50000:
  checkStatus = "3" (反洗钱)
  checkStatusDesc = "领取金额达到反洗钱监管要求，需要补充资料"
  bbedorUrl = "https://example.com/bbedor" (补充资料页面URL)
否则:
  继续下一个校验规则
```

**触发条件**: 领取金额 >= 50000元

**路由**: 跳转bbedorUrl补充反洗钱资料

---

#### 6. 影像件判断

**规则名称**: 影像件上传验证

**校验内容**: 是否需要上传身份证影像件

**校验算法**:
```
输入: contNo (保单号), getType (领取方式), sumGetMoney (领取金额)
调用接口: checkNeedCertFile(contNo, edorType="DB")
返回字段: needCertFile (是否需要影像件)

校验逻辑:
如果 needCertFile = true:
  checkStatus = "4" (需影像件)
  checkStatusDesc = "需要上传身份证影像件"
  certFileUrl = "https://example.com/certfile" (影像件上传页面URL)
否则:
  checkStatus = "1" (通过)
  checkStatusDesc = ""
```

**触发条件**: 保单需要影像件上传

**路由**: 跳转certFile上传身份证影像件

---

### checkStatus 5分支判断逻辑

**分支枚举值**:
- **checkStatus="0"**: 阻断（流程终止）
- **checkStatus="1"**: 通过（继续流程）
- **checkStatus="2"**: 非阻断提示（弹窗确认后继续）
- **checkStatus="3"**: 反洗钱（跳转补充资料页面）
- **checkStatus="4"**: 需影像件（跳转影像件上传页面）

**判断逻辑**:
```
校验流程:
1. 先校验金额阈值（最小100元） → 阻断
2. 再校验金额上限（红利余额+临时结息） → 阻断
3. 校验领取方式（"2"或"6"） → 阻断
4. 校验险种勾选（至少1个） → 阻断
5. 判断反洗钱阈值（>=50000元） → checkStatus="3"
6. 判断影像件需求 → checkStatus="4"
7. 所有规则通过 → checkStatus="1"
```

---

### XQ节点校验完整调用示例

**接口名称**: `endorRuleCheck`

**接口参数**:
```typescript
interface XQRuleCheckRequest {
  edorType: string;       // 保全类型，固定值"DB"
  contNo: string;         // 保单号
  checkPosition: string;  // 校验节点位置，固定值"XQ"
  edorAcceptNo: string;   // 保全受理号，初始为空""
  riskInfoList: RiskInfo[]; // 险种列表
  spareData: {
    getType: string;      // 领取方式
    sumGetMoney: number;  // 领取金额
  };
}

interface RiskInfo {
  riskCode: string;  // 险种代码
  getMoney: number;  // 险种领取金额
}
```

**接口响应**:
```typescript
interface XQRuleCheckResponse {
  checkStatus: string;      // 校验结果："0"/"1"/"2"/"3"/"4"
  checkStatusDesc: string;  // 校验结果描述
  bbedorUrl?: string;       // 反洗钱补充资料URL（checkStatus=3时返回）
  certFileUrl?: string;     // 影像件上传URL（checkStatus=4时返回）
}
```

**调用示例**:
```typescript
// 用户点击"确认"按钮
async function handleConfirm(formData: InfoInputFormData) {
  try {
    // 构造险种列表
    const riskInfoList = formData.selectedRisks.map(risk => ({
      riskCode: risk.riskCode,
      getMoney: risk.getMoney
    }));

    // 调用XQ节点规则校验接口
    const response = await endorRuleCheck({
      edorType: "DB",
      contNo: formData.contNo,
      checkPosition: "XQ",
      edorAcceptNo: "",
      riskInfoList: riskInfoList,
      spareData: {
        getType: formData.getType,
        sumGetMoney: formData.sumGetMoney
      }
    });

    // 判断校验结果
    switch (response.checkStatus) {
      case "0":
        // 阻断：流程终止
        showModal({
          title: "校验失败",
          content: response.checkStatusDesc,
          onConfirm: () => terminateFlow()
        });
        break;

      case "1":
        // 通过：根据getType判断路由
        if (formData.getType === "2") {
          // 银行卡领取：保存保全订单 → 路由到payment-info
          const edorOrderNo = await saveEdorMian({
            contNo: formData.contNo,
            edorType: "DB"
          });
          await saveEdorApplyData({
            edorOrderNo: edorOrderNo,
            saveType: "0", // 保存险种和领取信息
            ...formData
          });
          routeToNode("payment-info", { edorOrderNo });
        } else if (formData.getType === "6") {
          // 万能账户领取：保存保全订单 → 路由到confirmation（跳过payment-info）
          const edorOrderNo = await saveEdorMian({
            contNo: formData.contNo,
            edorType: "DB"
          });
          await saveEdorApplyData({
            edorOrderNo: edorOrderNo,
            saveType: "0",
            ...formData
          });
          routeToNode("confirmation", { edorOrderNo });
        }
        break;

      case "2":
        // 非阻断提示：弹窗确认后继续
        showModal({
          title: "提示",
          content: response.checkStatusDesc,
          showCancel: true,
          onConfirm: () => {
            // 用户确认继续，按getType路由
            routeToNode(
              formData.getType === "2" ? "payment-info" : "confirmation",
              { edorOrderNo }
            );
          },
          onCancel: () => {
            // 用户取消，流程终止
            terminateFlow();
          }
        });
        break;

      case "3":
        // 反洗钱：跳转补充资料页面
        routeToExternal(response.bbedorUrl);
        break;

      case "4":
        // 需影像件：跳转影像件上传页面
        routeToExternal(response.certFileUrl);
        break;
    }
  } catch (error) {
    showModal({
      title: "校验失败",
      content: "网络异常，请稍后重试",
    });
  }
}
```

---

## 银行卡验证算法

### 验证目的

**验证节点**: 收付费信息节点（payment-info）

**验证时机**: 用户填写银行卡信息并提交

**验证目的**: 验证银行卡的有效性和用户身份

### 验证流程分类

#### 场景1：已签约银行卡验证

**适用场景**: 用户选择已签约银行卡

**验证流程**:
```
1. 查询已签约银行卡列表
   调用接口: existBankInfoList(contNo)
   返回字段: bankInfoList (已签约银行卡列表)

2. 用户选择已签约银行卡
   从列表中选择一张银行卡

3. 直接使用银行卡信息
   无需重新签约验证
   跳过 normalBankSign 和 bankSignCodeSubmit

4. 可选：银行卡鉴权验证
   调用接口: bankCardAuthentication(bankAccNo)
   验证银行卡有效性
```

**关键点**: 已签约银行卡无需重新签约，直接使用

---

#### 场景2：新增银行卡验证

**适用场景**: 用户新增银行卡

**验证流程**:
```
步骤1: 银行签约验证（normalBankSign）
  用户填写银行卡信息
  调用接口: normalBankSign(bankInfo)
  接口发送验证码到银行预留手机号
  显示验证码输入框
  开始60秒倒计时

步骤2: 验证码确认（bankSignCodeSubmit）
  用户输入6位验证码
  调用接口: bankSignCodeSubmit(verifyCode)
  确认银行卡签约
  如果签约成功: 继续下一步
  如果签约失败: 显示错误信息，允许重新发送验证码

步骤3: 银行卡鉴权（bankCardAuthentication）
  调用接口: bankCardAuthentication(bankAccNo)
  验证银行卡有效性
  如果鉴权成功: 保存银行卡信息
  如果鉴权失败: 显示错误信息，提示用户检查银行卡信息
```

**关键点**: bankCardAuthentication必须在bankSignCodeSubmit成功后执行

---

### 银行签约验证接口

**接口名称**: `normalBankSign`

**接口参数**:
```typescript
interface NormalBankSignRequest {
  contNo: string;       // 保单号
  bankName: string;     // 银行名称
  bankCode: string;     // 银行代码
  bankAccNo: string;    // 银行卡号
  bankAccName: string;  // 持卡人姓名
  bankMobile: string;   // 银行预留手机号
}
```

**接口响应**:
```typescript
interface NormalBankSignResponse {
  resultCode: string;  // 结果码："1"成功，"2"失败
  resultInfo: string;  // 结果信息
  signId: string;      // 签约ID（用于验证码确认）
}
```

**调用示例**:
```typescript
// 用户点击"发送验证码"按钮
async function handleSendVerifyCode(bankInfo: BankInfo) {
  try {
    const response = await normalBankSign({
      contNo: bankInfo.contNo,
      bankName: bankInfo.bankName,
      bankCode: bankInfo.bankCode,
      bankAccNo: bankInfo.bankAccNo,
      bankAccName: bankInfo.bankAccName,
      bankMobile: bankInfo.bankMobile
    });

    if (response.resultCode === "1") {
      // 发送成功
      showToast("验证码已发送");
      startCountdown(60); // 开始60秒倒计时
      saveSignId(response.signId); // 保存签约ID
    } else {
      // 发送失败
      showModal({
        title: "发送失败",
        content: response.resultInfo,
      });
    }
  } catch (error) {
    showModal({
      title: "发送失败",
      content: "网络异常，请稍后重试",
    });
  }
}
```

---

### 验证码确认接口

**接口名称**: `bankSignCodeSubmit`

**接口参数**:
```typescript
interface BankSignCodeSubmitRequest {
  signId: string;    // 签约ID（来自normalBankSign响应）
  verifyCode: string; // 6位验证码
}
```

**接口响应**:
```typescript
interface BankSignCodeSubmitResponse {
  resultCode: string;  // 结果码："1"成功，"2"失败
  resultInfo: string;  // 结果信息
  isSigned: boolean;   // 是否签约成功
}
```

**调用示例**:
```typescript
// 用户点击"确认签约"按钮
async function handleConfirmSign(verifyCode: string) {
  try {
    const response = await bankSignCodeSubmit({
      signId: getSignId(), // 从缓存获取签约ID
      verifyCode: verifyCode
    });

    if (response.resultCode === "1" && response.isSigned) {
      // 签约成功
      showToast("签约成功");

      // 继续银行卡鉴权验证
      await handleBankCardAuth(bankInfo.bankAccNo);
    } else {
      // 签约失败
      showModal({
        title: "签约失败",
        content: response.resultInfo,
        showRetry: true, // 允许重新发送验证码
      });
    }
  } catch (error) {
    showModal({
      title: "签约失败",
      content: "网络异常，请稍后重试",
    });
  }
}
```

---

### 银行卡鉴权接口

**接口名称**: `bankCardAuthentication`

**接口参数**:
```typescript
interface BankCardAuthRequest {
  bankAccNo: string;  // 银行卡号
  bankAccName: string; // 持卡人姓名
  bankMobile: string;  // 银行预留手机号
}
```

**接口响应**:
```typescript
interface BankCardAuthResponse {
  resultCode: string;  // 结果码："1"成功，"2"失败
  resultInfo: string;  // 结果信息
  authStatus: string;  // 鉴权状态："success"成功，"failed"失败
}
```

**调用示例**:
```typescript
// 签约成功后执行银行卡鉴权
async function handleBankCardAuth(bankAccNo: string) {
  try {
    const response = await bankCardAuthentication({
      bankAccNo: bankAccNo,
      bankAccName: bankInfo.bankAccName,
      bankMobile: bankInfo.bankMobile
    });

    if (response.resultCode === "1" && response.authStatus === "success") {
      // 鉴权成功
      showToast("银行卡验证成功");

      // 保存银行卡信息到保全订单
      await saveEdorApplyData({
        edorOrderNo: edorOrderNo,
        saveType: "2", // 保存银行卡信息
        bankInfo: bankInfo
      });

      // 路由到confirmation节点
      routeToNode("confirmation", { edorOrderNo });
    } else {
      // 鉴权失败
      showModal({
        title: "鉴权失败",
        content: response.resultInfo,
      });
    }
  } catch (error) {
    showModal({
      title: "鉴权失败",
      content: "网络异常，请稍后重试",
    });
  }
}
```

---

### 银行卡号格式验证

**验证规则**: 16-19位数字

**正则表达式**: `/^\d{16,19}$/`

**验证算法**:
```typescript
function validateBankCardNo(bankAccNo: string): boolean {
  const regex = /^\d{16,19}$/;
  if (!regex.test(bankAccNo)) {
    showModal({
      title: "银行卡号格式错误",
      content: "银行卡号应为16-19位数字",
    });
    return false;
  }
  return true;
}
```

---

### 银行预留手机号验证

**验证规则**: 11位手机号

**正则表达式**: `/^1[3-9]\d{9}$/`

**验证算法**:
```typescript
function validateBankMobile(bankMobile: string): boolean {
  const regex = /^1[3-9]\d{9}$/;
  if (!regex.test(bankMobile)) {
    showModal({
      title: "手机号格式错误",
      content: "请输入正确的手机号码",
    });
    return false;
  }
  return true;
}
```

---

## 身份认证验证算法

### 验证目的

**验证节点**: 身份识别节点（verification）

**验证时机**: 用户进入身份识别页面

**验证目的**: 验证用户身份，防止欺诈

### 认证方式分类

**method数组**: 认证方式数组，method[0]为主要认证方式

**认证方式枚举**:
- **method[0]="1"**: 短信验证
- **method[0]="2"**: 人脸识别
- **method[0]="1_2"**: 组合认证（先短信后人脸）
- **method[0]="2_1"**: 组合认证（先人脸后短信）
- **method[0]="4"**: 无需认证

---

### 短信验证流程

**验证流程**:
```
步骤1: 查询用户手机号列表
  调用接口: getPhoneList(contNo)
  返回字段: phoneList (用户手机号列表)

步骤2: 发送短信验证码
  用户选择手机号
  调用接口: sendSmsCode(phoneNo)
  接口发送验证码到用户手机
  显示验证码输入框
  开始5分钟有效期倒计时

步骤3: 验证短信验证码
  用户输入6位验证码
  调用接口: validateSmsCode(phoneNo, smsCode)
  验证验证码是否正确
  如果验证成功: 短信验证完成
  如果验证失败: 显示错误信息，允许重新发送验证码
```

---

#### 查询手机号列表接口

**接口名称**: `getPhoneList`

**接口参数**:
```typescript
interface GetPhoneListRequest {
  contNo: string;  // 保单号
}
```

**接口响应**:
```typescript
interface GetPhoneListResponse {
  resultCode: string;  // 结果码："1"成功
  phoneList: string[]; // 手机号列表
}
```

---

#### 发送短信验证码接口

**接口名称**: `sendSmsCode`

**接口参数**:
```typescript
interface SendSmsCodeRequest {
  phoneNo: string;  // 手机号
  edorOrderNo: string; // 保全订单号
}
```

**接口响应**:
```typescript
interface SendSmsCodeResponse {
  resultCode: string;  // 结果码："1"成功
  resultInfo: string;  // 结果信息
  smsId: string;       // 短信验证ID（用于验证码校验）
}
```

---

#### 验证短信验证码接口

**接口名称**: `validateSmsCode`

**接口参数**:
```typescript
interface ValidateSmsCodeRequest {
  phoneNo: string;  // 手机号
  smsCode: string;  // 6位验证码
  smsId: string;    // 短信验证ID
}
```

**接口响应**:
```typescript
interface ValidateSmsCodeResponse {
  resultCode: string;  // 结果码："1"成功
  resultInfo: string;  // 结果信息
  isValid: boolean;    // 验证码是否正确
}
```

---

### 人脸识别流程

**验证流程**:
```
步骤1: 获取人脸识别URL
  调用接口: getFaceUrlDistribute(contNo)
  返回字段: faceUrl (人脸识别页面URL)

步骤2: 用户跳转人脸识别页面
  跳转外部人脸识别页面
  用户进行人脸识别

步骤3: 查询人脸识别结果
  用户完成人脸识别后返回
  调用接口: getFaceResultDistribute(faceId)
  返回字段: faceResult (人脸识别结果)
  如果识别成功: 人脸验证完成
  如果识别失败: 显示错误信息，允许重新识别
```

---

#### 获取人脸识别URL接口

**接口名称**: `getFaceUrlDistribute`

**接口参数**:
```typescript
interface GetFaceUrlRequest {
  contNo: string;      // 保单号
  edorOrderNo: string; // 保全订单号
}
```

**接口响应**:
```typescript
interface GetFaceUrlResponse {
  resultCode: string;  // 结果码："1"成功
  faceUrl: string;     // 人脸识别页面URL
  faceId: string;      // 人脸识别ID（用于查询结果）
}
```

---

#### 查询人脸识别结果接口

**接口名称**: `getFaceResultDistribute`

**接口参数**:
```typescript
interface GetFaceResultRequest {
  faceId: string;  // 人脸识别ID
}
```

**接口响应**:
```typescript
interface GetFaceResultResponse {
  resultCode: string;  // 结果码："1"成功
  faceResult: string;  // 人脸识别结果："success"成功，"failed"失败
  resultInfo: string;  // 结果信息
}
```

---

### 组合认证流程

**method[0]="1_2"**: 先短信验证，后人脸识别

**验证流程**:
```typescript
async function handleCombinedAuth_1_2() {
  // 先短信验证
  await executeSMSVerification();

  // 短信验证成功后，人脸识别
  await executeFaceVerification();

  // 组合认证完成
  handleSubmitApplication();
}
```

---

**method[0]="2_1"**: 先人脸识别，后短信验证

**验证流程**:
```typescript
async function handleCombinedAuth_2_1() {
  // 先人脸识别
  await executeFaceVerification();

  // 人脸识别成功后，短信验证
  await executeSMSVerification();

  // 组合认证完成
  handleSubmitApplication();
}
```

---

### 无需认证流程

**method[0]="4"**: 无需身份认证

**验证流程**:
```typescript
async function handleNoAuth() {
  // 无需认证，直接提交申请
  handleSubmitApplication();
}
```

---

### method数组解析示例

**完整认证流程示例**:
```typescript
// 获取认证方式
async function handleVerification(edorOrderNo: string) {
  try {
    const authResult = await getMultRiskEdorAuth({
      edorOrderNo: edorOrderNo,
      sumGetMoney: formData.sumGetMoney
    });

    const method = authResult.method; // 数组类型

    // 解析method[0]判断认证流程
    if (method[0] === "1_2") {
      // 组合认证：先短信后人脸
      await executeSMSVerification();
      await executeFaceVerification();
      await handleSubmitApplication();
    } else if (method[0] === "2_1") {
      // 组合认证：先人脸后短信
      await executeFaceVerification();
      await executeSMSVerification();
      await handleSubmitApplication();
    } else if (method[0] === "1") {
      // 仅短信验证
      await executeSMSVerification();
      // 判断method[1]是否需要人脸识别
      if (method[1] === "2") {
        await executeFaceVerification();
      }
      await handleSubmitApplication();
    } else if (method[0] === "2") {
      // 仅人脸识别
      await executeFaceVerification();
      // 判断method[1]是否需要短信验证
      if (method[1] === "1") {
        await executeSMSVerification();
      }
      await handleSubmitApplication();
    } else if (method[0] === "4") {
      // 无需认证：直接提交
      await handleSubmitApplication();
    }
  } catch (error) {
    showModal({
      title: "认证失败",
      content: "网络异常，请稍后重试",
    });
  }
}
```

---

## 前端字段验证规则汇总

### 保单号验证

**验证规则**: 保单号格式验证

**正则表达式**: `/^[A-Z0-9]{10,20}$/`

**验证时机**: 用户输入保单号时

---

### 领取金额验证

**验证规则**:
- 最小值：100元
- 最大值：红利余额 + 临时结息

**验证时机**: 用户输入领取金额时

---

### 手机号验证

**验证规则**: 11位手机号

**正则表达式**: `/^1[3-9]\d{9}$/`

**验证时机**: 用户输入手机号时

---

### 银行卡号验证

**验证规则**: 16-19位数字

**正则表达式**: `/^\d{16,19}$/`

**验证时机**: 用户输入银行卡号时

---

### 验证码验证

**验证规则**: 6位数字验证码

**正则表达式**: `/^\d{6}$/`

**验证时机**: 用户输入验证码时

---

## 验证规则使用指引

### 如何使用此文件

**推荐使用方式**:
- **前端开发者**: 读取前端字段验证规则，实现表单验证
- **后端开发者**: 读取规则校验算法，实现业务规则校验
- **Agent**: 按节点顺序加载验证规则，实现完整验证流程

**引用路径**:
- 从节点文件引用: `[../../references/validation-rules.md](../../references/validation-rules.md)`
- 从SKILL.md引用: `[references/validation-rules.md](references/validation-rules.md)`

---

### 验证规则优先级

**验证优先级**:
1. 前端字段格式验证（实时验证）
2. LB节点规则校验（保单列表入口）
3. XQ节点规则校验（信息录入）
4. 银行卡验证（银行卡签约和鉴权）
5. 身份认证验证（短信或人脸）

---

### 验证失败处理

**验证失败处理原则**:
- **阻断场景（checkStatus="0"）**: 流程终止，弹窗提示用户
- **非阻断场景（checkStatus="2"）**: 弹窗确认，用户可选择继续或终止
- **反洗钱场景（checkStatus="3"）**: 跳转补充资料页面，完成后返回重新校验
- **影像件场景（checkStatus="4"）**: 跳转影像件上传页面，完成后返回重新校验
- **银行卡验证失败**: 允许重新验证或更换银行卡
- **身份认证失败**: 允许重新认证

---

## 版本管理

**当前版本**: `1.0.0`

**更新记录**:
- `1.0.0` (2026-04-23): 初始版本，包含完整验证规则算法