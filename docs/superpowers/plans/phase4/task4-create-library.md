# Task 4: 创建OpenUI Library对象

**Files:**
- Create: `lib/openui-library.ts`（OpenUI Library对象）
- Create: `tests/openui/library.test.ts`（Library测试）
- Reference: `docs/references/OpenUI-component-definition-analysis.md`（createLibrary规范）
- Reference: `docs/references/OpenUI-integration-guide.md`（集成方式）

---

## 目标

将所有已创建的OpenUI组件（IdentityForm、BasicInfoForm、FileUploader）组装为统一的Library对象，供前端Renderer使用。

---

## 前置依赖

- [ ] Task 3完成（FileUploader组件）
- [ ] 所有组件定义文件已创建：
  - `components/openui/IdentityForm.tsx`
  - `components/openui/BasicInfoForm.tsx`
  - `components/openui/FileUploader.tsx`

---

## 实施步骤

### Step 1: 创建Library组装文件

- [ ] **创建OpenUI Library对象**

创建 `lib/openui-library.ts`：

```typescript
import { createLibrary } from '@openuidev/react-lang';
import { IdentityForm } from '@/components/openui/IdentityForm';
import { BasicInfoForm } from '@/components/openui/BasicInfoForm';
import { FileUploader } from '@/components/openui/FileUploader';

// 创建OpenUI Library对象
// 用于Renderer组件的library参数
export const chatuiLibrary = createLibrary([
  IdentityForm,
  BasicInfoForm,
  FileUploader
]);

// 导出类型（可选，用于类型安全）
export type ChatUILibrary = typeof chatuiLibrary;
```

**说明**：
- `createLibrary()` 接收组件数组
- Library对象包含所有组件的定义和元信息
- 导出的library供Renderer使用

---

### Step 2: 验证Library对象结构

- [ ] **创建Library测试**

创建 `tests/openui/library.test.ts`：

```typescript
import { chatuiLibrary } from '@/lib/openui-library';
import { describe, it, expect } from 'bun:test';

describe('ChatUI OpenUI Library', () => {
  it('should be defined', () => {
    expect(chatuiLibrary).toBeDefined();
  });

  it('should contain IdentityForm', () => {
    const identityForm = chatuiLibrary.components.find(
      (comp: any) => comp.name === 'IdentityForm'
    );
    expect(identityForm).toBeDefined();
  });

  it('should contain BasicInfoForm', () => {
    const basicInfoForm = chatuiLibrary.components.find(
      (comp: any) => comp.name === 'BasicInfoForm'
    );
    expect(basicInfoForm).toBeDefined();
  });

  it('should contain FileUploader', () => {
    const fileUploader = chatuiLibrary.components.find(
      (comp: any) => comp.name === 'FileUploader'
    );
    expect(fileUploader).toBeDefined();
  });

  it('should have 3 components in total', () => {
    expect(chatuiLibrary.components.length).toBe(3);
  });

  it('should have prompt method', () => {
    expect(chatuiLibrary.prompt).toBeDefined();
    expect(typeof chatuiLibrary.prompt).toBe('function');
  });
});
```

- [ ] **运行Library测试**

```bash
bun test tests/openui/library.test.ts
```

Expected output:
```
✓ ChatUI OpenUI Library > should be defined
✓ ChatUI OpenUI Library > should contain IdentityForm
✓ ChatUI OpenUI Library > should contain BasicInfoForm
✓ ChatUI OpenUI Library > should contain FileUploader
✓ ChatUI OpenUI Library > should have 3 components in total
✓ ChatUI OpenUI Library > should have prompt method
```

---

### Step 3: 测试Library.prompt()方法（可选）

- [ ] **测试System Prompt生成（手动）**

创建临时测试脚本 `scripts/test-library-prompt.ts`：

```typescript
import { chatuiLibrary } from '@/lib/openui-library';

// 测试Library.prompt()方法
const systemPrompt = chatuiLibrary.prompt({
  toolCalls: true,
  bindings: true,
  examples: [
    'root = IdentityForm("张三", "320102199001011234", "13800138000")',
    'root = BasicInfoForm("某某小区", "江苏省", "南京市", "玄武区")',
    'root = FileUploader([file1, file2])'
  ]
});

console.log('Generated System Prompt:');
console.log(systemPrompt);
console.log('\nPrompt length:', systemPrompt.length, 'characters');
```

运行测试：
```bash
bun run scripts/test-library-prompt.ts
```

Expected output（部分）：
```
Generated System Prompt:
OpenUI Lang is a declarative language for building UIs...

Available Components:
- IdentityForm: IdentityForm(name: string, idNumber: string, phone?: string)
- BasicInfoForm: BasicInfoForm(address: string, province: string, city: string, district: string, street?: string)
- FileUploader: FileUploader(files: array, allowedTypes?: array, maxSize?: number)

...

Prompt length: XXXX characters
```

---

### Step 4: 创建Library使用示例文档（可选）

- [ ] **创建Library使用示例**

创建 `docs/references/openui-library-usage.md`：

```markdown
# OpenUI Library使用指南

## 导入Library

```typescript
import { chatuiLibrary } from '@/lib/openui-library';
```

## 在Renderer中使用

```typescript
import { Renderer } from '@openuidev/react-lang';
import { chatuiLibrary } from '@/lib/openui-library';

<Renderer
  response={openUILangString}
  library={chatuiLibrary}
  isStreaming={isLoading}
  onAction={handleAction}
/>
```

## Library包含的组件

| 组件名 | 用途 | 核心字段 |
|-------|------|---------|
| IdentityForm | 身份验证 | name, idNumber, phone |
| BasicInfoForm | 基本信息 | address, province, city, district, street |
| FileUploader | 文件上传 | files, allowedTypes, maxSize |

## 生成System Prompt

```typescript
// 方式1：使用Library.prompt()方法
const systemPrompt = chatuiLibrary.prompt({
  toolCalls: true,
  bindings: true,
  examples: [...]
});

// 方式2：使用CLI生成（推荐）
// 在Task 5中使用CLI生成
```
```

---

### Step 5: 清理临时文件

- [ ] **删除临时测试脚本**

```bash
rm scripts/test-library-prompt.ts
```

保留正式测试文件：
- `tests/openui/library.test.ts`

---

### Step 6: Commit

- [ ] **提交OpenUI Library对象**

```bash
git add lib/openui-library.ts
git add tests/openui/library.test.ts
git add docs/references/openui-library-usage.md  # 如果创建了
git commit -m "feat: create OpenUI Library object combining IdentityForm, BasicInfoForm, and FileUploader"
```

---

## 验收标准

Task 4完成验收：
- [ ] chatuiLibrary对象创建完成
- [ ] Library包含3个组件（IdentityForm、BasicInfoForm、FileUploader）
- [ ] Library测试通过（组件查找、prompt方法）
- [ ] Library.prompt()方法可用（手动验证）
- [ ] Library可正确导入和使用
- [ ] Git提交成功

---

## 关键文件清单

**创建的文件**：
- `lib/openui-library.ts` - OpenUI Library对象
- `tests/openui/library.test.ts` - Library测试

**可选创建**：
- `docs/references/openui-library-usage.md` - Library使用指南

**依赖的文件**：
- `components/openui/IdentityForm.tsx`
- `components/openui/BasicInfoForm.tsx`
- `components/openui/FileUploader.tsx`

---

## 下一步

完成后进入 **Task 5: 生成System Prompt**

---

## 更新日志

- **2026-04-20**: 创建Task 4详细文档