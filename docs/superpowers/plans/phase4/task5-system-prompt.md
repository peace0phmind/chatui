# Task 5: 生成System Prompt

**Files:**
- Create: `generated/system-prompt.txt`（System Prompt文本）
- Create: `generated/system-prompt.ts`（System Prompt模块导出）
- Create: `scripts/generate-system-prompt.ts`（Prompt生成脚本）
- Reference: `docs/references/OpenUI-component-definition-analysis.md`（CLI生成方式）
- Reference: `docs/references/OpenUI-integration-guide.md`（System Prompt用途）

---

## 目标

使用OpenUI CLI从Library生成System Prompt，供LLM使用。System Prompt包含OpenUI Lang语法规则、所有组件签名和使用示例。

---

## 前置依赖

- [ ] Task 4完成（chatuiLibrary对象）
- [ ] Library文件已创建：`lib/openui-library.ts`

---

## 实施步骤

### Step 1: 安装OpenUI CLI工具

- [ ] **安装OpenUI CLI**

```bash
bun add -d @openuidev/cli
```

或使用npx（无需安装）：
```bash
npx @openuidev/cli@latest --version
```

Expected output:
```
OpenUI CLI v1.x.x
```

---

### Step 2: 创建generated目录

- [ ] **创建generated目录**

```bash
mkdir -p generated
```

---

### Step 3: 创建Prompt生成脚本

- [ ] **创建自动化生成脚本**

创建 `scripts/generate-system-prompt.ts`：

```typescript
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execAsync = promisify(exec);

async function generateSystemPrompt() {
  console.log('🚀 Starting System Prompt generation...');

  const libraryPath = path.resolve('lib/openui-library.ts');
  const outputPath = path.resolve('generated/system-prompt.txt');
  const tsOutputPath = path.resolve('generated/system-prompt.ts');

  // 检查Library文件是否存在
  if (!fs.existsSync(libraryPath)) {
    throw new Error(`Library file not found: ${libraryPath}`);
  }

  console.log('✅ Library file found:', libraryPath);

  // 使用OpenUI CLI生成System Prompt
  try {
    const { stdout, stderr } = await execAsync(
      `npx @openuidev/cli@latest generate ${libraryPath} --out ${outputPath}`
    );

    if (stderr) {
      console.warn('⚠️ CLI stderr:', stderr);
    }

    console.log('✅ System Prompt generated successfully');
    console.log(stdout);
  } catch (error) {
    console.error('❌ CLI execution failed:', error);
    throw error;
  }

  // 检查生成的文件
  if (!fs.existsSync(outputPath)) {
    throw new Error(`System Prompt file not generated: ${outputPath}`);
  }

  // 读取生成的Prompt内容
  const promptContent = fs.readFileSync(outputPath, 'utf-8');

  console.log('\n📊 System Prompt statistics:');
  console.log('- File size:', fs.statSync(outputPath).size, 'bytes');
  console.log('- Characters:', promptContent.length);
  console.log('- Lines:', promptContent.split('\n').length);

  // 创建TypeScript模块导出文件
  const tsModuleContent = `// Auto-generated System Prompt for OpenUI Library
// Generated at: ${new Date().toISOString()}
// Source: lib/openui-library.ts

export const SYSTEM_PROMPT = \`${promptContent}\`;

export default SYSTEM_PROMPT;
`;

  fs.writeFileSync(tsOutputPath, tsModuleContent);
  console.log('✅ TypeScript module created:', tsOutputPath);

  // 显示Prompt片段（前500字符）
  console.log('\n📄 System Prompt preview (first 500 chars):');
  console.log(promptContent.substring(0, 500) + '...');

  console.log('\n✅ System Prompt generation completed successfully!');
}

// 执行生成
generateSystemPrompt().catch((error) => {
  console.error('❌ Generation failed:', error);
  process.exit(1);
});
```

---

### Step 4: 运行Prompt生成脚本

- [ ] **运行生成脚本**

```bash
bun run scripts/generate-system-prompt.ts
```

Expected output:
```
🚀 Starting System Prompt generation...
✅ Library file found: lib/openui-library.ts
✅ System Prompt generated successfully

📊 System Prompt statistics:
- File size: XXXX bytes
- Characters: XXXX
- Lines: XXX

✅ TypeScript module created: generated/system-prompt.ts

📄 System Prompt preview (first 500 chars):
OpenUI Lang is a declarative language for building UIs...

✅ System Prompt generation completed successfully!
```

---

### Step 5: 检查生成的System Prompt内容

- [ ] **读取并验证System Prompt**

```bash
cat generated/system-prompt.txt
```

Expected content（关键部分）：
```
OpenUI Lang is a declarative language for building UIs...

Available Components:

IdentityForm(name: string, idNumber: string, phone?: string)
Description: 身份验证表单组件，用于收集用户的姓名、身份证号和手机号...

BasicInfoForm(address: string, province: string, city: string, district: string, street?: string)
Description: 基本信息表单组件，用于收集用户的居住地址信息...

FileUploader(files: array, allowedTypes?: array, maxSize?: number)
Description: 文件上传组件，用于上传申请材料文件...

Syntax Rules:
- Each line defines a component: variable = ComponentName([args])
- Arguments are positional
- Use "root" as entry point
...

Built-in Functions:
- @Count, @Filter, @Map...
...
```

**验证点**：
- 包含OpenUI Lang语法规则
- 包含所有3个组件的签名（name + props）
- 包含组件描述
- 包含内置函数说明
- 包含使用示例

---

### Step 6: 验证TypeScript模块导出

- [ ] **验证模块导入**

创建临时测试文件 `tests/generated/system-prompt.test.ts`：

```typescript
import { SYSTEM_PROMPT } from '@/generated/system-prompt';
import { describe, it, expect } from 'bun:test';

describe('System Prompt', () => {
  it('should be defined', () => {
    expect(SYSTEM_PROMPT).toBeDefined();
  });

  it('should be non-empty string', () => {
    expect(typeof SYSTEM_PROMPT).toBe('string');
    expect(SYSTEM_PROMPT.length).toBeGreaterThan(100);
  });

  it('should contain OpenUI Lang syntax rules', () => {
    expect(SYSTEM_PROMPT).toContain('OpenUI Lang');
  });

  it('should contain IdentityForm signature', () => {
    expect(SYSTEM_PROMPT).toContain('IdentityForm');
  });

  it('should contain BasicInfoForm signature', () => {
    expect(SYSTEM_PROMPT).toContain('BasicInfoForm');
  });

  it('should contain FileUploader signature', () => {
    expect(SYSTEM_PROMPT).toContain('FileUploader');
  });

  it('should contain built-in functions', () => {
    expect(SYSTEM_PROMPT).toContain('@Count');
  });
});
```

运行测试：
```bash
bun test tests/generated/system-prompt.test.ts
```

Expected output:
```
✓ System Prompt > should be defined
✓ System Prompt > should be non-empty string
✓ System Prompt > should contain OpenUI Lang syntax rules
✓ System Prompt > should contain IdentityForm signature
✓ System Prompt > should contain BasicInfoForm signature
✓ System Prompt > should contain FileUploader signature
✓ System Prompt > should contain built-in functions
```

---

### Step 7: 创建Prompt使用示例文档（可选）

- [ ] **创建Prompt使用示例**

创建 `docs/references/system-prompt-usage.md`：

```markdown
# System Prompt使用指南

## 导入System Prompt

```typescript
import { SYSTEM_PROMPT } from '@/generated/system-prompt';
```

## 在API路由中使用

```typescript
// app/api/chat/route.ts
import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { SYSTEM_PROMPT } from '@/generated/system-prompt';

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: openai('gpt-4'),
    system: SYSTEM_PROMPT,  // 使用生成的System Prompt
    messages: messages,
  });

  return result.toUIMessageStreamResponse();
}
```

## 在前端useChat中使用

```typescript
// app/flow/[flowId]/page.tsx
import { useChat } from 'ai/react';
import { SYSTEM_PROMPT } from '@/generated/system-prompt';

export default function FlowPage() {
  const { messages, handleSubmit, input, setInput } = useChat({
    api: '/api/chat',
    body: {
      systemPrompt: SYSTEM_PROMPT  // 传递System Prompt
    }
  });

  // ...
}
```

## System Prompt包含的内容

- OpenUI Lang语法规则
- 所有组件的签名（IdentityForm、BasicInfoForm、FileUploader）
- 组件描述和使用说明
- 内置函数（@Count、@Filter等）
- 使用示例和最佳实践

## 更新System Prompt

当添加新组件时，重新运行生成脚本：

```bash
bun run scripts/generate-system-prompt.ts
```
```

---

### Step 8: 更新构建流程（可选）

- [ ] **添加Prompt生成到构建流程**

修改 `package.json`：

```json
{
  "scripts": {
    "build": "bun run scripts/generate-system-prompt.ts && next build",
    "dev": "next dev",
    "generate-prompt": "bun run scripts/generate-system-prompt.ts"
  }
}
```

**说明**：
- 在每次构建前自动生成System Prompt
- 确保Prompt与Library同步

---

### Step 9: Commit

- [ ] **提交System Prompt文件**

```bash
git add generated/system-prompt.txt
git add generated/system-prompt.ts
git add scripts/generate-system-prompt.ts
git add tests/generated/system-prompt.test.ts
git add docs/references/system-prompt-usage.md  # 如果创建了
git commit -m "feat: generate System Prompt using OpenUI CLI from chatuiLibrary"
```

---

## 验收标准

Task 5完成验收：
- [ ] OpenUI CLI安装或可用（npx）
- [ ] System Prompt生成脚本创建完成
- [ ] generated/system-prompt.txt生成成功
- [ ] generated/system-prompt.ts模块导出创建成功
- [ ] System Prompt包含所有3个组件签名
- [ ] System Prompt包含OpenUI Lang语法规则
- [ ] System Prompt包含内置函数说明
- [ ] System Prompt测试通过
- [ ] TypeScript模块导入验证成功
- [ ] Git提交成功

---

## 关键文件清单

**创建的文件**：
- `generated/system-prompt.txt` - System Prompt文本
- `generated/system-prompt.ts` - TypeScript模块导出
- `scripts/generate-system-prompt.ts` - 自动化生成脚本
- `tests/generated/system-prompt.test.ts` - Prompt验证测试

**可选创建**：
- `docs/references/system-prompt-usage.md` - Prompt使用指南

**依赖的文件**：
- `lib/openui-library.ts` - Library对象

---

## Phase 4完成总结

Phase 4完成后，项目应具备：

**创建的文件总数**：
- 3个OpenUI组件定义：IdentityForm、BasicInfoForm、FileUploader
- 3个Shadcn UI渲染器：IdentityFormComponent、BasicInfoFormComponent、FileUploaderComponent
- 1个Library对象：chatuiLibrary
- 1个System Prompt文本文件
- 1个System Prompt TypeScript模块
- 1个Prompt生成脚本
- 多个测试文件

**Git提交数量**：
- Task 1: IdentityForm组件
- Task 2: BasicInfoForm组件
- Task 3: FileUploader组件
- Task 4: Library对象
- Task 5: System Prompt
- 总计5个commits

**功能验收**：
- 所有组件定义正确（OpenUI + Zod）
- 所有渲染器正确（Shadcn UI）
- Library对象正确组装
- System Prompt正确生成
- 所有测试通过

---

## 下一步

Phase 4完成后，进入 **Phase 5: API路由实现**

---

## 更新日志

- **2026-04-20**: 创建Task 5详细文档