# Markdown配置规范

> 定义Markdown流程配置文件的格式、结构和示例

---

## Markdown文件格式

### 文件位置
```
flows/<flow-id>.md
```

示例：
```
flows/pension-application.md
flows/health-insurance.md
flows/business-license.md
```

**说明**：Markdown文件存放在项目根目录`flows/`，不暴露给客户端，仅在构建时解析。

### 文件命名规则
- 使用英文小写
- 单词间用连字符分隔
- 对应流程ID（如 `pension-application`）

---

## Markdown结构规范

### 必需部分

1. **流程元信息**（#标题）
2. **节点定义**（##标题，###子节点）

### 可选部分

3. **全局规则**
4. **组件引用**
5. **注释说明**

---

## 完整示例（养老金申请流程）

```markdown
# 养老金申请流程

## 流程元信息

流程ID: `pension-application`
rootComponent: `Stack`  # ← 必填：入口组件名称（OpenUI官方规范要求）
版本: `1.0.0`
适用人群: 60岁及以上居民
创建日期: 2026-04-18

---

## 节点定义

### 1. 身份验证

**节点ID**: `identity-verification`

**组件**: `IdentityForm`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| name | string | 必填 | 最小长度2字符 | 姓名 |
| idNumber | string | 必填 | 18位数字，符合身份证格式 | 身份证号 |
| phone | string | 可选 | 手机号格式（11位数字） | 联系电话 |

**规则定义**:

```yaml
验证规则:
  - idNumber必须符合中国身份证格式（18位数字）
  - 身份证号唯一性检查（可选）

计算规则:
  - 从身份证号提取出生日期
  - 从出生日期计算年龄（age）

条件分支规则:
  - 条件: age >= 60
    下一步: 基本信息
    说明: 标准流程

  - 条件: age < 60
    下一步: 特殊审核
    说明: 需提供特殊情况证明

数据保存规则:
  - 自动保存身份信息到后端
  - 记录节点完成时间
```

**下一步**: 根据 age 动态决定

---

### 2. 基本信息

**节点ID**: `basic-info`

**组件**: `BasicInfoForm`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| address | string | 必填 | - | 居住地址 |
| province | string | 必填 | 下拉选择，省份数据源 | 省份 |
| city | string | 必填 | 下拉选择，城市数据源 | 城市 |
| district | string | 必填 | 下拉选择，区县数据源 | 区县 |
| street | string | 可选 | - | 街道 |

**规则定义**:

```yaml
验证规则:
  - 地址信息必须完整（省市区必填）
  - 省市区联动验证（选择的省份必须包含该城市）

联动规则:
  - 省份 → 城市 → 区县 三级联动
  - 选择省份后，过滤城市列表
  - 选择城市后，过滤区县列表

自动填充规则:
  - 根据身份证号提取籍贯信息
  - 自动填充省份和城市（可选）
```

**下一步**: `材料上传`

---

### 3. 材料上传

**节点ID**: `file-upload`

**组件**: `FileUploader`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| files | array | 必填 | 文件类型、大小限制 | 申请材料 |

**规则定义**:

```yaml
文件类型限制:
  - 允许: pdf, jpg, png
  - 拒绝: 其他格式

文件大小限制:
  - 单个文件: 最大 5MB
  - 总大小: 最大 50MB

文件数量限制:
  - 最少: 1个文件
  - 最多: 10个文件

必需材料清单:
  1. 身份证复印件
  2. 户口本复印件
  3. 养老保险缴费证明
  4. 退休证明（如有）

验证规则:
  - 检查文件类型和大小
  - 检查必需材料是否齐全（AI辅助判断）
```

**下一步**: `提交审核`

---

### 4. 特殊审核（条件节点）

**节点ID**: `special-review`

**触发条件**: `age < 60`

**组件**: `SpecialReviewForm`

**字段定义**:

| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| reason | string | 必填 | 最少100字 | 申请理由 |
| proof | array | 必填 | 文件上传限制 | 特殊情况证明 |

**规则定义**:

```yaml
说明文本:
  - "您未达到法定退休年龄（60岁），请提供特殊情况证明"

验证规则:
  - 申请理由至少100字
  - 特殊情况证明文件必须上传

AI判断规则:
  - AI分析申请理由和证明材料
  - 判断是否符合特殊条件
  - 符合 → 材料上传
  - 不符合 → 流程终止，提示："不符合申请条件"
```

**下一步**: AI判断动态决定

---

### 5. 提交审核

**节点ID**: `submit-confirmation`

**组件**: `SubmitConfirmation`

**字段定义**: 无（仅显示确认信息）

**规则定义**:

```yaml
展示规则:
  - 显示所有已填写信息
  - 显示已上传材料列表
  - 用户确认后提交

提交规则:
  - 用户点击确认提交
  - 数据提交到后端审核系统
  - 生成申请编号
  - 流程完成
```

**下一步**: 流程完成

---

## Markdown语法规范

### 标题层级

- `#` 一级标题：流程名称
- `##` 二级标题：章节（流程元信息、节点定义）
- `###` 三级标题：节点名称
- `**粗体**`：字段、规则等子项标题

### 必需标记

使用明确的标记词：
- **节点ID**: `xxx`
- **组件**: `xxx`
- **字段定义**: 表格形式
- **规则定义**: YAML格式代码块

### 表格格式

字段定义使用标准Markdown表格：

```markdown
| 字段名 | 类型 | 是否必填 | 验证规则 | 说明 |
|--------|------|----------|----------|------|
| name | string | 必填 | 最小长度2字符 | 姓名 |
```

### 规则格式

规则定义使用YAML格式代码块：

```markdown
**规则定义**:

```yaml
验证规则:
  - xxx
条件分支规则:
  - 条件: xxx
    下一步: xxx
```

---

## root组件定义（必填）

**字段名**：`rootComponent`

**说明**：指定流程的入口组件（LLM输出的root statement）。

**必填原因**：OpenUI官方规范要求，缺失会导致Renderer无法渲染。

**配置示例**：

```markdown
---
流程ID: pension-application
rootComponent: Stack  # ← 必填：入口组件名称
---
```

**rootComponent选择规则**：
- 必须是容器组件（Stack、Card）
- 必须在组件库中已定义
- 不使用单一表单组件作为root

**错误示例**：
```markdown
---
rootComponent: IdentityForm  # ✗ 错误：单一表单无法包含子组件
---
```

**Markdown解析器职责**：
- 提取rootComponent字段
- 生成配置时包含在createLibrary的root字段
- 验证rootComponent是否在组件库中存在

**相关文档**：`docs/architecture/tech-stack.md` → "root字段约束"

---

## 解析规则

### 解析器需提取的内容

1. **流程元信息**：
   - 流程ID
   - 版本
   - 适用人群

2. **节点定义**：
   - 节点ID
   - 节点名称
   - 组件名称
   - 字段列表（字段名、类型、验证规则）

3. **规则定义**：
   - 验证规则
   - 计算规则
   - 条件分支规则
   - 数据保存规则

### 解析输出格式

解析器输出JSON对象，结构如下：

```typescript
interface FlowConfig {
  id: string;
  version: string;
  nodes: NodeConfig[];
}

interface NodeConfig {
  nodeId: string;
  nodeName: string;
  component: string;
  fields: FieldConfig[];
  rules: RuleConfig;
  nextNode?: string;
  conditions?: ConditionBranch[];
}

interface FieldConfig {
  name: string;
  type: string;
  required: boolean;
  validation: string;
  description: string;
}

interface RuleConfig {
  validations: string[];
  calculations?: string[];
  conditions?: ConditionBranch[];
  saveRules?: string[];
}

interface ConditionBranch {
  condition: string;
  nextNode: string;
  description: string;
}
```

---

## 业务人员编写指南

### 编写步骤

1. **创建流程文件**：
   - 在 `flows/` 目录创建 `.md` 文件
   - 文件名使用英文，对应流程ID

2. **编写流程元信息**：
   - 流程ID、版本、适用人群等

3. **定义节点**：
   - 从流程开始到结束，逐一定义节点
   - 每个节点包含：节点ID、组件、字段、规则

4. **定义字段**：
   - 使用表格形式清晰列出字段
   - 标注是否必填、验证规则

5. **定义规则**：
   - 使用YAML格式，结构清晰
   - 包含验证规则、条件分支规则等

6. **构建生成配置**：
   ```bash
   bun run scripts/build-flow-configs.ts
   ```
   - 解析Markdown文件
   - 生成TypeScript模块文件到 `generated/flow-configs/`

7. **审阅和测试**：
   - 技术人员审核生成的配置文件
   - 在系统中测试流程

### 最佳实践

1. **保持简洁**：每个节点职责单一，字段精简
2. **规则明确**：条件分支规则清晰，避免歧义
3. **组件命名规范**：使用统一的组件命名规范（如 IdentityForm、FileUploader）
4. **字段类型一致**：使用标准字段类型（string、number、array、date等）
5. **版本管理**：每次修改更新版本号

---

## 版本管理

### Markdown文件Git版本控制

- 所有Markdown配置文件纳入Git版本管理
- 每次修改提交commit，注明修改内容
- 版本号随修改更新

### 版本号规则

使用三段式版本号：`major.minor.patch`

- **major**：重大架构变更（如节点大幅调整）
- **minor**：功能新增（如新增节点、新增字段）
- **patch**：小修复（如修改字段验证规则）

示例：
- `1.0.0` → `1.1.0`（新增"特殊审核"节点）
- `1.1.0` → `1.1.1`（修改身份证号验证规则）

---

## 更新日志

- **2026-04-18**：创建本文档，定义Markdown配置规范