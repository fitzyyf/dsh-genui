# 内联界面手册

DeepSeek Harness 插件 `dsh-genui` 的实现方式与使用方式。

---

## 一、这个插件解决什么问题

普通对话里，模型只能用文字和 Markdown 表格作答。图表、示意图、表单、可调参数的计算器都做不了，只能贴一段代码或一张图。

内联界面让模型在回复里直接画可交互的卡片。用户在对话里就能拖动滑块、切换选项、点击按钮，卡片当场重算，不需要再问一次模型。

| 场景 | 没有插件 | 有插件 |
|---|---|---|
| 展示订单趋势 | 文字描述 + Markdown 表格 | 带面积图、指标卡、区域明细的大屏 |
| 让用户选方案 | 列成编号清单，等用户回文字 | 每个方案一张卡，点按钮即回 |
| 算报价 | 给公式，用户自己算 | 滑块调参，总额实时变 |
| 解释流程 | 写一段步骤说明 | 流程图 + 可点击的步骤详情 |

---

## 二、整体架构

插件分两半：Host 半部分跑在 DSH 进程里，UI 层跑在浏览器里。

```
┌───────────────────────────── DSH 进程 ─────────────────────────────┐
│                                                                    │
│  ┌──────────────── Host 半部分（index.js，600 KB）──────────────┐  │
│  │                                                              │  │
│  │  1. 系统提示词段落     把组件语言教给模型                      │  │
│  │  2. render_ui 工具     回复前检查规格                          │  │
│  │  3. HTTP 路由          文件读取、仓库查询、Web 查询             │  │
│  │     /api/dsh-genui                                            │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
│                             │ 挂在 DSH 已有的 webServer 上          │
└─────────────────────────────┼──────────────────────────────────────┘
                              │ GET ?operation=...&args=...
┌─────────────────────────────┼──────── 浏览器 ──────────────────────┐
│                             │                                      │
│  ┌──────────────── UI 层（client.js，867 KB）──────────────────┐  │
│  │                                                            │  │
│  │  槽位注册   围栏层 / 画廊 / 会话视图 / 右侧栏标签            │  │
│  │  DSL 编译   词法 → 语法 → 校验 → 求值                       │  │
│  │  组件渲染   88 个组件 → DOM                                 │  │
│  │  状态管理   $state 存在浏览器，滑动不请求模型                │  │
│  └────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────┘
```

**关键点**：插件不监听任何端口，不起常驻进程，不占独立服务。路由是 DSH 自己 webServer 下面的一个路径。

---

## 三、实现方式

### 3.0 来源说明

本插件是 [anh-chu/paseo-plugin-genui](https://github.com/anh-chu/paseo-plugin-genui)（Paseo 的 Generative UI 插件）向 DeepSeek Harness 的移植。组件语言、88 个组件的目录、gallery 示例和围栏/画廊/渲染的架构都来自上游项目，作者为 anh-chu。本仓库做了面向本主机的适配：Host 半部分（`src/host/`：系统提示词段落、HTTP 路由、`render_ui` 工具）、React Native 原语到 DOM 的映射（`src/dom/`）、以及 Harness 槽位注册（`src/client.tsx`）是为本主机重写的。

### 3.1 目录结构

| 层 | 文件数 | 行数 | 职责 |
|---|---|---|---|
| `src/core` | 36 | 18,842 | DSL：词法、语法、校验、求值、组件目录、各数据类型解析 |
| `src/logic` | 20 | 3,136 | 纯逻辑：图表数学、日历数学、图标名解析、回复拼接 |
| `src/diagram` | 5 | 1,040 | 流程图与序列图的 Markdown 解析与布局 |
| `src/app` | 27 | 10,378 | 88 个组件的渲染实现 |
| `src/dom` | 6 | 1,623 | DOM 运行时：React Native 组件映射、样式转换、图标 |
| `src/host` | 13 | 2,607 | Host 半部分：提示词、工具、路由、文件读取、Web 查询 |

### 3.2 规格语言（DSL）

模型写的不是 JSON，是一门小语言。一门语言比 JSON 短，也更容易在流式输出里逐步成形。

```
$seats = 12
$plan = "Pro"
price = $plan == "Pro" ? 29 : 12

Card("报价", [
  Row([Choice($plan, ["Basic", "Pro"]), Slider($seats, 1, 50, label: "席位")]),
  Metric("月总额", "$" + fmt(price * $seats), tone: "good")
])
```

| 语法 | 含义 |
|---|---|
| `$x = 8` | 状态变量，输入控件绑定它 |
| `name = expr` | 普通变量，不可被控件改 |
| `f = (a, b) => expr` | 函数 |
| 每行一个表达式 | 该表达式渲染成组件 |
| `Card("标题", [...])` | 第一个位置参数是标题，第二个是子元素数组 |
| `label: "席位"` | 具名参数放最后 |
| `tone: "good"` | 色调：`neutral` / `good` / `warn` / `bad` / `info` |

支持 JS 表达式：三元、`?.`、`??`、展开、解构、模板字符串、`Math.*`、`Object.keys`、数组方法。另有内置函数 `round(x, d)`、`fmt(x, d)`、`sum`、`Load(path)`。

**没有** `if`、`for`、重新赋值。要分支用三元，要循环用 `map`。

### 3.3 组件

88 个组件分 10 组：

| 分组 | 数量 | 代表组件 |
|---|---|---|
| 布局 | 8 | `Card` `Row` `Stack` `Grid` `Tabs` `Details` `Divider` `Carousel` |
| 内容 | 12 | `Text` `Callout` `Metric` `Badge` `Icon` `KeyValue` `Image` `File` `Entity` `Sources` `List` `Draft` |
| 数据 | 15 | `Table` `Chart` `Sparkline` `Progress` `Steps` `Timeline` `Tree` `Code` `Snippet` `Diff` `Diagram` `Calendar` `Gauge` `CalendarHeatmap` `SegmentedBar` |
| 输入 | 19 | `Slider` `Stepper` `Toggle` `Choice` `Radio` `Select` `Checklist` `ListEditor` `Input` `TextArea` `DateInput` `Rating` `Button` `Form` `Other` `OptionCards` `Swatches` `EditableTable` `FollowUps` |
| 小组件 | 4 | `Timer` `Quiz` `Flashcards` `Walkthrough` |
| 媒体 | 4 | `ImageSearch` `Gallery` `Map` `Hotspots` |
| 项目 | 6 | `Changes` `Commits` `PullRequest` `Threads` `Tests` `Json` |
| 开发 | 9 | `Logs` `StackTrace` `Findings` `Coverage` `Dependencies` `Pipeline` `Benchmark` `Waterfall` `Treemap` |
| 管理 | 7 | `Board` `Roadmap` `Status` `Plan` `Decision` `Estimate` `Environments` |
| 证据 | 4 | `Acceptance` `Compare` `Transcript` `Provenance` |

内置 **176 个可运行示例**，在侧边栏「内联界面」页可直接查看和操作。

### 3.4 动作

按钮点击可以触发五种动作：

| 动作 | 效果 |
|---|---|
| `Send("文字")` | 把文字填进输入框并发送，等于用户自己说话 |
| `Queue("文字")` | 暂存，等用户点 `Send` 时一起发出 |
| `Set($state, 值)` | 改一个状态变量，卡片重算 |
| `OpenUrl("https://…")` | 打开链接 |
| `Copy("文字")` | 复制到剪贴板 |

`Send` 走 DSH 自己的输入框通道（`setDraft` + `submit`），不经过插件路由。

### 3.5 槽位注册

UI 层往 DSH 的 6 个槽位注册内容：

| 槽位 | 内容 | 出现位置 |
|---|---|---|
| `conversation.chat.markdown.fence`（键 `ui`） | 交互卡片 | 回复里的 ```ui 代码块 |
| `conversation.chat.markdown.fence`（键 `app`） | 沙箱页面 | 回复里的 ```app 代码块 |
| `conversation.chat.markdown.fence`（键 `orders`） | 订单大屏 | 回复里的 ```orders 代码块 |
| `conversation.view` | 订单监控 | 会话头部标签行 |
| `sidebar.right.pane.tab` | 订单大屏（窄版） | 右侧栏标签页 |
| `main` + `sidebar.panellist` | 组件库 | 侧边栏「内联界面」 |

围栏语言必须小写，因为 Chat 用围栏语言的小写形式做分发键。

### 3.6 数据流

```
回复流式到达
    │
    ├─ 未完成 → 显示「正在构建界面…」
    │
    └─ 完成 → compileStreaming(code)
                │
                ├─ 编译失败 → 显示诊断信息 + 规格源码
                │
                └─ 编译成功 → evaluate(program, state, data)
                                │
                                ├─ 读文件？ → GET /api/dsh-genui?operation=loadData
                                │
                                └─ 渲染 88 个组件 → DOM
```

流式输出时，编译器会取「能编译的最长前缀」先画出来。所以卡片是边生成边长出来的，不是等全部写完才出现。

### 3.7 安全边界

| 边界 | 做法 |
|---|---|
| 文件读取 | 只允许四个根：会话工作目录、临时目录下的插件目录、系统临时目录、设置里加的目录 |
| 路径穿越 | 两侧都做 realpath 解析后比较，符号链接逃不出去 |
| 文件大小 | 数据 2 MB、图片 5 MB、音频 25 MB，超限报出实际大小和上限 |
| Web 请求 | 只连公网地址，DNS 解析在连接内部校验，每次跳转重新校验 |
| `app` 围栏 | iframe 加 `sandbox="allow-scripts"`，禁止网络访问 |
| 仓库读取 | 只读，用 `git` 和 `gh` 的只读子命令 |

### 3.8 已知限制

| 限制 | 原因 | 表现 |
|---|---|---|
| `Threads()` 与 `Environments()` 不可用 | DSH 不向插件公开委派树和工作区列表 | 显示说明文字，不编造数据 |
| `Chart` 的 `line`/`area` 是逐行横条 | 组件实现如此，不是真折线图 | 数据点多时看起来像多行条 |
| 卡片状态按浏览器保存 | `$state` 存在 localStorage | 两个人看到各自的滑块值 |
| 围栏不能固定到右侧 | 围栏不知道自己是哪个会话的槽位 | 需在会话视图里点「固定到右侧」 |

---

## 四、使用方式

### 4.1 安装

插件已装入 desktop profile。重新加载：插件管理里关闭再启用 `dsh-genui`。

### 4.2 让模型画卡片

直接说需求即可，模型会自己写 ```ui 代码块：

```
你：帮我做个报价计算器，按月付费，能调席位
```

也可以指定组件：

```
你：用 Decision 组件比较 PostgreSQL 和 SQLite
```

### 4.3 组件库

侧边栏「内联界面」→ 88 个组件、176 个示例。

| 区域 | 作用 |
|---|---|
| 浏览 / 试验台 | 切换模式 |
| 搜索框 | 按组件名搜索 |
| 分组标签 | 布局、内容、媒体、数据、输入、小组件、项目、开发、管理、证据 |
| 组件芯片 | 点开看该组件的全部示例 |
| 试验台 | 改规格，实时预览 |

试验台里改一行规格，下面的卡片立刻变。这是学这门语言最快的方式。

### 4.4 订单监控大屏

三种打开方式：

| 方式 | 操作 |
|---|---|
| 会话视图 | 会话头部点「订单监控」 |
| 右侧栏 | 大屏右上点「固定到右侧」 |
| 对话内 | 回复里写 ```orders 代码块 |

前两种显示演示数据，标题下标「演示数据，非真实订单」。要看真实数据，用下面的 MCP 方式。

### 4.5 设置项

| 设置 | 默认 | 作用 |
|---|---|---|
| 教新会话这门语言 | 开 | 把组件参考加进新会话的系统提示词 |
| 允许 Web 查询 | 开 | 允许图片搜索、地理编码、地图瓦片 |
| 额外目录 | 空 | 除工作区外，规格可读的绝对路径 |

关闭「允许 Web 查询」后，所有出站请求停止，相关组件显示「查询已关闭」。

---

## 五、结合 MCP 使用

这是订单大屏接真实数据的唯一方式。插件不直连任何订单系统。

### 5.1 为什么走 MCP

| 方式 | 换订单系统要改什么 | 认证怎么管 |
|---|---|---|
| 插件直连 HTTP | 改代码：地址、请求头、字段映射 | 存进插件设置，明文 |
| **MCP + 围栏** | **什么都不改**，换个 MCP 工具 | 由 MCP 自己管 |

走 MCP 的好处是：认证留在 MCP 里，插件不碰密钥；字段映射由 Agent 在对话里完成，不用改代码。

### 5.2 三步流程

**第一步：让 Agent 查 MCP**

```
你：用 orders MCP 查 2026-12-01 到 2026-12-05 的每日订单汇总
```

Agent 调用 MCP，拿回一组行。

**第二步：Agent 把行写进 `orders` 围栏**

```orders
{
  "label": "2026-12-01 至 2026-12-05",
  "source": "orders MCP · daily_summary",
  "days": [
    {"date": "2026-12-01", "orders": 1200, "paid": 1160, "failed": 40, "refunded": 30, "gmv": 312000},
    {"date": "2026-12-02", "orders": 1350, "paid": 1300, "failed": 50, "refunded": 35, "gmv": 348000}
  ],
  "channels": [
    {"name": "自营商城", "orders": 1600, "gmv": 420000, "refundRate": 0.03}
  ],
  "regions": [
    {"name": "华东", "orders": 1500, "gmv": 400000, "refundRate": 0.03, "deliveryRate": 0.97, "change": 2.4}
  ]
}
```

**第三步：卡片出现**

回复里直接出大屏。所有数字从你给的行算出来。

### 5.3 字段契约

只有 `days` 必需，其余可省。省掉的部分不画。

| 字段 | 必需 | 含义 | 接受的别名 |
|---|---|---|---|
| `label` | 否 | 窗口标签 | — |
| `source` | 否 | 数据来源 | — |
| `days` | **是** | 每日行，至少一行 | `daily` |
| `days[].date` | **是** | ISO 日期 | `day` |
| `days[].orders` | 否 | 下单数 | `orderCount` `count` |
| `days[].paid` | 否 | 支付数，默认等于 `orders` | `paidOrders` |
| `days[].failed` | 否 | 失败数，默认 `orders - paid` | `failedOrders` |
| `days[].refunded` | 否 | 退款数 | `refundOrders` |
| `days[].gmv` | 否 | 成交额 | `amount` `revenue` |
| `channels[].name` | **是** | 渠道名 | `channel` |
| `channels[].orders` | 否 | 订单数 | `orderCount` |
| `channels[].gmv` | 否 | 成交额 | `amount` `revenue` |
| `channels[].refundRate` | 否 | 退款率 | `refunded` |
| `regions[].name` | **是** | 区域名 | `region` |
| `regions[].orders` | 否 | 订单数 | `orderCount` |
| `regions[].gmv` | 否 | 成交额 | `amount` `revenue` |
| `regions[].refundRate` | 否 | 退款率 | `refunded` |
| `regions[].deliveryRate` | 否 | 履约率，默认 1 | `delivered` |
| `regions[].change` | 否 | 环比，百分数 | `growth` |

费率可给 0–1 或 0–100，自动识别。日期读入后按升序排。

### 5.4 三种输入的结果

| 围栏内容 | 卡片 |
|---|---|
| 合法 JSON 含 `days` | 用你的数据画，标题显示日期区间和来源 |
| 空 | 画演示数据，标「演示数据，非真实订单」 |
| 格式错 | 红框说明原因，下方仍画演示数据 |

第三种是故意的：回复不能白屏，所以读失败也留一张可看的图，同时把原因说清楚。

### 5.5 让 Agent 照做的提示词

提示词里已经写明用法。如果想更明确，可以在提问时补一句：

```
查完后用 orders 围栏把每日行原样放进去，不要编造数字
```

模型收到「不要编造数字」时会照做，因为提示词里也这么要求了。

### 5.6 大屏会算出什么

所有数字都从 `days` 推导，不是写死的：

| 显示项 | 计算方式 |
|---|---|
| 成交总额 | `days[].gmv` 求和 |
| 订单量 | `days[].orders` 求和 |
| 支付成功率 | 支付数 ÷ 下单数 |
| 退款率 | 退款数 ÷ 支付数 |
| 环比 | 后一半与前一半对比 |
| 费率变化 | 两段各自的费率之差，单位是百分点 |
| 分析段 | 从上面这些值里挑最大最小、判断阈值 |

分析段的判据写在卡片底部，可核对：

> 以上结论按当期数据推导：环比为后一半与前一半对比，退款率高于 4.5% 标为需核对。

### 5.7 限制

| 限制 | 说明 |
|---|---|
| 只画已取回的行 | 大屏不会再查一次。真实数据下「切周期」按钮隐藏，数据就是那个窗口 |
| 失败原因按固定比例拆 | MCP 的日汇总通常不含原因维度。若你的工具能给出原因分布，需要另加读取逻辑 |
| 渠道和区域可省 | 省掉对应面板不出现 |
| 不缓存 | 每次渲染都从围栏内容重算，关掉对话再打开会重新编译 |

---

## 六、排错

| 现象 | 原因 | 处理 |
|---|---|---|
| 卡片显示「这个界面无法渲染」 | 规格编译失败 | 点「规格」看源码和诊断行号 |
| 卡片一直显示「正在构建界面…」 | 回复还在流式输出 | 等回复结束 |
| 显示「演示数据，非真实订单」 | 围栏是空的或读失败 | 看围栏内容，确认 JSON 合法且有 `days` |
| 侧边栏没有「内联界面」 | 插件未加载 | 插件管理里启用 `dsh-genui` |
| 会话头部没有「订单监控」 | 同上 | 同上，启用后刷新页面 |
| 点「固定到右侧」无反应 | 右侧栏服务尚未就绪 | 刷新页面后重试 |
| `Load("文件")` 报「只能读取…」 | 路径不在允许的四个根内 | 把文件复制到工作区或临时目录 |

---

## 七、文件位置

| 内容 | 路径 |
|---|---|
| 插件根目录 | `/Users/fitz/Documents/tools/genui-bundle/` |
| Host 半部分 | `index.js`（600 KB） |
| UI 层 | `client.js`（867 KB） |
| 组件库示例 | `gallery/*.ui`（176 个） |
| 示例数据 | `gallery/data/`、`gallery/images/` |
| 构建脚本 | `scripts/build.mjs` |
| 源码 | `src/` |
| 使用文档 | `docs/DETAIL.md`、`docs/ORDER-MCP.md`、本文件 |

重建：

```bash
cd /Users/fitz/Documents/tools/genui-bundle
npm run build      # 生成 index.js 与 client.js
npm run typecheck  # tsc --noEmit
```