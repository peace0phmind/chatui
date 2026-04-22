---
name: pension-application
description: 处理养老金申请流程的配置和实现。包含身份验证、基本信息收集、材料上传、特殊审核和提交确认5个节点。当用户提到养老金申请、退休申请、社会保障流程或年龄>=60岁的申请流程时使用此技能。
metadata:
  version: "1.0.0"
  flowId: "pension-application"
  targetAudience: "60岁及以上居民"
  nodeCount: 5
  created: "2026-04-20"
  updated: "2026-04-22"
---

# 养老金申请流程 Skill

## 流程概述

**流程名称**: 养老金申请流程

**流程用途**: 指导申请人完成养老金申请，包括身份验证、基本信息收集、材料上传、特殊审核和提交确认。

**适用场景**:
- 用户申请养老金或退休相关业务
- 用户年龄 >= 60 岁的社会保障申请
- 需要身份证验证、材料上传的流程

**流程节点总数**: 5个节点

---

## 流程节点索引

| 节点序号 | 节点ID | 节点名称 | 配置文件路径 | 说明 |
|---------|--------|---------|------------|------|
| 1 | `identity-verification` | 身份验证 | [assets/ui/identity-verification.md](assets/ui/identity-verification.md) | 验证身份证号，计算年龄，判断流程分支 |
| 2 | `basic-info` | 基本信息 | [assets/ui/basic-info.md](assets/ui/basic-info.md) | 收集居住地址，省市区三级联动 |
| 3 | `file-upload` | 材料上传 | [assets/ui/file-upload.md](assets/ui/file-upload.md) | 上传必需材料，AI辅助验证完整性 |
| 4 | `special-review` | 特殊审核 | [assets/ui/special-review.md](assets/ui/special-review.md) | 年龄<60岁的特殊情况审核 |
| 5 | `submit-confirmation` | 提交审核 | [assets/ui/submit-confirmation.md](assets/ui/submit-confirmation.md) | 确认信息，生成申请编号，完成流程 |

---

## 流程执行规则

### 标准流程（age >= 60）

**执行顺序**:
1. `identity-verification` → 身份验证
2. `basic-info` → 基本信息
3. `file-upload` → 材料上传
4. `submit-confirmation` → 提交审核

**说明**: 用户年龄达到法定退休年龄（60岁），按标准流程执行。

### 特殊流程（age < 60）

**执行顺序**:
1. `identity-verification` → 身份验证
2. `special-review` → 特殊审核（新增节点）
3. `basic-info` → 基本信息
4. `file-upload` → 材料上传
5. `submit-confirmation` → 提交审核

**说明**: 用户年龄未达到法定退休年龄，需经过特殊审核节点。

详细路由规则见：[references/routing-rules.md](references/routing-rules.md)

---

## 条件分支规则概览

### 身份验证节点分支

**触发条件**: `identity-verification` 节点计算出的 `age` 值

**分支逻辑**:
- **如果** `age >= 60`: **路由到** `basic-info` 节点（标准流程）
- **如果** `age < 60`: **路由到** `special-review` 节点（特殊审核流程）

### 特殊审核节点分支

**触发条件**: AI判断申请理由和证明材料是否符合特殊条件

**分支逻辑**:
- **如果** AI判断通过: **路由到** `file-upload` 节点
- **否则**: **路由到** 流程终止，提示："不符合申请条件"

详细条件分支规则见：[references/routing-rules.md](references/routing-rules.md)

---

## 数据流转规则概览

### 节点间数据传递

**数据流向**:
- `identity-verification` → 计算出 `age`、`birthDate`、`gender`、`region` 传递给后续节点
- `basic-info` → 地址信息传递给 `submit-confirmation`
- `file-upload` → 文件列表传递给 `submit-confirmation`
- 所有节点数据聚合到 `submit-confirmation` 进行最终确认

### 派生字段计算

**计算字段来源**: 从 `identity-verification` 节点的 `idNumber` 字段计算

- **出生日期**: 从身份证号第7-14位提取（格式：YYYYMMDD）
- **年龄**: 从出生日期计算周岁（当前年份 - 出生年份）
- **性别**: 从身份证号第17位判断（奇数=男，偶数=女）
- **籍贯**: 从身份证号前6位提取地区信息

**自动填充**: 籍贯信息可自动填充到 `basic-info` 节点的省份和城市字段。

详细数据流转规则见：[references/data-flow.md](references/data-flow.md)

---

## 验证规则概览

### 身份证验证

**验证要求**:
- 18位中国身份证格式
- 地区码验证、出生日期验证、校验码验证

**详细算法**: 见 [references/validation-rules.md](references/validation-rules.md) → "身份证验证算法"

### 省市区联动验证

**验证要求**:
- 省份、城市、区县必须三级联动
- 选择的省份必须包含该城市
- 选择的城市必须包含该区县

**详细规则**: 见 [references/validation-rules.md](references/validation-rules.md) → "地址联动验证"

### 文件验证

**验证要求**:
- 文件类型：pdf、jpg、png
- 单个文件最大 5MB，总大小最大 50MB
- 文件数量：最少1个，最多10个
- 必需材料清单验证

**详细规则**: 见 [references/validation-rules.md](references/validation-rules.md) → "文件验证规则"

---

## Gotchas（关键注意事项）

### 跨工具使用注意事项

1. **文件路径引用**:
   - 所有节点文件和规则文件使用相对路径引用
   - 示例：`assets/ui/identity-verification.md`（从 SKILL.md 开始）

2. **节点文件加载顺序**:
   - Agent 应按流程执行顺序加载节点文件
   - 不一次性加载所有节点文件（避免上下文膨胀）

3. **条件关键字中文**:
   - 使用中文关键字：**如果**、**否则**、**路由到**
   - 使用双星号强调关键字（便于识别）

4. **派生字段计算时机**:
   - `age` 字段在 `identity-verification` 节点计算完成后立即判断分支
   - **不要** 在后续节点中重新计算 age

5. **节点数据持久化**:
   - 每个节点完成后保存数据到 Session
   - `submit-confirmation` 节点聚合所有节点数据

6. **Session 过期管理**:
   - Session 24小时后过期
   - 过期后需重新开始流程

7. **必需材料清单**:
   - AI辅助判断材料完整性
   - **不要** 仅凭文件名判断，需分析文件内容

8. **特殊审核终止条件**:
   - AI判断不通过时，流程**立即终止**
   - **不要** 路由到其他节点

---

## 使用示例

### 示例 1：实现身份验证节点

**步骤**:
1. 读取节点配置文件：[assets/ui/identity-verification.md](assets/ui/identity-verification.md)
2. 按字段定义创建表单组件
3. 实现身份证验证算法（见 [references/validation-rules.md](references/validation-rules.md)）
4. 实现派生字段计算（birthDate、age、gender、region）
5. 根据 `age` 值判断下一步路由

**代码示例**（伪代码）:

```typescript
// 读取节点配置
const nodeConfig = readMarkdown('assets/ui/identity-verification.md');

// 创建表单
const form = createForm(nodeConfig.fields);

// 验证身份证
if (validateChineseIdNumber(form.idNumber)) {
  // 计算派生字段
  const birthDate = extractBirthDate(form.idNumber);
  const age = calculateAge(birthDate);

  // 判断路由
  if (age >= 60) {
    routeTo('basic-info');
  } else {
    routeTo('special-review');
  }
}
```

### 示例 2：实现条件分支路由

**步骤**:
1. 在 `identity-verification` 节点完成后，获取 `age` 值
2. 应用条件分支规则（见 [references/routing-rules.md](references/routing-rules.md)）
3. **如果** `age >= 60`: **路由到** `basic-info`
4. **如果** `age < 60`: **路由到** `special-review`

**代码示例**（伪代码）:

```typescript
// 获取 age 值
const age = session.data.age;

// 应用路由规则
if (age >= 60) {
  loadNodeConfig('assets/ui/basic-info.md');
  setCurrentNode('basic-info');
} else {
  loadNodeConfig('assets/ui/special-review.md');
  setCurrentNode('special-review');
}
```

### 示例 3：处理特殊审核 AI 判断

**步骤**:
1. 读取 `special-review` 节点配置
2. 收集申请理由和证明材料
3. 调用 AI 分析内容
4. **如果** AI判断通过: **路由到** `file-upload`
5. **否则**: 流程终止，提示："不符合申请条件"

**代码示例**（伪代码）:

```typescript
// AI 判断
const aiResult = await analyzeSpecialReview({
  reason: form.reason,
  proofFiles: form.proof
});

if (aiResult.approved) {
  routeTo('file-upload');
} else {
  terminateFlow('不符合申请条件');
}
```

---

## 输出格式要求

当 Agent 使用此 skill 实现流程时，应创建以下文件结构：

```
generated/flow-configs/
├── pension-application-schema.ts      # TypeScript 类型定义

components/pension-application/
├── IdentityForm.tsx                   # 身份验证组件
├── BasicInfoForm.tsx                  # 基本信息组件
├── FileUploader.tsx                   # 材料上传组件
├── SpecialReviewForm.tsx              # 特殊审核组件
└── SubmitConfirmation.tsx             # 提交确认组件

app/pension-application/
└── page.tsx                           # 流程主页面

__tests__/flows/
└── pension-application.test.ts        # 集成测试
```

---

## Progressive Disclosure 工作原理

此 skill 使用渐进式披露来高效管理上下文：

1. **发现阶段**（Session 启动时）:
   - Agent 只加载 YAML frontmatter（`name`、`description`）
   - 判断是否相关

2. **激活阶段**（任务匹配时）:
   - Agent 加载完整 SKILL.md 内容（约 5000 tokens）
   - 获取流程概览、节点索引、执行规则

3. **资源加载阶段**（按需）:
   - Agent 按流程顺序逐个加载节点文件
   - 按需加载规则文件（validation-rules.md、routing-rules.md、data-flow.md）

**关键原则**: **不要**一次性加载所有节点和规则文件，避免上下文膨胀。

---

## 交付说明

此 skill 目录为**独立交付包**，可提供给其他团队独立使用：

**交付内容包括**:
- 本文件（SKILL.md）：核心技能定义
- README.md：完整使用说明
- assets/ui/：5个节点配置文件
- references/：3个规则文件（包含完整算法和规则）

**交付目录不包含**:
- 项目其他技术文档（docs/）
- 项目源代码
- 项目依赖库

**自包含特性**:
- 所有必需的算法细节都在 `references/` 目录中
- 不依赖外部文档或项目资源
- 其他团队可以直接使用此 skill 目录

---

## 版本管理

**当前版本**: `1.0.0`

**版本号规则**:
- **major**: 重大架构变更（如节点大幅调整）
- **minor**: 功能新增（如新增节点、新增字段）
- **patch**: 小修复（如修改验证规则）

**更新记录**:
- `1.0.0` (2026-04-20): 初始版本，包含5个节点
- `1.0.1` (2026-04-22): 重构为 Agent Skills 规范格式