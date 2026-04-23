# 红利领取验证规则

## 一、概述

**文件目的**: 定义红利领取流程中所有验证规则的完整算法，包括保单号验证、节点规则校验、银行卡验证、身份认证验证等。

**适用范围**:
- 保单列表入口（LB节点规则校验）
- 信息录入页（XQ节点规则校验）
- 收付费信息页（银行卡验证）
- 身份识别页（短信验证、人脸识别）
- 所有节点配置文件的验证规则引用

**验证规则分类**:
1. 保单号验证（格式验证）
2. LB节点规则校验（保单状态、红利余额、保单类型、黑名单）
3. XQ节点规则校验（领取金额、领取方式、险种选择、反洗钱、影像件）
4. 银行卡验证（银行卡号、手机号、验证码、持卡人姓名）
5. 身份认证验证（短信验证码、人脸识别）

---

## 二、保单号验证规则

### 2.1 保单号格式验证

**验证规则**:
- 保单号长度：10-20位字符
- 保单号字符类型：字母 + 数字组合
- 保单号前缀：根据不同渠道可能有不同前缀标识
- 保单号格式：符合系统保单号生成规则

**验证算法示例**（伪代码）:

```typescript
interface PolicyNumberValidation {
  contNo: string;       // 保单号
  isValid: boolean;     // 验证结果
  errorCode?: string;   // 错误码
  errorMsg?: string;    // 错误提示
}

function validatePolicyNumber(contNo: string): PolicyNumberValidation {
  // 1. 长度验证
  if (contNo.length < 10 || contNo.length > 20) {
    return {
      contNo,
      isValid: false,
      errorCode: "POLICY_LENGTH_ERROR",
      errorMsg: "保单号长度必须在10-20位之间"
    };
  }

  // 2. 字符类型验证（字母+数字组合）
  const pattern = /^[A-Za-z0-9]+$/;
  if (!pattern.test(contNo)) {
    return {
      contNo,
      isValid: false,
      errorCode: "POLICY_FORMAT_ERROR",
      errorMsg: "保单号只能包含字母和数字"
    };
  }

  // 3. 保单号有效性验证（调用后端接口）
  // const policyDetails = await edorPolicyDetails({ contNo });
  // if (!policyDetails || policyDetails.resultCode !== "1") {
  //   return {
  //     contNo,
  //     isValid: false,
  //     errorCode: "POLICY_NOT_FOUND",
  //     errorMsg: "保单号不存在或已失效"
  //   };
  // }

  // 验证通过
  return {
    contNo,
    isValid: true
  };
}
```

---

## 三、LB节点规则校验算法

### 3.1 LB节点校验内容

**校验时机**: 用户点击"红利领取"按钮，进入红利领取流程前

**校验接口**: `endorRuleCheck`

**校验参数**:
```typescript
interface LBRuleCheckParams {
  edorType: string;        // 保全类型："DB"（红利领取）
  contNo: string;          // 保单号
  checkPosition: string;   // 校验节点位置："LB"
  edorAcceptNo: string;    // 保全受理号（空字符串）
  riskInfoList: Array<any>; // 险种信息列表（空数组）
  spareData: object;       // 扩展数据（空对象）
}
```

**校验内容**（4项）:

| 校验项 | 校验规则 | 校验失败处理 |
|-------|---------|-------------|
| 保单状态校验 | 保单状态status="01"（有效） | checkStatus=0（阻断），提示"保单状态不符合红利领取条件" |
| 红利余额校验 | 红利余额dividendBalance>=0 | checkStatus=0（阻断），提示"红利余额不足，无法领取" |
| 保单类型校验 | 保单类型riskType符合领取条件 | checkStatus=0（阻断），提示"该险种不支持红利领取" |
| 黑名单校验 | 保单不在DBfilter黑名单 | checkStatus=0（阻断），提示"该保单暂不支持红利领取" |

**校验结果checkStatus**:

| checkStatus | 说明 | 处理方式 |
|-------------|------|---------|
| "0" | 阻断 | 弹窗提示，流程终止 |
| "1" | 通过 | 跳转信息录入页（info-input） |

### 3.2 LB节点规则校验算法示例

```typescript
interface LBRuleCheckResult {
  checkStatus: string;    // 校验结果状态："0"或"1"
  checkStatusDesc: string; // 校验结果描述
}

async function performLBRuleCheck(contNo: string): Promise<LBRuleCheckResult> {
  // 调用LB节点规则校验接口
  const params: LBRuleCheckParams = {
    edorType: "DB",
    contNo: contNo,
    checkPosition: "LB",
    edorAcceptNo: "",
    riskInfoList: [],
    spareData: {}
  };

  const response = await endorRuleCheck(params);

  // 处理校验结果
  const checkStatus = response.checkStatus;
  const checkStatusDesc = response.checkStatusDesc;

  // checkStatus=0（阻断）：弹窗提示，流程终止
  if (checkStatus === "0") {
    showErrorModal({
      title: "无法领取红利",
      content: checkStatusDesc || "该保单暂不支持红利领取",
      onConfirm: () => {
        // 流程终止，返回保单列表
        navigateBack();
      }
    });
    return { checkStatus, checkStatusDesc };
  }

  // checkStatus=1（通过）：跳转信息录入页
  if (checkStatus === "1") {
    navigateTo("info-input", { contNo });
    return { checkStatus, checkStatusDesc };
  }

  // 其他状态（异常情况）
  return { checkStatus: "0", checkStatusDesc: "校验异常" };
}
```

---

## 四、XQ节点规则校验算法

### 4.1 XQ节点校验内容

**校验时机**: 用户在信息录入页点击"确认"按钮，提交领取信息前

**校验接口**: `endorRuleCheck`

**校验参数**:
```typescript
interface XQRuleCheckParams {
  edorType: string;        // 保全类型："DB"（红利领取）
  contNo: string;          // 保单号
  checkPosition: string;   // 校验节点位置："XQ"
  edorAcceptNo: string;    // 保全受理号（空字符串）
  riskInfoList: Array<{
    riskCode: string;      // 险种代码
    dividendBalance: string; // 红利余额
    getMoney: string;      // 领取金额
  }>;
  spareData: {
    getType: string;       // 领取方式："2"或"6"
    sumGetMoney: string;   // 合计领取金额
  };
}
```

**校验内容**（6项）:

| 校验项 | 校验规则 | 校验失败处理 |
|-------|---------|-------------|
| 领取金额最小值 | sumGetMoney >= 100元 | checkStatus=0（阻断），提示"领取金额不得低于100元" |
| 领取金额最大值 | sumGetMoney <= dividendBalance + tempInterest | checkStatus=0（阻断），提示"领取金额超出可领取余额" |
| 领取方式校验 | getType = "2"或"6" | checkStatus=0（阻断），提示"领取方式不符合要求" |
| 险种选择校验 | riskInfoList.length >= 1 | checkStatus=0（阻断），提示"请至少选择一个险种" |
| 反洗钱阈值判断 | sumGetMoney >= antiMoneyThreshold | checkStatus=3（反洗钱），跳转补充资料页 |
| 影像件判断 | 根据规则判断是否需要上传身份证 | checkStatus=4（需影像件），跳转影像件上传页 |

**校验结果checkStatus**:

| checkStatus | 说明 | 处理方式 |
|-------------|------|---------|
| "0" | 阻断 | 弹窗提示，流程终止 |
| "1" | 通过 | getType=2→跳转payInfo，getType=6→跳转confirm |
| "2" | 非阻断提示 | 弹窗确认，允许继续 |
| "3" | 反洗钱 | 跳转补充资料页（bbedorUrl） |
| "4" | 需影像件 | 跳转影像件上传页（certFile） |

### 4.2 XQ节点规则校验算法示例

```typescript
interface XQRuleCheckResult {
  checkStatus: string;    // 校验结果状态："0"/"1"/"2"/"3"/"4"
  checkStatusDesc: string; // 校验结果描述
  edorOrderNo?: string;   // 保全订单号（checkStatus=1时生成）
  transferPremiumRatio?: string; // 万能账户初始费用比例（getType=6时）
  bbedorUrl?: string;     // 补充资料URL（checkStatus=3时）
}

async function performXQRuleCheck(
  contNo: string,
  riskInfoList: Array<any>,
  getType: string,
  sumGetMoney: string
): Promise<XQRuleCheckResult> {
  // 调用XQ节点规则校验接口
  const params: XQRuleCheckParams = {
    edorType: "DB",
    contNo: contNo,
    checkPosition: "XQ",
    edorAcceptNo: "",
    riskInfoList: riskInfoList,
    spareData: {
      getType: getType,
      sumGetMoney: sumGetMoney
    }
  };

  const response = await endorRuleCheck(params);

  // 处理校验结果
  const checkStatus = response.checkStatus;
  const checkStatusDesc = response.checkStatusDesc;

  // checkStatus=0（阻断）：弹窗提示，流程终止
  if (checkStatus === "0") {
    showErrorModal({
      title: "校验失败",
      content: checkStatusDesc || "领取信息不符合要求",
      onConfirm: () => {
        // 流程终止，返回信息录入页重新填写
        stayOnCurrentPage();
      }
    });
    return { checkStatus, checkStatusDesc };
  }

  // checkStatus=1（通过）：创建保全订单，跳转下一步
  if (checkStatus === "1") {
    // 创建保全订单
    const edorOrderNo = await saveEdorMian({
      edorType: "DB",
      contNo: contNo
    });

    // 保存申请数据到Redis
    await saveEdorApplyData({
      saveType: "0",
      edorOrderNo: edorOrderNo,
      riskInfoList: riskInfoList,
      getType: getType,
      sumGetMoney: sumGetMoney
    });

    // 根据领取方式跳转不同页面
    if (getType === "2") {
      // 银行卡领取：跳转收付费信息页
      navigateTo("payment-info", { edorOrderNo });
    } else if (getType === "6") {
      // 万能账户领取：弹窗初始费用提示，跳转信息确认页
      const transferPremiumRatio = response.transferPremiumRatio;
      const initialFee = parseFloat(sumGetMoney) * parseFloat(transferPremiumRatio);
      showInfoModal({
        title: "万能账户转入费用提示",
        content: `领取金额：${sumGetMoney}元\n初始费用：${initialFee.toFixed(2)}元\n转入金额：${(parseFloat(sumGetMoney) - initialFee).toFixed(2)}元`,
        onConfirm: () => {
          navigateTo("confirmation", { edorOrderNo, transferPremiumRatio });
        }
      });
    }

    return {
      checkStatus,
      checkStatusDesc,
      edorOrderNo,
      transferPremiumRatio: response.transferPremiumRatio
    };
  }

  // checkStatus=2（非阻断提示）：弹窗确认，允许继续
  if (checkStatus === "2") {
    showConfirmModal({
      title: "温馨提示",
      content: checkStatusDesc,
      onConfirm: async () => {
        // 用户确认后继续流程
        const edorOrderNo = await saveEdorMian({ edorType: "DB", contNo });
        await saveEdorApplyData({
          saveType: "0",
          edorOrderNo,
          riskInfoList,
          getType,
          sumGetMoney
        });
        if (getType === "2") {
          navigateTo("payment-info", { edorOrderNo });
        } else {
          navigateTo("confirmation", { edorOrderNo });
        }
      },
      onCancel: () => {
        // 用户取消，返回信息录入页
        stayOnCurrentPage();
      }
    });
    return { checkStatus, checkStatusDesc };
  }

  // checkStatus=3（反洗钱）：跳转补充资料页
  if (checkStatus === "3") {
    const bbedorUrl = response.bbedorUrl;
    navigateToExternal(bbedorUrl);
    return { checkStatus, checkStatusDesc, bbedorUrl };
  }

  // checkStatus=4（需影像件）：跳转影像件上传页
  if (checkStatus === "4") {
    navigateTo("cert-file-upload", { contNo, riskInfoList, getType, sumGetMoney });
    return { checkStatus, checkStatusDesc };
  }

  // 其他状态（异常情况）
  return { checkStatus: "0", checkStatusDesc: "校验异常" };
}
```

---

## 五、银行卡验证规则

### 5.1 银行卡号验证

**验证规则**:
- 银行卡号长度：16-19位数字
- 银行卡号格式：纯数字，无特殊字符
- 银行卡号校验：符合银行卡号校验算法（LUHN算法）

**验证算法示例**:

```typescript
interface BankCardValidation {
  bankAccNo: string;      // 银行卡号
  isValid: boolean;       // 验证结果
  errorCode?: string;     // 错误码
  errorMsg?: string;      // 错误提示
}

function validateBankCardNumber(bankAccNo: string): BankCardValidation {
  // 1. 长度验证（16-19位）
  if (bankAccNo.length < 16 || bankAccNo.length > 19) {
    return {
      bankAccNo,
      isValid: false,
      errorCode: "BANKCARD_LENGTH_ERROR",
      errorMsg: "银行卡号长度必须在16-19位之间"
    };
  }

  // 2. 字符类型验证（纯数字）
  const pattern = /^[0-9]+$/;
  if (!pattern.test(bankAccNo)) {
    return {
      bankAccNo,
      isValid: false,
      errorCode: "BANKCARD_FORMAT_ERROR",
      errorMsg: "银行卡号只能包含数字"
    };
  }

  // 3. LUHN算法校验（银行卡号校验算法）
  // LUHN算法实现（简化版）
  const isValidLuhn = validateLuhnAlgorithm(bankAccNo);
  if (!isValidLuhn) {
    return {
      bankAccNo,
      isValid: false,
      errorCode: "BANKCARD_INVALID",
      errorMsg: "银行卡号格式不正确"
    };
  }

  // 验证通过
  return {
    bankAccNo,
    isValid: true
  };
}

// LUHN算法实现
function validateLuhnAlgorithm(cardNumber: string): boolean {
  let sum = 0;
  let isEven = false;

  // 从右向左遍历
  for (let i = cardNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cardNumber[i]);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}
```

### 5.2 手机号验证

**验证规则**:
- 手机号长度：11位数字
- 手机号格式：以"1"开头
- 手机号前缀：符合中国大陆手机号规则（13/14/15/16/17/18/19开头）

**验证算法示例**:

```typescript
interface MobileValidation {
  mobile: string;         // 手机号
  isValid: boolean;       // 验证结果
  errorCode?: string;     // 错误码
  errorMsg?: string;      // 错误提示
}

function validateMobileNumber(mobile: string): MobileValidation {
  // 1. 长度验证（11位）
  if (mobile.length !== 11) {
    return {
      mobile,
      isValid: false,
      errorCode: "MOBILE_LENGTH_ERROR",
      errorMsg: "手机号必须为11位"
    };
  }

  // 2. 字符类型验证（纯数字）
  const pattern = /^[0-9]+$/;
  if (!pattern.test(mobile)) {
    return {
      mobile,
      isValid: false,
      errorCode: "MOBILE_FORMAT_ERROR",
      errorMsg: "手机号只能包含数字"
    };
  }

  // 3. 手机号前缀验证（以1开头）
  if (!mobile.startsWith("1")) {
    return {
      mobile,
      isValid: false,
      errorCode: "MOBILE_PREFIX_ERROR",
      errorMsg: "手机号必须以1开头"
    };
  }

  // 4. 手机号前缀验证（符合中国大陆手机号规则）
  const validPrefixes = ["13", "14", "15", "16", "17", "18", "19"];
  const prefix = mobile.substring(0, 2);
  if (!validPrefixes.includes(prefix)) {
    return {
      mobile,
      isValid: false,
      errorCode: "MOBILE_INVALID_PREFIX",
      errorMsg: "手机号前缀不符合要求"
    };
  }

  // 验证通过
  return {
    mobile,
    isValid: true
  };
}
```

### 5.3 验证码验证

**验证规则**:
- 验证码长度：6位数字
- 验证码格式：纯数字
- 验证码有效期：通常5分钟内有效
- 验证码校验：调用后端接口验证

**验证算法示例**:

```typescript
interface CodeValidation {
  code: string;           // 验证码
  isValid: boolean;       // 验证结果
  errorCode?: string;     // 错误码
  errorMsg?: string;      // 错误提示
}

function validateVerificationCode(code: string): CodeValidation {
  // 1. 长度验证（6位）
  if (code.length !== 6) {
    return {
      code,
      isValid: false,
      errorCode: "CODE_LENGTH_ERROR",
      errorMsg: "验证码必须为6位"
    };
  }

  // 2. 字符类型验证（纯数字）
  const pattern = /^[0-9]+$/;
  if (!pattern.test(code)) {
    return {
      code,
      isValid: false,
      errorCode: "CODE_FORMAT_ERROR",
      errorMsg: "验证码只能包含数字"
    };
  }

  // 3. 验证码后端校验（调用接口）
  // const isValidCode = await validateSmsCode({ mobile, code });
  // if (!isValidCode) {
  //   return {
  //     code,
  //     isValid: false,
  //     errorCode: "CODE_INVALID",
  //     errorMsg: "验证码不正确或已过期"
  //   };
  // }

  // 前端格式验证通过
  return {
    code,
    isValid: true
  };
}
```

### 5.4 持卡人姓名验证

**验证规则**:
- 持卡人姓名长度：2-20位字符
- 持卡人姓名格式：中文或英文
- 持卡人姓名一致性：与身份证姓名一致（后端校验）

**验证算法示例**:

```typescript
interface AccNameValidation {
  accName: string;        // 持卡人姓名
  isValid: boolean;       // 验证结果
  errorCode?: string;     // 错误码
  errorMsg?: string;      // 错误提示
}

function validateAccName(accName: string): AccNameValidation {
  // 1. 长度验证（2-20位）
  if (accName.length < 2 || accName.length > 20) {
    return {
      accName,
      isValid: false,
      errorCode: "ACCNAME_LENGTH_ERROR",
      errorMsg: "持卡人姓名长度必须在2-20位之间"
    };
  }

  // 2. 字符类型验证（中文或英文）
  const chinesePattern = /^[一-龥]+$/;
  const englishPattern = /^[A-Za-z\s]+$/;
  if (!chinesePattern.test(accName) && !englishPattern.test(accName)) {
    return {
      accName,
      isValid: false,
      errorCode: "ACCNAME_FORMAT_ERROR",
      errorMsg: "持卡人姓名只能包含中文或英文"
    };
  }

  // 3. 持卡人姓名一致性校验（后端银行卡鉴权接口）
  // const authResult = await bankCardAuthentication({
  //   bankAccNo,
  //   accName,
  //   mobile
  // });
  // if (authResult.resultCode !== "1") {
  //   return {
  //     accName,
  //     isValid: false,
  //     errorCode: "ACCNAME_MISMATCH",
  //     errorMsg: "持卡人姓名与银行卡预留姓名不一致"
  //   };
  // }

  // 前端格式验证通过
  return {
    accName,
    isValid: true
  };
}
```

### 5.5 银行签约验证流程

**签约验证步骤**（新增银行卡场景）:

1. **发送验证码** (`normalBankSign`)
   - 参数：银行编码、银行卡号、持卡人姓名、手机号
   - 返回：验证码发送结果

2. **用户输入验证码**
   - 前端验证：验证码格式校验（6位数字）

3. **确认签约** (`bankSignCodeSubmit`)
   - 参数：银行编码、银行卡号、验证码
   - 返回：签约成功或失败

**签约验证算法示例**:

```typescript
interface BankSignResult {
  resultCode: string;     // 签约结果："1"成功，"2"失败
  resultInfo: string;     // 签约结果描述
}

async function performBankSign(
  bankCode: string,
  bankAccNo: string,
  accName: string,
  mobile: string,
  verifyCode: string
): Promise<BankSignResult> {
  // 1. 发送验证码
  const sendCodeResult = await normalBankSign({
    bankCode,
    bankAccNo,
    accName,
    mobile
  });

  if (sendCodeResult.resultCode !== "1") {
    return {
      resultCode: "2",
      resultInfo: "验证码发送失败：" + sendCodeResult.resultInfo
    };
  }

  // 2. 用户输入验证码（前端等待用户输入）

  // 3. 确认签约
  const signResult = await bankSignCodeSubmit({
    bankCode,
    bankAccNo,
    verifyCode
  });

  return signResult;
}
```

### 5.6 银行卡鉴权验证流程

**鉴权验证接口**: `bankCardAuthentication`

**鉴权参数**:
```typescript
interface BankCardAuthParams {
  bankAccNo: string;      // 银行卡号
  accName: string;        // 持卡人姓名
  mobile: string;         // 银行预留手机号
  bankCode: string;       // 银行编码
}
```

**鉴权结果**:
```typescript
interface BankCardAuthResult {
  resultCode: string;     // 鉴权结果："1"成功，"2"失败
  resultInfo: string;     // 鉴权结果描述
  authenticationStatus: string; // 鉴权状态："成功"或"失败"
}
```

**鉴权验证算法示例**:

```typescript
async function performBankCardAuthentication(
  bankAccNo: string,
  accName: string,
  mobile: string,
  bankCode: string
): Promise<BankCardAuthResult> {
  // 调用银行卡鉴权接口
  const authResult = await bankCardAuthentication({
    bankAccNo,
    accName,
    mobile,
    bankCode
  });

  // 处理鉴权结果
  if (authResult.resultCode === "1") {
    // 鉴权成功
    return {
      resultCode: "1",
      resultInfo: "银行卡鉴权成功",
      authenticationStatus: "成功"
    };
  } else {
    // 鉴权失败
    return {
      resultCode: "2",
      resultInfo: authResult.resultInfo || "银行卡鉴权失败，请检查银行卡信息是否正确",
      authenticationStatus: "失败"
    };
  }
}
```

---

## 六、身份认证验证规则

### 6.1 短信验证码验证

**验证接口**: `validateSmsCode`

**验证参数**:
```typescript
interface SmsCodeValidationParams {
  mobile: string;         // 手机号
  verifyCode: string;     // 验证码
}
```

**验证结果**:
```typescript
interface SmsCodeValidationResult {
  resultCode: string;     // 验证结果："1"成功，"2"失败
  resultInfo: string;     // 验证结果描述
}
```

**验证流程**:
1. **获取手机号列表** (`getPhoneList`)
   - 返回：用户可用手机号列表

2. **发送短信验证码** (`sendSmsCode`)
   - 参数：手机号
   - 返回：验证码发送结果

3. **用户输入验证码**
   - 前端验证：验证码格式校验（6位数字）

4. **验证短信验证码** (`validateSmsCode`)
   - 参数：手机号、验证码
   - 返回：验证成功或失败

**验证算法示例**:

```typescript
async function performSmsVerification(
  mobile: string,
  verifyCode: string
): Promise<SmsCodeValidationResult> {
  // 1. 前端格式验证
  const codeValidation = validateVerificationCode(verifyCode);
  if (!codeValidation.isValid) {
    return {
      resultCode: "2",
      resultInfo: codeValidation.errorMsg
    };
  }

  // 2. 调用后端验证接口
  const validationResult = await validateSmsCode({
    mobile,
    verifyCode
  });

  // 处理验证结果
  if (validationResult.resultCode === "1") {
    return {
      resultCode: "1",
      resultInfo: "短信验证成功"
    };
  } else {
    return {
      resultCode: "2",
      resultInfo: validationResult.resultInfo || "短信验证码不正确或已过期"
    };
  }
}
```

### 6.2 人脸识别验证

**验证接口**: `getFaceResultDistribute`

**验证流程**:
1. **获取人脸识别URL** (`getFaceUrlDistribute`)
   - 返回：人脸识别跳转URL

2. **跳转外部人脸识别页面**
   - 用户在外部页面完成人脸识别

3. **获取人脸识别结果** (`getFaceResultDistribute`)
   - 返回：人脸识别成功或失败

**验证参数**:
```typescript
interface FaceVerificationParams {
  contNo: string;         // 保单号
  edorOrderNo: string;    // 保全订单号
}
```

**验证结果**:
```typescript
interface FaceVerificationResult {
  resultCode: string;     // 验证结果："1"成功，"2"失败
  resultInfo: string;     // 验证结果描述
}
```

**验证算法示例**:

```typescript
async function performFaceVerification(
  contNo: string,
  edorOrderNo: string
): Promise<FaceVerificationResult> {
  // 1. 获取人脸识别URL
  const faceUrlResult = await getFaceUrlDistribute({
    contNo,
    edorOrderNo
  });

  if (faceUrlResult.resultCode !== "1") {
    return {
      resultCode: "2",
      resultInfo: "获取人脸识别URL失败"
    };
  }

  // 2. 跳转外部人脸识别页面
  const faceUrl = faceUrlResult.faceUrl;
  navigateToExternal(faceUrl);

  // 3. 等待用户完成人脸识别并返回

  // 4. 获取人脸识别结果
  const faceResult = await getFaceResultDistribute({
    contNo,
    edorOrderNo
  });

  // 处理验证结果
  if (faceResult.resultCode === "1") {
    return {
      resultCode: "1",
      resultInfo: "人脸识别验证成功"
    };
  } else {
    return {
      resultCode: "2",
      resultInfo: faceResult.resultInfo || "人脸识别验证失败"
    };
  }
}
```

### 6.3 组合认证验证流程

**组合认证场景**: method数组包含多个认证方式

**组合认证类型**:
- `method = ["1", "2"]`：先短信验证，后人脸识别
- `method = ["2", "1"]`：先人脸识别，后短信验证

**组合认证流程**:
1. 执行method[0]认证方式
2. 认证成功后，判断method.length
3. 如果method.length > 1，执行method[1]认证方式
4. 双重认证均成功后，提交申请

**组合认证算法示例**:

```typescript
async function performCombinedVerification(
  contNo: string,
  edorOrderNo: string,
  method: Array<string>,
  mobile: string,
  verifyCode: string
): Promise<boolean> {
  // 1. 执行method[0]认证
  const firstMethod = method[0];

  if (firstMethod === "1") {
    // 短信验证
    const smsResult = await performSmsVerification(mobile, verifyCode);
    if (smsResult.resultCode !== "1") {
      showErrorModal({ content: smsResult.resultInfo });
      return false;
    }
  } else if (firstMethod === "2") {
    // 人脸识别
    const faceResult = await performFaceVerification(contNo, edorOrderNo);
    if (faceResult.resultCode !== "1") {
      showErrorModal({ content: faceResult.resultInfo });
      return false;
    }
  }

  // 2. 判断是否需要执行method[1]认证
  if (method.length > 1) {
    const secondMethod = method[1];

    if (secondMethod === "1") {
      // 短信验证
      const smsResult = await performSmsVerification(mobile, verifyCode);
      if (smsResult.resultCode !== "1") {
        showErrorModal({ content: smsResult.resultInfo });
        return false;
      }
    } else if (secondMethod === "2") {
      // 人脸识别
      const faceResult = await performFaceVerification(contNo, edorOrderNo);
      if (faceResult.resultCode !== "1") {
        showErrorModal({ content: faceResult.resultInfo });
        return false;
      }
    }
  }

  // 3. 双重认证均成功
  return true;
}
```

---

## 七、验证错误处理

### 7.1 错误码定义

**错误码分类**:

| 错误码类别 | 错误码前缀 | 说明 |
|-----------|-----------|------|
| 保单号验证错误 | POLICY_ | 保单号格式、长度、有效性错误 |
| LB节点校验错误 | LB_ | LB节点规则校验阻断错误 |
| XQ节点校验错误 | XQ_ | XQ节点规则校验阻断、反洗钱、影像件错误 |
| 银行卡验证错误 | BANKCARD_ | 银行卡号格式、鉴权、签约错误 |
| 手机号验证错误 | MOBILE_ | 手机号格式、长度、前缀错误 |
| 验证码验证错误 | CODE_ | 验证码格式、有效性错误 |
| 持卡人姓名验证错误 | ACCNAME_ | 持卡人姓名格式、一致性错误 |
| 短信验证错误 | SMS_ | 短信验证码验证错误 |
| 人脸识别错误 | FACE_ | 人脸识别验证错误 |

**错误码详细列表**:

| 错误码 | 错误提示 | 处理建议 |
|-------|---------|---------|
| POLICY_LENGTH_ERROR | 保单号长度必须在10-20位之间 | 检查保单号长度 |
| POLICY_FORMAT_ERROR | 保单号只能包含字母和数字 | 检查保单号格式 |
| POLICY_NOT_FOUND | 保单号不存在或已失效 | 确认保单号正确性 |
| LB_BLOCKING_ERROR | 保单不符合红利领取条件 | 查看详细校验失败原因 |
| XQ_AMOUNT_MIN_ERROR | 领取金额不得低于100元 | 修改领取金额 |
| XQ_AMOUNT_MAX_ERROR | 领取金额超出可领取余额 | 修改领取金额 |
| XQ_GETTYPE_ERROR | 领取方式不符合要求 | 选择正确的领取方式 |
| XQ_RISK_EMPTY_ERROR | 请至少选择一个险种 | 选择险种 |
| XQ_ANTIMONEY_ERROR | 需补充反洗钱资料 | 跳转补充资料页 |
| XQ_CERTFILE_ERROR | 需上传身份证影像件 | 跳转影像件上传页 |
| BANKCARD_LENGTH_ERROR | 银行卡号长度必须在16-19位之间 | 检查银行卡号长度 |
| BANKCARD_FORMAT_ERROR | 银行卡号只能包含数字 | 检查银行卡号格式 |
| BANKCARD_INVALID | 银行卡号格式不正确 | 检查银行卡号正确性 |
| BANKCARD_AUTH_FAILED | 银行卡鉴权失败 | 检查银行卡信息是否正确 |
| BANKCARD_SIGN_FAILED | 银行签约失败 | 重新发送验证码签约 |
| MOBILE_LENGTH_ERROR | 手机号必须为11位 | 检查手机号长度 |
| MOBILE_FORMAT_ERROR | 手机号只能包含数字 | 检查手机号格式 |
| MOBILE_PREFIX_ERROR | 手机号必须以1开头 | 检查手机号前缀 |
| MOBILE_INVALID_PREFIX | 手机号前缀不符合要求 | 检查手机号前缀 |
| CODE_LENGTH_ERROR | 验证码必须为6位 | 检查验证码长度 |
| CODE_FORMAT_ERROR | 验证码只能包含数字 | 检查验证码格式 |
| CODE_INVALID | 验证码不正确或已过期 | 重新获取验证码 |
| ACCNAME_LENGTH_ERROR | 持卡人姓名长度必须在2-20位之间 | 检查持卡人姓名长度 |
| ACCNAME_FORMAT_ERROR | 持卡人姓名只能包含中文或英文 | 检查持卡人姓名格式 |
| ACCNAME_MISMATCH | 持卡人姓名与银行卡预留姓名不一致 | 确认持卡人姓名正确性 |
| SMS_SEND_FAILED | 短信验证码发送失败 | 重新发送验证码 |
| SMS_VALIDATE_FAILED | 短信验证码验证失败 | 重新输入验证码 |
| FACE_URL_FAILED | 获取人脸识别URL失败 | 稍后重试 |
| FACE_VALIDATE_FAILED | 人脸识别验证失败 | 重新进行人脸识别 |

### 7.2 错误提示处理

**错误提示显示方式**:
- 阻断性错误（checkStatus=0）：弹窗提示，流程终止
- 非阻断提示（checkStatus=2）：弹窗确认，允许继续
- 前端验证错误：Toast提示，立即反馈

**错误提示处理算法示例**:

```typescript
interface ErrorHandling {
  errorCode: string;      // 错误码
  errorMsg: string;       // 错误提示
  errorLevel: string;     // 错误级别："blocking"|"warning"|"info"
  handlingAction: string; // 处理方式："terminate"|"confirm"|"stay"|"navigate"
}

function handleValidationError(error: ErrorHandling): void {
  // 阻断性错误：弹窗提示，流程终止
  if (error.errorLevel === "blocking") {
    showErrorModal({
      title: "校验失败",
      content: error.errorMsg,
      onConfirm: () => {
        if (error.handlingAction === "terminate") {
          navigateBack();
        } else if (error.handlingAction === "stay") {
          stayOnCurrentPage();
        }
      }
    });
  }

  // 非阻断提示：弹窗确认，允许继续
  if (error.errorLevel === "warning") {
    showConfirmModal({
      title: "温馨提示",
      content: error.errorMsg,
      onConfirm: () => {
        if (error.handlingAction === "navigate") {
          navigateToNextPage();
        }
      },
      onCancel: () => {
        stayOnCurrentPage();
      }
    });
  }

  // 前端验证错误：Toast提示
  if (error.errorLevel === "info") {
    showToast({
      content: error.errorMsg,
      duration: 2000
    });
  }
}
```

---

## 八、引用文件

**本文件引用的其他规则文件**:
- **数据流转规则**: [data-flow.md](data-flow.md)
  - 保单号数据流转路径
  - 验证结果数据流转路径
  - 银行卡信息数据流转路径
  - 身份认证结果数据流转路径

- **路由规则**: [routing-rules.md](routing-rules.md)
  - LB节点校验结果路由（checkStatus=0或1）
  - XQ节点校验结果路由（checkStatus=0/1/2/3/4）
  - 银行卡验证结果路由
  - 身份认证结果路由（method数组解析）

**节点配置文件引用本文件**:
- [../assets/ui/policy-list-entry.md](../assets/ui/policy-list-entry.md) - LB节点规则校验算法
- [../assets/ui/info-input.md](../assets/ui/info-input.md) - XQ节点规则校验算法
- [../assets/ui/payment-info.md](../assets/ui/payment-info.md) - 银行卡验证算法
- [../assets/ui/verification.md](../assets/ui/verification.md) - 身份认证验证算法
- [../assets/ui/confirmation.md](../assets/ui/confirmation.md) - 验证结果展示
- [../assets/ui/result.md](../assets/ui/result.md) - 验证错误处理

---

## 九、验证规则与pension-application对比

### 9.1 共通验证规则

**pension-application和dividend-application共通的验证规则**:
1. 保单号格式验证（长度、字符类型）
2. 身份认证验证（短信验证码、人脸识别）
3. 前端输入验证（长度、格式、字符类型）

### 9.2 差异验证规则

**dividend-application特有的验证规则**:
1. **LB节点规则校验**（红利领取特有）
   - 保单状态校验
   - 红利余额校验（dividendBalance>=0）
   - 保单类型校验（riskType符合领取条件）
   - 黑名单校验（不在DBfilter黑名单）

2. **XQ节点规则校验**（红利领取特有）
   - 领取金额最小值校验（>=100元）
   - 领取金额最大值校验（<=红利余额+临时结息）
   - 领取方式校验（getType=2或6）
   - 险种选择校验（至少勾选一个险种）
   - 反洗钱阈值判断（checkStatus=3）
   - 影像件判断（checkStatus=4）

3. **银行卡验证规则**（红利领取银行卡领取场景特有）
   - 银行卡号验证（16-19位数字）
   - 银行卡鉴权验证（bankCardAuthentication）
   - 银行签约验证（normalBankSign → bankSignCodeSubmit）
   - 持卡人姓名一致性验证

4. **万能账户验证规则**（红利领取万能账户领取场景特有）
   - 万能账户初始费用验证
   - 万能账户转入金额验证

**pension-application特有的验证规则**:
1. 养老金领取资格验证
2. 养老金领取金额验证
3. 养老金领取方式验证

### 9.3 验证复杂度对比

| 验证类型 | pension-application | dividend-application |
|---------|---------------------|---------------------|
| 保单号验证 | 简单（格式验证） | 简单（格式验证） |
| LB节点规则校验 | 无 | 复杂（4项校验 + checkStatus判断） |
| XQ节点规则校验 | 无 | 复杂（6项校验 + 5分支判断） |
| 银行卡验证 | 无 | 复杂（银行卡号 + 鉴权 + 签约验证） |
| 身份认证验证 | 中等（短信+人脸） | 中等（短信+人脸+组合认证） |
| 整体复杂度 | 中等 | 高 |

**关键差异总结**:
- dividend-application验证规则更复杂，涉及多类别验证算法
- dividend-application有LB节点和XQ节点的特殊规则校验
- dividend-application有银行卡领取和万能账户领取两种场景的验证差异
- dividend-application有checkStatus多分支判断（5种状态）

---

## 十、变更记录

| 版本 | 更新日期 | 更新内容 | 更新人 |
|------|---------|---------|-------|
| 1.0.0 | 2026-04-23 | 初版创建，包含完整验证规则算法 | Claude Agent |

---

**文件位置**: flows/dividend-application/references/validation-rules.md

**最后更新**: 2026-04-23