# Task 1: 创建IdentityForm组件

**Files:**
- Create: `components/openui/IdentityForm.tsx`（OpenUI组件定义）
- Create: `components/ui/IdentityFormComponent.tsx`（Shadcn UI渲染器）
- Create: `tests/openui/IdentityForm.test.tsx`（组件测试）
- Reference: `docs/references/openui/openui-lang/defining-components.mdx`（组件定义规范）
- Reference: `docs/specs/data-model.md`（Zod Schema参考，行173-200）

---

## 目标

创建身份验证表单组件，使用OpenUI defineComponent定义组件，集成Zod验证和Shadcn UI渲染器。

---

## 实施步骤

### Step 1: 创建IdentityFormComponent渲染器（Shadcn UI）

- [ ] **安装必需的Shadcn UI组件**

```bash
bunx shadcn@latest add input
bunx shadcn@latest add button
bunx shadcn@latest add form
bunx shadcn@latest add card
bunx shadcn@latest add label
```

- [ ] **创建Shadcn UI渲染器组件**

创建 `components/ui/IdentityFormComponent.tsx`：

```typescript
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Zod Schema（参考 docs/specs/data-model.md）
const IdentityVerificationSchema = z.object({
  name: z.string()
    .min(2, '姓名至少2个字符')
    .max(50, '姓名最多50个字符'),

  idNumber: z.string()
    .regex(/^\d{18}$/, '身份证号必须是18位数字')
    .refine((val) => {
      // 验证身份证号有效性
      const year = parseInt(val.substring(6, 10));
      const month = parseInt(val.substring(10, 12));
      const day = parseInt(val.substring(12, 14));

      return year >= 1900 && year <= 2026 &&
             month >= 1 && month <= 12 &&
             day >= 1 && day <= 31;
    }, '身份证号格式无效'),

  phone: z.string()
    .regex(/^1[3-9]\d{9}$/, '手机号格式无效')
    .optional()
});

type IdentityFormData = z.infer<typeof IdentityVerificationSchema>;

interface IdentityFormComponentProps {
  name?: string;
  idNumber?: string;
  phone?: string;
  onSubmit?: (data: IdentityFormData) => void;
}

export function IdentityFormComponent({ name, idNumber, phone, onSubmit }: IdentityFormComponentProps) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<IdentityFormData>({
    resolver: zodResolver(IdentityVerificationSchema),
    defaultValues: {
      name: name || '',
      idNumber: idNumber || '',
      phone: phone || ''
    }
  });

  const handleFormSubmit = (data: IdentityFormData) => {
    console.log('IdentityForm submitted:', data);
    if (onSubmit) {
      onSubmit(data);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>身份验证</CardTitle>
        <CardDescription>请填写您的身份信息</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* 姓名 */}
          <div className="space-y-2">
            <Label htmlFor="name">姓名 *</Label>
            <Input
              {...register('name')}
              id="name"
              placeholder="请输入姓名"
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* 身份证号 */}
          <div className="space-y-2">
            <Label htmlFor="idNumber">身份证号 *</Label>
            <Input
              {...register('idNumber')}
              id="idNumber"
              placeholder="请输入18位身份证号"
              maxLength={18}
              className={errors.idNumber ? 'border-red-500' : ''}
            />
            {errors.idNumber && (
              <p className="text-sm text-red-500">{errors.idNumber.message}</p>
            )}
          </div>

          {/* 手机号（可选） */}
          <div className="space-y-2">
            <Label htmlFor="phone">手机号（可选）</Label>
            <Input
              {...register('phone')}
              id="phone"
              placeholder="请输入手机号"
              maxLength={11}
              className={errors.phone ? 'border-red-500' : ''}
            />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          {/* 提交按钮 */}
          <Button type="submit" className="w-full">
            提交身份信息
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

**说明**：
- 使用 `react-hook-form` + `zodResolver` 集成验证
- 使用 Shadcn UI Card, Input, Button, Label 组件
- 显示实时验证错误信息
- 提供默认值支持（用于数据回显）

---

### Step 2: 创建OpenUI组件定义

- [ ] **创建OpenUI defineComponent定义**

创建 `components/openui/IdentityForm.tsx`：

```typescript
import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';
import { IdentityFormComponent } from '@/components/ui/IdentityFormComponent';

// OpenUI组件定义
export const IdentityForm = defineComponent({
  // 组件调用名称（在OpenUI Lang中使用）
  name: 'IdentityForm',

  // Zod schema定义props（参考 docs/specs/data-model.md 行173-200）
  props: z.object({
    name: z.string()
      .min(2, '姓名至少2个字符')
      .max(50, '姓名最多50个字符'),

    idNumber: z.string()
      .regex(/^\d{18}$/, '身份证号必须是18位数字')
      .refine((val) => {
        // 验证身份证号有效性
        const year = parseInt(val.substring(6, 10));
        const month = parseInt(val.substring(10, 12));
        const day = parseInt(val.substring(12, 14));

        return year >= 1900 && year <= 2026 &&
               month >= 1 && month <= 12 &&
               day >= 1 && day <= 31;
      }, '身份证号格式无效'),

    phone: z.string()
      .regex(/^1[3-9]\d{9}$/, '手机号格式无效')
      .optional()
  }),

  // 组件描述（用于System Prompt）
  description: '身份验证表单组件，用于收集用户的姓名、身份证号和手机号。身份证号必须是18位数字，手机号可选。',

  // React渲染器
  component: ({ props, renderNode }) => {
    return (
      <IdentityFormComponent
        name={props.name}
        idNumber={props.idNumber}
        phone={props.phone}
      />
    );
  }
});
```

**关键点**：
- `name`: 组件调用名称（在LLM生成的OpenUI Lang中使用）
- `props`: Zod schema，定义组件的输入参数和验证规则
- `description`: 用于System Prompt，告诉LLM组件的用途
- `component`: React渲染器，映射到Shadcn UI组件

---

### Step 3: 验证组件导入

- [ ] **创建测试导入脚本**

创建 `tests/openui/IdentityForm.test.tsx`：

```typescript
import { IdentityForm } from '@/components/openui/IdentityForm';
import { describe, it, expect } from 'bun:test';

describe('IdentityForm OpenUI Component', () => {
  it('should be defined', () => {
    expect(IdentityForm).toBeDefined();
  });

  it('should have correct name', () => {
    expect(IdentityForm.name).toBe('IdentityForm');
  });

  it('should have props schema', () => {
    expect(IdentityForm.props).toBeDefined();
  });

  it('should have description', () => {
    expect(IdentityForm.description).toContain('身份验证');
  });

  it('should validate correct data', () => {
    const validData = {
      name: '张三',
      idNumber: '320102199001011234',
      phone: '13800138000'
    };

    const result = IdentityForm.props.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject invalid idNumber', () => {
    const invalidData = {
      name: '张三',
      idNumber: '123', // Invalid
      phone: '13800138000'
    };

    const result = IdentityForm.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid phone', () => {
    const invalidData = {
      name: '张三',
      idNumber: '320102199001011234',
      phone: '123' // Invalid
    };

    const result = IdentityForm.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
```

- [ ] **运行测试**

```bash
bun test tests/openui/IdentityForm.test.tsx
```

Expected output:
```
✓ IdentityForm OpenUI Component > should be defined
✓ IdentityForm OpenUI Component > should have correct name
✓ IdentityForm OpenUI Component > should have props schema
✓ IdentityForm OpenUI Component > should have description
✓ IdentityForm OpenUI Component > should validate correct data
✓ IdentityForm OpenUI Component > should reject invalid idNumber
✓ IdentityForm OpenUI Component > should reject invalid phone
```

---

### Step 4: 验证React组件渲染

- [ ] **创建渲染测试**

创建 `tests/ui/IdentityFormComponent.test.tsx`：

```typescript
import { render } from '@testing-library/react';
import { IdentityFormComponent } from '@/components/ui/IdentityFormComponent';
import { describe, it, expect } from 'bun:test';

describe('IdentityFormComponent', () => {
  it('should render without errors', () => {
    const { getByLabelText } = render(<IdentityFormComponent />);
    expect(getByLabelText('姓名 *')).toBeDefined();
    expect(getByLabelText('身份证号 *')).toBeDefined();
    expect(getByLabelText('手机号（可选）')).toBeDefined();
  });

  it('should render with default values', () => {
    const { getByDisplayValue } = render(
      <IdentityFormComponent
        name="张三"
        idNumber="320102199001011234"
        phone="13800138000"
      />
    );
    expect(getByDisplayValue('张三')).toBeDefined();
    expect(getByDisplayValue('320102199001011234')).toBeDefined();
    expect(getByDisplayValue('13800138000')).toBeDefined();
  });
});
```

- [ ] **运行渲染测试**

```bash
bun test tests/ui/IdentityFormComponent.test.tsx
```

---

### Step 5: 手动验证组件（浏览器）

- [ ] **创建临时测试页面**

创建 `app/test-identity-form/page.tsx`：

```typescript
'use client';

import { IdentityFormComponent } from '@/components/ui/IdentityFormComponent';

export default function TestIdentityFormPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">IdentityForm Component Test</h1>
      <IdentityFormComponent
        onSubmit={(data) => {
          alert(`提交成功: ${JSON.stringify(data)}`);
        }}
      />
    </div>
  );
}
```

- [ ] **启动开发服务器**

```bash
bun dev
```

- [ ] **浏览器访问**

打开浏览器：`http://localhost:3000/test-identity-form`

验证：
- 表单渲染正确
- 输入验证实时生效
- 提交按钮正常工作
- 错误信息正确显示

---

### Step 6: 清理测试文件

- [ ] **删除临时测试页面**

```bash
rm -rf app/test-identity-form
```

保留正式测试文件：
- `tests/openui/IdentityForm.test.tsx`
- `tests/ui/IdentityFormComponent.test.tsx`

---

### Step 7: Commit

- [ ] **提交IdentityForm组件**

```bash
git add components/openui/IdentityForm.tsx
git add components/ui/IdentityFormComponent.tsx
git add tests/openui/IdentityForm.test.tsx
git add tests/ui/IdentityFormComponent.test.tsx
git commit -m "feat: create IdentityForm OpenUI component with Zod validation and Shadcn UI renderer"
```

---

## 验收标准

Task 1完成验收：
- [ ] IdentityFormComponent渲染器创建完成（Shadcn UI）
- [ ] OpenUI defineComponent定义创建完成
- [ ] Zod Schema定义正确（参考data-model.md）
- [ ] 组件测试通过（OpenUI定义验证）
- [ ] 渲染测试通过（React组件验证）
- [ ] 手动验证浏览器渲染正常
- [ ] Git提交成功

---

## 关键文件清单

**创建的文件**：
- `components/openui/IdentityForm.tsx` - OpenUI组件定义
- `components/ui/IdentityFormComponent.tsx` - Shadcn UI渲染器
- `tests/openui/IdentityForm.test.tsx` - OpenUI定义测试
- `tests/ui/IdentityFormComponent.test.tsx` - React渲染测试

**参考的文件**：
- `docs/references/openui/openui-lang/defining-components.mdx` - OpenUI规范
- `docs/specs/data-model.md` - Zod Schema参考

---

## 下一步

完成后进入 **Task 2: 创建BasicInfoForm组件**

---

## 更新日志

- **2026-04-20**: 创建Task 1详细文档