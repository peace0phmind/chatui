# Dividend Application Flow Skill

> 符合 Agent Skills 规范的红利领取流程技能包

## Skill 概述

**名称**: `dividend-application`

**描述**: 处理红利领取流程的完整配置和实现指南,包含保单列表入口、信息录入、收付费信息、信息确认、身份识别和申请结果6个节点。

**用途**: 当用户申请红利领取、红利申请、保单红利提取、领取红利金额、万能账户红利转入时使用此技能。

**触发关键词**: 红利领取、红利申请、保单红利提取、领取红利金额、万能账户红利转入

---

## 文件结构

```
dividend-application/
├── SKILL.md                              # 核心技能文件（Agent 指令）
├── README.md                             # 本文件（使用说明）
├── assets/
│   └── ui/
│       ├── policy-list-entry.md          # 节点1：保单列表入口（LB节点规则校验）
│       ├── info-input.md                 # 节点2：信息录入节点配置（XQ节点规则校验）
│       ├── payment-info.md               # 节点3：收付费信息节点配置（仅银行卡领取）
│       ├── confirmation.md               # 节点4：信息确认节点配置
│       ├── verification.md               # 节点5：身份识别节点配置（method分支）
│       └── result.md                     # 节点6：申请结果节点配置（edorStatus+getType组合提示）
└── references/
    ├── validation-rules.md               # 验证规则（规则校验、银行卡验证、身份认证验证）
    ├── routing-rules.md                  # 路由规则（checkStatus、getType、method分支）
    └── data-flow.md                      # 数据流转规则（Redis存储、保全订单状态流转）
```

**文件统计**: 共11个文件（2核心文件 + 6节点配置 + 3规则文件）

---

## 如何使用此 Skill

### 在 Agent 中使用

**步骤 1**: 确认 Skill 已被识别

在 Claude Code、GitHub Copilot 或其他兼容 Agent 中,输入:

```
/skills
```

应该看到 `dividend-application` 在可用技能列表中。

**步骤 2**: 激活 Skill

请求 Agent 实现红利领取流程:

```
"请根据 dividend-application skill 实现完整的红利领取流程界面"
```

或更具体:

```
"请实现 info-input 节点,包含险种选择、领取金额输入和XQ节点规则校验"
```

Agent 会自动激活此 skill,按照 SKILL.md 中的指令执行。

---

### 手动读取和使用

**步骤 1**: 首先阅读核心文件

```
阅读 SKILL.md → 了解流程概览、节点索引、执行规则
```

**步骤 2**: 按流程顺序加载节点文件

```
1. assets/ui/policy-list-entry.md → 实现保单列表入口（LB节点规则校验）
2. assets/ui/info-input.md → 实现信息录入（XQ节点规则校验）
3. assets/ui/payment-info.md → 实现收付费信息（仅银行卡领取场景）
4. assets/ui/confirmation.md → 实现信息确认
5. assets/ui/verification.md → 实现身份识别（method分支）
6. assets/ui/result.md → 实现申请结果（edorStatus+getType组合提示）
```

**注意**: 如果 `getType = "6"`（万能账户领取）,跳过第3步（payment-info节点）。

**步骤 3**: 按需加载规则文件

```
- references/validation-rules.md → 实现验证算法（LB+XQ节点规则校验、银行卡验证、身份认证验证）
- references/routing-rules.md → 实现条件路由（checkStatus、getType、method分支）
- references/data-flow.md → 实现数据流转（Redis存储、保全订单状态流转）
```

---

## Progressive Disclosure 工作原理

此 Skill 使用**渐进式披露**来高效管理上下文:

### 三层加载机制

**第 1 层：发现阶段**（Session 启动时）

- Agent 只加载 YAML frontmatter（`name`、`description`）
- Token 消耗：约 50-100 tokens
- 目的：判断 Skill 是否相关（红利领取关键词匹配）

**第 2 层：激活阶段**（任务匹配时）

- Agent 加载完整 SKILL.md 内容
- Token 消耗：约 5000-6000 tokens（符合规范推荐）
- 目的：获取流程概览、节点索引、执行规则、条件分支、数据流转、验证规则概览

**第 3 层：资源加载阶段**（按需）

- Agent 按流程执行顺序逐个加载节点文件
- Agent 按需加载规则文件（validation、routing、data-flow）
- Token 消耗：每个节点约 500-1000 tokens,每个规则文件约 2000-3000 tokens
- 目的：获取详细配置和算法细节

### 最佳实践

**✅ 推荐做法**:
- 按流程执行顺序逐个加载节点文件（节点1 → 节点6）
- 在需要验证算法时才加载 validation-rules.md
- 在需要路由判断时才加载 routing-rules.md
- 在万能账户场景（getType=6）时跳过payment-info节点

**❌ 避免**:
- 一次性加载所有节点和规则文件（会导致上下文膨胀）
- 在流程开始前加载所有规则文件（浪费 tokens）
- 在万能账户场景加载payment-info节点文件（无需银行卡填写）

---

## 跨工具使用指南

此 Skill 符合 [Agent Skills 开放规范](https://github.com/anthropics/skills),可在以下工具中使用:

### Claude Code

**激活方式**:
- 自动激活（基于 description 匹配红利领取关键词）
- 或手动激活：`/dividend-application`

**文件读取**: 使用 Read 工具读取节点和规则文件

### GitHub Copilot (VS Code)

**激活方式**:
- 在 `.agents/skills/dividend-application/` 目录放置此 Skill
- 在 Copilot Chat 中选择 Agent 模式

**文件读取**: Copilot 自动读取引用的 Markdown 文件

### OpenAI Codex

**激活方式**:
- 在项目目录放置此 Skill
- 在对话中提及"红利领取流程"、"红利申请"

**文件读取**: Codex 自动加载引用的文件路径

### 其他兼容 Agent

只要 Agent 支持 Agent Skills 规范,都可以使用此 Skill:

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
- 流程执行规则（标准流程 vs 万能账户流程）
- 条件分支规则概览（checkStatus、getType、method、edorStatus决策点）
- 数据流转规则概览（Redis存储、保全订单状态流转）
- 验证规则概览（LB+XQ节点规则校验、银行卡验证、身份认证验证）
- Gotchas（10个关键注意事项）
- 使用示例（4个代码示例）
- 输出格式要求
- Progressive Disclosure 工作原理

**目标读者**: Agent（主要）、开发者（辅助）

### assets/ui/*.md（节点配置文件）

每个节点文件包含:

- **节点信息**: 节点ID、名称、组件、执行顺序、前置节点、后置节点
- **字段定义**: 表格形式（字段名、类型、必填、验证规则、说明）
- **派生字段**: 自动计算的衍生字段
- **节点规则**: 该节点特有的规则
- **验证规则**: 引用 references/validation-rules.md
- **下一步路由**: 条件分支逻辑
- **API接口列表**: 该节点调用的接口清单
- **数据持久化**: 节点数据保存策略

**节点文件列表**:
1. `policy-list-entry.md`: 保单列表入口,LB节点规则校验,判断保单是否符合领取条件
2. `info-input.md`: 信息录入,选择险种、输入金额、选择领取方式,XQ节点规则校验（5分支）
3. `payment-info.md`: 收付费信息,填写银行卡信息（仅银行卡领取场景）
4. `confirmation.md`: 信息确认,显示领取详情、险种详情、万能账户费用提示
5. `verification.md`: 身份识别,method认证方式分支（4种认证方式）
6. `result.md`: 申请结果,edorStatus+getType组合提示（4种组合场景）

**目标读者**: Agent（实现节点）、开发者（理解字段）

### references/*.md（规则文件）

每个规则文件包含完整的算法细节和规则:

**validation-rules.md**:
- LB节点规则校验算法（保单状态、红利余额、保单类型、DBfilter黑名单）
- XQ节点规则校验算法（领取金额阈值、领取方式校验、反洗钱判断、影像件判断）
- 银行卡验证算法（银行签约验证、验证码确认、银行卡鉴权）
- 身份认证验证算法（短信验证、人脸识别验证）

**routing-rules.md**:
- 保单列表入口节点路由规则（checkStatus=0阻断、checkStatus=1通过）
- 信息录入节点路由规则（checkStatus 5分支路由）
- 领取方式路由规则（getType=2银行卡、getType=6万能账户）
- 身份识别节点路由规则（method数组解析、组合认证）
- 申请结果节点路由规则（edorStatus+getType组合提示）

**data-flow.md**:
- 节点间数据传递方式
- Redis存储策略（Key=edorOrderNo、TTL=86400秒）
- 保全订单状态流转（01申请中 → 02已提交 → SV已完成 → RM退回）
- 数据聚合方式（各节点数据汇总）

**目标读者**: Agent（实现算法）、开发者（理解规则）

---

## 交付说明

此 Skill 目录为**独立交付包**,可提供给其他团队独立使用。

### 交付内容

**完整内容包括**:
- ✅ SKILL.md：核心技能定义
- ✅ README.md：完整使用说明（本文件）
- ✅ assets/ui/：6个节点配置文件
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
- ❌ 辅助节点（影像件上传、补充资料、退回修改）

### 交付给其他团队

**使用场景**:
- 其他团队需要实现红利领取流程
- 其他团队需要学习流程配置格式
- 其他团队需要参考规则校验算法实现

**交付方式**:
1. 直接提供整个 `dividend-application/` 目录
2. 告知对方放置位置（如 `.agents/skills/dividend-application/`）
3. 告知对方阅读 `README.md` 了解使用方法

**注意事项**:
- 此 Skill 不依赖特定技术栈（可在 React、Vue、Angular 等任何框架实现）
- 此 Skill 不依赖特定数据库（可在 PostgreSQL、MySQL、MongoDB 等实现）
- 算法细节（如LB节点规则校验、银行卡验证）是通用的,可直接复用

---

## 技术栈无关性

此 Skill 设计为**技术栈无关**:

### 前端实现

**可在任何前端框架实现**:
- React + TypeScript
- Vue + JavaScript
- Angular
- Svelte
- 纯 HTML + JavaScript

**实现要点**:
- 读取节点配置文件中的字段定义
- 创建对应的表单组件（PolicyListEntry、InfoInput、PaymentInfo等）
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
- 实现LB节点规则校验算法
- 实现XQ节点规则校验算法
- 实现银行卡验证算法
- 实现数据持久化逻辑（Redis存储）
- 实现条件路由判断

### 数据库实现

**可在任何数据库实现**:
- PostgreSQL
- MySQL
- MongoDB
- SQLite
- Redis（Session存储）

**实现要点**:
- 设计 Redis 存储结构（参考 references/data-flow.md）
- 设计保全订单数据表
- 实现 Session 过期清理（TTL=86400秒）

---

## 验证算法说明

### 规则校验算法（LB节点 + XQ节点）

**完整算法在**: `references/validation-rules.md`

**LB节点规则校验包含内容**:
- 保单状态验证（在保状态）
- 红利余额验证（余额>=0）
- 保单类型验证（符合红利领取保单类型）
- DBfilter黑名单验证（保单不在黑名单）
- 完整的接口调用示例（endorRuleCheck接口）

**XQ节点规则校验包含内容**:
- 领取金额阈值验证（金额>=100元）
- 领取金额上限验证（金额<=红利余额+临时结息）
- 领取方式验证（getType为"2"或"6"）
- 险种勾选验证（至少勾选一个险种）
- 反洗钱阈值判断（checkStatus=3场景）
- 影像件判断（checkStatus=4场景）
- checkStatus 5分支判断逻辑（0阻断、1通过、2提示、3反洗钱、4影像件）
- 完整的接口调用示例

**复用方式**:
- 直接拷贝算法代码到你的项目
- 或按照算法描述用其他语言实现

### 银行卡验证算法

**完整算法在**: `references/validation-rules.md`

**包含内容**:
- 银行签约验证流程（normalBankSign发送验证码）
- 验证码确认流程（bankSignCodeSubmit确认签约）
- 银行卡鉴权验证（bankCardAuthentication鉴权）
- 验证顺序要求（签约 → 验证码确认 → 鉴权）
- 已签约银行卡场景处理（无需重新签约）

### 身份认证验证算法

**完整算法在**: `references/validation-rules.md`

**包含内容**:
- 短信验证流程（getPhoneList → sendSmsCode → validateSmsCode）
- 人脸识别流程（getFaceUrlDistribute → 外部人脸识别 → getFaceResultDistribute）
- 组合认证流程（method[0]="1_2"或"2_1"的解析逻辑）
- 无需认证场景（method[0]="4"直接提交）

---

## 条件路由说明

### 路由规则概览

**完整规则在**: `references/routing-rules.md`

**包含内容**:
- 保单列表入口节点路由（LB节点checkStatus判断）
- 信息录入节点路由（XQ节点checkStatus 5分支路由）
- 领取方式路由（getType=2银行卡 → payment-info，getType=6万能账户 → 跳过payment-info）
- 身份识别节点路由（method数组解析、组合认证顺序）
- 申请结果节点路由（edorStatus+getType组合提示）

**路由关键字说明**:

此 Skill 使用中文关键字（便于理解）:

- **如果**: 条件判断
- **否则**: 默认分支
- **路由到**: 下一步执行哪个节点
- **流程终止**: 流程结束,不再继续

**示例**:
```
如果 checkStatus = "0": 流程终止（弹窗提示阻断）
否则 checkStatus = "1":
  如果 getType = "2": 路由到 payment-info
  否则 getType = "6": 路由到 confirmation（跳过payment-info）
```

### LB节点路由规则

**触发条件**: policy-list-entry节点的checkStatus值

**分支逻辑**:
- **如果** checkStatus = "0"（阻断）: **流程终止**,弹窗提示"该保单暂不支持红利领取"
- **如果** checkStatus = "1"（通过）: **路由到** info-input节点

### XQ节点路由规则

**触发条件**: info-input节点的checkStatus值

**分支逻辑**:
- **如果** checkStatus = "0"（阻断）: **流程终止**,弹窗提示规则校验未通过
- **如果** checkStatus = "1"（通过）:
  - getType = "2": **路由到** payment-info节点
  - getType = "6": **路由到** confirmation节点（跳过payment-info）
- **如果** checkStatus = "2"（非阻断提示）: 弹窗确认后继续路由
- **如果** checkStatus = "3"（反洗钱）: **路由到** bbedorUrl补充资料
- **如果** checkStatus = "4"（需影像件）: **路由到** certFile上传影像件

### getType路由规则

**触发条件**: 领取方式字段getType值

**分支逻辑**:
- **如果** getType = "2"（银行卡领取）: 执行payment-info节点（填写银行卡）
- **如果** getType = "6"（万能账户领取）: 跳过payment-info节点,直接路由到confirmation节点

### method路由规则

**触发条件**: verification节点的method数组值

**分支逻辑**:
- **如果** method[0] = "1"（短信验证）: 执行短信验证流程
- **如果** method[0] = "2"（人脸识别）: 执行人脸识别流程
- **如果** method[0] = "1_2"（组合认证）: 先短信验证后人脸识别
- **如果** method[0] = "2_1"（组合认证）: 先人脸识别后短信验证
- **如果** method[0] = "4"（无需认证）: 直接提交申请

### edorStatus路由规则

**触发条件**: result节点的edorStatus+getType组合值

**分支逻辑**:
- **如果** edorStatus = "0" + getType = "2": 提示"领取金额预计在1-5个工作日内到账"
- **如果** edorStatus = "0" + getType = "6": 提示"转入万能账户成功"
- **如果** edorStatus = "2" + getType = "2": 提示"申请成功,请等待审批"
- **如果** edorStatus = "2" + getType = "6": 提示"申请成功,请等待审批"

---

## 数据流转说明

### 数据流转概览

**完整规则在**: `references/data-flow.md`

**包含内容**:
- 节点间数据传递方式
- Redis存储策略（Key=edorOrderNo、存储内容、TTL=86400秒）
- 保全订单状态流转（01申请中 → 02已提交 → SV已完成 → RM退回）
- 数据聚合方式（各节点数据汇总）

### 节点间数据传递

**数据流向**:
- policy-list-entry → 保单号、LB节点校验结果传递给 info-input
- info-input → 险种列表、领取金额、领取方式、保全订单号传递给后续节点
- payment-info → 银行卡信息传递给 confirmation（仅银行卡领取场景）
- confirmation → 确认信息传递给 verification
- verification → 身份认证结果、可回溯码传递给提交接口
- result → 提交结果展示给用户

### Redis存储策略

**存储时机**: 每个关键节点完成后保存数据到Redis

**Redis Key**: `edorOrderNo`（保全订单号,由saveEdorMian生成）

**存储内容**:
- **SaveEdorDTO**: 保全申请数据完整对象
  - edorOrderNo: 保全订单号
  - edorType: 保全类型（固定值"DB"）
  - contNo: 保单号
  - getType: 领取方式（"2"银行卡, "6"万能账户）
  - sumGetMoney: 合计领取金额
  - riskInfoList: 险种领取信息列表
  - bankInfo: 银行卡信息（银行卡领取场景）
  - idCardFrontOssKey: 身份证正面影像件（影像件场景）
  - idCardBackOssKey: 身份证反面影像件（影像件场景）

**TTL**: 86400秒（24小时后过期）

**过期处理**: Session过期后需重新开始流程,无法恢复历史数据

### 保全订单状态流转

**状态流转路径**:
1. **申请中（status="01"）**: saveEdorMian创建保全订单时设置
2. **已提交（status="02"）**: edorSubmit提交成功后更新
3. **已完成（status="SV"）**: edorStatus=0（无需审批）自动处理完成
4. **退回（status="RM"）**: 核心系统退回申请,需用户修改后重新提交

**状态查询**: queryEdorApplyData接口查询保全订单状态和数据

---

## 常见问题

### Q1: 此 Skill 是否只能用于红利领取？

**答**: 不是。虽然命名为"dividend-application",但此流程模式可复用于其他场景:
- 红利申请
- 保单红利提取
- 万能账户红利转入
- 需要银行卡填写和鉴权的任何流程

### Q2: 是否必须实现所有6个节点？

**答**: 取决于你的流程需求:
- 如果只支持银行卡领取（getType=2）: 必须实现所有6节点
- 如果只支持万能账户领取（getType=6）: 可以不实现 payment-info 节点（跳过银行卡填写）
- 如果需要简化: 可以合并某些节点（如 info-input + confirmation）

### Q3: 万能账户领取为什么跳过payment-info节点？

**答**: 万能账户领取场景（getType=6）红利直接转入保单关联的万能账户,无需填写银行卡信息,因此跳过payment-info节点。流程变为:
```
policy-list-entry → info-input → confirmation → verification → result
```
比银行卡领取流程少1个节点。

### Q4: checkStatus有5个分支,如何处理？

**答**: checkStatus是XQ节点规则校验结果,有5种状态:
- **checkStatus="0"（阻断）**: 流程终止,弹窗提示规则校验未通过
- **checkStatus="1"（通过）**: 继续流程,根据getType判断路由
- **checkStatus="2"（非阻断提示）**: 弹窗确认后允许继续
- **checkStatus="3"（反洗钱）**: 跳转bbedorUrl补充反洗钱资料
- **checkStatus="4"（需影像件）**: 跳转certFile上传身份证影像件

每个分支都有明确的处理逻辑,参考 `references/routing-rules.md`。

### Q5: method数组如何解析？

**答**: method是认证方式数组,method[0]为主要认证方式:
- **method[0]="1"**: 仅短信验证
- **method[0]="2"**: 仅人脸识别
- **method[0]="1_2"**: 组合认证（先短信后人脸）
- **method[0]="2_1"**: 组合认证（先人脸后短信）
- **method[0]="4"**: 无需认证

method[1]为次要认证方式（组合认证场景）。参考 `references/routing-rules.md`。

### Q6: 银行卡验证的顺序是什么？

**答**: 银行卡验证有严格的顺序:
1. **银行签约验证**（normalBankSign）: 发送验证码到用户手机
2. **用户输入验证码**: 界面输入验证码
3. **验证码确认**（bankSignCodeSubmit）: 确认签约
4. **银行卡鉴权**（bankCardAuthentication）: 鉴权验证

**注意**: bankCardAuthentication必须在bankSignCodeSubmit成功后执行。已签约银行卡无需重新签约,直接使用。

### Q7: edorStatus+getType组合提示如何判断？

**答**: 申请结果页需根据edorStatus和getType组合判断提示信息,**不要**仅根据edorStatus判断:

| edorStatus | getType | 提示信息 |
|-----------|---------|---------|
| "0" | "2"（银行卡） | "领取金额预计在1-5个工作日内到账,请您耐心等待" |
| "0" | "6"（万能账户） | "转入万能账户成功" |
| "2" | "2"（银行卡） | "申请成功,请等待审批,可在微信公众号查询变更进度" |
| "2" | "6"（万能账户） | "申请成功,请等待审批" |

共4种组合场景,参考 `references/routing-rules.md`。

### Q8: 规则文件是否可以修改？

**答**: 可以。此 Skill 是配置模板,你可以:
- 调整LB节点规则校验规则（如修改红利余额阈值）
- 调整XQ节点规则校验规则（如修改领取金额下限100元）
- 调整银行卡验证规则（如调整银行白名单）
- 调整路由逻辑（如增加新的checkStatus分支）

### Q9: 如何适配不同的业务需求？

**答**: 拷贝此 Skill 目录,修改节点配置和规则:
1. 拷贝 `dividend-application/` 目录
2. 重命名为你的流程名称（如 `survival-benefit-application/`）
3. 修改 SKILL.md 中的 description
4. 修改节点文件中的字段定义
5. 修改规则文件中的验证规则和路由逻辑

### Q10: Redis TTL过期后如何处理？

**答**: Redis TTL为86400秒（24小时）,过期后:
- Session数据自动清理
- 用户需重新开始流程,无法恢复历史数据
- 保全订单号（edorOrderNo）失效,需重新创建

---

## 示例项目

如果你想参考完整实现,可以查看:

**前端实现示例**（伪代码）:
```
generated/flow-configs/dividend-application-schema.ts
components/dividend-application/*.tsx
app/dividend-application/page.tsx
```

**后端实现示例**（伪代码）:
```
api/flow/dividend-application/route.ts
lib/validation/rule-check.ts
lib/flow/session.ts
```

**注意**: 这些示例不在本交付包中,需根据你的技术栈实现。

---

## 更新和维护

### Skill 版本管理

**当前版本**: `1.0.0`（见 SKILL.md metadata）

**版本号规则**:
- **major**: 重大架构变更（如节点大幅调整）
- **minor**: 功能新增（如新增节点、新增字段）
- **patch**: 小修复（如修改验证规则）

### 如何更新 Skill

当需要调整流程时:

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

此 Skill 使用中文关键字的原因:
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

如果你在使用此 Skill 时遇到问题或有改进建议:

**常见问题**: 见上方"常见问题"章节

**改进建议**: 可以直接修改节点文件和规则文件,无需联系原作者

**技术支持**: 本 Skill 为自包含交付包,不提供技术支持服务

---

## 许可和版权

此 Skill 为配置模板,你可以:
- ✅ 自由使用
- ✅ 自由修改
- ✅ 自由分发
- ✅ 集成到你的项目

无特定许可证要求,可按你的项目许可证处理。

---

**最后更新**: 2026-04-23
**版本**: 1.0.0
**符合规范**: Agent Skills Specification v1.0
