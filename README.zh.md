# 内联界面 · DeepSeek Harness 插件

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[English](README.md) · [中文](README.zh.md)

dsh-genui —— DeepSeek Harness 的插件。Agent 用图表、示意图、地图、计划和表单直接作答，内容内联渲染在对话里，不再贴 Markdown 表格。

模型在回复里写一个 `ui` 代码块：

````
```ui
$seats = 12
$plan = "Pro"
price = $plan == "Pro" ? 29 : 12
Card("报价", [
  Row([Choice($plan, ["Basic", "Pro"]), Slider($seats, 1, 50, label: "席位")]),
  Metric("月总额", "$" + fmt(price * $seats)),
  Button("选 " + $plan, Send("选 " + $plan + "，" + $seats + " 个席位"), variant: "primary")
])
```
````

回复里出现一张卡片：带方案切换、席位滑块和实时总额。拖动滑块，卡片当场重算，不再请求模型。点按钮，选中的内容作为用户的下一条消息发出去。

`app` 代码块则运行一个自包含的 HTML 页面，装在禁止联网的沙箱里。

![登录明细看板](docs/demo/login-dashboard.png)

## 能力一览

| 能力 | 说明 |
|---|---|
| 88 个组件，分 10 组 | 布局、内容、数据、输入、小组件、媒体、项目、开发、管理、证据 |
| 176 个可运行示例 | 侧边栏「内联界面」页里逐个查看和操作 |
| 受限的文件读取 | `Load(path)`、`Snippet(path, from, to)`、`Image(path)` 只读会话工作目录、会话临时目录、系统临时目录和设置里加的目录 |
| 仓库实时状态 | `Changes()`、`Commits()`、`PullRequest()` 用 git 和 `gh` 只读子命令取数 |
| 规格先检查再发出 | `render_ui` 工具先编译规格并回报诊断，结果不过关就不进对话 |
| 订单大屏 | `orders` 代码块画订单大屏，数据由 MCP 工具取回后原样写进回复 |
| 主题跟随主机 | 组件颜色全部来自主机令牌，亮色与暗色各自成立 |

## 组件分组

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

完整目录和每个组件的参数见 [docs/MANUAL.md](docs/MANUAL.md)。

## 安装

先克隆仓库，再在 **插件 → 添加插件** 里指向这个目录；也可以装成 profile 依赖：

```bash
dsh plugin --profile <profile 名> add <本仓库路径>
```

Host 半部分和浏览器半部分一起加载。新会话会拿到组件参考。

从源码构建：

```bash
bun install        # 装依赖
npm run build      # 生成 index.js 与 client.js（需要 bun 在 PATH 上）
npm run typecheck  # tsc --noEmit
```

## 出现在哪里

| 位置 | 形式 |
|---|---|
| 对话里 | 回复中的 `ui` 或 `app` 代码块变成卡片或页面 |
| 侧边栏 | 「内联界面」入口打开组件库，含浏览和试验台 |
| 会话视图 | 「订单监控」标签页 |
| 右侧栏 | 订单大屏可固定到右侧 |

## 设置

| 设置 | 默认 | 作用 |
|---|---|---|
| 教新会话这门语言 | 开 | 把组件参考加进新会话的系统提示词 |
| 允许 Web 查询 | 开 | 允许图片搜索、地理编码、地图瓦片 |
| 额外目录 | 空 | 除工作区外，规格可读的绝对路径 |

关闭「允许 Web 查询」后，所有出站请求停止，相关组件显示「查询已关闭」。

## 安全边界

| 边界 | 做法 |
|---|---|
| 文件读取 | 只允许四个根：会话工作目录、临时目录下的插件目录、系统临时目录、设置里加的目录 |
| 路径穿越 | 两侧都做 realpath 解析后比较，符号链接逃不出去 |
| 文件大小 | 数据 2 MB、图片 5 MB、音频 25 MB，超限报出实际大小和上限 |
| Web 请求 | 只连公网地址，DNS 解析在连接内部校验，每次跳转重新校验 |
| `app` 代码块 | iframe 加 `sandbox="allow-scripts"`，禁止网络访问 |
| 仓库读取 | 只读，用 git 和 gh 的只读子命令 |

## 限制

- 卡片的 `$state` 存在浏览器里，两个人看到各自的滑块值。
- `Changes()`、`Commits()`、`PullRequest()` 需要会话工作目录里有 git 仓库；没有时显示可运行示例。
- `Threads()` 和 `Environments()` 报告主机未公开委派树和工作区列表，不编造数据。
- `Chart` 的 `line` 和 `area` 画成逐行横条，数据点多时看起来像多行条。

## 文档

| 文档 | 内容 |
|---|---|
| [docs/MANUAL.md](docs/MANUAL.md) | 中文手册：架构、规格语言、组件目录、安全边界、MCP 接数据 |
| [docs/ORDER-MCP.md](docs/ORDER-MCP.md) | 中文说明：订单大屏接 MCP 数据的三步流程与字段契约 |
| [docs/DETAIL.md](docs/DETAIL.md) | 英文细说明：卡片如何出现、规格能读什么、Web 查询、设置与限制 |

## 目录结构

| 路径 | 职责 |
|---|---|
| `src/core` | 规格语言：词法、语法、校验、求值、组件目录、数据解析 |
| `src/logic` | 纯逻辑：图表数学、日历数学、图标名解析、回复拼接 |
| `src/diagram` | 流程图与序列图的 Markdown 解析与布局 |
| `src/app` | 88 个组件的渲染实现 |
| `src/dom` | DOM 运行时：React Native 组件映射、样式转换、图标 |
| `src/host` | Host 半部分：提示词、工具、路由、文件读取、Web 查询 |
| `gallery` | 176 个示例规格和它们的数据 |
| `scripts` | 构建脚本 |

## 来源与致谢

本插件是 [anh-chu/paseo-plugin-genui](https://github.com/anh-chu/paseo-plugin-genui)（Paseo 的 Generative UI 插件，Apache-2.0）的移植。组件语言、88 个组件目录、gallery 示例和围栏/画廊/渲染架构都来自上游项目，作者是 anh-chu。本仓库做的是面向 DeepSeek Harness 的适配：Host 半部分（`src/host/`，含系统提示词段落、HTTP 路由和 `render_ui` 工具）、React Native 原语到 DOM 的映射（`src/dom/`）、以及 Harness 槽位注册（`src/client.tsx`）都为本主机重写。原始设计与示例的功劳属于上游作者。

## 许可证

[MIT](LICENSE)。上游项目为 Apache-2.0，两种许可相互兼容。
