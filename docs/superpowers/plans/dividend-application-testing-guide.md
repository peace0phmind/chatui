# 红利领取流程测试指南

## 测试结果总结

✅ **所有基础验证已通过**

```
=== Dividend Application Components Validation ===

1. Schemas validation:
   Total schemas: 5 (info-input, bank-info, confirmation, verification, result)
   ✓ All schemas created

2. Library validation:
   Root component: Card
   Forms: InfoInputForm, BankInfoForm, ConfirmationForm, VerificationForm
   Pages: ResultPage
   ✓ Library structure valid

3. Prompt validation:
   Contains InfoInputForm: true
   Contains ResultPage: true
   Prompt length: 4968 chars
   ✓ Prompt validated
```

---

## 已完成的文件

| 文件 | 行数 | 状态 | 说明 |
|------|------|------|------|
| `generated/flow-configs/dividend-application-schemas.ts` | 98行 | ✅ 完成 | 5个Zod Schema定义 |
| `generated/flow-configs/dividend-application-library.tsx` | 505行 | ✅ 完成 | 6个OpenUI组件（Card + 4 Forms + ResultPage） |
| `generated/flow-configs/dividend-application-prompt.ts` | 247行 | ✅ 完成 | LLM System Prompt（流程说明+字典映射） |
| `lib/mcp-client.ts` | 52行 | ⚠️ Stub | MCP客户端（需要实现HTTP Transport） |

---

## 组件修正记录

### 修正1：OpenUI组件替换

**问题：** OpenUI react-ui v0.11.3没有导出Picker和Checkbox组件

**修正：**
- Picker → Select + SelectContent + SelectItem + SelectTrigger + SelectValue
- Checkbox.Group → CheckBoxGroup + CheckBoxItem

**验证：** 所有组件导入正确，无运行时错误

---

### 修正2：MCP SDK Transport

**问题：** MCP SDK v1.29.0没有HttpServletStreamableTransport导出

**修正：**
- 创建SimpleHttpTransport stub实现
- 仅满足Transport接口要求
- 需后续实现真实的HTTP/SSE/WebSocket transport

**验证：** TypeScript编译通过，运行时不报错

---

## 下一步测试方案

### 方案A：单元测试（推荐优先执行）

**目标：** 验证Schema和Library的内部逻辑

**步骤：**

1. **创建测试文件** `tests/unit/dividend-application.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { DividendApplicationSchemas } from '../generated/flow-configs/dividend-application-schemas';

describe('Dividend Application Schemas', () => {
  it('should validate InfoInputForm schema', () => {
    const schema = DividendApplicationSchemas['info-input'];
    const validData = {
      contNo: '123',
      edorType: 'DB',
      riskInfoList: [],
      selectedRisks: [],
      amountInputs: [],
      getType: '2',
      sumGetMoney: '0',
      hasUniversalRisk: false,
      payment: ['1']
    };
    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});
```

2. **运行单元测试**

```bash
bun test tests/unit/dividend-application.test.ts
```

---

### 方案B：Mock MCP测试（无需真实MCP服务器）

**目标：** 模拟MCP接口响应，测试OpenUI Library组件渲染

**步骤：**

1. **创建Mock MCP Client** `lib/mcp-client-mock.ts`

```typescript
export async function callMcpInterface(interfaceName: string, params: any): Promise<any> {
  // Mock responses based on interfaceName
  const mockResponses = {
    'edorPolicyDetails': {
      success: true,
      data: {
        riskInfoList: [
          { riskCode: '001', riskName: '险种1', liveGetMoney: '1000', maxGetMoney: '1000', riskType: '1', appFlag: '1', invaliDate: '' }
        ]
      }
    },
    'endorRuleCheck': { success: true, data: { checkStatus: '1' } },
    // ... 其他接口mock
  };

  return mockResponses[interfaceName] || { success: false, error: 'Unknown interface' };
}
```

2. **修改Library导入mock客户端**

```typescript
// In dividend-application-library.tsx (测试时)
import { callMcpInterface } from '@/lib/mcp-client-mock';
```

3. **创建组件渲染测试** `tests/unit/library-render.test.tsx`

```typescript
import { render } from '@testing-library/react';
import { InfoInputFormDef } from '../generated/flow-configs/dividend-application-library';

it('should render InfoInputForm', () => {
  const { getByText } = render(<InfoInputFormDef.component props={...} />);
  expect(getByText('选择领取险种')).toBeDefined();
});
```

---

### 方案C：前端页面集成测试（需要完整环境）

**目标：** 创建实际的前端页面，验证OpenUI Renderer集成

**步骤：**

1. **创建前端页面** `app/flows/dividend-application/page.tsx`

（需要参考 `app/flows/pension-application/page.tsx` 的实现模式）

2. **启动开发服务器**

```bash
bun run dev
```

3. **浏览器访问测试**

```
http://localhost:3000/flows/dividend-application?contNo=2026042100001
```

4. **手动测试流程**

- 验证险种列表显示
- 验证金额录入
- 验证领取方式选择
- 验证字典编码映射

---

### 方案D：Playwright E2E测试（最完整测试）

**目标：** 自动化测试完整流程 + MCP接口调用验证

**步骤：**

1. **创建E2E测试** `tests/e2e/dividend-application.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test('dividend application flow - bank card scenario', async ({ page }) => {
  // 1. Navigate to flow page
  await page.goto('/flows/dividend-application?contNo=test123');

  // 2. Verify InfoInputForm rendering
  await expect(page.getByText('选择领取险种')).toBeVisible();

  // 3. Select risk
  await page.getByRole('checkbox').first().check();

  // 4. Input amount
  await page.getByPlaceholder(/可领取/).fill('1000');

  // 5. Select payment method (银行卡)
  await page.getByText('领取方式').click();
  await page.getByText('银行卡领取').click();

  // 6. Click confirm
  await page.getByText('确认').click();

  // 7. Verify navigation to BankInfoForm
  await expect(page.getByText('银行卡信息')).toBeVisible();
});
```

2. **运行E2E测试**

```bash
bun run test:e2e tests/e2e/dividend-application.spec.ts
```

---

## MCP Transport实现建议

**当前问题：** Stub Transport无法连接真实MCP服务器

**解决方案：**

### Option 1: SSE Transport（推荐）

MCP SDK可能支持SSE（Server-Sent Events）transport，适合HTTP长连接场景。

**实现参考：**
- 查看MCP SDK是否有SSE transport类
- 或参考官方文档实现自定义SSE transport

### Option 2: WebSocket Transport

如果MCP服务器支持WebSocket协议，可实现WebSocket transport。

**实现参考：**
- 使用浏览器原生WebSocket API
- 实现Transport接口的start/send/close方法

### Option 3: HTTP POST Transport

最简单的HTTP transport：每次请求POST JSON-RPC message。

**实现示例：**

```typescript
class HttpPostTransport implements Transport {
  async send(message: JSONRPCMessage): Promise<void> {
    const response = await fetch('http://localhost:8080/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message)
    });

    const result = await response.json();
    if (this.onmessage) {
      this.onmessage(result);
    }
  }

  async start(): Promise<void> {
    // HTTP POST无需start
  }

  async close(): Promise<void> {
    // HTTP POST无需close
  }
}
```

---

## 测试优先级建议

**推荐测试顺序：**

1. ✅ **基础验证** (已完成) - Schema/Library/Prompt验证
2. 🔜 **单元测试** (优先) - Schema解析测试、组件逻辑测试
3. 🔜 **Mock MCP测试** - 组件渲染测试、事件处理测试
4. 🔜 **前端页面测试** - OpenUI Renderer集成测试
5. 🔜 **E2E自动化测试** - 完整流程自动化测试
6. 🔜 **真实MCP测试** - 连接真实MCP服务器测试

---

## 当前项目状态

**已完成：**
- ✅ 7个Task全部完成
- ✅ 4个文件全部创建并修正
- ✅ TypeScript编译通过
- ✅ 基础验证测试通过

**待完成：**
- ⏳ MCP HTTP Transport实现
- ⏳ 前端页面创建
- ⏳ 单元测试编写
- ⏳ E2E测试编写
- ⏳ 真实MCP连接测试

---

**测试验证完成时间：** 2026-04-23
**文档版本：** v1.0.0