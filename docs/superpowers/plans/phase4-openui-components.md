# Phase 4: OpenUI组件库建设 - 实施计划

> **状态**: ⏳ Pending（等待执行）
> **依赖**: Phase 3完成
> **预计用时**: 3-5天

---

## Phase目标

定义基础OpenUI组件，创建完整的Component Library，生成System Prompt供LLM使用。

**前置条件**：Phase 1-2使用官方内置库openuiChatLibrary快速验证流程。

**Phase 4任务**：
- Task 4.1：定义IdentityForm组件（替换官方FormControl）
- Task 4.2：定义FileUploader组件（官方库未提供）
- Task 4.3：定义BasicInfoForm组件（替换官方FormControl）
- Task 4.4：创建自定义library（包含root字段）
- Task 4.5：切换Renderer使用自定义library

**迁移验证**：
- 保留openuiChatLibrary作为fallback
- 测试自定义库渲染效果
- 确保组件props定义符合业务需求

**参考**：`docs/architecture/tech-stack.md` → "组件库使用策略"

---

## 主要任务

### Task 1: 创建IdentityForm组件

**目标**: 身份验证表单组件（用于身份验证节点）

**组件设计**:
- [ ] 定义组件schema（Zod）
  - name（姓名）
  - idNumber（身份证号，18位）
  - phone（手机号）
- [ ] 实现React渲染器
  - 使用Shadcn UI Form组件
  - 集成验证规则显示
  - 提交按钮处理
- [ ] 定义组件描述（供System Prompt）

**文件**:
- `components/openui/IdentityForm.tsx`

---

### Task 2: 创建BasicInfoForm组件

**目标**: 基本信息表单组件（用于基本信息节点）

**组件设计**:
- [ ] 定义组件schema（Zod）
  - address（地址）
  - phone（联系电话）
  - email（邮箱）
- [ ] 实现React渲染器
  - 使用Shadcn UI Form组件
  - 地址输入组件
  - 验证逻辑
- [ ] 定义组件描述

**文件**:
- `components/openui/BasicInfoForm.tsx`

---

### Task 3: 创建FileUploader组件

**目标**: 文件上传组件（用于材料上传节点）

**组件设计**:
- [ ] 定义组件schema（Zod）
  - files（文件列表）
  - allowedTypes（允许类型：pdf、jpg）
  - maxSize（最大文件大小）
- [ ] 实现React渲染器
  - 使用Shadcn UI Button + Card
  - 文件选择界面
  - 上传进度显示
  - 文件类型验证
- [ ] 定义组件描述

**文件**:
- `components/openui/FileUploader.tsx`

---

### Task 4: 创建OpenUI Library对象

**目标**: 将所有组件组装为Component Library

**组装内容**:
- [ ] 使用 `defineComponent` 定义所有组件
- [ ] 使用 `createLibrary` 组装Library
- [ ] 定义组件关系（.ref嵌套）
- [ ] 导出Library对象供前端使用

**文件**:
- `lib/openui-library.ts`

**代码结构**:
```typescript
import { defineComponent, createLibrary } from '@openuidev/react-lang';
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

### Task 5: 生成System Prompt

**目标**: 为LLM生成包含所有组件信息的System Prompt

**生成方式**:
- [ ] 方式1：CLI生成（推荐）
  - 命令：`npx @openuidev/cli generate ./lib/openui-library.ts --out generated/system-prompt.txt`
- [ ] 方式2：程序化生成（动态场景）
  - 使用 `generatePrompt(library, options)`
- [ ] 验证生成的Prompt内容
  - 包含OpenUI Lang语法规则
  - 包含所有组件签名
  - 包含使用示例

**文件**:
- `generated/system-prompt.txt` 或 `generated/system-prompt.ts`

---

## 组件设计原则

### Zod Schema设计

- **扁平结构**: 避免深层嵌套
- **字段顺序**: 必需字段优先，最具辨识度的字段放位置0
- **验证规则**: 使用Zod内置验证（regex、min、max等）

### React渲染器设计

- **使用Shadcn UI**: 保持UI一致性
- **响应式布局**: 支持手机和桌面
- **错误处理**: 显示验证错误信息
- **事件处理**: 提交、取消、文件选择等

### 组件嵌套设计

- **.ref使用**: 子组件引用使用 `.ref`
- **renderNode**: 父组件渲染子节点使用 `renderNode()`
- **Union类型**: 使用 `z.union()` 支持多种子组件

---

## 组件列表

| 组件名 | 用途 | 核心字段 | 验证规则 |
|-------|------|---------|---------|
| IdentityForm | 身份验证 | name, idNumber, phone | 身份证18位，手机号格式 |
| BasicInfoForm | 基本信息 | address, phone, email | 邮箱格式，地址长度 |
| FileUploader | 文件上传 | files, allowedTypes | 文件类型限制，大小限制 |
| ApprovalCard | 审批展示 | status, approver, date | - |
| ResultCard | 结果展示 | result, nextSteps | - |

---

## 技术要点

### OpenUI组件定义规范

参考 `docs/references/openui/openui-lang/defining-components.mdx`:
- 必需字段：name、props、description、component
- props使用Zod schema定义
- component为React渲染器函数
- 使用 `.ref` 处理嵌套

### Shadcn UI集成

- 使用 `Form`、`Input`、`Button`、`Card` 等基础组件
- 使用 `cn()` utility合并样式
- 使用 `lucide-react` 图标

---

## 依赖关系

**输入依赖**:
- Phase 3完成（Markdown解析器生成组件定义）
- `docs/references/openui/openui-lang/defining-components.mdx`
- Shadcn UI已配置（Phase 1完成）

**输出成果**:
- IdentityForm、BasicInfoForm、FileUploader组件
- OpenUI Library对象
- System Prompt文件
- 组件使用示例

---

## 验收标准

Phase 4完成验收：
- [ ] IdentityForm组件完成并测试通过
- [ ] BasicInfoForm组件完成并测试通过
- [ ] FileUploader组件完成并测试通过
- [ ] OpenUI Library对象创建完成
- [ ] System Prompt生成成功
- [ ] System Prompt内容验证正确
- [ ] 组件可正确渲染和交互
- [ ] Git提交所有更改

---

## Git提交规划

预期commits：
1. `feat: create IdentityForm OpenUI component`
2. `feat: create BasicInfoForm OpenUI component`
3. `feat: create FileUploader OpenUI component`
4. `feat: create OpenUI Library object`
5. `feat: generate System Prompt using CLI`
6. `test: add component rendering tests`

---

## 下一步

完成后进入 **Phase 5: API路由实现**

---

## 更新日志

- **2026-04-20**: 创建Phase 4实施计划文档