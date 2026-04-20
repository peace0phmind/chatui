# E2E测试文档 - MVP验证

> 完整的养老金申请流程E2E测试实现指南

---

## 测试概述

**测试目标**: 通过一个完整的长流程测试，验证业务逻辑闭环是否正常工作。

**测试范围**: TC-001标准流程（年龄≥60）
- 身份验证 → 基本信息 → 材料上传 → 提交审核 → 流程完成

**测试环境**: 本地开发环境，真实AI API调用

---

## 文件结构

```
tests/
├── e2e/
│   └── pension-application.spec.ts    # 完整流程测试
├── pages/
│   └── ChatPage.ts                     # Chat页面封装（唯一POM）
└── fixtures/
    └── files/
        ├── id-card.pdf                 # 身份证复印件
        ├── household.jpg               # 户口本复印件
        └── pension-proof.pdf           # 养老保险缴费证明

playwright.config.ts                    # Playwright配置
scripts/generate-test-files.ts          # 测试文件生成脚本
```

---

## 实现步骤

### 步骤1: 安装依赖

```bash
# 安装Playwright
bun add -d @playwright/test

# 安装Playwright浏览器（需要网络稳定）
bunx playwright install chromium
```

**注意**: 如果浏览器安装失败（网络问题），请：

1. **手动安装**: 访问 https://playwright.dev/docs/browsers 手动下载
2. **使用镜像**: 设置环境变量 `PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright bunx playwright install chromium`
3. **跳过安装**: 在已有Chromium的系统上运行测试

---

### 步骤2: 生成测试文件

```bash
# 生成最小化PDF/JPG文件（用于文件上传测试）
bun test:generate-files
```

**生成的文件**:
- `tests/fixtures/files/id-card.pdf` - 最小化PDF
- `tests/fixtures/files/household.jpg` - 1x1像素JPG
- `tests/fixtures/files/pension-proof.pdf` - 最小化PDF

---

### 步骤3: 启动开发服务器

```bash
# 方式1: 手动启动（推荐，便于观察）
bun dev

# 方式2: Playwright自动启动（配置在playwright.config.ts）
# 无需手动启动，直接运行测试即可
```

---

### 步骤4: 运行测试

```bash
# 运行E2E测试（推荐）
bun test:e2e

# 或使用UI模式（可视化调试）
bun test:e2e:ui

# 或使用Debug模式（单步调试）
bun test:e2e:debug
```

---

### 步骤5: 观察执行过程

测试执行时会打印console日志：

```
📍 步骤1: 身份验证节点
✅ 步骤1完成: 身份验证提交成功

📍 步骤2: 基本信息节点
✅ 步骤2完成: 基本信息提交成功

📍 步骤3: 材料上传节点
✅ 步骤3完成: 材料上传成功

📍 步骤4: 提交审核节点
✅ 步骤4完成: 提交审核成功

📍 步骤5: 验证流程完成
🎉 流程完成！申请编号: 申请编号：PENSION-20260420-0001
```

---

## 测试实现说明

### ChatPage.ts - Page Object Model

**核心职责**:
- 页面导航到 `/flows/pension-application`
- 发送chat消息并等待AI响应
- 智能等待策略（检测 `networkidle`）

**关键方法**:
```typescript
async goto()               // 导航到流程页面
async sendMessage(msg)     // 发送消息并等待响应
```

**设计原则**:
- ✅ 页面级POM（符合Playwright最佳实践）
- ✅ 语义化Locator（`getByPlaceholder`, `getByRole`）
- ✅ 智能等待（基于 `waitForLoadState('networkidle')`）

---

### pension-application.spec.ts - 测试逻辑

**测试流程**:

```
步骤1: 身份验证
├── sendMessage("我想申请养老金")
├── waitFor: 姓名输入框出现
├── fill: 姓名、身份证号、电话
└── submit: 点击"下一步"

步骤2: 基本信息
├── waitFor: 地址输入框出现
├── fill: 省份、城市、区县、地址
└── submit: 点击"下一步"

步骤3: 材料上传
├── waitFor: 文件上传组件出现
├── uploadFiles: 三个测试文件
├── waitFor: 文件名显示
└── submit: 点击"下一步"

步骤4: 提交审核
├── waitFor: 确认页面出现
├── verify: 姓名、身份证号、地址显示
└── submit: 点击"确认提交"

步骤5: 流程完成
├── waitFor: "申请已提交"文本
├── verify: 申请编号生成
└── console: 打印申请编号
```

**关键特点**:
- ✅ Console日志：每个步骤打印进度
- ✅ 语义化等待：基于实际UI元素出现
- ✅ 完整验证：每个节点都有验证点
- ✅ 真实文件上传：上传实际PDF/JPG文件

---

## 等待策略

### AI响应等待

**策略1: API响应检测**
```typescript
await page.waitForResponse(
  resp => resp.url().includes('/api/chat') && resp.status() === 200
)
```

**策略2: Network Idle检测**
```typescript
await page.waitForLoadState('networkidle', { timeout: 30000 })
```

**策略3: UI元素出现检测**
```typescript
await page.getByLabel('姓名').waitFor({ state: 'visible', timeout: 30000 })
```

**优先级**: API响应 → Network Idle → UI元素

---

### 超时配置

| 操作类型 | 超时时间 | 原因 |
|---------|---------|------|
| Action Timeout | 30秒 | AI响应可能较慢 |
| Navigation Timeout | 30秒 | 页面初始加载 |
| Network Idle | 30秒 | 等待AI完全响应 |
| UI元素等待 | 30秒 | OpenUI渲染时间 |

---

## Locator策略

### 优先级排序

1. **语义化Locator（首选）**
   ```typescript
   getByLabel('姓名')         // 表单字段
   getByRole('button')        // 按钮
   getByText('张三')          // 文本验证
   getByPlaceholder('请输入') // 输入框
   ```

2. **Test ID Locator（备选）**
   ```typescript
   locator('[data-testid="submit-button"]')
   ```

3. **CSS Selector（最后选择）**
   ```typescript
   locator('input[type="file"]')  // 文件上传组件
   ```

---

## 失败处理

### 定位元素失败

**错误**: `Error: locator.waitFor: Timeout 30000ms exceeded`

**原因**:
- AI输出格式错误，OpenUI渲染失败
- 超时时间不够（AI响应慢）
- Locator策略不匹配实际UI

**解决**:
1. 查看HTML报告（`bun test:e2e:report`）
2. 使用Debug模式（`bun test:e2e:debug`）
3. 检查console日志（AI输出）
4. 增加超时时间（如 `timeout: 60000`）

---

### AI响应超时

**错误**: `Error: page.waitForLoadState: Timeout 30000ms exceeded`

**原因**:
- OpenAI API响应慢
- 网络连接问题
- API调用失败

**解决**:
1. 检查OpenAI API状态
2. 检查网络连接
3. 查看Network日志（Playwright Trace）
4. 增加超时时间

---

### 文件上传失败

**错误**: 文件名不显示

**原因**:
- 测试文件路径错误
- 文件上传组件未渲染
- 文件类型限制

**解决**:
1. 确认测试文件已生成（`bun test:generate-files`）
2. 检查文件路径是否正确
3. 检查OpenUI是否支持文件上传组件

---

## 测试命令说明

| 命令 | 用途 | 适用场景 |
|------|------|---------|
| `bun test:e2e` | 运行所有E2E测试 | CI/CD、验证测试通过 |
| `bun test:e2e:ui` | UI模式运行测试 | 开发阶段、可视化调试 |
| `bun test:e2e:debug` | Debug模式运行测试 | 单步调试、查看执行过程 |
| `bun test:generate-files` | 生成测试文件 | 首次运行测试前准备 |

---

## Playwright配置说明

### playwright.config.ts关键配置

```typescript
retries: 0                 // 本地测试不重试
workers: 1                 // 单线程（避免AI API并发限制）
actionTimeout: 30000       // 30秒（适应AI响应）
trace: 'on-first-retry'    // 失败时保存trace
reuseExistingServer: true  // 复用已启动的dev server
```

---

## 下一步建议

### 完成MVP验证后

1. **扩展测试场景**:
   - TC-002: 特殊流程（年龄<60）
   - TC-003: 验证失败场景（身份证格式错误）
   - TC-006: 文件类型验证

2. **优化测试稳定性**:
   - 增加retry机制（CI环境 `retries: 2`）
   - 优化等待策略（更智能的UI检测）
   - 添加截图保存（失败时自动截图）

3. **集成CI/CD**:
   - GitHub Actions自动化测试
   - 测试报告上传
   - 测试覆盖率统计

---

## 注意事项

### 网络问题

**浏览器下载失败**: 如果网络不稳定，Playwright浏览器下载可能失败。

**解决方案**:
1. 使用镜像：`PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright bunx playwright install chromium`
2. 手动下载：访问 https://playwright.dev/docs/browsers
3. 使用系统浏览器：跳过安装，直接运行测试

### API成本

**真实AI调用**: 每次测试都会调用OpenAI API，产生API成本。

**建议**:
- 本地开发：使用真实API验证逻辑
- CI环境：考虑使用Mock或预录制响应
- 频繁测试：使用UI模式单步调试

### 测试数据

**身份证号**: 测试使用真实的身份证格式（320106195603150123），1956年出生，年龄70岁。

**验证**: 确保年龄计算正确（age≥60 → 进入基本信息节点）。

---

**最后更新**: 2026-04-20
**实现状态**: ✅ MVP验证已完成