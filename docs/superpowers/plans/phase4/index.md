# Phase 4: OpenUI组件库建设 - 主索引

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 定义基础OpenUI组件，创建完整的Component Library，生成System Prompt供LLM使用

**Architecture:** 使用OpenUI defineComponent定义React组件 + Zod Schema + createLibrary组装 + CLI生成System Prompt

**Tech Stack:** OpenUI (@openuidev/react-lang, @openuidev/react-ui), Zod, React, Shadcn UI, TypeScript

---

## Task执行顺序和依赖关系

**顺序执行**：
- Task 1 → Task 2 → Task 3 → Task 4 → Task 5

**并行执行机会**：
- Task 1-3的组件创建可部分并行（IdentityForm, BasicInfoForm, FileUploader）

---

## Task清单

| Task ID | Task名称 | 文件路径 | 依赖 | 状态 |
|---------|---------|----------|------|------|
| Task 1 | 创建IdentityForm组件 | [task1-identity-form.md](./task1-identity-form.md) | Phase 3完成 | ⏳ Pending |
| Task 2 | 创建BasicInfoForm组件 | [task2-basic-info-form.md](./task2-basic-info-form.md) | Task 1 | ⏳ Pending |
| Task 3 | 创建FileUploader组件 | [task3-file-uploader.md](./task3-file-uploader.md) | Task 2 | ⏳ Pending |
| Task 4 | 创建OpenUI Library对象 | [task4-create-library.md](./task4-create-library.md) | Task 3 | ⏳ Pending |
| Task 5 | 生成System Prompt | [task5-system-prompt.md](./task5-system-prompt.md) | Task 4 | ⏳ Pending |

---

## 执行进度跟踪

### 当前状态
- **当前Task**: 未开始
- **已完成Tasks**: 0/5
- **进度**: 0% ⏳

---

## 文件结构规划（Phase 4完成后）

```
chatui/
├── components/
│   ├── openui/
│   │   ├── IdentityForm.tsx        # ✅ 新增：身份验证表单（OpenUI定义）
│   │   ├── BasicInfoForm.tsx       # ✅ 新增：基本信息表单（OpenUI定义）
│   │   └── FileUploader.tsx        # ✅ 新增：文件上传组件（OpenUI定义）
│   └── ui/
│       ├── IdentityFormComponent.tsx   # ✅ 新增：Shadcn UI渲染器
│       ├── BasicInfoFormComponent.tsx  # ✅ 新增：Shadcn UI渲染器
│       └ FileUploaderComponent.tsx     # ✅ 新增：Shadcn UI渲染器
├── lib/
│   └ openui-library.ts             # ✅ 新增：Library对象
├── generated/
│   ├── system-prompt.txt           # ✅ 新增：System Prompt文本
│   └ system-prompt.ts              # ✅ 新增：System Prompt模块
├── scripts/
│   └ generate-system-prompt.ts     # ✅ 新增：Prompt生成脚本
└── tests/
    ├── openui/
    │   ├── IdentityForm.test.tsx   # ✅ 新增：组件测试
    │   ├── BasicInfoForm.test.tsx  # ✅ 新增：组件测试
    │   ├── FileUploader.test.tsx   # ✅ 新增：组件测试
    │   └ library.test.ts           # ✅ 新增：Library测试
    ├── ui/
    │   ├── IdentityFormComponent.test.tsx  # ✅ 新增：渲染测试
    │   ├── BasicInfoFormComponent.test.tsx # ✅ 新增：渲染测试
    │   └ FileUploaderComponent.test.tsx    # ✅ 新增：渲染测试
    └── generated/
        └ system-prompt.test.ts     # ✅ 新增：Prompt验证测试
```

---

## 关键成果（Phase 4完成时）

1. **IdentityForm组件**：身份验证表单（name, idNumber, phone）
   - OpenUI defineComponent定义
   - Zod Schema验证（身份证18位、手机号格式）
   - Shadcn UI渲染器（Card、Form、Input、Button）
   - 完整测试覆盖

2. **BasicInfoForm组件**：基本信息表单（address, province, city, district, street）
   - OpenUI defineComponent定义
   - Zod Schema验证（地址字段）
   - Shadcn UI渲染器
   - 完整测试覆盖

3. **FileUploader组件**：文件上传组件（files, allowedTypes, maxSize）
   - OpenUI defineComponent定义
   - Zod Schema验证（文件类型、大小限制）
   - Shadcn UI渲染器（文件选择、列表显示、删除功能）
   - 完整测试覆盖

4. **OpenUI Library对象**：组装所有组件为Library
   - createLibrary组装IdentityForm、BasicInfoForm、FileUploader
   - 导出chatuiLibrary供Renderer使用
   - Library测试验证

5. **System Prompt**：供LLM使用的完整Prompt
   - 使用OpenUI CLI从Library生成
   - 包含OpenUI Lang语法规则
   - 包含所有组件签名和描述
   - 包含内置函数和使用示例
   - TypeScript模块导出

---

## Task文件内容概览

### Task 1: IdentityForm组件

**核心内容**：
- Shadcn UI渲染器：IdentityFormComponent.tsx（完整的React组件）
- OpenUI定义：IdentityForm.tsx（defineComponent）
- Zod Schema：姓名、身份证号（18位验证）、手机号验证
- 测试：OpenUI定义测试 + React渲染测试

**关键代码**：
```typescript
export const IdentityForm = defineComponent({
  name: 'IdentityForm',
  props: z.object({
    name: z.string().min(2),
    idNumber: z.string().regex(/^\d{18}$/),
    phone: z.string().optional()
  }),
  description: '身份验证表单组件...',
  component: ({ props }) => <IdentityFormComponent {...props} />
});
```

---

### Task 2: BasicInfoForm组件

**核心内容**：
- Shadcn UI渲染器：BasicInfoFormComponent.tsx
- OpenUI定义：BasicInfoForm.tsx
- Zod Schema：address、province、city、district、street
- 测试：OpenUI定义测试 + React渲染测试

**关键代码**：
```typescript
export const BasicInfoForm = defineComponent({
  name: 'BasicInfoForm',
  props: z.object({
    address: z.string().min(1),
    province: z.string().min(1),
    city: z.string().min(1),
    district: z.string().min(1),
    street: z.string().optional()
  }),
  description: '基本信息表单组件...',
  component: ({ props }) => <BasicInfoFormComponent {...props} />
});
```

---

### Task 3: FileUploader组件

**核心内容**：
- Shadcn UI渲染器：FileUploaderComponent.tsx（文件选择、列表显示）
- OpenUI定义：FileUploader.tsx
- Zod Schema：files数组、文件类型限制、大小限制（5MB）
- 测试：OpenUI定义测试 + React渲染测试

**关键代码**：
```typescript
export const FileUploader = defineComponent({
  name: 'FileUploader',
  props: z.object({
    files: z.array(z.object({...})).min(1).max(10),
    allowedTypes: z.array(z.enum(['pdf', 'jpg', 'png'])).optional(),
    maxSize: z.number().optional()
  }),
  description: '文件上传组件...',
  component: ({ props }) => <FileUploaderComponent {...props} />
});
```

---

### Task 4: OpenUI Library对象

**核心内容**：
- Library组装：lib/openui-library.ts
- createLibrary使用：组装所有组件
- Library测试：组件查找、prompt方法验证

**关键代码**：
```typescript
import { createLibrary } from '@openuidev/react-lang';
import { IdentityForm } from '@/components/openui/IdentityForm';
import { BasicInfoForm } from '@/components/openui/BasicInfoForm';
import { FileUploader } from '@/components/openui/FileUploader';

export const chatuiLibrary = createLibrary([
  IdentityForm,
  BasicInfoForm,
  FileUploader
]);
```

---

### Task 5: System Prompt生成

**核心内容**：
- Prompt生成脚本：scripts/generate-system-prompt.ts
- OpenUI CLI使用：npx @openuidev/cli generate
- 输出文件：generated/system-prompt.txt、generated/system-prompt.ts
- Prompt测试：内容验证、导入测试

**关键命令**：
```bash
npx @openuidev/cli@latest generate lib/openui-library.ts --out generated/system-prompt.txt
```

---

## 组件设计原则

### Zod Schema设计

- **扁平结构**: 避免深层嵌套
- **字段顺序**: 必需字段优先，最具辨识度的字段放位置0
- **验证规则**: 使用Zod内置验证（regex、min、max等）
- **参考文档**: docs/specs/data-model.md（完整Zod Schema定义）

### React渲染器设计

- **使用Shadcn UI**: 保持UI一致性
- **响应式布局**: 支持手机和桌面
- **错误处理**: 显示验证错误信息
- **事件处理**: 提交、取消、文件选择等
- **react-hook-form**: 集成Zod验证

### OpenUI组件定义

- **必需字段**: name、props、description、component
- **props使用Zod**: schema定义输入参数和验证规则
- **description**: 用于System Prompt，告诉LLM组件用途
- **参考文档**: docs/references/openui/openui-lang/defining-components.mdx

---

## 组件列表

| 组件名 | 用途 | 核心字段 | 验证规则 | 参考文档 |
|-------|------|---------|---------|----------|
| IdentityForm | 身份验证 | name, idNumber, phone | 身份证18位，手机号格式 | data-model.md (行173-200) |
| BasicInfoForm | 基本信息 | address, province, city, district, street | 地址字段长度验证 | data-model.md (行203-214) |
| FileUploader | 文件上传 | files, allowedTypes | 文件类型限制，大小限制（5MB） | data-model.md (行218-230) |

---

## 技术要点

### OpenUI组件定义规范

参考 `docs/references/openui/openui-lang/defining-components.mdx`:
- 必需字段：name、props、description、component
- props使用Zod schema定义
- component为React渲染器函数
- 使用 `.ref` 处理嵌套（本Phase不需要）

### Shadcn UI集成

- 使用 `Form`、`Input`、`Button`、`Card`、`Label` 等基础组件
- 使用 `cn()` utility合并样式（如需要）
- 使用 `lucide-react` 图标（FileUploader需要）
- react-hook-form + Zod resolver集成验证

### System Prompt生成

**方式1：CLI生成（推荐）**
```bash
npx @openuidev/cli@latest generate lib/openui-library.ts --out generated/system-prompt.txt
```

**方式2：程序化生成（动态场景）**
```typescript
import { generatePrompt } from '@openuidev/lang-core';
const systemPrompt = generatePrompt(library, options);
```

---

## 依赖关系

**输入依赖**:
- Phase 3完成（Markdown解析器生成组件定义）
- `docs/references/openui/openui-lang/defining-components.mdx`（OpenUI规范）
- `docs/references/openui/chat/nextjs.mdx`（集成方式）
- `docs/specs/data-model.md`（Zod Schema参考）
- Shadcn UI已配置（Phase 1完成）

**输出成果**:
- 3个OpenUI组件定义（IdentityForm、BasicInfoForm、FileUploader）
- 3个Shadcn UI渲染器
- OpenUI Library对象（chatuiLibrary）
- System Prompt文件（txt + ts模块）
- Prompt生成脚本
- 完整测试覆盖（10+测试文件）

---

## 验收标准

Phase 4完成验收：
- [ ] IdentityForm组件完成并测试通过（OpenUI定义 + Shadcn渲染器）
- [ ] BasicInfoForm组件完成并测试通过
- [ ] FileUploader组件完成并测试通过
- [ ] OpenUI Library对象创建完成（包含3个组件）
- [ ] System Prompt生成成功（使用CLI）
- [ ] System Prompt内容验证正确（包含所有组件签名）
- [ ] 所有组件可正确渲染和交互（浏览器验证）
- [ ] 所有测试通过（20+测试用例）
- [ ] Git提交所有更改（5个commits）

---

## Git提交规划

预期commits：
1. `feat: create IdentityForm OpenUI component with Zod validation and Shadcn UI renderer`
2. `feat: create BasicInfoForm OpenUI component with address validation`
3. `feat: create FileUploader OpenUI component with file type and size validation`
4. `feat: create OpenUI Library object combining IdentityForm, BasicInfoForm, and FileUploader`
5. `feat: generate System Prompt using OpenUI CLI from chatuiLibrary`

---

## 下一步

完成后进入 **Phase 5: API路由实现**

---

## 更新日志

- **2026-04-20**: 创建Phase 4主索引文件，拆分为5个独立Task文件
- **2026-04-20**: 创建所有5个Task详细文档（task1-task5.md）