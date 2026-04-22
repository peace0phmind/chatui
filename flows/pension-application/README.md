# Pension Application Flow Skill

> 符合 Agent Skills 规范的养老金申请流程技能包

## Skill 概述

**名称**: `pension-application`

**描述**: 处理养老金申请流程的完整配置和实现指南，包含身份验证、基本信息收集、材料上传、特殊审核和提交确认5个节点。

**用途**: 当用户申请养老金、退休相关业务或年龄>=60岁的社会保障流程时使用此技能。

---

## 文件结构

```
pension-application/
├── SKILL.md                              # 核心技能文件（Agent 指令）
├── README.md                             # 本文件（使用说明）
├── assets/
│   └── ui/
│       ├── identity-verification.md      # 身份验证节点配置
│       ├── basic-info.md                 # 基本信息节点配置
│       ├── file-upload.md                # 材料上传节点配置
│       ├── special-review.md             # 特殊审核节点配置
│       └── submit-confirmation.md        # 提交审核节点配置
└── references/
    ├── validation-rules.md               # 验证规则（完整算法）
    ├── routing-rules.md                  # 路由规则（完整规则）
    └── data-flow.md                      # 数据流转规则
```

---

## 如何使用此 Skill

### 在 Agent 中使用

**步骤 1**: 确认 Skill 已被识别

在 Claude Code、GitHub Copilot 或其他兼容 Agent 中，输入：

```
/skills
```

应该看到 `pension-application` 在可用技能列表中。

**步骤 2**: 激活 Skill

请求 Agent 实现养老金申请流程：

```
"请根据 pension-application skill 实现完整的养老金申请流程界面"
```

或更具体：

```
"请实现 identity-verification 节点，包含身份证验证和年龄计算"
```

Agent 会自动激活此 skill，按照 SKILL.md 中的指令执行。

---

### 手动读取和使用

**步骤 1**: 首先阅读核心文件

```
阅读 SKILL.md → 了解流程概览、节点索引、执行规则
```

**步骤 2**: 按流程顺序加载节点文件

```
1. assets/ui/identity-verification.md → 实现身份验证
2. assets/ui/basic-info.md → 实现基本信息收集
3. assets/ui/file-upload.md → 实现材料上传
4. assets/ui/submit-confirmation.md → 实现提交确认
```

**注意**: 如果 `age < 60`，在第2步前插入 `assets/ui/special-review.md`。

**步骤 3**: 按需加载规则文件

```
- references/validation-rules.md → 实现验证算法
- references/routing-rules.md → 实现条件路由
- references/data-flow.md → 实现数据流转
```

---

## Progressive Disclosure 工作原理

此 Skill 使用**渐进式披露**来高效管理上下文：

### 三层加载机制

**第 1 层：发现阶段**（Session 启动时）

- Agent 只加载 YAML frontmatter（`name`、`description`）
- Token 消耗：约 50-100 tokens
- 目的：判断 Skill 是否相关

**第 2 层：激活阶段**（任务匹配时）

- Agent 加载完整 SKILL.md 内容
- Token 消耗：约 5000 tokens（符合规范推荐）
- 目的：获取流程概览、节点索引、执行规则

**第 3 层：资源加载阶段**（按需）

- Agent 按流程顺序逐个加载节点文件
- Agent 按需加载规则文件（validation、routing、data-flow）
- Token 消耗：每个节点约 500-1000 tokens，每个规则文件约 2000-3000 tokens
- 目的：获取详细配置和算法

### 最佳实践

**✅ 推荐做法**:
- 按流程执行顺序逐个加载节点文件
- 在需要验证算法时才加载 validation-rules.md
- 在需要路由判断时才加载 routing-rules.md

**❌ 避免**:
- 一次性加载所有节点和规则文件（会导致上下文膨胀）
- 在流程开始前加载所有规则文件（浪费 tokens）

---

## 跨工具使用指南

此 Skill 符合 [Agent Skills 开放规范](https://github.com/anthropics/skills)，可在以下工具中使用：

### Claude Code

**激活方式**:
- 自动激活（基于 description 匹配）
- 或手动激活：`/pension-application`

**文件读取**: 使用 Read 工具读取节点和规则文件

### GitHub Copilot (VS Code)

**激活方式**:
- 在 `.agents/skills/pension-application/` 目录放置此 Skill
- 在 Copilot Chat 中选择 Agent 模式

**文件读取**: Copilot 自动读取引用的 Markdown 文件

### OpenAI Codex

**激活方式**:
- 在项目目录放置此 Skill
- 在对话中提及"养老金申请流程"

**文件读取**: Codex 自动加载引用的文件路径

### 其他兼容 Agent

只要 Agent 支持 Agent Skills 规范，都可以使用此 Skill：

- 支持解析 YAML frontmatter
- 支持读取 Markdown 文件
- 支持相对路径引用
- 支持渐进式披露

---

## Skill 内容说明

### SKILL.md（核心文件）

**内容**:
- 流程概述（用途、适用场景）
- 流程节点索引（列出所有节点文件路径）
- 流程执行规则（标准流程 vs 特殊流程）
- 条件分支规则概览
- 数据流转规则概览
- 验证规则概览
- Gotchas（关键注意事项）
- 使用示例（代码伪代码）
- 输出格式要求
- Progressive Disclosure 工作原理

**目标读者**: Agent（主要）、开发者（辅助）

### assets/ui/*.md（节点配置文件）

每个节点文件包含：

- **节点信息**: 节点ID、名称、组件、执行顺序
- **字段定义**: 表格形式（字段名、类型、必填、验证规则、说明）
- **派生字段**: 自动计算的衍生字段
- **节点规则**: 该节点特有的规则
- **验证规则**: 引用 references/validation-rules.md
- **下一步路由**: 条件分支逻辑

**节点文件列表**:
1. `identity-verification.md`: 身份验证，计算年龄，判断分支
2. `basic-info.md`: 基本信息收集，省市区三级联动
3. `file-upload.md`: 材料上传，AI辅助验证完整性
4. `special-review.md`: 特殊审核（age < 60），AI判断
5. `submit-confirmation.md`: 提交确认，生成申请编号

**目标读者**: Agent（实现节点）、开发者（理解字段）

### references/*.md（规则文件）

每个规则文件包含完整的算法细节和规则：

**validation-rules.md**:
- 身份证验证算法（18位校验、地区码、出生日期、校验码计算）
- 手机号验证规则
- 省市区联动验证
- 文件验证规则（类型、大小、数量）
- 必需材料清单验证
- AI辅助验证规则

**routing-rules.md**:
- 标准流程路由（age >= 60）
- 特殊流程路由（age < 60）
- 各节点的具体路由规则
- AI判断路由逻辑（特殊审核）
- 流程终止条件

**data-flow.md**:
- 节点间数据传递方式
- 派生字段计算（age、birthDate、gender、region）
- Session 数据持久化策略
- 数据聚合方式（各节点数据汇总）

**目标读者**: Agent（实现算法）、开发者（理解规则）

---

## 交付说明

此 Skill 目录为**独立交付包**，可提供给其他团队独立使用。

### 交付内容

**完整内容包括**:
- ✅ SKILL.md：核心技能定义
- ✅ README.md：完整使用说明（本文件）
- ✅ assets/ui/：5个节点配置文件
- ✅ references/：3个规则文件（包含完整算法和规则）

**自包含特性**:
- ✅ 所有必需的算法细节都在 `references/` 目录中
- ✅ 不依赖外部文档或项目资源
- ✅ 其他团队可以直接使用此 Skill 目录
- ✅ 符合 Agent Skills 开放规范

**不包含内容**:
- ❌ 项目其他技术文档（docs/）
- ❌ 项目源代码
- ❌ 项目依赖库
- ❌ 项目特定配置

### 交付给其他团队

**使用场景**:
- 其他团队需要实现养老金申请流程
- 其他团队需要学习流程配置格式
- 其他团队需要参考验证算法实现

**交付方式**:
1. 直接提供整个 `pension-application/` 目录
2. 告知对方放置位置（如 `.agents/skills/pension-application/`）
3. 告知对方阅读 `README.md` 了解使用方法

**注意事项**:
- 此 Skill 不依赖特定技术栈（可在 React、Vue、Angular 等任何框架实现）
- 此 Skill 不依赖特定数据库（可在 PostgreSQL、MySQL、MongoDB 等实现）
- 算法细节（如身份证验证）是通用的，可直接复用

---

## 技术栈无关性

此 Skill 设计为**技术栈无关**：

### 前端实现

**可在任何前端框架实现**:
- React + TypeScript
- Vue + JavaScript
- Angular
- Svelte
- 纯 HTML + JavaScript

**实现要点**:
- 读取节点配置文件中的字段定义
- 创建对应的表单组件
- 实现验证算法（从 references/validation-rules.md）
- 实现条件路由（从 references/routing-rules.md）

### 后端实现

**可在任何后端语言实现**:
- Node.js (Express、NestJS)
- Python (Django、Flask)
- Java (Spring Boot)
- Go
- Ruby on Rails

**实现要点**:
- 实现身份证验证算法
- 实现数据持久化逻辑（Session 管理）
- 实现条件路由判断
- 实现材料上传处理

### 数据库实现

**可在任何数据库实现**:
- PostgreSQL
- MySQL
- MongoDB
- SQLite
- Redis（Session）

**实现要点**:
- 设计 Session 表（参考 references/data-flow.md）
- 设计节点数据表
- 实现 Session 过期清理

---

## 验证算法说明

### 身份证验证算法

**完整算法在**: `references/validation-rules.md`

**包含内容**:
- 18位格式验证
- 地区码验证（前6位）
- 出生日期验证（第7-14位）
- 校验码计算（第18位）
- 完整的 TypeScript/JavaScript 实现代码

**复用方式**:
- 直接拷贝算法代码到你的项目
- 或按照算法描述用其他语言实现

### 省市区联动验证

**完整规则在**: `references/validation-rules.md`

**包含内容**:
- 三级联动逻辑
- 数据源建议（如何获取省市区数据）
- 验证逻辑

### 文件验证规则

**完整规则在**: `references/validation-rules.md`

**包含内容**:
- 文件类型白名单
- 文件大小限制逻辑
- 文件数量限制逻辑
- 必需材料清单判断逻辑

---

## 条件路由说明

### 路由规则概览

**完整规则在**: `references/routing-rules.md`

**包含内容**:
- 标准流程路由图（age >= 60）
- 特殊流程路由图（age < 60）
- 每个节点的详细路由规则
- AI判断逻辑（特殊审核）
- 流程终止条件

### 路由关键字说明

此 Skill 使用中文关键字（便于理解）：

- **如果**: 条件判断
- **否则**: 默认分支
- **路由到**: 下一步执行哪个节点
- **流程终止**: 流程结束，不再继续

**示例**:
```
如果 age >= 60: 路由到 basic-info
否则: 路由到 special-review
```

---

## 数据流转说明

### 数据流转概览

**完整规则在**: `references/data-flow.md`

**包含内容**:
- 节点间数据传递方式
- 派生字段计算逻辑
- Session 数据结构
- 数据聚合方式
- Session 过期管理

### 派生字段说明

从身份证号自动计算：

- **出生日期**: 从身份证号提取
- **年龄**: 从出生日期计算（周岁）
- **性别**: 从身份证号判断（奇数=男，偶数=女）
- **籍贯**: 从身份证号提取地区信息

---

## 常见问题

### Q1: 此 Skill 是否只能用于养老金申请？

**答**: 不是。虽然命名为"pension-application"，但此流程模式可复用于其他场景：
- 退休申请
- 社会保障申请
- 年龄相关的审批流程
- 需要身份证验证的任何流程

### Q2: 是否必须使用 OpenUI 组件？

**答**: 不是。节点配置中的"组件名称"（如 `IdentityForm`）只是建议名称。
你可以在任何前端框架实现：
- React: 创建 IdentityForm.tsx
- Vue: 创建 IdentityForm.vue
- Angular: 创建 IdentityForm.component.ts

### Q3: 是否必须实现所有5个节点？

**答**: 取决于你的流程需求：
- 如果只支持 age >= 60: 可以不实现 `special-review` 节点
- 如果需要简化: 可以合并某些节点（如 basic-info + file-upload）

### Q4: 规则文件是否可以修改？

**答**: 可以。此 Skill 是配置模板，你可以：
- 调整验证规则（如修改年龄阈值）
- 调整文件类型限制
- 调整必需材料清单
- 调整路由逻辑

### Q5: 如何适配不同的业务需求？

**答**: 拷贝此 Skill 目录，修改节点配置和规则：
1. 拷贝 `pension-application/` 目录
2. 重命名为你的流程名称（如 `medical-claim/`）
3. 修改 SKILL.md 中的 description
4. 修改节点文件中的字段定义
5. 修改规则文件中的验证规则和路由逻辑

---

## 示例项目

如果你想参考完整实现，可以查看：

**前端实现示例**（伪代码）:
```
generated/flow-configs/pension-application-schema.ts
components/pension-application/*.tsx
app/pension-application/page.tsx
```

**后端实现示例**（伪代码）:
```
api/flow/pension-application/route.ts
lib/validation/id-number.ts
lib/flow/session.ts
```

**注意**: 这些示例不在本交付包中，需根据你的技术栈实现。

---

## 更新和维护

### Skill 版本管理

**当前版本**: `1.0.0`（见 SKILL.md metadata）

**版本号规则**:
- **major**: 重大架构变更（如节点大幅调整）
- **minor**: 功能新增（如新增节点、新增字段）
- **patch**: 小修复（如修改验证规则）

### 如何更新 Skill

当需要调整流程时：

1. **修改节点文件**:
   - 调整字段定义
   - 调整验证规则
   - 调整路由逻辑

2. **修改规则文件**:
   - 调整算法细节
   - 调整路由规则

3. **更新版本号**:
   - 在 SKILL.md 的 metadata.version 中更新
   - 在 SKILL.md 底部的"更新记录"中添加说明

4. **测试验证**:
   - 重新实现流程
   - 测试验证规则
   - 测试路由逻辑

---

## 相关资源

### Agent Skills 规范

- [Agent Skills GitHub](https://github.com/anthropics/skills)
- [Agent Skills 文档](https://agentskills.dev)
- [Best Practices](https://agentskills.dev/skill-creation/best-practices)

### 中文关键字说明

此 Skill 使用中文关键字的原因：
- 便于中文用户理解
- 便于中文团队沟通
- 减少翻译歧义

**关键字对照**:
- **如果** = if
- **否则** = else
- **路由到** = route to
- **流程终止** = flow termination

---

## 联系和反馈

如果你在使用此 Skill 时遇到问题或有改进建议：

**常见问题**: 见上方"常见问题"章节

**改进建议**: 可以直接修改节点文件和规则文件，无需联系原作者

**技术支持**: 本 Skill 为自包含交付包，不提供技术支持服务

---

## 许可和版权

此 Skill 为配置模板，你可以：
- ✅ 自由使用
- ✅ 自由修改
- ✅ 自由分发
- ✅ 集成到你的项目

无特定许可证要求，可按你的项目许可证处理。

---

**最后更新**: 2026-04-22
**版本**: 1.0.0
**符合规范**: Agent Skills Specification v1.0