# Task 2: 创建BasicInfoForm组件

**Files:**
- Create: `components/openui/BasicInfoForm.tsx`（OpenUI组件定义）
- Create: `components/ui/BasicInfoFormComponent.tsx`（Shadcn UI渲染器）
- Create: `tests/openui/BasicInfoForm.test.tsx`（组件测试）
- Reference: `docs/references/openui/openui-lang/defining-components.mdx`（组件定义规范）
- Reference: `docs/specs/data-model.md`（Zod Schema参考，行203-214）

---

## 目标

创建基本信息表单组件，使用OpenUI defineComponent定义，集成地址输入、验证和Shadcn UI渲染。

---

## 前置依赖

- [ ] Task 1完成（IdentityForm组件）
- [ ] Shadcn UI基础组件已安装（input、button、form、card、label）

---

## 实施步骤

### Step 1: 创建BasicInfoFormComponent渲染器（Shadcn UI）

- [ ] **创建Shadcn UI渲染器组件**

创建 `components/ui/BasicInfoFormComponent.tsx`：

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
const BasicInfoSchema = z.object({
  address: z.string().min(1, '地址不能为空'),
  province: z.string().min(1, '省份不能为空'),
  city: z.string().min(1, '城市不能为空'),
  district: z.string().min(1, '区县不能为空'),
  street: z.string().optional()
});

type BasicInfoData = z.infer<typeof BasicInfoSchema>;

interface BasicInfoFormComponentProps {
  address?: string;
  province?: string;
  city?: string;
  district?: string;
  street?: string;
  onSubmit?: (data: BasicInfoData) => void;
}

export function BasicInfoFormComponent({
  address,
  province,
  city,
  district,
  street,
  onSubmit
}: BasicInfoFormComponentProps) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<BasicInfoData>({
    resolver: zodResolver(BasicInfoSchema),
    defaultValues: {
      address: address || '',
      province: province || '',
      city: city || '',
      district: district || '',
      street: street || ''
    }
  });

  const handleFormSubmit = (data: BasicInfoData) => {
    console.log('BasicInfoForm submitted:', data);
    if (onSubmit) {
      onSubmit(data);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>基本信息</CardTitle>
        <CardDescription>请填写您的居住地址信息</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* 地址 */}
          <div className="space-y-2">
            <Label htmlFor="address">详细地址 *</Label>
            <Input
              {...register('address')}
              id="address"
              placeholder="请输入详细地址"
              className={errors.address ? 'border-red-500' : ''}
            />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
            )}
          </div>

          {/* 省份 */}
          <div className="space-y-2">
            <Label htmlFor="province">省份 *</Label>
            <Input
              {...register('province')}
              id="province"
              placeholder="请输入省份"
              className={errors.province ? 'border-red-500' : ''}
            />
            {errors.province && (
              <p className="text-sm text-red-500">{errors.province.message}</p>
            )}
          </div>

          {/* 城市 */}
          <div className="space-y-2">
            <Label htmlFor="city">城市 *</Label>
            <Input
              {...register('city')}
              id="city"
              placeholder="请输入城市"
              className={errors.city ? 'border-red-500' : ''}
            />
            {errors.city && (
              <p className="text-sm text-red-500">{errors.city.message}</p>
            )}
          </div>

          {/* 区县 */}
          <div className="space-y-2">
            <Label htmlFor="district">区县 *</Label>
            <Input
              {...register('district')}
              id="district"
              placeholder="请输入区县"
              className={errors.district ? 'border-red-500' : ''}
            />
            {errors.district && (
              <p className="text-sm text-red-500">{errors.district.message}</p>
            )}
          </div>

          {/* 街道（可选） */}
          <div className="space-y-2">
            <Label htmlFor="street">街道（可选）</Label>
            <Input
              {...register('street')}
              id="street"
              placeholder="请输入街道"
              className={errors.street ? 'border-red-500' : ''}
            />
            {errors.street && (
              <p className="text-sm text-red-500">{errors.street.message}</p>
            )}
          </div>

          {/* 提交按钮 */}
          <Button type="submit" className="w-full">
            提交基本信息
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

**说明**：
- 使用5个地址字段（address、province、city、district、street）
- street字段为可选
- 其他4个字段为必填
- 使用react-hook-form + Zod验证

---

### Step 2: 创建OpenUI组件定义

- [ ] **创建OpenUI defineComponent定义**

创建 `components/openui/BasicInfoForm.tsx`：

```typescript
import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';
import { BasicInfoFormComponent } from '@/components/ui/BasicInfoFormComponent';

// OpenUI组件定义
export const BasicInfoForm = defineComponent({
  // 组件调用名称（在OpenUI Lang中使用）
  name: 'BasicInfoForm',

  // Zod schema定义props（参考 docs/specs/data-model.md 行203-214）
  props: z.object({
    address: z.string().min(1, '地址不能为空'),
    province: z.string().min(1, '省份不能为空'),
    city: z.string().min(1, '城市不能为空'),
    district: z.string().min(1, '区县不能为空'),
    street: z.string().optional()
  }),

  // 组件描述（用于System Prompt）
  description: '基本信息表单组件，用于收集用户的居住地址信息，包括省份、城市、区县、详细地址和街道。街道字段为可选。',

  // React渲染器
  component: ({ props, renderNode }) => {
    return (
      <BasicInfoFormComponent
        address={props.address}
        province={props.province}
        city={props.city}
        district={props.district}
        street={props.street}
      />
    );
  }
});
```

**关键点**：
- 字段顺序有意设计：address优先（最具辨识度）
- 4个必填字段，1个可选字段
- description详细说明组件用途

---

### Step 3: 验证组件导入

- [ ] **创建测试导入脚本**

创建 `tests/openui/BasicInfoForm.test.tsx`：

```typescript
import { BasicInfoForm } from '@/components/openui/BasicInfoForm';
import { describe, it, expect } from 'bun:test';

describe('BasicInfoForm OpenUI Component', () => {
  it('should be defined', () => {
    expect(BasicInfoForm).toBeDefined();
  });

  it('should have correct name', () => {
    expect(BasicInfoForm.name).toBe('BasicInfoForm');
  });

  it('should have props schema', () => {
    expect(BasicInfoForm.props).toBeDefined();
  });

  it('should have description', () => {
    expect(BasicInfoForm.description).toContain('基本信息');
  });

  it('should validate correct data', () => {
    const validData = {
      address: '某某小区1号楼',
      province: '江苏省',
      city: '南京市',
      district: '玄武区',
      street: '某某街道'
    };

    const result = BasicInfoForm.props.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate data without optional street', () => {
    const validData = {
      address: '某某小区1号楼',
      province: '江苏省',
      city: '南京市',
      district: '玄武区'
    };

    const result = BasicInfoForm.props.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject empty address', () => {
    const invalidData = {
      address: '', // Invalid
      province: '江苏省',
      city: '南京市',
      district: '玄武区'
    };

    const result = BasicInfoForm.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject empty province', () => {
    const invalidData = {
      address: '某某小区1号楼',
      province: '', // Invalid
      city: '南京市',
      district: '玄武区'
    };

    const result = BasicInfoForm.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
```

- [ ] **运行测试**

```bash
bun test tests/openui/BasicInfoForm.test.tsx
```

Expected output:
```
✓ BasicInfoForm OpenUI Component > should be defined
✓ BasicInfoForm OpenUI Component > should have correct name
✓ BasicInfoForm OpenUI Component > should have props schema
✓ BasicInfoForm OpenUI Component > should have description
✓ BasicInfoForm OpenUI Component > should validate correct data
✓ BasicInfoForm OpenUI Component > should validate data without optional street
✓ BasicInfoForm OpenUI Component > should reject empty address
✓ BasicInfoForm OpenUI Component > should reject empty province
```

---

### Step 4: 验证React组件渲染

- [ ] **创建渲染测试**

创建 `tests/ui/BasicInfoFormComponent.test.tsx`：

```typescript
import { render } from '@testing-library/react';
import { BasicInfoFormComponent } from '@/components/ui/BasicInfoFormComponent';
import { describe, it, expect } from 'bun:test';

describe('BasicInfoFormComponent', () => {
  it('should render without errors', () => {
    const { getByLabelText } = render(<BasicInfoFormComponent />);
    expect(getByLabelText('详细地址 *')).toBeDefined();
    expect(getByLabelText('省份 *')).toBeDefined();
    expect(getByLabelText('城市 *')).toBeDefined();
    expect(getByLabelText('区县 *')).toBeDefined();
    expect(getByLabelText('街道（可选）')).toBeDefined();
  });

  it('should render with default values', () => {
    const { getByDisplayValue } = render(
      <BasicInfoFormComponent
        address="某某小区1号楼"
        province="江苏省"
        city="南京市"
        district="玄武区"
        street="某某街道"
      />
    );
    expect(getByDisplayValue('某某小区1号楼')).toBeDefined();
    expect(getByDisplayValue('江苏省')).toBeDefined();
    expect(getByDisplayValue('南京市')).toBeDefined();
    expect(getByDisplayValue('玄武区')).toBeDefined();
    expect(getByDisplayValue('某某街道')).toBeDefined();
  });
});
```

- [ ] **运行渲染测试**

```bash
bun test tests/ui/BasicInfoFormComponent.test.tsx
```

---

### Step 5: 手动验证组件（浏览器）

- [ ] **创建临时测试页面**

创建 `app/test-basic-info-form/page.tsx`：

```typescript
'use client';

import { BasicInfoFormComponent } from '@/components/ui/BasicInfoFormComponent';

export default function TestBasicInfoFormPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">BasicInfoForm Component Test</h1>
      <BasicInfoFormComponent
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

打开浏览器：`http://localhost:3000/test-basic-info-form`

验证：
- 表单渲染正确
- 5个地址字段显示正确
- 输入验证实时生效
- 提交按钮正常工作
- 错误信息正确显示

---

### Step 6: 清理测试文件

- [ ] **删除临时测试页面**

```bash
rm -rf app/test-basic-info-form
```

保留正式测试文件：
- `tests/openui/BasicInfoForm.test.tsx`
- `tests/ui/BasicInfoFormComponent.test.tsx`

---

### Step 7: Commit

- [ ] **提交BasicInfoForm组件**

```bash
git add components/openui/BasicInfoForm.tsx
git add components/ui/BasicInfoFormComponent.tsx
git add tests/openui/BasicInfoForm.test.tsx
git add tests/ui/BasicInfoFormComponent.test.tsx
git commit -m "feat: create BasicInfoForm OpenUI component with address validation"
```

---

## 验收标准

Task 2完成验收：
- [ ] BasicInfoFormComponent渲染器创建完成（Shadcn UI）
- [ ] OpenUI defineComponent定义创建完成
- [ ] Zod Schema定义正确（参考data-model.md）
- [ ] 组件测试通过（OpenUI定义验证）
- [ ] 渲染测试通过（React组件验证）
- [ ] 手动验证浏览器渲染正常
- [ ] Git提交成功

---

## 关键文件清单

**创建的文件**：
- `components/openui/BasicInfoForm.tsx` - OpenUI组件定义
- `components/ui/BasicInfoFormComponent.tsx` - Shadcn UI渲染器
- `tests/openui/BasicInfoForm.test.tsx` - OpenUI定义测试
- `tests/ui/BasicInfoFormComponent.test.tsx` - React渲染测试

**参考的文件**：
- `docs/references/openui/openui-lang/defining-components.mdx` - OpenUI规范
- `docs/specs/data-model.md` - Zod Schema参考

---

## 下一步

完成后进入 **Task 3: 创建FileUploader组件**

---

## 更新日志

- **2026-04-20**: 创建Task 2详细文档