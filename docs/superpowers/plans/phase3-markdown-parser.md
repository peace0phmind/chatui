# Phase 3: Markdown解析器开发 - 实施计划

> **状态**: ⏳ Pending（等待执行）
> **依赖**: Phase 2完成
> **预计用时**: 2-3天

---

## Phase目标

开发Markdown解析器，将Markdown流程配置转换为OpenUI Component Library和System Prompt。

---

## 核心架构

**双层转换架构**:
```
Markdown配置（flows/*.md）
  ↓ 解析器核心
节点、字段、规则提取
  ↓ Zod Schema生成器
Zod验证Schema定义
  ↓ OpenUI Library生成器
defineComponent + createLibrary
  ↓ System Prompt生成
OpenUI Lang语法规则
  ↓ 构建脚本
TypeScript模块输出（generated/flow-configs/*.ts）
```

---

## 主要任务

### Task 1: 创建Markdown解析器核心逻辑

**目标**: 解析Markdown流程定义文件

**解析内容**:
- [ ] 流程元信息（流程ID、版本、适用人群）
- [ ] 节点定义（节点名称、类型、字段列表）
- [ ] 字段定义（字段名称、类型、验证规则）
- [ ] 规则定义（验证规则、条件分支规则）
- [ ] 组件映射（节点到OpenUI组件的对应）

**技术选型**:
- 使用 `marked` 或 `remark` 解析Markdown
- 自定义解析逻辑提取特殊结构

**输出**:
- `lib/markdown-parser.ts` - 解析器核心
- 解析结果为结构化JSON对象

---

### Task 2: 创建Zod Schema生成器

**目标**: 从Markdown字段定义生成Zod验证Schema

**生成逻辑**:
- [ ] 字段类型映射（string → z.string()）
- [ ] 验证规则转换（required → .required()）
- [ ] 自定义规则处理（regex、min、max等）
- [ ] Schema组合（z.object()）

**输出**:
- `lib/zod-generator.ts` - Zod schema生成器
- 生成的Zod schema供OpenUI组件使用

---

### Task 3: 创建OpenUI Library生成器

**目标**: 从解析结果生成OpenUI Component Library

**生成内容**:
- [ ] defineComponent配置
  - name（组件名称）
  - props（Zod schema）
  - description（组件描述）
  - component（React渲染器）
- [ ] createLibrary组装
  - 将所有组件组装为Library对象
- [ ] .ref处理（组件嵌套）
  - 使用ChildComponent.ref引用子组件

**输出**:
- `lib/openui-generator.ts` - OpenUI Library生成器
- 生成的Library对象供前端渲染使用

---

### Task 4: 创建构建脚本

**目标**: 构建时执行解析和生成流程

**脚本功能**:
- [ ] 扫描 `flows/*.md` 文件
- [ ] 调用解析器核心解析每个文件
- [ ] 调用各生成器生成配置
- [ ] 输出TypeScript模块到 `generated/flow-configs/`
- [ ] 添加到构建流程（package.json scripts）

**输出**:
- `scripts/build-flow-configs.ts` - 构建脚本
- `generated/flow-configs/*.ts` - 生成的配置模块

---

### Task 5: 测试解析器输出

**目标**: 验证生成的配置正确性

**测试内容**:
- [ ] 测试Markdown解析正确性
- [ ] 测试Zod schema生成正确性
- [ ] 测试OpenUI Library生成正确性
- [ ] 测试TypeScript模块导入
- [ ] 测试生成的System Prompt正确性

**测试用例**:
- 使用 `flows/pension-application.md` 作为测试输入
- 验证生成的配置符合预期

---

## 输出文件结构

```
generated/flow-configs/
├── pension-application.ts    # 养老金申请流程配置
│   ├── export const PensionApplicationLibrary
│   ├── export const PensionApplicationSchemas
│   └── export const PensionApplicationSystemPrompt
├── health-insurance.ts       # 医疗保险流程配置
└── business-license.ts       # 营业执照流程配置
```

---

## 技术要点

### Markdown格式规范

参考 `docs/specs/markdown-config-spec.md`:
- 流程元信息在开头
- 节点使用 `##` 和 `###` 标题层级
- 字段使用 `-` 列表项
- 规则使用特殊标记（如 `规则:`）

### Zod Schema映射规则

| Markdown字段类型 | Zod类型 |
|----------------|---------|
| string | z.string() |
| number | z.number() |
| boolean | z.boolean() |
| date | z.date() |
| file | z.custom() |

### OpenUI组件映射规则

| Markdown节点类型 | OpenUI组件 |
|-----------------|-----------|
| 表单节点 | Form组件 |
| 文件上传节点 | FileUploader组件 |
| 信息展示节点 | Card组件 |

---

## 依赖关系

**输入依赖**:
- Phase 2完成（完整数据库schema）
- `docs/specs/markdown-config-spec.md`（Markdown格式规范）
- `docs/architecture/naming-conventions.md`（命名约定）

**输出成果**:
- Markdown解析器核心
- Zod schema生成器
- OpenUI Library生成器
- 构建脚本
- 生成的TypeScript配置模块

---

## 验收标准

Phase 3完成验收：
- [ ] Markdown解析器核心完成
- [ ] Zod schema生成器完成
- [ ] OpenUI Library生成器完成
- [ ] 构建脚本完成并可执行
- [ ] 测试通过（pension-application.md解析正确）
- [ ] 生成的TypeScript模块可导入使用
- [ ] Git提交所有更改

---

## Git提交规划

预期commits：
1. `feat: create Markdown parser core logic`
2. `feat: create Zod schema generator`
3. `feat: create OpenUI Library generator`
4. `feat: create build script for flow configs`
5. `test: add parser output verification tests`

---

## 下一步

完成后进入 **Phase 4: OpenUI组件库建设**

---

## 更新日志

- **2026-04-20**: 创建Phase 3实施计划文档