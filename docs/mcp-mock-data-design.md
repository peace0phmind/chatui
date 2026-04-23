# MCP Mock接口数据设计文档

## 接口列表与Mock数据需求

根据红利领取流程，需要mock以下MCP接口：

---

## 1. edorPolicyDetails - 险种列表查询

**调用时机：** InfoInputForm初始化
**调用参数：**
```json
{
  "edorType": "DB",
  "contNo": "保单号（URL参数）"
}
```

**需要返回的Mock数据：**
```json
{
  "success": true,
  "data": {
    "riskInfoList": [
      {
        "riskCode": "001",
        "riskName": "寿险A款",
        "riskType": "1",
        "liveGetMoney": "1000.00",
        "tempInterest": "50.00",
        "maxGetMoney": "1050.00",
        "appFlag": "1",
        "invaliDate": "",
        "accNoType": "004",
        "transferPremiumRatio": "0.05"
      },
      {
        "riskCode": "002",
        "riskName": "万能险B款",
        "riskType": "4",
        "liveGetMoney": "2000.00",
        "tempInterest": "100.00",
        "maxGetMoney": "2100.00",
        "appFlag": "1",
        "invaliDate": "",
        "accNoType": "004",
        "transferPremiumRatio": "0.03"
      },
      {
        "riskCode": "003",
        "riskName": "年金险C款",
        "riskType": "2",
        "liveGetMoney": "1500.00",
        "tempInterest": "75.00",
        "maxGetMoney": "1575.00",
        "appFlag": "1",
        "invaliDate": "",
        "accNoType": "004",
        "transferPremiumRatio": ""
      }
    ]
  }
}
```

**字段说明：**
- `riskType: "4"` 表示万能险，会触发"万能账户领取"选项显示
- `appFlag: "1"` 且 `invaliDate: ""` 表示有效险种
- `maxGetMoney = liveGetMoney + tempInterest`

---

## 2. endorRuleCheck - 规则校验（XQ节点）

**调用时机：** InfoInputForm点击"确认"按钮
**调用参数：**
```json
{
  "edorType": "DB",
  "contNo": "保单号",
  "checkPosition": "XQ",
  "riskInfoList": [
    { "riskCode": "001", "liveGetMoney": "500.00" }
  ],
  "sumGetMoney": "500.00",
  "getType": "2"  // "2"银行卡领取，"6"万能账户领取
}
```

**需要返回的Mock数据：**
```json
{
  "success": true,
  "data": {
    "checkStatus": "1",  // "1"校验通过
    "edorOrderNo": "EDOR202604230001",  // 保全订单号（重要！）
    "message": "校验通过"
  }
}
```

**关键字段：**
- `checkStatus: "1"` 必须为"1"才能继续流程
- `edorOrderNo` 后续所有接口都需要这个订单号

---

## 3. existBankInfoList - 查询已有银行卡

**调用时机：** BankInfoForm初始化（仅getType=2银行卡领取场景）
**调用参数：**
```json
{
  "businessType": 1  // 1普通保单，2个养保单
}
```

**需要返回的Mock数据：**
```json
{
  "success": true,
  "data": [
    {
      "bankCode": "001",
      "bankName": "中国工商银行",
      "custAct": "6222021234567890",
      "custName": "张三",
      "mobile": "13812345678",
      "isSign": "1",
      "isAuth": "1"
    },
    {
      "bankCode": "002",
      "bankName": "中国建设银行",
      "custAct": "6227001234567890",
      "custName": "张三",
      "mobile": "13812345678",
      "isSign": "0",
      "isAuth": "0"
    }
  ]
}
```

**字段说明：**
- 返回数组（多张银行卡）
- `custAct` 银行卡号（前端会slice(-4)显示后4位）
- 第一张银行卡会自动填充到表单

---

## 4. saveEdorApplyData - 保存银行卡信息

**调用时机：** BankInfoForm点击"下一步"
**调用参数：**
```json
{
  "edorOrderNo": "EDOR202604230001",
  "saveType": "2",  // 固定为"2"
  "bankInfo": {
    "bankCode": "001",
    "bankName": "中国工商银行",
    "bankAccNo": "6222021234567890",
    "accName": "张三",
    "bankMobile": "13812345678"
  }
}
```

**需要返回的Mock数据：**
```json
{
  "success": true,
  "data": {
    "saveStatus": "1",
    "message": "保存成功"
  }
}
```

---

## 5. queryEdorApplyData - 查询申请数据

**调用时机：** ConfirmationForm初始化
**调用参数：**
```json
{
  "edorOrderNo": "EDOR202604230001"
}
```

**需要返回的Mock数据（银行卡领取）：**
```json
{
  "success": true,
  "data": {
    "sumGetMoney": "500.00",
    "getType": "2",
    "bankInfo": {
      "bankName": "中国工商银行",
      "bankAccNo": "6222**********7890"  // 脱敏显示
    },
    "riskInfoList": [
      { "riskName": "寿险A款", "liveGetMoney": "500.00" }
    ],
    "edorOrderNo": "EDOR202604230001",
    "contNo": "保单号"
  }
}
```

**万能账户领取（getType=6）的Mock数据：**
```json
{
  "success": true,
  "data": {
    "sumGetMoney": "500.00",
    "getType": "6",
    "bankInfo": null,  // 无银行卡信息
    "riskInfoList": [
      { "riskName": "万能险B款", "liveGetMoney": "500.00" }
    ],
    "initMoney": "15.00",  // 万能账户初始费用
    "omnipotentMoney": "485.00",  // 转入金额
    "edorOrderNo": "EDOR202604230001",
    "contNo": "保单号"
  }
}
```

---

## 6. getMultRiskEdorAuth - 获取认证方式

**调用时机：** VerificationForm初始化
**调用参数：**
```json
{
  "edorType": "DB",
  "contNo": "保单号"
}
```

**需要返回的Mock数据：**
```json
{
  "success": true,
  "data": {
    "method": ["1"],  // ["1"]短信验证，["2"]人脸识别，["4"]无需认证
    "authId": "AUTH202604230001"
  }
}
```

**认证方式说明：**
- `["1"]` 短信验证 → 显示手机号选择和验证码输入
- `["2"]` 人脸识别 → 显示"开始人脸识别"按钮
- `["4"]` 无需认证 → 直接显示"提交申请"按钮

---

## 7. getPhoneList - 获取手机号列表

**调用时机：** VerificationForm初始化（仅method[0]="1"短信验证场景）
**调用参数：**
```json
{}
```

**需要返回的Mock数据：**
```json
{
  "success": true,
  "data": {
    "phoneList": [
      { "phone": "138****5678" },  // 脱敏显示
      { "phone": "139****1234" }
    ]
  }
}
```

---

## 8. edorSubmit - 提交申请

**调用时机：** VerificationForm点击"提交申请"
**调用参数：**
```json
{
  "edorOrderNo": "EDOR202604230001",
  "authMethod": "sms"  // "sms"短信，"face"人脸
}
```

**需要返回的Mock数据（申请成功）：**
```json
{
  "success": true,
  "data": {
    "edorStatus": "0",  // "0"无需审批，"1"发放，"2"等待审批
    "edorAcceptNo": "ACCEPT202604230001",  // 保全受理号
    "edorStatusDesc": [
      "申请提交成功",
      "无需审批，系统自动处理",
      "预计1-5个工作日内到账"
    ],
    "getType": "2"
  }
}
```

**万能账户领取成功的Mock数据：**
```json
{
  "success": true,
  "data": {
    "edorStatus": "0",
    "edorAcceptNo": "ACCEPT202604230001",
    "edorStatusDesc": [
      "申请提交成功",
      "转入万能账户成功",
      "实时生效"
    ],
    "getType": "6"
  }
}
```

**申请失败的Mock数据：**
```json
{
  "success": true,
  "data": {
    "edorStatus": "3",  // 失败状态
    "edorAcceptNo": "",
    "edorStatusDesc": [
      "申请提交失败",
      "保单状态异常，无法办理红利领取"
    ],
    "getType": "2"
  }
}
```

---

## 流程测试建议

### 测试场景1：银行卡领取完整流程

**步骤：**
1. 用户输入"领红利" → InfoInputForm渲染
2. InfoInputForm初始化 → 调用`edorPolicyDetails`返回3个险种（含万能险）
3. 用户勾选险种、输入金额、选择"银行卡领取" → 点击"确认"
4. 调用`endorRuleCheck(XQ)` → 返回edorOrderNo
5. 跳转BankInfoForm → 初始化调用`existBankInfoList`返回银行卡列表
6. 用户选择银行卡 → 点击"下一步"
7. 调用`saveEdorApplyData(2)` → 保存成功
8. 跳转ConfirmationForm → 初始化调用`queryEdorApplyData`回显数据
9. 用户确认 → 点击"确认"
10. 跳转VerificationForm → 初始化调用`getMultRiskEdorAuth` + `getPhoneList`
11. 用户选择手机号、输入验证码 → 点击"提交申请"
12. 调用`edorSubmit` → 返回申请成功
13. 跳转ResultPage → 显示申请成功信息

---

### 测试场景2：万能账户领取流程

**步骤：**
1. 用户输入"领红利"
2. InfoInputForm显示 → 用户勾选万能险，选择"万能账户领取"
3. 点击"确认" → 调用`endorRuleCheck(XQ)`返回edorOrderNo
4. 跳转ConfirmationForm（跳过BankInfoForm）
5. 用户确认 → 跳转VerificationForm
6. 提交申请 → ResultPage显示"转入万能账户成功"

---

### 测试场景3：申请失败流程

**修改Mock数据：**
- `edorSubmit`返回失败状态（edorStatus="3"）
- ResultPage显示失败信息和错误提示

---

## Mock服务器实现建议

### 方案A：静态JSON文件（推荐）

创建以下JSON文件：
```
mock/
├── edorPolicyDetails.json
├── endorRuleCheck.json
├── existBankInfoList.json
├── saveEdorApplyData.json
├── queryEdorApplyData_bank.json  // 银行卡领取
├── queryEdorApplyData_universal.json  // 万能账户领取
├── getMultRiskEdorAuth_sms.json  // 短信验证
├── getMultRiskEdorAuth_face.json  // 人脸识别
├── getPhoneList.json
├── edorSubmit_success.json  // 成功
└── edorSubmit_fail.json  // 失败
```

---

### 方案B：动态Mock API

根据interfaceName和params动态返回数据：

```javascript
// Mock MCP server endpoint
app.post('/mcp', (req, res) => {
  const { name, arguments: params } = req.body.params;
  
  switch (name) {
    case 'edorPolicyDetails':
      return res.json(mockEdorPolicyDetails(params.contNo));
    case 'endorRuleCheck':
      return res.json(mockEndorRuleCheck(params));
    // ... 其他接口
  }
});
```

---

## 关键数据流转说明

### 数据依赖关系

```
edorPolicyDetails返回 → riskInfoList（险种列表）
  ↓ 用户选择险种和金额
endorRuleCheck返回 → edorOrderNo（保全订单号）
  ↓ 全流程核心标识
existBankInfoList返回 → bankList（银行卡列表）
  ↓ 用户选择银行卡
saveEdorApplyData返回 → 保存确认
  ↓ 银行卡信息保存成功
queryEdorApplyData返回 → sumGetMoney, bankInfo, riskInfoList（回显数据）
  ↓ 信息确认
getMultRiskEdorAuth返回 → method（认证方式）
  ↓ 选择认证方式
getPhoneList返回 → phoneList（手机号列表）
  ↓ 短信验证
edorSubmit返回 → edorStatus, edorStatusDesc（申请结果）
  ↓ ResultPage显示
```

---

## Mock数据配置文件示例

```json
{
  "interfaceName": "edorPolicyDetails",
  "mockData": {
    "success": true,
    "data": {
      "riskInfoList": [...]
    }
  }
}
```

---

**文档创建时间：** 2026-04-23
**用途：** 配合前端界面流转的Mock MCP接口数据设计