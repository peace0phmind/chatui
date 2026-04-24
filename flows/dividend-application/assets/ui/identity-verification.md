# Node: 身份验证（identity-verification）

**节点ID**: `identity-verification`
**节点名称**: 身份验证
**组件名称**: `IdentityVerification`
**执行顺序**: 第5个节点

---

## 字段定义

| 字段名 | 类型 | 必填 | 验证规则 | 说明 |
|--------|------|------|---------|------|
| `verifyMethod` | string | 是 | enum: ['sms', 'face', 'password'] | 验证方式 |
| `verifyCode` | string | 条件必填 | 如果verifyMethod='sms'或'password'则必填 | 验证码或密码 |
| `faceVerifyResult` | object | 条件必填 | 如果verifyMethod='face'则必填 | 人脸识别结果对象 |

---

## 显示信息

| 信息项 | 字段名 | 数据来源 | 说明 |
|--------|--------|---------|------|
| 手机号掩码 | `phoneMasked` | Session（用户信息） | 显示如"138****1234" |
| 验证倒计时 | `smsCountdown` | 前端计算 | 60秒倒计时，可重新发送 |

---

## 快捷选项定义

**验证方式选项**:

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 短信验证 | `selectVerifyMethod('sms')` | 显示短信验证码输入框 |
| 人脸识别 | `selectVerifyMethod('face')` | 启动人脸识别组件 |
| 密码验证 | `selectVerifyMethod('password')` | 显示密码输入框 |

**短信验证操作**:

| 选项文本 | 触发动作 | 说明 |
|---------|---------|------|
| 发送验证码 | `sendSmsCode()` | 调用API发送短信验证码 |
| 重新发送 ({countdown}s) | `resendSmsCode()` | 倒计时结束后可重新发送 |

---

## AI对话配置

### 节点引导对话

```json
{
  "message": "为了保障您的资金安全，需要进行身份验证。请选择验证方式 👇"
}
```

### 意图解析规则

```json
{
  "intents": [
    {
      "pattern": "短信验证|短信|验证码|用短信",
      "action": "selectVerifyMethod",
      "params": { "method": "sms" },
      "response": "验证码已发送至 {phoneMasked}，请在下方输入验证码"
    },
    {
      "pattern": "人脸识别|人脸|刷脸",
      "action": "selectVerifyMethod",
      "params": { "method": "face" },
      "response": "正在启动人脸识别，请将面部对准摄像头..."
    },
    {
      "pattern": "密码验证|密码|用密码",
      "action": "selectVerifyMethod",
      "params": { "method": "password" },
      "response": "请输入您的账户密码"
    },
    {
      "pattern": "输入验证码|验证码是|验证码:(\\d{6})|(\\d{6})",
      "action": "fillVerifyCode",
      "params": { "code": "$1" }
    },
    {
      "pattern": "重新发送|重发|再发一次",
      "action": "resendSmsCode",
      "response": "验证码已重新发送"
    }
  ],
  "fallbackResponse": "请选择验证方式（短信验证、人脸识别或密码验证），或告诉我验证码。"
}
```

### 验证成功对话模板

```json
{
  "message": "✅ 验证通过！正在为您提交申请..."
}
```

### 验证失败对话模板

```json
{
  "messageTemplate": "❌ 验证失败：{errorMessage}。您可以重新尝试或选择其他验证方式。"
}
```

---

## 节点规则

1. **短信验证码格式**: 6位数字
2. **验证码有效期**: 60秒（倒计时显示）
3. **验证失败次数限制**: 最多3次，超过后提示选择其他验证方式
4. **API调用**:
   - 发送验证码：`/common/sendSmsCode`
   - 验证验证码：`/common/validateSmsCode`
   - 人脸识别：调用第三方人脸识别API
   - 密码验证：`/common/validatePassword`

---

## 下一步路由

**固定路由**: 路由到 `application-result` 节点