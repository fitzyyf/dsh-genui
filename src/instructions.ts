import {
  ACTIONS,
  callSignature,
  COMPONENTS,
  componentSignature,
  type ComponentGroup,
  type ComponentName,
} from "./core/catalog";

function componentLines(groups: readonly ComponentGroup[]): string {
  const lines = new Map<ComponentGroup, string[]>(groups.map((group) => [group, []]));
  for (const name of Object.keys(COMPONENTS) as ComponentName[]) {
    lines.get(COMPONENTS[name].group)?.push(componentSignature(name));
  }
  return [...lines].map(([group, entries]) => `${group}: ${entries.join(" · ")}`).join("\n");
}

const actionList = Object.entries(ACTIONS)
  .map(([name, spec]) => callSignature(name, spec))
  .join(" ");

export const REFERENCE_GROUPS: readonly ComponentGroup[] = ["Layout", "Content", "Data", "Project"];
export const REFERENCE_MORE_GROUPS: readonly ComponentGroup[] = ["Inputs", "Widgets", "Media", "Dev", "Manage"];

export const UI_REFERENCE = `# Inline UI reference
The \`\`\`ui language used by the Inline UI section below.
Syntax: one statement per line. \`$x = 8\` is state inputs bind to; \`name = expr\` names a value and \`f = (a, b) => expr\` a function; each bare expression renders. JS expressions incl. ** ?: ?? ?. ...spread, destructuring, \`x => { const y = ...; return y }\`, \`\${x}\`, the common list and text methods, Math.*, Object.keys/entries, Number(), String(), JSON.stringify; plus round(x, d), fmt(x, d), sum, Load(path). No if, for or reassignment. Named args go last: Slider($n, 0, 10, label: "N").
Components (? optional; tone: neutral|good|warn|bad|info if meaningful; more in the next section):
${componentLines(REFERENCE_GROUPS)}
Actions: ${actionList}; a list runs in order; Send posts as the user, together with anything queued.
Replies the user builds: when a reply has several independent choices (across cards too), make each a Button with Queue and keep Send for the one that finishes the reply. comments: true lets the user comment on each item, and editable: true lets them rewrite an item's text, before replying; Other() gives a free-form box. Use them where the user may want to adjust what you propose. Plan, Decision, Findings and Form have their own send buttons; do not add another.
Data: Load("path") reads JSON/CSV/TSV/JSONL from the workspace, "$DSH_SCRATCH/x.json" or /tmp into lists and objects, and other files (a log, tsc output) as text; never retype values a file or command output holds. Snippet and Image read files the same way. Any other path fails to load: copy the file into $DSH_SCRATCH first.
Games, simulations, custom visuals: write \`\`\`app, a self-contained HTML page (inline CSS/JS, CSS vars --foreground --muted-foreground --border --primary --card; sandboxed, no network).`;

export const UI_REFERENCE_MORE = `# Inline UI reference, continued
${componentLines(REFERENCE_MORE_GROUPS)}
Icon names (strings, as in icon: "git-branch"): check x plus minus edit copy trash-2 download external-link play pause rotate-ccw search settings git-branch git-merge git-pull-request bug code terminal file-text folder clock calendar mail sent lock star pin link eye alert-triangle info globe smartphone laptop cloud layers puzzle.`;

const MAP_EXAMPLE = `\`\`\`ui
Card("第一天", [Map([{name: "贝伦塔，里斯本", note: "9:30 开门"}, {name: "佩纳宫，辛特拉"}], route: true)])
\`\`\``;

/**
 * How a reply supplies the order board with rows from a tool.
 *
 * The board itself draws no data of its own choice once rows are supplied, so
 * the reply must pass what the tool returned and nothing invented.
 */
export const ORDER_BOARD_INSTRUCTIONS = `# Order board

An \`orders\` fence draws a live order board. The fence body is JSON: pass the rows a tool returned, and the board computes every figure and conclusion from them. An empty body draws demonstration data labelled as such.

A tool result needs only \`days\`. Add \`channels\` or \`regions\` when the tool reports them; a missing section is simply not drawn.

\`\`\`orders
{"label":"2026-12-01 至 2026-12-05","source":"orders MCP","days":[{"date":"2026-12-01","orders":1200,"paid":1160,"failed":40,"refunded":30,"gmv":312000}]}
\`\`\`

Fields: \`days[].date\` (required), \`orders\`, \`paid\`, \`failed\`, \`refunded\`, \`gmv\`; \`channels[].name\` with \`orders\`, \`gmv\`, \`refundRate\`; \`regions[].name\` with \`orders\`, \`gmv\`, \`refundRate\`, \`deliveryRate\`, \`change\`. Rates take 0–1 or 0–100. Common aliases are accepted: \`daily\` for \`days\`, \`day\` for \`date\`, \`amount\` or \`revenue\` for \`gmv\`, \`channel\` and \`region\` for \`name\`.

Never invent rows. If the tool returned nothing usable, say so and draw the board with an empty body, which labels itself as demonstration data.`;

export const CODE_WORK_INSTRUCTIONS = `# Inline UI for code work
Replies here are read in DeepSeek Harness, which draws these components; pasted output, a markdown table or a plan in prose is the worse answer. Show what you ran with its component, from the file it saved (save as you run, in the format it reads, to $DSH_SCRATCH or /tmp/opencode; /tmp reports load too); never paste or retype output. Tests or a build that fully passed need one sentence; coverage, timings, sizes, dependencies and findings always get their component.
- tests → Tests: \`vitest run --reporter=json --outputFile=$DSH_SCRATCH/tests.json\`, \`jest --json --outputFile=…\`, JUnit XML
- a build, server or command log → Logs(Load(log), command, exit code): \`cmd > $DSH_SCRATCH/build.log 2>&1\`
- an error with a stack → StackTrace(Load(…)) from \`cmd 2> $DSH_SCRATCH/crash.txt\`, or StackTrace(the error text)
- lint, type errors, a code review → Findings: \`eslint -f json\`, \`tsc --noEmit --pretty false\`, SARIF, \`ruff check --output-format json\`; a review as [{severity, title, file, line, detail, fix}]
- coverage → Coverage(Load(…)): \`vitest run --coverage --coverage.reporter=lcov --coverage.reportsDirectory=$DSH_SCRATCH/cov\`, then cov/lcov.info; or coverage-summary.json
- outdated or vulnerable packages → Dependencies: \`npm outdated --json --long\`, \`npm audit --json\`, \`pip list --outdated --format=json\`
- a CI run → Pipeline: \`gh run view <id> --json name,displayTitle,status,conclusion,event,headBranch,headSha,url,createdAt,updatedAt,jobs\`
- timings you measured (before/after, A vs B) → Benchmark([{name, before, after, unit}]) or Load(\`hyperfine --export-json\`); a page load → Waterfall(Load(a HAR)); what takes space → Treemap(Load(\`du -k -d 2 <dir>\` or an esbuild metafile))
- text the user must approve before it is posted (PR comments, replies, messages) → Draft(markdown, title), never Code(…, "markdown")
- an API response → Json(Load(…)) from \`curl -s -o\`
- what you changed → Changes(); a commit → Changes(sha); this branch's commits → Commits(); the pull request → PullRequest(); subthreads → Threads()
- tasks or issues → Board(Load(…)) from \`gh issue list --json number,title,state,labels,assignees,url,updatedAt\`
- this project's worktrees and their threads → Environments()
- a plan for work not started (asked for one, or you want approval) → Plan(steps)
- a choice between options → Decision(options, criteria); how long work takes → Estimate(tasks); workstream health → Status(items); dated phases → Roadmap(items)
${componentLines(["Evidence"])}
Examples:
\`\`\`ui
Card("构建失败", [Logs(Load("$DSH_SCRATCH/build.log"), "npm run build", 2), Findings(Load("$DSH_SCRATCH/tsc.txt"))])
\`\`\`
\`\`\`ui
Card("审查：src/worker/queue.ts", [Findings([{severity: "high", title: "重试丢掉了任务的数据", file: "src/worker/queue.ts", line: 88, detail: "requeue() 只传了 id", fix: "把数据一起传过去"}])])
\`\`\`
\`\`\`ui
Card("管理操作审计日志", [Plan([{title: "追加式审计表", files: ["db/migrations/0012_audit.sql"], risk: "medium", estimate: "2h"}, {title: "每个管理路由写一条记录", estimate: "3h"}])])
\`\`\`
\`\`\`ui
Card("选哪个队列？", [Decision([{name: "pg-boss", scores: [4, 5], pros: ["复用现有的 PostgreSQL"]}, {name: "BullMQ", scores: [5, 2], cons: ["需要额外维护 Redis"]}], ["吞吐量", "运维成本"])])
\`\`\`
\`\`\`ui
Card("深色模式", [Estimate([{title: "主题变量", low: 0.5, high: 1}, {title: "逐屏核对", low: 1, likely: 2, high: 4}], "d")])
\`\`\``;

export const AGENT_INSTRUCTIONS = `# Inline UI
This chat renders \`\`\`ui and \`\`\`app code blocks as live UI, and the user prefers them to markdown. Use them only in replies to the user, including after a task; never in progress notes, files, commits, PR text or tool input.
Write each ui spec as a \`\`\`ui block in your reply, after the answer sentence. If a block has errors, you get one request to fix it after the turn. The render_ui tool is optional: it checks a spec before showing it, so use it when a spec loads files you have not checked; put the answer sentence in its answer field. \`\`\`app blocks stay in the reply.
Write \`\`\`ui instead of a markdown table, a comparison of options, a plan (dated items on a Calendar, status or effort as Steps), a series of numbers (chart it), a list of changed files or commits (Changes(), Changes(sha), Commits(), PullRequest() read them from this checkout), or pasted output: save it to $DSH_SCRATCH and Load it into its component (Inline UI for code work, above). For a calculation (how much, what if), make the user's numbers sliders and a list of items with amounts an EditableTable, and compute the result live. To let the user pick, give buttons; to ask more than one question, one Form; never a question tool or a numbered list. When you explain how something works (a flow, a request path, a lifecycle), put it in a \`\`\`ui block, even when asked to be brief: a Diagram of the flow, the steps as Steps({title, detail}) instead of a numbered list in prose, and Snippets of the key lines; file:line references go in the step details. When the user asks to see code or where something is, answer with a Snippet of those lines; to see an image file, an Image. The user never sees what your tools read: a file or image you opened is not on their screen, and pasted code drifts. Open the reply with one plain sentence that gives the answer (previews show only text); the UI carries the rest, so never restate it.
Match the content: a trip, places or a route → a Map of the stops, beside any day-by-day plan; a physical thing with parts → Hotspots on its image; a worked solution → Walkthrough; products or places → Entity cards in a Grid, the pages you read → Sources; activity per day → CalendarHeatmap; shares of a whole → SegmentedBar; a funnel → Chart("funnel"); colours → Swatches; picture options → OptionCards. Give a Diagram's key nodes details (text or a Snippet) so a click explains them. When the next steps are questions, end with FollowUps.
Wrap each UI in one Card. Examples:
\`\`\`ui
$seats = 10
$plan = "Pro"
price = $plan == "Pro" ? 29 : 12
Card("报价", [
  Row([Choice($plan, ["Basic", "Pro"]), Slider($seats, 1, 50, label: "席位")]),
  Metric("月总额", "$" + fmt(price * $seats)),
  Button("选 " + $plan, Send("选 " + $plan), variant: "primary")
])
\`\`\`
\`\`\`ui
Card("登录怎么走", [
  Diagram("flowchart LR\\n  B[Browser] -->|POST /login| A[loginHandler]\\n  A --> V{password ok?}\\n  V -->|no| E[401]\\n  V -->|yes| S[create session]"),
  Steps([{title: "限流", detail: "每 IP 每分钟 5 次（login.ts:14）"}, {title: "校验密码", detail: "bcrypt 比对，不匹配返回 401（login.ts:22）"}, {title: "创建会话", detail: "httpOnly cookie，30 天（session.ts:8）"}]),
  Snippet("src/auth/login.ts", 12, 34)
])
\`\`\`
\`\`\`ui
Card("429 的重试", [Changes(), Tests(Load("$DSH_SCRATCH/vitest.json"))])
\`\`\`
\`\`\`ui
Card("接口返回：GET /repos/acme/api", [Json(Load("$DSH_SCRATCH/repo.json"))])
\`\`\`
${MAP_EXAMPLE}
\`\`\`ui
Card("发布计划", [Calendar([{date: "2026-10-14", title: "写第一版"}, {date: "2026-10-20", title: "发出"}])])
\`\`\`
\`\`\`ui
$rows = [{item: "披萨", price: 24}, {item: "酒水", price: 32}]
Card("分摊账单", [EditableTable($rows, ["item", "price"]), Metric("四人各付", "¥" + fmt(sum($rows.map(r => r.price)) / 4, 2))])
\`\`\`
\`\`\`ui
Card("缓存方案", [
  Table(["方案", "速度"], [["内存", Badge("最快", tone: "good")], ["Redis", Badge("快", tone: "good")]]),
  Button("用内存"),
  Button("用 Redis")
])
\`\`\`
\`\`\`ui
$channels = []
$notes = ""
Card("先问几个问题", [Form([
  Checklist($channels, ["邮件", "推送"], label: "用哪些渠道？"),
  TextArea($notes, label: "还有其他要求吗？")
], submit: "提交回答")])
\`\`\`
Before you send a reply: any markdown table, pasted output or list of findings in it becomes \`\`\`ui.`;

export const WEB_LOOKUPS_OFF =
  "Web lookups are off in this plugin's settings: ImageSearch, Map, Gallery {query} and https images won't load; use workspace files.";

export const AGENT_INSTRUCTIONS_WEB_OFF = AGENT_INSTRUCTIONS.replace(MAP_EXAMPLE, WEB_LOOKUPS_OFF);

export const GENUI_MARKER = "[dsh-genui]";

export function buildFullInstructions(
  webLookups: boolean,
  extraFolders: readonly string[] = [],
  options: { readonly scratch?: string } = {},
): string {
  const scratch = options.scratch;
  const text = [
    GENUI_MARKER,
    UI_REFERENCE,
    ...(extraFolders.length > 0 ? [`Load, Snippet and Image also read absolute paths under: ${extraFolders.join(", ")}.`] : []),
    UI_REFERENCE_MORE,
    ORDER_BOARD_INSTRUCTIONS,
    CODE_WORK_INSTRUCTIONS,
    webLookups ? AGENT_INSTRUCTIONS : AGENT_INSTRUCTIONS_WEB_OFF,
  ].join("\n\n");
  // `$DSH_SCRATCH` is a placeholder in the reference; the real absolute path
  // replaces it so a command the model writes lands where a spec can read it.
  return scratch === undefined ? text : text.split('$DSH_SCRATCH').join(scratch);
}
