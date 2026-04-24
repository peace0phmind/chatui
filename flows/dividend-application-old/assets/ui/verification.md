# 身份识别节点

## 节点信息

- **节点ID**: `verification`
- **节点名称**: 身份识别
- **组件名称**: `VerificationForm`
- **执行顺序**: 第5个节点
- **触发条件**: 从 `confirmation` 节点（信息确认页）路由
- **前置节点**: confirmation（信息确认节点）
- **后置节点**: result（申请结果节点）

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|----------|------|
| `edorOrderNo` | string | 是 | 非空字符串 | 申请订单号（从confirmation节点传递） |
| `method` | array | 是 | 非空数组，元素值为"1"、"2"、"1_2"、"2_1"、"4" | 认证方式列表 |
| `method[0]` | string | 是 | 枚举值："1"、"2"、"1_2"、"2_1"、"4" | 主要认证方式 |
| `method[1]` | string | 条件必填 | 枚举值："1"、"2" | 次要认证方式（组合认证时存在） |
| `phoneList` | array | 条件必填 | 非空数组（method包含"1"或"1_2"或"2_1"时必填） | 手机号列表（短信验证场景） |
| `phoneList[].phoneNo` | string | 是 | 手机号格式 | 手机号码 |
| `phoneList[].isMain` | boolean | 是 | true/false | 是否主手机号 |
| `smsCode` | string | 条件必填 | 6位数字（短信验证场景时必填） | 短信验证码 |
| `smsValidated` | boolean | 条件必填 | true（短信验证成功后） | 短信验证成功标识 |
| `faceUrl` | string | 条件必填 | 非空URL（人脸识别场景时必填） | 人脸识别URL |
| `faceResult` | object | 条件必填 | 非空对象（人脸识别完成后） | 人脸识别结果 |
| `faceResult.success` | boolean | 是 | true/false | 人脸识别是否成功 |
| `faceResult.score` | number | 是 | ≥ 0 | 人脸识别得分 |
| `iseeBiz` | string | 是 | 非空字符串 | 可回溯码（提交申请前获取） |
| `edorStatus` | string | 是 | 枚举值："success"、"failed" | 申请提交状态 |
| `resultInfo` | object | 是 | 非空对象（提交申请后） | 申请结果信息 |
| `resultInfo.resultCode` | string | 是 | 枚举值："1"、"2" | 申请结果代码："1"-成功，"2"-失败 |
| `resultInfo.resultMsg` | string | 是 | 非空字符串 | 申请结果消息 |

## 派生字段

**无派生字段**: 此节点不涉及数据派生计算

## 节点规则

### 认证方式分支规则

#### 认证方式获取

**触发时机**: 节点加载时

**流程步骤**:
1. 调用 `getMultRiskEdorAuth` 接口
2. 传入 `edorOrderNo` 参数
3. 获取认证方式列表 `method`
4. 根据 `method[0]` 决定主要认证流程

**认证方式枚举值**:
- `"1"`: 短信验证
- `"2"`: 人脸识别
- `"1_2"`: 组合认证（先短信后人脸）
- `"2_1"`: 组合认证（先人脸后短信）
- `"4"`: 无需识别

#### 认证方式执行流程

##### 短信验证流程（method[0]="1"）

**流程步骤**:
1. 调用 `getPhoneList` 接口，获取手机号列表
2. 展示 SMSVerify 组件
3. 用户选择手机号并请求验证码
4. 调用 `sendSmsCode` 接口，发送验证码
5. 用户输入验证码
6. 调用 `validateSmsCode` 接口，验证验证码
7. 设置 `smsValidated=true`
8. **如果** `method[1]="2"`，**路由到** 人脸识别流程
9. **否则** 调用 `handleSubmit`，提交申请

##### 人脸识别流程（method[0]="2"）

**流程步骤**:
1. 展示 FaceVerify 组件
2. 调用 `getFaceUrlDistribute` 接口，获取人脸识别URL
3. 用户跳转外部人脸识别页面
4. 完成人脸识别
5. 调用 `getFaceResultDistribute` 接口，获取人脸识别结果
6. 设置 `faceResult={success: true, score: score}`
7. **如果** `method[1]="1"`，**路由到** 短信验证流程
8. **否则** 调用 `handleSubmit`，提交申请

##### 组合认证流程（先短信后人脸，method="1_2"）

**流程步骤**:
1. 执行短信验证流程（SMSVerify）
2. 短信验证成功（smsValidated=true）
3. 执行人脸识别流程（FaceVerify）
4. 人脸识别成功（faceResult.success=true）
5. 调用 `handleSubmit`，提交申请

**双重验证规则**:
- 短信验证和人脸识别都需成功
- 按顺序执行：短信 → 人脸
- 任一验证失败，不允许提交申请

##### 组合认证流程（先人脸后短信，method="2_1"）

**流程步骤**:
1. 执行人脸识别流程（FaceVerify）
2. 人脸识别成功（faceResult.success=true）
3. 执行短信验证流程（SMSVerify）
4. 短信验证成功（smsValidated=true）
5. 调用 `handleSubmit`，提交申请

**双重验证规则**:
- 人脸识别和短信验证都需成功
- 按顺序执行：人脸 → 短信
- 任一验证失败，不允许提交申请

##### 无需识别流程（method[0]="4"）

**流程步骤**:
1. 不执行身份认证步骤
2. 直接调用 `handleSubmit`，提交申请

### 提交申请流程

**触发条件**: 身份认证完成（根据method规则）

**流程步骤**:
1. 获取可回溯码
   - 调用 `getIseeBiz` 接口
   - 获取 `iseeBiz`（可回溯码）
2. 提交申请
   - 调用 `edorSubmit` 接口
   - 传入 `edorOrderNo`、`iseeBiz`、认证结果参数
3. 处理提交结果
   - **如果** `resultCode="1"`，申请成功
     - 设置 `edorStatus="success"`
     - 设置 `resultInfo`
     - **路由到** `result` 节点（申请结果页）
   - **如果** `resultCode="2"`，申请失败
     - 设置 `edorStatus="failed"`
     - 设置 `resultInfo`
     - **路由到** `result` 节点（申请结果页）

## 验证规则

### 短信验证码验证

**验证场景**: method包含"1"、"1_2"、"2_1"时

**验证内容**:
- 验证码格式：6位数字
- 验证码非空
- 验证码正确性（调用validateSmsCode接口验证）

**验证失败提示**:
- 验证码格式错误："请输入6位数字验证码"
- 验证码为空："请输入验证码"
- 验证码错误："验证码错误，请重新输入"

**详细验证规则**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "短信验证码验证"

### 人脸识别结果验证

**验证场景**: method包含"2"、"1_2"、"2_1"时

**验证内容**:
- 人脸识别结果存在
- faceResult.success=true
- 人脸识别得分有效

**验证失败提示**:
- 人脸识别未完成："请完成人脸识别"
- 人脸识别失败："人脸识别失败，请重新识别"
- 人脸识别得分过低："人脸识别得分过低，请重新识别"

**详细验证规则**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "人脸识别结果验证"

### 认证方式完整性验证

**验证内容**:
- method数组非空
- method[0]有效（枚举值："1"、"2"、"1_2"、"2_1"、"4"）
- 组合认证时method[1]有效

**详细验证规则**: 见 [../../references/validation-rules.md](../../references/validation-rules.md) → "认证方式完整性验证"

## 下一步路由

### 认证流程路由

**路由决策**: 根据method[0]判断

#### method[0]="1"（短信验证）

**路由流程**:
- 短信验证成功
- **如果** method[1]="2"，**路由到** 人脸识别流程（FaceVerify组件）
- **否则** **路由到** 提交申请流程（handleSubmit）

#### method[0]="2"（人脸识别）

**路由流程**:
- 人脸识别成功
- **如果** method[1]="1"，**路由到** 短信验证流程（SMSVerify组件）
- **否则** **路由到** 提交申请流程（handleSubmit）

#### method="1_2"（组合认证：先短信后人脸）

**路由流程**:
- SMSVerify组件 → 短信验证成功
- **路由到** FaceVerify组件
- 人脸识别成功
- **路由到** 提交申请流程（handleSubmit）

#### method="2_1"（组合认证：先人脸后短信）

**路由流程**:
- FaceVerify组件 → 人脸识别成功
- **路由到** SMSVerify组件
- 短信验证成功
- **路由到** 提交申请流程（handleSubmit）

#### method[0]="4"（无需识别）

**路由流程**:
- 无身份认证步骤
- 直接 **路由到** 提交申请流程（handleSubmit）

### 提交申请结果路由

**路由决策**: 根据resultCode判断

#### 申请成功（resultCode="1"）

**路由目标**:
- **路由到** `result` 节点（申请结果页）
- 传递 `edorStatus="success"`、`resultInfo`

#### 申请失败（resultCode="2"）

**路由目标**:
- **路由到** `result` 节点（申请结果页）
- 传递 `edorStatus="failed"`、`resultInfo`

**详细路由规则**: 见 [../../references/routing-rules.md](../../references/routing-rules.md) → "身份识别节点路由"

## API接口列表

> 本节点采用详细文档格式描述API接口，每个接口单独章节说明，信息更完整。

### getMultRiskEdorAuth

**接口名称**: 获取认证方式

**接口路径**: `/api/dividend-application/getMultRiskEdorAuth`

**请求参数**:
```json
{
  "edorOrderNo": "string"
}
```

**响应数据**:
```json
{
  "method": ["string"]
}
```

**method枚举值**:
- `"1"`: 短信验证
- `"2"`: 人脸识别
- `"1_2"`: 组合认证（先短信后人脸）
- `"2_1"`: 组合认证（先人脸后短信）
- `"4"`: 无需识别

**接口调用时机**:
- 节点加载时调用
- 获取身份认证方式列表

**接口说明**:
- 根据申请订单号查询认证方式
- method数组决定认证流程分支

### getPhoneList

**接口名称**: 获取手机号列表

**接口路径**: `/api/dividend-application/getPhoneList`

**请求参数**:
```json
{
  "edorOrderNo": "string"
}
```

**响应数据**:
```json
{
  "phoneList": [
    {
      "phoneNo": "string",
      "isMain": "boolean"
    }
  ]
}
```

**接口调用时机**:
- 短信验证场景（method包含"1"）
- SMSVerify组件加载时

**接口说明**:
- 获取用户绑定的手机号列表
- 用于短信验证码发送

### sendSmsCode

**接口名称**: 发送短信验证码

**接口路径**: `/api/dividend-application/sendSmsCode`

**请求参数**:
```json
{
  "edorOrderNo": "string",
  "phoneNo": "string"
}
```

**响应数据**:
```json
{
  "success": "boolean",
  "message": "string"
}
```

**接口调用时机**:
- 用户选择手机号后点击"获取验证码"按钮

**接口说明**:
- 向指定手机号发送验证码
- 验证码有效期5分钟

### validateSmsCode

**接口名称**: 验证短信验证码

**接口路径**: `/api/dividend-application/validateSmsCode`

**请求参数**:
```json
{
  "edorOrderNo": "string",
  "phoneNo": "string",
  "smsCode": "string"
}
```

**响应数据**:
```json
{
  "success": "boolean",
  "message": "string"
}
```

**接口调用时机**:
- 用户输入验证码后点击"验证"按钮

**接口说明**:
- 验证用户输入的验证码是否正确
- 验证成功设置smsValidated=true

### getFaceUrlDistribute

**接口名称**: 获取人脸识别URL

**接口路径**: `/api/dividend-application/getFaceUrlDistribute`

**请求参数**:
```json
{
  "edorOrderNo": "string"
}
```

**响应数据**:
```json
{
  "faceUrl": "string"
}
```

**接口调用时机**:
- 人脸识别场景（method包含"2"）
- FaceVerify组件加载时

**接口说明**:
- 获取外部人脸识别系统URL
- 用户跳转至该URL进行人脸识别

### getFaceResultDistribute

**接口名称**: 获取人脸识别结果

**接口路径**: `/api/dividend-application/getFaceResultDistribute`

**请求参数**:
```json
{
  "edorOrderNo": "string"
}
```

**响应数据**:
```json
{
  "success": "boolean",
  "score": "number"
}
```

**接口调用时机**:
- 用户完成人脸识别后返回

**接口说明**:
- 查询人脸识别系统返回的结果
- success=true表示识别成功
- score表示识别得分

### getIseeBiz

**接口名称**: 获取可回溯码

**接口路径**: `/api/dividend-application/getIseeBiz`

**请求参数**:
```json
{
  "edorOrderNo": "string"
}
```

**响应数据**:
```json
{
  "iseeBiz": "string"
}
```

**接口调用时机**:
- 身份认证完成后，提交申请前

**接口说明**:
- 生成可回溯码（用于监管合规）
- 提交申请时需传入此码

### edorSubmit

**接口名称**: 提交申请

**接口路径**: `/api/dividend-application/edorSubmit`

**请求参数**:
```json
{
  "edorOrderNo": "string",
  "iseeBiz": "string",
  "smsValidated": "boolean",
  "faceResult": {
    "success": "boolean",
    "score": "number"
  }
}
```

**响应数据**:
```json
{
  "resultCode": "string",
  "resultMsg": "string"
}
```

**resultCode枚举值**:
- `"1"`: 申请成功
- `"2"`: 申请失败

**接口调用时机**:
- 身份认证完成后（根据method规则）

**接口说明**:
- 提交分红领取申请
- 根据resultCode判断申请结果
- 返回结果信息用于result页面展示

## 用户界面提示

### 认证方式提示

**标题提示**:
- "身份识别"
- "请完成身份认证流程"

**认证方式说明**:
- 短信验证："将通过短信验证码验证您的身份"
- 人脸识别："将通过人脸识别验证您的身份"
- 组合认证："需完成短信验证和人脸识别双重认证"
- 无需识别："无需身份认证，可直接提交申请"

### 短信验证提示

**手机号选择提示**:
- "请选择验证手机号"
- "验证码将发送至您选择的手机号"

**获取验证码提示**:
- "点击'获取验证码'按钮"
- "验证码将在5分钟内有效"

**输入验证码提示**:
- "请输入6位数字验证码"
- "验证码错误可重新获取"

**验证成功提示**:
- "短信验证成功"
- "请继续完成后续认证流程"（组合认证）

### 人脸识别提示

**人脸识别说明**:
- "点击'开始人脸识别'按钮"
- "将跳转至人脸识别页面"

**人脸识别流程提示**:
- "请在人脸识别页面按照提示操作"
- "完成识别后将自动返回"

**人脸识别成功提示**:
- "人脸识别成功"
- "识别得分：{score}"
- "请继续完成后续认证流程"（组合认证）

**人脸识别失败提示**:
- "人脸识别失败"
- "请重新进行人脸识别"

### 提交申请提示

**提交前提示**:
- "身份认证已完成"
- "正在提交申请..."

**提交成功提示**:
- "申请提交成功"
- "正在跳转至结果页面..."

**提交失败提示**:
- "申请提交失败"
- "失败原因：{resultMsg}"
- "将跳转至结果页面查看详情"

### 认证失败提示

**短信验证失败提示**:
- "验证码错误，请重新输入"
- "验证码已过期，请重新获取"

**人脸识别失败提示**:
- "人脸识别失败，请重新识别"
- "人脸识别超时，请重新开始"

**组合认证失败提示**:
- "认证流程未完成"
- "请完成所有认证步骤后再提交"

## 实现要点

### 前端实现要点

**认证方式判断**:
- 调用 getMultRiskEdorAuth 接口获取method
- 根据 method[0] 决定主要认证流程
- 根据 method[1] 判断是否组合认证

**SMSVerify组件实现**:
- 调用 getPhoneList 接口获取手机号列表
- 展示手机号选择列表（标识主手机号）
- 提供"获取验证码"按钮
- 调用 sendSmsCode 接口发送验证码
- 提供验证码输入框（6位数字）
- 调用 validateSmsCode 接口验证验证码
- 验证成功设置 smsValidated=true

**FaceVerify组件实现**:
- 调用 getFaceUrlDistribute 接口获取人脸识别URL
- 提供"开始人脸识别"按钮
- 跳转外部人脸识别页面（使用faceUrl）
- 用户完成识别后返回
- 调用 getFaceResultDistribute 接口获取结果
- 设置 faceResult={success, score}

**组合认证流程控制**:
- method="1_2": SMSVerify → FaceVerify
- method="2_1": FaceVerify → SMSVerify
- 按顺序展示认证组件
- 双重验证都成功后允许提交

**handleSubmit提交申请**:
- 获取可回溯码（调用getIseeBiz）
- 提交申请（调用edorSubmit）
- 根据resultCode判断结果
- 设置 edorStatus 和 resultInfo
- 路由到 result 节点

**认证状态管理**:
- smsValidated: 短信验证成功标识
- faceResult: 人脸识别结果对象
- 双重验证时需两者都成功

**错误处理**:
- 验证码错误：显示错误提示，允许重新输入
- 人脸识别失败：显示失败提示，允许重新识别
- 提交申请失败：记录失败信息，路由到result页面

### 后端实现要点

**getMultRiskEdorAuth接口**:
- 查询申请订单的认证方式配置
- 返回method数组
- method数组决定认证流程

**getPhoneList接口**:
- 查询用户绑定的手机号列表
- 标识主手机号（isMain=true）
- 返回手机号列表

**sendSmsCode接口**:
- 生成6位数字验证码
- 发送短信验证码至指定手机号
- 记录验证码和发送时间
- 验证码有效期5分钟

**validateSmsCode接口**:
- 验证用户输入的验证码
- 检查验证码是否正确
- 检查验证码是否过期（5分钟内）
- 返回验证结果

**getFaceUrlDistribute接口**:
- 调用外部人脸识别系统
- 生成人脸识别URL
- 返回faceUrl供前端跳转

**getFaceResultDistribute接口**:
- 查询人脸识别系统返回的结果
- 返回识别成功状态和得分
- 记录识别结果

**getIseeBiz接口**:
- 生成可回溯码（监管合规要求）
- 记录可回溯码与申请订单关联
- 返回iseeBiz

**edorSubmit接口**:
- 接收申请订单号、可回溯码、认证结果
- 提交分红领取申请至核心系统
- 返回申请结果（resultCode、resultMsg）
- resultCode="1": 申请成功
- resultCode="2": 申请失败

**数据验证**:
- 验证认证方式有效性（method枚举值）
- 验证短信验证码正确性
- 验证人脸识别结果有效性
- 验证可回溯码存在

## 测试要点

### 正常流程测试

**测试场景 1**: 短信验证流程（method="1"）

- 进入verification节点
- 调用getMultRiskEdorAuth，返回method=["1"]
- 展示SMSVerify组件
- 调用getPhoneList，获取手机号列表
- 用户选择手机号，点击"获取验证码"
- 调用sendSmsCode，发送验证码
- 用户输入验证码，点击"验证"
- 调用validateSmsCode，验证成功
- smsValidated=true
- 调用handleSubmit
- 调用getIseeBiz，获取可回溯码
- 调用edorSubmit，返回resultCode="1"
- 路由到result节点

**测试场景 2**: 人脸识别流程（method="2"）

- 进入verification节点
- 调用getMultRiskEdorAuth，返回method=["2"]
- 展示FaceVerify组件
- 调用getFaceUrlDistribute，获取人脸识别URL
- 用户点击"开始人脸识别"，跳转外部页面
- 完成人脸识别，返回
- 调用getFaceResultDistribute，返回success=true, score=85
- faceResult={success: true, score: 85}
- 调用handleSubmit
- 调用getIseeBiz，获取可回溯码
- 调用edorSubmit，返回resultCode="1"
- 路由到result节点

**测试场景 3**: 组合认证流程（先短信后人脸，method="1_2"）

- 进入verification节点
- 调用getMultRiskEdorAuth，返回method=["1_2"]
- 展示SMSVerify组件
- 完成短信验证，smsValidated=true
- 展示FaceVerify组件
- 完成人脸识别，faceResult={success: true, score: 90}
- 调用handleSubmit
- 调用getIseeBiz，获取可回溯码
- 调用edorSubmit，返回resultCode="1"
- 路由到result节点

**测试场景 4**: 组合认证流程（先人脸后短信，method="2_1"）

- 进入verification节点
- 调用getMultRiskEdorAuth，返回method=["2_1"]
- 展示FaceVerify组件
- 完成人脸识别，faceResult={success: true, score: 88}
- 展示SMSVerify组件
- 完成短信验证，smsValidated=true
- 调用handleSubmit
- 调用getIseeBiz，获取可回溯码
- 调用edorSubmit，返回resultCode="1"
- 路由到result节点

**测试场景 5**: 无需识别流程（method="4"）

- 进入verification节点
- 调用getMultRiskEdorAuth，返回method=["4"]
- 无身份认证步骤
- 直接调用handleSubmit
- 调用getIseeBiz，获取可回溯码
- 调用edorSubmit，返回resultCode="1"
- 路由到result节点

### 边界值测试

**测试场景 6**: 短信验证码错误

- 进入短信验证流程
- 用户输入错误验证码（如"123456"，正确为"654321"）
- 调用validateSmsCode，返回success=false
- 显示错误提示："验证码错误，请重新输入"
- 允许重新输入验证码

**测试场景 7**: 短信验证码过期

- 进入短信验证流程
- 获取验证码后等待6分钟（超过5分钟有效期）
- 用户输入验证码
- 调用validateSmsCode，返回success=false
- 显示错误提示："验证码已过期，请重新获取"
- 允许重新获取验证码

**测试场景 8**: 人脸识别失败

- 进入人脸识别流程
- 用户完成人脸识别
- 调用getFaceResultDistribute，返回success=false
- 显示失败提示："人脸识别失败，请重新识别"
- 允许重新进行人脸识别

**测试场景 9**: 人脸识别得分过低

- 进入人脸识别流程
- 用户完成人脸识别
- 调用getFaceResultDistribute，返回success=true, score=30（得分过低）
- 显示提示："人脸识别得分过低，请重新识别"
- 允许重新进行人脸识别

**测试场景 10**: 组合认证部分失败

- 进入组合认证流程（method="1_2"）
- 完成短信验证，smsValidated=true
- 进入人脸识别，faceResult={success: false}
- 双重验证未完成，不允许提交申请
- 显示提示："请完成所有认证步骤后再提交"

### 错误场景测试

**测试场景 11**: 提交申请失败

- 完成身份认证流程
- 调用handleSubmit
- 调用getIseeBiz，获取可回溯码
- 调用edorSubmit，返回resultCode="2", resultMsg="系统异常"
- 设置edorStatus="failed", resultInfo
- 路由到result节点（显示失败信息）

**测试场景 12**: 认证方式获取失败

- 进入verification节点
- 调用getMultRiskEdorAuth，返回错误
- 显示错误提示："无法获取认证方式"
- 不允许继续流程

**测试场景 13**: 手机号列表获取失败

- 进入短信验证流程
- 调用getPhoneList，返回错误
- 显示错误提示："无法获取手机号列表"
- 不允许继续短信验证

**测试场景 14**: 可回溯码获取失败

- 完成身份认证流程
- 调用handleSubmit
- 调用getIseeBiz，返回错误
- 显示错误提示："无法获取可回溯码"
- 不允许提交申请

## 注意事项

### 关键 Gotchas

1. **认证方式分支判断**:
   - 根据 method[0] 决定主要认证流程
   - 根据 method[1] 判断是否组合认证
   - **不要** 混淆认证方式执行顺序

2. **组合认证执行顺序**:
   - method="1_2": 短信 → 人脸
   - method="2_1": 人脸 → 短信
   - **不要** 随意改变认证顺序

3. **双重验证完整性**:
   - 组合认证需两者都成功才能提交
   - **不要** 允许部分验证成功就提交申请

4. **短信验证码有效期**:
   - 验证码有效期5分钟
   - **不要** 允许过期验证码通过验证

5. **人脸识别结果验证**:
   - 不仅检查success=true，还需检查得分有效性
   - **不要** 忽略人脸识别得分（得分过低需重新识别）

6. **可回溯码获取时机**:
   - 身份认证完成后，提交申请前获取
   - **不要** 在认证过程中提前获取（可能过期）

7. **提交申请结果处理**:
   - resultCode="1"和resultCode="2"都路由到result节点
   - **不要** resultCode="2"时停留在verification节点

8. **认证失败重试**:
   - 短信验证失败允许重新输入或重新获取
   - 人脸识别失败允许重新识别
   - **不要** 认证失败后不允许重试

9. **method数组验证**:
   - 验证method数组非空
   - 验证method[0]有效枚举值
   - **不要** 假设method一定有效（可能出现异常值）

10. **手机号列表展示**:
    - 标识主手机号（isMain=true）
    - **不要** 隐藏主手机号标识（用户可能优先选择主手机号）

11. **人脸识别外部跳转**:
    - 跳转至外部人脸识别页面（faceUrl）
    - 完成识别后需返回并查询结果
    - **不要** 假设用户一定能完成识别（可能超时或放弃）

12. **API调用顺序**:
    - 按流程步骤顺序调用API接口
    - **不要** 跳过必要接口（如getIseeBiz）

13. **认证状态管理**:
    - smsValidated和faceResult需准确记录
    - **不要** 混淆认证状态（可能导致重复认证或跳过认证）

14. **提交申请参数完整性**:
    - edorSubmit需传入完整参数（edorOrderNo、iseeBiz、认证结果）
    - **不要** 省略认证结果参数（可能导致提交失败）

15. **错误提示友好性**:
    - 提供清晰的错误提示和重试指引
    - **不要** 使用模糊或技术性错误提示（用户不理解）

## 相关文件引用

**验证规则详细说明**:
- [../../references/validation-rules.md](../../references/validation-rules.md)

**路由规则详细说明**:
- [../../references/routing-rules.md](../../references/routing-rules.md)

**数据流转详细说明**:
- [../../references/data-flow.md](../../references/data-flow.md)

**前序节点配置**:
- [confirmation.md](confirmation.md)（Node 4，信息确认页）

**后序节点配置**:
- [result.md](result.md)（Node 6，申请结果页）