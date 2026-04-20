# OpenUI (thesysdev/openui) 官方文档

> 来源：https://github.com/thesysdev/openui
>
> 保存日期：2026-04-18

---

## 重要区分

**这是 thesysdev/openui**，不是 wandb/openui！

- **thesysdev/openui**：运行时 Generative UI 框架（本项目需要的）
- **wandb/openui**：UI代码生成工具（完全不相关）

---

## 项目定位

OpenUI 是一个**全栈生成式 UI 框架**，核心特点：
- 紧凑的流式优先语言（OpenUI Lang）
- 比 JSON 格式节省高达 67% token
- 运行时动态渲染 UI
- 支持聊天助手、copilot 和交互式产品流程

**核心理念**："专为模型生成的 UI 设计的语言和框架"

---

## 核心架构流程

```
Component Library → System Prompt → LLM → OpenUI Lang Stream → Renderer → Live UI
```

**工作原理**：
1. 定义组件库（表单、图表、布局等）
2. 自动生成 System Prompt（告诉LLM允许使用哪些组件）
3. LLM 输出 OpenUI Lang 格式的UI描述（流式）
4. React 运行时实时解析并渲染
5. 用户看到动态生成的交互界面

---

## 核心功能特性

### 1. OpenUI Lang（核心语言）

**定位**：紧凑的结构化 UI 生成语言，专为流式输出设计

**优势**：
- Token 效率比 JSON 高 52.8%（平均）
- 适合流式传输（模型边生成边渲染）
- 简洁语法，易于LLM学习和输出

**示例对比**：

**JSON格式（Vercel方式）**：893 tokens
```json
{
  "type": "form",
  "props": {
    "title": "Contact Form",
    "fields": [
      {"name": "email", "type": "email", "label": "Email"},
      {"name": "message", "type": "textarea", "label": "Message"}
    ]
  }
}
```

**OpenUI Lang格式**：294 tokens
```
<Form title="Contact Form">
  <Field name="email" type="email" label="Email" />
  <Field name="message" type="textarea" label="Message" />
</Form>
```

---

### 2. 内置组件库

**开箱即用的组件**：
- **表单组件**：Input、Select、TextArea、Button 等
- **图表组件**：BarChart、LineChart、PieChart 等
- **表格组件**：Table、DataTable 等
- **布局组件**：Card、Container、Grid 等
- **聊天组件**：ChatMessage、ChatInput 等

**特性**：
- 基于 Shadcn UI 和 Radix UI
- 支持 TailwindCSS 样式
- 可扩展自定义组件

---

### 3. 流式渲染器

**React 运行时渲染器**：
- 实时解析 OpenUI Lang 流
- 随 token 到达逐步渲染 UI
- 支持增量更新和动态修改
- 响应式渲染（移动端和桌面端）

---

### 4. 组件库驱动的 Prompt 生成

**自动化 System Prompt**：
- 从允许的组件库自动生成 prompt
- 确保 LLM 只使用预定义组件
- 防止输出格式错误
- 支持自定义组件注册

---

### 5. 聊天和应用界面

**支持多种交互模式**：
- **聊天助手**：类似 ChatGPT 的对话界面
- **Copilot**：辅助用户完成任务的助手
- **交互式产品流程**：用户通过对话完成业务流程

---

## 技术架构

### 包结构

| 包名 | 功能 | 技术栈 |
|------|------|--------|
| `@openuidev/react-lang` | 核心运行时：组件定义、解析器、渲染器 | React |
| `@openuidev/react-headless` | 无头聊天状态管理、流式适配器 | React Hooks |
| `@openuidev/react-ui` | 预构建聊天布局和组件库 | React + TailwindCSS |
| `@openuidev/cli` | 脚手架应用和 System Prompt 生成 | Node.js CLI |

### 目录结构

```
openui/
├── packages/
│   ├── react-lang/       # 核心运行时
│   ├── react-headless/   # 无头聊天状态
│   ├── react-ui/         # 预构建 UI
│   └── openui-cli/       # CLI 工具
├── skills/openui/        # Claude Code 技能
├── examples/openui-chat/ # Next.js 示例应用
├── docs/                 # 文档站点
└── benchmarks/           # Token 效率基准测试
```

---

## 安装与使用

### 快速开始（脚手架）

```bash
# 创建新项目
npx @openuidev/cli@latest create --name genui-chat-app
cd genui-chat-app

# 设置环境变量
echo "OPENAI_API_KEY=sk-your-key-here" > .env

# 启动开发服务器
npm run dev
```

### 手动安装

```bash
npm install @openuidev/react-lang @openuidev/react-ui
```

---

## Token 效率基准测试

| 场景 | Vercel JSON | OpenUI Lang | 节省 |
|------|-------------|-------------|------|
| simple-table | 340 | 148 | -56.5% |
| contact-form | 893 | 294 | -67.1% |
| dashboard | 2247 | 1226 | -45.4% |
| **总计** | **10180** | **4800** | **-52.8%** |

**结论**：OpenUI Lang 在所有场景下都显著节省 token，平均节省 52.8%

---

## Agent Skill（Claude Code集成）

### 安装

```bash
npx skills add thesysdev/openui --skill openui
```

### 功能
- 自动生成 OpenUI Lang 代码
- 快速构建 Generative UI 应用
- 集成到 Claude Code 工作流

---

## 与 wandb/openui 的区别

| 特性 | thesysdev/openui | wandb/openui |
|------|-------------------|--------------|
| **定位** | 运行时 Generative UI 框架 | UI代码生成工具 |
| **使用方式** | 运行时动态渲染 | 生成静态代码供导出 |
| **交互模式** | 用户通过对话完成流程 | 开发者生成UI原型 |
| **技术栈** | React + OpenUI Lang | Python FastAPI + Monaco Editor |
| **适用场景** | 生产环境交互式应用 | 开发辅助工具 |

**关键区别**：
- **thesysdev/openui**：用户直接与生成的UI交互，完成实际业务流程
- **wandb/openui**：开发者用自然语言生成代码，然后导出到项目

---

## 示例应用场景

### 1. 对话式表单填写

**用户体验**：
- 用户："我想申请养老金"
- AI："好的，我来帮您填写申请表。请问您的姓名是什么？"
- 用户："张三"
- AI 实时生成姓名输入框，用户填写
- AI："请提供身份证号"
- AI 动态生成身份证输入框，用户填写
- AI 根据规则判断下一步，动态生成对应界面

**技术实现**：
- System Prompt 包含表单组件定义
- LLM 输出 OpenUI Lang 格式的表单描述
- React 渲染器实时渲染表单
- 用户填写数据，提交到后端

### 2. 动态仪表盘

**用户体验**：
- 用户："显示我上周的销售数据"
- AI 生成包含图表的仪表盘
- 用户："加上地区对比"
- AI 动态添加新图表
- 用户："修改为柱状图"
- AI 实时修改图表类型

**技术实现**：
- System Prompt 包含图表组件定义
- LLM 输出 OpenUI Lang 格式的仪表盘描述
- React 渲染器动态渲染和更新

### 3. 交互式产品流程

**用户体验**：
- 用户进入养老金申请流程
- AI 根据用户类型动态生成界面
- 普通用户：简化流程
- 特殊群体：增加特殊审核步骤
- AI 实时调整流程节点和界面

---

## 许可证

MIT License

---

## 相关链接

- **官方网站**：https://www.openui.com
- **Playground**：https://www.openui.com/playground
- **文档**：https://www.openui.com/docs
- **GitHub**：https://github.com/thesysdev/openui

---

## 总结

thesysdev/openui 是一个革命性的 Generative UI 框架，核心价值：
- **Token 效率**：节省 52.8% token，降低成本
- **流式渲染**：实时渲染，用户体验流畅
- **组件库驱动**：预定义组件，输出格式可靠
- **生产级应用**：适合运行时交互式应用，不仅是开发工具

这个框架完美适配"用户通过自然语言完成业务流程"的需求场景。