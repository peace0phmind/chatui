# Task 4: 创建OpenUI Library (Part1: InfoInputForm)

**Task类型：** OpenUI Library实现
**对照文档：** `/Users/mind/zdjx/GuoMinPension/ApiGateway/docs/业务/红利领取/用户旅程/页面流程/信息录入流程.md`
**核心Form：** InfoInputForm（合并Form：险种选择+金额录入+领取方式）

---

## 一、任务定义

**目标：** 创建InfoInputForm组件（合并险种选择、金额录入、领取方式选择三个功能）

**文件路径：**
- Create: `generated/flow-configs/dividend-application-library.tsx`（Part 1）

**依赖：**
- Task 3: Zod Schemas已定义（InfoInputFormSchema）

**核心功能：**
1. 初始化调用edorPolicyDetails获取险种列表
2. 险种勾选（Checkbox.Group）
3. 金额录入（每个险种的Input）
4. 领取方式选择（Picker）
5. 合计金额实时计算
6. 点击"确认"触发endorRuleCheck(XQ)校验

---

## 二、对照ApiGateway文档分析

### 关键章节引用

**文档路径：** `docs/业务/红利领取/用户旅程/页面流程/信息录入流程.md`

**关键章节：**

| 章节 | 文档内容 | Task实现对应 |
|------|---------|------------|
| **三、页面初始化流程（3.1保单详情查询）** | "API调用：edorPolicyDetails，调用时机：页面加载完成后立即调用" | ✅ InfoInputForm初始化useEffect调用edorPolicyDetails |
| **三、页面初始化流程（3.2险种筛选逻辑）** | "红利账户筛选（accNoType===004）、险种有效性筛选（appFlag===1且invaliDate===空）、万能险判断（riskType===4）" | ✅ 前端筛选险种列表 + hasUniversalRisk判断 |
| **三、页面初始化流程（3.3领取方式选择逻辑）** | "万能险判断逻辑：存在riskType===4且有效险种时，显示万能账户领取方式选项" | ✅ payment数组根据hasUniversalRisk动态更新 |
| **四、用户操作步骤（4.1险种选择）** | "勾选险种Checkbox，实时计算合计金额，校验险种勾选数量（至少勾选1个险种）" | ✅ Checkbox.Group + 实时计算sumGetMoney |
| **四、用户操作步骤（4.2领取金额填写）** | "领取金额规则：最低100元、不超过余额、万能账户初始费用计算" | ⚠️ 需补充前端金额校验逻辑 |
| **四、用户操作步骤（4.3领取方式选择）** | "银行卡领取（getType=1）需填写银行卡、万能账户领取（getType=2）跳过payInfo" | ✅ Picker选择器 + getType判断 |
| **五、规则校验流程（5.1规则校验API调用）** | "调用时机：点击确认按钮，调用endorRuleCheck（checkPosition=XQ）" | ✅ handleConfirm触发endorRuleCheck |
| **五、规则校验流程（5.2checkStatus分支处理）** | "银行卡领取：创建订单→保存数据→跳转payInfo；万能账户领取：弹窗费用提示→创建订单→跳转confirm" | ✅ openui-action携带nextForm判断 |

---

### 文档关键数据结构对照

**PolicyDetailResp（edorPolicyDetails返回）文档定义：**

```typescript
{
  contNo: string;            // 保单号
  polNo: string;             // 保单流水号
  riskInfoList: Array<{      // 险种信息列表
    riskCode: string;        // 险种代码
    riskName: string;        // 险种名称
    riskType: string;        // 险种类型（"4"万能险）
    liveGetMoney: string;    // 红利余额
    tempInterest: string;    // 临时结息
    appFlag: string;         // 险种有效性标志（"1"有效）
    invaliDate: string;      // 失效日期（空表示有效）
    accNoType: string;       // 账户类型（"004"红利账户）
    transferPremiumRatio: string;  // 万能账户初始费用比例
  }>;
  bankInfoList: Array<{...}>;
  payment: Array<string>;    // 领取方式列表（"1"银行卡、"2"万能账户）
}
```

**Task实现InfoInputFormSchema对照：**

```typescript
InfoInputFormSchema = z.object({
  contNo: z.string(),
  edorType: z.string().default('DB'),
  riskInfoList: z.array(z.object({
    riskCode: z.string(),
    riskName: z.string(),
    riskType: z.string(),
    liveGetMoney: z.string(),
    tempInterest: z.string(),
    appFlag: z.string(),
    invaliDate: z.string(),
    accNoType: z.string(),
    transferPremiumRatio: z.string().optional()
  })),
  hasUniversalRisk: z.boolean().default(false),  // ✅ 新增字段（用于判断万能险）
  payment: z.array(z.string()).default(['2'])   // ✅ 领取方式列表
})
```

**✅ 验证结果：** Schema字段与文档PolicyDetailResp字段完全对应，新增hasUniversalRisk和payment字段用于前端逻辑判断

---

## 三、流程顺序冲突检查

### 检查1：初始化接口调用时机

**文档定义：**
- 页面加载完成后立即调用edorPolicyDetails（信息录入流程.md#三、页面初始化流程）

**Task实现：**
- InfoInputForm组件useEffect初始化时调用edorPolicyDetails

**验证结果：** ✅ **无冲突**，调用时机正确

---

### 检查2：Form合并合理性

**文档定义（信息录入流程.md）：**
- 信息录入页面包含：险种选择（步骤4.1）+ 领取金额填写（步骤4.2）+ 领取方式选择（步骤4.3）
- 用户在同一页面完成三个操作步骤后，点击"确认"按钮触发规则校验

**Task实现：**
- InfoInputForm合并险种选择+金额录入+领取方式为一个Form
- 点击"确认"按钮触发endorRuleCheck校验

**验证结果：** ✅ **Form合并合理**，符合文档定义的信息录入页面结构

**原计划问题（已修正）：**
- ❌ 原计划拆分为PolicySelectionForm + AmountInputForm两个独立Form
- ❌ 用户需要点击两次"下一步"按钮才能完成信息录入
- ❌ 与文档定义不符：信息录入是一个完整页面，不是分步表单

---

### 检查3：领取方式字典映射

**文档定义（信息录入流程.md#三、领取方式选择逻辑）：**
- payment数组："1"银行卡、"2"万能账户
- getType字段："1"银行卡领取、"2"万能账户领取

**Task实现：**
- payment数组：['2', '6']（银行卡、万能账户）
- getType字段："2"银行卡、"6"万能账户

**⚠️ 发现冲突：** 字典编码不一致！

**文档编码 vs Task实现编码：**

| 领取方式 | 文档编码 | Task实现编码 | 是否冲突 |
|---------|---------|------------|---------|
| 银行卡领取 | "1" | "2" | ❌ **冲突** |
| 万能账户领取 | "2" | "6" | ❌ **冲突** |

**修正建议：** 需要确认后端接口实际使用的字典编码，统一前后端字典映射

**可能原因：**
- 文档可能使用前端字典编码（"1"/"2"）
- 后端接口可能使用系统字典编码（"2"/"6"）
- 需要查阅接口实际DTO定义确认

---

### 检查4：规则校验分支处理

**文档定义（信息录入流程.md#五、规则校验流程）：**
- checkStatus=1（校验通过）：
  - 银行卡领取（getType=1）：创建订单→保存数据→跳转payInfo
  - 万能账户领取（getType=2）：弹窗费用提示→创建订单→跳转confirm

**Task实现：**
- openui-action携带nextForm判断：
  - getType=2 → nextForm='BankInfoForm'
  - getType=6 → nextForm='ConfirmationForm'

**✅ 验证结果：** 流程跳转逻辑正确，分支处理符合文档定义

---

## 四、Form划分合理性检查

### 检查维度1：页面完整性

**文档定义：** 信息录入页是一个完整页面（infoInput.tsx），用户在同一页面完成险种选择+金额录入+领取方式选择

**Form划分：** InfoInputForm包含三个功能模块，符合页面完整性原则

**✅ 验证结果：** Form划分合理，未拆分页面功能

---

### 检查维度2：用户操作连贯性

**文档定义：** 用户操作流程：查看险种列表 → 勾选险种 → 输入金额 → 选择领取方式 → 点击确认，是一个连贯的线性操作流程

**Form划分：** InfoInputForm在一个Form内完成所有操作，无需点击多次"下一步"按钮

**✅ 验证结果：** Form划分合理，用户操作连贯流畅

---

### 检查维度3：接口调用时机一致性

**文档定义：**
- edorPolicyDetails在页面初始化时调用（一次）
- endorRuleCheck在点击"确认"按钮时调用（一次）

**Form划分：** InfoInputForm初始化调用edorPolicyDetails，点击"确认"触发endorRuleCheck，调用时机一致

**✅ 验证结果：** 接口调用时机与文档定义一致

---

### 检查维度4：分支流程处理正确性

**文档定义：**
- 银行卡领取：需要填写银行卡信息（跳转payInfo页面）
- 万能账户领取：跳过payInfo页面，直接跳转confirm页面

**Form划分：** InfoInputForm根据getType判断跳转下一个Form，分支处理正确

**✅ 验证结果：** 分支流程处理与文档定义一致

---

## 五、实施步骤

### Step 1: 编写Library头部和Card组件

使用 Write tool 创建 `generated/flow-configs/dividend-application-library.tsx`：

```typescript
import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';
import { z } from 'zod';
import { DividendApplicationSchemas } from './dividend-application-schemas';
import { Card, Input, FormControl, Label, Button, Checkbox, Picker } from '@openuidev/react-ui';
import { callMcpInterface } from '@/lib/mcp-client';
import { useEffect } from 'react';

const CardDef = defineComponent({
  name: 'Card',
  props: z.object({ children: z.array(z.any()) }),
  description: '卡片容器组件',
  component: ({ props, renderNode }) => {
    const children = Array.isArray(props?.children) ? props.children : [];
    return (
      <Card className="w-full">
        {children.map((child, index) => (
          <div key={index} className="w-full">{renderNode(child)}</div>
        ))}
      </Card>
    );
  }
});
```

---

### Step 2: 添加InfoInputForm组件（核心实现）

继续添加InfoInputFormDef组件，实现：
- ✅ 初始化调用edorPolicyDetails
- ✅ 险种筛选逻辑（红利账户 + 有效险种）
- ✅ 万能险判断（hasUniversalRisk）
- ✅ 险种勾选（Checkbox.Group）
- ✅ 金额录入（每个险种的Input）
- ✅ 领取方式选择（Picker）
- ✅ 合计金额实时计算
- ✅ 点击"确认"触发endorRuleCheck(XQ)

（详细代码参见计划文档Task 4 Step 2）

---

### Step 3: 验证文件创建

Run: `wc -l generated/flow-configs/dividend-application-library.tsx`

Expected: 输出约150行（Card + InfoInputForm）

---

### Step 4: Commit Part1

Run: `git add generated/flow-configs/dividend-application-library.tsx && git commit -m "feat: create InfoInputForm (merged Form) with edorPolicyDetails init + endorRuleCheck(XQ) submit"`

---

## 六、验证要点

### 关键验证项

| 验证项 | Expected Output | 验证方式 |
|-------|----------------|---------|
| edorPolicyDetails调用时机 | 页面初始化时调用（useEffect） | 对照文档三、页面初始化流程 |
| 险种筛选逻辑 | accNoType===004 + appFlag===1 + invaliDate===空 | 对照文档三、险种筛选逻辑 |
| 万能险判断 | riskType===4时显示万能账户领取方式 | 对照文档三、领取方式选择逻辑 |
| 合计金额计算 | sum(liveGetMoney + tempInterest)实时计算 | 对照文档四、险种选择 |
| endorRuleCheck调用时机 | 点击"确认"按钮触发（checkPosition=XQ） | 对照文档五、规则校验流程 |
| 分支处理 | getType=2→BankInfoForm；getType=6→ConfirmationForm | 对照文档五、checkStatus分支处理 |

---

### ⚠️ 待确认项：字典编码冲突

**需要确认：**
1. 后端接口实际使用的getType编码是"1"/"2"还是"2"/"6"？
2. 需要查阅接口DTO定义或MCP Tool定义确认

**建议：**
- 查阅 `/Users/mind/zdjx/GuoMinPension/ApiGateway/src/main/java/.../dto/SaveEdorDTO.java`
- 查看getType字段的实际编码定义
- 统一前后端字典编码映射

---

## 七、总结

**✅ Form划分合理性：** InfoInputForm合并合理，符合信息录入页面完整性定义
**✅ 流程顺序正确性：** 初始化接口调用时机、规则校验调用时机、分支处理均正确
**⚠️ 字典编码冲突：** getType编码不一致，需确认后端实际编码

**下一步：**
- 确认后端getType字段编码定义
- 修正字典编码映射（如需要）
- 继续Task 5（BankInfoForm + ConfirmationForm）

---

**最后更新时间：** 2026-04-23
**文档版本：** v1.0.0