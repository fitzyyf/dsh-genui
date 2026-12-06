// src/host/index.ts
import path4 from "node:path";
import { fileURLToPath } from "node:url";

// src/core/catalog.ts
var TONES = ["neutral", "good", "warn", "bad", "info"];
var tone = { name: "tone", kind: "enum", optional: true, values: TONES };
var label = { name: "label", kind: "string", optional: true };
var children = { name: "children", kind: "nodes" };
var comments = { name: "comments", kind: "boolean", optional: true };
var editable = { name: "editable", kind: "boolean", optional: true };
var COMPONENTS = {
  Card: {
    group: "Layout",
    params: [{ name: "title", kind: "string", nullable: true }, children]
  },
  Row: {
    group: "Layout",
    params: [children],
    summary: "equal-width, wraps"
  },
  Stack: {
    group: "Layout",
    params: [children]
  },
  Grid: {
    group: "Layout",
    params: [children, { name: "columns", kind: "number", optional: true }],
    summary: "tiles"
  },
  Tabs: {
    group: "Layout",
    params: [{ name: "labels", kind: "list" }, children]
  },
  Details: {
    group: "Layout",
    params: [{ name: "title", kind: "string" }, children, { name: "open", kind: "boolean", optional: true }],
    summary: "collapsible"
  },
  Divider: {
    group: "Layout",
    params: []
  },
  Text: {
    group: "Content",
    params: [{ name: "text", kind: "text" }, tone],
    summary: "markdown"
  },
  Callout: {
    group: "Content",
    params: [{ name: "text", kind: "text" }, tone, { name: "title", kind: "string", optional: true }]
  },
  Draft: {
    group: "Content",
    params: [{ name: "markdown", kind: "text" }, { name: "title", kind: "string", optional: true }],
    summary: "text the user approves before it is posted: rendered, with Source and Copy"
  },
  Metric: {
    group: "Content",
    params: [
      { name: "label", kind: "string" },
      { name: "value", kind: "string" },
      { name: "note", kind: "string", optional: true },
      tone
    ],
    summary: "key number; 2-4 in a Row"
  },
  Badge: {
    group: "Content",
    params: [{ name: "text", kind: "string" }, tone],
    summary: "1-3 word status; explain in the next cell"
  },
  Icon: {
    group: "Content",
    params: [{ name: "name", kind: "string" }, tone],
    summary: "lucide name"
  },
  KeyValue: {
    group: "Content",
    params: [{ name: "pairs", kind: "any" }],
    summary: "object or [[k, v]]"
  },
  Image: {
    group: "Content",
    params: [{ name: "src", kind: "string" }, { name: "alt", kind: "string", optional: true }],
    summary: "path or https URL; the only way the user sees an image (they never see images your tools open)"
  },
  File: {
    group: "Content",
    params: [
      { name: "path", kind: "string" },
      { name: "line", kind: "number", optional: true }
    ]
  },
  Table: {
    group: "Data",
    params: [
      { name: "columns", kind: "list" },
      { name: "rows", kind: "list" },
      comments
    ],
    summary: "rows: lists of values or components"
  },
  Chart: {
    group: "Data",
    params: [
      { name: "type", kind: "enum", values: ["bar", "line", "area", "pie", "scatter", "radar", "funnel", "heatmap"] },
      { name: "labels", kind: "list" },
      { name: "series", kind: "series" },
      { name: "unit", kind: "string", optional: true },
      { name: "stacked", kind: "boolean", optional: true }
    ],
    summary: "series: numbers or {name: numbers | {values, tone}}; scatter: labels are the x values; heatmap: one series per row"
  },
  Sparkline: {
    group: "Data",
    params: [{ name: "values", kind: "list" }, tone]
  },
  Progress: {
    group: "Data",
    params: [
      { name: "value", kind: "number" },
      { name: "max", kind: "number", optional: true },
      label,
      tone
    ],
    summary: "% without max"
  },
  Steps: {
    group: "Data",
    params: [{ name: "items", kind: "list" }, comments, editable],
    summary: "{title,detail?,status?:done|current|blocked}"
  },
  Timeline: {
    group: "Data",
    params: [{ name: "items", kind: "list" }],
    summary: "{time,title,detail?,tone?}"
  },
  Tree: {
    group: "Data",
    params: [{ name: "items", kind: "list" }],
    summary: "paths or {label,children?,note?}"
  },
  Code: {
    group: "Data",
    params: [
      { name: "code", kind: "string" },
      { name: "language", kind: "string", optional: true }
    ]
  },
  Snippet: {
    group: "Data",
    params: [
      { name: "path", kind: "string" },
      { name: "from", kind: "number", optional: true },
      { name: "to", kind: "number", optional: true }
    ],
    summary: "lines of a file, 1-based"
  },
  Diff: {
    group: "Data",
    params: [{ name: "patch", kind: "string" }],
    summary: "unified, one file"
  },
  Diagram: {
    group: "Data",
    params: [
      { name: "mermaid", kind: "string" },
      { name: "details", kind: "any", optional: true }
    ],
    summary: "details {nodeId: text or components} open when that node is clicked"
  },
  Slider: {
    group: "Inputs",
    params: [
      { name: "value", kind: "binding", holds: "number" },
      { name: "min", kind: "number" },
      { name: "max", kind: "number" },
      { name: "step", kind: "number", optional: true },
      label
    ]
  },
  Stepper: {
    group: "Inputs",
    params: [
      { name: "value", kind: "binding", holds: "number" },
      { name: "min", kind: "number", optional: true },
      { name: "max", kind: "number", optional: true },
      { name: "step", kind: "number", optional: true },
      label
    ],
    summary: "counts"
  },
  Toggle: {
    group: "Inputs",
    params: [
      { name: "value", kind: "binding", holds: "boolean" },
      { name: "label", kind: "string" }
    ]
  },
  Choice: {
    group: "Inputs",
    params: [{ name: "value", kind: "binding", holds: "scalar" }, { name: "options", kind: "list" }, label],
    summary: "short options"
  },
  Radio: {
    group: "Inputs",
    params: [{ name: "value", kind: "binding", holds: "scalar" }, { name: "options", kind: "list" }, label],
    summary: "{value,detail} options"
  },
  Select: {
    group: "Inputs",
    params: [{ name: "value", kind: "binding", holds: "scalar" }, { name: "options", kind: "list" }, label],
    summary: "many options"
  },
  Checklist: {
    group: "Inputs",
    params: [{ name: "value", kind: "binding", holds: "list" }, { name: "options", kind: "list" }, label],
    summary: "multi-select, state []"
  },
  ListEditor: {
    group: "Inputs",
    params: [
      { name: "value", kind: "binding", holds: "list" },
      label,
      { name: "placeholder", kind: "string", optional: true }
    ],
    summary: "editable list of strings"
  },
  Input: {
    group: "Inputs",
    params: [
      { name: "value", kind: "binding", holds: "text" },
      label,
      { name: "placeholder", kind: "string", optional: true }
    ]
  },
  TextArea: {
    group: "Inputs",
    params: [
      { name: "value", kind: "binding", holds: "text" },
      label,
      { name: "placeholder", kind: "string", optional: true }
    ]
  },
  DateInput: {
    group: "Inputs",
    params: [{ name: "value", kind: "binding", holds: "text" }, label],
    summary: "yyyy-mm-dd"
  },
  Rating: {
    group: "Inputs",
    params: [
      { name: "value", kind: "binding", holds: "number" },
      { name: "max", kind: "number", optional: true },
      label
    ]
  },
  Button: {
    group: "Inputs",
    params: [
      { name: "label", kind: "string" },
      { name: "action", kind: "actions", optional: true },
      {
        name: "variant",
        kind: "enum",
        optional: true,
        values: ["primary", "secondary", "destructive"]
      },
      { name: "icon", kind: "string", optional: true }
    ],
    summary: "no action sends its label as the user's reply; primary for the one main action, destructive for deleting or discarding; icon: lucide name"
  },
  Form: {
    group: "Inputs",
    params: [children, { name: "submit", kind: "string", optional: true }],
    summary: "one labeled field per question; submit sends every answer in one message"
  },
  Timer: {
    group: "Widgets",
    params: [{ name: "seconds", kind: "number", optional: true }, label],
    summary: "no seconds = stopwatch"
  },
  Quiz: {
    group: "Widgets",
    params: [{ name: "questions", kind: "list" }],
    summary: "{q,options,answer:index,why?}"
  },
  Flashcards: {
    group: "Widgets",
    params: [{ name: "cards", kind: "list" }],
    summary: "{front,back}"
  },
  ImageSearch: {
    group: "Media",
    params: [
      { name: "query", kind: "string" },
      { name: "alt", kind: "string", optional: true },
      { name: "aspect", kind: "enum", optional: true, values: ["wide", "square", "tall"] }
    ],
    summary: "a photo found on the web from a description, credited; for things no file shows; aspect wide by default"
  },
  Gallery: {
    group: "Media",
    params: [
      { name: "images", kind: "list" },
      { name: "columns", kind: "number", optional: true }
    ],
    summary: "paths, https URLs or {src|query, caption?}"
  },
  Map: {
    group: "Media",
    params: [
      { name: "places", kind: "list" },
      { name: "route", kind: "boolean", optional: true }
    ],
    summary: "{name, lat?, lng?, note?}; names without lat/lng are looked up; route joins them in order"
  },
  Hotspots: {
    group: "Media",
    params: [
      { name: "image", kind: "string" },
      { name: "points", kind: "list" }
    ],
    summary: "numbered pins on an image: {x, y (% across, down), title, text?}"
  },
  Entity: {
    group: "Content",
    params: [
      { name: "name", kind: "string" },
      { name: "kind", kind: "enum", optional: true, values: ["product", "place", "person", "org", "link", "other"] },
      { name: "image", kind: "string", optional: true },
      { name: "facts", kind: "any", optional: true },
      { name: "url", kind: "string", optional: true },
      { name: "note", kind: "text", optional: true }
    ],
    summary: "a product, place or person card; facts {label: value} open in its detail view"
  },
  Sources: {
    group: "Content",
    params: [{ name: "links", kind: "list" }],
    summary: "https URLs or {url, title?, note?}"
  },
  List: {
    group: "Content",
    params: [{ name: "items", kind: "list" }, comments, editable],
    summary: "rows {title, detail?, icon?, value?, tone?, action?}"
  },
  Calendar: {
    group: "Data",
    params: [
      { name: "events", kind: "list" },
      { name: "month", kind: "string", optional: true }
    ],
    summary: "{date: yyyy-mm-dd, title, tone?} on a month grid; month yyyy-mm"
  },
  Gauge: {
    group: "Data",
    params: [
      { name: "value", kind: "number" },
      { name: "min", kind: "number", optional: true },
      { name: "max", kind: "number", optional: true },
      label,
      tone
    ],
    summary: "a dial; max defaults to 100"
  },
  CalendarHeatmap: {
    group: "Data",
    params: [{ name: "days", kind: "any" }, label, tone],
    summary: "{yyyy-mm-dd: count} or [{date, value}]"
  },
  SegmentedBar: {
    group: "Data",
    params: [
      { name: "parts", kind: "list" },
      { name: "unit", kind: "string", optional: true }
    ],
    summary: "shares of one whole: {label, value, tone?}"
  },
  Carousel: {
    group: "Layout",
    params: [children],
    summary: "a swipeable row of cards"
  },
  Other: {
    group: "Inputs",
    params: [
      { name: "label", kind: "string", optional: true },
      { name: "placeholder", kind: "string", optional: true }
    ],
    summary: 'an "Other…" button that opens a box for free-form feedback, queued into the reply'
  },
  OptionCards: {
    group: "Inputs",
    params: [{ name: "value", kind: "binding" }, { name: "options", kind: "list" }, label, comments],
    summary: "picture or detail options {value, title?, detail?, image?, icon?}; a list state picks several"
  },
  Swatches: {
    group: "Inputs",
    params: [
      { name: "colors", kind: "list" },
      { name: "value", kind: "binding", holds: "text", optional: true },
      label
    ],
    summary: "CSS colors or {value, name?}; with a $state the user picks one"
  },
  EditableTable: {
    group: "Inputs",
    params: [{ name: "value", kind: "binding", holds: "list" }, { name: "columns", kind: "list" }, label],
    summary: "state: list of row objects; columns: keys or {key, label?, type?: text|number|boolean}, type inferred if omitted"
  },
  FollowUps: {
    group: "Inputs",
    params: [{ name: "prompts", kind: "list" }],
    summary: "suggested next questions; a tap sends one"
  },
  Walkthrough: {
    group: "Widgets",
    params: [{ name: "steps", kind: "list" }],
    summary: "{title, body, code?, language?} revealed one step at a time"
  },
  Changes: {
    group: "Project",
    params: [
      { name: "target", kind: "string", optional: true },
      { name: "paths", kind: "list", optional: true }
    ],
    summary: `files changed in this thread's checkout with +/- and diffs; target: omit for the branch's work incl. uncommitted, "uncommitted", or a commit sha; paths filters`
  },
  Commits: {
    group: "Project",
    params: [{ name: "limit", kind: "number", optional: true }],
    summary: "this branch's commits since the default branch, each opening its changes"
  },
  PullRequest: {
    group: "Project",
    params: [],
    summary: "this branch's pull request: state, checks, review"
  },
  Threads: {
    group: "Project",
    params: [{ name: "ids", kind: "list", optional: true }],
    summary: "live status of BB threads; omit ids for this thread's subthreads"
  },
  Tests: {
    group: "Project",
    params: [{ name: "results", kind: "any" }, { name: "title", kind: "string", optional: true }],
    summary: "Load a vitest/jest JSON or JUnit XML report, or [{name, status: passed|failed|skipped, message?, file?, line?}]"
  },
  Json: {
    group: "Project",
    params: [{ name: "value", kind: "any" }, label],
    summary: "collapsible JSON explorer; Load() a big file instead of retyping it"
  },
  Logs: {
    group: "Dev",
    params: [
      { name: "output", kind: "any" },
      { name: "command", kind: "string", optional: true },
      { name: "exit", kind: "number", optional: true }
    ],
    summary: "Load a log or command output; exit: its exit code"
  },
  StackTrace: {
    group: "Dev",
    params: [{ name: "trace", kind: "any" }, { name: "title", kind: "string", optional: true }],
    summary: "an error and its stack, any language"
  },
  Findings: {
    group: "Dev",
    params: [{ name: "items", kind: "any" }, { name: "title", kind: "string", optional: true }, comments, editable],
    summary: "review/lint/type errors [{severity, title, file?, line?, detail?, fix?, status?: open|fixed|confirmed|rejected}] or Load ESLint JSON, SARIF, tsc output"
  },
  Coverage: {
    group: "Dev",
    params: [{ name: "report", kind: "any" }],
    summary: "Load coverage-summary.json, lcov.info, coverage.py JSON or Go coverage.out"
  },
  Dependencies: {
    group: "Dev",
    params: [{ name: "report", kind: "any" }],
    summary: "Load npm outdated/audit --json or pip list --outdated --format=json; or [{name, current, latest}]"
  },
  Pipeline: {
    group: "Dev",
    params: [{ name: "run", kind: "any" }],
    summary: "a CI run: Load gh run view --json jobs, or [{name, status, jobs?}]"
  },
  Benchmark: {
    group: "Dev",
    params: [{ name: "results", kind: "any" }, { name: "unit", kind: "string", optional: true }],
    summary: "before/after [{name, before, after, better?: lower|higher, context?}], every run [{name, metrics, status?, context?}] or Load hyperfine JSON"
  },
  Waterfall: {
    group: "Dev",
    params: [{ name: "spans", kind: "any" }, { name: "unit", kind: "string", optional: true }],
    summary: "timings [{name, start, duration, depth?}] or Load a .har"
  },
  Treemap: {
    group: "Dev",
    params: [{ name: "items", kind: "any" }, { name: "unit", kind: "string", optional: true }],
    summary: "sizes [{path, size}] or Load an esbuild metafile"
  },
  Board: {
    group: "Manage",
    params: [{ name: "items", kind: "any" }, { name: "columns", kind: "list", optional: true }],
    summary: "kanban: [{title, status, …}] or Load bb tasks list --json, gh issue list --json"
  },
  Roadmap: {
    group: "Manage",
    params: [{ name: "items", kind: "list" }],
    summary: "Gantt [{title, start, end, lane?, status?, milestone?}], dates yyyy-mm-dd"
  },
  Status: {
    group: "Manage",
    params: [{ name: "items", kind: "list" }],
    summary: "health [{name, status: on-track|at-risk|off-track|done, progress?, owner?, due?, note?}]"
  },
  Plan: {
    group: "Manage",
    params: [{ name: "steps", kind: "list" }, { name: "submit", kind: "string", optional: true }, comments, editable],
    summary: "steps the user approves before you start [{title, detail?, files?, risk?, estimate?}]"
  },
  Decision: {
    group: "Manage",
    params: [
      { name: "options", kind: "list" },
      { name: "criteria", kind: "list" },
      comments
    ],
    summary: "options [{name, scores: 1-5 per criterion, pros?, cons?}] vs criteria; user tunes weights"
  },
  Estimate: {
    group: "Manage",
    params: [{ name: "tasks", kind: "list" }, { name: "unit", kind: "string", optional: true }],
    summary: "three-point effort [{title, low, high, likely?}]: P50/P90 total"
  },
  Environments: {
    group: "Manage",
    params: [],
    summary: "this project's worktrees: branch, threads, changes, PR"
  },
  Acceptance: {
    group: "Evidence",
    params: [{ name: "criteria", kind: "any" }, { name: "columns", kind: "list", optional: true }],
    summary: "is it really done (criteria, a review verdict, claimed vs checked): [{name, status | cells: {column: status | {status, note?, evidence?}}}]; passed|failed|blocked|untested|claimed"
  },
  Compare: {
    group: "Evidence",
    params: [{ name: "images", kind: "list" }],
    summary: "a visual difference vs a reference or before/after: [src | {src, label?}], reference first; wipe, blink, pixel diff"
  },
  Transcript: {
    group: "Evidence",
    params: [{ name: "tracks", kind: "any" }, { name: "audio", kind: "string", optional: true }],
    summary: "transcription or speaker errors: [{name, words: [{text, start, end, speaker?}]} | {name, text}], the first is the reference; WER; a word seeks the audio"
  },
  Provenance: {
    group: "Evidence",
    params: [{ name: "stages", kind: "list" }, { name: "expected", kind: "any", optional: true }],
    summary: "which build/revision is really installed or deployed where: [{name, status, facts?: {branch, sha, build, device}}], source to live; expected flags mismatches"
  }
};
function callSignature(name, spec) {
  const params = spec.params.map((param) => {
    let base = param.kind === "binding" ? `$${param.name}` : param.name;
    if (param.kind === "enum" && param.name !== "tone") {
      base += `:${param.values?.join("|")}`;
    }
    return param.optional ? `${base}?` : base;
  });
  return `${name}(${params.join(", ")})`;
}
function componentSignature(name) {
  const spec = COMPONENTS[name];
  const sig = callSignature(name, spec);
  return spec.summary === undefined ? sig : `${sig}: ${spec.summary}`;
}
var ACTIONS = {
  Send: {
    params: [{ name: "text", kind: "string" }],
    summary: "send text as the user's next message"
  },
  Set: {
    params: [
      { name: "state", kind: "binding" },
      { name: "value", kind: "any" }
    ],
    summary: "assign a state variable"
  },
  OpenUrl: {
    params: [{ name: "url", kind: "string" }],
    summary: "open an http(s) URL"
  },
  Copy: {
    params: [{ name: "text", kind: "string" }],
    summary: "copy text to the clipboard"
  },
  Queue: {
    params: [{ name: "text", kind: "string" }],
    summary: "add text to the user's reply without sending; the next Send sends it too"
  }
};
var FUNCTIONS = {
  round: "round(x, digits?)",
  fmt: "fmt(x, digits?) → grouped string, e.g. 1,234.5",
  sum: "sum(list)",
  min: "min(list | ...numbers)",
  max: "max(list | ...numbers)",
  abs: "abs(x)",
  floor: "floor(x)",
  ceil: "ceil(x)",
  sqrt: "sqrt(x)",
  pow: "pow(x, y)",
  keys: "keys(object) → list of keys",
  values: "values(object) → list of values",
  entries: "entries(object) → list of [key, value]",
  Number: "Number(x) → a number, or null for text that is not one",
  String: "String(x) → text",
  parseInt: "parseInt(text, radix?) → a whole number, or null",
  parseFloat: "parseFloat(text) → a number, or null",
  "JSON.stringify": "JSON.stringify(value, null?, indent?) → JSON text",
  "Date.now": "Date.now() → milliseconds since 1970",
  Load: "Load(path): JSON/CSV/TSV/JSONL/text file, workspace-relative or in thread storage"
};
var METHODS = {
  list: [
    "map",
    "filter",
    "find",
    "some",
    "every",
    "join",
    "slice",
    "includes",
    "indexOf",
    "concat",
    "sort",
    "reduce",
    "flatMap",
    "flat",
    "at",
    "findIndex",
    "lastIndexOf",
    "reverse"
  ],
  string: [
    "includes",
    "slice",
    "split",
    "trim",
    "toUpperCase",
    "toLowerCase",
    "startsWith",
    "endsWith",
    "replace",
    "replaceAll",
    "indexOf",
    "lastIndexOf",
    "at",
    "charAt",
    "substring",
    "padStart",
    "padEnd",
    "repeat",
    "trimStart",
    "trimEnd",
    "toString"
  ],
  number: ["toFixed", "toLocaleString", "toString"]
};
var FORBIDDEN_PROPERTIES = [
  "__proto__",
  "prototype",
  "constructor"
];
var LIMITS = {
  sourceChars: 20000,
  steps: 200000,
  nodes: 2000,
  listLength: 1000,
  loadedListLength: 20000
};

// src/instructions.ts
function componentLines(groups) {
  const lines = new Map(groups.map((group) => [group, []]));
  for (const name of Object.keys(COMPONENTS)) {
    lines.get(COMPONENTS[name].group)?.push(componentSignature(name));
  }
  return [...lines].map(([group, entries]) => `${group}: ${entries.join(" · ")}`).join(`
`);
}
var actionList = Object.entries(ACTIONS).map(([name, spec]) => callSignature(name, spec)).join(" ");
var REFERENCE_GROUPS = ["Layout", "Content", "Data", "Project"];
var REFERENCE_MORE_GROUPS = ["Inputs", "Widgets", "Media", "Dev", "Manage"];
var UI_REFERENCE = `# Inline UI reference
The \`\`\`ui language used by the Inline UI section below.
Syntax: one statement per line. \`$x = 8\` is state inputs bind to; \`name = expr\` names a value and \`f = (a, b) => expr\` a function; each bare expression renders. JS expressions incl. ** ?: ?? ?. ...spread, destructuring, \`x => { const y = ...; return y }\`, \`\${x}\`, the common list and text methods, Math.*, Object.keys/entries, Number(), String(), JSON.stringify; plus round(x, d), fmt(x, d), sum, Load(path). No if, for or reassignment. Named args go last: Slider($n, 0, 10, label: "N").
Components (? optional; tone: neutral|good|warn|bad|info if meaningful; more in the next section):
${componentLines(REFERENCE_GROUPS)}
Actions: ${actionList}; a list runs in order; Send posts as the user, together with anything queued.
Replies the user builds: when a reply has several independent choices (across cards too), make each a Button with Queue and keep Send for the one that finishes the reply. comments: true lets the user comment on each item, and editable: true lets them rewrite an item's text, before replying; Other() gives a free-form box. Use them where the user may want to adjust what you propose. Plan, Decision, Findings and Form have their own send buttons; do not add another.
Data: Load("path") reads JSON/CSV/TSV/JSONL from the workspace, "$DSH_SCRATCH/x.json" or /tmp into lists and objects, and other files (a log, tsc output) as text; never retype values a file or command output holds. Snippet and Image read files the same way. Any other path fails to load: copy the file into $DSH_SCRATCH first.
Games, simulations, custom visuals: write \`\`\`app, a self-contained HTML page (inline CSS/JS, CSS vars --foreground --muted-foreground --border --primary --card; sandboxed, no network).`;
var UI_REFERENCE_MORE = `# Inline UI reference, continued
${componentLines(REFERENCE_MORE_GROUPS)}
Icon names (strings, as in icon: "git-branch"): check x plus minus edit copy trash-2 download external-link play pause rotate-ccw search settings git-branch git-merge git-pull-request bug code terminal file-text folder clock calendar mail sent lock star pin link eye alert-triangle info globe smartphone laptop cloud layers puzzle.`;
var MAP_EXAMPLE = `\`\`\`ui
Card("第一天", [Map([{name: "贝伦塔，里斯本", note: "9:30 开门"}, {name: "佩纳宫，辛特拉"}], route: true)])
\`\`\``;
var ORDER_BOARD_INSTRUCTIONS = `# Order board

An \`orders\` fence draws a live order board. The fence body is JSON: pass the rows a tool returned, and the board computes every figure and conclusion from them. An empty body draws demonstration data labelled as such.

A tool result needs only \`days\`. Add \`channels\` or \`regions\` when the tool reports them; a missing section is simply not drawn.

\`\`\`orders
{"label":"2026-12-01 至 2026-12-05","source":"orders MCP","days":[{"date":"2026-12-01","orders":1200,"paid":1160,"failed":40,"refunded":30,"gmv":312000}]}
\`\`\`

Fields: \`days[].date\` (required), \`orders\`, \`paid\`, \`failed\`, \`refunded\`, \`gmv\`; \`channels[].name\` with \`orders\`, \`gmv\`, \`refundRate\`; \`regions[].name\` with \`orders\`, \`gmv\`, \`refundRate\`, \`deliveryRate\`, \`change\`. Rates take 0–1 or 0–100. Common aliases are accepted: \`daily\` for \`days\`, \`day\` for \`date\`, \`amount\` or \`revenue\` for \`gmv\`, \`channel\` and \`region\` for \`name\`.

Never invent rows. If the tool returned nothing usable, say so and draw the board with an empty body, which labels itself as demonstration data.`;
var CODE_WORK_INSTRUCTIONS = `# Inline UI for code work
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
var AGENT_INSTRUCTIONS = `# Inline UI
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
var WEB_LOOKUPS_OFF = "Web lookups are off in this plugin's settings: ImageSearch, Map, Gallery {query} and https images won't load; use workspace files.";
var AGENT_INSTRUCTIONS_WEB_OFF = AGENT_INSTRUCTIONS.replace(MAP_EXAMPLE, WEB_LOOKUPS_OFF);
var GENUI_MARKER = "[dsh-genui]";
function buildFullInstructions(webLookups, extraFolders = [], options = {}) {
  const scratch = options.scratch;
  const text = [
    GENUI_MARKER,
    UI_REFERENCE,
    ...extraFolders.length > 0 ? [`Load, Snippet and Image also read absolute paths under: ${extraFolders.join(", ")}.`] : [],
    UI_REFERENCE_MORE,
    ORDER_BOARD_INSTRUCTIONS,
    CODE_WORK_INSTRUCTIONS,
    webLookups ? AGENT_INSTRUCTIONS : AGENT_INSTRUCTIONS_WEB_OFF
  ].join(`

`);
  return scratch === undefined ? text : text.split("$DSH_SCRATCH").join(scratch);
}

// src/core/define-class.ts
function defineClass(init, methods, parent) {
  function Constructor(...args) {
    init.apply(this, args);
  }
  const prototype = Object.create(parent === undefined ? Object.prototype : parent.prototype);
  Object.defineProperty(prototype, "constructor", { value: Constructor, writable: true, configurable: true });
  if (methods !== undefined) {
    for (const name of Object.keys(methods)) {
      Object.defineProperty(prototype, name, {
        value: methods[name],
        writable: true,
        configurable: true
      });
    }
  }
  Constructor.prototype = prototype;
  return Constructor;
}

// src/core/diagnostics.ts
var MAX_DIAGNOSTICS = 20;
var DiagnosticList = defineClass(function() {
  this.items = [];
  this.hasErrors = false;
  this.seen = new Set;
}, {
  report(pos, message, severity = "error") {
    if (severity === "error")
      this.hasErrors = true;
    const id = `${pos.line}:${pos.column}:${message}`;
    if (this.items.length >= MAX_DIAGNOSTICS || this.seen.has(id))
      return;
    this.seen.add(id);
    this.items.push({ severity, line: pos.line, column: pos.column, message });
  }
});

// src/core/lexer.ts
var PUNCTUATION = [
  "===",
  "!==",
  "...",
  "?.",
  "==",
  "!=",
  "<=",
  ">=",
  "&&",
  "||",
  "??",
  "=>",
  "**",
  "(",
  ")",
  "[",
  "]",
  "{",
  "}",
  ",",
  ":",
  ".",
  "?",
  "<",
  ">",
  "+",
  "-",
  "*",
  "/",
  "%",
  "!",
  "="
];
var CONTINUES_AFTER = {
  "+": true,
  "-": true,
  "*": true,
  "/": true,
  "%": true,
  "**": true,
  "==": true,
  "!=": true,
  "===": true,
  "!==": true,
  "<": true,
  "<=": true,
  ">": true,
  ">=": true,
  "&&": true,
  "||": true,
  "??": true,
  "?": true,
  ":": true,
  ".": true,
  "?.": true,
  "=": true,
  "=>": true
};
var CONTINUES_BEFORE = {
  "+": true,
  "*": true,
  "/": true,
  "%": true,
  "**": true,
  "==": true,
  "!=": true,
  "===": true,
  "!==": true,
  "<": true,
  "<=": true,
  ">": true,
  ">=": true,
  "&&": true,
  "||": true,
  "??": true,
  "?": true,
  ":": true,
  ".": true,
  "?.": true,
  "=>": true
};
var NUMBER = /\d(?:_?\d)*(?:\.\d(?:_?\d)*)?(?:[eE][+-]?\d+)?/y;
var IDENT = /[A-Za-z_][A-Za-z0-9_]*/y;
var IDENT_CHAR = /[A-Za-z0-9_]/;
var HEX = /^[0-9a-fA-F]+$/;
var ESCAPES = {
  n: `
`,
  t: "\t",
  r: "\r",
  "\\": "\\",
  '"': '"',
  "'": "'",
  "`": "`",
  $: "$"
};
function tokenize(source, diagnostics) {
  return new Lexer(source, diagnostics).run(false);
}
var Lexer = defineClass(function(src, diagnostics) {
  this.src = src;
  this.diagnostics = diagnostics;
  this.i = 0;
  this.line = 1;
  this.column = 1;
}, {
  advance(count = 1) {
    for (let n = 0;n < count; n++) {
      if (this.src[this.i] === `
`) {
        this.line++;
        this.column = 1;
      } else {
        this.column++;
      }
      this.i++;
    }
  },
  match(re) {
    re.lastIndex = this.i;
    const m = re.exec(this.src);
    return m ? m[0] : null;
  },
  run(inTemplate) {
    const out = [];
    let depth = 0;
    for (;; ) {
      this.skipBlank();
      const pos = { line: this.line, column: this.column };
      const c = this.src[this.i];
      if (c === undefined) {
        if (inTemplate)
          this.diagnostics.report(pos, "unterminated template: `${` is missing its `}`");
        out.push({ ...pos, t: "eof" });
        return inTemplate ? out : joinContinuations(out);
      }
      if (c === `
`) {
        this.advance();
        if (!inTemplate && depth === 0)
          out.push({ ...pos, t: "sep", value: `
` });
        continue;
      }
      if (c === ";") {
        this.advance();
        out.push({ ...pos, t: "sep", value: ";" });
        continue;
      }
      if (inTemplate && c === "}" && depth === 0) {
        out.push({ ...pos, t: "eof" });
        this.advance();
        return out;
      }
      const number = this.match(NUMBER);
      if (number !== null) {
        this.advance(number.length);
        if (IDENT_CHAR.test(this.src[this.i] ?? "")) {
          this.diagnostics.report(pos, `invalid number \`${number}${this.src[this.i]}\``);
        }
        out.push({ ...pos, t: "num", value: Number(number.replaceAll("_", "")) });
        continue;
      }
      const ident = this.match(IDENT);
      if (ident !== null) {
        this.advance(ident.length);
        out.push({ ...pos, t: "ident", value: ident });
        continue;
      }
      if (c === "$") {
        this.advance();
        while (this.src[this.i] === " " || this.src[this.i] === "\t")
          this.advance();
        const name = this.match(IDENT);
        if (name === null) {
          this.diagnostics.report(pos, "expected a state name after `$`, as in `$count`");
          continue;
        }
        this.advance(name.length);
        out.push({ ...pos, t: "state", value: name });
        continue;
      }
      if (c === '"' || c === "'") {
        const value = this.string(c, pos);
        if (value !== null)
          out.push({ ...pos, t: "str", value });
        continue;
      }
      if (c === "`") {
        out.push(this.template(pos));
        continue;
      }
      const punct = PUNCTUATION.find((p) => this.src.startsWith(p, this.i));
      if (punct === undefined) {
        this.diagnostics.report(pos, `unexpected character \`${c}\``);
        this.advance();
        continue;
      }
      if (punct === "(" || punct === "[" || punct === "{")
        depth++;
      if ((punct === ")" || punct === "]" || punct === "}") && depth > 0)
        depth--;
      this.advance(punct.length);
      out.push({ ...pos, t: "punct", value: punct });
    }
  },
  skipBlank() {
    for (;; ) {
      const c = this.src[this.i];
      if (c === " " || c === "\t" || c === "\r") {
        this.advance();
      } else if (c === "/" && this.src[this.i + 1] === "/") {
        while (this.i < this.src.length && this.src[this.i] !== `
`)
          this.advance();
      } else {
        return;
      }
    }
  },
  escape() {
    const pos = { line: this.line, column: this.column };
    this.advance();
    const c = this.src[this.i];
    if (c !== undefined && ESCAPES[c] !== undefined) {
      this.advance();
      return ESCAPES[c];
    }
    if (c === "u") {
      const braced = this.src[this.i + 1] === "{";
      const end = braced ? this.src.indexOf("}", this.i + 2) : this.i + 5;
      const hex = braced ? this.src.slice(this.i + 2, end) : this.src.slice(this.i + 1, end);
      const code = parseInt(hex, 16);
      if (end > 0 && HEX.test(hex) && (braced || hex.length === 4) && code <= 1114111) {
        this.advance(end - this.i + (braced ? 1 : 0));
        return String.fromCodePoint(code);
      }
    }
    this.diagnostics.report(pos, `unknown escape \`\\${c ?? ""}\`; use \\n \\t \\\\ \\" \\' \\$ or \\u{hex}`);
    return null;
  },
  string(quote, pos) {
    this.advance();
    let value = "";
    for (;; ) {
      const c = this.src[this.i];
      if (c === undefined || c === `
`) {
        this.diagnostics.report(pos, `unterminated string: close it with ${quote} on the same line`);
        return null;
      }
      if (c === quote) {
        this.advance();
        return value;
      }
      if (c === "\\") {
        value += this.escape() ?? "";
        continue;
      }
      value += c;
      this.advance();
    }
  },
  template(pos) {
    this.advance();
    const quasis = [];
    const parts = [];
    let text = "";
    for (;; ) {
      const c = this.src[this.i];
      if (c === undefined) {
        this.diagnostics.report(pos, "unterminated template: close it with `");
        quasis.push(text);
        return { ...pos, t: "tpl", quasis, parts };
      }
      if (c === "`") {
        this.advance();
        quasis.push(text);
        return { ...pos, t: "tpl", quasis, parts };
      }
      if (c === "\\") {
        text += this.escape() ?? "";
      } else if (c === "$" && this.src[this.i + 1] === "{") {
        this.advance(2);
        quasis.push(text);
        text = "";
        parts.push(this.run(true));
      } else {
        text += c;
        this.advance();
      }
    }
  }
});
function joinContinuations(tokens) {
  const out = [];
  for (const token of tokens) {
    const last = out[out.length - 1];
    if (token.t === "sep") {
      if (last === undefined || last.t === "sep")
        continue;
      if (token.value === `
` && last.t === "punct" && CONTINUES_AFTER[last.value])
        continue;
    } else if (token.t === "punct" && CONTINUES_BEFORE[token.value] && last?.t === "sep" && last.value === `
`) {
      out.pop();
    }
    out.push(token);
  }
  return out;
}

// src/core/parser.ts
var PRECEDENCE = {
  "??": 1,
  "||": 2,
  "&&": 3,
  "==": 4,
  "!=": 4,
  "===": 4,
  "!==": 4,
  "<": 5,
  "<=": 5,
  ">": 5,
  ">=": 5,
  in: 5,
  "+": 6,
  "-": 6,
  "*": 7,
  "/": 7,
  "%": 7
};
var KEYWORDS = { true: true, false: false, null: null };
var NAMESPACES = { Math: "", Object: "", JSON: "JSON.", Date: "Date." };
var BLOCK_WORDS = { return: true, const: true, let: true, var: true };
var MAX_NESTING = 100;
var ParseError = defineClass(function(pos, message) {
  this.pos = pos;
  this.message = message;
}, {});
function describe(token) {
  switch (token.t) {
    case "num":
      return `number ${token.value}`;
    case "str":
      return "a string";
    case "tpl":
      return "a template string";
    case "ident":
      return `\`${token.value}\``;
    case "state":
      return `\`$${token.value}\``;
    case "punct":
      return `\`${token.value}\``;
    case "sep":
      return token.value === ";" ? "`;`" : "end of line";
    case "eof":
      return "end of input";
  }
}
function parse(tokens, diagnostics) {
  const parser = new Parser(tokens, 0);
  const statements = [];
  for (;; ) {
    while (parser.peek().t === "sep")
      parser.i++;
    if (parser.peek().t === "eof")
      return statements;
    try {
      statements.push(parser.statement());
    } catch (error) {
      if (!(error instanceof ParseError))
        throw error;
      diagnostics.report(error.pos, error.message);
      while (parser.peek().t !== "sep" && parser.peek().t !== "eof")
        parser.i++;
    }
  }
}
var Parser = defineClass(function(tokens, depth) {
  this.tokens = tokens;
  this.depth = depth;
  this.i = 0;
  this.hidden = 0;
}, {
  peek(offset = 0) {
    return this.tokens[Math.min(this.i + offset, this.tokens.length - 1)];
  },
  isPunct(value, offset = 0) {
    const token = this.peek(offset);
    return token.t === "punct" && token.value === value;
  },
  eat(value) {
    if (!this.isPunct(value))
      return false;
    this.i++;
    return true;
  },
  close(closer, open, alternatives = "") {
    if (this.eat(closer))
      return;
    const opener = open.t === "punct" ? open.value : "(";
    throw new ParseError(this.peek(), `expected ${alternatives}\`${closer}\` to close \`${opener}\` from ${open.line}:${open.column}, found ${describe(this.peek())}`);
  },
  ident(what) {
    const token = this.peek();
    if (token.t !== "ident")
      throw new ParseError(token, `expected ${what}, found ${describe(token)}`);
    this.i++;
    return token;
  },
  statement() {
    this.depth = 0;
    const first = this.peek();
    let statement;
    if ((first.t === "state" || first.t === "ident") && this.isPunct("=", 1)) {
      if (first.t === "ident" && Object.hasOwn(KEYWORDS, first.value)) {
        throw new ParseError(first, `\`${first.value}\` is a keyword and cannot be assigned`);
      }
      this.i += 2;
      const kind = first.t === "state" ? "state" : "named";
      statement = { kind, name: first.value, value: this.expr(), pos: first };
    } else {
      statement = { kind: "root", value: this.expr() };
    }
    const next = this.peek();
    if (next.t !== "sep" && next.t !== "eof") {
      throw new ParseError(next, `expected a new line or \`;\` after the statement, found ${describe(next)}; wrap multi-line expressions in brackets`);
    }
    return statement;
  },
  nest(at) {
    if (++this.depth > MAX_NESTING)
      throw new ParseError(at, "expression is nested too deeply; split it into named values");
  },
  expr() {
    const saved = this.depth;
    this.nest(this.peek());
    const expr = this.isArrowStart() ? this.arrow() : this.conditional();
    this.depth = saved;
    return expr;
  },
  isArrowStart() {
    if (this.peek().t === "ident")
      return this.isPunct("=>", 1);
    if (!this.isPunct("("))
      return false;
    let depth = 0;
    for (let offset = 0;; offset++) {
      const token = this.peek(offset);
      if (token.t === "eof" || token.t === "sep")
        return false;
      if (token.t !== "punct")
        continue;
      if (token.value === "(" || token.value === "[" || token.value === "{")
        depth++;
      if ((token.value === ")" || token.value === "]" || token.value === "}") && --depth === 0) {
        return this.isPunct("=>", offset + 1);
      }
    }
  },
  arrow() {
    const start = this.peek();
    const patterns = [];
    if (this.eat("(")) {
      while (!this.eat(")")) {
        patterns.push(this.pattern());
        if (!this.eat(",")) {
          this.close(")", start, "`,` or ");
          break;
        }
      }
    } else {
      patterns.push(this.pattern());
    }
    this.i++;
    let body = this.isBlockStart() ? this.block() : this.expr();
    const params = patterns.map((pattern, index) => pattern.kind === "name" ? pattern.name : `#p${index}`);
    for (let index = patterns.length - 1;index >= 0; index--) {
      if (patterns[index].kind !== "name")
        body = this.bind(patterns[index], { type: "ident", name: params[index], pos: start }, body);
    }
    return { type: "arrow", params, body, pos: start };
  },
  pattern() {
    const open = this.peek();
    if (this.eat("{")) {
      const props = [];
      while (!this.eat("}")) {
        const key = this.peek();
        if (key.t !== "ident" && key.t !== "str") {
          throw new ParseError(key, `expected a property name to destructure, found ${describe(key)}`);
        }
        this.i++;
        const target = this.eat(":") ? this.pattern() : this.patternName(key);
        props.push({ key: key.value, target, fallback: this.eat("=") ? this.expr() : null });
        if (!this.eat(",")) {
          this.close("}", open, "`,` or ");
          break;
        }
      }
      return { kind: "object", props, pos: open };
    }
    if (this.eat("[")) {
      const items = [];
      while (!this.eat("]")) {
        if (this.eat(",")) {
          items.push(null);
          continue;
        }
        const target = this.pattern();
        items.push({ target, fallback: this.eat("=") ? this.expr() : null });
        if (!this.eat(",")) {
          this.close("]", open, "`,` or ");
          break;
        }
      }
      return { kind: "array", items, pos: open };
    }
    return this.patternName(this.ident("a parameter name"));
  },
  patternName(token) {
    if (Object.hasOwn(KEYWORDS, token.value) || Object.hasOwn(BLOCK_WORDS, token.value)) {
      throw new ParseError(token, `\`${token.value}\` cannot be a parameter name`);
    }
    return { kind: "name", name: token.value, pos: token };
  },
  bind(pattern, source, body) {
    if (pattern.kind === "name")
      return { type: "let", name: pattern.name, value: source, body, pos: pattern.pos };
    const holder = `#d${this.hidden++}`;
    const from = { type: "ident", name: holder, pos: pattern.pos };
    const parts = pattern.kind === "object" ? pattern.props.map((prop) => ({ ...prop, key: prop.key })) : pattern.items.flatMap((item, index) => item === null ? [] : [{ ...item, key: index }]);
    let inner = body;
    for (let index = parts.length - 1;index >= 0; index--) {
      const { key, target, fallback } = parts[index];
      let value = { type: "index", object: from, index: { type: "literal", value: key, pos: pattern.pos }, pos: pattern.pos };
      if (fallback !== null)
        value = { type: "binary", op: "??", left: value, right: fallback, pos: pattern.pos };
      inner = this.bind(target, value, inner);
    }
    return { type: "let", name: holder, value: source, body: inner, pos: pattern.pos };
  },
  isBlockStart() {
    const next = this.peek(1);
    return this.isPunct("{") && next.t === "ident" && (Object.hasOwn(BLOCK_WORDS, next.value) || next.value === "if");
  },
  block() {
    const open = this.tokens[this.i++];
    const decls = [];
    for (;; ) {
      while (this.peek().t === "sep")
        this.i++;
      const word = this.peek();
      if (word.t === "ident" && (word.value === "const" || word.value === "let" || word.value === "var")) {
        this.i++;
        const pattern = this.pattern();
        if (!this.eat("="))
          throw new ParseError(this.peek(), `expected \`=\` after the \`${word.value}\` name, found ${describe(this.peek())}`);
        decls.push({ pattern, value: this.expr() });
        continue;
      }
      if (word.t === "ident" && word.value === "return") {
        this.i++;
        let body = this.expr();
        while (this.peek().t === "sep")
          this.i++;
        this.close("}", open);
        for (let index = decls.length - 1;index >= 0; index--)
          body = this.bind(decls[index].pattern, decls[index].value, body);
        return body;
      }
      throw new ParseError(word, `a \`{ }\` function body holds \`const name = ...\` lines and one \`return ...\`; found ${describe(word)}. Use \`?:\` for conditions`);
    }
  },
  conditional() {
    const test = this.binary(1);
    const question = this.peek();
    if (!this.eat("?"))
      return test;
    const then = this.expr();
    if (!this.eat(":")) {
      throw new ParseError(this.peek(), `expected \`:\` for the \`?\` at ${question.line}:${question.column}, found ${describe(this.peek())}`);
    }
    return { type: "conditional", test, then, else: this.expr(), pos: question };
  },
  binary(minPrecedence) {
    const saved = this.depth;
    let left = this.unary();
    for (;; ) {
      const token = this.peek();
      const op = token.t === "punct" || token.t === "ident" && token.value === "in" ? token.value : null;
      if (op === null || !Object.hasOwn(PRECEDENCE, op))
        break;
      const precedence = PRECEDENCE[op];
      if (precedence < minPrecedence)
        break;
      this.nest(token);
      this.i++;
      const right = this.binary(precedence + 1);
      left = { type: "binary", op, left, right, pos: token };
    }
    this.depth = saved;
    return left;
  },
  unary() {
    const saved = this.depth;
    const operators = [];
    while (this.isPunct("!") || this.isPunct("-") || this.isTypeof()) {
      this.nest(this.peek());
      operators.push(this.tokens[this.i++]);
    }
    let expr = this.postfix();
    if (this.isPunct("**")) {
      const token = this.peek();
      this.nest(token);
      this.i++;
      expr = { type: "binary", op: "**", left: expr, right: this.unary(), pos: token };
    }
    for (let k = operators.length - 1;k >= 0; k--) {
      const token = operators[k];
      const op = token.t === "ident" ? "typeof" : token.t === "punct" && token.value === "!" ? "!" : "-";
      expr = { type: "unary", op, operand: expr, pos: token };
    }
    this.depth = saved;
    return expr;
  },
  isTypeof() {
    const token = this.peek();
    if (token.t !== "ident" || token.value !== "typeof")
      return false;
    const next = this.peek(1);
    if (next.t === "punct")
      return ["(", "[", "{", "!", "-"].includes(next.value);
    return next.t !== "sep" && next.t !== "eof";
  },
  postfix() {
    let expr = this.primary();
    let optional = false;
    for (;; ) {
      if (this.isPunct(".") || this.isPunct("?.") || this.isPunct("[") || this.isPunct("("))
        this.nest(this.peek());
      if (this.eat("?.")) {
        optional = true;
        if (!this.isPunct("[")) {
          expr = this.property(expr, optional);
          continue;
        }
      } else if (this.eat(".")) {
        expr = this.property(expr, optional);
        continue;
      }
      if (this.isPunct("[")) {
        const open = this.tokens[this.i++];
        const index = this.expr();
        this.close("]", open);
        expr = { type: "index", object: expr, index, pos: open };
      } else if (this.isPunct("(")) {
        if (expr.type !== "ident") {
          throw new ParseError(this.peek(), "only components, actions, functions and methods can be called");
        }
        expr = { type: "call", name: expr.name, ...this.args(), pos: expr.pos };
      } else {
        return expr;
      }
    }
  },
  property(object, optional) {
    const name = this.ident("a property or method name after `.`");
    if (!this.isPunct("("))
      return { type: "member", object, name: name.value, pos: name };
    if (object.type === "ident" && Object.hasOwn(NAMESPACES, object.name)) {
      return { type: "call", name: NAMESPACES[object.name] + name.value, ...this.args(), pos: name };
    }
    return { type: "method", object, name: name.value, ...this.args(), optional, pos: name };
  },
  item() {
    const token = this.peek();
    if (!this.eat("..."))
      return this.expr();
    return { type: "spread", value: this.expr(), pos: token };
  },
  args() {
    const open = this.tokens[this.i++];
    const args = [];
    const named = [];
    while (!this.eat(")")) {
      const token = this.peek();
      if (token.t === "ident" && this.isPunct(":", 1)) {
        this.i += 2;
        named.push({ name: token.value, value: this.expr(), pos: token });
      } else {
        if (named.length > 0) {
          throw new ParseError(token, "positional arguments must come before named ones");
        }
        args.push(this.item());
      }
      if (!this.eat(",")) {
        this.close(")", open, "`,` or ");
        break;
      }
    }
    return { args, named };
  },
  primary() {
    const token = this.peek();
    switch (token.t) {
      case "num":
      case "str":
        this.i++;
        return { type: "literal", value: token.value, pos: token };
      case "tpl": {
        this.i++;
        const parts = token.parts.map((tokens) => {
          const sub = new Parser(tokens, this.depth);
          const part = sub.expr();
          const end = sub.peek();
          if (end.t !== "eof") {
            throw new ParseError(end, `expected \`}\` to end the template expression, found ${describe(end)}`);
          }
          return part;
        });
        return { type: "template", quasis: token.quasis, parts, pos: token };
      }
      case "ident":
        this.i++;
        if (Object.hasOwn(KEYWORDS, token.value))
          return { type: "literal", value: KEYWORDS[token.value], pos: token };
        return { type: "ident", name: token.value, pos: token };
      case "state":
        this.i++;
        return { type: "state", name: token.value, pos: token };
      case "punct":
        if (token.value === "(") {
          this.i++;
          const inner = this.expr();
          this.close(")", token);
          return inner;
        }
        if (token.value === "[") {
          this.i++;
          const items = [];
          while (!this.eat("]")) {
            items.push(this.item());
            if (!this.eat(",")) {
              this.close("]", token, "`,` or ");
              break;
            }
          }
          return { type: "list", items, pos: token };
        }
        if (token.value === "{")
          return this.object(token);
        break;
    }
    throw new ParseError(token, `expected an expression, found ${describe(token)}`);
  },
  object(open) {
    this.i++;
    const entries = [];
    while (!this.eat("}")) {
      const key = this.peek();
      if (this.eat("...")) {
        entries.push({ key: null, value: this.expr(), pos: key });
        if (!this.eat(",")) {
          this.close("}", open, "`,` or ");
          break;
        }
        continue;
      }
      if (this.eat("[")) {
        const computed = this.expr();
        this.close("]", key);
        if (!this.eat(":"))
          throw new ParseError(this.peek(), `expected \`:\` after the object key, found ${describe(this.peek())}`);
        entries.push({ key: computed, value: this.expr(), pos: key });
        if (!this.eat(",")) {
          this.close("}", open, "`,` or ");
          break;
        }
        continue;
      }
      if (key.t !== "ident" && key.t !== "str") {
        throw new ParseError(key, `expected an object key (a name, a string or [expression]), found ${describe(key)}`);
      }
      this.i++;
      if (key.t === "ident" && (this.isPunct(",") || this.isPunct("}"))) {
        entries.push({ key: key.value, value: { type: "ident", name: key.value, pos: key }, pos: key });
        if (!this.eat(",")) {
          this.close("}", open, "`,` or ");
          break;
        }
        continue;
      }
      let name = key.value;
      if (key.t === "ident") {
        for (let next = this.peek();next.t === "ident" || next.t === "num"; next = this.peek()) {
          name += ` ${next.value}`;
          this.i++;
        }
      }
      if (!this.eat(":"))
        throw new ParseError(this.peek(), `expected \`:\` after the object key, found ${describe(this.peek())}`);
      entries.push({ key: name, value: this.expr(), pos: key });
      if (!this.eat(",")) {
        this.close("}", open, "`,` or ");
        break;
      }
    }
    return { type: "object", entries, pos: open };
  }
});

// src/core/junit.ts
var JUnitError = defineClass(function(message) {
  this.message = message;
}, undefined, Error);
var MAX_DEPTH = 64;
var NAME = /[A-Za-z_:][-A-Za-z0-9_:.]*/y;
var ATTRIBUTE = /\s+([A-Za-z_:][-A-Za-z0-9_:.]*)\s*=\s*("([^"<]*)"|'([^'<]*)')/y;
var TAG_END = /\s*(\/?)>/y;
var PREDEFINED = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
function lineAt(text, index) {
  let line = 1;
  for (let at = text.indexOf(`
`);at !== -1 && at < index; at = text.indexOf(`
`, at + 1))
    line++;
  return line;
}
function decode(raw, source, start) {
  if (!raw.includes("&"))
    return raw;
  return raw.replace(/&([^;&\s]*);?/g, (match, body, offset) => {
    const fail = (message) => {
      throw new JUnitError(`line ${lineAt(source, start + offset)}: ${message}`);
    };
    if (!match.endsWith(";"))
      fail('a "&" that starts no entity (write &amp;)');
    if (Object.hasOwn(PREDEFINED, body))
      return PREDEFINED[body];
    const numeric = /^#(?:x([0-9A-Fa-f]{1,6})|([0-9]{1,7}))$/.exec(body);
    if (numeric === null)
      return fail(`the entity &${body}; is not one XML predefines`);
    const code = numeric[1] !== undefined ? parseInt(numeric[1], 16) : Number(numeric[2]);
    if (code === 0 || code > 1114111 || code >= 55296 && code <= 57343)
      fail(`&${body}; is not a character`);
    return String.fromCodePoint(code);
  });
}
function parseXml(source) {
  const text = source.startsWith("\uFEFF") ? source.slice(1) : source;
  const stack = [];
  let root = null;
  let index = 0;
  const fail = (message, at = index) => {
    throw new JUnitError(`line ${lineAt(text, at)}: ${message}`);
  };
  const skipPast = (terminator, what) => {
    const end = text.indexOf(terminator, index);
    if (end === -1)
      fail(`${what} never closes`);
    index = end + terminator.length;
  };
  while (index < text.length) {
    const open = text.indexOf("<", index);
    const chunkEnd = open === -1 ? text.length : open;
    if (chunkEnd > index) {
      const chunk = text.slice(index, chunkEnd);
      const current = stack[stack.length - 1];
      if (current === undefined) {
        if (chunk.trim() !== "")
          fail(root === null ? "text before the root element" : "text after the root element");
      } else {
        current.text += decode(chunk, text, index);
      }
      index = chunkEnd;
      if (open === -1)
        break;
    }
    if (text.startsWith("<!--", index)) {
      skipPast("-->", "a comment");
    } else if (text.startsWith("<![CDATA[", index)) {
      const current = stack[stack.length - 1];
      if (current === undefined)
        fail("CDATA outside an element");
      const start = index + 9;
      const end = text.indexOf("]]>", start);
      if (end === -1)
        fail("a CDATA section never closes");
      current.text += text.slice(start, end);
      index = end + 3;
    } else if (text.startsWith("<!", index)) {
      fail("DOCTYPE and other declarations are not read; a JUnit report needs none");
    } else if (text.startsWith("<?", index)) {
      skipPast("?>", "a processing instruction");
    } else if (text.startsWith("</", index)) {
      NAME.lastIndex = index + 2;
      const name = NAME.exec(text)?.[0];
      if (name === undefined)
        fail("a closing tag without a name");
      const current = stack.pop();
      if (current === undefined)
        fail(`</${name}> closes nothing`);
      if (current.name !== name)
        fail(`</${name}> closes <${current.name}>`);
      const close = /\s*>/y;
      close.lastIndex = index + 2 + name.length;
      if (close.exec(text) === null)
        fail(`</${name}> is malformed`);
      index = close.lastIndex;
    } else {
      NAME.lastIndex = index + 1;
      const name = NAME.exec(text)?.[0];
      if (name === undefined)
        fail('a "<" that starts no tag (write &lt;)');
      let at = index + 1 + name.length;
      const attributes = new Map;
      for (;; ) {
        ATTRIBUTE.lastIndex = at;
        const attribute = ATTRIBUTE.exec(text);
        if (attribute === null)
          break;
        const [, key, , doubleQuoted, singleQuoted] = attribute;
        if (attributes.has(key))
          fail(`<${name}> repeats the attribute ${key}`, at);
        const raw = doubleQuoted ?? singleQuoted;
        attributes.set(key, decode(raw, text, at + attribute[0].indexOf(raw)));
        at = ATTRIBUTE.lastIndex;
      }
      TAG_END.lastIndex = at;
      const end = TAG_END.exec(text);
      if (end === null)
        fail(`<${name}> is malformed`, at);
      if (stack.length === 0 && root !== null)
        fail("a second root element");
      if (stack.length >= MAX_DEPTH)
        fail(`elements are nested more than ${MAX_DEPTH} deep`);
      const element = { name, attributes, children: [], text: "" };
      if (stack.length === 0)
        root = element;
      else
        stack[stack.length - 1].children.push(element);
      if (end[1] !== "/")
        stack.push(element);
      index = TAG_END.lastIndex;
    }
  }
  if (stack.length > 0)
    fail(`<${stack[stack.length - 1].name}> never closes`, text.length);
  if (root === null)
    throw new JUnitError("the file has no XML element");
  return root;
}
function attribute(element, name) {
  const value = element.attributes.get(name)?.trim();
  return value === undefined || value === "" ? null : value;
}
function milliseconds(element) {
  const time = attribute(element, "time");
  if (time === null)
    return null;
  const seconds = Number(time.replace(/,/g, ""));
  return Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds * 1e5) / 100 : null;
}
function problemText(element) {
  const message = attribute(element, "message");
  const type = attribute(element, "type");
  const body = element.text.replace(/^\s*\n|\s+$/g, "");
  if (body.trim() === "")
    return message ?? type;
  if (message === null || body.includes(message))
    return body;
  return `${message}

${body}`;
}
function testRecord(testcase, suite) {
  const name = attribute(testcase, "name") ?? attribute(testcase, "classname") ?? "(unnamed test)";
  const problem = testcase.children.find((child) => child.name === "failure" || child.name === "error");
  const skipped = testcase.children.find((child) => child.name === "skipped");
  const status = problem !== undefined ? problem.name === "error" ? "error" : "failed" : skipped !== undefined ? "skipped" : "passed";
  const record = { name, status };
  const suiteName = attribute(testcase, "classname") ?? suite.name;
  if (suiteName !== null)
    record.suite = suiteName;
  const file = attribute(testcase, "file") ?? suite.file;
  if (file !== null)
    record.file = file;
  const line = Number(attribute(testcase, "line"));
  if (Number.isSafeInteger(line) && line > 0)
    record.line = line;
  const ms = milliseconds(testcase);
  if (ms !== null)
    record.ms = ms;
  const message = problem !== undefined ? problemText(problem) : skipped !== undefined ? problemText(skipped) : null;
  if (message !== null)
    record.message = message;
  if (problem !== undefined) {
    const output = testcase.children.filter((child) => child.name === "system-out" || child.name === "system-err").map((child) => child.text.trim()).filter((text) => text !== "").join(`
`);
    if (output !== "")
      record.output = output;
  }
  return record;
}
function readJUnit(source) {
  const root = parseXml(source);
  if (root.name !== "testsuites" && root.name !== "testsuite") {
    throw new JUnitError(`only JUnit test reports are read from .xml files; this one's root is <${root.name}>, not <testsuites> or <testsuite>`);
  }
  const tests = [];
  const pending = [
    { element: root, context: { name: null, file: null } }
  ];
  while (pending.length > 0) {
    const { element, context } = pending.pop();
    const inner = element.name === "testsuite" ? { name: attribute(element, "name") ?? context.name, file: attribute(element, "file") ?? context.file } : context;
    for (let at = element.children.length - 1;at >= 0; at--) {
      const child = element.children[at];
      if (child.name === "testsuite")
        pending.push({ element: child, context: inner });
      else if (child.name === "testcase")
        pending.push({ element: child, context: inner });
    }
    if (element.name === "testcase") {
      const record = testRecord(element, context);
      tests.push({ suite: typeof record.suite === "string" ? record.suite : context.name ?? "Tests", record });
    }
  }
  if (tests.length <= LIMITS.listLength)
    return tests.map(({ record }) => record);
  const groups = [];
  const open = new Map;
  for (const { suite, record } of tests) {
    let group = open.get(suite);
    if (group === undefined || group.tests.length >= LIMITS.listLength) {
      group = { suite, tests: [] };
      open.set(suite, group);
      groups.push(group);
    }
    group.tests.push(record);
  }
  if (groups.length > LIMITS.listLength) {
    throw new JUnitError(`the report has ${tests.length} tests in ${groups.length} suites; the limit is ${LIMITS.listLength} suites`);
  }
  return groups;
}

// src/core/data.ts
function dataKey(request) {
  return `${request.raw ? "raw" : "load"}:${request.path}`;
}
var MAX_SNIPPET_LINES = 400;
function loadPath(arg) {
  if (arg?.type === "literal" && typeof arg.value === "string")
    return arg.value;
  if (arg?.type === "template" && arg.parts.length === 0)
    return arg.quasis[0];
  return null;
}
function collectLoads(program) {
  const found = [];
  const visit = (expr) => {
    switch (expr.type) {
      case "literal":
      case "state":
      case "ident":
        return;
      case "template":
        expr.parts.forEach(visit);
        return;
      case "list":
        expr.items.forEach(visit);
        return;
      case "object":
        for (const entry of expr.entries) {
          if (entry.key !== null && typeof entry.key !== "string")
            visit(entry.key);
          visit(entry.value);
        }
        return;
      case "spread":
        visit(expr.value);
        return;
      case "let":
        visit(expr.value);
        visit(expr.body);
        return;
      case "unary":
        visit(expr.operand);
        return;
      case "binary":
        visit(expr.left);
        visit(expr.right);
        return;
      case "conditional":
        visit(expr.test);
        visit(expr.then);
        visit(expr.else);
        return;
      case "member":
        visit(expr.object);
        return;
      case "index":
        visit(expr.object);
        visit(expr.index);
        return;
      case "arrow":
        visit(expr.body);
        return;
      case "method":
        visit(expr.object);
        expr.args.forEach(visit);
        for (const arg of expr.named)
          visit(arg.value);
        return;
      case "call": {
        if (expr.name === "Load") {
          const path = loadPath(expr.args[0]);
          if (path)
            found.push({ request: { path, raw: false }, pos: expr.pos });
        } else if (expr.name === "Snippet") {
          const path = loadPath(expr.args[0] ?? expr.named.find((arg) => arg.name === "path")?.value);
          if (path)
            found.push({ request: { path, raw: true }, pos: expr.pos });
        }
        expr.args.forEach(visit);
        for (const arg of expr.named)
          visit(arg.value);
        return;
      }
    }
  };
  for (const decl of program.states)
    visit(decl.value);
  for (const decl of program.named.values())
    visit(decl.value);
  program.roots.forEach(visit);
  found.sort((a, b) => a.pos.line - b.pos.line || a.pos.column - b.pos.column);
  const requests = new Map;
  for (const { request } of found)
    if (!requests.has(dataKey(request)))
      requests.set(dataKey(request), request);
  return [...requests.values()];
}
function snippetRangeError(from, to) {
  for (const [name, line] of [["from", from], ["to", to]]) {
    if (line !== null && (!Number.isInteger(line) || line < 1))
      return `\`${name}\` must be a line number (1 or more), got ${line}`;
  }
  if (from !== null && to !== null && from > to)
    return `\`from\` (${from}) is after \`to\` (${to})`;
  return null;
}
function snippetLines(text, from, to) {
  const rangeError = snippetRangeError(from, to);
  if (rangeError !== null)
    return { code: null, error: rangeError };
  const lines = text.split(/\r?\n/);
  if (lines[lines.length - 1] === "")
    lines.pop();
  if (lines.length === 0)
    return { code: null, error: "the file is empty" };
  const start = from ?? 1;
  if (start > lines.length) {
    return { code: null, error: `the file has ${lines.length} line${lines.length === 1 ? "" : "s"}; \`from\` is ${start}` };
  }
  const end = Math.min(to ?? lines.length, lines.length, start + MAX_SNIPPET_LINES - 1);
  return { code: lines.slice(start - 1, end).join(`
`), error: null };
}
var LANGUAGES = {
  ts: "typescript",
  mts: "typescript",
  cts: "typescript",
  tsx: "tsx",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "jsx",
  py: "python",
  rb: "ruby",
  rs: "rust",
  go: "go",
  java: "java",
  kt: "kotlin",
  kts: "kotlin",
  swift: "swift",
  m: "objective-c",
  c: "c",
  h: "c",
  cc: "cpp",
  cpp: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  cs: "csharp",
  php: "php",
  scala: "scala",
  dart: "dart",
  lua: "lua",
  ex: "elixir",
  exs: "elixir",
  erl: "erlang",
  hs: "haskell",
  clj: "clojure",
  zig: "zig",
  r: "r",
  jl: "julia",
  pl: "perl",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  fish: "fish",
  ps1: "powershell",
  json: "json",
  jsonc: "jsonc",
  jsonl: "json",
  yaml: "yaml",
  yml: "yaml",
  toml: "toml",
  ini: "ini",
  xml: "xml",
  html: "html",
  htm: "html",
  css: "css",
  scss: "scss",
  less: "less",
  vue: "vue",
  svelte: "svelte",
  astro: "astro",
  md: "markdown",
  mdx: "mdx",
  sql: "sql",
  graphql: "graphql",
  gql: "graphql",
  proto: "protobuf",
  tf: "hcl",
  hcl: "hcl",
  nix: "nix",
  diff: "diff",
  patch: "diff",
  csv: "csv",
  txt: "text"
};
var FILE_NAMES = {
  dockerfile: "dockerfile",
  makefile: "makefile",
  gemfile: "ruby",
  rakefile: "ruby"
};
function languageOf(path) {
  const name = path.split(/[/\\]/).pop()?.toLowerCase() ?? "";
  if (Object.hasOwn(FILE_NAMES, name))
    return FILE_NAMES[name];
  const extension = /\.([^.]+)$/.exec(name)?.[1];
  return extension !== undefined && Object.hasOwn(LANGUAGES, extension) ? LANGUAGES[extension] : null;
}
function parseDataFile(path, text) {
  const body = text.startsWith("\uFEFF") ? text.slice(1) : text;
  const extension = /\.([^./\\]+)$/.exec(path)?.[1].toLowerCase();
  let value;
  try {
    switch (extension) {
      case "json":
      case "sarif":
      case "har":
        value = JSON.parse(body);
        break;
      case "jsonl":
      case "ndjson":
        value = parseJsonLines(body);
        break;
      case "csv":
        value = table(parseCsv(body));
        break;
      case "tsv":
        value = table(body.split(/\r?\n/).filter((line) => line !== "").map((line) => line.split("\t")));
        break;
      case "xml":
        value = readJUnit(body);
        break;
      default:
        return { ok: true, value: body };
    }
  } catch (error) {
    if (error instanceof DataError || error instanceof JUnitError)
      return { ok: false, error: error.message };
    return { ok: false, error: `invalid JSON: ${error instanceof Error ? error.message : String(error)}` };
  }
  const problem = check(value);
  if (problem !== null)
    return { ok: false, error: problem };
  const checked = value;
  return { ok: true, value: checked };
}
var DataError = defineClass(function(message) {
  this.message = message;
}, undefined, Error);
function parseJsonLines(text) {
  const values = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (line.trim() === "")
      return;
    try {
      values.push(JSON.parse(line));
    } catch {
      throw new DataError(`line ${index + 1} is not valid JSON`);
    }
  });
  return values;
}
function parseCsv(text) {
  const records = [];
  let record = [];
  let field = "";
  let line = 1;
  let i = 0;
  const endField = () => {
    record.push(field);
    field = "";
  };
  const endRecord = () => {
    endField();
    if (record.length > 1 || record[0] !== "")
      records.push(record);
    record = [];
  };
  while (i < text.length) {
    const char = text[i];
    if (char === '"' && field === "") {
      const start = line;
      i++;
      for (;; ) {
        if (i >= text.length)
          throw new DataError(`a quoted field starting on line ${start} never closes`);
        if (text[i] === '"') {
          if (text[i + 1] !== '"')
            break;
          field += '"';
          i += 2;
        } else {
          if (text[i] === `
`)
            line++;
          field += text[i++];
        }
      }
      i++;
      const next = text[i];
      if (next !== undefined && next !== "," && next !== `
` && next !== "\r") {
        throw new DataError(`unexpected text after a closing quote on line ${line}`);
      }
    } else if (char === ",") {
      endField();
      i++;
    } else if (char === `
` || char === "\r") {
      endRecord();
      i += char === "\r" && text[i + 1] === `
` ? 2 : 1;
      line++;
    } else {
      field += char;
      i++;
    }
  }
  if (field !== "" || record.length > 0)
    endRecord();
  return records;
}
function table(records) {
  const [header, ...rows] = records;
  if (header === undefined)
    return [];
  const seen = new Set;
  for (const name of header) {
    if (seen.has(name))
      throw new DataError(`the header names column "${name}" twice`);
    seen.add(name);
  }
  return rows.map((row, index) => {
    if (row.length > header.length) {
      throw new DataError(`row ${index + 1} has ${row.length} cells; the header has ${header.length}`);
    }
    return Object.fromEntries(header.map((name, column) => [name, cell(row[column] ?? "")]));
  });
}
var NUMBER2 = /^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?$/;
function cell(text) {
  const trimmed = text.trim();
  if (trimmed === "")
    return null;
  if (NUMBER2.test(trimmed))
    return Number(trimmed);
  const lower = trimmed.toLowerCase();
  if (lower === "true" || lower === "false")
    return lower === "true";
  return text;
}
function check(root) {
  if (Array.isArray(root) && root.length > LIMITS.loadedListLength) {
    return `the file has ${root.length} rows; the limit is ${LIMITS.loadedListLength}`;
  }
  const pending = [root];
  while (pending.length > 0) {
    const value = pending.pop();
    if (Array.isArray(value)) {
      if (value.length > LIMITS.loadedListLength) {
        return `a list in the file has ${value.length} items; the limit is ${LIMITS.loadedListLength}`;
      }
      for (const item of value)
        pending.push(item);
    } else if (typeof value === "object" && value !== null) {
      if ("kind" in value && (value.kind === "node" || value.kind === "action" || value.kind === "binding")) {
        return `\`kind: "${value.kind}"\` is reserved; loaded data cannot use it`;
      }
      for (const item of Object.values(value))
        pending.push(item);
    }
  }
  return null;
}

// src/core/validate.ts
var COMPONENT_SPECS = new Map(Object.entries(COMPONENTS));
var ACTION_SPECS = new Map(Object.entries(ACTIONS));
var LAMBDA_METHODS = new Set(["map", "filter", "find", "some", "every", "findIndex", "flatMap"]);
var FUNCTION_PARAMS = new Map([
  ...[...LAMBDA_METHODS].map((name) => [name, ["item", "index"]]),
  ["sort", ["a", "b"]],
  ["reduce", ["total", "item", "index"]]
]);
function functionArg(arg, named, method, params = []) {
  if (arg.type !== "ident" || params.includes(arg.name))
    return arg;
  const own = named.get(arg.name)?.value;
  if (own?.type !== "arrow")
    return arg;
  const names = own.params.slice(0, FUNCTION_PARAMS.get(method)?.length ?? 2).map((_, index) => `#${index}`);
  const args = names.map((name) => ({ type: "ident", name, pos: arg.pos }));
  return { type: "arrow", params: names, body: { type: "call", name: arg.name, args, named: [], pos: arg.pos }, pos: arg.pos };
}
var METHOD_ARITY = new Map(Object.entries({
  map: [1, 1],
  filter: [1, 1],
  find: [1, 1],
  some: [1, 1],
  every: [1, 1],
  join: [0, 1],
  slice: [0, 2],
  includes: [1, 1],
  indexOf: [1, 1],
  concat: [1, Infinity],
  sort: [0, 1],
  reduce: [1, 2],
  flatMap: [1, 1],
  flat: [0, 1],
  at: [1, 1],
  findIndex: [1, 1],
  lastIndexOf: [1, 1],
  reverse: [0, 0],
  split: [1, 1],
  trim: [0, 0],
  toUpperCase: [0, 0],
  toLowerCase: [0, 0],
  startsWith: [1, 1],
  endsWith: [1, 1],
  replace: [2, 2],
  replaceAll: [2, 2],
  charAt: [1, 1],
  substring: [1, 2],
  padStart: [1, 2],
  padEnd: [1, 2],
  repeat: [1, 1],
  trimStart: [0, 0],
  trimEnd: [0, 0],
  toFixed: [0, 1],
  toLocaleString: [0, 0],
  toString: [0, 1]
}));
var FUNCTION_ARITY = new Map(Object.entries({
  round: [1, 2],
  fmt: [1, 2],
  sum: [1, 1],
  min: [1, Infinity],
  max: [1, Infinity],
  abs: [1, 1],
  Load: [1, 1],
  keys: [1, 1],
  values: [1, 1],
  entries: [1, 1],
  floor: [1, 1],
  ceil: [1, 1],
  sqrt: [1, 1],
  pow: [2, 2],
  Number: [1, 1],
  String: [1, 1],
  parseInt: [1, 2],
  parseFloat: [1, 1],
  "JSON.stringify": [1, 3],
  "Date.now": [0, 0]
}));
function isUnknownComponentName(name) {
  return /^[A-Z][A-Za-z0-9]*$/.test(name) && !COMPONENT_SPECS.has(name) && !ACTION_SPECS.has(name) && !FUNCTION_ARITY.has(name);
}
var ACTION_LIST = [...ACTION_SPECS].map(([name, spec]) => signature(name, spec)).join(", ");
var ARROW_ONLY = "arrow functions can only be declared as a named function (`share = p => ...`) or passed to a list method such as map, filter, reduce or sort";
var DESCRIPTIONS = {
  null: "null",
  boolean: "a boolean",
  number: "a number",
  string: "text",
  list: "a list",
  object: "an object",
  node: "a component",
  action: "an action",
  binding: "a state binding"
};
var EXPECTED = {
  string: "text",
  text: "text",
  number: "a number",
  boolean: "true or false",
  enum: "one of its allowed values",
  nodes: "components or text",
  list: "a list",
  series: "a list of numbers or {name: [numbers]}",
  binding: "a `$state`",
  actions: "actions",
  any: "a value"
};
var STATE_KINDS = {
  text: { fits: ["string"], needs: "a text", example: '""' },
  number: { fits: ["number"], needs: "a number", example: "0" },
  boolean: { fits: ["boolean"], needs: "a boolean", example: "false" },
  scalar: { fits: ["string", "number", "boolean"], needs: "a text, number or boolean", example: '""' },
  list: { fits: ["list"], needs: "a list", example: "[]" }
};
function stateMismatch(label, param, state, kind, verb) {
  const holds = param.holds;
  if (holds === undefined || kind === "null" || STATE_KINDS[holds].fits.includes(kind))
    return null;
  const { needs, example } = STATE_KINDS[holds];
  return `${label} needs ${needs} state, but \`$${state}\` ${verb} ${DESCRIPTIONS[kind]}; declare it as \`$${state} = ${example}\``;
}
function coerceState(holds, value) {
  const scalar = typeof value === "string" || typeof value === "number" || typeof value === "boolean";
  if (holds === "list" && scalar)
    return value === "" ? [] : [value];
  if (holds === "number" && typeof value === "string" && /^\s*-?\d+(\.\d+)?\s*$/.test(value))
    return Number(value);
  if (holds === "text" && (typeof value === "number" || typeof value === "boolean"))
    return String(value);
  return;
}
function emptyState(holds) {
  return holds === "list" ? [] : holds === "number" ? 0 : holds === "boolean" ? false : "";
}
function children2(expr) {
  switch (expr.type) {
    case "literal":
    case "state":
    case "ident":
      return [];
    case "template":
      return expr.parts;
    case "list":
      return expr.items;
    case "object":
      return expr.entries.flatMap((entry) => typeof entry.key === "object" && entry.key !== null ? [entry.key, entry.value] : [entry.value]);
    case "spread":
      return [expr.value];
    case "unary":
      return [expr.operand];
    case "binary":
      return [expr.left, expr.right];
    case "conditional":
      return [expr.test, expr.then, expr.else];
    case "member":
      return [expr.object];
    case "index":
      return [expr.object, expr.index];
    case "call":
      return [...expr.args, ...expr.named.map((arg) => arg.value)];
    case "method":
      return [expr.object, ...expr.args, ...expr.named.map((arg) => arg.value)];
    case "arrow":
      return [expr.body];
    case "let":
      return [expr.value, expr.body];
  }
}
function inputBindings(expr) {
  const found = [];
  const spec = expr.type === "call" ? COMPONENT_SPECS.get(expr.name) : undefined;
  if (expr.type === "call" && spec !== undefined) {
    spec.params.forEach((param, index) => {
      if (param.kind !== "binding")
        return;
      const slot = expr.named.find((arg) => arg.name === param.name)?.value ?? expr.args[index];
      if (slot?.type === "state")
        found.push({ state: slot, holds: param.holds });
    });
  }
  for (const child of children2(expr))
    found.push(...inputBindings(child));
  return found;
}
var LITERAL_KINDS = { list: "list", number: "number", boolean: "boolean" };
function staticKind(expr) {
  switch (expr.type) {
    case "literal":
      return expr.value === null ? "null" : typeof expr.value;
    case "template":
      return "string";
    case "list":
      return "list";
    case "object":
      return "object";
    case "unary":
      return expr.op === "!" ? "boolean" : "number";
    default:
      return;
  }
}
function signature(name, spec) {
  const params = spec.params.map((param) => `${param.kind === "binding" ? "$" : ""}${param.name}${param.optional ? "?" : ""}`);
  return `${name}(${params.join(", ")})`;
}
function isSpread(arg) {
  return arg.type === "spread";
}
function arityText([min, max]) {
  if (max === Infinity)
    return `at least ${min} argument${min === 1 ? "" : "s"}`;
  if (min === max)
    return `${min} argument${min === 1 ? "" : "s"}`;
  return `${min} to ${max} arguments`;
}
function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1;i <= a.length; i++) {
    const current = [i];
    for (let j = 1;j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}
function didYouMean(name, candidates, render = (candidate) => candidate) {
  let best;
  let bestDistance = 3;
  for (const candidate of candidates) {
    const distance = editDistance(name.toLowerCase(), candidate.toLowerCase());
    if (distance < bestDistance && distance < name.length) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best === undefined ? "" : ` Did you mean \`${render(best)}\`?`;
}
function validate(statements, diagnostics) {
  return new Validator(diagnostics).run(statements);
}
var Validator = defineClass(function(diagnostics) {
  this.diagnostics = diagnostics;
  this.states = new Map;
  this.named = new Map;
}, {
  run(statements) {
    const stateDecls = [];
    const roots = [];
    for (const statement of statements) {
      if (statement.kind === "root") {
        roots.push(statement.value);
        continue;
      }
      this.forbidden(statement.name, statement.pos);
      const isState = statement.kind === "state";
      const previous = isState ? this.states.get(statement.name)?.decl : this.named.get(statement.name);
      if (previous !== undefined) {
        const label = isState ? `$${statement.name}` : statement.name;
        this.diagnostics.report(statement.pos, `\`${label}\` is already declared on line ${previous.pos.line}`);
      } else if (isState) {
        this.states.set(statement.name, { index: stateDecls.length, decl: statement });
        stateDecls.push(statement);
      } else {
        this.named.set(statement.name, statement);
      }
    }
    const exprs = [...roots, ...[...this.named.values()].map((decl) => decl.value), ...stateDecls.map((decl) => decl.value)];
    for (const slot of exprs.flatMap(inputBindings)) {
      if (this.states.has(slot.state.name) || this.named.has(slot.state.name))
        continue;
      const empty = emptyState(slot.holds);
      const { name, pos } = slot.state;
      const value = typeof empty === "object" ? { type: "list", items: [], pos } : { type: "literal", value: empty, pos };
      const decl = { name, value, pos };
      this.states.set(decl.name, { index: stateDecls.length, decl });
      stateDecls.push(decl);
      const initial = JSON.stringify(empty);
      this.diagnostics.report(slot.state.pos, `\`$${decl.name}\` was not declared, so it starts as ${initial}. Declare it first, as in \`$${decl.name} = ${initial}\`.`, "warning");
    }
    const used = new Set;
    const namedRefs = new Map;
    for (const [name, decl] of this.named) {
      const refs = this.declRefs(decl);
      namedRefs.set(name, refs);
      for (const ref of refs.named)
        if (ref.name !== name)
          used.add(ref.name);
    }
    for (const root of roots)
      for (const ref of this.refs(root).named)
        used.add(ref.name);
    const rootDecl = this.named.get("root");
    if (roots.length === 0) {
      if (rootDecl === undefined) {
        this.diagnostics.report({ line: 1, column: 1 }, "Nothing to render: add a bare component expression such as Card(...)");
      } else {
        roots.push({ type: "ident", name: "root", pos: rootDecl.pos });
        used.add("root");
      }
    }
    this.checkCycles(namedRefs);
    const statesOf = this.transitiveStates(namedRefs);
    stateDecls.forEach((decl, index) => {
      const refs = this.refs(decl.value);
      for (const ref of refs.named)
        used.add(ref.name);
      for (const ref of refs.states) {
        const target = this.states.get(ref.name);
        if (target === undefined || target.index < index)
          continue;
        this.diagnostics.report(ref.pos, target.index === index ? `\`$${decl.name}\` cannot use itself in its initial value` : `\`$${ref.name}\` is declared after \`$${decl.name}\`; initial values can only use earlier state`);
      }
      for (const ref of refs.named) {
        const late = [...statesOf(ref.name)].find((name) => (this.states.get(name)?.index ?? -1) >= index);
        if (late !== undefined) {
          this.diagnostics.report(ref.pos, `\`${ref.name}\` reads \`$${late}\`, which is not initialized before \`$${decl.name}\``);
        }
      }
    });
    for (const [name, decl] of this.named) {
      if (!used.has(name))
        this.diagnostics.report(decl.pos, `\`${name}\` is never used`, "warning");
    }
    return { states: stateDecls, named: this.named, roots };
  },
  refs(expr) {
    const refs = { named: [], states: [] };
    this.check(expr, [], refs);
    return refs;
  },
  declRefs(decl) {
    if (decl.value.type !== "arrow")
      return this.refs(decl.value);
    if (COMPONENT_SPECS.has(decl.name) || ACTION_SPECS.has(decl.name) || FUNCTION_ARITY.has(decl.name)) {
      this.diagnostics.report(decl.pos, `\`${decl.name}\` is a built-in name; give your function another name`);
    }
    const refs = { named: [], states: [] };
    this.check(decl.value.body, decl.value.params, refs);
    return refs;
  },
  checkCycles(namedRefs) {
    const status = new Map;
    const path = [];
    const visit = (name) => {
      const current = status.get(name);
      if (current === "done")
        return;
      if (current === "visiting") {
        const cycle = [...path.slice(path.indexOf(name)), name];
        this.diagnostics.report(this.named.get(name).pos, `\`${name}\` depends on itself: ${cycle.join(" → ")}`);
        return;
      }
      status.set(name, "visiting");
      path.push(name);
      for (const ref of namedRefs.get(name)?.named ?? [])
        if (this.named.has(ref.name))
          visit(ref.name);
      path.pop();
      status.set(name, "done");
    };
    for (const name of this.named.keys())
      visit(name);
  },
  transitiveStates(namedRefs) {
    const memo = new Map;
    const statesOf = (name) => {
      const cached = memo.get(name);
      if (cached !== undefined)
        return cached;
      const result = new Set;
      memo.set(name, result);
      const refs = namedRefs.get(name);
      for (const ref of refs?.states ?? [])
        result.add(ref.name);
      for (const ref of refs?.named ?? [])
        for (const state of statesOf(ref.name))
          result.add(state);
      return result;
    };
    return statesOf;
  },
  forbidden(name, pos) {
    if (FORBIDDEN_PROPERTIES.includes(name)) {
      this.diagnostics.report(pos, `\`${name}\` is not accessible`);
    }
  },
  check(expr, params, refs) {
    switch (expr.type) {
      case "literal":
        return;
      case "template":
        for (const part of expr.parts)
          this.check(part, params, refs);
        return;
      case "state":
        if (!this.states.has(expr.name)) {
          const hint = this.named.has(expr.name) ? ` \`${expr.name}\` is a named value; write it without \`$\`.` : didYouMean(expr.name, this.states.keys(), (name) => `$${name}`) || ` Declare it first, as in \`$${expr.name} = 0\`.`;
          this.diagnostics.report(expr.pos, `unknown state \`$${expr.name}\`.${hint}`);
        }
        refs.states.push(expr);
        return;
      case "ident":
        if (params.includes(expr.name))
          return;
        if (this.named.has(expr.name)) {
          if (this.named.get(expr.name).value.type === "arrow") {
            this.diagnostics.report(expr.pos, `\`${expr.name}\` is a function; call it, as in \`${expr.name}(...)\``);
          }
          refs.named.push(expr);
          return;
        }
        this.diagnostics.report(expr.pos, this.unknownName(expr.name, params));
        return;
      case "list":
        for (const item of expr.items)
          this.check(item, params, refs);
        return;
      case "object":
        for (const entry of expr.entries) {
          if (typeof entry.key === "string")
            this.forbidden(entry.key, entry.pos);
          else if (entry.key !== null)
            this.check(entry.key, params, refs);
          this.check(entry.value, params, refs);
        }
        return;
      case "spread":
        this.check(expr.value, params, refs);
        return;
      case "let":
        this.check(expr.value, params, refs);
        this.check(expr.body, [...params, expr.name], refs);
        return;
      case "unary":
        this.check(expr.operand, params, refs);
        return;
      case "binary":
        this.check(expr.left, params, refs);
        this.check(expr.right, params, refs);
        return;
      case "conditional":
        this.check(expr.test, params, refs);
        this.check(expr.then, params, refs);
        this.check(expr.else, params, refs);
        return;
      case "member":
        this.forbidden(expr.name, expr.pos);
        this.check(expr.object, params, refs);
        return;
      case "index":
        if (expr.index.type === "literal" && typeof expr.index.value === "string") {
          this.forbidden(expr.index.value, expr.index.pos);
        }
        this.check(expr.object, params, refs);
        this.check(expr.index, params, refs);
        return;
      case "arrow":
        this.diagnostics.report(expr.pos, ARROW_ONLY);
        this.check(expr.body, [...params, ...expr.params], refs);
        return;
      case "method":
        this.method(expr, params, refs);
        return;
      case "call":
        this.call(expr, params, refs);
        return;
    }
  },
  unknownName(name, params) {
    if (this.states.has(name))
      return `\`${name}\` is not defined. Did you mean \`$${name}\`?`;
    if (COMPONENT_SPECS.has(name) || ACTION_SPECS.has(name) || FUNCTION_ARITY.has(name)) {
      return `\`${name}\` must be called, as in \`${name}(...)\``;
    }
    const hint = didYouMean(name, [...params, ...this.named.keys()]);
    return `\`${name}\` is not defined.${hint || ` Declare it first, as in \`${name} = ...\`.`}`;
  },
  method(expr, params, refs) {
    this.check(expr.object, params, refs);
    for (const arg of expr.named) {
      this.diagnostics.report(arg.pos, "methods take positional arguments only");
      this.check(arg.value, params, refs);
    }
    const arity = METHOD_ARITY.get(expr.name);
    if (arity === undefined) {
      const hint = didYouMean(expr.name, METHOD_ARITY.keys(), (name) => `.${name}()`);
      this.diagnostics.report(expr.pos, `\`.${expr.name}()\` is not an allowed method.${hint} Lists: ${METHODS.list.join(", ")}. Text: ${METHODS.string.join(", ")}. Numbers: ${METHODS.number.join(", ")}.`);
    } else if (!expr.args.some(isSpread) && (expr.args.length < arity[0] || expr.args.length > arity[1])) {
      this.diagnostics.report(expr.pos, `\`.${expr.name}()\` takes ${arityText(arity)}`);
    }
    const [written, ...rest] = expr.args;
    const passes = FUNCTION_PARAMS.get(expr.name);
    const first = written !== undefined && passes !== undefined ? functionArg(written, this.named, expr.name, params) : written;
    if (passes !== undefined && first !== undefined) {
      if (first.type !== "arrow") {
        const example = expr.name === "sort" ? "(a, b) => a.price - b.price" : expr.name === "reduce" ? "(total, x) => total + x.price, 0" : "x => x.price";
        this.diagnostics.report(first.pos, `\`.${expr.name}()\` takes a function, as in \`${example}\``);
        this.check(first, params, refs);
      } else {
        if (first.params.length > passes.length) {
          this.diagnostics.report(first.pos, `\`.${expr.name}()\` passes (${passes.join(", ")}); use at most ${passes.length} parameters`);
        }
        this.check(first.body, [...params, ...first.params], refs);
      }
    } else if (first !== undefined) {
      this.check(first, params, refs);
    }
    for (const arg of rest)
      this.check(arg, params, refs);
  },
  call(expr, params, refs) {
    const spec = COMPONENT_SPECS.get(expr.name) ?? ACTION_SPECS.get(expr.name);
    const own = this.named.get(expr.name)?.value;
    if (spec !== undefined) {
      this.catalogCall(expr, spec);
    } else if (own?.type === "arrow" && !params.includes(expr.name)) {
      if (expr.named.length > 0) {
        this.diagnostics.report(expr.named[0].pos, `\`${expr.name}\` takes positional arguments only`);
      }
      if (!expr.args.some(isSpread) && expr.args.length > own.params.length) {
        const count = own.params.length;
        this.diagnostics.report(expr.pos, `\`${expr.name}\` takes ${count} argument${count === 1 ? "" : "s"}`);
      }
      refs.named.push(expr);
    } else {
      const arity = FUNCTION_ARITY.get(expr.name);
      if (arity === undefined) {
        const component = this.unknownComponent(expr.name, params);
        this.diagnostics.report(expr.pos, this.unknownCallee(expr.name, params), component ? "warning" : "error");
      } else {
        if (expr.named.length > 0) {
          this.diagnostics.report(expr.named[0].pos, `\`${expr.name}\` takes positional arguments only`);
        }
        if (!expr.args.some(isSpread) && (expr.args.length < arity[0] || expr.args.length > arity[1])) {
          this.diagnostics.report(expr.pos, `\`${expr.name}\` takes ${arityText(arity)}: ${FUNCTIONS[expr.name]}`);
        } else if (expr.name === "Load") {
          this.literalPath(expr.args[0], "Load");
        }
      }
    }
    for (const arg of expr.args)
      this.check(arg, params, refs);
    for (const arg of expr.named)
      this.check(arg.value, params, refs);
  },
  unknownComponent(name, params) {
    return isUnknownComponentName(name) && !this.named.has(name) && !params.includes(name) && !this.states.has(name);
  },
  unknownCallee(name, params) {
    if (this.named.has(name) || params.includes(name) || this.states.has(name)) {
      return `\`${name}\` is a value and cannot be called; only components, actions and functions can`;
    }
    const isFunctionLike = name[0] === name[0].toLowerCase();
    const candidates = [...COMPONENT_SPECS.keys(), ...ACTION_SPECS.keys(), ...FUNCTION_ARITY.keys()];
    const fallback = isFunctionLike ? ` Functions: ${[...FUNCTION_ARITY.keys()].join(", ")}.` : ` Components: ${[...COMPONENT_SPECS.keys()].join(", ")}.`;
    return `\`${name}\` is not a component, action or function.${didYouMean(name, candidates) || fallback}`;
  },
  literalPath(arg, owner) {
    const path = loadPath(arg);
    if (path === null) {
      const usage = owner === "Load" ? '`Load` takes a plain string path, as in Load("data/sales.csv")' : '`Snippet` takes its path as a literal string, as in Snippet("src/app.ts", 10, 40)';
      this.diagnostics.report(arg.pos, `${usage}; the file is read before the UI runs, so the path cannot be computed or use \`\${}\``);
    } else if (path.trim() === "") {
      this.diagnostics.report(arg.pos, `\`${owner}\` needs a file path`);
    }
  },
  catalogCall(expr, spec) {
    const sig = signature(expr.name, spec);
    for (const arg of expr.args.filter(isSpread)) {
      this.diagnostics.report(arg.pos, `\`...\` cannot spread into ${expr.name}; pass the list or object itself`);
    }
    const slots = spec.params.map((_, index) => expr.args[index]);
    if (expr.args.length > spec.params.length) {
      this.diagnostics.report(expr.args[spec.params.length].pos, `too many arguments: ${sig}`);
    }
    for (const arg of expr.named) {
      const index = spec.params.findIndex((param) => param.name === arg.name);
      if (index < 0) {
        const hint = didYouMean(arg.name, spec.params.map((param) => param.name));
        this.diagnostics.report(arg.pos, `\`${expr.name}\` has no parameter \`${arg.name}\`.${hint} ${sig}`);
      } else if (slots[index] !== undefined) {
        this.diagnostics.report(arg.pos, `\`${arg.name}\` is given twice: ${sig}`);
      } else {
        slots[index] = arg.value;
      }
    }
    spec.params.forEach((param, index) => {
      const slot = slots[index];
      if (slot === undefined) {
        if (!param.optional)
          this.diagnostics.report(expr.pos, `\`${expr.name}\` is missing \`${param.name}\`: ${sig}`);
      } else {
        this.checkParam(expr.name, param, slot);
      }
    });
  },
  checkParam(owner, param, slot) {
    const label = `\`${owner}\` ${param.name}`;
    if (owner === "Snippet" && param.name === "path")
      this.literalPath(slot, "Snippet");
    const isBareState = slot.type === "ident" && this.states.has(slot.name);
    if (param.kind === "binding" && slot.type !== "state" && !isBareState) {
      this.diagnostics.report(slot.pos, `${label} must be a state variable written as \`$name\``);
    }
    if (param.kind === "binding" && slot.type === "state") {
      const initial = this.states.get(slot.name)?.decl.value;
      const kind = initial === undefined ? undefined : staticKind(initial);
      const mismatch = kind === undefined ? null : stateMismatch(label, param, slot.name, kind, "starts as");
      const coercible = initial?.type === "literal" && coerceState(param.holds, initial.value) !== undefined;
      if (mismatch !== null)
        this.diagnostics.report(slot.pos, mismatch, coercible ? "warning" : "error");
    }
    const wanted = LITERAL_KINDS[param.kind];
    const got = staticKind(slot);
    if (wanted !== undefined && got !== undefined && got !== wanted && !(got === "null" && (param.optional || param.nullable))) {
      this.diagnostics.report(slot.pos, `${label} needs ${EXPECTED[param.kind]}, got ${DESCRIPTIONS[got]}`);
    }
    if (param.kind === "enum" && slot.type === "literal" && !(slot.value === null && param.optional)) {
      const values = param.values ?? [];
      if (typeof slot.value !== "string" || !values.includes(slot.value)) {
        this.diagnostics.report(slot.pos, `${label} must be one of ${values.join(", ")}; got ${JSON.stringify(slot.value)}`);
      }
    }
    if (param.kind === "actions") {
      for (const item of slot.type === "list" ? slot.items : [slot]) {
        let got;
        if (item.type === "call" && (COMPONENT_SPECS.has(item.name) || FUNCTION_ARITY.has(item.name))) {
          got = `\`${item.name}(...)\``;
        } else if (item.type === "literal" && item.value !== null) {
          got = JSON.stringify(item.value);
        }
        if (got !== undefined) {
          this.diagnostics.report(item.pos, `${label} takes actions: ${ACTION_LIST}; got ${got}`);
        }
      }
    }
  }
});
// src/core/evaluate.ts
var MAX_STRING_LENGTH = 1e5;
var MAX_EVAL_DEPTH = 1000;
var NO_DATA = new Map;
var EvalFailure = defineClass(function(pos, message) {
  this.pos = pos;
  this.message = message;
}, undefined, Error);
var RuntimeError = defineClass(function(pos, message) {
  this.pos = pos;
  this.message = message;
}, undefined, EvalFailure);
var LimitError = defineClass(function(pos, message) {
  this.pos = pos;
  this.message = message;
}, undefined, EvalFailure);
var LoadPending = defineClass(function(pos, path) {
  this.pos = pos;
  this.message = `Loading ${path}…`;
  this.path = path;
}, undefined, RuntimeError);
function kindOf(value) {
  if (value === null)
    return "null";
  if (typeof value === "boolean")
    return "boolean";
  if (typeof value === "number")
    return "number";
  if (typeof value === "string")
    return "string";
  if (Array.isArray(value))
    return "list";
  if ("kind" in value && (value.kind === "node" || value.kind === "action" || value.kind === "binding")) {
    return value.kind;
  }
  return "object";
}
function describe2(value) {
  return DESCRIPTIONS[kindOf(value)];
}
function isList(value) {
  return Array.isArray(value);
}
function isPlainObject(value) {
  return kindOf(value) === "object";
}
function isNode(value) {
  return kindOf(value) === "node";
}
function isAction(value) {
  return kindOf(value) === "action";
}
function truthy(value) {
  return value !== null && value !== false && value !== 0 && value !== "";
}
function finite(value) {
  return Number.isFinite(value) ? value : null;
}
function checkString(text, pos) {
  if (text.length > MAX_STRING_LENGTH) {
    throw new RuntimeError(pos, `text longer than ${MAX_STRING_LENGTH} characters`);
  }
  return text;
}
function checkLength(list, pos) {
  if (list.length > LIMITS.listLength) {
    throw new RuntimeError(pos, `lists are limited to ${LIMITS.listLength} items (got ${list.length})`);
  }
  return list;
}
function toText(value, pos) {
  if (value === null)
    return "";
  if (typeof value === "object") {
    throw new RuntimeError(pos, `cannot turn ${describe2(value)} into text${isList(value) ? '; use .join(", ")' : ""}`);
  }
  return String(value);
}
function compare(op, left, right) {
  switch (op) {
    case "<":
      return left < right;
    case "<=":
      return left <= right;
    case ">":
      return left > right;
    default:
      return left >= right;
  }
}
function roundTo(value, digits) {
  const magnitude = Math.abs(value);
  let rounded = Number(`${Math.round(Number(`${magnitude}e${digits}`))}e${-digits}`);
  if (!Number.isFinite(rounded))
    rounded = Math.round(magnitude * 10 ** digits) / 10 ** digits;
  return value < 0 ? -rounded : rounded;
}
function fmt(value, digits, most = 2) {
  let fixed = roundTo(value, digits ?? most).toFixed(digits ?? most);
  if (digits === undefined)
    fixed = fixed.replace(/\.0+$|(\.\d*?)0+$/, "$1");
  const [whole, fraction] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}
function at(list, index) {
  const from = Math.trunc(index) < 0 ? list.length + Math.trunc(index) : Math.trunc(index);
  return from >= 0 && from < list.length ? list[from] : null;
}
function typeOf(value) {
  if (typeof value === "number" || typeof value === "string" || typeof value === "boolean")
    return typeof value;
  return "object";
}
function argument(call, params, index) {
  return index < call.args.length ? call.args[index] : call.named.find((arg) => arg.name === params[index].name)?.value;
}
var Interpreter = defineClass(function(program, state, data) {
  this.program = program;
  this.state = state;
  this.data = data;
  this.diagnostics = new DiagnosticList;
  this.steps = 0;
  this.nodes = 0;
  this.depth = 0;
  this.suffix = "";
  this.cache = new Map;
}, {
  recover(error, depth, suffix) {
    if (!(error instanceof EvalFailure))
      throw error;
    this.depth = depth;
    this.suffix = suffix;
    if (!(error instanceof LoadPending))
      this.diagnostics.report(error.pos, error.message);
    return error;
  },
  expr(expr, scope) {
    if (++this.steps > LIMITS.steps) {
      throw new LimitError(expr.pos, `the UI needs more than ${LIMITS.steps} evaluation steps; simplify it`);
    }
    if (++this.depth > MAX_EVAL_DEPTH)
      throw new LimitError(expr.pos, "expressions are nested too deeply");
    const value = this.compute(expr, scope);
    this.depth--;
    return value;
  },
  compute(expr, scope) {
    switch (expr.type) {
      case "literal":
        return expr.value;
      case "template": {
        let text = expr.quasis[0];
        expr.parts.forEach((part, index) => {
          text += toText(this.expr(part, scope), part.pos) + expr.quasis[index + 1];
        });
        return checkString(text, expr.pos);
      }
      case "state":
        return Object.hasOwn(this.state, expr.name) ? this.state[expr.name] : null;
      case "ident":
        for (let current = scope;current !== null; current = current.parent) {
          if (current.name === expr.name)
            return current.value;
        }
        return this.named(expr.name, expr.pos);
      case "list":
        return checkLength(this.spread(expr.items, scope).values, expr.pos);
      case "object": {
        const object = {};
        for (const entry of expr.entries) {
          const value = this.expr(entry.value, scope);
          if (entry.key === null) {
            if (value === null)
              continue;
            if (!isPlainObject(value))
              throw new RuntimeError(entry.pos, `\`...\` in an object needs an object, got ${describe2(value)}`);
            for (const [key, item] of Object.entries(value)) {
              if (!FORBIDDEN_PROPERTIES.includes(key))
                object[key] = item;
            }
            continue;
          }
          const key = typeof entry.key === "string" ? entry.key : toText(this.expr(entry.key, scope), entry.key.pos);
          if (FORBIDDEN_PROPERTIES.includes(key))
            throw new RuntimeError(entry.pos, `\`${key}\` is not accessible`);
          if (key === "kind" && (value === "node" || value === "action" || value === "binding")) {
            throw new RuntimeError(entry.pos, `\`kind: "${value}"\` is reserved; use another key or value`);
          }
          object[key] = value;
        }
        return object;
      }
      case "spread":
        throw new RuntimeError(expr.pos, "`...` works only inside [ ], { } and function arguments");
      case "let":
        return this.expr(expr.body, { name: expr.name, value: this.expr(expr.value, scope), parent: scope });
      case "unary": {
        const operand = this.expr(expr.operand, scope);
        if (expr.op === "typeof")
          return typeOf(operand);
        return expr.op === "!" ? !truthy(operand) : finite(-this.number(operand, expr.pos, "`-`"));
      }
      case "binary":
        return this.binary(expr, scope);
      case "conditional":
        return truthy(this.expr(expr.test, scope)) ? this.expr(expr.then, scope) : this.expr(expr.else, scope);
      case "member":
        return this.member(this.expr(expr.object, scope), expr.name, expr.pos);
      case "index":
        return this.index(this.expr(expr.object, scope), this.expr(expr.index, scope), expr.pos);
      case "call": {
        const component = COMPONENT_SPECS.get(expr.name);
        if (component !== undefined)
          return this.component(expr, component, scope);
        const action = ACTION_SPECS.get(expr.name);
        if (action !== undefined)
          return this.action(expr, action, scope);
        const own = this.program.named.get(expr.name)?.value;
        if (own?.type === "arrow")
          return this.callOwn(expr, own, scope);
        if (own === undefined && isUnknownComponentName(expr.name)) {
          const key = `${expr.pos.line}:${expr.pos.column}${this.suffix}`;
          const message = `\`${expr.name}\` is not a component`;
          this.diagnostics.report(expr.pos, message);
          return this.node("Error", key, { message }, expr.pos);
        }
        return this.callFunction(expr, scope);
      }
      case "method":
        return this.method(expr, scope);
      case "arrow":
        throw new RuntimeError(expr.pos, "arrow functions can only be declared as a named function (`share = p => ...`) or passed to map, filter, find, some, every or sort");
    }
  },
  named(name, pos) {
    const cached = this.cache.get(name);
    if (cached !== undefined) {
      if ("error" in cached)
        throw cached.error;
      return cached.value;
    }
    const decl = this.program.named.get(name);
    if (decl === undefined)
      throw new RuntimeError(pos, `\`${name}\` is not defined`);
    if (decl.value.type === "arrow")
      throw new RuntimeError(pos, `\`${name}\` is a function; call it, as in \`${name}(...)\``);
    const suffix = this.suffix;
    this.suffix = "";
    try {
      const value = this.expr(decl.value, null);
      this.cache.set(name, { value });
      this.suffix = suffix;
      return value;
    } catch (error) {
      if (error instanceof RuntimeError)
        this.cache.set(name, { error });
      throw error;
    }
  },
  number(value, pos, label) {
    if (typeof value !== "number")
      throw new RuntimeError(pos, `${label} needs a number, got ${describe2(value)}`);
    return value;
  },
  text(value, pos, label) {
    if (typeof value !== "string")
      throw new RuntimeError(pos, `${label} needs text, got ${describe2(value)}`);
    return value;
  },
  digits(value, pos, label) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 20) {
      throw new RuntimeError(pos, `${label} digits must be a whole number from 0 to 20`);
    }
    return value;
  },
  binary(expr, scope) {
    const op = expr.op;
    const left = this.expr(expr.left, scope);
    if (op === "&&")
      return truthy(left) ? this.expr(expr.right, scope) : left;
    if (op === "||")
      return truthy(left) ? left : this.expr(expr.right, scope);
    if (op === "??")
      return left === null ? this.expr(expr.right, scope) : left;
    const right = this.expr(expr.right, scope);
    switch (op) {
      case "==":
      case "===":
        return left === right;
      case "!=":
      case "!==":
        return left !== right;
      case "+":
        if (typeof left === "string" || typeof right === "string") {
          return checkString(toText(left, expr.left.pos) + toText(right, expr.right.pos), expr.pos);
        }
        if (typeof left === "number" && typeof right === "number")
          return finite(left + right);
        throw new RuntimeError(expr.pos, `\`+\` needs numbers or text, got ${describe2(left)} and ${describe2(right)}`);
      case "in":
        if (isList(right))
          return typeof left === "number" && Number.isInteger(left) && left >= 0 && left < right.length;
        if (isPlainObject(right))
          return Object.hasOwn(right, this.text(left, expr.left.pos, "`in`"));
        throw new RuntimeError(expr.pos, `\`in\` needs an object or a list on its right, got ${describe2(right)}`);
      case "<":
      case "<=":
      case ">":
      case ">=":
        if (typeof left === "number" && typeof right === "number")
          return compare(op, left, right);
        if (typeof left === "string" && typeof right === "string")
          return compare(op, left, right);
        throw new RuntimeError(expr.pos, `\`${op}\` compares two numbers or two texts, got ${describe2(left)} and ${describe2(right)}`);
    }
    const a = this.number(left, expr.left.pos, `\`${op}\``);
    const b = this.number(right, expr.right.pos, `\`${op}\``);
    switch (op) {
      case "-":
        return finite(a - b);
      case "*":
        return finite(a * b);
      case "/":
        return finite(a / b);
      case "%":
        return finite(a % b);
      case "**":
        return finite(a ** b);
    }
  },
  member(object, name, pos) {
    if (object === null)
      return null;
    if (isPlainObject(object)) {
      const record = object;
      return Object.hasOwn(record, name) ? record[name] : null;
    }
    if (isList(object) || typeof object === "string") {
      if (name === "length")
        return object.length;
      throw new RuntimeError(pos, `${describe2(object)} only has \`.length\`; \`.${name}\` does not exist`);
    }
    throw new RuntimeError(pos, `cannot read \`.${name}\` of ${describe2(object)}`);
  },
  index(object, index, pos) {
    if (object === null)
      return null;
    if (isList(object) || typeof object === "string") {
      const at = this.number(index, pos, "an index");
      return Number.isInteger(at) && at >= 0 && at < object.length ? object[at] : null;
    }
    if (isPlainObject(object)) {
      const record = object;
      const key = this.text(index, pos, "an object key");
      if (FORBIDDEN_PROPERTIES.includes(key)) {
        throw new RuntimeError(pos, `\`${key}\` is not accessible`);
      }
      return Object.hasOwn(record, key) ? record[key] : null;
    }
    throw new RuntimeError(pos, `cannot index ${describe2(object)}`);
  },
  node(type, key, props, pos) {
    if (++this.nodes > LIMITS.nodes)
      throw new LimitError(pos, `the UI has more than ${LIMITS.nodes} components`);
    return { kind: "node", type, key, props };
  },
  component(call, spec, scope) {
    const key = `${call.pos.line}:${call.pos.column}${this.suffix}`;
    const type = call.name;
    const depth = this.depth;
    const suffix = this.suffix;
    try {
      const props = {};
      spec.params.forEach((param, index) => {
        const arg = argument(call, spec.params, index);
        if (arg === undefined)
          return;
        const value = this.param(param, arg, scope, `${call.name} ${param.name}`, key);
        if (value !== undefined)
          props[param.name] = value;
      });
      return this.node(type, key, type === "Snippet" ? this.snippet(props) : props, call.pos);
    } catch (error) {
      if (!(error instanceof RuntimeError))
        throw error;
      const failure = this.recover(error, depth, suffix);
      return failure instanceof LoadPending ? this.node("Loading", key, { path: failure.path, component: type }, call.pos) : this.node("Error", key, { message: failure.message }, call.pos);
    }
  },
  snippet(props) {
    const path = typeof props.path === "string" ? props.path : "";
    const from = typeof props.from === "number" ? props.from : null;
    const to = typeof props.to === "number" ? props.to : null;
    const loaded = this.data.get(dataKey({ path, raw: true }));
    const rangeError = snippetRangeError(from, to);
    let shown;
    if (rangeError !== null)
      shown = { code: null, error: rangeError };
    else if (loaded === undefined)
      shown = { code: null, error: null };
    else if (!loaded.ok)
      shown = { code: null, error: loaded.error };
    else if (typeof loaded.value !== "string")
      shown = { code: null, error: "not a text file" };
    else
      shown = snippetLines(loaded.value, from, to);
    return { path, from, to, code: shown.code, error: shown.error, language: languageOf(path) };
  },
  param(param, arg, scope, label, key) {
    if (param.kind === "binding") {
      if (arg.type !== "state")
        throw new RuntimeError(arg.pos, `${label} must be a state variable written as \`$name\``);
      const value = Object.hasOwn(this.state, arg.name) ? this.state[arg.name] : null;
      const mismatch = stateMismatch(label, param, arg.name, kindOf(value), "holds");
      const coerced = mismatch === null ? value : coerceState(param.holds, value);
      if (coerced === undefined)
        throw new RuntimeError(arg.pos, mismatch);
      const binding = { kind: "binding", name: arg.name, value: coerced };
      return binding;
    }
    const value = this.expr(arg, scope);
    if (param.kind === "nodes")
      return this.children(value, arg.pos, label, key);
    if (param.kind === "actions")
      return this.actions(value, arg.pos, label);
    if (value === null) {
      if (param.optional)
        return;
      if (param.nullable || param.kind === "any")
        return null;
    }
    switch (param.kind) {
      case "string":
      case "text":
        if (value !== null && typeof value !== "object")
          return String(value);
        break;
      case "number":
        if (typeof value === "number")
          return value;
        break;
      case "boolean":
        if (typeof value === "boolean")
          return value;
        break;
      case "enum": {
        const values = param.values ?? [];
        if (typeof value === "string" && values.includes(value))
          return value;
        const got = typeof value === "string" ? JSON.stringify(value) : describe2(value);
        throw new RuntimeError(arg.pos, `${label} must be one of ${values.join(", ")}; got ${got}`);
      }
      case "list":
        if (isList(value))
          return value;
        break;
      case "series": {
        const isNumbers = (item) => isList(item) && item.every((n) => typeof n === "number" || n === null);
        if (isNumbers(value) || isPlainObject(value) && Object.values(value).every(isNumbers))
          return value;
        break;
      }
      case "any":
        return value;
    }
    throw new RuntimeError(arg.pos, `${label} needs ${EXPECTED[param.kind]}, got ${describe2(value)}`);
  },
  children(value, pos, label, key) {
    const out = [];
    const visit = (item) => {
      if (item === null || item === false)
        return;
      if (typeof item === "string" || typeof item === "number") {
        out.push(this.node("Text", `${key}.${out.length}`, { text: String(item) }, pos));
      } else if (isList(item)) {
        for (const child of item)
          visit(child);
      } else if (isNode(item)) {
        out.push(item);
      } else if (isAction(item) && item.type !== "set") {
        const text = item.type === "openUrl" ? `Open ${new URL(item.url).host}` : item.type === "copy" ? "Copy" : item.text;
        out.push(this.node("Button", `${key}.${out.length}`, { label: text, action: [item], variant: null, icon: null }, pos));
      } else {
        throw new RuntimeError(pos, `${label} must be components or text, got ${describe2(item)}`);
      }
    };
    visit(value);
    return out;
  },
  actions(value, pos, label) {
    const out = [];
    const visit = (item) => {
      if (item === null || item === false)
        return;
      if (isList(item)) {
        for (const child of item)
          visit(child);
      } else if (isAction(item)) {
        out.push(item);
      } else {
        throw new RuntimeError(pos, `${label} takes actions such as Send("..."), got ${describe2(item)}`);
      }
    };
    visit(value);
    return out;
  },
  action(call, spec, scope) {
    const first = argument(call, spec.params, 0);
    if (call.name === "Set") {
      if (first.type !== "state")
        throw new RuntimeError(first.pos, "Set needs a state variable written as `$name`");
      const second = argument(call, spec.params, 1);
      return { kind: "action", type: "set", name: first.name, value: this.expr(second, scope) };
    }
    const value = this.expr(first, scope);
    if (value === null || typeof value === "object") {
      throw new RuntimeError(first.pos, `${call.name} needs text, got ${describe2(value)}`);
    }
    const text = String(value);
    switch (call.name) {
      case "Send":
        return { kind: "action", type: "send", text };
      case "Copy":
        return { kind: "action", type: "copy", text };
      case "Queue":
        return { kind: "action", type: "queue", text };
      case "OpenUrl":
        if (!/^https?:\/\//i.test(text))
          throw new RuntimeError(first.pos, "OpenUrl needs an http:// or https:// URL");
        return { kind: "action", type: "openUrl", url: text };
    }
    throw new RuntimeError(call.pos, `unknown action \`${call.name}\``);
  },
  spread(exprs, scope) {
    const values = [];
    const positions = [];
    for (const expr of exprs) {
      if (expr.type !== "spread") {
        values.push(this.expr(expr, scope));
        positions.push(expr.pos);
        continue;
      }
      const list = this.expr(expr.value, scope);
      if (!isList(list))
        throw new RuntimeError(expr.pos, `\`...\` needs a list here, got ${describe2(list)}`);
      checkLength(list, expr.pos);
      for (const item of list) {
        values.push(item);
        positions.push(expr.pos);
      }
    }
    return { values, positions };
  },
  numbers(value, pos, label) {
    if (!isList(value))
      throw new RuntimeError(pos, `${label} needs a list of numbers, got ${describe2(value)}`);
    const out = [];
    for (const item of value)
      if (item !== null)
        out.push(this.number(item, pos, label));
    return out;
  },
  callFunction(call, scope) {
    const { values: args, positions } = this.spread(call.args, scope);
    const posAt = (index) => positions[index] ?? call.pos;
    const name = call.name;
    const numberAt = (index) => this.number(args[index] ?? null, posAt(index), `${name}()`);
    const digitsAt = (index) => index < args.length ? this.digits(args[index], posAt(index), `${name}()`) : undefined;
    switch (name) {
      case "round":
        return finite(roundTo(numberAt(0), digitsAt(1) ?? 0));
      case "fmt":
        return fmt(numberAt(0), digitsAt(1));
      case "abs":
        return Math.abs(numberAt(0));
      case "floor":
        return Math.floor(numberAt(0));
      case "ceil":
        return Math.ceil(numberAt(0));
      case "sqrt":
        return finite(Math.sqrt(numberAt(0)));
      case "pow":
        return finite(numberAt(0) ** numberAt(1));
      case "sum":
        return finite(this.numbers(args[0] ?? null, posAt(0), "sum()").reduce((total, n) => total + n, 0));
      case "min":
      case "max": {
        const values = args.length === 1 && isList(args[0]) ? this.numbers(args[0], posAt(0), `${name}()`) : args.map((_, index) => numberAt(index));
        if (values.length === 0)
          return null;
        return name === "min" ? Math.min(...values) : Math.max(...values);
      }
      case "keys":
      case "values":
      case "entries": {
        const object = args[0] ?? null;
        if (!isPlainObject(object))
          throw new RuntimeError(posAt(0), `${name}() needs an object, got ${describe2(object)}`);
        const pairs = Object.entries(object);
        return checkLength(name === "keys" ? pairs.map(([key]) => key) : name === "values" ? pairs.map(([, value]) => value) : pairs, call.pos);
      }
      case "Load": {
        const path = this.text(args[0], posAt(0), "Load()");
        const loaded = this.data.get(dataKey({ path, raw: false }));
        if (loaded === undefined)
          throw new LoadPending(call.pos, path);
        if (!loaded.ok)
          throw new RuntimeError(call.pos, `Couldn't load ${path}: ${loaded.error}`);
        return loaded.value;
      }
      case "Number": {
        const value = args[0] ?? null;
        if (value === null)
          return 0;
        if (typeof value === "boolean")
          return value ? 1 : 0;
        if (typeof value === "number")
          return value;
        if (typeof value === "string")
          return finite(Number(value.trim().replaceAll(",", "")));
        throw new RuntimeError(posAt(0), `Number() needs text or a number, got ${describe2(value)}`);
      }
      case "String":
        return toText(args[0] ?? null, posAt(0));
      case "parseInt":
        return finite(parseInt(toText(args[0] ?? null, posAt(0)), args.length > 1 ? numberAt(1) : 10));
      case "parseFloat":
        return finite(parseFloat(toText(args[0] ?? null, posAt(0))));
      case "JSON.stringify": {
        const indent = args[2] ?? null;
        if (indent !== null && typeof indent !== "number" && typeof indent !== "string") {
          throw new RuntimeError(posAt(2), `JSON.stringify() indent must be a number or text, got ${describe2(indent)}`);
        }
        return checkString(JSON.stringify(args[0] ?? null, null, indent ?? undefined), call.pos);
      }
      case "Date.now":
        return Date.now();
    }
    throw new RuntimeError(call.pos, `\`${name}\` is not a function`);
  },
  callOwn(call, fn, scope) {
    const args = this.spread(call.args, scope).values;
    let inner = null;
    for (const [index, name] of fn.params.entries()) {
      inner = { name, value: index < args.length ? args[index] : null, parent: inner };
    }
    const base = this.suffix;
    this.suffix = `${base}@${call.pos.line}:${call.pos.column}`;
    try {
      return this.expr(fn.body, inner);
    } finally {
      this.suffix = base;
    }
  },
  method(call, scope) {
    const receiver = this.expr(call.object, scope);
    if (receiver === null && call.optional)
      return null;
    if (isList(receiver) && LAMBDA_METHODS.has(call.name))
      return this.lambdaMethod(receiver, call, scope);
    if (isList(receiver) && call.name === "sort")
      return this.sort(receiver, call, scope);
    if (isList(receiver) && call.name === "reduce")
      return this.reduce(receiver, call, scope);
    const { values: args, positions } = this.spread(call.args, scope);
    const posAt = (index) => positions[index] ?? call.pos;
    const label = `.${call.name}()`;
    const textAt = (index) => this.text(args[index] ?? null, posAt(index), label);
    const numberAt = (index) => this.number(args[index] ?? null, posAt(index), label);
    const bounds = () => args.map((arg, index) => this.number(arg, posAt(index), label));
    const sizeAt = (index, per) => {
      const count = numberAt(index);
      if (!Number.isInteger(count) || count < 0)
        throw new RuntimeError(posAt(index), `${label} needs a whole number of 0 or more`);
      if (count * per > MAX_STRING_LENGTH)
        throw new RuntimeError(call.pos, `text longer than ${MAX_STRING_LENGTH} characters`);
      return count;
    };
    if (isList(receiver)) {
      switch (call.name) {
        case "join":
          return checkString(receiver.map((item) => toText(item, call.pos)).join(args.length > 0 ? textAt(0) : ","), call.pos);
        case "slice":
          return receiver.slice(...bounds());
        case "includes":
          return receiver.includes(args[0]);
        case "indexOf":
          return receiver.indexOf(args[0]);
        case "concat":
          return checkLength(receiver.concat(...args), call.pos);
        case "at":
          return at(receiver, numberAt(0));
        case "lastIndexOf":
          return receiver.lastIndexOf(args[0] ?? null);
        case "reverse":
          return [...receiver].reverse();
        case "flat": {
          const depth = args.length > 0 ? numberAt(0) : 1;
          const flatten = (list, level) => checkLength(list.flatMap((item) => isList(item) && level > 0 ? flatten(item, level - 1) : [item]), call.pos);
          return flatten(receiver, depth);
        }
      }
    } else if (typeof receiver === "string") {
      switch (call.name) {
        case "includes":
          return receiver.includes(textAt(0));
        case "startsWith":
          return receiver.startsWith(textAt(0));
        case "endsWith":
          return receiver.endsWith(textAt(0));
        case "slice":
          return receiver.slice(...bounds());
        case "split":
          return checkLength(receiver.split(textAt(0)), call.pos);
        case "trim":
          return receiver.trim();
        case "toUpperCase":
          return receiver.toUpperCase();
        case "toLowerCase":
          return receiver.toLowerCase();
        case "replace":
          return checkString(receiver.replace(textAt(0), () => textAt(1)), call.pos);
        case "replaceAll":
          return checkString(receiver.replaceAll(textAt(0), () => textAt(1)), call.pos);
        case "indexOf":
          return receiver.indexOf(textAt(0));
        case "lastIndexOf":
          return receiver.lastIndexOf(textAt(0));
        case "at":
          return at(receiver, numberAt(0));
        case "charAt":
          return receiver.charAt(numberAt(0));
        case "substring":
          return receiver.substring(...bounds());
        case "padStart":
        case "padEnd": {
          const width = sizeAt(0, 1);
          const fill = args.length > 1 ? textAt(1) : " ";
          return call.name === "padStart" ? receiver.padStart(width, fill) : receiver.padEnd(width, fill);
        }
        case "repeat":
          return receiver.repeat(sizeAt(0, receiver.length));
        case "trimStart":
          return receiver.trimStart();
        case "trimEnd":
          return receiver.trimEnd();
      }
    } else if (typeof receiver === "number" && call.name === "toFixed") {
      const digits = args.length > 0 ? this.digits(args[0], posAt(0), label) : 0;
      return roundTo(receiver, digits).toFixed(digits);
    } else if (typeof receiver === "number" && call.name === "toLocaleString") {
      return fmt(receiver, undefined, 3);
    }
    if (call.name === "toString" && (typeof receiver === "number" || typeof receiver === "string" || typeof receiver === "boolean")) {
      if (args.length === 0 || typeof receiver !== "number")
        return String(receiver);
      const radix = numberAt(0);
      if (!Number.isInteger(radix) || radix < 2 || radix > 36)
        throw new RuntimeError(posAt(0), `${label} radix must be a whole number from 2 to 36`);
      return receiver.toString(radix);
    }
    throw new RuntimeError(call.pos, `\`${label}\` is not available on ${describe2(receiver)}`);
  },
  sort(list, call, scope) {
    checkLength(list, call.pos);
    const fn = call.args[0] && functionArg(call.args[0], this.program.named, "sort");
    if (fn === undefined) {
      return [...list].sort((a, b) => typeof a === "number" && typeof b === "number" ? a - b : toText(a, call.pos).localeCompare(toText(b, call.pos)));
    }
    if (fn.type !== "arrow")
      throw new RuntimeError(call.pos, "`.sort()` takes a function, as in `(a, b) => a.price - b.price`");
    const [aName, bName] = fn.params;
    return [...list].sort((a, b) => {
      let inner = scope;
      if (aName !== undefined)
        inner = { name: aName, value: a, parent: inner };
      if (bName !== undefined)
        inner = { name: bName, value: b, parent: inner };
      return this.number(this.expr(fn.body, inner), fn.body.pos, ".sort()");
    });
  },
  reduce(list, call, scope) {
    checkLength(list, call.pos);
    const fn = call.args[0] && functionArg(call.args[0], this.program.named, "reduce");
    if (fn?.type !== "arrow")
      throw new RuntimeError(call.pos, "`.reduce()` takes a function, as in `(total, x) => total + x.price, 0`");
    if (call.args.length < 2 && list.length === 0) {
      throw new RuntimeError(call.pos, "`.reduce()` on an empty list needs a starting value, as in `.reduce(f, 0)`");
    }
    const [totalName, itemName, indexName] = fn.params;
    let total = call.args.length > 1 ? this.expr(call.args[1], scope) : list[0];
    for (let index = call.args.length > 1 ? 0 : 1;index < list.length; index++) {
      let inner = scope;
      if (totalName !== undefined)
        inner = { name: totalName, value: total, parent: inner };
      if (itemName !== undefined)
        inner = { name: itemName, value: list[index], parent: inner };
      if (indexName !== undefined)
        inner = { name: indexName, value: index, parent: inner };
      total = this.expr(fn.body, inner);
    }
    return total;
  },
  lambdaMethod(list, call, scope) {
    checkLength(list, call.pos);
    const fn = call.args[0] && functionArg(call.args[0], this.program.named, call.name);
    if (fn?.type !== "arrow")
      throw new RuntimeError(call.pos, `\`.${call.name}()\` takes a function, as in \`x => x.price\``);
    const [itemName, indexName] = fn.params;
    const apply = (item, index) => {
      let inner = scope;
      if (itemName !== undefined)
        inner = { name: itemName, value: item, parent: inner };
      if (indexName !== undefined)
        inner = { name: indexName, value: index, parent: inner };
      return this.expr(fn.body, inner);
    };
    switch (call.name) {
      case "map":
      case "flatMap": {
        const base = this.suffix;
        const out = list.map((item, index) => {
          this.suffix = `${base}#${index}`;
          return apply(item, index);
        });
        this.suffix = base;
        return call.name === "map" ? out : checkLength(out.flatMap((item) => isList(item) ? item : [item]), call.pos);
      }
      case "findIndex":
        return list.findIndex((item, index) => truthy(apply(item, index)));
      case "filter":
        return list.filter((item, index) => truthy(apply(item, index)));
      case "find":
        return list.find((item, index) => truthy(apply(item, index))) ?? null;
      case "some":
        return list.some((item, index) => truthy(apply(item, index)));
      default:
        return list.every((item, index) => truthy(apply(item, index)));
    }
  }
});
function initialState(program, data = NO_DATA) {
  const values = {};
  const interpreter = new Interpreter(program, values, data);
  for (const decl of program.states) {
    try {
      values[decl.name] = interpreter.expr(decl.value, null);
    } catch (error) {
      interpreter.recover(error, 0, "");
      values[decl.name] = null;
    }
  }
  return values;
}
function evaluate(program, state, data = NO_DATA) {
  const interpreter = new Interpreter(program, state, data);
  const roots = [];
  for (const expr of program.roots) {
    const key = `${expr.pos.line}:${expr.pos.column}`;
    try {
      roots.push(...interpreter.children(interpreter.expr(expr, null), expr.pos, "a bare expression", key));
    } catch (error) {
      const failure = interpreter.recover(error, 0, "");
      roots.push(failure instanceof LoadPending ? { kind: "node", type: "Loading", key, props: { path: failure.path, component: null } } : { kind: "node", type: "Error", key, props: { message: failure.message } });
      if (failure instanceof LimitError)
        break;
    }
  }
  return { roots, diagnostics: interpreter.diagnostics.items };
}
// src/core/form.ts
var NUMBER3 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
// src/core/acceptance.ts
var STATUS_ORDER = ["failed", "blocked", "untested", "skipped", "claimed", "passed"];
function record(value) {
  return value !== undefined && isPlainObject(value) ? value : null;
}
function str(value) {
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  if (typeof value !== "string")
    return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}
function pick(item, keys) {
  for (const key of keys) {
    const value = str(item[key]);
    if (value !== null)
      return value;
  }
  return null;
}
function strings(value) {
  const items = Array.isArray(value) ? value : value === undefined ? [] : [value];
  return items.flatMap((item) => {
    const text = str(item) ?? pick(record(item) ?? {}, ["text", "title", "name", "issue", "detail", "message"]);
    return text === null ? [] : [text];
  });
}
var STATUS_WORDS = (() => {
  const table = {};
  const add = (word, ...keys) => keys.forEach((key) => table[key] = word);
  add({ status: "passed", plain: true }, "pass", "passed", "passes", "passing", "ok", "success", "succeeded", "successful", "green", "yes", "y", "✓", "✔", "✔️", "✅", "true");
  add({ status: "passed", plain: true }, "met", "verified", "accepted", "proven", "confirmed");
  add({ status: "failed", plain: true }, "fail", "failed", "fails", "failing", "failure", "red", "no", "n", "✗", "✘", "❌", "false");
  add({ status: "failed" }, "not met", "unmet", "error", "errored", "broken", "regressed", "rejected");
  add({ status: "blocked", plain: true }, "blocked");
  add({ status: "blocked" }, "blocker", "capture blocked", "captureblocked", "on hold", "waiting", "stuck");
  add({ status: "blocked", needsYou: true, plain: true }, "needs you", "needs user", "needs input", "needs decision", "needs approval", "waiting on you", "waiting on user", "waiting for you", "waiting for user", "awaiting user", "awaiting input", "awaiting you");
  add({ status: "untested", plain: true }, "untested", "not tested");
  add({ status: "untested" }, "not exercised", "unexercised", "not run", "pending", "unknown", "todo", "to do", "not started", "open", "missing", "no result", "unmeasured", "not measured", "?");
  add({ status: "untested", notApplicable: true, plain: true }, "n a", "na", "not applicable", "inapplicable", "—", "-");
  add({ status: "claimed", plain: true }, "claimed");
  add({ status: "claimed" }, "reported", "unverified", "not verified", "self reported", "agent reported", "done", "complete", "completed", "implemented", "fixed", "ready", "says done");
  add({ status: "claimed", owner: true, plain: true }, "owner reported", "owner says", "owner says done", "owner claimed", "owner verified");
  add({ status: "skipped", plain: true }, "skipped", "skip", "skips");
  add({ status: "skipped" }, "no match", "no matches", "zero tests", "0 tests", "no tests", "ignored", "excluded");
  return table;
})();
function statusWord(value) {
  if (value === true || value === false)
    return { status: value ? "passed" : "failed", plain: true };
  const raw = str(value);
  if (raw === null)
    return null;
  const key = raw.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (Object.hasOwn(STATUS_WORDS, key))
    return STATUS_WORDS[key];
  return Object.hasOwn(STATUS_WORDS, raw) ? STATUS_WORDS[raw] : null;
}
var IMAGE_EXTENSION = /\.(png|jpe?g|gif|webp|svg|avif)$/i;
function fileLocation(raw) {
  const hash = /^(.*?)#L(\d+)(?:-L?(\d+))?$/.exec(raw);
  if (hash !== null)
    return { path: hash[1], line: Number(hash[2]), endLine: hash[3] === undefined ? null : Number(hash[3]) };
  const colon = /^(.*?\.[A-Za-z][\w]{0,9}):(\d+)(?:(?::\d+)|(?:-(\d+)))?$/.exec(raw);
  if (colon !== null)
    return { path: colon[1], line: Number(colon[2]), endLine: colon[3] === undefined ? null : Number(colon[3]) };
  return { path: raw, line: null, endLine: null };
}
function looksLikePath(raw) {
  if (/\s/.test(raw.replace(/\\ /g, "")))
    return false;
  if (/^(\/|\.{1,2}\/|~\/|\$[A-Z_]+|[a-z]:[\\/])/i.test(raw))
    return true;
  const location = fileLocation(raw).path;
  return /\.[A-Za-z][\w]{0,9}$/.test(location) && /[A-Za-z]/.test(location.replace(/\.[^.]*$/, ""));
}
function evidenceFromString(raw, label) {
  if (/^https?:\/\//i.test(raw)) {
    let path = raw;
    try {
      path = new URL(raw).pathname;
    } catch {
      return { kind: "text", text: raw, label };
    }
    return /^https:/i.test(raw) && IMAGE_EXTENSION.test(path) ? { kind: "image", src: raw, label } : { kind: "url", url: raw, label };
  }
  if (looksLikePath(raw)) {
    const location = fileLocation(raw);
    if (location.line === null && IMAGE_EXTENSION.test(location.path))
      return { kind: "image", src: location.path, label };
    return { kind: "file", path: location.path, line: location.line, endLine: location.endLine !== null && location.line !== null && location.endLine >= location.line ? location.endLine : null, label };
  }
  return { kind: "text", text: raw, label };
}
function readEvidence(value) {
  if (value === undefined || value === null)
    return [];
  if (Array.isArray(value))
    return value.flatMap((item) => readEvidence(item));
  const one = str(value);
  if (one !== null)
    return [evidenceFromString(one, null)];
  const item = record(value);
  if (item === null)
    return [];
  const label = pick(item, ["label", "title", "name", "caption", "kind"]);
  const url = pick(item, ["url", "href", "link"]);
  if (url !== null)
    return [evidenceFromString(url, label)];
  const image = pick(item, ["image", "src", "screenshot"]);
  if (image !== null)
    return [{ kind: "image", src: image, label }];
  const path = pick(item, ["path", "file", "artifact"]);
  if (path !== null) {
    const location = fileLocation(path);
    const line = typeof item.line === "number" && Number.isSafeInteger(item.line) && item.line > 0 ? item.line : location.line;
    const end = typeof item.endLine === "number" && Number.isSafeInteger(item.endLine) ? item.endLine : location.endLine;
    if (line === null && IMAGE_EXTENSION.test(location.path))
      return [{ kind: "image", src: location.path, label }];
    return [{ kind: "file", path: location.path, line, endLine: end !== null && line !== null && end >= line ? end : null, label }];
  }
  const text = pick(item, ["text", "output", "excerpt", "value", "summary"]);
  return text === null ? [] : [{ kind: "text", text, label }];
}
var NAME_KEYS = ["name", "criterion", "title", "requirement", "check", "label", "item"];
var STATUS_KEYS = ["status", "state", "result", "outcome"];
var NOTE_KEYS = ["note", "reason", "why", "notes", "comment", "message"];
var BY_KEYS = ["by", "checkedBy", "verifiedBy", "checker", "reviewer", "verifier"];
var RUN_KEYS = ["run", "revision", "rev", "sha", "commit", "build", "job"];
var AT_KEYS = ["at", "time", "checkedAt", "date", "timestamp"];
var EVIDENCE_KEYS = ["evidence", "proof", "artifact", "artifacts", "receipt", "receipts", "screenshot"];
var CELL_COLUMN_KEYS = ["column", "condition", "platform", "device", "viewport", "env", "environment", "name"];
var ROW_KEYS = Object.fromEntries([
  ...NAME_KEYS,
  ...STATUS_KEYS,
  ...NOTE_KEYS,
  ...BY_KEYS,
  ...RUN_KEYS,
  ...AT_KEYS,
  ...EVIDENCE_KEYS,
  "detail",
  "description",
  "required",
  "optional",
  "needs",
  "method",
  "id",
  "key",
  "cells",
  "owner",
  "area"
].map((key) => [key, true]));
var NO_RESULT = {
  status: "untested",
  given: null,
  known: true,
  notApplicable: false,
  recorded: false,
  needs: null,
  note: null,
  by: null,
  method: null,
  run: null,
  at: null,
  evidence: []
};
function readCheck(value, fallback, owner = null) {
  if (value === undefined || value === null)
    return NO_RESULT;
  const item = record(value);
  const statusValue = item === null ? value : STATUS_KEYS.map((key) => item[key]).find((field) => field !== undefined && field !== null);
  const word = statusWord(statusValue);
  const written = typeof statusValue === "boolean" ? null : str(statusValue);
  const needsField = item === null ? null : str(item.needs);
  let status;
  let notApplicable = false;
  let needs = null;
  let given = null;
  let known = true;
  if (word !== null) {
    status = word.status;
    notApplicable = word.notApplicable === true;
    if (word.needsYou === true)
      needs = "";
    if (written !== null && word.plain !== true)
      given = written;
  } else if (written !== null) {
    status = "untested";
    given = written;
    known = false;
  } else if (needsField !== null) {
    status = "blocked";
  } else if (fallback !== null) {
    status = fallback;
  } else {
    status = "untested";
  }
  if (needsField !== null && status !== "passed" && !notApplicable)
    needs = needsField;
  const fields = item ?? {};
  const by = pick(fields, BY_KEYS) ?? (status === "claimed" ? owner ?? (word?.owner === true ? "owner" : null) : null);
  const note = pick(fields, NOTE_KEYS);
  const method = pick(fields, ["method", "how", "tool", "via"]);
  const run = pick(fields, RUN_KEYS);
  const at = pick(fields, AT_KEYS);
  const evidence = EVIDENCE_KEYS.flatMap((key) => readEvidence(fields[key]));
  return {
    status,
    given,
    known,
    notApplicable,
    recorded: word !== null || written !== null || needsField !== null || fallback !== null || [note, by, method, run, at].some((part) => part !== null) || evidence.length > 0,
    needs,
    note,
    by,
    method,
    run,
    at,
    evidence
  };
}
function worstStatus(checks) {
  let worst = null;
  for (const check of checks) {
    if (check.notApplicable)
      continue;
    const rank = STATUS_ORDER.indexOf(check.status);
    if (worst === null || rank < worst)
      worst = rank;
  }
  return worst === null ? null : STATUS_ORDER[worst];
}
var LIST_KEYS = ["criteria", "rows", "items", "checks", "acceptance", "requirements", "results", "gates"];
function mapItems(value) {
  const entries = Object.entries(value);
  if (entries.length === 0)
    return null;
  const items = [];
  for (const [name, entry] of entries) {
    const item = record(entry);
    if (item !== null) {
      const isCheck = STATUS_KEYS.some((key) => item[key] !== undefined) || item.cells !== undefined || item.needs !== undefined;
      if (isCheck) {
        items.push({ ...item, name });
        continue;
      }
      const isRow = Object.values(item).every((cell) => statusWord(cell) !== null || STATUS_KEYS.some((key) => record(cell)?.[key] !== undefined));
      if (!isRow)
        return null;
      items.push({ name, cells: item });
    } else if (typeof entry === "string" || typeof entry === "boolean") {
      if (statusWord(entry) === null)
        return null;
      items.push({ name, status: entry });
    } else
      return null;
  }
  return items;
}
function findSource(value) {
  const base = { columns: undefined, title: null, ownerComplete: null, statedVerdict: null, limitations: [], fallback: null, owner: null };
  if (Array.isArray(value))
    return { ...base, items: value };
  const object = record(value);
  if (object === null)
    return "Acceptance needs a list of criteria [{name, status}] or [{name, cells: {column: status}}]";
  const title = pick(object, ["title", "subject", "feature", "game", "name", "goal"]);
  const ownerComplete = typeof object.complete === "boolean" ? object.complete : null;
  const statedVerdict = pick(object, ["verdict", "decision"]);
  const limitations = strings(object.limitations ?? object.caveats);
  const wrapper = { ...base, columns: object.columns, title, ownerComplete, statedVerdict, limitations };
  const blockers = strings(object.blockers).map((text) => ({ name: text, status: "blocked" }));
  for (const key of LIST_KEYS) {
    const items = object[key];
    if (Array.isArray(items))
      return { ...wrapper, items: [...items, ...blockers] };
    const map = record(items);
    const mapped = map === null ? null : mapItems(map);
    if (mapped !== null)
      return { ...wrapper, items: [...mapped, ...blockers] };
  }
  const matrix = record(object.matrix);
  if (matrix !== null) {
    const mapped = mapItems(matrix);
    if (mapped !== null)
      return { ...wrapper, items: [...mapped, ...blockers] };
  }
  if (Array.isArray(object.matrix))
    return { ...wrapper, items: [...object.matrix, ...blockers] };
  if (Array.isArray(object.contract)) {
    const owner = pick(object, ["owner", "by", "author"]) ?? "owner";
    return { ...wrapper, items: [...object.contract, ...blockers], fallback: "claimed", owner };
  }
  if (blockers.length > 0)
    return { ...wrapper, items: blockers };
  const mapped = mapItems(object);
  if (mapped !== null)
    return { ...base, items: mapped };
  return "Acceptance needs a list of criteria [{name, status}], {criteria: [...]}, a gate {matrix} or an owner result {contract}";
}
function readColumns(value) {
  if (!Array.isArray(value))
    return null;
  const columns = [];
  for (const item of value) {
    const name = str(item) ?? pick(record(item) ?? {}, ["name", "key", "label", "title"]);
    if (name !== null && !columns.includes(name))
      columns.push(name);
  }
  return columns;
}
function rowCells(item, given) {
  const cells = item.cells ?? item.conditions;
  const object = record(cells);
  if (object !== null)
    return new Map(Object.entries(object).map(([key, cell]) => [key.trim(), cell]));
  if (Array.isArray(cells)) {
    const map = new Map;
    cells.forEach((cell, position) => {
      const named = pick(record(cell) ?? {}, CELL_COLUMN_KEYS);
      map.set(named ?? given?.[position] ?? `#${position + 1}`, cell);
    });
    return map;
  }
  return null;
}
function flatColumns(items) {
  const columns = [];
  for (const item of items) {
    for (const [key, value] of Object.entries(item)) {
      if (Object.hasOwn(ROW_KEYS, key) || columns.includes(key))
        continue;
      const cell = record(value);
      if (statusWord(value) !== null || cell !== null && STATUS_KEYS.some((status) => cell[status] !== undefined))
        columns.push(key);
    }
  }
  return columns;
}
function readAcceptance(value, columnsParam) {
  const source = findSource(value);
  if (typeof source === "string")
    return { ok: false, error: source };
  const rows = [];
  let unnamed = 0;
  for (const item of source.items) {
    const fields = record(item) ?? (str(item) !== null ? { name: str(item) } : null);
    if (fields === null || pick(fields, NAME_KEYS) === null) {
      unnamed++;
      continue;
    }
    rows.push(fields);
  }
  const given = readColumns(columnsParam) ?? readColumns(source.columns);
  const cellMaps = rows.map((row) => rowCells(row, given));
  const hasCells = cellMaps.some((cells) => cells !== null);
  const hasStatus = rows.some((row) => STATUS_KEYS.some((key) => row[key] !== undefined) || row.needs !== undefined);
  let dataColumns = [];
  if (hasCells) {
    for (const cells of cellMaps)
      for (const key of cells?.keys() ?? [])
        if (!dataColumns.includes(key))
          dataColumns.push(key);
  } else if (given !== null || !hasStatus) {
    dataColumns = flatColumns(rows);
  }
  const flat = !hasCells && (given !== null ? given.length > 0 : dataColumns.length > 0);
  const columns = hasCells || flat ? given ?? dataColumns : [];
  const hiddenColumns = given === null ? 0 : dataColumns.filter((column) => !given.includes(column)).length;
  const matrix = columns.length > 0;
  const criteria = rows.map((row, index) => {
    const name = pick(row, NAME_KEYS);
    const optional = row.optional === true || row.required === false || str(row.required)?.toLowerCase() === "optional";
    const detail = pick(row, ["detail", "description"]);
    if (!matrix) {
      return { index, name, detail, required: !optional, own: readCheck(row, source.fallback, source.owner), cells: null, stated: null };
    }
    const cells = cellMaps[index];
    const checks = columns.map((column) => readCheck(cells === null || cells === undefined ? flat ? row[column] : undefined : cells.get(column), source.fallback, source.owner));
    const ownCheck = readCheck({ ...row, status: null }, null, source.owner);
    const worst = worstStatus(checks);
    const statedWord = STATUS_KEYS.map((key) => statusWord(row[key])).find((word) => word !== null) ?? null;
    const status = worst ?? "untested";
    const stated = statedWord !== null && !statedWord.notApplicable && worst !== null && statedWord.status !== worst ? statedWord.status : null;
    const own = {
      ...ownCheck,
      status,
      given: null,
      known: true,
      notApplicable: worst === null && checks.length > 0,
      recorded: checks.some((check) => check.recorded),
      needs: ownCheck.needs
    };
    return { index, name, detail, required: !optional, own, cells: checks, stated };
  });
  return {
    ok: true,
    report: {
      title: source.title,
      columns,
      hiddenColumns,
      criteria,
      unnamed,
      ownerComplete: source.ownerComplete,
      statedVerdict: source.statedVerdict,
      limitations: source.limitations
    }
  };
}
function isGap(criterion) {
  return !criterion.own.notApplicable && criterion.own.status !== "passed";
}
function isCellGap(check) {
  return !check.notApplicable && check.status !== "passed";
}
var STATUS_LABEL = {
  passed: "Passed",
  failed: "Failed",
  blocked: "Blocked",
  untested: "Not tested",
  claimed: "Claimed",
  skipped: "Skipped"
};
var COUNT_WORD = {
  passed: "proven",
  failed: "failing",
  blocked: "blocked",
  untested: "not tested",
  claimed: "only claimed",
  skipped: "skipped"
};
function checkLabel(check) {
  if (check.notApplicable)
    return "Not applicable";
  if (!check.recorded)
    return "No result recorded";
  const given = check.given === null ? "" : ` (${check.given})`;
  switch (check.status) {
    case "passed":
      return check.by === null ? `Passed${given}` : `Verified by ${check.by}${given}`;
    case "claimed":
      return `Claimed${check.by === null ? "" : ` by ${check.by}`}${given}, not independently checked`;
    case "untested":
      return check.known ? `Not tested${given}` : `Not tested: “${check.given}” is not a known status`;
    case "blocked":
      return check.needs !== null ? `Blocked, needs you${check.needs === "" ? "" : `: ${check.needs}`}` : `Blocked${given}`;
    default:
      return `${STATUS_LABEL[check.status]}${given}`;
  }
}
function emptyCounts() {
  return { passed: 0, failed: 0, blocked: 0, untested: 0, claimed: 0, skipped: 0 };
}
function needsPlaces(item, limit = Number.POSITIVE_INFINITY) {
  const names = (list) => {
    const shown = list.length > limit + 1 ? list.slice(0, limit) : list;
    const more = list.length - shown.length;
    const all = more > 0 ? [...shown, `${more} more`] : shown;
    return all.length <= 1 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`;
  };
  const columns = [...new Set(item.where.flatMap((place) => place.columns))];
  const sameColumns = item.where.every((place) => place.columns.length === columns.length);
  if (columns.length > 0 && item.where.length > 1 && sameColumns)
    return `${names(columns)} in ${names(item.where.map((place) => place.criterion))}`;
  return names(item.where.map((place) => place.columns.length === 0 ? place.criterion : `${place.criterion} (${place.columns.join(", ")})`));
}
function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}
function acceptanceVerdict(report) {
  const counts = emptyCounts();
  let required = 0;
  let notApplicable = 0;
  let optionalTotal = 0;
  let optionalProven = 0;
  const needsYou = new Map;
  const addNeed = (check, criterion, column) => {
    const what = check.needs || (check.note ?? "");
    const key = what.toLowerCase();
    let group = needsYou.get(key);
    if (group === undefined)
      needsYou.set(key, group = { what, where: [] });
    let place = group.where.find((entry) => entry.criterion === criterion);
    if (place === undefined)
      group.where.push(place = { criterion, columns: [] });
    if (column !== null)
      place.columns.push(column);
  };
  let cells = null;
  if (report.columns.length > 0)
    cells = { total: 0, counts: emptyCounts(), notApplicable: 0 };
  for (const criterion of report.criteria) {
    if (criterion.own.needs !== null && criterion.own.status !== "passed")
      addNeed(criterion.own, criterion.name, null);
    criterion.cells?.forEach((check, position) => {
      if (check.needs !== null)
        addNeed(check, criterion.name, report.columns[position] ?? "");
      if (cells === null || !criterion.required)
        return;
      if (check.notApplicable)
        cells.notApplicable++;
      else {
        cells.total++;
        cells.counts[check.status]++;
      }
    });
    if (criterion.own.notApplicable) {
      if (criterion.required)
        notApplicable++;
      continue;
    }
    if (!criterion.required) {
      optionalTotal++;
      if (criterion.own.status === "passed")
        optionalProven++;
      continue;
    }
    required++;
    counts[criterion.own.status]++;
  }
  const noun = optionalTotal > 0 ? ["required criterion", "required criteria"] : ["criterion", "criteria"];
  const parts = STATUS_ORDER.filter((status) => status !== "passed" && counts[status] > 0).map((status) => `${counts[status]} ${COUNT_WORD[status]}`);
  const proven = required === 0 ? plural(0, noun[0], noun[1]) : `${counts.passed} of ${plural(required, noun[0], noun[1])} proven`;
  let headline;
  let tone;
  if (report.criteria.length === 0) {
    headline = "No criteria";
    tone = "neutral";
  } else if (required === 0) {
    headline = optionalTotal > 0 ? "Nothing required" : "Not applicable";
    tone = "neutral";
  } else if (counts.passed === required) {
    headline = "Done";
    tone = "good";
  } else if (counts.failed + counts.blocked + counts.untested > 0) {
    headline = "Not done";
    tone = counts.failed > 0 ? "bad" : "warn";
  } else {
    headline = "Not proven";
    tone = "warn";
  }
  return {
    headline,
    tone,
    proven: headline === "Done" ? `all ${plural(required, noun[0], noun[1])} proven` : proven,
    counts,
    parts,
    cells,
    required,
    optional: { total: optionalTotal, proven: optionalProven },
    notApplicable,
    needsYou: [...needsYou.values()]
  };
}
function cellsLine(verdict) {
  const cells = verdict.cells;
  if (cells === null || cells.total === 0)
    return null;
  const parts = [...STATUS_ORDER].reverse().filter((status) => cells.counts[status] > 0).map((status) => `${cells.counts[status]} ${COUNT_WORD[status]}`);
  const na = cells.notApplicable > 0 ? ` (${cells.notApplicable} not applicable)` : "";
  return `${plural(cells.total, "cell", "cells")}${na}: ${parts.join(" · ")}`;
}
function ownerContradiction(report, verdict) {
  if (report.ownerComplete !== true || verdict.headline === "Done" || verdict.required === 0)
    return null;
  const open = verdict.required - verdict.counts.passed;
  return `Owner reports complete, but ${plural(open, "required criterion is", "required criteria are")} not proven`;
}

// src/core/compare.ts
var LABEL_KEYS = ["label", "name", "title", "caption", "alt"];
var SRC_KEYS = ["src", "path", "url", "image"];
var ENTRY_KEYS = {
  src: true,
  path: true,
  url: true,
  image: true,
  note: true,
  detail: true,
  meta: true,
  label: true,
  name: true,
  title: true,
  caption: true,
  alt: true
};
var IDENTITY_KEYS = {
  build: true,
  commit: true,
  sha: true,
  revision: true,
  rev: true,
  branch: true,
  version: true,
  tag: true,
  pr: true,
  run: true,
  captured: true,
  capturedat: true,
  date: true,
  timestamp: true,
  source: true,
  url: true,
  path: true,
  file: true
};
function scalarText(value) {
  if (typeof value === "string")
    return value.trim() === "" ? null : value.trim();
  if (typeof value === "number")
    return Number.isFinite(value) ? String(value) : null;
  if (typeof value === "boolean")
    return value ? "yes" : "no";
  return null;
}
function fileName(src) {
  const path = src.replace(/[?#].*$/, "");
  const name = path.split(/[\\/]/).filter((part) => part !== "").pop();
  try {
    return name === undefined ? src : decodeURIComponent(name);
  } catch {
    return name ?? src;
  }
}
function readMeta(entry) {
  const out = [];
  const seen = new Set;
  const add = (key, value) => {
    const text = scalarText(value);
    const id = metaKey(key);
    if (text === null || id === "" || seen.has(id))
      return;
    seen.add(id);
    out.push([key.trim(), text]);
  };
  if (entry.meta !== undefined && isPlainObject(entry.meta))
    for (const [key, value] of Object.entries(entry.meta))
      add(key, value);
  for (const [key, value] of Object.entries(entry))
    if (!Object.hasOwn(ENTRY_KEYS, key))
      add(key, value);
  return out;
}
function readCompare(value) {
  if (!Array.isArray(value))
    return { ok: false, error: "Compare needs a list of images: the reference first, then what to compare with it" };
  const images = [];
  let ignored = 0;
  for (const item of value) {
    const entry = isPlainObject(item) ? item : null;
    const raw = entry === null ? item : SRC_KEYS.map((key) => entry[key]).find((field) => typeof field === "string" && field.trim() !== "");
    if (typeof raw !== "string" || raw.trim() === "") {
      ignored++;
      continue;
    }
    const src = raw.trim();
    const given = entry === null ? null : LABEL_KEYS.map((key) => scalarText(entry[key])).find((label) => label !== null) ?? null;
    images.push({
      src,
      label: given ?? (images.length === 0 ? "Reference" : fileName(src)),
      named: given !== null,
      note: entry === null ? null : scalarText(entry.note ?? entry.detail),
      meta: entry === null ? [] : readMeta(entry)
    });
  }
  return { ok: true, images, ignored };
}
function metaKey(key) {
  return key.toLowerCase().replace(/[\s_-]+/g, "");
}
function metaValue(value) {
  return value.toLowerCase().replace(/\s*[×x]\s*/g, "x").replace(/\s+/g, " ").trim();
}
function isConditionKey(key) {
  return !Object.hasOwn(IDENTITY_KEYS, metaKey(key));
}
function conditionDifferences(reference, candidate) {
  const theirs = new Map(candidate.meta.map(([key, value]) => [metaKey(key), { key, value }]));
  const out = [];
  for (const [key, value] of reference.meta) {
    if (!isConditionKey(key))
      continue;
    const other = theirs.get(metaKey(key));
    theirs.delete(metaKey(key));
    if (other === undefined)
      out.push({ key, reference: value, candidate: null });
    else if (metaValue(other.value) !== metaValue(value))
      out.push({ key, reference: value, candidate: other.value });
  }
  for (const { key, value } of theirs.values())
    if (isConditionKey(key))
      out.push({ key, reference: null, candidate: value });
  return out;
}
function differenceText(difference, referenceLabel, candidateLabel) {
  const { key, reference, candidate } = difference;
  if (reference !== null && candidate !== null)
    return `${key} ${reference} vs ${candidate}`;
  return reference !== null ? `${key} stated only for ${referenceLabel} (${reference})` : `${key} stated only for ${candidateLabel} (${candidate ?? ""})`;
}
function conditionsWarning(differences, referenceLabel, candidateLabel) {
  if (differences.length === 0)
    return null;
  return `Not the same conditions: ${differences.map((difference) => differenceText(difference, referenceLabel, candidateLabel)).join(" · ")}`;
}

// src/core/perf-units.ts
function objectFields(value) {
  return value !== undefined && isPlainObject(value) ? value : null;
}
var TIME = {
  ns: 0.000000001,
  nanosecond: 0.000000001,
  nanoseconds: 0.000000001,
  us: 0.000001,
  "µs": 0.000001,
  "μs": 0.000001,
  microsecond: 0.000001,
  microseconds: 0.000001,
  ms: 0.001,
  millisecond: 0.001,
  milliseconds: 0.001,
  s: 1,
  sec: 1,
  secs: 1,
  second: 1,
  seconds: 1,
  min: 60,
  mins: 60,
  minute: 60,
  minutes: 60,
  h: 3600,
  hr: 3600,
  hrs: 3600,
  hour: 3600,
  hours: 3600
};
var BYTES = {
  b: 1,
  byte: 1,
  bytes: 1,
  kb: 1024,
  kib: 1024,
  mb: 1024 ** 2,
  mib: 1024 ** 2,
  gb: 1024 ** 3,
  gib: 1024 ** 3,
  tb: 1024 ** 4,
  tib: 1024 ** 4
};
var RATE = /^(?:ops?|req|requests|queries|it|iterations|runs|frames|events)\s*\/\s*(?:s|sec|second)$|^(?:hz|rps|qps|fps)$/i;
function unitInfo(unit) {
  const raw = (unit ?? "").trim();
  if (raw === "")
    return { kind: "count", factor: 1, label: null };
  if (raw === "%")
    return { kind: "percent", factor: 1, label: "%" };
  const lower = raw.toLowerCase();
  if (Object.hasOwn(TIME, raw))
    return { kind: "time", factor: TIME[raw], label: raw };
  if (Object.hasOwn(TIME, lower) && lower !== "m")
    return { kind: "time", factor: TIME[lower], label: raw };
  if (Object.hasOwn(BYTES, lower))
    return { kind: "bytes", factor: BYTES[lower], label: raw };
  if (RATE.test(raw))
    return { kind: "rate", factor: 1, label: /^hz$/i.test(raw) ? "ops/s" : raw };
  return { kind: "count", factor: 1, label: raw };
}
function significant(value, digits = 3) {
  if (!Number.isFinite(value))
    return "—";
  if (value === 0)
    return "0";
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  const decimals = Math.min(6, Math.max(0, digits - 1 - magnitude));
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: 0 }).format(Number(value.toFixed(decimals)));
}
function attach(number, unit) {
  if (unit === null || unit === "")
    return number;
  if (/^[$€£¥]$/.test(unit))
    return number.startsWith("-") || number.startsWith("−") ? `${number[0]}${unit}${number.slice(1)}` : `${unit}${number}`;
  if (unit === "%")
    return `${number}%`;
  return `${number} ${unit}`;
}
function timeScale(seconds) {
  const size = Math.abs(seconds);
  if (size === 0)
    return [0.001, "ms"];
  if (size < 0.000001)
    return [0.000000001, "ns"];
  if (size < 0.001)
    return [0.000001, "µs"];
  if (size < 1)
    return [0.001, "ms"];
  if (size < 120)
    return [1, "s"];
  if (size < 7200)
    return [60, "min"];
  return [3600, "h"];
}
function byteScale(bytes) {
  const size = Math.abs(bytes);
  if (size < 1024)
    return [1, "B"];
  if (size < 1024 ** 2)
    return [1024, "KB"];
  if (size < 1024 ** 3)
    return [1024 ** 2, "MB"];
  if (size < 1024 ** 4)
    return [1024 ** 3, "GB"];
  return [1024 ** 4, "TB"];
}
function countScale(value) {
  const size = Math.abs(value);
  if (size < 1e4)
    return [1, ""];
  if (size < 1e6)
    return [1000, "K"];
  if (size < 1e9)
    return [1e6, "M"];
  return [1e9, "B"];
}
function formatAmount(value, unit, digits = 3, scaleBy = value) {
  if (!Number.isFinite(value))
    return "—";
  const info = unitInfo(unit);
  switch (info.kind) {
    case "time": {
      const [divisor, label] = timeScale((Number.isFinite(scaleBy) ? scaleBy : value) * info.factor);
      return `${significant(value * info.factor / divisor, digits)} ${label}`;
    }
    case "bytes": {
      const [divisor, label] = byteScale((Number.isFinite(scaleBy) ? scaleBy : value) * info.factor);
      const scaled = value * info.factor / divisor;
      return `${label === "B" ? significant(Math.round(scaled), Math.max(digits, 4)) : significant(scaled, digits)} ${label}`;
    }
    case "rate": {
      const [divisor, suffix] = countScale(Number.isFinite(scaleBy) ? scaleBy : value);
      return `${significant(value / divisor, digits)}${suffix} ${info.label}`;
    }
    case "percent":
      return `${significant(value, digits)}%`;
    case "count": {
      const [divisor, suffix] = countScale(Number.isFinite(scaleBy) ? scaleBy : value);
      const number = suffix === "" && Number.isInteger(value) ? significant(value, 12) : `${significant(value / divisor, digits)}${suffix}`;
      return attach(number, info.label);
    }
  }
}
function formatDelta(value, unit, digits = 3) {
  if (!Number.isFinite(value))
    return "—";
  if (value === 0)
    return `±${formatAmount(0, unit, digits)}`;
  const body = formatAmount(Math.abs(value), unit, digits);
  return `${value > 0 ? "+" : "−"}${body}`;
}
function formatPercent(percent) {
  if (!Number.isFinite(percent))
    return "—";
  if (percent === 0)
    return "±0%";
  const sign = percent > 0 ? "+" : "−";
  const size = Math.abs(percent);
  if (size < 0.1)
    return `${sign}<0.1%`;
  return `${sign}${size >= 100 ? significant(size, 4) : size.toFixed(1)}%`;
}
function formatMs(ms, digits = 3) {
  return formatAmount(ms, "ms", digits);
}
function formatBytes(bytes, digits = 3) {
  return formatAmount(bytes, "B", digits);
}
function formatShare(part, whole) {
  if (!(whole > 0) || !(part >= 0))
    return "";
  const percent = part / whole * 100;
  if (percent === 0)
    return "0%";
  if (percent < 0.1)
    return "<0.1%";
  return percent < 10 ? `${percent.toFixed(1)}%` : `${Math.round(percent)}%`;
}

// src/core/transcript.ts
var MAX_WORDS = 60000;
var TEXT_KEYS = ["punctuated_word", "word", "text", "content", "token"];
var SPEAKER_KEYS = ["speaker", "speaker_label", "spk", "speakerId", "speaker_id"];
var CONFIDENCE_KEYS = ["confidence", "probability", "score", "p"];
function str2(value) {
  return typeof value === "string" ? value : typeof value === "number" && Number.isFinite(value) ? String(value) : null;
}
function num(value) {
  if (typeof value === "number")
    return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && /^\s*-?\d+(\.\d+)?\s*$/.test(value))
    return Number(value);
  return null;
}
function first(fields, keys, read) {
  for (const key of keys) {
    const value = read(fields[key]);
    if (value !== null)
      return value;
  }
  return null;
}
function speakerName(value) {
  if (value === null)
    return null;
  const text = String(value).trim();
  if (text === "")
    return null;
  return /^\d+$/.test(text) || /^[A-Z]$/.test(text) ? `Speaker ${text}` : text;
}
function rawWord(item, inherited) {
  if (typeof item === "string") {
    const text = item.trim();
    return text === "" ? null : { text, start: null, end: null, speaker: inherited, confidence: null };
  }
  const fields = objectFields(item);
  if (fields === null)
    return null;
  const text = first(fields, TEXT_KEYS, str2)?.trim() ?? "";
  if (text === "")
    return null;
  const start = num(fields.start) ?? num(fields.start_time) ?? num(fields.from);
  const end = num(fields.end) ?? num(fields.end_time) ?? num(fields.to);
  const confidence = first(fields, CONFIDENCE_KEYS, num);
  return {
    text,
    start,
    end,
    speaker: speakerName(first(fields, SPEAKER_KEYS, str2)) ?? inherited,
    confidence: confidence !== null && confidence >= 0 && confidence <= 1 ? confidence : null
  };
}
function inMilliseconds(times, unit) {
  if (unit !== null)
    return /^(ms|milliseconds?)$/i.test(unit.trim());
  return times.length > 0 && times.every(Number.isInteger) && Math.max(...times) >= 1000;
}
function timedWords(raws, unit) {
  const times = raws.flatMap((raw) => [raw.start, raw.end]).filter((time) => time !== null);
  const scale = inMilliseconds(times, unit) ? 1 / 1000 : 1;
  let untimed = 0;
  const words = raws.map((raw) => {
    const start = raw.start === null ? null : raw.start * scale;
    const end = raw.end === null ? start : raw.end * scale;
    const usable = start !== null && end !== null && start >= 0 && end >= start;
    if (!usable && (raw.start !== null || raw.end !== null))
      untimed++;
    return {
      text: raw.text,
      start: usable ? start : null,
      end: usable ? end : null,
      timing: usable ? "word" : "none",
      window: null,
      speaker: raw.speaker,
      confidence: raw.confidence
    };
  });
  return { words, untimed };
}
function segmentWords(text, start, end, speaker) {
  const pieces = text.split(/\s+/).filter((piece) => piece !== "");
  if (start === null || end === null || !(end >= start) || start < 0) {
    return pieces.map((piece) => ({ text: piece, start: null, end: null, timing: "none", window: null, speaker, confidence: null }));
  }
  if (pieces.length === 1)
    return [{ text: pieces[0], start, end, timing: "word", window: null, speaker, confidence: null }];
  const total = pieces.reduce((sum, piece) => sum + piece.length + 1, 0);
  let at = 0;
  return pieces.map((piece) => {
    const from = start + (end - start) * at / total;
    at += piece.length + 1;
    const to = start + (end - start) * at / total;
    return { text: piece, start: from, end: to, timing: "segment", window: { start, end }, speaker, confidence: null };
  });
}
function bestTiming(words) {
  if (words.some((word) => word.timing === "word"))
    return "word";
  if (words.some((word) => word.timing === "segment"))
    return "segment";
  return "none";
}
var CUE_TIME = /^\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})/;
function cueSeconds(text) {
  const parts = text.replace(",", ".").split(":").map(Number);
  return parts.reduce((sum, part) => sum * 60 + part, 0);
}
function subtitleWords(text) {
  const words = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0;index < lines.length; index++) {
    const match = CUE_TIME.exec(lines[index]);
    if (match === null)
      continue;
    const start = cueSeconds(match[1]);
    const end = cueSeconds(match[2]);
    const body = [];
    while (index + 1 < lines.length && lines[index + 1].trim() !== "" && !CUE_TIME.test(lines[index + 1]))
      body.push(lines[++index]);
    let cue = body.join(" ");
    const voice = /<v(?:\.[^\s>]*)?\s+([^>]+)>/.exec(cue);
    cue = cue.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
    words.push(...segmentWords(cue, start, end, voice === null ? null : voice[1].trim()));
  }
  return words;
}
function details(...parts) {
  const kept = parts.filter((part) => typeof part === "string" && part.trim() !== "");
  return kept.length === 0 ? null : kept.join(" · ");
}
function whisperCpp(fields, list) {
  const words = [];
  for (const entry of list) {
    const segment = objectFields(entry);
    if (segment === null)
      continue;
    const offsets = objectFields(segment.offsets);
    const from = offsets === null ? null : num(offsets.from);
    const to = offsets === null ? null : num(offsets.to);
    const tokens = Array.isArray(segment.tokens) ? segment.tokens : [];
    const built = [];
    for (const token of tokens) {
      const item = objectFields(token);
      const text = item === null ? null : str2(item.text);
      if (item === null || text === null || /^\[_[A-Z]+_?.*\]$/.test(text.trim()) || text.trim() === "")
        continue;
      const tokenOffsets = objectFields(item.offsets);
      const start = tokenOffsets === null ? null : num(tokenOffsets.from);
      const end = tokenOffsets === null ? null : num(tokenOffsets.to);
      const p = num(item.p);
      const current = built[built.length - 1];
      if (current === undefined || /^\s/.test(text))
        built.push({ text: text.trim(), start, end, p: p === null ? [] : [p] });
      else {
        current.text += text;
        current.end = end ?? current.end;
        if (p !== null)
          current.p.push(p);
      }
    }
    if (built.length > 0) {
      for (const word of built) {
        const usable = word.start !== null && word.end !== null && word.end >= word.start;
        words.push({
          text: word.text,
          start: usable ? word.start / 1000 : null,
          end: usable ? word.end / 1000 : null,
          timing: usable ? "word" : "none",
          window: null,
          speaker: null,
          confidence: word.p.length === 0 ? null : word.p.reduce((sum, p) => sum + p, 0) / word.p.length
        });
      }
      continue;
    }
    const text = str2(segment.text) ?? "";
    const speaker = speakerName(str2(segment.speaker));
    words.push(...segmentWords(text, from === null ? null : from / 1000, to === null ? null : to / 1000, speaker));
  }
  const params = objectFields(fields.params);
  const model = params === null ? null : str2(params.model);
  const result = objectFields(fields.result);
  const name = model === null ? "whisper.cpp" : `whisper.cpp ${model.replace(/^.*[\\/]/, "").replace(/^ggml-/, "").replace(/\.bin$/, "")}`;
  return { words, source: "whisper.cpp", detail: details(result === null ? null : str2(result.language)), name, untimed: 0 };
}
function whisperSegments(fields, list, unit) {
  const raws = [];
  const segmentOnly = [];
  let timedByWords = false;
  for (const entry of list) {
    const segment = objectFields(entry);
    if (segment === null)
      continue;
    const speaker = speakerName(first(segment, SPEAKER_KEYS, str2));
    if (Array.isArray(segment.words) && segment.words.length > 0) {
      timedByWords = true;
      for (const word of segment.words) {
        const raw = rawWord(word, speaker);
        if (raw !== null)
          raws.push(raw);
      }
    } else {
      const start = num(segment.start);
      const end = num(segment.end);
      for (const word of segmentWords(str2(segment.text) ?? "", start, end, speaker)) {
        segmentOnly.push(word);
        raws.push({ text: word.text, start: null, end: null, speaker, confidence: null });
      }
    }
  }
  if (!timedByWords) {
    const scale = inMilliseconds(segmentOnly.flatMap((word) => word.window === null ? [] : [word.window.start, word.window.end]), unit) ? 1 / 1000 : 1;
    const words = scale === 1 ? segmentOnly : segmentOnly.map((word) => scaleWord(word, scale));
    return { words, source: "whisper", detail: details(str2(fields.language), str2(fields.model)), name: str2(fields.model), untimed: 0 };
  }
  const { words, untimed } = timedWords(raws, unit);
  return { words, source: "whisper", detail: details(str2(fields.language), str2(fields.model)), name: str2(fields.model), untimed };
}
function scaleWord(word, scale) {
  return {
    ...word,
    start: word.start === null ? null : word.start * scale,
    end: word.end === null ? null : word.end * scale,
    window: word.window === null ? null : { start: word.window.start * scale, end: word.window.end * scale }
  };
}
function wordList(list, unit) {
  const rows = list.map((item) => objectFields(item));
  const multiWord = rows.some((row) => row !== null && typeof row.text === "string" && /\S\s+\S/.test(row.text.trim()) && row.word === undefined);
  if (multiWord) {
    const times = rows.flatMap((row) => row === null ? [] : [num(row.start), num(row.end)]).filter((time) => time !== null);
    const scale = inMilliseconds(times, unit) ? 1 / 1000 : 1;
    const words = rows.flatMap((row) => {
      if (row === null)
        return [];
      const start = num(row.start);
      const end = num(row.end);
      return segmentWords(str2(row.text) ?? "", start === null ? null : start * scale, end === null ? null : end * scale, speakerName(first(row, SPEAKER_KEYS, str2)));
    });
    return { words, source: "rows", detail: null, name: null, untimed: 0 };
  }
  const raws = list.map((item) => rawWord(item, null)).filter((raw) => raw !== null);
  const { words, untimed } = timedWords(raws, unit);
  return { words, source: "words", detail: null, name: null, untimed };
}
function textContent(text) {
  if (text.split(/\r?\n/, 40).some((line) => CUE_TIME.test(line)))
    return { words: subtitleWords(text), source: "subtitles", detail: null, name: null, untimed: 0 };
  const words = text.replace(/^WEBVTT.*$/m, "").split(/\s+/).filter((piece) => piece !== "").map((piece) => ({ text: piece, start: null, end: null, timing: "none", window: null, speaker: null, confidence: null }));
  return { words, source: "text", detail: null, name: null, untimed: 0 };
}
function content(value, unit) {
  if (typeof value === "string")
    return textContent(value);
  if (Array.isArray(value))
    return wordList(value, unit);
  const fields = objectFields(value);
  if (fields === null)
    return null;
  const ownUnit = str2(fields.unit) ?? unit;
  if (Array.isArray(fields.transcription))
    return whisperCpp(fields, fields.transcription);
  const results = objectFields(fields.results);
  if (results !== null && Array.isArray(results.channels)) {
    const channel = objectFields(results.channels[0]);
    const alternative = channel !== null && Array.isArray(channel.alternatives) ? objectFields(channel.alternatives[0]) : null;
    if (alternative !== null && Array.isArray(alternative.words)) {
      const metadata = objectFields(fields.metadata);
      const models = metadata === null ? null : objectFields(metadata.model_info);
      const model = models === null ? null : objectFields(Object.values(models)[0]);
      const read = wordList(alternative.words, ownUnit ?? "s");
      return { ...read, source: "deepgram", name: model === null ? "Deepgram" : `Deepgram ${str2(model.name) ?? ""}`.trim(), detail: details(str2(channel?.detected_language)) };
    }
  }
  if (Array.isArray(fields.segments) && fields.segments.some((segment) => objectFields(segment) !== null)) {
    return whisperSegments(fields, fields.segments, ownUnit);
  }
  if (Array.isArray(fields.words)) {
    const assembly = typeof fields.audio_duration === "number" || typeof fields.acoustic_model === "string" || typeof fields.speech_model === "string";
    const read = wordList(fields.words, ownUnit ?? (assembly ? "ms" : null));
    return { ...read, source: assembly ? "assemblyai" : read.source, name: assembly ? "AssemblyAI" : null, detail: details(str2(fields.language), str2(fields.language_code), str2(fields.model)) };
  }
  if (Array.isArray(fields.word_segments))
    return { ...wordList(fields.word_segments, ownUnit), source: "whisper" };
  if (typeof fields.text === "string")
    return textContent(fields.text);
  return null;
}
function trackOf(value, position) {
  const fields = typeof value === "string" || Array.isArray(value) ? null : objectFields(value);
  const unit = fields === null ? null : str2(fields.unit);
  const inner = fields !== null && fields.words !== undefined && !Array.isArray(fields.words) ? fields.words : value;
  const read = content(inner, unit);
  if (read === null)
    return `track ${position + 1} has no words, text or segments`;
  if (read.words.length > MAX_WORDS)
    return `track ${position + 1} has ${read.words.length.toLocaleString("en-US")} words; at most ${MAX_WORDS.toLocaleString("en-US")} can be compared`;
  const given = fields === null ? null : str2(fields.name) ?? str2(fields.label) ?? str2(fields.title);
  const name = given?.trim() || read.name || (position === 0 ? "Reference" : `Transcript ${position + 1}`);
  const detail = details(fields === null ? null : str2(fields.model) === name ? null : str2(fields.model), fields === null ? null : str2(fields.detail), read.detail);
  return { name, words: read.words, source: read.source, detail, timing: bestTiming(read.words), untimed: read.untimed };
}
function looksLikeWord(item) {
  const fields = objectFields(item);
  if (fields === null)
    return false;
  if (fields.words !== undefined || fields.segments !== undefined || fields.transcription !== undefined || fields.name !== undefined)
    return false;
  return (num(fields.start) !== null || num(fields.end) !== null) && (typeof fields.word === "string" || typeof fields.text === "string");
}
function readTracks(value) {
  if (value === undefined || value === null)
    return { ok: false, error: "Transcript needs tracks: [{name, words: [{text, start, end}]} | {name, text}]" };
  if (Array.isArray(value) && value.length === 0)
    return { ok: true, tracks: [] };
  const fields = objectFields(value);
  let items;
  if (fields !== null && Array.isArray(fields.tracks))
    items = fields.tracks;
  else if (Array.isArray(value) && !looksLikeWord(value[0]) && !value.every((item) => typeof item === "string" && !/\s/.test(item.trim())))
    items = value;
  else
    items = [value];
  const tracks = [];
  for (const [position, item] of items.entries()) {
    const track = trackOf(item, position);
    if (typeof track === "string")
      return { ok: false, error: track };
    tracks.push(track);
  }
  return { ok: true, tracks };
}
var UNITS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
var TEENS = {
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19
};
var TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
var SCALES = { thousand: 1000, million: 1e6, billion: 1e9 };
var ORDINALS = {
  first: "one",
  second: "two",
  third: "three",
  fifth: "five",
  eighth: "eight",
  ninth: "nine",
  twelfth: "twelve"
};
function cardinalOf(word) {
  if (Object.hasOwn(ORDINALS, word))
    return ORDINALS[word];
  if (word.endsWith("ieth")) {
    const base = `${word.slice(0, -4)}y`;
    return Object.hasOwn(TENS, base) ? base : null;
  }
  if (word.endsWith("th")) {
    const base = word.slice(0, -2);
    return Object.hasOwn(UNITS, base) || Object.hasOwn(TEENS, base) || Object.hasOwn(SCALES, base) || base === "hundred" ? base : null;
  }
  return null;
}
function numberKind(word) {
  if (word === "zero")
    return "zero";
  if (Object.hasOwn(UNITS, word))
    return "unit";
  if (Object.hasOwn(TEENS, word))
    return "teen";
  if (Object.hasOwn(TENS, word))
    return "ten";
  if (word === "hundred")
    return "hundred";
  if (Object.hasOwn(SCALES, word))
    return "scale";
  return null;
}
function pieces(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'").replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/(\d):(?=\d{2}\b)/g, "$1").replace(/(\d)\s*%/g, "$1 percent").replace(/&/g, " and ").replace(/'/g, "").replace(/(\d)\.(?=\d)/g, "$1\x00").replace(/[^\p{L}\p{N}\p{M}\u0000]+/gu, " ").replace(/\u0000/g, ".").split(" ").filter((piece) => piece !== "");
}
function spokenNumber(list, at) {
  const group = numberGroup(list, at);
  if (group === null)
    return null;
  if (!group.ordinal && !group.scaled && group.value > 0 && group.value < 100 && group.next < list.length) {
    const word = list[group.next].text;
    if (word === "oh" && group.next + 1 < list.length && Object.hasOwn(UNITS, list[group.next + 1].text)) {
      const unit = UNITS[list[group.next + 1].text];
      return { key: `${group.value}0${unit}`, next: group.next + 2 };
    }
    const kind = numberKind(word) ?? numberKind(cardinalOf(word) ?? "");
    if (kind === "teen" || kind === "ten") {
      const second = numberGroup(list, group.next);
      if (second !== null && !second.scaled && second.value >= 10 && second.value < 100) {
        return { key: `${group.value}${second.value}${second.ordinal ? "th" : ""}`, next: second.next };
      }
    }
  }
  return { key: `${group.value}${group.ordinal ? "th" : ""}`, next: group.next };
}
function numberGroup(list, at) {
  let total = 0;
  let current = 0;
  let last = null;
  let lastScale = Infinity;
  let index = at;
  let ordinal = false;
  let scaled = false;
  while (index < list.length) {
    let word = list[index].text;
    if (word === "and" && (last === "hundred" || last === "scale") && index + 1 < list.length) {
      const after = numberKind(list[index + 1].text) ?? numberKind(cardinalOf(list[index + 1].text) ?? "");
      if (after === "unit" || after === "teen" || after === "ten") {
        index++;
        continue;
      }
      break;
    }
    const cardinal = numberKind(word) === null ? cardinalOf(word) : null;
    if (cardinal !== null)
      word = cardinal;
    const kind = numberKind(word);
    if (kind === null)
      break;
    let accepted = true;
    switch (kind) {
      case "zero":
        if (last !== null)
          accepted = false;
        else {
          index++;
          return { value: 0, next: index, ordinal: false, scaled: false };
        }
        break;
      case "unit":
        if (last === null || last === "ten" || last === "hundred" || last === "scale")
          current += UNITS[word];
        else
          accepted = false;
        break;
      case "teen":
      case "ten":
        if (last === null || last === "hundred" || last === "scale")
          current += kind === "teen" ? TEENS[word] : TENS[word];
        else
          accepted = false;
        break;
      case "hundred":
        if ((last === "unit" || last === "teen") && current < 100) {
          current *= 100;
          scaled = true;
        } else
          accepted = false;
        break;
      case "scale": {
        const scale = SCALES[word];
        if (last !== null && last !== "scale" && last !== "zero" && scale < lastScale) {
          total += current * scale;
          current = 0;
          lastScale = scale;
          scaled = true;
        } else
          accepted = false;
        break;
      }
    }
    if (!accepted)
      break;
    last = kind;
    index++;
    if (cardinal !== null) {
      ordinal = true;
      break;
    }
  }
  if (last === null)
    return null;
  return { value: total + current, next: index, ordinal, scaled };
}
function digitKey(text) {
  const ordinal = /^(\d+)(st|nd|rd|th)$/.exec(text);
  return ordinal === null ? text : `${Number(ordinal[1])}th`;
}
function tokenize2(words) {
  const list = [];
  words.forEach((word, index) => {
    for (const text of pieces(word.text))
      list.push({ text, word: index });
  });
  const tokens = [];
  let index = 0;
  while (index < list.length) {
    const piece = list[index];
    const spoken = spokenNumber(list, index);
    if (spoken !== null) {
      tokens.push({ key: spoken.key, from: piece.word, to: list[spoken.next - 1].word });
      index = spoken.next;
      continue;
    }
    tokens.push({ key: /^\d/.test(piece.text) ? digitKey(piece.text) : piece.text, from: piece.word, to: piece.word });
    index++;
  }
  return tokens;
}
var MAX_CELLS = 4000000;
var DIAGONAL = 0;
var UP = 1;
var LEFT = 2;
function align(ref, hyp, penalty = null) {
  const ops = [];
  alignRange(ref, hyp, 0, ref.length, 0, hyp.length, penalty, ops, 0);
  return ops;
}
function alignRange(ref, hyp, r0, r1, h0, h1, penalty, out, depth) {
  while (r0 < r1 && h0 < h1 && ref[r0].key === hyp[h0].key && (penalty === null || penalty(r0, h0) < 0.5)) {
    out.push({ kind: "match", ref: r0++, hyp: h0++ });
  }
  const tail = [];
  while (r1 > r0 && h1 > h0 && ref[r1 - 1].key === hyp[h1 - 1].key && (penalty === null || penalty(r1 - 1, h1 - 1) < 0.5)) {
    tail.push({ kind: "match", ref: --r1, hyp: --h1 });
  }
  const n = r1 - r0;
  const m = h1 - h0;
  if (n === 0 || m === 0) {
    for (let index = r0;index < r1; index++)
      out.push({ kind: "del", ref: index, hyp: null });
    for (let index = h0;index < h1; index++)
      out.push({ kind: "ins", ref: null, hyp: index });
  } else if ((n + 1) * (m + 1) <= MAX_CELLS) {
    table2(ref, hyp, r0, r1, h0, h1, penalty, out, Infinity);
  } else {
    const anchors = depth < 8 ? uniqueAnchors(ref, hyp, r0, r1, h0, h1) : [];
    if (anchors.length === 0) {
      table2(ref, hyp, r0, r1, h0, h1, penalty, out, Math.max(Math.abs(n - m) + 64, Math.floor(MAX_CELLS / (n + 1) / 2)));
    } else {
      let r = r0;
      let h = h0;
      for (const [ra, ha] of anchors) {
        alignRange(ref, hyp, r, ra, h, ha, penalty, out, depth + 1);
        out.push({ kind: "match", ref: ra, hyp: ha });
        r = ra + 1;
        h = ha + 1;
      }
      alignRange(ref, hyp, r, r1, h, h1, penalty, out, depth + 1);
    }
  }
  for (let index = tail.length - 1;index >= 0; index--)
    out.push(tail[index]);
}
function uniqueAnchors(ref, hyp, r0, r1, h0, h1) {
  const count = (tokens, from, to) => {
    const seen = new Map;
    for (let index = from;index < to; index++)
      seen.set(tokens[index].key, seen.has(tokens[index].key) ? -1 : index);
    return seen;
  };
  const inRef = count(ref, r0, r1);
  const inHyp = count(hyp, h0, h1);
  const pairs = [];
  for (let index = r0;index < r1; index++) {
    const key = ref[index].key;
    const there = inHyp.get(key);
    if (inRef.get(key) === index && there !== undefined && there >= 0)
      pairs.push([index, there]);
  }
  const tails = [];
  const previous = new Array(pairs.length).fill(-1);
  for (let index = 0;index < pairs.length; index++) {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = low + high >> 1;
      if (pairs[tails[middle]][1] < pairs[index][1])
        low = middle + 1;
      else
        high = middle;
    }
    if (low > 0)
      previous[index] = tails[low - 1];
    tails[low] = index;
  }
  const chain = [];
  for (let index = tails.length === 0 ? -1 : tails[tails.length - 1];index >= 0; index = previous[index])
    chain.push(pairs[index]);
  return chain.reverse();
}
function table2(ref, hyp, r0, r1, h0, h1, penalty, out, band) {
  const n = r1 - r0;
  const m = h1 - h0;
  const epsilon = 0.5 / (n + m + 1);
  const width = m + 1;
  const moves = new Uint8Array((n + 1) * width);
  let previous = new Float64Array(width);
  let current = new Float64Array(width);
  for (let j = 0;j <= m; j++) {
    previous[j] = j;
    moves[j] = LEFT;
  }
  for (let i = 1;i <= n; i++) {
    const centre = Math.round(i * m / n);
    const low = Math.max(1, centre - band);
    const high = Math.min(m, centre + band);
    current.fill(Infinity);
    current[0] = i;
    moves[i * width] = UP;
    const key = ref[r0 + i - 1].key;
    for (let j = low;j <= high; j++) {
      const same = key === hyp[h0 + j - 1].key;
      const tie = penalty === null ? same ? 0 : 0.5 : penalty(r0 + i - 1, h0 + j - 1);
      const diagonal = previous[j - 1] + (same ? 0 : 1) + epsilon * tie;
      const up = previous[j] + 1 + epsilon * 0.75;
      const left = current[j - 1] + 1 + epsilon * 0.75;
      let best = diagonal;
      let move = DIAGONAL;
      if (up < best) {
        best = up;
        move = UP;
      }
      if (left < best) {
        best = left;
        move = LEFT;
      }
      current[j] = best;
      moves[i * width + j] = move;
    }
    [previous, current] = [current, previous];
  }
  const steps = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const move = i === 0 ? LEFT : j === 0 ? UP : moves[i * width + j];
    if (move === DIAGONAL) {
      const kind = ref[r0 + i - 1].key === hyp[h0 + j - 1].key ? "match" : "sub";
      steps.push({ kind, ref: r0 + i - 1, hyp: h0 + j - 1 });
      i--;
      j--;
    } else if (move === UP) {
      steps.push({ kind: "del", ref: r0 + i - 1, hyp: null });
      i--;
    } else {
      steps.push({ kind: "ins", ref: null, hyp: h0 + j - 1 });
      j--;
    }
  }
  for (let index = steps.length - 1;index >= 0; index--)
    out.push(steps[index]);
}
function midpoint(words, token) {
  const start = words[token.from].start;
  const end = words[token.to].end;
  return start === null || end === null ? null : (start + end) / 2;
}
function mapSpeakers(pairs) {
  const tally = new Map;
  for (const [hyp, ref] of pairs)
    tally.set(`${hyp}\x00${ref}`, (tally.get(`${hyp}\x00${ref}`) ?? 0) + 1);
  const ranked = [...tally.entries()].map(([key, count]) => {
    const [hyp, ref] = key.split("\x00");
    return { hyp, ref, count, same: hyp === ref };
  }).sort((a, b) => b.count - a.count || Number(b.same) - Number(a.same) || a.hyp.localeCompare(b.hyp));
  const map = new Map;
  const taken = new Set;
  for (const { hyp, ref } of ranked) {
    if (map.has(hyp) || taken.has(ref))
      continue;
    map.set(hyp, ref);
    taken.add(ref);
  }
  for (const [hyp] of pairs)
    if (!map.has(hyp))
      map.set(hyp, null);
  return map;
}
function wordsText(words, range) {
  return range === null ? "" : words.slice(range[0], range[1] + 1).map((word) => word.text).join(" ");
}
function span(words, range) {
  if (range === null)
    return null;
  let start = null;
  let end = null;
  for (let index = range[0];index <= range[1]; index++) {
    const word = words[index];
    if (word.start !== null)
      start = start === null ? word.start : Math.min(start, word.start);
    if (word.end !== null)
      end = end === null ? word.end : Math.max(end, word.end);
  }
  return start === null || end === null ? null : [start, end];
}
function extend(range, from, to) {
  return range === null ? [from, to] : [Math.min(range[0], from), Math.max(range[1], to)];
}
function compare2(reference, refTokens, track, index) {
  const hypTokens = tokenize2(track.words);
  const timed = reference.timing !== "none" && track.timing !== "none";
  const refMid = timed ? refTokens.map((token) => midpoint(reference.words, token)) : [];
  const hypMid = timed ? hypTokens.map((token) => midpoint(track.words, token)) : [];
  const penalty = timed ? (r, h) => {
    const a = refMid[r];
    const b = hypMid[h];
    if (a === null || b === null)
      return refTokens[r].key === hypTokens[h].key ? 0 : 0.5;
    return Math.min(1, Math.abs(a - b) / 2);
  } : null;
  const ops = align(refTokens, hypTokens, penalty);
  const hypStatus = track.words.map(() => "ok");
  const refStatus = reference.words.map(() => "ok");
  const pairedRef = track.words.map(() => null);
  let hits = 0;
  let substitutions = 0;
  let deletions = 0;
  let insertions = 0;
  const worse = (current, next, order) => order.indexOf(next) > order.indexOf(current) ? next : current;
  for (const op of ops) {
    const refToken = op.ref === null ? null : refTokens[op.ref];
    const hypToken = op.hyp === null ? null : hypTokens[op.hyp];
    if (op.kind === "match")
      hits++;
    else if (op.kind === "sub")
      substitutions++;
    else if (op.kind === "del")
      deletions++;
    else
      insertions++;
    if (refToken !== null) {
      const status = op.kind === "match" ? "ok" : op.kind === "sub" ? "sub" : "del";
      for (let word = refToken.from;word <= refToken.to; word++)
        refStatus[word] = worse(refStatus[word], status, ["ok", "sub", "del"]);
    }
    if (hypToken !== null) {
      const status = op.kind === "match" ? "ok" : op.kind === "sub" ? "sub" : "ins";
      for (let word = hypToken.from;word <= hypToken.to; word++) {
        hypStatus[word] = worse(hypStatus[word], status, ["ok", "ins", "sub"]);
        if (refToken !== null && pairedRef[word] === null)
          pairedRef[word] = refToken.from;
      }
    }
  }
  const bothSpeak = reference.words.some((word) => word.speaker !== null) && track.words.some((word) => word.speaker !== null);
  const pairs = [];
  if (bothSpeak) {
    track.words.forEach((word, position) => {
      const paired = pairedRef[position];
      const other = paired === null ? null : reference.words[paired].speaker;
      if (word.speaker !== null && other !== null && other !== undefined)
        pairs.push([word.speaker, other]);
    });
  }
  const speakerMap = mapSpeakers(pairs);
  const speakerWrong = track.words.map((word, position) => {
    const paired = pairedRef[position];
    if (!bothSpeak || paired === null || word.speaker === null)
      return false;
    const other = reference.words[paired].speaker;
    return other !== null && speakerMap.get(word.speaker) !== other;
  });
  const speakerErrors = bothSpeak ? speakerWrong.filter(Boolean).length : null;
  const counts = { words: refTokens.length, hits, substitutions, deletions, insertions, speaker: speakerErrors };
  const wer = refTokens.length === 0 ? null : (substitutions + deletions + insertions) / refTokens.length;
  return {
    track: index,
    ops,
    counts,
    wer,
    hypStatus,
    refStatus,
    pairedRef,
    speakerWrong,
    speakerMap,
    regions: regionsOf(index, ops, refTokens, hypTokens, reference, track, speakerWrong, speakerMap)
  };
}
function regionsOf(index, ops, refTokens, hypTokens, reference, track, speakerWrong, speakerMap) {
  const regions = [];
  let run = null;
  const close = () => {
    if (run === null)
      return;
    const kinds = [...run.kinds];
    const kind = kinds.length === 1 ? kinds[0] : kinds.every((kind) => kind === "sub" || kind === "del") || kinds.every((kind) => kind === "sub" || kind === "ins") ? "sub" : "mixed";
    const timing = span(reference.words, run.ref) ?? span(track.words, run.hyp) ?? nearTime(run, ops, refTokens, reference);
    regions.push({
      track: index,
      kind,
      ref: run.ref,
      hyp: run.hyp,
      start: timing === null ? null : timing[0],
      end: timing === null ? null : timing[1],
      refText: wordsText(reference.words, run.ref),
      hypText: wordsText(track.words, run.hyp),
      speakers: null
    });
    run = null;
  };
  for (const op of ops) {
    if (op.kind === "match") {
      close();
      continue;
    }
    run ??= { kinds: new Set, ref: null, hyp: null };
    run.kinds.add(op.kind);
    if (op.ref !== null)
      run.ref = extend(run.ref, refTokens[op.ref].from, refTokens[op.ref].to);
    if (op.hyp !== null)
      run.hyp = extend(run.hyp, hypTokens[op.hyp].from, hypTokens[op.hyp].to);
  }
  close();
  let from = -1;
  for (let position = 0;position <= track.words.length; position++) {
    const wrong = position < track.words.length && speakerWrong[position];
    if (wrong && from < 0)
      from = position;
    const breaks = from >= 0 && (!wrong || track.words[position].speaker !== track.words[from].speaker);
    if (breaks) {
      const hyp = [from, position - 1];
      const words = track.words.slice(from, position);
      const pairedRefs = ops.filter((op) => op.hyp !== null && op.ref !== null && hypTokens[op.hyp].from >= from && hypTokens[op.hyp].to <= position - 1).map((op) => refTokens[op.ref]);
      const ref = pairedRefs.length === 0 ? null : [pairedRefs[0].from, pairedRefs[pairedRefs.length - 1].to];
      const timing = span(reference.words, ref) ?? span(track.words, hyp);
      const given = words[0].speaker ?? "";
      const expected = ref === null ? null : reference.words[ref[0]].speaker;
      regions.push({
        track: index,
        kind: "speaker",
        ref,
        hyp,
        start: timing === null ? null : timing[0],
        end: timing === null ? null : timing[1],
        refText: wordsText(reference.words, ref),
        hypText: wordsText(track.words, hyp),
        speakers: [expected ?? "another speaker", speakerMap.get(given) ?? given]
      });
      from = wrong ? position : -1;
    }
  }
  return regions;
}
function nearTime(run, ops, refTokens, reference) {
  if (run.hyp === null)
    return null;
  let before = null;
  for (const op of ops) {
    if (op.ref !== null)
      before = refTokens[op.ref].to;
    if (op.hyp !== null && op.kind === "ins")
      break;
  }
  const word = before === null ? reference.words.find((item) => item.start !== null) : reference.words[before];
  if (word === undefined || word.end === null || word.start === null)
    return null;
  const at = before === null ? word.start : word.end;
  return [at, at];
}
function byTime(a, b) {
  if (a.start === null || b.start === null)
    return a.start === null ? b.start === null ? 0 : 1 : -1;
  return a.start - b.start || a.track - b.track;
}
function analyse(tracks) {
  if (tracks.length === 0)
    return null;
  const reference = tracks[0];
  const refTokens = tokenize2(reference.words);
  const comparisons = tracks.slice(1).map((track, position) => compare2(reference, refTokens, track, position + 1));
  const regions = comparisons.flatMap((comparison) => comparison.regions).sort(byTime);
  return { tracks, reference, refTokens, comparisons, regions };
}
function formatClock(seconds, precise = true) {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor(safe % 3600 / 60);
  const rest = safe % 60;
  const secs = precise ? (Math.floor(rest * 10) / 10).toFixed(1).padStart(4, "0") : String(Math.floor(rest)).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${secs}` : `${minutes}:${secs}`;
}
function formatWer(wer) {
  const percent = wer * 100;
  return `${percent >= 10 || percent === 0 ? percent.toFixed(percent % 1 === 0 ? 0 : 1) : percent.toFixed(1)}%`;
}
function describeRegion(region) {
  switch (region.kind) {
    case "del":
      return `missing “${region.refText}”`;
    case "ins":
      return `extra “${region.hypText}”`;
    case "speaker":
      return region.speakers === null ? `“${region.hypText}” has the wrong speaker` : `“${region.hypText}” given to ${region.speakers[1]}, said by ${region.speakers[0]}`;
    default:
      return `“${region.refText}” heard as “${region.hypText}”`;
  }
}
function countsText(counts) {
  const parts = [
    counts.substitutions > 0 ? `${counts.substitutions} misheard` : null,
    counts.deletions > 0 ? `${counts.deletions} missing` : null,
    counts.insertions > 0 ? `${counts.insertions} extra` : null,
    counts.speaker !== null && counts.speaker > 0 ? `${counts.speaker} with the wrong speaker` : null
  ].filter((part) => part !== null);
  return parts.length === 0 ? "no errors" : parts.join(" · ");
}

// src/core/benchmark.ts
var NOISE_PERCENT = 1;
var USAGE = "Benchmark needs [{name, before, after}], hyperfine --export-json or vitest bench --outputJson output";
function numeric(value) {
  if (typeof value === "number")
    return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && /^\s*[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?\s*$/i.test(value))
    return Number(value);
  return null;
}
function label2(value) {
  return typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";
}
function verdictWords(rows) {
  const kinds = new Set(rows.map((row) => `${unitInfo(row.unit).kind}:${row.better}`));
  if (kinds.size === 1) {
    const only = [...kinds][0];
    if (only === "time:lower" || only === "rate:higher")
      return { better: "faster", worse: "slower" };
    if (only === "bytes:lower")
      return { better: "smaller", worse: "larger" };
  }
  return { better: "better", worse: "worse" };
}
function verdictOf(before, after, better, noise) {
  const delta = after - before;
  if (delta === 0)
    return "same";
  if (before !== 0 && Math.abs(delta / before) * 100 < NOISE_PERCENT)
    return "same";
  if (noise !== null && Math.abs(delta) <= noise)
    return "same";
  return delta < 0 === (better === "lower") ? "better" : "worse";
}
function readContext(value) {
  const fields = objectFields(value);
  if (fields === null)
    return null;
  const context = {};
  for (const [key, item] of Object.entries(fields)) {
    const text = typeof item === "boolean" ? item ? "yes" : "no" : label2(item);
    if (key.trim() !== "" && text !== "")
      context[key.trim()] = text;
  }
  return Object.keys(context).length === 0 ? null : context;
}
function sameCondition(a, b) {
  const normal = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");
  return normal(a) === normal(b);
}
function mergeContexts(...contexts) {
  const present = contexts.filter((context) => context !== null);
  return present.length === 0 ? null : Object.assign({}, ...present);
}
function compareContexts(before, after, varies = []) {
  if (before === null && after === null)
    return null;
  const varied = new Set(varies.map((key) => key.trim().toLowerCase()));
  const result = { differing: [], oneSided: [], varied: [], same: {} };
  for (const key of new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])) {
    const change = {
      key,
      before: before !== null && Object.hasOwn(before, key) ? before[key] : null,
      after: after !== null && Object.hasOwn(after, key) ? after[key] : null
    };
    if (change.before !== null && change.after !== null && sameCondition(change.before, change.after))
      result.same[key] = change.before;
    else if (varied.has(key.toLowerCase()))
      result.varied.push(change);
    else if (change.before === null || change.after === null)
      result.oneSided.push(change);
    else
      result.differing.push(change);
  }
  const state = result.differing.length > 0 ? "differs" : result.oneSided.length > 0 ? "partial" : "matched";
  return { state, ...result };
}
function sharedContext(contexts) {
  const [first, ...rest] = contexts;
  if (first === undefined || first === null || rest.some((context) => context === null))
    return {};
  const shared = {};
  for (const [key, value] of Object.entries(first)) {
    if (rest.every((context) => context !== null && Object.hasOwn(context, key) && sameCondition(context[key], value)))
      shared[key] = value;
  }
  return shared;
}
function sampleStddev(values) {
  if (values.length < 2)
    return null;
  const mean = values.reduce((sum, n) => sum + n, 0) / values.length;
  return Math.sqrt(values.reduce((sum, n) => sum + (n - mean) ** 2, 0) / (values.length - 1));
}
function readSide(value) {
  const single = numeric(value);
  if (single !== null)
    return { value: single, samples: [], spread: null, context: null };
  const fields = objectFields(value);
  const repeats = fields === null ? value : fields.runs ?? fields.times ?? fields.samples ?? fields.values;
  const samples = Array.isArray(repeats) ? repeats.flatMap((item) => numeric(item) ?? []) : [];
  const given = fields === null ? null : numeric(fields.value ?? fields.mean ?? fields.median);
  if (given === null && samples.length === 0)
    return null;
  return {
    value: given ?? samples.reduce((sum, n) => sum + n, 0) / samples.length,
    samples,
    spread: (fields === null ? null : numeric(fields.stddev ?? fields.sd)) ?? sampleStddev(samples),
    context: fields === null ? null : readContext(fields.context)
  };
}
function labels(value) {
  if (Array.isArray(value))
    return value.map(label2).filter((text) => text !== "");
  const one = label2(value);
  return one === "" ? [] : one.split(/\s*,\s*/);
}
function readComparisons(items, unit) {
  const rows = [];
  let ignored = 0;
  for (const item of items) {
    const fields = objectFields(item);
    if (fields === null) {
      ignored++;
      continue;
    }
    const name = label2(fields.name ?? fields.label ?? fields.title ?? fields.metric);
    const beforeSide = readSide(fields.before ?? fields.baseline ?? fields.old);
    const afterSide = readSide(fields.after ?? fields.current ?? fields.new);
    if (name === "" || beforeSide === null || afterSide === null) {
      ignored++;
      continue;
    }
    const before = beforeSide.value;
    const after = afterSide.value;
    const better = label2(fields.better).toLowerCase() === "higher" ? "higher" : "lower";
    const rowUnit = label2(fields.unit) || unit;
    const spreads = [fields.stddev, fields.sd, fields.noise, fields.beforeStddev, fields.afterStddev].map(numeric).concat(beforeSide.spread, afterSide.spread).filter((n) => n !== null && n >= 0);
    const noise = spreads.length === 0 ? null : Math.max(...spreads);
    const shared = readContext(fields.context ?? fields.conditions);
    const contextBefore = mergeContexts(shared, readContext(fields.contextBefore ?? fields.beforeContext), beforeSide.context);
    const contextAfter = mergeContexts(shared, readContext(fields.contextAfter ?? fields.afterContext), afterSide.context);
    const comparability = compareContexts(contextBefore, contextAfter, labels(fields.varies ?? fields.vary));
    rows.push({
      name,
      before,
      after,
      unit: rowUnit === "" ? null : rowUnit,
      better,
      delta: after - before,
      percent: before === 0 ? null : (after - before) / Math.abs(before) * 100,
      noise,
      verdict: verdictOf(before, after, better, noise),
      note: label2(fields.note ?? fields.detail) || null,
      beforeSamples: beforeSide.samples,
      afterSamples: afterSide.samples,
      contextBefore,
      contextAfter,
      comparability,
      comparable: comparability?.state !== "differs"
    });
  }
  const judged = rows.filter((row) => row.comparable);
  const counts = { better: 0, worse: 0, same: 0 };
  for (const row of judged)
    counts[row.verdict]++;
  let geomean = null;
  if (judged.length > 1 && judged.every((row) => row.before > 0 && row.after > 0)) {
    const logs = judged.map((row) => Math.log(row.better === "lower" ? row.after / row.before : row.before / row.after));
    geomean = Math.exp(logs.reduce((sum, n) => sum + n, 0) / logs.length);
  }
  const anyContext = rows.some((row) => row.comparability !== null);
  return {
    kind: "compare",
    rows,
    counts,
    incomparable: rows.length - judged.length,
    shared: anyContext ? sharedContext(rows.flatMap((row) => [row.contextBefore, row.contextAfter])) : {},
    words: verdictWords(rows),
    geomean,
    ignored
  };
}
function rankRuns(runs) {
  const sorted = [...runs].sort((a, b) => a.mean - b.mean);
  const fastest = sorted[0];
  return sorted.map((run) => {
    if (fastest === undefined || !(fastest.mean > 0))
      return { ...run, ratio: 1, ratioStddev: null };
    const ratio = run.mean / fastest.mean;
    const ratioStddev = run.error === null || fastest.error === null || !(run.mean > 0) ? null : ratio * Math.sqrt((run.error / run.mean) ** 2 + (fastest.error / fastest.mean) ** 2);
    return { ...run, ratio, ratioStddev };
  });
}
function numbers(value) {
  return Array.isArray(value) ? value.flatMap((item) => typeof item === "number" && Number.isFinite(item) ? [item] : []) : [];
}
function extent(fields, mean, times) {
  const min = numeric(fields.min) ?? (times.length > 0 ? Math.min(...times) : mean);
  const max = numeric(fields.max) ?? (times.length > 0 ? Math.max(...times) : mean);
  return { min, max };
}
function readHyperfine(results) {
  const runs = [];
  let ignored = 0;
  for (const item of results) {
    const fields = objectFields(item);
    const mean = numeric(fields?.mean);
    if (fields === null || mean === null) {
      ignored++;
      continue;
    }
    const times = numbers(fields.times);
    const parameters = Object.entries(objectFields(fields.parameters) ?? {}).map(([key, value]) => `${key}=${label2(value)}`);
    const name = label2(fields.command) || parameters.join(" ") || `Command ${runs.length + 1}`;
    const facts = [];
    const user = numeric(fields.user);
    const system = numeric(fields.system);
    if (user !== null)
      facts.push({ label: "User", value: user, unit: "s" });
    if (system !== null)
      facts.push({ label: "System", value: system, unit: "s" });
    const memory = numbers(fields.memory_usage_byte);
    if (memory.length > 0)
      facts.push({ label: "Peak memory", value: Math.max(...memory), unit: "B" });
    facts.push({ label: "Runs", value: times.length > 0 ? times.length : 1, unit: null });
    const exits = numbers(fields.exit_codes);
    runs.push({
      name,
      mean,
      stddev: numeric(fields.stddev),
      error: numeric(fields.stddev),
      p99: null,
      median: numeric(fields.median),
      ...extent(fields, mean, times),
      times,
      facts,
      failed: exits.some((code) => code !== 0)
    });
  }
  return { kind: "runs", tool: "hyperfine", unit: "s", groups: [{ name: null, source: null, runs: rankRuns(runs) }], ignored };
}
function readVitest(files) {
  const groups = [];
  let ignored = 0;
  for (const file of files) {
    const fileFields = objectFields(file);
    if (fileFields === null || !Array.isArray(fileFields.groups))
      continue;
    for (const group of fileFields.groups) {
      const groupFields = objectFields(group);
      if (groupFields === null || !Array.isArray(groupFields.benchmarks))
        continue;
      const runs = [];
      for (const bench of groupFields.benchmarks) {
        const fields = objectFields(bench);
        const mean = numeric(fields?.mean);
        if (fields === null || mean === null) {
          ignored++;
          continue;
        }
        const times = numbers(fields.samples);
        const facts = [];
        const hz = numeric(fields.hz);
        const rme = numeric(fields.rme);
        const samples = numeric(fields.sampleCount) ?? (times.length > 0 ? times.length : null);
        const p99 = numeric(fields.p99);
        if (hz !== null)
          facts.push({ label: "Throughput", value: hz, unit: "ops/s" });
        if (rme !== null)
          facts.push({ label: "± rme", value: rme, unit: "%" });
        if (p99 !== null)
          facts.push({ label: "p99", value: p99, unit: "ms" });
        if (samples !== null)
          facts.push({ label: "Samples", value: samples, unit: null });
        runs.push({
          name: label2(fields.name) || `Benchmark ${runs.length + 1}`,
          mean,
          stddev: numeric(fields.sd),
          error: numeric(fields.sem),
          p99,
          median: numeric(fields.median),
          ...extent(fields, mean, times),
          times,
          facts,
          failed: false
        });
      }
      if (runs.length === 0)
        continue;
      const parts = label2(groupFields.fullName).split(" > ");
      const fileName = label2(fileFields.filepath).split(/[/\\]/).pop() ?? "";
      const source = parts.length > 1 ? parts[0] : fileName || null;
      const name = parts.length > 1 ? parts.slice(1).join(" › ") : parts[0] || null;
      groups.push({ name, source, runs: rankRuns(runs) });
    }
  }
  return { kind: "runs", tool: "vitest", unit: "ms", groups, ignored };
}
function readRunList(items, unit) {
  const runs = [];
  let ignored = 0;
  for (const item of items) {
    const fields = objectFields(item);
    const mean = numeric(fields?.mean);
    if (fields === null || mean === null) {
      ignored++;
      continue;
    }
    const times = numbers(fields.times);
    runs.push({
      name: label2(fields.name ?? fields.command) || `Run ${runs.length + 1}`,
      mean,
      stddev: numeric(fields.stddev ?? fields.sd),
      error: numeric(fields.stddev ?? fields.sd),
      p99: null,
      median: numeric(fields.median),
      ...extent(fields, mean, times),
      times,
      facts: times.length > 0 ? [{ label: "Runs", value: times.length, unit: null }] : [],
      failed: false
    });
  }
  return { kind: "runs", tool: "list", unit: unit ?? "ms", groups: [{ name: null, source: null, runs: rankRuns(runs) }], ignored };
}
var RUN_STATUS = {
  ok: "ok",
  pass: "ok",
  passed: "ok",
  success: "ok",
  succeeded: "ok",
  done: "ok",
  complete: "ok",
  completed: "ok",
  measured: "ok",
  failed: "failed",
  fail: "failed",
  failure: "failed",
  error: "failed",
  errored: "failed",
  crash: "failed",
  crashed: "failed",
  aborted: "failed",
  killed: "failed",
  timeout: "timeout",
  "timed out": "timeout",
  timedout: "timeout"
};
var KEY_UNIT = /^(.+?)\s*\(([^)]+)\)$|^(.+?)[_\s-](ms|s|us|µs|ns|kb|mb|gb|mib|gib|pct)$/i;
var HIGHER_IS_BETTER = /fps|frame.?rate|throughput|ops|[rq]ps|hz|score|accuracy|hit|speed/i;
function metricColumn(key, spec, unit) {
  const written = KEY_UNIT.exec(key);
  const base = written === null ? key : written[1] ?? written[3];
  const keyUnit = written === null ? /fps/i.test(key) ? "fps" : null : written[2] ?? (written[4].toLowerCase() === "pct" ? "%" : written[4]);
  const metricUnit = label2(spec?.unit) || keyUnit || unit || null;
  const direction = label2(spec?.better).toLowerCase();
  const better = direction === "higher" || direction === "lower" ? direction : HIGHER_IS_BETTER.test(base) || unitInfo(metricUnit).kind === "rate" ? "higher" : "lower";
  const name = label2(spec?.label ?? spec?.title) || (/^fps$/i.test(base) ? "FPS" : base.replace(/_/g, " "));
  return { key, label: name, unit: metricUnit, better };
}
function varyingConditions(runs) {
  const shared = runs.length === 0 ? {} : sharedContext(runs.map((run) => run.context));
  return [...new Set(runs.flatMap((run) => Object.keys(run.context)))].filter((key) => !Object.hasOwn(shared, key));
}
function bestValues(runs, metrics) {
  const best = {};
  for (const metric of metrics) {
    const measured = runs.flatMap((run) => run.status === "ok" && Object.hasOwn(run.values, metric.key) ? [run.values[metric.key]] : []);
    if (measured.length < 2)
      continue;
    const low = Math.min(...measured);
    const high = Math.max(...measured);
    if (low !== high)
      best[metric.key] = metric.better === "lower" ? low : high;
  }
  return best;
}
function readAllRuns(items, spec, groupBy, unit) {
  const specs = {};
  const order = [];
  if (Array.isArray(spec)) {
    for (const entry of spec) {
      const fields = objectFields(entry);
      const key = label2(fields?.key ?? fields?.name ?? fields?.metric);
      if (fields === null || key === "" || Object.hasOwn(specs, key))
        continue;
      specs[key] = fields;
      order.push(key);
    }
  } else {
    for (const [key, entry] of Object.entries(objectFields(spec) ?? {})) {
      specs[key] = objectFields(entry) ?? { unit: label2(entry) };
      order.push(key);
    }
  }
  const runs = [];
  let ignored = 0;
  for (const item of items) {
    const fields = objectFields(item);
    if (fields === null) {
      ignored++;
      continue;
    }
    const values = {};
    for (const [key, raw] of Object.entries(objectFields(fields.metrics ?? fields.values) ?? {})) {
      const detail = objectFields(raw);
      const value = numeric(detail === null ? raw : detail.value);
      if (!order.includes(key))
        order.push(key);
      if (detail !== null && !Object.hasOwn(specs, key))
        specs[key] = detail;
      if (value !== null)
        values[key] = value;
    }
    const written = label2(fields.status ?? fields.outcome).toLowerCase().replace(/[_-]+/g, " ");
    const status = written === "" ? "ok" : RUN_STATUS[written] ?? "other";
    runs.push({
      name: label2(fields.name ?? fields.run ?? fields.label ?? fields.title ?? fields.id) || `Run ${runs.length + 1}`,
      status,
      statusLabel: status === "ok" || written === "" || written === status || written === "fail" ? null : written,
      values,
      context: readContext(fields.context ?? fields.conditions) ?? {},
      note: label2(fields.note ?? fields.detail ?? fields.reason ?? fields.error) || null
    });
  }
  const counts = { ok: 0, failed: 0, timeout: 0, other: 0 };
  for (const run of runs)
    counts[run.status]++;
  const varying = varyingConditions(runs);
  const wanted = label2(groupBy).toLowerCase();
  return {
    kind: "all-runs",
    metrics: order.map((key) => metricColumn(key, specs[key] ?? null, unit)),
    runs,
    counts,
    shared: runs.length === 0 ? {} : sharedContext(runs.map((run) => run.context)),
    varying,
    groupBy: varying.find((key) => key.toLowerCase() === wanted) ?? null,
    ignored
  };
}
function groupRuns(report, key) {
  const cohort = (value, runs) => ({
    key,
    value,
    runs,
    best: bestValues(runs, report.metrics),
    varying: varyingConditions(runs).filter((condition) => condition !== key)
  });
  if (key === null)
    return [cohort(null, report.runs)];
  const groups = [];
  const unrecorded = [];
  for (const run of report.runs) {
    if (!Object.hasOwn(run.context, key)) {
      unrecorded.push(run);
      continue;
    }
    const value = run.context[key];
    const group = groups.find((candidate) => sameCondition(candidate.value, value));
    if (group === undefined)
      groups.push({ value, runs: [run] });
    else
      group.runs.push(run);
  }
  return [...groups.map((group) => cohort(group.value, group.runs)), ...unrecorded.length === 0 ? [] : [cohort(null, unrecorded)]];
}
function readBenchmark(value, unit) {
  if (value === undefined || value === null)
    return { ok: false, error: USAGE };
  const fields = objectFields(value);
  if (fields !== null) {
    if (Array.isArray(fields.runs))
      return { ok: true, report: readAllRuns(fields.runs, fields.metrics, fields.groupBy ?? fields.group, unit) };
    if (Array.isArray(fields.results))
      return { ok: true, report: readHyperfine(fields.results) };
    if (Array.isArray(fields.files)) {
      const report = readVitest(fields.files);
      return report.groups.length === 0 && report.ignored === 0 ? { ok: false, error: "This vitest bench report has no benchmarks" } : { ok: true, report };
    }
    return { ok: false, error: USAGE };
  }
  if (!Array.isArray(value))
    return { ok: false, error: USAGE };
  if (value.some((item) => objectFields(objectFields(item)?.metrics) !== null))
    return { ok: true, report: readAllRuns(value, undefined, undefined, unit) };
  const runList = value.some((item) => {
    const row = objectFields(item);
    return row !== null && numeric(row.mean) !== null && row.before === undefined;
  });
  return { ok: true, report: runList ? readRunList(value, unit) : readComparisons(value, unit) };
}
function formatRatio(ratio, spread) {
  const digits = (n) => n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2);
  return spread === null ? digits(ratio) : `${digits(ratio)} ± ${digits(spread)}`;
}
function formatConditions(context) {
  return Object.entries(context).map(([key, value]) => `${key} ${value}`).join(" · ");
}
function runStatusWord(run) {
  return run.statusLabel ?? (run.status === "timeout" ? "timed out" : run.status);
}
function unmeasuredCounts(runs) {
  const counts = [];
  for (const run of runs) {
    if (run.status === "ok")
      continue;
    const word = runStatusWord(run);
    const entry = counts.find((candidate) => candidate.word === word);
    if (entry === undefined)
      counts.push({ word, status: run.status, count: 1 });
    else
      entry.count++;
  }
  return counts;
}

// src/core/treemap.ts
var USAGE2 = "Treemap needs [{path, size}], [{name, children}], an esbuild metafile or du -k output";
function draft(name) {
  return { name, own: 0, total: null, children: new Map, package: false };
}
function child(parent, name) {
  let found = parent.children.get(name);
  if (found === undefined) {
    found = draft(name);
    parent.children.set(name, found);
  }
  return found;
}
function pathSegments(path) {
  const parts = path.split(/[/\\]+/).filter((part) => part !== "" && part !== ".");
  while (parts[0] === "..")
    parts.shift();
  return parts;
}
var REST_NAME = "(rest)";
function freeze(node, path) {
  const children = [...node.children.values()].map((kid) => freeze(kid, path === "" ? kid.name : `${path}/${kid.name}`));
  let sum = children.reduce((total, kid) => total + kid.value, 0);
  if (children.length > 0 && node.own > 0) {
    children.push({ name: REST_NAME, path: `${path}/${REST_NAME}`, value: node.own, children: [], package: false });
    sum += node.own;
  } else if (children.length === 0) {
    sum = node.own;
  }
  if (node.total !== null && node.total > sum) {
    if (children.length > 0)
      children.push({ name: REST_NAME, path: `${path}/${REST_NAME}`, value: node.total - sum, children: [], package: false });
    sum = node.total;
  }
  const merged = [];
  for (const kid of children) {
    const same = kid.name === REST_NAME ? merged.find((other) => other.name === REST_NAME) : undefined;
    if (same === undefined)
      merged.push(kid);
    else
      merged[merged.indexOf(same)] = { ...same, value: same.value + kid.value };
  }
  merged.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  return { name: node.name, path, value: sum, children: merged, package: node.package };
}
function trimRoot(root) {
  let node = root;
  while (node.children.length === 1 && node.children[0].children.length > 0)
    node = node.children[0];
  return node;
}
function positive(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}
function label3(value) {
  return typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";
}
function readList(items) {
  const root = draft("");
  let ignored = 0;
  let bytes = false;
  let nested = false;
  const addNested = (parent, fields) => {
    const name = label3(fields.name ?? fields.label ?? fields.path);
    const size = positive(fields.size ?? fields.value ?? fields.bytes);
    const kids = Array.isArray(fields.children) ? fields.children : null;
    if (name === "" || size === null && (kids === null || kids.length === 0))
      return false;
    const node = child(parent, name);
    if (kids !== null && kids.length > 0) {
      nested = true;
      if (size !== null)
        node.total = (node.total ?? 0) + size;
      for (const kid of kids) {
        const kidFields = objectFields(kid);
        if (kidFields === null || !addNested(node, kidFields))
          ignored++;
      }
    } else if (size !== null) {
      node.own += size;
    }
    return true;
  };
  for (const item of items) {
    const fields = objectFields(item);
    if (fields === null) {
      ignored++;
      continue;
    }
    if (fields.bytes !== undefined)
      bytes = true;
    if (Array.isArray(fields.children)) {
      if (!addNested(root, fields))
        ignored++;
      continue;
    }
    const path = label3(fields.path ?? fields.name ?? fields.label);
    const size = positive(fields.size ?? fields.value ?? fields.bytes);
    const parts = pathSegments(path);
    if (parts.length === 0 || size === null) {
      ignored++;
      continue;
    }
    let node = root;
    for (const part of parts)
      node = child(node, part);
    node.own += size;
  }
  return { root, ignored, bytes, nested };
}
function packagePath(path) {
  const parts = pathSegments(path);
  const at = parts.lastIndexOf("node_modules");
  if (at === -1 || at + 1 >= parts.length)
    return null;
  const scoped = parts[at + 1].startsWith("@") && at + 2 < parts.length;
  const name = scoped ? `${parts[at + 1]}/${parts[at + 2]}` : parts[at + 1];
  return { package: name, rest: parts.slice(at + (scoped ? 3 : 2)) };
}
function readMetafile(outputs) {
  const root = draft("");
  let ignored = 0;
  const files = Object.entries(outputs).flatMap(([name, output]) => {
    const inputs = name.endsWith(".map") ? null : objectFields(objectFields(output)?.inputs);
    return inputs === null ? [] : [{ name, inputs }];
  });
  for (const { name: outputName, inputs } of files) {
    const base = files.length > 1 ? child(root, pathSegments(outputName).pop() ?? outputName) : root;
    for (const [inputPath, input] of Object.entries(inputs)) {
      const bytes = objectFields(input)?.bytesInOutput;
      const size = positive(bytes);
      if (size === null) {
        if (bytes !== 0)
          ignored++;
        continue;
      }
      const pkg = packagePath(inputPath);
      let node = base;
      if (pkg !== null) {
        node = child(child(node, "node_modules"), pkg.package);
        node.package = true;
        for (const part of pkg.rest)
          node = child(node, part);
      } else {
        const parts = pathSegments(inputPath);
        for (const part of parts.length === 0 ? [inputPath] : parts)
          node = child(node, part);
      }
      node.own += size;
    }
  }
  return { root, ignored };
}
var DU_SUFFIX = { "": 1024, b: 1, k: 1024, m: 1024 ** 2, g: 1024 ** 3, t: 1024 ** 4, p: 1024 ** 5 };
function duLine(line) {
  const match = /^\s*(\d+(?:[.,]\d+)?)\s*([bkmgtp])?i?b?\s+(.+?)\s*$/i.exec(line);
  if (match === null)
    return null;
  const amount = Number(match[1].replace(",", "."));
  const factor = DU_SUFFIX[(match[2] ?? "").toLowerCase()];
  return { bytes: amount * factor, path: match[3] };
}
function readDu(text) {
  const root = draft("");
  let ignored = 0;
  let lines = 0;
  for (const raw of text.split(/\r?\n/)) {
    if (raw.trim() === "")
      continue;
    const parsed = duLine(raw);
    const parts = parsed === null ? [] : pathSegments(parsed.path);
    if (parsed === null || parts.length === 0) {
      ignored++;
      continue;
    }
    lines++;
    let node = root;
    for (const part of parts)
      node = child(node, part);
    if (parsed.bytes > 0)
      node.total = Math.max(node.total ?? 0, parsed.bytes);
  }
  return { root, ignored, lines };
}
function readTreemap(value, unit) {
  if (value === undefined || value === null)
    return { ok: false, error: USAGE2 };
  let result = null;
  let source = "list";
  let defaultUnit = null;
  const fields = objectFields(value);
  const outputs = objectFields(fields?.outputs);
  if (typeof value === "string") {
    const du = readDu(value);
    if (du.lines === 0)
      return { ok: false, error: "No du lines (size<TAB>path) in this text" };
    result = du;
    source = "du";
    defaultUnit = "B";
  } else if (outputs !== null) {
    result = readMetafile(outputs);
    source = "esbuild";
    defaultUnit = "B";
  } else if (fields !== null && Array.isArray(fields.children)) {
    const list = readList([value]);
    result = list;
    source = "tree";
    if (list.bytes)
      defaultUnit = "B";
  } else if (Array.isArray(value)) {
    const list = readList(value);
    result = list;
    source = list.nested ? "tree" : "list";
    if (list.bytes)
      defaultUnit = "B";
  }
  if (result === null)
    return { ok: false, error: USAGE2 };
  const root = trimRoot(freeze(result.root, ""));
  return { ok: true, treemap: { source, root, unit: unit ?? defaultUnit, ignored: result.ignored } };
}

// src/core/waterfall.ts
var PHASES = ["blocked", "dns", "connect", "ssl", "send", "wait", "receive"];
var USAGE3 = "Waterfall needs [{name, start, duration}], a HAR (Load a .har) or Chrome trace events";
function numeric2(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function label4(value) {
  return typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";
}
function spanTone(value) {
  return value === "neutral" || value === "good" || value === "warn" || value === "bad" || value === "info" ? value : null;
}
function draft2(name, start, end, rest = {}) {
  return { name, start, end, parent: null, tone: null, detail: null, request: null, phases: [], failed: false, track: false, ...rest };
}
function buildWaterfall(source, drafts, markers, ignored, origin) {
  const zero = origin ?? (drafts.length === 0 ? 0 : Math.min(...drafts.map((item) => item.start)));
  const kids = drafts.map(() => []);
  const roots = [];
  drafts.forEach((item, index) => {
    const parent = item.parent;
    if (parent !== null && parent !== index && parent >= 0 && parent < drafts.length)
      kids[parent].push(index);
    else
      roots.push(index);
  });
  const byStart = (a, b) => drafts[a].start - drafts[b].start || drafts[b].end - drafts[a].end || a - b;
  const order = [];
  const depthOf = new Map;
  const parentOf = new Map;
  const childrenOf = new Map;
  const visit = (index, depth, parent) => {
    if (depthOf.has(index))
      return;
    depthOf.set(index, depth);
    parentOf.set(index, parent);
    childrenOf.set(index, []);
    if (parent !== null)
      childrenOf.get(parent).push(index);
    order.push(index);
    for (const child of [...kids[index]].sort(byStart))
      visit(child, depth + 1, index);
  };
  const rootOrder = (a, b) => drafts[a].track && drafts[b].track ? a - b : byStart(a, b);
  for (const root of [...roots].sort(rootOrder))
    visit(root, 0, null);
  drafts.forEach((_, index) => visit(index, 0, null));
  const position = new Map(order.map((original, at) => [original, at]));
  const spans = order.map((original, at) => {
    const item = drafts[original];
    const parent = parentOf.get(original) ?? null;
    return {
      index: at,
      name: item.name,
      start: item.start - zero,
      end: item.end - zero,
      depth: depthOf.get(original) ?? 0,
      parent: parent === null ? null : position.get(parent),
      children: childrenOf.get(original).map((child) => position.get(child)),
      tone: item.tone,
      detail: item.detail,
      request: item.request,
      phases: item.phases.map((phase) => ({ ...phase, start: phase.start - zero })),
      failed: item.failed,
      track: item.track
    };
  });
  const total = spans.reduce((latest, span) => Math.max(latest, span.end), 0);
  const { path, busy } = criticalPath(spans, total);
  return {
    source,
    spans,
    total,
    markers: markers.map((marker) => ({ ...marker, at: marker.at - zero })).filter((marker) => marker.at >= 0),
    critical: path,
    criticalMs: busy,
    ignored
  };
}
function criticalPath(spans, total) {
  const slack = total * 0.002;
  const chain = (candidates) => {
    if (candidates.length === 0)
      return [];
    let last = candidates[0];
    for (const index of candidates)
      if (spans[index].end > spans[last].end)
        last = index;
    const path = [last];
    for (let current = last;; ) {
      let previous = null;
      for (const index of candidates) {
        if (path.includes(index) || spans[index].end > spans[current].start + slack)
          continue;
        if (previous === null || spans[index].end > spans[previous].end)
          previous = index;
      }
      if (previous === null)
        break;
      path.unshift(previous);
      current = previous;
    }
    return path;
  };
  const roots = spans.filter((span) => span.parent === null).map((span) => span.index);
  const top = chain(roots);
  const path = [];
  const descend = (index) => {
    path.push(index);
    for (const child of chain(spans[index].children))
      descend(child);
  };
  for (const index of top)
    descend(index);
  let level = top;
  while (level.length === 1 && spans[level[0]].children.length > 0)
    level = chain(spans[level[0]].children);
  let busy = 0;
  let reached = Number.NEGATIVE_INFINITY;
  for (const index of level) {
    const { start, end } = spans[index];
    busy += Math.max(0, end - Math.max(start, reached));
    reached = Math.max(reached, end);
  }
  return { path, busy };
}
function readSpanList(items, unit) {
  const info = unitInfo(unit ?? "ms");
  const scale = info.kind === "time" ? info.factor * 1000 : 1;
  const drafts = [];
  const ids = new Map;
  const parentRefs = [];
  const depths = [];
  let ignored = 0;
  const add = (item, parent) => {
    const fields = objectFields(item);
    if (fields === null) {
      ignored++;
      return;
    }
    const name = label4(fields.name ?? fields.label ?? fields.title);
    const start = numeric2(fields.start ?? fields.startTime ?? fields.offset);
    const duration = numeric2(fields.duration ?? fields.dur ?? fields.time);
    const endValue = numeric2(fields.end ?? fields.endTime);
    const end = duration !== null ? (start ?? 0) + duration : endValue;
    if (name === "" || start === null || end === null || end < start) {
      ignored++;
      return;
    }
    const index = drafts.length;
    drafts.push(draft2(name, start * scale, end * scale, {
      parent,
      tone: spanTone(fields.tone),
      detail: label4(fields.detail ?? fields.note) || null,
      failed: fields.tone === "bad" || fields.error === true || fields.status === "error"
    }));
    const id = label4(fields.id);
    if (id !== "" && !ids.has(id))
      ids.set(id, index);
    if (!ids.has(name))
      ids.set(name, index);
    parentRefs.push(parent === null ? label4(fields.parent) || null : null);
    depths.push(parent === null ? numeric2(fields.depth) : null);
    if (Array.isArray(fields.children))
      for (const child of fields.children)
        add(child, index);
  };
  for (const item of items)
    add(item, null);
  const stack = [];
  const anyDepth = depths.some((depth) => depth !== null);
  drafts.forEach((item, index) => {
    const ref = parentRefs[index];
    const depth = depths[index] ?? (anyDepth && ref === null && item.parent === null ? 0 : null);
    if (ref !== null) {
      const parent = ids.get(ref);
      if (parent !== undefined && parent !== index)
        item.parent = parent;
    } else if (depth !== null && depth > 0 && item.parent === null) {
      while (stack.length > 0 && stack[stack.length - 1].depth >= depth)
        stack.pop();
      if (stack.length > 0)
        item.parent = stack[stack.length - 1].index;
    }
    if (depth !== null) {
      while (stack.length > 0 && stack[stack.length - 1].depth >= depth)
        stack.pop();
      stack.push({ index, depth });
    }
  });
  const first = drafts.length === 0 ? 0 : Math.min(...drafts.map((item) => item.start));
  const last = drafts.length === 0 ? 0 : Math.max(...drafts.map((item) => item.end));
  const origin = first < 0 || first > 10 * (last - first) ? first : 0;
  return buildWaterfall("spans", drafts, [], ignored, origin);
}
function requestLabel(url, pageHost) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "data:")
      return `data:${parsed.pathname.split(/[;,]/)[0]}`;
    const segments = parsed.pathname.split("/");
    const last = segments.pop() || (segments.length > 1 ? `${segments.pop()}/` : "");
    if (last === "")
      return `${parsed.host}/${parsed.search}`;
    const name = `${last}${parsed.search}`;
    return parsed.host === pageHost ? name : `${name} (${parsed.host})`;
  } catch {
    return url;
  }
}
function readHar(log) {
  const entries = Array.isArray(log.entries) ? log.entries : [];
  const drafts = [];
  let ignored = 0;
  let pageHost = null;
  const timed = [];
  for (const entry of entries) {
    const fields = objectFields(entry);
    const started = fields === null ? Number.NaN : Date.parse(label4(fields.startedDateTime));
    if (fields === null || Number.isNaN(started)) {
      ignored++;
      continue;
    }
    timed.push({ fields, started });
  }
  timed.sort((a, b) => a.started - b.started);
  for (const { fields, started } of timed) {
    const request = objectFields(fields.request) ?? {};
    const response = objectFields(fields.response) ?? {};
    const content = objectFields(response.content) ?? {};
    const timings = objectFields(fields.timings) ?? {};
    const url = label4(request.url);
    if (pageHost === null) {
      try {
        pageHost = new URL(url).host;
      } catch {
        pageHost = null;
      }
    }
    const status = numeric2(response.status) ?? 0;
    const failure = label4(response._failureText ?? response._error) || null;
    const raw = (name) => {
      const value = numeric2(timings[name]);
      return value === null || value < 0 ? 0 : value;
    };
    const time = numeric2(fields.time);
    const sum = PHASES.reduce((total, name) => total + raw(name), 0);
    const ssl = raw("ssl");
    const sslInConnect = time !== null && ssl > 0 && Math.abs(sum - ssl - time) < Math.abs(sum - time);
    const phaseMs = (name) => name === "connect" && sslInConnect ? Math.max(0, raw(name) - ssl) : raw(name);
    const phases = [];
    let at = started;
    for (const name of PHASES) {
      const duration = phaseMs(name);
      if (duration > 0)
        phases.push({ name, start: at, duration });
      at += duration;
    }
    const duration = time !== null && time >= 0 ? time : at - started;
    const size = numeric2(content.size);
    const transfer = numeric2(response._transferSize);
    const failed = status <= 0 || status >= 400 || failure !== null;
    drafts.push(draft2(requestLabel(url, pageHost), started, started + duration, {
      request: {
        method: label4(request.method) || "GET",
        url,
        status,
        statusText: label4(response.statusText),
        mime: label4(content.mimeType) || null,
        size: size !== null && size >= 0 ? size : null,
        transfer: transfer !== null && transfer >= 0 ? transfer : null,
        failure,
        type: label4(fields._resourceType) || null
      },
      phases,
      failed,
      tone: failed ? "bad" : null
    }));
  }
  const page = Array.isArray(log.pages) ? objectFields(log.pages[0]) : null;
  const pageStart = page === null ? Number.NaN : Date.parse(label4(page.startedDateTime));
  const origin = Number.isNaN(pageStart) ? undefined : Math.min(pageStart, ...drafts.map((item) => item.start));
  const markers = [];
  const pageTimings = objectFields(page?.pageTimings);
  if (!Number.isNaN(pageStart) && pageTimings !== null) {
    const contentLoad = numeric2(pageTimings.onContentLoad);
    const load = numeric2(pageTimings.onLoad);
    if (contentLoad !== null && contentLoad >= 0)
      markers.push({ label: "DOMContentLoaded", at: pageStart + contentLoad });
    if (load !== null && load >= 0)
      markers.push({ label: "Load", at: pageStart + load });
  }
  return buildWaterfall("har", drafts, markers, ignored, origin);
}
function readTrace(events) {
  const threadNames = new Map;
  const tracks = new Map;
  const open = new Map;
  let ignored = 0;
  const push = (key, item) => {
    const list = tracks.get(key);
    if (list === undefined)
      tracks.set(key, [item]);
    else
      list.push(item);
  };
  const detailOf = (fields) => {
    const args = objectFields(fields.args);
    const data = objectFields(args?.data);
    const category = label4(fields.cat);
    const parts = [/devtools\.timeline|disabled-by-default/.test(category) ? "" : category];
    if (data !== null) {
      const fn = label4(data.functionName);
      const url = label4(data.url);
      if (fn !== "")
        parts.push(fn);
      if (url !== "")
        parts.push(url);
    }
    const text = parts.filter((part) => part !== "").join(" · ");
    return text === "" ? null : text;
  };
  for (const event of events) {
    const fields = objectFields(event);
    if (fields === null) {
      ignored++;
      continue;
    }
    const key = `${label4(fields.pid)}:${label4(fields.tid)}`;
    const ph = label4(fields.ph);
    const ts = numeric2(fields.ts);
    if (ph === "M") {
      const args = objectFields(fields.args);
      if (fields.name === "thread_name" && args !== null)
        threadNames.set(key, label4(args.name));
      continue;
    }
    if (ts === null) {
      if (ph === "X" || ph === "B" || ph === "E")
        ignored++;
      continue;
    }
    const name = label4(fields.name) || "(unnamed)";
    if (ph === "X") {
      const dur = numeric2(fields.dur) ?? 0;
      push(key, draft2(name, ts / 1000, (ts + Math.max(0, dur)) / 1000, { detail: detailOf(fields) }));
    } else if (ph === "B") {
      const stack = open.get(key) ?? [];
      stack.push({ name, ts, fields });
      open.set(key, stack);
    } else if (ph === "E") {
      const begun = open.get(key)?.pop();
      if (begun === undefined)
        ignored++;
      else
        push(key, draft2(begun.name, begun.ts / 1000, ts / 1000, { detail: detailOf(begun.fields) }));
    }
  }
  for (const stack of open.values())
    ignored += stack.length;
  const main = (key) => /^(?:CrRendererMain|CrBrowserMain|main|main thread)$/i.test(threadNames.get(key) ?? "") ? 0 : 1;
  const ordered = [...tracks.entries()].sort((a, b) => main(a[0]) - main(b[0]) || b[1].length - a[1].length);
  const drafts = [];
  const seen = new Map;
  for (const [key, list] of ordered) {
    list.sort((a, b) => a.start - b.start || b.end - a.end);
    let trackIndex = null;
    if (ordered.length > 1) {
      trackIndex = drafts.length;
      const start = Math.min(...list.map((item) => item.start));
      const end = Math.max(...list.map((item) => item.end));
      const base = threadNames.get(key) || `Thread ${key}`;
      const nth = (seen.get(base) ?? 0) + 1;
      seen.set(base, nth);
      drafts.push(draft2(nth === 1 ? base : `${base} #${nth}`, start, end, { track: true, detail: `${list.length} ${list.length === 1 ? "event" : "events"}` }));
    }
    const stack = [];
    for (const item of list) {
      while (stack.length > 0 && drafts[stack[stack.length - 1]].end <= item.start)
        stack.pop();
      while (stack.length > 0 && item.end > drafts[stack[stack.length - 1]].end + 0.000000001)
        stack.pop();
      item.parent = stack.length > 0 ? stack[stack.length - 1] : trackIndex;
      stack.push(drafts.length);
      drafts.push(item);
    }
  }
  return buildWaterfall("trace", drafts, [], ignored);
}
function readWaterfall(value, unit) {
  if (value === undefined || value === null)
    return { ok: false, error: USAGE3 };
  let waterfall = null;
  const fields = objectFields(value);
  if (fields !== null) {
    const log = objectFields(fields.log);
    const entries = fields.entries;
    if (log !== null && Array.isArray(log.entries))
      waterfall = readHar(log);
    else if (Array.isArray(entries) && entries.some((entry) => objectFields(entry)?.startedDateTime !== undefined))
      waterfall = readHar(fields);
    else if (Array.isArray(fields.traceEvents))
      waterfall = readTrace(fields.traceEvents);
    else if (Array.isArray(fields.spans))
      waterfall = readSpanList(fields.spans, unit);
  } else if (Array.isArray(value)) {
    const trace = value.some((item) => {
      const event = objectFields(item);
      return event !== null && typeof event.ph === "string" && event.ts !== undefined;
    });
    waterfall = trace ? readTrace(value) : readSpanList(value, unit);
  }
  if (waterfall === null)
    return { ok: false, error: USAGE3 };
  return { ok: true, waterfall };
}

// src/core/fields.ts
function fieldsOf(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  if ("kind" in value && (value.kind === "node" || value.kind === "action" || value.kind === "binding"))
    return null;
  return value;
}
function str3(value) {
  if (typeof value === "string")
    return value.trim() === "" ? null : value;
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  return null;
}
function num2(value) {
  if (typeof value === "number" && Number.isFinite(value))
    return value;
  if (typeof value === "string" && /^\s*-?\d+(\.\d+)?\s*$/.test(value))
    return Number(value);
  return null;
}
function positiveInteger(value) {
  const n = num2(value);
  return n !== null && Number.isSafeInteger(n) && n > 0 ? n : null;
}
function count(value) {
  const n = num2(value);
  return n !== null && Number.isSafeInteger(n) && n >= 0 ? n : null;
}
function listOf(value) {
  return Array.isArray(value) ? value : [];
}
function plainLines(text) {
  return text.replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, "").split(/\r?\n/);
}
function reportPath(raw) {
  let path = raw.trim();
  if (path.startsWith("file://")) {
    path = path.slice(7);
    try {
      path = decodeURIComponent(path);
    } catch {}
    if (/^\/[A-Za-z]:\//.test(path))
      path = path.slice(1);
  }
  if (/^[A-Za-z]:\\/.test(path) || path.includes("\\") && !path.includes("/"))
    path = path.replace(/\\/g, "/");
  return path;
}

// src/core/coverage.ts
var SHAPE_HINT = "Coverage needs coverage-summary.json, lcov.info, coverage.py JSON or Go coverage.out";
function percent(ratio) {
  return ratio === null || ratio.total === 0 ? null : ratio.covered / ratio.total * 100;
}
function headline(metrics, unit) {
  return unit === "lines" ? metrics.lines ?? metrics.statements : metrics.statements ?? metrics.lines;
}
function coverageTone(value) {
  return value >= 80 ? "good" : value >= 60 ? "warn" : "bad";
}
function formatPercent2(value) {
  const rounded = Math.min(Math.max(Math.round(value * 10) / 10, value > 0 ? 0.1 : 0), value < 100 ? 99.9 : 100);
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}
function sum(ratios) {
  let covered = 0;
  let total = 0;
  let any = false;
  for (const ratio of ratios) {
    if (ratio === null)
      continue;
    any = true;
    covered += ratio.covered;
    total += ratio.total;
  }
  return any ? { covered, total } : null;
}
function totals(files) {
  return {
    lines: sum(files.map((file) => file.lines)),
    statements: sum(files.map((file) => file.statements)),
    branches: sum(files.map((file) => file.branches)),
    functions: sum(files.map((file) => file.functions))
  };
}
function uncoveredRanges(hits) {
  const lines = [...hits.keys()].sort((a, b) => a - b);
  const ranges = [];
  let open = null;
  for (const line of lines) {
    if (hits.get(line)) {
      if (open !== null)
        ranges.push(open);
      open = null;
    } else if (open === null)
      open = { start: line, end: line, missed: [line] };
    else {
      open.end = line;
      open.missed.push(line);
    }
  }
  if (open !== null)
    ranges.push(open);
  return ranges;
}
function istanbulRatio(value) {
  const fields = fieldsOf(value);
  const total = count(fields?.total);
  const covered = count(fields?.covered);
  return total === null || covered === null ? null : { covered: Math.min(covered, total), total };
}
function istanbulMetrics(fields) {
  return {
    lines: istanbulRatio(fields.lines),
    statements: istanbulRatio(fields.statements),
    branches: istanbulRatio(fields.branches),
    functions: istanbulRatio(fields.functions)
  };
}
function isIstanbulSummary(object) {
  const total = fieldsOf(object.total);
  return total !== null && (istanbulRatio(total.lines) !== null || istanbulRatio(total.statements) !== null);
}
function fromIstanbul(object) {
  const files = [];
  for (const [path, value] of Object.entries(object)) {
    const fields = fieldsOf(value);
    if (path === "total" || fields === null)
      continue;
    const metrics = istanbulMetrics(fields);
    const lines = metrics.lines ?? metrics.statements;
    files.push({ path: reportPath(path), ...metrics, missed: lines === null ? 0 : lines.total - lines.covered, uncovered: null });
  }
  return { format: "istanbul", unit: "lines", total: istanbulMetrics(fieldsOf(object.total)), files };
}
function isLcov(text) {
  return /^SF:/m.test(text) && /^end_of_record/m.test(text);
}
function fromLcov(text) {
  const files = [];
  let path = null;
  let hits = new Map;
  let found = { LF: null, LH: null, FNF: null, FNH: null, BRF: null, BRH: null };
  let functionHits = new Map;
  let branches = { total: 0, covered: 0 };
  const ratio = (covered, total) => total === null ? null : { covered: Math.min(covered ?? 0, total), total };
  for (const raw of plainLines(text)) {
    const line = raw.trim();
    const colon = line.indexOf(":");
    const tag = colon === -1 ? line : line.slice(0, colon);
    const rest = colon === -1 ? "" : line.slice(colon + 1);
    switch (tag) {
      case "SF":
        path = reportPath(rest);
        hits = new Map;
        found = { LF: null, LH: null, FNF: null, FNH: null, BRF: null, BRH: null };
        functionHits = new Map;
        branches = { total: 0, covered: 0 };
        break;
      case "DA": {
        const [lineText, hitText] = rest.split(",");
        const number = positiveInteger(lineText);
        if (number !== null)
          hits.set(number, (hits.get(number) ?? false) || Number(hitText) > 0);
        break;
      }
      case "FNDA": {
        const comma = rest.indexOf(",");
        const name = rest.slice(comma + 1);
        functionHits.set(name, (functionHits.get(name) ?? false) || Number(rest.slice(0, comma)) > 0);
        break;
      }
      case "BRDA": {
        const taken = rest.split(",")[3];
        branches.total++;
        if (taken !== undefined && taken !== "-" && Number(taken) > 0)
          branches.covered++;
        break;
      }
      case "LF":
      case "LH":
      case "FNF":
      case "FNH":
      case "BRF":
      case "BRH":
        found[tag] = count(rest);
        break;
      case "end_of_record": {
        if (path === null)
          break;
        let covered = 0;
        for (const ran of hits.values())
          if (ran)
            covered++;
        const lines = hits.size > 0 ? { covered, total: hits.size } : ratio(found.LH, found.LF);
        let functionsCovered = 0;
        for (const ran of functionHits.values())
          if (ran)
            functionsCovered++;
        files.push({
          path,
          lines,
          statements: null,
          branches: found.BRF !== null ? ratio(found.BRH, found.BRF) : branches.total > 0 ? branches : null,
          functions: found.FNF !== null ? ratio(found.FNH, found.FNF) : functionHits.size > 0 ? { covered: functionsCovered, total: functionHits.size } : null,
          missed: lines === null ? 0 : lines.total - lines.covered,
          uncovered: hits.size > 0 ? uncoveredRanges(hits) : null
        });
        path = null;
        break;
      }
    }
  }
  return { format: "lcov", unit: "lines", total: totals(files), files };
}
function isCoveragePy(object) {
  const files = fieldsOf(object.files);
  if (files === null)
    return false;
  const first = fieldsOf(Object.values(files)[0]);
  return first === null ? fieldsOf(object.totals) !== null : fieldsOf(first.summary) !== null || Array.isArray(first.missing_lines);
}
function pyMetrics(summary) {
  const statements = count(summary?.num_statements);
  const covered = count(summary?.covered_lines);
  const branchTotal = count(summary?.num_branches);
  const branchCovered = count(summary?.covered_branches);
  return {
    lines: statements === null || covered === null ? null : { covered: Math.min(covered, statements), total: statements },
    statements: null,
    branches: branchTotal === null || branchCovered === null ? null : { covered: Math.min(branchCovered, branchTotal), total: branchTotal },
    functions: null
  };
}
function fromCoveragePy(object) {
  const files = [];
  for (const [path, value] of Object.entries(fieldsOf(object.files) ?? {})) {
    const fields = fieldsOf(value);
    if (fields === null)
      continue;
    const hits = new Map;
    for (const line of listOf(fields.executed_lines)) {
      const number = positiveInteger(line);
      if (number !== null)
        hits.set(number, true);
    }
    for (const line of listOf(fields.missing_lines)) {
      const number = positiveInteger(line);
      if (number !== null && !hits.has(number))
        hits.set(number, false);
    }
    let metrics = pyMetrics(fieldsOf(fields.summary));
    if (metrics.lines === null && hits.size > 0) {
      let covered = 0;
      for (const ran of hits.values())
        if (ran)
          covered++;
      metrics = { ...metrics, lines: { covered, total: hits.size } };
    }
    const lines = metrics.lines;
    files.push({
      path: reportPath(path),
      ...metrics,
      missed: lines === null ? 0 : lines.total - lines.covered,
      uncovered: Array.isArray(fields.missing_lines) ? uncoveredRanges(hits) : null
    });
  }
  const given = fieldsOf(object.totals);
  return { format: "coverage.py", unit: "lines", total: given === null ? totals(files) : pyMetrics(given), files };
}
var GO_BLOCK = /^(.+):(\d+)\.(\d+),(\d+)\.(\d+) (\d+) (\d+)$/;
function isGoProfile(text) {
  return /^mode: (?:set|count|atomic)\s*$/m.test(text);
}
function fromGo(text) {
  const blocks = new Map;
  for (const raw of plainLines(text)) {
    const match = GO_BLOCK.exec(raw.trim());
    if (match === null)
      continue;
    const [, file, startLine, startColumn, endLine, endColumn, statements, hits] = match;
    const key = `${file}:${startLine}.${startColumn},${endLine}.${endColumn}`;
    const ran = Number(hits) > 0;
    const known = blocks.get(key);
    if (known !== undefined)
      known.ran ||= ran;
    else
      blocks.set(key, { file, startLine: Number(startLine), endLine: Number(endLine), statements: Number(statements), ran });
  }
  const byFile = new Map;
  for (const block of blocks.values()) {
    let file = byFile.get(block.file);
    if (file === undefined)
      byFile.set(block.file, file = { covered: 0, total: 0, ranLines: new Set, missedLines: new Set });
    file.total += block.statements;
    if (block.ran)
      file.covered += block.statements;
    const lines = block.ran ? file.ranLines : file.missedLines;
    for (let line = block.startLine;line <= block.endLine; line++)
      lines.add(line);
  }
  const files = [...byFile].map(([path, file]) => {
    const hits = new Map;
    for (const line of file.ranLines)
      hits.set(line, true);
    for (const line of file.missedLines)
      if (!hits.has(line))
        hits.set(line, false);
    return {
      path,
      lines: null,
      statements: { covered: file.covered, total: file.total },
      branches: null,
      functions: null,
      missed: file.total - file.covered,
      uncovered: uncoveredRanges(hits)
    };
  });
  return { format: "go", unit: "statements", total: totals(files), files };
}
function readCoverage(value) {
  if (typeof value === "string") {
    if (isGoProfile(value))
      return { ok: true, report: fromGo(value) };
    if (isLcov(value))
      return { ok: true, report: fromLcov(value) };
    return { ok: false, error: `${SHAPE_HINT}; this text is neither lcov (SF:… end_of_record) nor a Go profile (mode: …)` };
  }
  const object = fieldsOf(value);
  if (object === null)
    return { ok: false, error: SHAPE_HINT };
  if (isIstanbulSummary(object))
    return { ok: true, report: fromIstanbul(object) };
  if (isCoveragePy(object))
    return { ok: true, report: fromCoveragePy(object) };
  return { ok: false, error: SHAPE_HINT };
}
function mostUncovered(files, unit) {
  return [...files].sort((a, b) => {
    if (b.missed !== a.missed)
      return b.missed - a.missed;
    const pa = percent(headline(a, unit)) ?? 100;
    const pb = percent(headline(b, unit)) ?? 100;
    return pa - pb || a.path.localeCompare(b.path);
  });
}
function rangeLabel(range) {
  return range.start === range.end ? String(range.start) : `${range.start}–${range.end}`;
}

// src/core/findings.ts
var SEVERITIES = ["critical", "high", "medium", "low", "info"];
var LINT_LABELS = { critical: "fatal", high: "error", medium: "warning", low: "note", info: "info" };
var PRIORITY_LABELS = { critical: "P0", high: "P1", medium: "P2", low: "P3", info: "P4" };
function severityLabel(severity, scale) {
  return scale === "lint" ? LINT_LABELS[severity] : scale === "priority" ? PRIORITY_LABELS[severity] : severity;
}
function severityCount(severity, scale, n) {
  const label = severityLabel(severity, scale);
  const plural = n !== 1 && scale === "lint" && severity !== "info";
  return `${n} ${label}${plural ? "s" : ""}`;
}
var STATUSES = ["open", "deferred", "fixed", "confirmed", "rejected", "wontfix"];
var SHAPE_HINT2 = "Findings needs a list of {severity, title}, ESLint or Ruff JSON, SARIF, or tsc --pretty false output";
var SEVERITY_WORDS = {
  critical: "critical",
  fatal: "critical",
  blocker: "critical",
  high: "high",
  error: "high",
  err: "high",
  major: "high",
  severe: "high",
  medium: "medium",
  moderate: "medium",
  warning: "medium",
  warn: "medium",
  low: "low",
  minor: "low",
  note: "low",
  hint: "low",
  advice: "low",
  style: "low",
  info: "info",
  information: "info",
  informational: "info",
  none: "info",
  suggestion: "info",
  p0: "critical",
  p1: "high",
  p2: "medium",
  p3: "low",
  p4: "info"
};
var RISK_WORDS = {
  critical: true,
  high: true,
  medium: true,
  low: true,
  moderate: true,
  major: true,
  minor: true,
  blocker: true,
  severe: true
};
function severityOf(value) {
  if (typeof value === "number")
    return value >= 2 ? "high" : value === 1 ? "medium" : null;
  const word = str3(value)?.trim().toLowerCase();
  return word === undefined ? null : SEVERITY_WORDS[word] ?? null;
}
var STATUS_WORDS2 = {
  open: "open",
  new: "open",
  todo: "open",
  reopened: "open",
  unresolved: "open",
  "in-progress": "open",
  wip: "open",
  pending: "open",
  fixed: "fixed",
  resolved: "fixed",
  addressed: "fixed",
  done: "fixed",
  "owner-fixed": "fixed",
  "fixed-unconfirmed": "fixed",
  "awaiting-confirmation": "fixed",
  confirmed: "confirmed",
  verified: "confirmed",
  "fix-confirmed": "confirmed",
  closed: "confirmed",
  rejected: "rejected",
  disputed: "rejected",
  invalid: "rejected",
  "not-a-bug": "rejected",
  "false-positive": "rejected",
  deferred: "deferred",
  shared: "deferred",
  "out-of-scope": "deferred",
  "handed-off": "deferred",
  wontfix: "wontfix",
  "wont-fix": "wontfix",
  "accepted-risk": "wontfix",
  ignored: "wontfix"
};
function statusOf(value) {
  const word = str3(value)?.trim().toLowerCase().replace(/['’]/g, "").replace(/[\s_]+/g, "-");
  return word === undefined ? null : STATUS_WORDS2[word] ?? "open";
}
function securitySeverity(score) {
  if (score >= 9)
    return "critical";
  if (score >= 7)
    return "high";
  if (score >= 4)
    return "medium";
  return score > 0 ? "low" : "info";
}
function finding(fields) {
  return {
    file: null,
    line: null,
    column: null,
    endLine: null,
    endColumn: null,
    detail: null,
    detailIsText: false,
    fix: null,
    fixNote: null,
    rule: null,
    url: null,
    snippet: null,
    evidence: null,
    id: null,
    status: null,
    owner: null,
    by: null,
    round: null,
    revision: null,
    note: null,
    ...fields
  };
}
function looksLikePatch(text) {
  return /^@@ -\d/m.test(text) || /^--- /m.test(text) && /^\+\+\+ /m.test(text) || /^diff --git /m.test(text);
}
function splitLocation(raw) {
  const match = /^(.+?)(?::(\d+)(?::(\d+))?|\((\d+),(\d+)\))$/.exec(raw.trim());
  if (match === null || /^[A-Za-z]$/.test(match[1]))
    return { file: raw.trim(), line: null, column: null };
  const line = Number(match[2] ?? match[4]);
  const column = match[3] ?? match[5];
  return { file: match[1], line, column: column === undefined ? null : Number(column) };
}
function scaleWord2(word) {
  const key = word?.trim().toLowerCase() ?? "";
  if (/^p[0-4]$/.test(key))
    return "priority";
  return Object.hasOwn(RISK_WORDS, key) ? "risk" : null;
}
function listFinding(item) {
  const fields = fieldsOf(item);
  if (fields === null) {
    const title = str3(item);
    return title === null ? null : { finding: finding({ severity: "medium", title: title.trim() }), scale: null };
  }
  const title = str3(fields.title) ?? str3(fields.issue) ?? str3(fields.message) ?? str3(fields.name) ?? str3(fields.summary);
  if (title === null)
    return null;
  const word = str3(fields.severity) ?? str3(fields.level) ?? str3(fields.priority);
  const severity = severityOf(fields.severity ?? fields.level ?? fields.priority) ?? "medium";
  const where = str3(fields.file) ?? str3(fields.path) ?? str3(fields.filename) ?? str3(fields.location);
  const located = where === null ? null : splitLocation(where);
  const fixText = str3(fields.fix) ?? str3(fields.suggestion);
  const patch = fixText !== null && looksLikePatch(fixText);
  const proposal = fixText !== null && !patch && (fields.issue !== undefined || fields.area !== undefined);
  return {
    finding: finding({
      severity,
      title: title.trim(),
      file: located === null ? null : reportPath(located.file),
      line: positiveInteger(fields.line) ?? located?.line ?? null,
      column: positiveInteger(fields.column ?? fields.col) ?? located?.column ?? null,
      endLine: positiveInteger(fields.endLine),
      endColumn: positiveInteger(fields.endColumn),
      detail: str3(fields.detail) ?? str3(fields.description) ?? str3(fields.body),
      fix: fixText === null ? null : proposal ? { kind: "proposal", text: fixText.trim() } : patch ? { kind: "patch", patch: fixText } : { kind: "code", code: fixText },
      rule: str3(fields.rule) ?? str3(fields.area) ?? str3(fields.category) ?? str3(fields.ruleId) ?? str3(fields.check) ?? str3(fields.code),
      url: str3(fields.url) ?? str3(fields.link) ?? str3(fields.docs),
      evidence: str3(fields.evidence),
      id: str3(fields.id),
      status: statusOf(fields.status ?? fields.state),
      owner: str3(fields.owner) ?? str3(fields.assignee),
      by: str3(fields.by) ?? str3(fields.confirmedBy) ?? str3(fields.verifiedBy) ?? str3(fields.reviewer),
      round: str3(fields.round),
      revision: str3(fields.revision) ?? str3(fields.commit) ?? str3(fields.fixedIn) ?? str3(fields.sha),
      note: str3(fields.note) ?? str3(fields.resolution) ?? str3(fields.reason) ?? str3(fields.counterEvidence)
    }),
    scale: scaleWord2(word)
  };
}
function fromList(items) {
  const findings = [];
  let ignored = 0;
  let scale = "lint";
  for (const item of items) {
    const read = listFinding(item);
    if (read === null) {
      ignored++;
      continue;
    }
    findings.push(read.finding);
    if (read.scale === "priority" || read.scale === "risk" && scale === "lint")
      scale = read.scale;
  }
  return { tool: null, scale, findings, ignored };
}
function eslintRuleUrl(rule) {
  if (/^[a-z-]+$/.test(rule))
    return `https://eslint.org/docs/latest/rules/${rule}`;
  const scoped = /^(@[\w-]+(?:\/[\w-]+)?|[\w-]+)\/([\w-]+)$/.exec(rule);
  if (scoped === null)
    return null;
  const [, plugin, name] = scoped;
  switch (plugin) {
    case "@typescript-eslint":
      return `https://typescript-eslint.io/rules/${name}`;
    case "@stylistic":
      return `https://eslint.style/rules/${name}`;
    case "react-hooks":
      return `https://react.dev/reference/eslint-plugin-react-hooks/lints/${name}`;
    case "react":
      return `https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/${name}.md`;
    case "import":
      return `https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/${name}.md`;
    case "jsx-a11y":
      return `https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/${name}.md`;
    case "unicorn":
      return `https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/${name}.md`;
    default:
      return null;
  }
}
function isEslintResults(value) {
  if (!Array.isArray(value))
    return false;
  const first = fieldsOf(value[0]);
  return first !== null && typeof first.filePath === "string" && Array.isArray(first.messages);
}
function eslintEdit(fix) {
  const range = listOf(fix?.range);
  const start = count(range[0]);
  const end = count(range[1]);
  const text = fix?.text;
  if (start === null || end === null || end < start || typeof text !== "string")
    return null;
  return { start: { offset: start }, end: { offset: end }, text };
}
function fromEslint(results, docs) {
  const findings = [];
  for (const result of results) {
    const file = fieldsOf(result);
    const path = str3(file?.filePath);
    if (file === null || path === null)
      continue;
    const source = typeof file.source === "string" ? file.source : null;
    for (const raw of listOf(file.messages)) {
      const message = fieldsOf(raw);
      const title = str3(message?.message);
      if (message === null || title === null)
        continue;
      const rule = str3(message.ruleId);
      const fatal = message.fatal === true;
      let edit = eslintEdit(fieldsOf(message.fix));
      let fixNote = null;
      if (edit === null) {
        const suggestion = fieldsOf(listOf(message.suggestions)[0]);
        edit = eslintEdit(fieldsOf(suggestion?.fix));
        if (edit !== null)
          fixNote = str3(suggestion?.desc);
      }
      const shown = path.replace(/\\/g, "/");
      const fix = edit === null ? null : source !== null ? patchFix(source, shown, [edit]) : { kind: "edits", edits: [edit] };
      const meta = rule === null ? null : fieldsOf(docs?.[rule]);
      findings.push(finding({
        severity: fatal ? "high" : severityOf(message.severity) ?? "medium",
        title: title.trim(),
        file: reportPath(path),
        line: positiveInteger(message.line),
        column: positiveInteger(message.column),
        endLine: positiveInteger(message.endLine),
        endColumn: positiveInteger(message.endColumn),
        detail: str3(fieldsOf(meta?.docs)?.description),
        fix,
        fixNote,
        rule,
        url: str3(fieldsOf(meta?.docs)?.url) ?? (rule === null ? null : eslintRuleUrl(rule))
      }));
    }
  }
  return { tool: "ESLint", scale: "lint", findings, ignored: 0 };
}
function patchFix(source, path, edits) {
  const patch = editsPatch(source, path, edits);
  return patch === null ? { kind: "edits", edits } : { kind: "patch", patch };
}
function sarifText(message, rule) {
  if (message === null)
    return null;
  let text = str3(message.text) ?? str3(message.markdown);
  const id = str3(message.id);
  if (text === null && id !== null)
    text = str3(fieldsOf(fieldsOf(rule?.messageStrings)?.[id])?.text);
  if (text === null)
    return null;
  const args = listOf(message.arguments);
  return text.replace(/\{(\d+)\}/g, (whole, index) => str3(args[Number(index)]) ?? whole).replace(/\[([^\]]+)\]\(\d+\)/g, "$1");
}
function sarifUri(location, run) {
  if (location === null)
    return null;
  let uri = str3(location.uri);
  const index = count(location.index);
  if (uri === null && index !== null) {
    uri = str3(fieldsOf(fieldsOf(listOf(run.artifacts)[index])?.location)?.uri);
  }
  if (uri === null)
    return null;
  const base = str3(location.uriBaseId);
  const baseUri = base === null ? null : str3(fieldsOf(fieldsOf(run.originalUriBaseIds)?.[base])?.uri);
  if (baseUri !== null && baseUri.startsWith("file://") && !/^[a-z]+:/i.test(uri)) {
    uri = `${baseUri.endsWith("/") ? baseUri : `${baseUri}/`}${uri}`;
  }
  return reportPath(uri.startsWith("file://") ? uri : safeDecode(uri));
}
function safeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
function sarifRange(region) {
  if (region === null)
    return null;
  const startLine = positiveInteger(region.startLine);
  if (startLine !== null) {
    const startColumn = positiveInteger(region.startColumn) ?? 1;
    const endLine = positiveInteger(region.endLine) ?? startLine;
    const endColumn = positiveInteger(region.endColumn);
    return {
      start: { line: startLine, column: startColumn },
      end: endColumn === null ? { line: endLine + 1, column: 1 } : { line: endLine, column: endColumn }
    };
  }
  const offset = count(region.charOffset);
  if (offset === null)
    return null;
  return { start: { offset }, end: { offset: offset + (count(region.charLength) ?? 0) } };
}
function sarifFix(fixes) {
  const first = fieldsOf(listOf(fixes)[0]);
  if (first === null)
    return { fix: null, note: null };
  const edits = [];
  for (const raw of listOf(fieldsOf(listOf(first.artifactChanges)[0])?.replacements)) {
    const replacement = fieldsOf(raw);
    const range = sarifRange(fieldsOf(replacement?.deletedRegion));
    if (range === null)
      continue;
    const inserted = fieldsOf(replacement?.insertedContent)?.text;
    edits.push({ ...range, text: typeof inserted === "string" ? inserted : "" });
  }
  return { fix: edits.length === 0 ? null : { kind: "edits", edits }, note: sarifText(fieldsOf(first.description), null) };
}
function fromSarif(log) {
  const findings = [];
  const tools = new Set;
  let risk = false;
  for (const rawRun of listOf(log.runs)) {
    const run = fieldsOf(rawRun);
    if (run === null)
      continue;
    const driver = fieldsOf(fieldsOf(run.tool)?.driver);
    const name = str3(driver?.name);
    if (name !== null)
      tools.add(name);
    const rules = listOf(driver?.rules).map(fieldsOf);
    const byId = new Map;
    for (const rule of rules) {
      const id = str3(rule?.id);
      if (rule !== null && id !== null)
        byId.set(id, rule);
    }
    for (const rawResult of listOf(run.results)) {
      const result = fieldsOf(rawResult);
      if (result === null)
        continue;
      const kind = str3(result.kind) ?? "fail";
      if (kind === "pass" || kind === "notApplicable")
        continue;
      if (listOf(result.suppressions).length > 0)
        continue;
      const ruleId = str3(result.ruleId) ?? str3(fieldsOf(result.rule)?.id);
      const ruleIndex = count(result.ruleIndex) ?? count(fieldsOf(result.rule)?.index);
      const rule = (ruleId === null ? null : byId.get(ruleId)) ?? (ruleIndex === null ? null : rules[ruleIndex]) ?? null;
      const text = sarifText(fieldsOf(result.message), rule);
      const shortDescription = str3(fieldsOf(rule?.shortDescription)?.text);
      const fullTitle = text ?? shortDescription ?? ruleId;
      if (fullTitle === null)
        continue;
      const [titleLine, ...rest] = fullTitle.trim().split(`
`);
      const scoreText = str3(fieldsOf(result.properties)?.["security-severity"]) ?? str3(fieldsOf(rule?.properties)?.["security-severity"]);
      const score = scoreText === null ? null : Number(scoreText);
      const level = str3(result.level) ?? str3(fieldsOf(rule?.defaultConfiguration)?.level) ?? (kind === "informational" ? "note" : "warning");
      let severity = severityOf(level) ?? "medium";
      if (score !== null && Number.isFinite(score)) {
        severity = securitySeverity(score);
        risk = true;
      }
      const physical = fieldsOf(fieldsOf(listOf(result.locations)[0])?.physicalLocation);
      const region = fieldsOf(physical?.region);
      const help = str3(fieldsOf(rule?.help)?.markdown) ?? str3(fieldsOf(rule?.help)?.text) ?? str3(fieldsOf(rule?.fullDescription)?.text);
      const restText = rest.join(`
`).trim();
      const detail = [restText, help !== null && help.trim() !== titleLine.trim() ? help.trim() : ""].filter((part) => part !== "").join(`

`);
      const { fix, note } = sarifFix(result.fixes);
      findings.push(finding({
        severity,
        title: titleLine.trim(),
        file: sarifUri(fieldsOf(physical?.artifactLocation), run),
        line: positiveInteger(region?.startLine),
        column: positiveInteger(region?.startColumn),
        endLine: positiveInteger(region?.endLine),
        endColumn: positiveInteger(region?.endColumn),
        detail: detail === "" ? null : detail,
        fix,
        fixNote: note,
        rule: ruleId ?? str3(rule?.id),
        url: str3(rule?.helpUri),
        snippet: str3(fieldsOf(region?.snippet)?.text)
      }));
    }
  }
  return { tool: tools.size === 0 ? "SARIF" : [...tools].join(", "), scale: risk ? "risk" : "lint", findings, ignored: 0 };
}
var TSC_LOCATED = /^(.+?)(?:\((\d+),(\d+)\): | ?:(\d+):(\d+) - )(error|warning|message) (TS\d+): ?(.*)$/;
var TSC_GLOBAL = /^(error|warning|message) (TS\d+): ?(.*)$/;
var TSC_NOISE = /^\s*\d+\s{2,}|^\s*~+\s*$|^Found \d+ errors?\b|^\s*$/;
function isTscText(text) {
  if (text.trim() === "")
    return true;
  return plainLines(text).some((line) => TSC_LOCATED.test(line) || TSC_GLOBAL.test(line));
}
function fromTsc(text) {
  const findings = [];
  let current = null;
  const flush = () => {
    if (current === null)
      return;
    const detail = current.detail.join(`
`).trimEnd();
    findings.push(detail === "" ? current.finding : { ...current.finding, detail, detailIsText: true });
    current = null;
  };
  for (const line of plainLines(text)) {
    const located = TSC_LOCATED.exec(line);
    const global = located === null ? TSC_GLOBAL.exec(line) : null;
    if (located !== null) {
      flush();
      current = {
        finding: finding({
          severity: severityOf(located[6]) ?? "high",
          title: located[8].trim(),
          file: reportPath(located[1].trim()),
          line: Number(located[2] ?? located[4]),
          column: Number(located[3] ?? located[5]),
          rule: located[7]
        }),
        detail: []
      };
    } else if (global !== null) {
      flush();
      current = { finding: finding({ severity: severityOf(global[1]) ?? "high", title: global[3].trim(), rule: global[2] }), detail: [] };
    } else if (current !== null && /^\s/.test(line) && !TSC_NOISE.test(line)) {
      current.detail.push(line.replace(/^ {2}/, ""));
    }
  }
  flush();
  return { tool: "tsc", scale: "lint", findings, ignored: 0 };
}
function isRuff(value) {
  const first = fieldsOf(value[0]);
  return first !== null && typeof first.filename === "string" && fieldsOf(first.location) !== null && "code" in first;
}
function ruffPosition(value) {
  const location = fieldsOf(value);
  const line = positiveInteger(location?.row);
  const column = positiveInteger(location?.column);
  return line === null || column === null ? null : { line, column };
}
function fromRuff(items) {
  const findings = [];
  for (const raw of items) {
    const item = fieldsOf(raw);
    const title = str3(item?.message);
    if (item === null || title === null)
      continue;
    const start = fieldsOf(item.location);
    const end = fieldsOf(item.end_location);
    const fixFields = fieldsOf(item.fix);
    const edits = [];
    for (const rawEdit of listOf(fixFields?.edits)) {
      const edit = fieldsOf(rawEdit);
      const from = ruffPosition(edit?.location);
      const to = ruffPosition(edit?.end_location);
      if (from !== null && to !== null)
        edits.push({ start: from, end: to, text: typeof edit?.content === "string" ? edit.content : "" });
    }
    const code = str3(item.code);
    findings.push(finding({
      severity: severityOf(item.severity) ?? "high",
      title: title.trim(),
      file: reportPath(str3(item.filename)),
      line: positiveInteger(start?.row),
      column: positiveInteger(start?.column),
      endLine: positiveInteger(end?.row),
      endColumn: positiveInteger(end?.column),
      fix: edits.length === 0 ? null : { kind: "edits", edits },
      fixNote: str3(fixFields?.message),
      rule: code,
      url: str3(item.url)
    }));
  }
  return { tool: "Ruff", scale: "lint", findings, ignored: 0 };
}
function fromOxlint(diagnostics) {
  const findings = [];
  for (const raw of diagnostics) {
    const item = fieldsOf(raw);
    const title = str3(item?.message);
    if (item === null || title === null)
      continue;
    const span = fieldsOf(fieldsOf(listOf(item.labels)[0])?.span);
    const line = positiveInteger(span?.line);
    const column = positiveInteger(span?.column);
    const length = count(span?.length);
    const help = str3(item.help);
    findings.push(finding({
      severity: severityOf(item.severity) ?? "medium",
      title: title.trim(),
      file: str3(item.filename) === null ? null : reportPath(str3(item.filename)),
      line,
      column,
      endLine: line,
      endColumn: column !== null && length !== null && length > 0 ? column + length : null,
      detail: help,
      rule: str3(item.code),
      url: str3(item.url)
    }));
  }
  return { tool: "oxlint", scale: "lint", findings, ignored: 0 };
}
function fromBiome(diagnostics) {
  const findings = [];
  for (const raw of diagnostics) {
    const item = fieldsOf(raw);
    const title = str3(item?.description) ?? str3(item?.message);
    if (item === null || title === null)
      continue;
    const location = fieldsOf(item.location);
    const path = str3(location?.path) ?? str3(fieldsOf(location?.path)?.file);
    const start = fieldsOf(location?.start);
    const end = fieldsOf(location?.end);
    const category = str3(item.category);
    const rule = category?.startsWith("lint/") ? category.split("/").pop() : category;
    findings.push(finding({
      severity: severityOf(item.severity) ?? "medium",
      title: title.trim(),
      file: path === null ? null : reportPath(path),
      line: positiveInteger(start?.line),
      column: positiveInteger(start?.column),
      endLine: positiveInteger(end?.line),
      endColumn: positiveInteger(end?.column),
      rule,
      url: category?.startsWith("lint/") ? `https://biomejs.dev/linter/rules/${rule.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}/` : null
    }));
  }
  return { tool: "Biome", scale: "lint", findings, ignored: 0 };
}
function readFindings(value) {
  if (typeof value === "string") {
    if (!isTscText(value))
      return { ok: false, error: `${SHAPE_HINT2}; this text has no "file(line,col): error TS…" lines` };
    return { ok: true, report: fromTsc(value) };
  }
  if (Array.isArray(value)) {
    if (value.length === 0)
      return { ok: true, report: { tool: null, scale: "lint", findings: [], ignored: 0 } };
    if (isEslintResults(value))
      return { ok: true, report: fromEslint(value, null) };
    if (isRuff(value))
      return { ok: true, report: fromRuff(value) };
    const report = fromList(value);
    if (report.findings.length === 0)
      return { ok: false, error: "Findings items need a title (and a severity)" };
    return { ok: true, report };
  }
  const object = fieldsOf(value);
  if (object === null)
    return { ok: false, error: SHAPE_HINT2 };
  if (Array.isArray(object.runs))
    return { ok: true, report: fromSarif(object) };
  if (isEslintResults(object.results) || Array.isArray(object.results) && fieldsOf(object.metadata) !== null) {
    return { ok: true, report: fromEslint(listOf(object.results), fieldsOf(fieldsOf(object.metadata)?.rulesMeta)) };
  }
  if (Array.isArray(object.diagnostics)) {
    const first = fieldsOf(object.diagnostics[0]);
    if (first !== null && (("category" in first) || fieldsOf(first.location) !== null))
      return { ok: true, report: fromBiome(object.diagnostics) };
    return { ok: true, report: fromOxlint(object.diagnostics) };
  }
  const review = reviewOf(object);
  for (const key of ["findings", "items", "issues"]) {
    const items = object[key];
    if (!Array.isArray(items))
      continue;
    const read = readFindings(items);
    return !read.ok || review === null ? read : { ok: true, report: { ...read.report, review } };
  }
  if (review?.verdict != null)
    return { ok: true, report: { tool: null, scale: "lint", findings: [], ignored: 0, review } };
  return { ok: false, error: SHAPE_HINT2 };
}
var VERDICT_WORDS = {
  ship: "ship",
  "ship-it": "ship",
  approve: "ship",
  approved: "ship",
  pass: "ship",
  passed: "ship",
  lgtm: "ship",
  "fix-required": "fix-required",
  "fixes-required": "fix-required",
  "changes-requested": "fix-required",
  "request-changes": "fix-required",
  "needs-work": "fix-required",
  "needs-fixes": "fix-required",
  block: "blocked",
  blocked: "blocked",
  blocker: "blocked",
  "do-not-ship": "blocked",
  "no-ship": "blocked",
  reject: "blocked",
  rejected: "blocked",
  fail: "blocked",
  failed: "blocked"
};
function textList(value) {
  const items = typeof value === "string" ? [value] : listOf(value);
  return items.flatMap((item) => {
    const fields = fieldsOf(item);
    const text = fields === null ? str3(item) : str3(fields.path) ?? str3(fields.file) ?? str3(fields.url) ?? str3(fields.text) ?? str3(fields.description) ?? str3(fields.name);
    return text === null ? [] : [text.trim()];
  });
}
function reviewOf(object) {
  const verdictText = str3(object.verdict)?.trim() ?? null;
  const subject = str3(object.game) ?? str3(object.subject) ?? str3(object.slice) ?? str3(object.component) ?? str3(object.target);
  const evidence = textList(object.evidence);
  const artifacts = textList(object.artifacts);
  if (verdictText === null && subject === null && evidence.length === 0 && artifacts.length === 0)
    return null;
  const word = verdictText?.toLowerCase().replace(/[\s_]+/g, "-");
  return {
    subject: subject?.trim() ?? null,
    verdict: verdictText === null ? null : { kind: VERDICT_WORDS[word] ?? "other", text: verdictText },
    evidence,
    artifacts
  };
}
function needsFix(item) {
  return item.status === null || item.status === "open" || item.status === "deferred";
}
function isResolved(item) {
  return item.status === "confirmed" || item.status === "rejected" || item.status === "wontfix";
}
function hasLifecycle(findings) {
  return findings.some((item) => item.status !== null);
}
function statusCounts(findings) {
  if (!hasLifecycle(findings))
    return [];
  return STATUSES.flatMap((status) => {
    const items = findings.filter((item) => (item.status ?? "open") === status);
    if (items.length === 0)
      return [];
    const n = items.length;
    const owners = new Set(items.map((item) => item.owner));
    const owner = owners.size === 1 ? [...owners][0] : null;
    const words = {
      open: "open",
      deferred: owner === null ? "deferred" : `deferred to ${owner}`,
      fixed: "fixed, awaiting confirmation",
      confirmed: "confirmed",
      rejected: "rejected",
      wontfix: "won't fix"
    };
    return [{ status, count: n, text: `${n} ${words[status]}` }];
  });
}
function verdictHeadline(report) {
  const verdict = report.review?.verdict;
  if (verdict == null)
    return null;
  const labels = { ship: "Ship", "fix-required": "Fix required", blocked: "Blocked", other: "" };
  const label = labels[verdict.kind] || verdict.text.replace(/[-_]+/g, " ").replace(/^./, (first) => first.toUpperCase());
  const open = report.findings.filter(needsFix);
  const counts = countSeverities(open);
  const awaiting = report.findings.filter((item) => item.status === "fixed").length;
  const openText = open.length === 0 ? "nothing open" : `${SEVERITIES.filter((severity) => counts[severity] > 0).map((severity) => severityCount(severity, report.scale, counts[severity])).join(", ")} open`;
  const text = `${label}: ${openText}${awaiting === 0 ? "" : ` · ${awaiting} awaiting confirmation`}`;
  const tone = counts.critical + counts.high > 0 ? "bad" : open.length + awaiting > 0 ? "warn" : "good";
  return { text, tone };
}
function statusSentence(item) {
  const revision = item.revision === null ? "" : ` in ${item.revision}`;
  const checker = item.by ?? item.owner;
  const sentences = {
    open: item.owner === null ? "Open" : `Open, owned by ${item.owner}`,
    deferred: `Deferred to ${item.owner ?? "another owner"}`,
    fixed: `Fixed by ${item.owner ?? "its owner"}${revision}; not yet confirmed by the reviewer`,
    confirmed: `Fix confirmed by ${item.by ?? "the reviewer"}${revision}`,
    rejected: `Rejected by ${checker ?? "its owner"}`,
    wontfix: `Won't fix${checker === null ? "" : ` (${checker})`}`
  };
  const round = item.round === null ? "" : ` · ${/^\d+$/.test(item.round) ? `round ${item.round}` : item.round}`;
  return `${sentences[item.status ?? "open"]}${round}`;
}
function severityRank(severity) {
  return SEVERITIES.indexOf(severity);
}
function lifecycleRank(item) {
  if (needsFix(item))
    return 0;
  return isResolved(item) ? 2 : 1;
}
function sortFindings(findings) {
  return findings.map((item, index) => ({ item, index })).sort((a, b) => lifecycleRank(a.item) - lifecycleRank(b.item) || severityRank(a.item.severity) - severityRank(b.item.severity) || (a.item.file ?? "￿").localeCompare(b.item.file ?? "￿") || (a.item.line ?? 0) - (b.item.line ?? 0) || (a.item.column ?? 0) - (b.item.column ?? 0) || a.index - b.index).map(({ item }) => item);
}
function countSeverities(findings) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const item of findings)
    counts[item.severity]++;
  return counts;
}
function lineStarts(source) {
  const starts = [0];
  for (let index = source.indexOf(`
`);index !== -1; index = source.indexOf(`
`, index + 1))
    starts.push(index + 1);
  return starts;
}
function toOffset(position, starts, length) {
  if ("offset" in position)
    return position.offset <= length ? position.offset : null;
  if (position.line === starts.length + 1 && position.column === 1)
    return length;
  const start = starts[position.line - 1];
  if (start === undefined)
    return null;
  const next = starts[position.line] ?? length + 1;
  return Math.min(start + position.column - 1, next - 1, length);
}
var PATCH_CONTEXT = 2;
function editsPatch(source, path, edits) {
  const starts = lineStarts(source);
  const resolved = [];
  for (const edit of edits) {
    const start = toOffset(edit.start, starts, source.length);
    const end = toOffset(edit.end, starts, source.length);
    if (start === null || end === null || end < start)
      return null;
    resolved.push({ start, end, text: edit.text });
  }
  if (resolved.length === 0)
    return null;
  resolved.sort((a, b) => a.start - b.start);
  for (let index = 1;index < resolved.length; index++)
    if (resolved[index].start < resolved[index - 1].end)
      return null;
  const lineOf = (offset) => {
    let low = 0;
    let high = starts.length - 1;
    while (low < high) {
      const middle = low + high + 1 >> 1;
      if (starts[middle] <= offset)
        low = middle;
      else
        high = middle - 1;
    }
    return low;
  };
  const oldLines = source.split(`
`);
  const clusters = [];
  for (const edit of resolved) {
    const first = lineOf(edit.start);
    const last = lineOf(Math.max(edit.start, edit.end - (edit.end > edit.start && source[edit.end - 1] === `
` ? 1 : 0)));
    const previous = clusters.at(-1);
    if (previous !== undefined && first - previous.last <= PATCH_CONTEXT * 2) {
      previous.last = Math.max(previous.last, last);
      previous.edits.push(edit);
    } else
      clusters.push({ first, last, edits: [edit] });
  }
  const hunks = [];
  let shift = 0;
  for (const cluster of clusters) {
    const from = Math.max(0, cluster.first - PATCH_CONTEXT);
    const to = Math.min(oldLines.length - 1, cluster.last + PATCH_CONTEXT);
    const regionStart = starts[cluster.first];
    const regionEnd = cluster.last + 1 < starts.length ? starts[cluster.last + 1] - 1 : source.length;
    let changed = "";
    let cursor = regionStart;
    for (const edit of cluster.edits) {
      changed += source.slice(cursor, edit.start) + edit.text;
      cursor = Math.max(cursor, edit.end);
    }
    changed += source.slice(cursor, Math.max(cursor, regionEnd));
    const removed = oldLines.slice(cluster.first, cluster.last + 1);
    const added = changed === "" && removed.length > 0 && cluster.edits.every((edit) => edit.text === "") ? [] : changed.split(`
`);
    const before = oldLines.slice(from, cluster.first);
    const after = oldLines.slice(cluster.last + 1, to + 1);
    const oldCount = before.length + removed.length + after.length;
    const newCount = before.length + added.length + after.length;
    hunks.push([
      `@@ -${from + 1},${oldCount} +${from + 1 + shift},${newCount} @@`,
      ...before.map((line) => ` ${line}`),
      ...removed.map((line) => `-${line}`),
      ...added.map((line) => `+${line}`),
      ...after.map((line) => ` ${line}`)
    ].join(`
`));
    shift += added.length - removed.length;
  }
  return [`--- a/${path}`, `+++ b/${path}`, ...hunks].join(`
`);
}

// src/core/dependencies.ts
function parseVersion(text) {
  const match = /^\s*[v=]?(\d+(?:\.\d+)*)(?:[-.]?([0-9a-z][0-9a-z.-]*))?(?:\+[0-9a-z.-]+)?\s*$/i.exec(text);
  if (match === null)
    return null;
  const rest = (match[2] ?? "").toLowerCase();
  return { release: match[1].split(".").map(Number), pre: /^post\d*/.test(rest) ? "" : rest, post: /^post\d*/.test(rest) };
}
function comparePre(a, b) {
  if (a === b)
    return 0;
  if (a === "")
    return 1;
  if (b === "")
    return -1;
  const x = a.split(/[.-]|(?<=\d)(?=[a-z])|(?<=[a-z])(?=\d)/);
  const y = b.split(/[.-]|(?<=\d)(?=[a-z])|(?<=[a-z])(?=\d)/);
  for (let index = 0;index < Math.max(x.length, y.length); index++) {
    if (x[index] === undefined)
      return -1;
    if (y[index] === undefined)
      return 1;
    const m = /^\d+$/.test(x[index]);
    const n = /^\d+$/.test(y[index]);
    if (m && n && Number(x[index]) !== Number(y[index]))
      return Number(x[index]) - Number(y[index]);
    if (m !== n)
      return m ? -1 : 1;
    if (!m && x[index] !== y[index])
      return x[index] < y[index] ? -1 : 1;
  }
  return 0;
}
function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  if (x === null || y === null)
    return null;
  for (let index = 0;index < Math.max(x.release.length, y.release.length); index++) {
    const difference = (x.release[index] ?? 0) - (y.release[index] ?? 0);
    if (difference !== 0)
      return difference;
  }
  return comparePre(x.pre, y.pre) || Number(x.post) - Number(y.post);
}
function versionBump(from, to) {
  const x = parseVersion(from);
  const y = parseVersion(to);
  if (x === null || y === null)
    return null;
  for (let index = 0;index < Math.max(x.release.length, y.release.length); index++) {
    if ((x.release[index] ?? 0) !== (y.release[index] ?? 0))
      return index === 0 ? "major" : index === 1 ? "minor" : "patch";
  }
  return x.pre !== y.pre || x.post !== y.post ? "prerelease" : null;
}
function splitChange(from, to) {
  const text = to.trim();
  const fields = (version) => version.match(/[0-9]+|[a-z]+|[^0-9a-z]+/gi) ?? [];
  const x = fields(from.trim());
  const y = fields(text);
  let same = 0;
  let length = 0;
  for (let index = 0;index < y.length; index++) {
    if (x[index] !== y[index])
      return [text.slice(0, same), text.slice(same)];
    length += y[index].length;
    if (!/[0-9a-z]/i.test(y[index]))
      same = length;
  }
  return [text, ""];
}
var SEVERITIES2 = ["critical", "high", "moderate", "low", "info"];
var SHAPE_HINT3 = "Dependencies needs npm outdated --json, pnpm outdated --format json, npm audit --json, pip list --outdated --format=json, or [{name, current, latest}]";
function fieldsOf2(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  if ("kind" in value && (value.kind === "node" || value.kind === "action" || value.kind === "binding"))
    return null;
  return value;
}
function str4(value) {
  if (typeof value === "string")
    return value.trim() === "" ? null : value.trim();
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  return null;
}
var TYPE_WORDS = {
  dependencies: "prod",
  dependency: "prod",
  prod: "prod",
  production: "prod",
  runtime: "prod",
  main: "prod",
  devdependencies: "dev",
  devdependency: "dev",
  dev: "dev",
  development: "dev",
  optionaldependencies: "optional",
  optional: "optional",
  peerdependencies: "peer",
  peer: "peer"
};
var SEVERITY_WORDS2 = {
  critical: "critical",
  high: "high",
  moderate: "moderate",
  medium: "moderate",
  low: "low",
  info: "info",
  informational: "info",
  none: "info"
};
function severityOf2(value) {
  const word = str4(value)?.toLowerCase().replace(/[\s_-]+/g, "") ?? "";
  return Object.hasOwn(SEVERITY_WORDS2, word) ? SEVERITY_WORDS2[word] : null;
}
function registryUrl(source, name) {
  if (source === "pip")
    return `https://pypi.org/project/${encodeURIComponent(name)}/`;
  if (source === "list")
    return null;
  return `https://www.npmjs.com/package/${name.split("/").map(encodeURIComponent).join("/").replace(/^%40/, "@")}`;
}
function outdatedPackage(source, name, fields) {
  const { current, wanted, latest } = fields;
  const typeWord = str4(fields.type)?.toLowerCase().replace(/[\s_-]+/g, "") ?? "";
  const bump = current === null || latest === null ? null : versionBump(current, latest);
  const from = current === null ? null : parseVersion(current);
  const order = current === null || latest === null ? null : compareVersions(current, latest);
  return {
    name,
    current,
    wanted,
    latest,
    type: Object.hasOwn(TYPE_WORDS, typeWord) ? TYPE_WORDS[typeWord] : null,
    bump,
    breaking: bump === "minor" && from !== null && from.release[0] === 0,
    ahead: order !== null && order > 0,
    deprecated: fields.deprecated === true,
    dependent: fields.dependent ?? null,
    severity: severityOf2(fields.severity),
    note: fields.note ?? null,
    url: fields.url ?? registryUrl(source, name)
  };
}
function fromOutdatedObject(report) {
  const entries = Object.entries(report);
  const pnpm = entries.some(([, value]) => {
    const fields = fieldsOf2(value);
    return fields !== null && (fields.dependencyType !== undefined || fields.isDeprecated !== undefined);
  });
  const source = pnpm ? "pnpm" : "npm";
  const outdated = [];
  for (const [name, value] of entries) {
    const records = Array.isArray(value) ? value : [value];
    for (const record of records) {
      const fields = fieldsOf2(record);
      if (fields === null)
        continue;
      const dependents = Array.isArray(fields.dependentPackages) ? fields.dependentPackages.flatMap((item) => str4(fieldsOf2(item)?.name) ?? []) : [];
      outdated.push(outdatedPackage(source, name, {
        current: str4(fields.current),
        wanted: str4(fields.wanted),
        latest: str4(fields.latest),
        type: fields.type ?? fields.dependencyType,
        deprecated: fields.isDeprecated === true,
        dependent: Array.isArray(value) && value.length > 1 ? str4(fields.dependent) : dependents.length > 0 ? dependents.join(", ") : null
      }));
    }
  }
  return { source, outdated };
}
function fromNpmAudit(report) {
  const vulnerable = [];
  for (const [key, value] of Object.entries(fieldsOf2(report.vulnerabilities) ?? {})) {
    const fields = fieldsOf2(value);
    const severity = severityOf2(fields?.severity);
    if (fields === null || severity === null)
      continue;
    const via = Array.isArray(fields.via) ? fields.via : [];
    const advisories = via.flatMap((item) => {
      const advisory = fieldsOf2(item);
      const title = advisory === null ? null : str4(advisory.title);
      if (advisory === null || title === null)
        return [];
      return [{ title, url: webLink(advisory.url), severity: severityOf2(advisory.severity), range: str4(advisory.range) }];
    });
    const fixAvailable = fields.fixAvailable;
    const fixFields = fieldsOf2(fixAvailable);
    const fix = fixFields !== null ? { name: str4(fixFields.name), version: str4(fixFields.version), major: fixFields.isSemVerMajor === true } : fixAvailable === true ? { name: null, version: null, major: false } : null;
    vulnerable.push({
      name: str4(fields.name) ?? key,
      severity,
      range: str4(fields.range),
      direct: fields.isDirect === true,
      through: via.flatMap((item) => typeof item === "string" ? [item] : []),
      pulledInBy: [],
      advisories,
      fix
    });
  }
  const metadata = fieldsOf2(report.metadata);
  return { vulnerable, severities: severityTotals(fieldsOf2(metadata?.vulnerabilities)), scanned: scannedCount(metadata) };
}
function fromAdvisories(report) {
  const byName = new Map;
  for (const value of Object.values(fieldsOf2(report.advisories) ?? {})) {
    const fields = fieldsOf2(value);
    const name = fields === null ? null : str4(fields.module_name);
    const severity = severityOf2(fields?.severity);
    const title = fields === null ? null : str4(fields.title);
    if (fields === null || name === null || severity === null || title === null)
      continue;
    const entry = byName.get(name) ?? { severity, ranges: new Set, direct: false, paths: new Set, advisories: [], patched: new Set };
    if (SEVERITIES2.indexOf(severity) < SEVERITIES2.indexOf(entry.severity))
      entry.severity = severity;
    const range = str4(fields.vulnerable_versions);
    if (range !== null)
      entry.ranges.add(range);
    const patched = str4(fields.patched_versions);
    if (patched !== null)
      entry.patched.add(patched);
    for (const finding of Array.isArray(fields.findings) ? fields.findings : []) {
      for (const path of Array.isArray(fieldsOf2(finding)?.paths) ? fieldsOf2(finding).paths : []) {
        const text = str4(path);
        if (text === null)
          continue;
        const hops = text.split(">").filter((hop) => hop !== "" && hop !== ".");
        if (hops.length <= 1)
          entry.direct = true;
        else
          entry.paths.add(hops.slice(0, -1).join(" › "));
      }
    }
    entry.advisories.push({ title, url: webLink(fields.url), severity, range });
    byName.set(name, entry);
  }
  const vulnerable = [...byName].map(([name, entry]) => {
    const patched = [...entry.patched].filter((range) => range !== "<0.0.0");
    return {
      name,
      severity: entry.severity,
      range: entry.ranges.size === 0 ? null : [...entry.ranges].join(" || "),
      direct: entry.direct,
      through: [],
      pulledInBy: [...entry.paths],
      advisories: entry.advisories,
      fix: patched.length === 0 ? null : { name, version: patched.length === 1 ? patched[0] : null, major: false }
    };
  });
  const metadata = fieldsOf2(report.metadata);
  return { vulnerable, severities: severityTotals(fieldsOf2(metadata?.vulnerabilities)), scanned: scannedCount(metadata) };
}
function webLink(value) {
  const text = str4(value);
  return text !== null && /^https?:\/\/\S+$/i.test(text) ? text : null;
}
function severityTotals(fields) {
  if (fields === null)
    return null;
  const totals = { critical: 0, high: 0, moderate: 0, low: 0, info: 0 };
  for (const severity of SEVERITIES2) {
    const count = fields[severity];
    if (typeof count === "number" && Number.isFinite(count) && count >= 0)
      totals[severity] = count;
  }
  return totals;
}
function scannedCount(metadata) {
  const dependencies = metadata?.dependencies;
  if (typeof dependencies === "number")
    return dependencies + (typeof metadata.devDependencies === "number" ? metadata.devDependencies : 0);
  const total = fieldsOf2(dependencies)?.total ?? metadata?.totalDependencies;
  return typeof total === "number" && Number.isFinite(total) ? total : null;
}
function isAudit(fields) {
  return fieldsOf2(fields.vulnerabilities) !== null && (fields.auditReportVersion !== undefined || fields.metadata !== undefined) || fieldsOf2(fields.advisories) !== null;
}
function fromList2(values) {
  const pip = values.some((value) => fieldsOf2(value)?.latest_version !== undefined);
  const source = pip ? "pip" : "list";
  const outdated = [];
  for (const value of values) {
    const fields = fieldsOf2(value);
    const name = fields === null ? null : str4(fields.name) ?? str4(fields.package);
    if (fields === null || name === null)
      continue;
    outdated.push(outdatedPackage(source, name, {
      current: str4(fields.current) ?? str4(fields.version) ?? str4(fields.installed),
      wanted: str4(fields.wanted),
      latest: str4(fields.latest) ?? str4(fields.latest_version),
      type: fields.type,
      severity: fields.severity ?? undefined,
      note: str4(fields.note),
      url: webLink(fields.url)
    }));
  }
  return { source, outdated };
}
function readOutdated(part) {
  if (Array.isArray(part)) {
    const list = fromList2(part);
    return list.outdated.length === 0 && part.length > 0 ? "Dependencies items need a name" : list;
  }
  const object = fieldsOf2(part);
  return object === null ? SHAPE_HINT3 : fromOutdatedObject(object);
}
function readDependencies(value) {
  const fields = fieldsOf2(value);
  const combined = fields !== null && (fields.outdated !== undefined || fields.audit !== undefined) && !isPackageMap(fields);
  const auditFields = combined ? fieldsOf2(fields.audit) : fields !== null && isAudit(fields) ? fields : null;
  if (combined && fields.audit !== undefined && (auditFields === null || !isAudit(auditFields))) {
    return { ok: false, error: "Dependencies' audit needs npm audit --json or pnpm audit --json" };
  }
  const outdated = combined ? fields.outdated === undefined ? null : readOutdated(fields.outdated) : auditFields === null ? readOutdated(value) : null;
  if (typeof outdated === "string")
    return { ok: false, error: outdated };
  const npmAudit = auditFields !== null && fieldsOf2(auditFields.vulnerabilities) !== null;
  const audit = auditFields === null ? null : npmAudit ? fromNpmAudit(auditFields) : fromAdvisories(auditFields);
  const packages = outdated?.outdated ?? [];
  const listed = packages.flatMap((item) => item.severity === null ? [] : [
    {
      name: item.name,
      severity: item.severity,
      range: null,
      direct: null,
      through: [],
      pulledInBy: [],
      advisories: item.note === null ? [] : [{ title: item.note, url: null, severity: item.severity, range: null }],
      fix: item.latest === null || item.ahead ? null : { name: item.name, version: item.latest, major: item.bump === "major" || item.breaking }
    }
  ]);
  const vulnerable = audit?.vulnerable ?? listed;
  const counted = { critical: 0, high: 0, moderate: 0, low: 0, info: 0 };
  for (const item of vulnerable)
    counted[item.severity]++;
  return {
    ok: true,
    report: {
      source: outdated?.source ?? null,
      auditSource: audit === null ? null : npmAudit ? "npm audit" : "pnpm audit",
      outdated: packages,
      vulnerable: [...vulnerable].sort((a, b) => SEVERITIES2.indexOf(a.severity) - SEVERITIES2.indexOf(b.severity) || Number(b.direct === true) - Number(a.direct === true) || a.name.localeCompare(b.name)),
      severities: audit?.severities ?? counted,
      scanned: audit?.scanned ?? null
    }
  };
}
function isPackageMap(fields) {
  return Object.values(fields).every((value) => {
    const record = fieldsOf2(Array.isArray(value) ? value[0] : value);
    return record !== null && (record.latest !== undefined || record.wanted !== undefined);
  });
}
var GROUP_ORDER = ["major", "minor", "patch", "prerelease", "missing", "other"];
var GROUP_LABEL = {
  major: "Major",
  minor: "Minor",
  patch: "Patch",
  prerelease: "Pre-release",
  missing: "Not installed",
  other: "Other"
};
function groupOutdated(packages) {
  const groups = new Map(GROUP_ORDER.map((key) => [key, []]));
  for (const item of packages)
    groups.get(item.current === null ? "missing" : item.bump ?? "other").push(item);
  return GROUP_ORDER.flatMap((key) => {
    const list = groups.get(key);
    return list.length === 0 ? [] : [{ key, packages: [...list].sort((a, b) => a.name.localeCompare(b.name)) }];
  });
}

// src/core/pipeline.ts
var SHAPE_HINT4 = "Pipeline needs gh run view --json …,jobs, gh pr checks --json name,state,bucket,…, or a list of stages [{name, status, jobs?}]";
var MAX_INFERRED_STAGES = 8;
function fieldsOf3(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  if ("kind" in value && (value.kind === "node" || value.kind === "action" || value.kind === "binding"))
    return null;
  return value;
}
function str5(value) {
  if (typeof value === "string")
    return value.trim() === "" ? null : value.trim();
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  return null;
}
function webUrl(value) {
  const text = str5(value);
  return text !== null && /^https?:\/\/\S+$/i.test(text) ? text : null;
}
function timestamp(value) {
  const text = str5(value);
  if (text === null)
    return null;
  const ms = Date.parse(text);
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}
var STATUS_WORDS3 = {
  success: ["success", null],
  succeeded: ["success", null],
  successful: ["success", null],
  pass: ["success", null],
  passed: ["success", null],
  passing: ["success", null],
  ok: ["success", null],
  done: ["success", null],
  completed: ["success", null],
  complete: ["success", null],
  green: ["success", null],
  failure: ["failure", null],
  failed: ["failure", null],
  fail: ["failure", null],
  failing: ["failure", null],
  error: ["failure", "error"],
  errored: ["failure", "error"],
  broken: ["failure", null],
  red: ["failure", null],
  timedout: ["failure", "timed out"],
  timeout: ["failure", "timed out"],
  startupfailure: ["failure", "startup failure"],
  actionrequired: ["failure", "action required"],
  inprogress: ["in_progress", null],
  running: ["in_progress", null],
  active: ["in_progress", null],
  started: ["in_progress", null],
  building: ["in_progress", null],
  deploying: ["in_progress", null],
  queued: ["queued", null],
  pending: ["queued", null],
  waiting: ["queued", "waiting"],
  requested: ["queued", null],
  scheduled: ["queued", null],
  expected: ["queued", "expected"],
  blocked: ["queued", "blocked"],
  cancelled: ["cancelled", null],
  canceled: ["cancelled", null],
  cancel: ["cancelled", null],
  aborted: ["cancelled", null],
  stopped: ["cancelled", null],
  skipped: ["skipped", null],
  skipping: ["skipped", null],
  skip: ["skipped", null],
  neutral: ["neutral", null],
  stale: ["neutral", "stale"]
};
function pipelineStatus(value) {
  if (typeof value === "boolean")
    return { status: value ? "success" : "failure", detail: null };
  if (typeof value !== "string")
    return null;
  const word = value.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (!Object.hasOwn(STATUS_WORDS3, word))
    return null;
  const [status, detail] = STATUS_WORDS3[word];
  return { status, detail };
}
function ghStatus(fields) {
  const state = str5(fields.status)?.toLowerCase() ?? null;
  if (state === "completed" || state === null) {
    const conclusion = pipelineStatus(fields.conclusion ?? undefined);
    if (conclusion !== null)
      return conclusion;
    return state === "completed" ? { status: "neutral", detail: null } : { status: "queued", detail: null };
  }
  return pipelineStatus(state) ?? { status: "queued", detail: state };
}
function overallStatus(statuses) {
  if (statuses.length === 0)
    return "neutral";
  const has = (status) => statuses.includes(status);
  if (has("failure"))
    return "failure";
  if (has("in_progress"))
    return "in_progress";
  if (has("queued"))
    return statuses.every((status) => status === "queued") || !has("success") ? "queued" : "in_progress";
  if (has("cancelled"))
    return "cancelled";
  if (has("success"))
    return "success";
  if (statuses.every((status) => status === "skipped"))
    return "skipped";
  return "neutral";
}
function byAttention(items) {
  return items.map((item, index) => ({ item, index })).sort((a, b) => STATUS_ORDER2.indexOf(a.item.status) - STATUS_ORDER2.indexOf(b.item.status) || a.index - b.index).map(({ item }) => item);
}
function matrixPrefix(names) {
  if (names.length < 2)
    return null;
  const head = (name) => /^(.+?)(?::\s+|\s+(?=\()|\s+[-/›]\s+)(?=\S)/.exec(name);
  const first = head(names[0]);
  if (first === null)
    return null;
  return names.every((name) => head(name)?.[0] === first[0]) ? { label: first[1], length: first[0].length } : null;
}
function parseDuration(value) {
  if (typeof value === "number")
    return Number.isFinite(value) && value >= 0 ? value * 1000 : null;
  if (typeof value !== "string")
    return null;
  const text = value.trim().toLowerCase();
  if (text === "")
    return null;
  const clock = /^(?:(\d+):)?(\d{1,2}):(\d{2})(?:\.(\d+))?$/.exec(text);
  if (clock !== null) {
    const [, h, m, s] = clock;
    return ((Number(h ?? 0) * 60 + Number(m)) * 60 + Number(s)) * 1000;
  }
  if (/^\d+(\.\d+)?$/.test(text))
    return Number(text) * 1000;
  const unit = /(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|secs?|seconds?|m|mins?|minutes?|h|hrs?|hours?)\b/g;
  let total = 0;
  let matched = "";
  for (const match of text.matchAll(unit)) {
    const amount = Number(match[1]);
    const word = match[2];
    total += word.startsWith("ms") || word.startsWith("milli") ? amount : word.startsWith("s") ? amount * 1000 : word.startsWith("m") ? amount * 60000 : amount * 3600000;
    matched += match[0];
  }
  return matched !== "" && matched.replace(/\s/g, "").length === text.replace(/[\s,]/g, "").length ? total : null;
}
function formatElapsed(ms) {
  if (!(ms > 0))
    return "0s";
  if (ms < 1000)
    return ms < 950 ? "<1s" : "1s";
  const seconds = Math.round(ms / 1000);
  if (seconds < 60)
    return `${seconds}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  if (hours > 0)
    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
}
function ghStep(value) {
  const fields = fieldsOf3(value);
  const name = fields === null ? null : str5(fields.name);
  if (fields === null || name === null)
    return null;
  const { status, detail } = ghStatus(fields);
  const start = timestamp(fields.startedAt);
  const end = timestamp(fields.completedAt);
  const number = typeof fields.number === "number" && Number.isSafeInteger(fields.number) ? fields.number : null;
  return { name, number, status, detail, ms: start !== null && end !== null ? Math.max(0, end - start) : null, message: null };
}
function ghJob(value, asOf) {
  const fields = fieldsOf3(value);
  const name = fields === null ? null : str5(fields.name);
  if (fields === null || name === null)
    return null;
  const { status, detail } = ghStatus(fields);
  const steps = Array.isArray(fields.steps) ? fields.steps.flatMap((step) => ghStep(step) ?? []) : [];
  const startedAt = timestamp(fields.startedAt);
  const completedAt = startedAt === null ? null : (() => {
    const end = timestamp(fields.completedAt);
    return end === null ? null : Math.max(end, startedAt);
  })();
  const end = completedAt ?? (status === "in_progress" ? asOf : null);
  const ms = startedAt !== null && end !== null ? Math.max(0, end - startedAt) : null;
  return {
    job: { name, status, detail, url: webUrl(fields.url), startedAt, ms, steps, failedStep: steps.findIndex((step) => step.status === "failure"), message: null },
    startedAt,
    completedAt
  };
}
function inferStages(jobs) {
  const started = jobs.map((job, index) => ({ job, index })).filter(({ job }) => job.startedAt !== null).sort((a, b) => a.job.startedAt - b.job.startedAt || a.index - b.index);
  const level = new Map;
  let deepest = 0;
  for (const { job } of started) {
    let stage = 0;
    for (const [other, otherStage] of level) {
      if (other.job.status === "skipped" || other.completedAt === null || other.completedAt > job.startedAt)
        continue;
      stage = Math.max(stage, otherStage + 1);
    }
    level.set(job, stage);
    deepest = Math.max(deepest, stage);
  }
  const waiting = jobs.filter((job) => job.startedAt === null);
  const count = deepest + 1 + (waiting.length > 0 && started.length > 0 ? 1 : 0);
  if (count > MAX_INFERRED_STAGES)
    return [[...jobs]];
  const stages = Array.from({ length: deepest + 1 }, () => []);
  for (const job of jobs)
    if (job.startedAt !== null)
      stages[level.get(job)].push(job);
  if (waiting.length > 0)
    stages.push(waiting);
  return stages.filter((stage) => stage.length > 0);
}
function counted(jobs) {
  const counts = { failure: 0, in_progress: 0, queued: 0, cancelled: 0, success: 0, neutral: 0, skipped: 0 };
  for (const job of jobs)
    counts[job.status]++;
  return counts;
}
function placed(jobs) {
  const starts = jobs.flatMap((job) => job.startedAt === null ? [] : [job.startedAt]);
  const start = starts.length === 0 ? null : Math.min(...starts);
  let end = start;
  const out = new Map;
  for (const timed of jobs) {
    const offset = start !== null && timed.startedAt !== null ? timed.startedAt - start : null;
    if (offset !== null && timed.job.ms !== null)
      end = Math.max(end, start + offset + timed.job.ms);
    out.set(timed, { ...timed.job, offset });
  }
  return { jobs: out, start, span: start === null || end === null || end <= start ? null : end - start };
}
function stageOf(name, jobs, url = null, ms = null) {
  const timed = jobs.filter((job) => job.offset !== null && job.ms !== null);
  const wall = timed.length === 0 ? null : Math.max(...timed.map((job) => job.offset + job.ms)) - Math.min(...timed.map((job) => job.offset));
  return { name, status: overallStatus(jobs.map((job) => job.status)), url, ms: ms ?? wall, jobs: byAttention(jobs) };
}
function newestTime(values) {
  const times = values.filter((value) => value !== null);
  return times.length === 0 ? null : Math.max(...times);
}
function ghTimes(run, jobs) {
  const times = [timestamp(run.createdAt), timestamp(run.updatedAt)];
  for (const value of jobs) {
    const job = fieldsOf3(value);
    if (job === null)
      continue;
    times.push(timestamp(job.startedAt), timestamp(job.completedAt));
    if (Array.isArray(job.steps)) {
      for (const step of job.steps) {
        const fields = fieldsOf3(step);
        if (fields !== null)
          times.push(timestamp(fields.startedAt), timestamp(fields.completedAt));
      }
    }
  }
  return times;
}
function fromGhRun(run) {
  const values = Array.isArray(run.jobs) ? run.jobs : [];
  const asOf = newestTime(ghTimes(run, values));
  const timed = values.flatMap((value) => ghJob(value, asOf) ?? []);
  const { jobs, start, span } = placed(timed);
  const stages = inferStages(timed).map((stage) => stageOf(null, stage.map((job) => jobs.get(job))));
  const all = [...jobs.values()];
  const own = str5(run.status) === null && str5(run.conclusion) === null ? null : ghStatus(run);
  const { status, detail } = own ?? { status: overallStatus(all.map((job) => job.status)), detail: null };
  const created = timestamp(run.createdAt);
  const updated = timestamp(run.updatedAt);
  const finished = status !== "in_progress" && status !== "queued";
  const ms = finished && created !== null && updated !== null && updated >= created ? updated - created : finished && span !== null ? span : null;
  return {
    source: "run",
    name: str5(run.name) ?? str5(run.workflowName),
    title: str5(run.displayTitle),
    status,
    detail,
    branch: str5(run.headBranch),
    sha: str5(run.headSha),
    event: str5(run.event),
    url: webUrl(run.url),
    startedAt: created ?? start,
    asOf,
    ms,
    span,
    layout: "stages",
    stages,
    counts: counted(all),
    jobCount: all.length
  };
}
function runIdOf(link) {
  return link === null ? null : /\/actions\/runs\/(\d+)/.exec(link)?.[1] ?? null;
}
function isCheck(value) {
  const fields = fieldsOf3(value);
  return fields !== null && (fields.bucket !== undefined || fields.state !== undefined && (fields.link !== undefined || fields.workflow !== undefined));
}
function fromChecks(values) {
  const timed = [];
  for (const value of values) {
    const fields = fieldsOf3(value);
    const name = fields === null ? null : str5(fields.name);
    if (fields === null || name === null)
      continue;
    const read = pipelineStatus(fields.state ?? undefined) ?? pipelineStatus(fields.bucket ?? undefined) ?? { status: "neutral", detail: null };
    const startedAt = timestamp(fields.startedAt);
    const end = timestamp(fields.completedAt);
    const completedAt = startedAt !== null && end !== null ? Math.max(end, startedAt) : null;
    const ms = startedAt !== null && completedAt !== null && read.status !== "in_progress" && read.status !== "queued" ? completedAt - startedAt : null;
    const link = webUrl(fields.link);
    const workflow = str5(fields.workflow);
    timed.push({
      group: `${workflow ?? ""}\x00${workflow === null ? "" : runIdOf(link) ?? ""}`,
      workflow,
      timed: {
        job: { name, status: read.status, detail: read.detail, url: link, startedAt, ms, steps: [], failedStep: -1, message: null },
        startedAt,
        completedAt
      }
    });
  }
  const { jobs, start, span } = placed(timed.map(({ timed }) => timed));
  const groups = new Map;
  for (const { group, workflow, timed: job } of timed) {
    const entry = groups.get(group) ?? { workflow, jobs: [] };
    entry.jobs.push(jobs.get(job));
    groups.set(group, entry);
  }
  const entries = [...groups.values()];
  const firstStart = (jobs) => Math.min(...jobs.map((job) => job.startedAt ?? Number.POSITIVE_INFINITY));
  const stages = entries.map(({ workflow, jobs: groupJobs }) => {
    const runs = entries.filter((entry) => entry.workflow === workflow);
    const nth = 1 + runs.filter((entry) => firstStart(entry.jobs) < firstStart(groupJobs)).length;
    const name = workflow === null ? "Other checks" : runs.length > 1 ? `${workflow} · run ${nth} of ${runs.length}` : workflow;
    const runUrl = groupJobs.map((job) => job.url).find((url) => url !== null && runIdOf(url) !== null);
    return stageOf(name, groupJobs, workflow === null || runUrl === undefined ? null : runUrl.replace(/\/job\/\d+.*$/, ""));
  });
  const all = [...jobs.values()];
  const status = overallStatus(all.map((job) => job.status));
  const finished = status !== "in_progress" && status !== "queued";
  return {
    source: "checks",
    name: null,
    title: null,
    status,
    detail: null,
    branch: null,
    sha: null,
    event: null,
    url: null,
    startedAt: start,
    asOf: newestTime(timed.flatMap(({ timed: job }) => [job.startedAt, job.completedAt])),
    ms: finished ? span : null,
    span,
    layout: "groups",
    stages: byAttention(stages),
    counts: counted(all),
    jobCount: all.length
  };
}
function listStep(value, jobStatus, index) {
  if (typeof value === "string") {
    const name = value.trim();
    return name === "" ? null : { name, number: index + 1, status: jobStatus === "success" ? "success" : "neutral", detail: null, ms: null, message: null };
  }
  const fields = fieldsOf3(value);
  const name = fields === null ? null : str5(fields.name) ?? str5(fields.title);
  if (fields === null || name === null)
    return null;
  const read = pipelineStatus(fields.status ?? fields.conclusion ?? fields.state ?? undefined);
  return {
    name,
    number: index + 1,
    status: read?.status ?? (jobStatus === "success" ? "success" : "neutral"),
    detail: read?.detail ?? null,
    ms: listDuration(fields),
    message: str5(fields.message) ?? str5(fields.error)
  };
}
function listDuration(fields) {
  const given = parseDuration(fields.duration ?? fields.time ?? fields.elapsed ?? undefined);
  if (given !== null)
    return given;
  const start = timestamp(fields.startedAt ?? fields.start ?? undefined);
  const end = timestamp(fields.completedAt ?? fields.end ?? undefined);
  return start !== null && end !== null && end >= start ? end - start : null;
}
function listJob(value) {
  const fields = fieldsOf3(value);
  const name = typeof value === "string" ? value.trim() || null : fields === null ? null : str5(fields.name) ?? str5(fields.title);
  if (name === null)
    return null;
  if (fields === null)
    return { name, status: "neutral", detail: null, url: null, startedAt: null, ms: null, steps: [], failedStep: -1, message: null };
  const read = pipelineStatus(fields.status ?? fields.conclusion ?? fields.state ?? undefined);
  const status = read?.status ?? "neutral";
  const steps = Array.isArray(fields.steps) ? fields.steps.flatMap((step, index) => listStep(step, status, index) ?? []) : [];
  return {
    name,
    status,
    detail: read?.detail ?? null,
    url: webUrl(fields.url ?? fields.link ?? undefined),
    startedAt: timestamp(fields.startedAt ?? fields.start ?? undefined),
    ms: listDuration(fields),
    steps,
    failedStep: steps.findIndex((step) => step.status === "failure"),
    message: str5(fields.message) ?? str5(fields.error)
  };
}
function fromList3(values, header) {
  const raw = values.flatMap((value) => {
    const fields = fieldsOf3(value);
    const self = listJob(value);
    if (self === null)
      return [];
    const nested = fields !== null && Array.isArray(fields.jobs) ? fields.jobs.flatMap((job) => listJob(job) ?? []) : [];
    const own = nested.length > 0 && fields !== null && pipelineStatus(fields.status ?? fields.conclusion ?? fields.state ?? undefined) !== null;
    return [{ self, jobs: nested.length > 0 ? nested : [self], own }];
  });
  const stageMs = raw.map(({ self, jobs }) => self.ms ?? (jobs.every((job) => job.ms !== null) ? Math.max(...jobs.map((job) => job.ms)) : null));
  const sequential = raw.length > 0 && stageMs.every((ms) => ms !== null);
  const longest = Math.max(0, ...raw.flatMap(({ jobs }) => jobs.map((job) => job.ms ?? 0)));
  let cursor = 0;
  const stages = raw.map(({ self, jobs, own }, index) => {
    const at = cursor;
    if (sequential)
      cursor += stageMs[index];
    const stage = stageOf(self.name, jobs.map((job) => ({ ...job, offset: job.ms === null ? null : sequential ? at : 0 })), self.url, stageMs[index]);
    return own ? { ...stage, status: self.status } : stage;
  });
  const all = stages.flatMap((stage) => stage.jobs);
  const span = sequential ? cursor : longest;
  const headerStatus = header === null ? null : pipelineStatus(header.status ?? header.conclusion ?? undefined);
  return {
    source: "list",
    name: header === null ? null : str5(header.name) ?? str5(header.workflow),
    title: header === null ? null : str5(header.title) ?? str5(header.displayTitle),
    status: headerStatus?.status ?? overallStatus(stages.map((stage) => stage.status)),
    detail: headerStatus?.detail ?? null,
    branch: header === null ? null : str5(header.branch) ?? str5(header.headBranch),
    sha: header === null ? null : str5(header.sha) ?? str5(header.commit) ?? str5(header.headSha),
    event: header === null ? null : str5(header.event),
    url: header === null ? null : webUrl(header.url),
    startedAt: header === null ? null : timestamp(header.startedAt ?? header.createdAt ?? undefined),
    asOf: null,
    ms: (header === null ? null : parseDuration(header.duration ?? undefined)) ?? (sequential && cursor > 0 ? cursor : null),
    span: span > 0 ? span : null,
    layout: "stages",
    stages,
    counts: counted(all),
    jobCount: all.length
  };
}
function readPipeline(value) {
  const fields = fieldsOf3(value);
  if (Array.isArray(value) && value.some(isCheck))
    return { ok: true, run: fromChecks(value) };
  if (fields !== null && Array.isArray(fields.jobs) && (fields.headSha !== undefined || fields.databaseId !== undefined || fields.conclusion !== undefined || isGhJobList(fields.jobs))) {
    return { ok: true, run: fromGhRun(fields) };
  }
  const stages = Array.isArray(value) ? value : fields === null ? null : Array.isArray(fields.stages) ? fields.stages : Array.isArray(fields.jobs) ? fields.jobs : null;
  if (stages !== null) {
    const run = fromList3(stages, Array.isArray(value) ? null : fields);
    return stages.length > 0 && run.jobCount === 0 ? { ok: false, error: "Pipeline stages need a name and a status" } : { ok: true, run };
  }
  if (fields !== null && (fields.headSha !== undefined || fields.displayTitle !== undefined))
    return { ok: true, run: fromGhRun(fields) };
  return { ok: false, error: SHAPE_HINT4 };
}
function isGhJobList(jobs) {
  return jobs.some((job) => {
    const fields = fieldsOf3(job);
    return fields !== null && (fields.databaseId !== undefined || fields.conclusion !== undefined && fields.startedAt !== undefined);
  });
}
var STATUS_LABEL2 = {
  failure: "Failed",
  in_progress: "In progress",
  queued: "Queued",
  cancelled: "Cancelled",
  success: "Succeeded",
  neutral: "Neutral",
  skipped: "Skipped"
};
var STATUS_ORDER2 = ["failure", "in_progress", "queued", "cancelled", "success", "neutral", "skipped"];
var COUNT_WORD2 = {
  failure: "failed",
  in_progress: "running",
  queued: "queued",
  cancelled: "cancelled",
  success: "passed",
  neutral: "neutral",
  skipped: "skipped"
};
function jobCountsText(counts, separator = ", ") {
  const parts = STATUS_ORDER2.filter((status) => counts[status] > 0).map((status) => `${counts[status]} ${COUNT_WORD2[status]}`);
  return parts.length === 0 ? "no jobs" : parts.join(separator);
}

// src/core/decisions.ts
function str6(value) {
  if (typeof value === "string")
    return value.trim();
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  if (typeof value === "boolean")
    return String(value);
  return "";
}
function readNumber(value) {
  if (typeof value === "number")
    return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && /^\s*-?(\d+(\.\d*)?|\.\d+)\s*$/.test(value))
    return Number(value);
  return null;
}
function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
var NUMBER4 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
function formatAmount2(value) {
  return NUMBER4.format(value === 0 ? 0 : value);
}
function joinAnd(parts) {
  if (parts.length <= 1)
    return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}
var RISKS = { low: "low", medium: "medium", med: "medium", moderate: "medium", high: "high" };
function planFile(value) {
  if (isPlainObject(value)) {
    const fields = value;
    const path = str6(fields.path ?? fields.file);
    if (path === "")
      return null;
    const line = readNumber(fields.line);
    return { path, line: line !== null && line >= 1 ? Math.floor(line) : null };
  }
  const raw = str6(value);
  if (raw === "")
    return null;
  const match = /^(.*?):(\d+)(?::\d+)?$/.exec(raw);
  return match !== null && match[1] !== "" ? { path: match[1], line: Number(match[2]) } : { path: raw, line: null };
}
var TIME_MINUTES = { m: 1, h: 60, d: 8 * 60, w: 5 * 8 * 60 };
var UNIT_ALIASES = [
  [/^(m|min|mins|minutes?)$/i, "m"],
  [/^(h|hr|hrs|hours?)$/i, "h"],
  [/^(d|days?)$/i, "d"],
  [/^(w|wk|wks|weeks?)$/i, "w"],
  [/^(pts?|points?|sp)$/i, "pts"]
];
function normalizeUnit(unit) {
  const trimmed = unit.trim();
  for (const [pattern, name] of UNIT_ALIASES)
    if (pattern.test(trimmed))
      return name;
  return trimmed;
}
function parseQuantity(value) {
  if (typeof value === "number")
    return Number.isFinite(value) && value >= 0 ? { value, unit: "" } : null;
  if (typeof value !== "string")
    return null;
  const match = /^\s*~?\s*(\d+(?:\.\d+)?|\.\d+)\s*([a-z]*)\s*$/i.exec(value);
  if (match === null)
    return null;
  const unit = normalizeUnit(match[2]);
  if (match[2] !== "" && !(unit in TIME_MINUTES) && unit !== "pts")
    return null;
  return { value: Number(match[1]), unit };
}
function formatQuantity(quantity) {
  const amount = formatAmount2(quantity.value);
  if (quantity.unit === "")
    return amount;
  if (quantity.unit === "pts")
    return `${amount} ${quantity.value === 1 ? "pt" : "pts"}`;
  return `${amount} ${quantity.unit === "m" ? "min" : quantity.unit}`;
}
function readPlan(value) {
  if (!Array.isArray(value))
    return { steps: [], error: "Plan needs a list of steps" };
  const steps = value.flatMap((item) => {
    const fields = isPlainObject(item) ? item : { title: item };
    const title = str6(fields.title ?? fields.name ?? fields.step);
    if (title === "")
      return [];
    const files = (Array.isArray(fields.files) ? fields.files : fields.files === undefined ? [] : [fields.files]).map(planFile).filter((file) => file !== null);
    const estimate = str6(fields.estimate) || null;
    return [
      {
        title,
        detail: str6(fields.detail ?? fields.description) || null,
        files,
        risk: RISKS[str6(fields.risk).toLowerCase()] ?? null,
        estimate,
        amount: estimate === null ? null : parseQuantity(fields.estimate),
        optional: fields.optional === true
      }
    ];
  });
  return { steps, error: null };
}
function initialChecks(steps) {
  return steps.map((step) => !step.optional);
}
function planTotal(steps, included) {
  const counted = steps.filter((step, index) => included[index] !== false && step.estimate !== null);
  const amounts = counted.flatMap((step) => step.amount === null ? [] : [step.amount]);
  const unparsed = counted.length - amounts.length;
  if (amounts.length === 0)
    return { total: null, unparsed, mixed: false };
  const timed = amounts.every((amount) => (amount.unit in TIME_MINUTES));
  const units = new Set(amounts.map((amount) => amount.unit));
  if (!timed && units.size > 1)
    return { total: null, unparsed, mixed: true };
  if (!timed) {
    return { total: { value: round(amounts.reduce((sum, a) => sum + a.value, 0)), unit: amounts[0].unit }, unparsed, mixed: false };
  }
  const largest = ["w", "d", "h", "m"].find((unit) => units.has(unit)) ?? "h";
  const minutes = amounts.reduce((sum, a) => sum + a.value * TIME_MINUTES[a.unit], 0);
  return { total: { value: round(minutes / TIME_MINUTES[largest]), unit: largest }, unparsed, mixed: false };
}
function textList2(value) {
  if (typeof value === "string")
    return value.trim() === "" ? [] : [value.trim()];
  return (Array.isArray(value) ? value : []).map(str6).filter((item) => item !== "");
}
function readDecision(options, criteria) {
  if (!Array.isArray(criteria))
    return { ok: false, error: "Decision needs a list of criteria" };
  if (!Array.isArray(options))
    return { ok: false, error: "Decision needs a list of options" };
  const issues = [];
  const readCriteria = criteria.flatMap((item) => {
    const fields = isPlainObject(item) ? item : { name: item };
    const name = str6(fields.name ?? fields.label);
    if (name === "")
      return [];
    const raw = fields.weight;
    const weight = raw === undefined || raw === null ? 1 : readNumber(raw);
    if (weight === null || weight < 0)
      issues.push(`Weight ${str6(raw) || "?"} for ${name} isn't a number of 0 or more; using 1.`);
    return [{ name, weight: weight === null || weight < 0 ? 1 : weight, note: str6(fields.note) || null }];
  });
  if (readCriteria.length === 0)
    return { ok: false, error: "Decision needs at least one criterion" };
  const byName = new Map(readCriteria.map((criterion, index) => [criterion.name.toLowerCase(), index]));
  const raws = [];
  for (const item of options) {
    const fields = isPlainObject(item) ? item : { name: item };
    const name = str6(fields.name ?? fields.title ?? fields.label);
    if (name === "")
      continue;
    const scores = readCriteria.map(() => null);
    const given = fields.scores;
    const take = (index, value) => {
      if (value === undefined || value === null)
        return;
      const score = readNumber(value);
      if (score === null || score < 0)
        issues.push(`${name}: score ${str6(value) || "?"} for ${readCriteria[index].name} isn't a number of 0 or more.`);
      else
        scores[index] = score;
    };
    if (Array.isArray(given)) {
      given.slice(0, readCriteria.length).forEach((value, index) => take(index, value));
      if (given.length > readCriteria.length)
        issues.push(`${name} has ${given.length} scores for ${readCriteria.length} criteria; the extra ones are ignored.`);
    } else if (given !== undefined && isPlainObject(given)) {
      for (const [key, value] of Object.entries(given)) {
        const index = byName.get(key.trim().toLowerCase());
        if (index === undefined)
          issues.push(`${name} scores “${key}”, which isn't a criterion.`);
        else
          take(index, value);
      }
    }
    raws.push({
      option: { name, pros: textList2(fields.pros), cons: textList2(fields.cons), note: str6(fields.note) || null },
      scores
    });
  }
  const top = Math.max(0, ...raws.flatMap((raw) => raw.scores.filter((score) => score !== null)));
  const scale = top <= 5 ? 5 : top <= 10 ? 10 : 100;
  if (top > 100)
    issues.push("Scores above 100 are counted as 100.");
  const missing = raws.reduce((count, raw) => count + raw.scores.filter((score) => score === null).length, 0);
  if (missing > 0)
    issues.push(`${missing === 1 ? "One score is" : `${missing} scores are`} missing and ${missing === 1 ? "counts" : "count"} as 0.`);
  return {
    ok: true,
    model: {
      criteria: readCriteria,
      options: raws.map(({ option, scores }) => ({ ...option, scores: scores.map((score) => score === null ? null : Math.min(score, scale)) })),
      scale,
      issues
    }
  };
}
function rankOptions(model, weights) {
  const sum = weights.reduce((total, weight) => total + Math.max(0, weight), 0);
  return model.options.map((option, index) => ({
    index,
    total: sum === 0 ? 0 : option.scores.reduce((total, score, criterion) => total + Math.max(0, weights[criterion] ?? 0) * (score ?? 0), 0) / sum
  })).sort((a, b) => b.total - a.total || a.index - b.index);
}
function leaderMargin(ranked) {
  if (ranked.length === 0)
    return null;
  const top = ranked[0].total;
  const tied = ranked.slice(1).filter((entry) => round(entry.total) === round(top)).map((entry) => entry.index);
  return { margin: ranked.length > 1 ? top - ranked[1].total : 0, tied };
}
var Z80 = 0.8416212335729143;
var Z90 = 1.2815515655446004;
function readEstimate(value) {
  if (!Array.isArray(value))
    return { tasks: [], error: "Estimate needs a list of tasks" };
  const tasks = value.flatMap((item, index) => {
    if (!isPlainObject(item)) {
      const title = str6(item);
      return title === "" ? [] : [{ title, low: null, likely: null, high: null }];
    }
    return [
      {
        title: str6(item.title ?? item.name ?? item.task) || `Task ${index + 1}`,
        low: readNumber(item.low ?? item.min ?? item.optimistic),
        likely: readNumber(item.likely ?? item.mostLikely ?? item.expected),
        high: readNumber(item.high ?? item.max ?? item.pessimistic)
      }
    ];
  });
  return { tasks, error: null };
}
function estimateTask(task) {
  const { low, high } = task;
  const fail = (error) => ({ task, error, likely: 0, mean: 0, sd: 0 });
  if (low === null && high === null)
    return fail("needs low and high");
  if (low === null)
    return fail("needs low");
  if (high === null)
    return fail("needs high");
  if (low < 0 || high < 0 || task.likely !== null && task.likely < 0)
    return fail("estimates can't be negative");
  if (low > high)
    return fail(`low ${formatAmount2(low)} is above high ${formatAmount2(high)}`);
  const likely = task.likely ?? (low + high) / 2;
  if (likely < low || likely > high)
    return fail(`likely ${formatAmount2(likely)} is outside ${formatAmount2(low)}–${formatAmount2(high)}`);
  return { task, error: null, likely, mean: (low + 4 * likely + high) / 6, sd: (high - low) / 6 };
}
function estimateTotals(estimates) {
  const valid = estimates.filter((estimate) => estimate.error === null);
  const low = valid.reduce((sum, e) => sum + (e.task.low ?? 0), 0);
  const high = valid.reduce((sum, e) => sum + (e.task.high ?? 0), 0);
  const mean = valid.reduce((sum, e) => sum + e.mean, 0);
  const sd = Math.sqrt(valid.reduce((sum, e) => sum + e.sd * e.sd, 0));
  const clamp = (value) => Math.min(high, Math.max(low, value));
  return {
    count: valid.length,
    excluded: estimates.length - valid.length,
    low,
    high,
    mean,
    sd,
    p50: clamp(mean),
    p80: clamp(mean + Z80 * sd),
    p90: clamp(mean + Z90 * sd)
  };
}
var UNIT_LABELS = { m: "min", h: "h", d: "d", w: "w", pts: "pts" };
function estimateUnit(value) {
  const raw = str6(value);
  if (raw === "")
    return "d";
  const unit = normalizeUnit(raw);
  return UNIT_LABELS[unit] ?? unit;
}
function formatWithUnit(value, unit) {
  if (unit === "pts")
    return `${formatAmount2(value)} ${round(value, 1) === 1 ? "pt" : "pts"}`;
  return `${formatAmount2(value)} ${unit}`;
}

// src/core/project.ts
var COMMIT_SHA = /^[0-9a-f]{7,40}$/;
var MAX_PATH_FILTERS = 50;
var MAX_THREAD_IDS = 50;
var MAX_COMMITS = 500;
function parseChangesTarget(value) {
  if (value === undefined || value === null)
    return { ok: true, value: { kind: "branch" } };
  const written = typeof value === "string" ? value.trim().toLowerCase() : null;
  if (written === "")
    return { ok: true, value: { kind: "branch" } };
  if (written === "uncommitted")
    return { ok: true, value: { kind: "uncommitted" } };
  if (written !== null && COMMIT_SHA.test(written))
    return { ok: true, value: { kind: "commit", sha: written } };
  return {
    ok: false,
    error: `Changes target must be omitted, "uncommitted" or a commit sha, not ${JSON.stringify(value)}`
  };
}
function parsePathFilter(value) {
  if (value === undefined || value === null)
    return { ok: true, value: null };
  if (!Array.isArray(value))
    return { ok: false, error: "Changes paths must be a list of paths" };
  if (value.length > MAX_PATH_FILTERS)
    return { ok: false, error: `Changes takes at most ${MAX_PATH_FILTERS} paths` };
  const paths = [];
  for (const item of value) {
    if (typeof item !== "string")
      return { ok: false, error: "Changes paths must be strings" };
    const path = item.trim().replace(/^(?:\.\/)+/, "").replace(/\/+$/, "");
    if (path === "" || path === ".")
      return { ok: false, error: `"${item}" is not a path in the repository` };
    if (!paths.includes(path))
      paths.push(path);
  }
  return { ok: true, value: paths.length === 0 ? null : paths };
}
function matchesPathFilter(path, filter) {
  return filter === null || filter.some((kept) => path === kept || path.startsWith(`${kept}/`));
}
function parseCommitLimit(value) {
  if (value === undefined || value === null)
    return { ok: true, value: null };
  if (typeof value !== "number" || !Number.isFinite(value) || value < 1) {
    return { ok: false, error: "Commits limit must be a number from 1" };
  }
  return { ok: true, value: Math.min(MAX_COMMITS, Math.floor(value)) };
}
function parseThreadIds(value) {
  if (value === undefined || value === null)
    return { ok: true, value: null };
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    return { ok: false, error: "Threads ids must be a list of thread ids" };
  }
  const ids = [...new Set(value.map((id) => id.trim()).filter((id) => id !== ""))];
  if (ids.length > MAX_THREAD_IDS)
    return { ok: false, error: `Threads takes at most ${MAX_THREAD_IDS} ids` };
  return { ok: true, value: ids };
}
function projectRequestKey(request) {
  return JSON.stringify(request);
}
function scopeLabel(scope) {
  switch (scope.kind) {
    case "branch": {
      const name = scope.branch ?? (scope.head === null ? "HEAD" : `detached ${scope.head}`);
      return scope.onBase ? `${name}, uncommitted` : `${name} vs ${scope.base}, incl. uncommitted`;
    }
    case "uncommitted":
      return scope.unborn ? "uncommitted, no commits yet" : "uncommitted";
    case "commit":
      return `commit ${scope.sha.slice(0, 7)}`;
  }
}
var CHANGE_LABEL = {
  added: "Added",
  copied: "Copied",
  deleted: "Deleted",
  modified: "Modified",
  renamed: "Renamed",
  type_changed: "Type changed"
};
function changeTotals(files) {
  let additions = 0;
  let deletions = 0;
  for (const file of files) {
    additions += file.additions;
    deletions += file.deletions;
  }
  return { files: files.length, additions, deletions };
}
function threadStatusLabel(thread) {
  if (thread.needsInput)
    return "Needs input";
  switch (thread.status) {
    case "active":
      return "Running";
    case "error":
      return "Failed";
    case "idle":
      return thread.archived ? "Archived" : "Idle";
    case "pending":
      return "Queued";
    case "provisioning":
      return "Preparing";
    case "starting":
      return "Starting";
    case "stopping":
      return "Stopping";
    case "waiting-for-host":
      return "Waiting for machine";
  }
}
var PR_STATE_LABEL = {
  open: "Open",
  draft: "Draft",
  merged: "Merged",
  closed: "Closed"
};
var CHECKS_LABEL = {
  passing: "Checks passing",
  failing: "Checks failing",
  pending: "Checks running",
  no_checks: "No checks",
  unknown: "Checks unknown"
};
var REVIEW_LABEL = {
  approved: "Approved",
  changes_requested: "Changes requested",
  review_requested: "Review requested",
  review_required: "Review required",
  none: "No reviews"
};
var MERGEABILITY_LABEL = {
  mergeable: "Mergeable",
  conflicts: "Conflicts",
  blocked: "Blocked",
  draft: "Draft",
  unknown: "Mergeability unknown"
};
var ATTENTION_LABEL = {
  blocked: "Blocked by branch rules",
  changes_requested: "Changes requested",
  checks_failed: "Checks failed",
  checks_pending: "Waiting for checks",
  closed: null,
  conflicts: "Has merge conflicts",
  draft: "Draft: not ready for review",
  merged: null,
  none: null,
  queued: "In the merge queue",
  ready_to_merge: "Ready to merge",
  review_requested: "Waiting for review"
};
function checkCounts(checks) {
  return [
    checks.failed > 0 ? `${checks.failed} failed` : "",
    checks.passed > 0 ? `${checks.passed} passed` : "",
    checks.pending > 0 ? `${checks.pending} running` : ""
  ].filter((part) => part !== "").join(" · ");
}
var MINUTE = 60000;
var HOUR = 60 * MINUTE;
var DAY = 24 * HOUR;
var SHORT_DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
var LONG_DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
function relativeTime(at, now) {
  const elapsed = now - at;
  if (elapsed < MINUTE)
    return "just now";
  if (elapsed < HOUR)
    return `${Math.floor(elapsed / MINUTE)} min ago`;
  if (elapsed < DAY)
    return `${Math.floor(elapsed / HOUR)} h ago`;
  if (elapsed < 2 * DAY)
    return "yesterday";
  if (elapsed < 7 * DAY)
    return `${Math.floor(elapsed / DAY)} days ago`;
  const date = new Date(at);
  return (date.getFullYear() === new Date(now).getFullYear() ? SHORT_DATE : LONG_DATE).format(date);
}

// src/core/thread-activity.ts
var PREVIEW_CHARS = 400;
function previewText(markdown) {
  const text = markdown.replace(/^\s*(```|~~~)[^\n]*\n[\s\S]*?(?:^\s*\1\s*$|(?![\s\S]))/gm, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<\/?[a-z][^>]*>/gi, " ").replace(/^\s{0,3}(?:#{1,6}\s+|>\s?|[-*+]\s+\[[ xX]\]\s+|[-*+]\s+|\d+[.)]\s+)/gm, "").replace(/^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)*\|?\s*$/gm, " ").replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, " ").replace(/\|/g, " ").replace(/(\*\*|__)(.+?)\1/g, "$2").replace(/(^|[^\w*])[*_]([^*_\n]+)[*_](?![\w*])/g, "$1$2").replace(/~~(.+?)~~/g, "$1").replace(/`+([^`]*)`+/g, "$1").replace(/\s+/g, " ").trim();
  return clip(text, PREVIEW_CHARS);
}
function clip(text, max) {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}
function workersLabel(count) {
  return `${count} running worker${count === 1 ? "" : "s"}`;
}
function waitsOnWorkers(thread) {
  return thread.status === "idle" && !thread.needsInput && !thread.archived && thread.runningWorkers > 0;
}
function threadActivityLabel(thread) {
  return waitsOnWorkers(thread) ? `Waiting on ${workersLabel(thread.runningWorkers)}` : threadStatusLabel(thread);
}

// src/core/test-results.ts
function isList2(value) {
  return Array.isArray(value);
}
function fieldsOf4(value) {
  if (typeof value !== "object" || value === null || isList2(value))
    return null;
  if ("kind" in value && (value.kind === "node" || value.kind === "action" || value.kind === "binding"))
    return null;
  const fields = value;
  return fields;
}
function str7(value) {
  if (typeof value === "string")
    return value.trim() === "" ? null : value;
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  return null;
}
function num3(value) {
  if (typeof value === "number" && Number.isFinite(value))
    return value;
  if (typeof value === "string" && /^\s*-?\d+(\.\d+)?\s*$/.test(value))
    return Number(value);
  return null;
}
function positiveInteger2(value) {
  const n = num3(value);
  return n !== null && Number.isSafeInteger(n) && n > 0 ? n : null;
}
var STATUS_WORDS4 = {
  pass: ["passed", null],
  passed: ["passed", null],
  passing: ["passed", null],
  ok: ["passed", null],
  success: ["passed", null],
  succeeded: ["passed", null],
  successful: ["passed", null],
  xpass: ["passed", "xpass"],
  xpassed: ["passed", "xpass"],
  focused: ["passed", null],
  fail: ["failed", null],
  failed: ["failed", null],
  failing: ["failed", null],
  failure: ["failed", null],
  error: ["failed", "error"],
  errored: ["failed", "error"],
  broken: ["failed", "broken"],
  crashed: ["failed", "crashed"],
  timedout: ["failed", "timed out"],
  timeout: ["failed", "timed out"],
  skip: ["skipped", null],
  skipped: ["skipped", null],
  pending: ["skipped", "pending"],
  todo: ["skipped", "todo"],
  disabled: ["skipped", "disabled"],
  ignored: ["skipped", "ignored"],
  excluded: ["skipped", "excluded"],
  xfail: ["skipped", "xfail"],
  xfailed: ["skipped", "xfail"]
};
function testStatus(value) {
  if (typeof value === "boolean")
    return { status: value ? "passed" : "failed", detail: null };
  if (typeof value !== "string")
    return null;
  const word = value.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (!Object.hasOwn(STATUS_WORDS4, word))
    return null;
  const [status, detail] = STATUS_WORDS4[word];
  return { status, detail };
}
function splitLocation2(raw) {
  const match = /^(.*?):(\d+)(?::\d+)?$/.exec(raw);
  return match === null || match[1] === "" ? { file: raw, line: null } : { file: match[1], line: Number(match[2]) };
}
function errorText(value) {
  if (typeof value === "string")
    return str7(value);
  if (Array.isArray(value)) {
    const parts = value.map(errorText).filter((part) => part !== null);
    return parts.length === 0 ? null : parts.join(`

`);
  }
  const error = fieldsOf4(value);
  return error === null ? null : str7(error.stack) ?? str7(error.message);
}
function listTest(value, group) {
  const item = fieldsOf4(value);
  if (item === null)
    return null;
  const name = str7(item.name) ?? str7(item.title) ?? str7(item.fullName) ?? str7(item.test);
  const status = testStatus(item.status ?? item.state ?? item.outcome ?? item.result ?? item.ok ?? item.passed);
  if (name === null || status === null)
    return null;
  const location = str7(item.file) ?? str7(item.path) ?? (typeof item.location === "string" ? str7(item.location) : null);
  const split = location === null ? null : splitLocation2(location);
  const locationLine = positiveInteger2(fieldsOf4(item.location)?.line);
  return {
    name,
    status: status.status,
    detail: status.detail,
    suite: str7(item.suite) ?? str7(item.classname) ?? str7(item.describe) ?? group.suite,
    file: split?.file ?? group.file,
    line: positiveInteger2(item.line) ?? split?.line ?? locationLine,
    ms: num3(item.ms) ?? num3(item.duration) ?? num3(item.durationMs),
    message: errorText(item.message) ?? errorText(item.error) ?? errorText(item.failureMessages) ?? errorText(item.failureMessage),
    output: str7(item.output) ?? str7(item.stdout)
  };
}
function fromList4(items) {
  const tests = [];
  let ignored = 0;
  for (const item of items) {
    const fields = fieldsOf4(item);
    if (fields !== null && Array.isArray(fields.tests)) {
      const file = str7(fields.file);
      const group = { suite: str7(fields.suite) ?? str7(fields.name) ?? file, file };
      for (const test of fields.tests) {
        const read = listTest(test, group);
        if (read === null)
          ignored++;
        else
          tests.push(read);
      }
      continue;
    }
    const read = listTest(item, { suite: null, file: null });
    if (read === null)
      ignored++;
    else
      tests.push(read);
  }
  return { tests, ignored };
}
function fromJestReport(report) {
  const tests = [];
  let earliest = num3(report.startTime);
  let latest = null;
  let fileTime = 0;
  for (const entry of Array.isArray(report.testResults) ? report.testResults : []) {
    const result = fieldsOf4(entry);
    if (result === null)
      continue;
    const file = str7(result.name) ?? str7(result.testFilePath);
    const start = num3(result.startTime);
    const end = num3(result.endTime);
    if (start !== null && end !== null && end >= start) {
      fileTime += end - start;
      earliest = earliest === null ? start : Math.min(earliest, start);
      latest = latest === null ? end : Math.max(latest, end);
    }
    const assertions = Array.isArray(result.assertionResults) ? result.assertionResults : [];
    let failed = false;
    for (const entry of assertions) {
      const assertion = fieldsOf4(entry);
      if (assertion === null)
        continue;
      const status = testStatus(assertion.status);
      const title = str7(assertion.title);
      const ancestors = Array.isArray(assertion.ancestorTitles) ? assertion.ancestorTitles.map(str7).filter((t) => t !== null) : [];
      const name = title !== null && ancestors.length > 0 ? [...ancestors, title].join(" › ") : title ?? str7(assertion.fullName);
      if (status === null || name === null)
        continue;
      failed ||= status.status === "failed";
      tests.push({
        name,
        status: status.status,
        detail: status.detail,
        suite: file,
        file,
        line: positiveInteger2(fieldsOf4(assertion.location)?.line),
        ms: num3(assertion.duration),
        message: errorText(assertion.failureMessages) ?? errorText(assertion.failureDetails),
        output: null
      });
    }
    const message = str7(result.message) ?? str7(result.failureMessage);
    if (!failed && message !== null && (result.status === "failed" || assertions.length === 0)) {
      tests.push({ name: "(the file failed to run)", status: "failed", detail: null, suite: file, file, line: null, ms: null, message, output: null });
    }
  }
  const wall = earliest !== null && latest !== null && latest >= earliest ? latest - earliest : null;
  return { tests, ms: wall ?? (fileTime > 0 ? fileTime : null) };
}
var SHAPE_HINT5 = "Tests needs a list of {name, status}, a vitest/jest JSON report or a JUnit XML report";
function readTestRun(value) {
  let tests;
  let ms = null;
  let ignored = 0;
  if (Array.isArray(value)) {
    ({ tests, ignored } = fromList4(value));
    if (tests.length === 0 && value.length > 0)
      return { ok: false, error: "Tests items need a name and a status (passed, failed or skipped)" };
  } else {
    const report = fieldsOf4(value);
    if (report !== null && Array.isArray(report.testResults))
      ({ tests, ms } = fromJestReport(report));
    else if (report !== null && Array.isArray(report.tests))
      ({ tests, ignored } = fromList4(report.tests));
    else
      return { ok: false, error: SHAPE_HINT5 };
  }
  const located = tests.map(locate);
  const counts = { passed: 0, failed: 0, skipped: 0 };
  let sum = 0;
  let timed = false;
  for (const test of located) {
    counts[test.status]++;
    if (test.ms !== null) {
      sum += test.ms;
      timed = true;
    }
  }
  return { ok: true, run: { tests: located, counts, ms: ms ?? (timed ? sum : null), ignored } };
}
function locate(test) {
  if (test.status !== "failed" || test.line !== null || test.message === null)
    return test;
  const frame = firstAppFrame(stripAnsi(test.message).split(`
`));
  if (frame === null || !frame.linkable)
    return test;
  if (test.file === null)
    return { ...test, file: frame.path, line: frame.line };
  return samePath(test.file, frame.path) ? { ...test, line: frame.line } : test;
}
function samePath(a, b) {
  const x = a.replace(/^file:\/\//, "").replace(/^\.\//, "");
  const y = b.replace(/^file:\/\//, "").replace(/^\.\//, "");
  return x === y || x.endsWith(`/${y}`) || y.endsWith(`/${x}`);
}
function formatDuration(ms) {
  if (ms < 1)
    return ms <= 0 ? "0 ms" : `${Math.round(ms * 10) / 10} ms`;
  if (ms < 1000)
    return `${Math.round(ms)} ms`;
  if (ms < 1e4)
    return `${(ms / 1000).toFixed(2)} s`;
  if (ms < 60000)
    return `${(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return hours > 0 ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m ${rest}s`;
}
var ESCAPE = /(?:\x1b\[|\x9b)([0-?]*)[ -/]*([@-~])|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)?|\x1b[@-Z\\-_]?/g;
var BASIC = ["dim", "red", "green", "yellow", "blue", "magenta", "cyan", null];
function stripAnsi(text) {
  return text.includes("\x1B") || text.includes("") ? text.replace(ESCAPE, "") : text;
}
function ansiSegments(text) {
  const segments = [];
  let color = null;
  let bold = false;
  let inverse = false;
  let dim = false;
  let last = 0;
  const push = (end) => {
    if (end > last) {
      const piece = text.slice(last, end);
      const style = { color: color ?? (dim ? "dim" : null), bold, inverse };
      const previous = segments[segments.length - 1];
      if (previous !== undefined && previous.color === style.color && previous.bold === bold && previous.inverse === inverse) {
        segments[segments.length - 1] = { ...previous, text: previous.text + piece };
      } else {
        segments.push({ text: piece, ...style });
      }
    }
  };
  for (const match of text.matchAll(ESCAPE)) {
    push(match.index);
    last = match.index + match[0].length;
    if (match[2] !== "m")
      continue;
    const codes = (match[1] ?? "").split(";").map((code) => code === "" ? 0 : Number(code));
    for (let at = 0;at < codes.length; at++) {
      const code = codes[at];
      if (code === 0) {
        color = null;
        bold = dim = inverse = false;
      } else if (code === 1)
        bold = true;
      else if (code === 2)
        dim = true;
      else if (code === 22)
        bold = dim = false;
      else if (code === 7)
        inverse = true;
      else if (code === 27)
        inverse = false;
      else if (code >= 30 && code <= 37)
        color = BASIC[code - 30];
      else if (code >= 90 && code <= 97)
        color = BASIC[code - 90];
      else if (code === 39)
        color = null;
      else if (code === 38 || code === 48) {
        const mode = codes[at + 1];
        if (code === 38 && mode === 5) {
          const index = codes[at + 2];
          color = index !== undefined && index < 16 ? BASIC[index % 8] : null;
        } else if (code === 38) {
          color = null;
        }
        at += mode === 5 ? 2 : mode === 2 ? 4 : 1;
      }
    }
  }
  push(text.length);
  return segments;
}
function ansiLines(text) {
  const lines = [[]];
  for (const segment of ansiSegments(text)) {
    const parts = segment.text.split(`
`);
    parts.forEach((part, index) => {
      if (index > 0)
        lines.push([]);
      if (part !== "")
        lines[lines.length - 1].push({ ...segment, text: part.replace(/\r$/, "") });
    });
  }
  return lines;
}
var CODE_EXTENSIONS = "[cm]?[jt]sx?|py|go|rs|rb|php|cs|swift|kt|kts|java|scala|ex|exs|erl|c|cc|cpp|cxx|h|hpp|m|mm|dart|lua|vue|svelte|astro";
var FRAME_PATTERNS = [
  new RegExp(`^\\s*(?:at|❯)\\s+(?:.*?\\s\\(|.*?\\s)?((?:file:\\/\\/)?[^\\s()]+?\\.(?:${CODE_EXTENSIONS})):(\\d+)(?::(\\d+))?\\)?\\s*$`),
  /^\s*File "([^"]+)", line (\d+)()/,
  /\sin\s(\S.*?\.cs):line (\d+)()/,
  /(?:-->|panicked at)\s+(\S+?\.rs):(\d+)(?::(\d+))?/,
  new RegExp(`^\\s*[^\\s@]*@((?:file:\\/\\/)?\\/[^\\s@]*?\\.(?:${CODE_EXTENSIONS})):(\\d+)(?::(\\d+))?\\s*$`),
  new RegExp(`^\\s*(?:from\\s+)?((?:file:\\/\\/)?[^\\s:"'()]+\\.(?:${CODE_EXTENSIONS})):(\\d+)(?::(\\d+))?(?=$|[:\\s])`)
];
var URL_FRAME = new RegExp(`(?:^\\s*at\\s+(?:.*?\\s\\()?|^\\s*[^\\s@]*@)(?:https?:\\/\\/[^\\s/()]+|webpack(?:-internal)?:\\/\\/[^\\s/()]*)(\\/[^\\s()?#]*?\\.(?:${CODE_EXTENSIONS}))(?:[?#][^\\s()]*?)?:(\\d+)(?::(\\d+))?\\)?\\s*$`);
function servedPath(urlPath) {
  const path = decodeURIComponentSafe(urlPath);
  return path.startsWith("/@fs/") ? path.slice(4) : path.slice(1);
}
var JVM_FRAME = /^\s*at\s+([\w$.<>/]+)\(([\w$.-]+\.(?:java|kt|kts|scala|groovy|clj)):(\d+)\)/;
var JVM_LIBRARY = /^(?:[\w.]+\/)?(?:java|javax|jakarta|jdk|sun|com\.sun|kotlin|kotlinx|scala|org\.junit|junit|org\.testng|org\.opentest4j|org\.apache|org\.gradle|org\.spockframework|io\.kotest|org\.springframework|org\.hibernate|org\.postgresql|com\.mysql|com\.zaxxer|io\.netty|io\.micrometer|reactor|okhttp3|retrofit2|com\.fasterxml|com\.google|org\.eclipse|org\.jboss|io\.undertow|android|androidx|dalvik|com\.android)\./;
var LIBRARY_PATH = /node_modules\/|^node:|^internal\/|\(internal\/|<anonymous>|<frozen |\/site-packages\/|\/dist-packages\/|\/lib\/python\d|(?:^|\/)_pytest\/|(?:^|\/)pluggy\/|^\/rustc\/|\/rustlib\/|\/\.cargo\/registry\/|\/\.rustup\/|\/go\/src\/|\/libexec\/src\/|\/pkg\/mod\/|^\/usr\/(?:lib|local\/lib|share)\/|\/gems\/|\/lib\/ruby\/|^Swift\//;
function stackFrame(line) {
  const jvm = JVM_FRAME.exec(line);
  if (jvm !== null) {
    return { path: jvm[2], line: Number(jvm[3]), column: null, app: !JVM_LIBRARY.test(jvm[1]), linkable: false };
  }
  const served = URL_FRAME.exec(line);
  const match = served ?? FRAME_PATTERNS.reduce((found, pattern) => found ?? pattern.exec(line), null);
  if (match === null)
    return null;
  const lineNumber = Number(match[2]);
  if (!Number.isSafeInteger(lineNumber) || lineNumber < 1)
    return null;
  const path = served === null ? match[1] : servedPath(match[1]);
  return {
    path,
    line: lineNumber,
    column: match[3] ? Number(match[3]) : null,
    app: !LIBRARY_PATH.test(path),
    linkable: true
  };
}
function firstAppFrame(lines) {
  for (let index = 0;index < lines.length; index++) {
    const frame = stackFrame(lines[index]);
    if (frame?.app)
      return { ...frame, index };
  }
  return null;
}
function workspacePath(path, root) {
  let target = path.startsWith("file://") ? decodeURIComponentSafe(path.slice(7)) : path;
  if (target.startsWith("/")) {
    if (root === null)
      return null;
    const base = root.endsWith("/") ? root : `${root}/`;
    if (!target.startsWith(base))
      return null;
    target = target.slice(base.length);
  }
  target = target.replace(/^(?:\.\/)+/, "");
  if (target === "" || target.includes("\\") || target.split("/").some((part) => part === "" || part === "." || part === ".."))
    return null;
  return target;
}
function decodeURIComponentSafe(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
function commonDirectory(paths) {
  let common = null;
  for (const path of paths) {
    if (!path.startsWith("/"))
      continue;
    const directory = path.slice(0, path.lastIndexOf("/") + 1);
    if (common === null) {
      common = directory;
      continue;
    }
    let length = 0;
    while (length < common.length && length < directory.length && common[length] === directory[length])
      length++;
    common = common.slice(0, common.lastIndexOf("/", length - 1) + 1);
  }
  return common ?? "";
}
function displayPath(path, root, common) {
  const relative = workspacePath(path, root);
  if (relative !== null)
    return relative;
  const plain = path.startsWith("file://") ? decodeURIComponentSafe(path.slice(7)) : path;
  return common !== "" && plain.startsWith(common) && plain.length > common.length ? plain.slice(common.length) : plain;
}

// src/core/logs.ts
var LOG_LEVELS = ["fatal", "error", "warn", "info", "debug", "trace"];
var MAX_LOG_LINES = 20000;
var SHAPE_HINT6 = "Logs needs text, a list of lines, or a list of JSON log records";
var LEVEL_WORDS = {
  fatal: "fatal",
  panic: "fatal",
  crit: "fatal",
  critical: "fatal",
  emerg: "fatal",
  emergency: "fatal",
  alert: "fatal",
  f: "fatal",
  a: "fatal",
  error: "error",
  err: "error",
  e: "error",
  severe: "error",
  warn: "warn",
  warning: "warn",
  w: "warn",
  info: "info",
  information: "info",
  informational: "info",
  notice: "info",
  i: "info",
  debug: "debug",
  dbg: "debug",
  d: "debug",
  verbose: "debug",
  v: "debug",
  fine: "debug",
  config: "debug",
  trace: "trace",
  trc: "trace",
  finer: "trace",
  finest: "trace",
  silly: "trace"
};
function levelOf(value, scale = "pino") {
  if (typeof value === "string") {
    const word = value.trim().toLowerCase();
    if (/^\d+$/.test(word))
      return levelOf(Number(word), scale);
    return Object.hasOwn(LEVEL_WORDS, word) ? LEVEL_WORDS[word] : null;
  }
  if (typeof value !== "number" || !Number.isFinite(value))
    return null;
  if (scale === "python")
    return value >= 50 ? "fatal" : value >= 40 ? "error" : value >= 30 ? "warn" : value >= 20 ? "info" : value >= 10 ? "debug" : "trace";
  if (value >= 0 && value <= 7 && Number.isInteger(value))
    return value <= 2 ? "fatal" : value === 3 ? "error" : value === 4 ? "warn" : value <= 6 ? "info" : "debug";
  return value >= 60 ? "fatal" : value >= 50 ? "error" : value >= 40 ? "warn" : value >= 30 ? "info" : value >= 20 ? "debug" : "trace";
}
var LEVEL_TOKEN = "fatal|panic|crit(?:ical)?|emerg(?:ency)?|alert|err(?:or)?|severe|warn(?:ing)?|info(?:rmation)?|notice|debug|dbg|verbose|trace|trc";
var JSON_LEVEL = /"(?:level|severity|lvl|levelname|log\.level)"\s*:\s*"?([\w]+)"?/i;
var LOGFMT_LEVEL = /(?:^|\s)(?:level|lvl|severity|loglevel)=("?)(\w+)\1(?=\s|$)/i;
var BRACKET_LEVEL = new RegExp(`[[<(]\\s*(${LEVEL_TOKEN}|[EWIDVF])\\s*[\\]>)]`, "i");
var UPPER_LEVEL = /(?:^|[\s|:[(])(FATAL|PANIC|CRITICAL|CRIT|EMERG|ALERT|SEVERE|ERROR|ERR|WARNING|WARN|NOTICE|INFO|DEBUG|DBG|TRACE|VERBOSE|FINEST|FINER|FINE)(?=$|[\s|:\]),-])/;
var COMPILER_LEVEL = /(?:^|[\s:)])(fatal error|error|warning)(?:\[[\w-]+\]| TS\d+| [A-Z]{2,}\d+)?:\s/;
var LOGCAT_LEVEL = /^(?:\d+\s+\d+\s+)?([VDIWEFA])[/ ][^\s:]*(?:\s*\(\s*\d+\))?:/;
var KLOG_LEVEL = /^([IWEF])\d{4} \d{2}:\d{2}:\d{2}\.\d+/;
var ERROR_START = /^(?:Uncaught\s+)?(?:[\w$.]*(?:Error|Exception)(?:\s\[[\w-]+\])?(?::\s|$)|Traceback \(most recent call last\):|panic: |FAIL\b|FAILED\b|npm (?:ERR!|error)\s|\s*[×✗✕✘❌]\s)/;
var WARN_START = /^(?:npm (?:WARN|warn)\s|\s*⚠\s|(?:\(node:\d+\) )?\[?[\w]*Warning\]?:\s)/;
function textLevel(text) {
  const json = text.trimStart().startsWith("{") ? JSON_LEVEL.exec(text) : null;
  if (json !== null)
    return levelOf(json[1]);
  const logfmt = LOGFMT_LEVEL.exec(text);
  if (logfmt !== null)
    return levelOf(logfmt[2]);
  const syslog = /^<(\d{1,3})>/.exec(text);
  if (syslog !== null)
    return levelOf(Number(syslog[1]) % 8);
  const klog = KLOG_LEVEL.exec(text);
  if (klog !== null)
    return LEVEL_WORDS[klog[1].toLowerCase()];
  const logcat = LOGCAT_LEVEL.exec(text);
  if (logcat !== null)
    return LEVEL_WORDS[logcat[1].toLowerCase()];
  if (ERROR_START.test(text))
    return "error";
  if (WARN_START.test(text))
    return "warn";
  const head = text.slice(0, 64);
  const bracket = BRACKET_LEVEL.exec(head);
  if (bracket !== null && (bracket[1].length > 1 || /[A-Z]/.test(bracket[1])))
    return levelOf(bracket[1]);
  const upper = UPPER_LEVEL.exec(head);
  if (upper !== null)
    return levelOf(upper[1]);
  const compiler = COMPILER_LEVEL.exec(text);
  if (compiler !== null)
    return compiler[1] === "warning" ? "warn" : "error";
  const leading = /^(Error|Fatal|Panic|Warning|Warn|Info|Debug|Trace)\b:?\s/.exec(text);
  if (leading !== null)
    return levelOf(leading[1]);
  return null;
}
var STAMP = /^\[?(?:\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:[.,]\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2}|\sUTC)?|\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2}(?:[.,]\d{1,9})?|[A-Z][a-z]{2} [ \d]\d \d{2}:\d{2}:\d{2}(?:\.\d+)?|\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}|\d{2}:\d{2}:\d{2}(?:[.,]\d{1,9})?)\]?(?=\s|$)/;
function stampLength(text) {
  return STAMP.exec(text)?.[0].length ?? 0;
}
var LINKS = new RegExp([
  `File "([^"]+\\.(?:${CODE_EXTENSIONS}))", line (\\d+)()`,
  `(?<![\\w./@-])((?:[A-Za-z]:)?[\\w./@+-]*[\\w@+-]\\.(?:${CODE_EXTENSIONS}))\\((\\d+),(\\d+)\\)`,
  `(?<![\\w.:/@-])(?:file:\\/\\/)?((?:[A-Za-z]:)?[\\w./@+-]*[\\w@+-]\\.(?:${CODE_EXTENSIONS})):(\\d+)(?::(\\d+))?(?![\\w.])`
].join("|"), "g");
function findLinks(text) {
  const links = [];
  for (const match of text.matchAll(LINKS)) {
    const group = match[1] !== undefined ? 1 : match[4] !== undefined ? 4 : 7;
    const line = Number(match[group + 1]);
    if (!Number.isSafeInteger(line) || line < 1)
      continue;
    const column = match[group + 2] ? Number(match[group + 2]) : null;
    links.push({ start: match.index, end: match.index + match[0].length, path: match[group], line, column });
  }
  return links;
}
var CONTROL = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g;
function emptyCounts2() {
  return { fatal: 0, error: 0, warn: 0, info: 0, debug: 0, trace: 0 };
}
function readLogs(value) {
  if (typeof value === "string")
    return { ok: true, output: fromText(value) };
  if (!Array.isArray(value)) {
    if (value !== undefined && value !== null && isPlainObject(value)) {
      for (const key of ["logs", "entries", "records", "lines", "events"]) {
        const inner = value[key];
        if (Array.isArray(inner))
          return readLogs(inner);
      }
    }
    return { ok: false, error: SHAPE_HINT6 };
  }
  const items = value;
  if (items.length === 0)
    return { ok: true, output: fromText("") };
  const records = items.filter((item) => isPlainObject(item) && isLogRecord(item)).length;
  if (records > 0 && records >= items.length / 2)
    return { ok: true, output: fromRecords(items) };
  const lines = items.map((item) => typeof item === "string" ? item : typeof item === "number" || typeof item === "boolean" ? String(item) : JSON.stringify(item));
  return { ok: true, output: fromText(lines.join(`
`)) };
}
var MESSAGE_KEYS = ["msg", "message", "event", "@message", "text", "log", "MESSAGE"];
var LEVEL_KEYS = ["level", "severity", "lvl", "levelname", "level_name", "loglevel", "log.level", "@level", "PRIORITY"];
var TIME_KEYS = ["time", "timestamp", "ts", "@timestamp", "t", "datetime", "asctime", "date", "__REALTIME_TIMESTAMP"];
var ERROR_KEYS = ["err", "error", "exception", "exc_info", "stack", "stack_trace", "stacktrace"];
function isLogRecord(item) {
  return [...MESSAGE_KEYS, ...LEVEL_KEYS, "levelno"].some((key) => Object.hasOwn(item, key));
}
function first2(record, keys) {
  for (const key of keys)
    if (Object.hasOwn(record, key) && record[key] !== null && record[key] !== "")
      return [key, record[key]];
  return null;
}
function recordTime(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value > 1000000000000000 ? value / 1000 : value < 100000000000 ? value * 1000 : value;
  }
  if (typeof value === "string" && /\d{4}-\d{2}-\d{2}|\d{2}:\d{2}/.test(value)) {
    const parsed = Date.parse(/^\d{4}-\d{2}-\d{2} \d/.test(value) ? value.replace(" ", "T").replace(",", ".") : value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}
function valueText(value) {
  if (typeof value === "string")
    return /[\s"=]/.test(value) || value === "" ? JSON.stringify(value) : value;
  const json = JSON.stringify(value) ?? "null";
  return json.length > 160 ? `${json.slice(0, 159)}…` : json;
}
function fromRecords(items) {
  const records = items.map((item) => isPlainObject(item) ? item : null);
  const objects = records.filter((record) => record !== null);
  const context = [];
  if (objects.length >= 2) {
    const skip = new Set([...MESSAGE_KEYS, ...LEVEL_KEYS, ...TIME_KEYS, ...ERROR_KEYS, "levelno"]);
    for (const [key, value] of Object.entries(objects[0])) {
      if (skip.has(key) || typeof value === "object" && value !== null)
        continue;
      if (objects.every((record) => Object.hasOwn(record, key) && record[key] === value))
        context.push([key, valueText(value)]);
    }
  }
  const shared = new Set(context.map(([key]) => key));
  const times = objects.map((record) => {
    const found = first2(record, TIME_KEYS);
    return found === null ? null : recordTime(found[1]);
  });
  const known = times.filter((time) => time !== null);
  const oneDay = known.length > 0 && known.every((time) => new Date(time).toISOString().slice(0, 10) === new Date(known[0]).toISOString().slice(0, 10));
  const lines = [];
  const counts = emptyCounts2();
  let objectIndex = 0;
  for (const record of records) {
    if (record === null)
      continue;
    const time = times[objectIndex++];
    const levelField = first2(record, LEVEL_KEYS);
    const level = levelField !== null ? levelOf(levelField[1]) : Object.hasOwn(record, "levelno") ? levelOf(record.levelno, "python") : null;
    if (level !== null)
      counts[level]++;
    const message = first2(record, MESSAGE_KEYS);
    const used = new Set([levelField?.[0], message?.[0], first2(record, TIME_KEYS)?.[0], "levelno"]);
    const continuation = [];
    const fields = [];
    for (const [key, value] of Object.entries(record)) {
      if (used.has(key) || shared.has(key))
        continue;
      if (ERROR_KEYS.includes(key)) {
        const stack = typeof value === "string" ? value : isPlainObject(value) && typeof value.stack === "string" ? value.stack : null;
        if (stack !== null && stack.includes(`
`)) {
          continuation.push(...stack.replace(/\s+$/, "").split(`
`));
          continue;
        }
      }
      fields.push(`${key}=${valueText(value)}`);
    }
    const stamp = time === null ? "" : formatStamp(time, oneDay);
    const body = message === null ? "" : typeof message[1] === "string" ? message[1] : JSON.stringify(message[1]);
    const [head, ...wrapped] = body.replace(/\s+$/, "").split(`
`);
    const prefix = stamp === "" ? "" : `${stamp} `;
    const tail = fields.length === 0 ? "" : `${head === "" ? "" : "  "}${fields.join(" ")}`;
    const text = `${prefix}${head}${tail}`.replace(CONTROL, "");
    const quiet = [];
    if (stamp !== "")
      quiet.push([0, stamp.length]);
    if (tail !== "")
      quiet.push([text.length - tail.length, text.length]);
    lines.push(makeLine(lines.length + 1, text, null, level, false, quiet, stamp.length));
    for (const extra of [...wrapped, ...continuation]) {
      const plain = extra.replace(CONTROL, "");
      lines.push(makeLine(lines.length + 1, plain, null, level, true, [], 0));
    }
  }
  return { lines, format: "records", counts, context, dropped: 0, utc: known.length > 0 };
}
function pad(n, width = 2) {
  return String(n).padStart(width, "0");
}
function formatStamp(ms, oneDay) {
  const date = new Date(ms);
  const clock = `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}.${pad(date.getUTCMilliseconds(), 3)}`;
  return oneDay ? clock : `${date.toISOString().slice(0, 10)} ${clock}`;
}
function makeLine(number, text, segments, level, continued, quiet, stamp) {
  return { number, text, segments, level, continued, quiet, stamp, links: findLinks(text) };
}
function lastDraw(line) {
  const trimmed = line.endsWith("\r") ? line.slice(0, -1) : line;
  const at = trimmed.lastIndexOf("\r");
  return at === -1 ? trimmed : trimmed.slice(at + 1);
}
function jsonLines(lines) {
  const filled = lines.filter((line) => line.trim() !== "");
  if (filled.length < 2 || !filled.every((line, index) => index >= 20 || line.trimStart().startsWith("{")))
    return null;
  const parsed = [];
  for (const line of filled) {
    try {
      parsed.push(JSON.parse(line));
    } catch {
      parsed.push(line);
    }
  }
  const records = parsed.filter((item) => isPlainObject(item) && isLogRecord(item)).length;
  return records >= filled.length * 0.8 ? parsed : null;
}
function fromText(input) {
  const all = input.replace(/\r\n/g, `
`).split(`
`).map(lastDraw);
  while (all.length > 0 && all[all.length - 1].trim() === "")
    all.pop();
  const blank = all.findIndex((line) => line.trim() !== "");
  if (blank > 0)
    all.splice(0, blank);
  const dropped = Math.max(0, all.length - MAX_LOG_LINES);
  const kept = dropped > 0 ? all.slice(dropped) : all;
  if (!input.includes("\x1B")) {
    const records = jsonLines(kept);
    if (records !== null)
      return { ...fromRecords(records), dropped };
  }
  const styled = input.includes("\x1B") || input.includes("") ? ansiLines(kept.join(`
`)) : null;
  const texts = styled === null ? kept.map((line) => line.replace(CONTROL, "")) : [];
  const segments = [];
  if (styled !== null) {
    for (const line of styled) {
      const clean = line.map((segment) => ({ ...segment, text: segment.text.replace(CONTROL, "") })).filter((segment) => segment.text !== "");
      segments.push(clean);
      texts.push(clean.map((segment) => segment.text).join(""));
    }
  }
  const stamps = texts.map(stampLength);
  const own = texts.map((text, index) => text.trim() === "" ? null : textLevel(text.slice(stamps[index]).trimStart()));
  const filled = texts.filter((text) => text.trim() !== "").length;
  const timestamped = filled > 0 && stamps.filter((stamp) => stamp > 0).length >= filled * 0.5;
  const leveled = !timestamped && filled > 0 && own.filter((level) => level !== null).length >= filled * 0.5;
  const counts = emptyCounts2();
  const lines = [];
  let entryLevel = null;
  texts.forEach((text, index) => {
    const stamp = stamps[index];
    const continued = lines.length > 0 && (timestamped ? stamp === 0 : leveled && own[index] === null);
    let level;
    if (continued)
      level = entryLevel;
    else {
      level = own[index];
      if (level !== null)
        counts[level]++;
      entryLevel = level;
    }
    lines.push(makeLine(index + 1, text, styled === null ? null : segments[index], level, continued, stamp > 0 ? [[0, stamp]] : [], stamp));
  });
  return { lines, format: "text", counts, context: [], dropped, utc: false };
}
function foldRepeats(lines, indices) {
  const rows = [];
  let previous = null;
  for (const index of indices) {
    const line = lines[index];
    const key = `${line.level}|${line.text.slice(line.stamp)}`;
    const last = rows[rows.length - 1];
    if (last !== undefined && key === previous && line.text.trim() !== "" && index === last.index + last.count) {
      rows[rows.length - 1] = { index: last.index, count: last.count + 1 };
    } else {
      rows.push({ index, count: 1 });
    }
    previous = key;
  }
  return rows;
}
function firstError(lines) {
  return lines.findIndex((line) => (line.level === "error" || line.level === "fatal") && !line.continued);
}

// src/core/stack-trace.ts
var SHAPE_HINT7 = "StackTrace needs an error's text with its stack, or {name, message, stack}";
function section(header, relation, depth, indent = 0) {
  const { type, message } = splitHeader(header);
  return { type, message, frames: [], omitted: 0, fields: [], relation, depth, indent, braces: false };
}
function splitHeader(text) {
  const trimmed = text.trim();
  const match = /^((?:[A-Za-z_$][\w$]*[.:/]{1,2})*[A-Za-z_$][\w$]*(?: ?\[[\w-]+\])?)(?::(?:\s+|$)([\s\S]*))?$/.exec(trimmed);
  if (match !== null && (match[2] !== undefined || /(?:Error|Exception|Throwable|Panic|Warning|Interrupt|Exit)$/.test(match[1]))) {
    return { type: match[1], message: (match[2] ?? "").trim() };
  }
  return { type: "", message: trimmed };
}
function appendMessage(target, line) {
  target.message = target.message === "" ? line : `${target.message}
${line}`;
}
function frame(text, fn, location, app, source = null) {
  return { text: text.trim(), fn: fn === null || fn.trim() === "" ? null : fn.trim(), location, app, source };
}
function readTrace2(value) {
  if (value !== undefined && value !== null && typeof value === "object" && !Array.isArray(value)) {
    if (!isPlainObject(value))
      return { ok: false, error: SHAPE_HINT7 };
    const parsed = fromObject(value, null, 0, 0);
    if (parsed === null)
      return { ok: false, error: SHAPE_HINT7 };
    return { ok: true, trace: finish(parsed.parsed, parsed.raw) };
  }
  const text = Array.isArray(value) ? value.every((line) => typeof line === "string") ? value.join(`
`) : null : typeof value === "string" ? value : null;
  if (text === null)
    return { ok: false, error: SHAPE_HINT7 };
  const raw = clean(text);
  if (raw === "")
    return { ok: false, error: "The trace is empty" };
  return { ok: true, trace: finish(parse2(raw), raw) };
}
function clean(text) {
  return stripAnsi(text).replace(/\r\n?/g, `
`).replace(/^(?:[ \t]*\n)+/, "").trimEnd();
}
function finish(parsed, raw) {
  const sections = parsed.sections.filter((s, index) => index === 0 || s.type !== "" || s.message !== "" || s.frames.length > 0).map(({ type, message, frames, omitted, fields, relation, depth }) => ({ type, message, frames, omitted, fields, relation, depth }));
  return { language: parsed.language, sections, notes: parsed.notes, reversed: parsed.reversed, raw };
}
function field(record, keys) {
  for (const key of keys)
    if (Object.hasOwn(record, key) && record[key] !== null)
      return record[key];
  return;
}
function fieldText(value) {
  if (typeof value === "string")
    return value;
  if (Array.isArray(value) && value.every((line) => typeof line === "string"))
    return value.join(`
`);
  return null;
}
function fromObject(record, relation, depth, level) {
  const name = fieldText(field(record, ["name", "type", "errorType", "class"]))?.trim() ?? "";
  const message = fieldText(field(record, ["message", "msg", "reason", "value"])) ?? "";
  const stack = fieldText(field(record, ["stack", "stacktrace", "traceback", "backtrace"]));
  if (name === "" && message === "" && stack === null)
    return null;
  const header = name === "" ? message : message === "" ? name : `${name}: ${message}`;
  let text = clean(stack ?? header);
  if (stack !== null) {
    const first = text.split(`
`, 1)[0].trim();
    const framesOnly = first === "" || stackFrame(first) !== null || /^at\s|@/.test(first) || /^\s/.test(text);
    if (framesOnly && header !== "" && !(message !== "" && first.includes(message.split(`
`, 1)[0])))
      text = `${header}
${text}`;
  }
  const parsed = parse2(text);
  const sections = parsed.sections;
  if (sections.length > 0) {
    sections[0].relation = relation;
    for (const each of sections)
      each.depth += depth;
  }
  let raw = text;
  if (level < 8) {
    const cause = field(record, ["cause"]);
    if (cause !== undefined && isPlainObject(cause)) {
      const read = fromObject(cause, "cause", depth, level + 1);
      if (read !== null) {
        sections.push(...read.parsed.sections);
        raw += `
Caused by: ${read.raw}`;
      }
    }
    const errors = field(record, ["errors"]);
    if (Array.isArray(errors)) {
      for (const item of errors.slice(0, 50)) {
        if (!isPlainObject(item))
          continue;
        const read = fromObject(item, "member", depth + 1, level + 1);
        if (read !== null) {
          sections.push(...read.parsed.sections);
          raw += `
  ${read.raw.split(`
`).join(`
  `)}`;
        }
      }
    }
  }
  return { parsed, raw };
}
var PYTHON = /^\s*Traceback \(most recent call last\):\s*$/m;
var GO = /^(?:panic|fatal error): /m;
var RUST = /^thread '[^']*'(?: \(\d+\))? panicked at /m;
var DOTNET = /^\s*at \S.*\) in \S.*:line \d+\s*$|^\s*---> \S|^Unhandled exception\. /m;
var JAVA = /^\s*at [\w$.<>/-]+\((?:[\w$.-]+\.(?:java|kt|kts|scala|groovy|clj)(?::\d+)?|Native Method|Unknown Source)\)\s*$/m;
var RUBY = /^\S+?:\d+:in [`'].*?': [\s\S]*?\([\w:]+\)\s*$|^\s+from \S+?:\d+:in [`']/m;
var SWIFT = /^\S+?\.swift:\d+: Fatal error: /m;
function parse2(text) {
  if (PYTHON.test(text))
    return parsePython(text);
  if (GO.test(text) && /\.go:\d+/.test(text))
    return parseGo(text);
  if (RUST.test(text))
    return parseRust(text);
  if (DOTNET.test(text))
    return parseDotnet(text);
  if (JAVA.test(text))
    return parseJava(text);
  if (RUBY.test(text))
    return parseRuby(text);
  if (SWIFT.test(text))
    return parseSwift(text);
  return parseJavaScript(text);
}
var V8_FRAME = /^at\s+(?:(.+?)\s+\((.*)\)|(.+))$/;
var AT_SIGN_FRAME = /^([^\s@]*)@(\S.*?)$/;
var RUNTIME_NOTE = /^(?:Node\.js|Deno|Bun) v\d[\w.-]*$/;
var OMITTED = /^\.\.\. (\d+) lines? matching cause stack trace \.\.\.$/;
var PROPERTY = /^((?:[\w$]+|'[^']*'|"[^"]*"|\[[\w$.]+\])):\s(.*?),?$/;
function parseJavaScript(text) {
  const lines = text.split(`
`);
  const sections = [];
  const notes = [];
  const lists = [];
  let browser = false;
  let start = 0;
  if (/^(?:file:\/\/)?\S+:\d+$/.test(lines[0].trim()) && lines.slice(1, 4).some((line) => /^\s*\^+\s*$/.test(line))) {
    const blank = lines.findIndex((line, index) => index > 0 && line.trim() === "");
    start = blank === -1 ? 1 : blank + 1;
  }
  const current = () => sections[sections.length - 1];
  const open = (header, relation, indent) => {
    let depth = 0;
    if (relation === "member")
      depth = (lists[lists.length - 1]?.depth ?? 0) + 1;
    else if (relation !== null) {
      const before = [...sections].reverse();
      const owner = before.find((s) => s.indent < indent) ?? before.find((s) => s.indent <= indent);
      depth = owner?.depth ?? 0;
    }
    let body = header.trim();
    let braces = false;
    if (body.endsWith(" {")) {
      body = body.slice(0, -2).trimEnd();
      braces = true;
    }
    const bracketed = /^\[(.*)\]$/.exec(body);
    if (bracketed !== null)
      body = bracketed[1];
    const made = section(body.replace(/^Uncaught (?:\(in promise\) )?/, ""), relation, depth, indent);
    made.braces = braces;
    sections.push(made);
    return made;
  };
  for (let index = start;index < lines.length; index++) {
    const line = lines[index];
    const trimmed = line.trim();
    const indent = line.length - line.trimStart().length;
    if (trimmed === "")
      continue;
    if (RUNTIME_NOTE.test(trimmed)) {
      notes.push(trimmed);
      continue;
    }
    const omitted = OMITTED.exec(trimmed);
    if (omitted !== null) {
      if (current() !== undefined)
        current().omitted += Number(omitted[1]);
      continue;
    }
    let body = trimmed;
    let braces = false;
    if (/^at\s/.test(body)) {
      body = body.replace(/,$/, "");
      if (body.endsWith(" {")) {
        body = body.slice(0, -2);
        braces = true;
      }
    }
    const v8 = V8_FRAME.exec(body);
    const atSign = v8 === null && (!body.includes(" ") || body.endsWith("@[native code]")) ? AT_SIGN_FRAME.exec(body) : null;
    if (v8 !== null || atSign !== null && (stackFrame(body) !== null || /@\[native code\]$|@(?:https?|file|webpack[\w-]*|blob|chrome-extension|moz-extension):/.test(body))) {
      if (atSign !== null)
        browser = true;
      const target = current() ?? open("", null, indent);
      const location = stackFrame(body);
      const fn = v8 !== null ? v8[1] ?? null : atSign[1];
      target.frames.push(frame(body, fn, location, location?.app ?? false));
      if (braces)
        target.braces = true;
      continue;
    }
    if (/^\[errors\]: \[$/.test(trimmed)) {
      lists.push({ indent, members: null, depth: current()?.depth ?? 0 });
      continue;
    }
    if (/^[\]}],?$/.test(trimmed)) {
      if (trimmed.startsWith("]") && lists.length > 0)
        lists.pop();
      else if (current() !== undefined)
        current().braces = false;
      continue;
    }
    const cause = /^(?:\[cause\]:|Caused by:)\s*(.*)$/.exec(trimmed);
    if (cause !== null) {
      open(cause[1], "cause", indent);
      continue;
    }
    const list = lists[lists.length - 1];
    if (list !== undefined && (list.members === null ? indent > list.indent : indent === list.members)) {
      list.members = indent;
      open(trimmed.replace(/,$/, ""), "member", indent);
      continue;
    }
    const target = current();
    if (target === undefined) {
      open(trimmed, null, indent);
      continue;
    }
    if (target.braces) {
      const property = PROPERTY.exec(trimmed);
      if (property !== null) {
        target.fields.push([property[1].replace(/^['"[]|['"\]]$/g, ""), property[2].replace(/^'(.*)'$/, "$1")]);
        if (property[2].endsWith("{") || property[2].endsWith("["))
          target.braces = true;
        continue;
      }
    }
    if (target.frames.length === 0) {
      appendMessage(target, trimmed);
      continue;
    }
    const location = stackFrame(line);
    if (location !== null)
      target.frames.push(frame(trimmed, null, location, location.app));
  }
  const hasV8 = sections.some((s) => s.frames.some((f) => f.text.startsWith("at ")));
  return { language: browser || hasV8 ? "javascript" : "text", sections: sections.length > 0 ? sections : [section(text, null, 0)], notes, reversed: false };
}
var PYTHON_FRAME = /^(\s*)File "([^"]+)", line (\d+)(?:, in (.+))?$/;
var PYTHON_CHAIN = {
  "The above exception was the direct cause of the following exception:": "cause",
  "During handling of the above exception, another exception occurred:": "context"
};
function parsePython(text) {
  const chunks = [{ lines: [], joined: null }];
  for (const line of text.split(`
`)) {
    const relation = PYTHON_CHAIN[line.trim()];
    if (relation !== undefined)
      chunks.push({ lines: [], joined: relation });
    else
      chunks[chunks.length - 1].lines.push(line);
  }
  const read = chunks.map((chunk) => {
    const lines = chunk.lines;
    const begin = lines.findIndex((line) => PYTHON.test(line));
    const frames = [];
    let exception = [];
    for (let index = begin + 1;index < lines.length; index++) {
      const line = lines[index];
      const match = PYTHON_FRAME.exec(line);
      if (match !== null) {
        const depth = match[1].length;
        let source = null;
        while (index + 1 < lines.length) {
          const next = lines[index + 1];
          if (next.trim() !== "" && next.length - next.trimStart().length <= depth)
            break;
          index++;
          if (source === null && next.trim() !== "" && !/^\s*[~^]+\s*$/.test(next))
            source = next.trim();
        }
        const location = stackFrame(line);
        frames.push(frame(line, match[4] ?? null, location, location?.app ?? false, source));
        continue;
      }
      if (line.trim() !== "") {
        exception = lines.slice(index).filter((rest, at, all) => rest.trim() !== "" || at < all.length - 1);
        break;
      }
    }
    const header = exception.join(`
`).trim();
    const made = section(header, null, 0);
    if (begin === -1)
      made.message = lines.join(`
`).trim();
    made.frames = frames.reverse();
    return { made, joined: chunk.joined };
  });
  const sections = [];
  for (let index = read.length - 1;index >= 0; index--) {
    const made = read[index].made;
    made.relation = index === read.length - 1 ? null : read[index + 1].joined;
    sections.push(made);
  }
  return { language: "python", sections, notes: [], reversed: true };
}
function parseGo(text) {
  const lines = text.split(`
`);
  const notes = [];
  const head = lines.findIndex((line) => GO.test(line));
  const match = /^(panic|fatal error): ([\s\S]*)$/.exec(lines[head]);
  const made = section("", null, 0);
  made.type = match?.[1] ?? "panic";
  made.message = (match?.[2] ?? "").replace(/ \[recovered\]$/, "");
  let index = head + 1;
  for (;index < lines.length && !/^goroutine \d+ \[/.test(lines[index]); index++) {
    const trimmed = lines[index].trim();
    if (trimmed === "")
      continue;
    if (/^\[signal /.test(trimmed))
      notes.push(trimmed);
    else
      appendMessage(made, trimmed);
  }
  let goroutines = 0;
  for (;index < lines.length; index++) {
    const line = lines[index];
    if (/^goroutine \d+ \[/.test(line)) {
      goroutines++;
      if (goroutines === 1)
        notes.push(line.replace(/:$/, ""));
      continue;
    }
    if (/^exit status \d+$/.test(line.trim())) {
      notes.push(line.trim());
      continue;
    }
    if (goroutines !== 1 || line.trim() === "" || /^\s/.test(line))
      continue;
    const next = lines[index + 1] ?? "";
    const location = /^\s+\S+:\d+/.test(next) ? stackFrame(next) : null;
    if (location !== null)
      index++;
    const fn = line.replace(/\((?:[^()]|\([^()]*\))*\)$/, "").replace(/ in goroutine \d+$/, "");
    const library = location === null || !location.app || /^runtime\./.test(fn);
    made.frames.push(frame(location === null ? line : `${line.trim()} ${next.trim()}`, fn, location, !library));
  }
  if (goroutines > 1)
    notes.push(`${goroutines - 1} other ${goroutines === 2 ? "goroutine" : "goroutines"}`);
  return { language: "go", sections: [made], notes, reversed: false };
}
var RUST_HEAD = /^thread '([^']*)'(?: \(\d+\))? panicked at (?:'([\s\S]*?)', )?(\S+?:\d+:\d+):?\s*$/;
var RUST_RUNTIME = /^(?:<?(?:std|core|alloc|test|tokio|futures)::|<[^>]*\b(?:std|core|alloc)::|__rustc::|rust_begin_unwind|__rust_|_?start$|__libc_start|start_thread|_?main$|<unknown>$)/;
function parseRust(text) {
  const lines = text.split(`
`);
  const notes = [];
  const head = lines.findIndex((line) => RUST.test(line));
  const match = RUST_HEAD.exec(lines[head]);
  const made = section("", null, 0);
  made.type = "panic";
  if (match !== null) {
    notes.push(`thread '${match[1]}'`);
    if (match[2] !== undefined)
      made.message = match[2];
  }
  let index = head + 1;
  for (;index < lines.length; index++) {
    const trimmed = lines[index].trim();
    if (trimmed === "stack backtrace:")
      break;
    if (trimmed.startsWith("note: "))
      notes.push(trimmed.slice(6));
    else if (trimmed !== "" && match?.[2] === undefined)
      appendMessage(made, trimmed);
  }
  for (index++;index < lines.length; index++) {
    const numbered = /^\s*\d+:\s+(.+)$/.exec(lines[index]);
    if (numbered === null)
      continue;
    const next = lines[index + 1] ?? "";
    const location = /^\s+at\s/.test(next) ? stackFrame(next) : null;
    if (location !== null)
      index++;
    const fn = numbered[1].trim();
    const app = !RUST_RUNTIME.test(fn) && (location === null || location.app);
    made.frames.push(frame(location === null ? fn : `${fn} ${next.trim()}`, fn, location, app));
  }
  if (made.frames.length === 0 && match !== null) {
    const location = stackFrame(`panicked at ${match[3]}`);
    made.frames.push(frame(match[3], null, location, location?.app ?? false));
  }
  return { language: "rust", sections: [made], notes, reversed: false };
}
var DOTNET_FRAME = /^at\s+(.+?)(?:\s+in\s+(.+):line\s+(\d+))?$/;
var DOTNET_RUNTIME = /^(?:System|Microsoft|Xunit|NUnit|Internal)\./;
function parseDotnet(text) {
  const sections = [];
  const open = [];
  for (const line of text.split(`
`)) {
    const trimmed = line.trim();
    if (trimmed === "" || /^--- End of stack trace from previous location/.test(trimmed))
      continue;
    if (/^--- End of inner exception stack trace ---$/.test(trimmed)) {
      if (open.length > 1)
        open.pop();
      continue;
    }
    const inner = /^---> (.*)$/.exec(trimmed);
    if (inner !== null && open.length > 0) {
      const made = section(inner[1], "cause", 0);
      sections.push(made);
      open.push(made);
      continue;
    }
    const match = DOTNET_FRAME.exec(trimmed);
    const target = open[open.length - 1];
    if (match !== null && target !== undefined) {
      const location = match[2] === undefined ? null : stackFrame(line);
      const app = !DOTNET_RUNTIME.test(match[1]) && (location === null || location.app);
      target.frames.push(frame(trimmed, match[1], location, app));
      continue;
    }
    if (target === undefined) {
      const made = section(trimmed.replace(/^Unhandled exception\.\s*/, ""), null, 0);
      sections.push(made);
      open.push(made);
    } else if (target.frames.length === 0)
      appendMessage(target, trimmed);
  }
  return { language: "dotnet", sections, notes: [], reversed: false };
}
var JVM_AT = /^at\s+([\w$.<>/-]+)\((.*)\)$/;
function parseJava(text) {
  const sections = [];
  const notes = [];
  for (const line of text.split(`
`)) {
    const trimmed = line.trim();
    if (trimmed === "")
      continue;
    const tabs = /^\t*/.exec(line)[0].length;
    const target = sections[sections.length - 1];
    const at = JVM_AT.exec(trimmed);
    if (at !== null && target !== undefined) {
      const location = stackFrame(line);
      const app = location !== null ? location.app : !JVM_LIBRARY.test(at[1]) && at[2] !== "Native Method";
      target.frames.push(frame(trimmed, at[1], location, app));
      continue;
    }
    const more = /^\.\.\. (\d+) (?:more|common frames omitted)$/.exec(trimmed);
    if (more !== null) {
      if (target !== undefined)
        target.omitted += Number(more[1]);
      continue;
    }
    const linked = /^(Caused by|Suppressed): (.*)$/.exec(trimmed);
    if (linked !== null) {
      sections.push(section(linked[2], linked[1] === "Caused by" ? "cause" : "suppressed", tabs));
      continue;
    }
    if (target === undefined) {
      const thread = /^Exception in thread "([^"]*)" (.*)$/.exec(trimmed);
      if (thread !== null)
        notes.push(`thread "${thread[1]}"`);
      else if (/^(?:FATAL EXCEPTION|Process): /.test(trimmed)) {
        notes.push(trimmed);
        continue;
      }
      sections.push(section(thread?.[2] ?? trimmed, null, 0));
      continue;
    }
    if (target.frames.length === 0)
      appendMessage(target, trimmed);
  }
  return { language: "java", sections, notes, reversed: false };
}
var RUBY_FRAME = /^(?:from\s+)?(.+?):(\d+):in [`'](.*?)'(?::\s([\s\S]*))?$/;
function parseRuby(text) {
  const lines = text.split(`
`);
  let made = null;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "")
      continue;
    const match = RUBY_FRAME.exec(trimmed);
    if (match === null) {
      if (made === null)
        made = section(trimmed, null, 0);
      else if (made.frames.length <= 1)
        appendMessage(made, trimmed);
      continue;
    }
    if (made === null) {
      const error = /^([\s\S]*?) \(([\w:]+)\)$/.exec(match[4] ?? "");
      made = section("", null, 0);
      made.type = error?.[2] ?? "";
      made.message = error?.[1] ?? match[4] ?? "";
    }
    const location = stackFrame(`${match[1]}:${match[2]}:in`);
    made.frames.push(frame(trimmed.replace(/:\s[\s\S]*$/, ""), match[3], location, location?.app ?? false));
  }
  return { language: "ruby", sections: made === null ? [] : [made], notes: [], reversed: false };
}
function parseSwift(text) {
  const sections = [];
  const notes = [];
  for (const line of text.split(`
`)) {
    const match = /^(\S+?\.swift):(\d+): Fatal error: (.*)$/.exec(line.trim());
    if (match === null) {
      if (line.trim() !== "" && sections.length === 0)
        notes.push(line.trim());
      continue;
    }
    const made = section("", null, 0);
    made.type = "Fatal error";
    made.message = match[3];
    const location = stackFrame(`${match[1]}:${match[2]}`);
    made.frames.push(frame(`${match[1]}:${match[2]}`, null, location, location?.app ?? false));
    sections.push(made);
  }
  return { language: "swift", sections, notes, reversed: false };
}
function frameRows(frames, unfolded) {
  const rows = [];
  for (let index = 0;index < frames.length; ) {
    let end = index;
    while (end < frames.length && !frames[end].app)
      end++;
    if (end - index >= 2 && !unfolded.has(index)) {
      rows.push({ type: "fold", start: index, count: end - index });
      index = end;
    } else {
      const stop = Math.max(end, index + 1);
      for (;index < stop; index++)
        rows.push({ type: "frame", index });
    }
  }
  return rows;
}
function relationLabel(relation, member) {
  switch (relation) {
    case "cause":
      return "Caused by";
    case "context":
      return "While handling";
    case "suppressed":
      return "Suppressed";
    case "member":
      return member === null ? "Error" : `Error ${member.index} of ${member.count}`;
    default:
      return "";
  }
}
function memberPlaces(sections) {
  const places = sections.map(() => null);
  for (let index = 0;index < sections.length; index++) {
    if (sections[index].relation !== "member" || places[index] !== null)
      continue;
    const depth = sections[index].depth;
    const group = [];
    for (let at = index;at < sections.length && sections[at].depth >= depth; at++) {
      if (sections[at].depth === depth && sections[at].relation === "member")
        group.push(at);
    }
    group.forEach((at, position) => places[at] = { index: position + 1, count: group.length });
  }
  return places;
}

// src/core/environments.ts
var KIND_LABEL = {
  checkout: "Project checkout",
  worktree: "Worktree",
  "managed-worktree": "Managed worktree",
  personal: "Personal workspace",
  folder: "Folder",
  other: "Environment"
};
var LIFE_LABEL = {
  ready: null,
  creating: "Being created",
  error: "Failed to set up",
  retiring: "Being removed",
  destroyed: "Destroyed",
  "host-gone": "Machine removed"
};
function folderName(path) {
  return path?.split(/[\\/]/).filter((segment) => segment !== "").pop() ?? null;
}
function environmentTitle(environment) {
  return environment.branch ?? environment.name ?? folderName(environment.path) ?? environment.id;
}
function kindLabel(environment) {
  if (environment.kind === "other" && environment.provider !== null)
    return environment.provider;
  const folder = environment.kind === "checkout" ? folderName(environment.path) : null;
  return folder === null || folder === environment.branch ? KIND_LABEL[environment.kind] : `${KIND_LABEL[environment.kind]} · ${folder}`;
}
function liveThreads(environment) {
  return environment.threads.filter((thread) => !thread.archived);
}
function defaultEnvironments(environments) {
  const live = environments.filter((environment) => environment.threadCounts.live > 0);
  return live.length === 0 ? { shown: environments, filtered: false } : { shown: live, filtered: live.length < environments.length };
}
function threadSummary(environment) {
  const { total, live, running, needsInput } = environment.threadCounts;
  if (total === 0)
    return "No threads";
  const archived = total - live;
  return [
    running > 0 ? `${running} running` : "",
    needsInput > 0 ? `${needsInput} need${needsInput === 1 ? "s" : ""} input` : "",
    live > 0 ? `${live} live` : "",
    archived > 0 ? `${archived} archived` : ""
  ].filter((part) => part !== "").join(" · ");
}
var COUNT = new Intl.NumberFormat("en-US");
function aheadBehindLabel(status) {
  if (status.onBase || status.ahead === null || status.behind === null)
    return "";
  if (status.ahead === 0 && status.behind === 0)
    return `even with ${status.base}`;
  return `${COUNT.format(status.ahead)} ahead, ${COUNT.format(status.behind)} behind ${status.base}`;
}
function uncommittedLabel(status) {
  const { files, additions, deletions } = status.uncommitted;
  if (files === 0)
    return "clean";
  return `${COUNT.format(files)} file${files === 1 ? "" : "s"} +${COUNT.format(additions)} −${COUNT.format(deletions)} uncommitted`;
}

// src/core/tracking.ts
var DAY_MS = 86400000;
function record2(value) {
  return value !== undefined && isPlainObject(value) ? value : null;
}
function str8(value) {
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  if (typeof value !== "string")
    return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}
function plural2(count, noun) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}
function parseDay(value) {
  if (typeof value !== "string")
    return null;
  const match = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:$|[T\s])/.exec(value);
  if (match === null)
    return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day)
    return null;
  return date.getTime() / DAY_MS;
}
function localDay(now) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS;
}
function utc(day) {
  return new Date(day * DAY_MS);
}
function isoDay(day) {
  return utc(day).toISOString().slice(0, 10);
}
var SHORT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
var LONG = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
var MONTH = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
var MONTH_YEAR = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
var WEEKDAY = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
function formatDay(day, today) {
  return (utc(day).getUTCFullYear() === utc(today).getUTCFullYear() ? SHORT : LONG).format(utc(day));
}
function formatRange(start, end, today) {
  return start === end ? formatDay(start, today) : `${formatDay(start, today)} – ${formatDay(end, today)}`;
}
function formatDays(days) {
  if (days >= 14 && days % 7 === 0)
    return plural2(days / 7, "week");
  return plural2(days, "day");
}
function relativeDue(due, today) {
  const delta = due - today;
  if (delta === 0)
    return { text: "due today", late: false };
  if (delta === 1)
    return { text: "due tomorrow", late: false };
  const span = Math.abs(delta);
  const amount = span < 14 ? plural2(span, "day") : span < 60 ? plural2(Math.round(span / 7), "week") : plural2(Math.round(span / 30.44), "month");
  return delta > 0 ? { text: `in ${amount}`, late: false } : { text: `${amount} late`, late: true };
}
function mondayOf(day) {
  return day - (utc(day).getUTCDay() + 6) % 7;
}
function monthStart(day, add = 0) {
  const date = utc(day);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + add, 1) / DAY_MS;
}
function person(value) {
  const fields = record2(value);
  if (fields !== null)
    return str8(fields.name) ?? str8(fields.login) ?? str8(fields.displayName) ?? str8(fields.email);
  return str8(value)?.replace(/^@/, "") ?? null;
}
function people(value) {
  const all = Array.isArray(value) ? value.map(person) : [person(value)];
  return [...new Set(all.filter((name) => name !== null))];
}
var WORKFLOW = [
  ["triage", "Triage"],
  ["backlog", "Backlog"],
  ["todo", "Todo"],
  ["draft", "Draft"],
  ["open", "Open"],
  ["in_progress", "In progress"],
  ["in_review", "In review"],
  ["blocked", "Blocked"],
  ["done", "Done"],
  ["merged", "Merged"],
  ["closed", "Closed"],
  ["canceled", "Canceled"]
];
var WORKFLOW_LABEL = Object.fromEntries(WORKFLOW);
var WORKFLOW_ORDER = Object.fromEntries(WORKFLOW.map(([status], index) => [status, index]));
var NO_STATUS = "no_status";
var STATUS_ALIASES = {
  to_do: "todo",
  not_started: "todo",
  doing: "in_progress",
  started: "in_progress",
  active: "in_progress",
  wip: "in_progress",
  progress: "in_progress",
  review: "in_review",
  in_code_review: "in_review",
  code_review: "in_review",
  complete: "done",
  completed: "done",
  finished: "done",
  shipped: "done",
  resolved: "done",
  cancelled: "canceled",
  wontfix: "canceled",
  won_t_fix: "canceled",
  duplicate: "canceled"
};
var CLOSED_STATUSES = { done: true, merged: true, closed: true, canceled: true };
function boardStatus(value) {
  const raw = str8(value);
  if (raw === null)
    return NO_STATUS;
  const slug = raw.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "");
  if (slug === "")
    return NO_STATUS;
  return STATUS_ALIASES[slug] ?? slug;
}
function statusLabel(status, given) {
  if (status === NO_STATUS)
    return "No status";
  const known = Object.hasOwn(WORKFLOW_LABEL, status) ? WORKFLOW_LABEL[status] : undefined;
  if (known !== undefined)
    return known;
  const raw = given.get(status) ?? status.replace(/_/g, " ");
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}
var PRIORITY_ALIASES = {
  urgent: "urgent",
  critical: "urgent",
  p0: "urgent",
  high: "high",
  p1: "high",
  medium: "medium",
  normal: "medium",
  p2: "medium",
  low: "low",
  p3: "low",
  p4: "low",
  none: "none",
  no_priority: "none"
};
function priority(value) {
  if (typeof value === "number")
    return ["none", "urgent", "high", "medium", "low"][value] ?? null;
  const raw = str8(value);
  if (raw === null)
    return null;
  return PRIORITY_ALIASES[raw.toLowerCase().replace(/[^a-z0-9]+/g, "_")] ?? null;
}
function hexColor(value) {
  const raw = str8(value);
  if (raw === null)
    return null;
  const match = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(raw);
  return match === null ? null : `#${match[1].toLowerCase()}`;
}
function labels2(value) {
  const all = Array.isArray(value) ? value : value === undefined || value === null ? [] : [value];
  const out = [];
  for (const item of all) {
    const fields = record2(item);
    const name = fields === null ? str8(item) : str8(fields.name);
    if (name === null || out.some((label) => label.name === name))
      continue;
    out.push({ name, color: fields === null ? null : hexColor(fields.color) });
  }
  return out;
}
function webUrl2(value) {
  const raw = str8(value);
  return raw !== null && /^https?:\/\/\S+$/i.test(raw) ? raw : null;
}
function updatedAt(value) {
  const raw = str8(value);
  if (raw === null)
    return null;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : null;
}
function listCard(value) {
  if (typeof value === "string") {
    const title = str8(value);
    return title === null ? null : { ...EMPTY_CARD, title };
  }
  const item = record2(value);
  if (item === null)
    return null;
  const title = str8(item.title) ?? str8(item.name);
  if (title === null)
    return null;
  return {
    key: str8(item.key) ?? str8(item.id),
    title,
    status: boardStatus(item.status ?? item.state),
    given: str8(item.status ?? item.state),
    detail: str8(item.detail) ?? str8(item.description) ?? str8(item.note),
    priority: priority(item.priority),
    labels: labels2(item.labels ?? item.tags),
    owners: people(item.owner ?? item.assignee ?? item.assignees),
    due: parseDay(item.due ?? item.dueDate),
    url: webUrl2(item.url),
    agents: typeof item.agentsWorking === "number" && item.agentsWorking > 0 ? item.agentsWorking : 0,
    parent: null,
    updated: null
  };
}
var EMPTY_CARD = {
  key: null,
  title: "",
  status: NO_STATUS,
  given: null,
  detail: null,
  priority: null,
  labels: [],
  owners: [],
  due: null,
  url: null,
  agents: 0,
  parent: null,
  updated: null
};
function taskCard(value, parents) {
  const card = listCard(value);
  const item = record2(value);
  if (card === null || item === null)
    return card;
  const parentId = str8(item.parentTaskId);
  return { ...card, key: str8(item.key) ?? card.key, parent: parentId === null ? null : parents.get(parentId) ?? null };
}
function githubCard(value, pulls) {
  const item = record2(value);
  if (item === null)
    return null;
  const title = str8(item.title);
  if (title === null)
    return null;
  const state = str8(item.state)?.toLowerCase() ?? null;
  const status = pulls && state === "open" && item.isDraft === true ? "draft" : boardStatus(state);
  const assignees = people(item.assignees);
  return {
    ...EMPTY_CARD,
    key: typeof item.number === "number" ? `#${item.number}` : null,
    title,
    status,
    given: state,
    detail: str8(item.body),
    labels: labels2(item.labels),
    owners: assignees.length === 0 && pulls ? people(item.author) : assignees,
    url: webUrl2(item.url),
    updated: updatedAt(item.updatedAt)
  };
}
function isGithubItem(value) {
  const item = record2(value);
  return item !== null && typeof item.number === "number" && typeof item.state === "string" && typeof item.title === "string";
}
function isPull(value) {
  const item = record2(value);
  return item !== null && (("isDraft" in item) || ("mergedAt" in item) || ("headRefName" in item) || item.state === "MERGED" || /\/pull\/\d+/.test(String(item.url ?? "")));
}
function readBoard(items, columns) {
  let source = "list";
  let raw;
  let truncated = false;
  const report = record2(items);
  const tasks = report?.tasks;
  if (report !== null && Array.isArray(tasks)) {
    source = "tasks";
    const parents = new Map;
    for (const value of tasks) {
      const task = record2(value);
      if (task === null)
        continue;
      const id = str8(task.id);
      const key = str8(task.key);
      if (id !== null && key !== null)
        parents.set(id, key);
    }
    raw = tasks.map((task) => taskCard(task, parents));
    truncated = str8(report.nextCursor) !== null;
  } else if (Array.isArray(items)) {
    const github = items.length > 0 && items.every(isGithubItem);
    const pulls = github && items.some(isPull);
    if (github)
      source = pulls ? "pulls" : "issues";
    raw = items.map((item) => github ? githubCard(item, pulls) : listCard(item));
  } else if (items === undefined || items === null) {
    return { ok: false, error: "Board needs a list of items, or Load a bb tasks or gh issue/pr list --json file" };
  } else {
    return {
      ok: false,
      error: "Board needs a list of {title, status?} items, bb tasks list --json ({tasks: […]}) or gh issue/pr list --json"
    };
  }
  const given = new Map;
  const cards = [];
  const seen = new Map;
  for (const card of raw) {
    if (card === null)
      continue;
    if (card.given !== null && !given.has(card.status))
      given.set(card.status, card.given);
    const base = card.key ?? card.title;
    const repeat = seen.get(base) ?? 0;
    seen.set(base, repeat + 1);
    const { given: _given, ...rest } = card;
    cards.push({ ...rest, id: repeat === 0 ? base : `${base}~${repeat}`, closed: Object.hasOwn(CLOSED_STATUSES, card.status) });
  }
  const skipped = raw.length - cards.length;
  const named = Array.isArray(columns) ? [...new Set(columns.map(boardStatus).filter((status) => status !== NO_STATUS))] : [];
  for (const column of Array.isArray(columns) ? columns : []) {
    const status = boardStatus(column);
    const text = str8(column);
    if (text !== null && !given.has(status))
      given.set(status, text);
  }
  const byStatus = new Map;
  for (const card of cards) {
    const bucket = byStatus.get(card.status);
    if (bucket === undefined)
      byStatus.set(card.status, [card]);
    else
      bucket.push(card);
  }
  let order;
  if (named.length > 0) {
    order = named;
  } else {
    const firstSeen = [...byStatus.keys()];
    order = firstSeen.sort((a, b) => rank(a, firstSeen) - rank(b, firstSeen));
  }
  const shown = order.map((status) => ({ status, label: statusLabel(status, given), cards: byStatus.get(status) ?? [] }));
  const total = shown.reduce((sum, column) => sum + column.cards.length, 0);
  return { ok: true, value: { source, columns: shown, total, hidden: cards.length - total, skipped, truncated } };
}
function rank(status, firstSeen) {
  if (status === NO_STATUS)
    return 1e4;
  return Object.hasOwn(WORKFLOW_ORDER, status) ? WORKFLOW_ORDER[status] : 100 + firstSeen.indexOf(status);
}
function cardLate(card, today) {
  return card.due !== null && !card.closed && card.due < today;
}
var ROADMAP_STATUS = {
  done: "done",
  complete: "done",
  completed: "done",
  shipped: "done",
  active: "active",
  in_progress: "active",
  doing: "active",
  started: "active",
  on_track: "active",
  planned: "planned",
  todo: "planned",
  not_started: "planned",
  upcoming: "planned",
  blocked: "blocked",
  at_risk: "at-risk",
  risk: "at-risk",
  off_track: "at-risk",
  late: "at-risk"
};
function roadmapStatus(value) {
  const raw = str8(value);
  if (raw === null)
    return null;
  return ROADMAP_STATUS[raw.toLowerCase().replace(/[^a-z0-9]+/g, "_")] ?? null;
}
function percent2(value) {
  let number = null;
  if (typeof value === "number" && Number.isFinite(value))
    number = value;
  else if (typeof value === "string" && /^\s*\d+(\.\d+)?\s*%?\s*$/.test(value))
    number = Number.parseFloat(value);
  if (number === null)
    return null;
  if (number > 0 && number < 1 && !(typeof value === "string" && value.includes("%")))
    number *= 100;
  return Math.min(100, Math.max(0, number));
}
function roadmapScale(span) {
  return span <= 31 ? "days" : span <= 182 ? "weeks" : "months";
}
function axis(lo, hi, today) {
  const span = Math.max(1, hi - lo);
  if (today >= lo - span * 0.3 && today < lo)
    lo = today;
  if (today >= hi && today < hi + span * 0.3)
    hi = today + 1;
  const scale = roadmapScale(hi - lo);
  const ticks = [];
  let from;
  let to;
  if (scale === "days") {
    from = lo - 1;
    to = hi + 1;
    for (let day = from;day < to; day += 1) {
      const first = utc(day).getUTCDate() === 1 || day === from;
      ticks.push({ day, label: first ? SHORT.format(utc(day)) : String(utc(day).getUTCDate()), major: utc(day).getUTCDate() === 1 });
    }
  } else if (scale === "weeks") {
    from = mondayOf(lo);
    to = mondayOf(hi - 1) + 7;
    let month = -1;
    for (let day = from;day < to; day += 7) {
      const date = utc(day);
      const newMonth = date.getUTCMonth() !== month;
      month = date.getUTCMonth();
      ticks.push({ day, label: newMonth ? SHORT.format(date) : String(date.getUTCDate()), major: newMonth && day !== from });
    }
  } else {
    from = monthStart(lo);
    to = monthStart(hi - 1, 1);
    for (let day = from;day < to; day = monthStart(day, 1)) {
      const january = utc(day).getUTCMonth() === 0;
      ticks.push({ day, label: (january || day === from ? MONTH_YEAR : MONTH).format(utc(day)), major: january });
    }
  }
  return { from, to, scale, ticks };
}
function readRoadmap(items, today) {
  if (!Array.isArray(items))
    return { ok: false, error: "Roadmap needs a list of {title, start, end} items" };
  const skipped = [];
  const drafts = [];
  items.forEach((value, index) => {
    const item = record2(value);
    if (item === null) {
      skipped.push({ title: str8(value) ?? `Item ${index + 1}`, reason: "not an item" });
      return;
    }
    const title = str8(item.title) ?? str8(item.name);
    if (title === null) {
      skipped.push({ title: `Item ${index + 1}`, reason: "no title" });
      return;
    }
    const milestoneDay = parseDay(item.milestone);
    const milestone = milestoneDay !== null || item.milestone === true;
    let start = milestoneDay ?? parseDay(item.start ?? item.from ?? item.date);
    let end;
    if (milestone) {
      end = start;
    } else {
      end = parseDay(item.end ?? item.to ?? item.due);
      const days = typeof item.days === "number" && Number.isFinite(item.days) && item.days >= 1 ? Math.round(item.days) : null;
      if (end === null && start !== null && days !== null)
        end = start + days - 1;
      if (start === null && end !== null && days !== null)
        start = end - days + 1;
    }
    if (start === null || end === null) {
      skipped.push({ title, reason: start === null ? "no start date (yyyy-mm-dd)" : "no end date or days" });
      return;
    }
    if (end < start) {
      skipped.push({ title, reason: `ends (${isoDay(end)}) before it starts (${isoDay(start)})` });
      return;
    }
    const given = roadmapStatus(item.status);
    const progressGiven = percent2(item.progress);
    const status = given ?? (progressGiven === 100 ? "done" : today >= start && today <= end && !milestone ? "active" : "planned");
    drafts.push({
      index,
      title,
      lane: str8(item.lane) ?? str8(item.group) ?? "",
      start,
      end,
      milestone,
      status,
      owner: person(item.owner ?? item.assignee),
      progress: progressGiven ?? (status === "done" && !milestone ? 100 : null),
      detail: str8(item.detail) ?? str8(item.note) ?? str8(item.description),
      after: str8(item.after) ?? str8(item.dependsOn) ?? str8(item.depends)
    });
  });
  if (drafts.length === 0) {
    return items.length === 0 ? { ok: true, value: { lanes: [], items: [], from: today, to: today + 1, scale: "days", ticks: [], today, skipped } } : { ok: false, error: `No roadmap item has usable dates: ${skipped[0].title} has ${skipped[0].reason}` };
  }
  const byTitle = new Map;
  for (const draft of drafts) {
    const key = draft.title.toLowerCase();
    if (!byTitle.has(key))
      byTitle.set(key, draft);
  }
  const resolved = drafts.map((draft) => {
    const before = draft.after === null ? undefined : byTitle.get(draft.after.toLowerCase());
    const predecessor = before === undefined || before === draft ? null : before;
    return {
      ...draft,
      afterIndex: predecessor?.index ?? null,
      overlap: predecessor !== null && (predecessor.milestone ? draft.start < predecessor.end : draft.start <= predecessor.end),
      late: draft.status !== "done" && draft.end < today
    };
  });
  const laneOrder = [];
  const byLane = new Map;
  for (const item of resolved) {
    const bucket = byLane.get(item.lane);
    if (bucket === undefined) {
      laneOrder.push(item.lane);
      byLane.set(item.lane, [item]);
    } else
      bucket.push(item);
  }
  const lo = Math.min(...resolved.map((item) => item.start));
  const hi = Math.max(...resolved.map((item) => item.end)) + 1;
  return {
    ok: true,
    value: {
      lanes: laneOrder.map((name) => ({ name, items: byLane.get(name) })),
      items: resolved,
      ...axis(lo, hi, today),
      today,
      skipped
    }
  };
}
var ROADMAP_STATUS_LABEL = {
  done: "Done",
  active: "Active",
  planned: "Planned",
  blocked: "Blocked",
  "at-risk": "At risk"
};
function itemDays(item) {
  return item.end - item.start + 1;
}
var HEALTH_ALIASES = {
  on_track: "on-track",
  ontrack: "on-track",
  green: "on-track",
  good: "on-track",
  healthy: "on-track",
  active: "on-track",
  in_progress: "on-track",
  at_risk: "at-risk",
  atrisk: "at-risk",
  risk: "at-risk",
  yellow: "at-risk",
  amber: "at-risk",
  warn: "at-risk",
  warning: "at-risk",
  off_track: "off-track",
  offtrack: "off-track",
  red: "off-track",
  behind: "off-track",
  late: "off-track",
  bad: "off-track",
  done: "done",
  complete: "done",
  completed: "done",
  shipped: "done",
  blocked: "blocked",
  not_started: "not-started",
  notstarted: "not-started",
  planned: "not-started",
  todo: "not-started",
  upcoming: "not-started"
};
var HEALTH_ORDER = ["off-track", "blocked", "at-risk", "on-track", "not-started", "done"];
var HEALTH_LABEL = {
  "off-track": "Off track",
  blocked: "Blocked",
  "at-risk": "At risk",
  "on-track": "On track",
  "not-started": "Not started",
  done: "Done"
};
function health(value) {
  const raw = str8(value);
  if (raw === null)
    return null;
  return HEALTH_ALIASES[raw.toLowerCase().replace(/[^a-z0-9]+/g, "_")] ?? null;
}
var STRIP_ORDER = ["on-track", "at-risk", "off-track", "blocked", "not-started", "done"];
function healthRank(status) {
  return status === null ? HEALTH_ORDER.indexOf("at-risk") + 0.5 : HEALTH_ORDER.indexOf(status);
}
function readStatus(items, today) {
  if (!Array.isArray(items))
    return { ok: false, error: "Status needs a list of {name, status} items" };
  const read = [];
  items.forEach((value, index) => {
    const item = record2(value);
    if (item === null)
      return;
    const name = str8(item.name) ?? str8(item.title);
    if (name === null)
      return;
    const status = health(item.status);
    const due = parseDay(item.due ?? item.dueDate);
    read.push({
      index,
      name,
      status,
      given: str8(item.status),
      progress: percent2(item.progress),
      owner: person(item.owner ?? item.assignee),
      due,
      note: str8(item.note) ?? str8(item.detail),
      late: due !== null && due < today && status !== "done"
    });
  });
  const sorted = [...read].sort((a, b) => healthRank(a.status) - healthRank(b.status) || a.index - b.index);
  const counts = STRIP_ORDER.map((status) => ({ status, count: read.filter((item) => item.status === status).length })).filter((entry) => entry.count > 0);
  return {
    ok: true,
    value: { items: sorted, counts, unknown: read.filter((item) => item.status === null).length, skipped: items.length - read.length }
  };
}
function healthSummary(report) {
  const parts = report.counts.map(({ status, count }) => `${count} ${HEALTH_LABEL[status].toLowerCase()}`);
  if (report.unknown > 0)
    parts.push(`${report.unknown} other`);
  return parts.join(" · ");
}

// src/core/provenance.ts
var STAGE_STATUS_LABEL = {
  done: "Done",
  failed: "Failed",
  running: "Running",
  pending: "Not started",
  skipped: "Skipped",
  unknown: "Unknown"
};
var SHAPE_HINT8 = "Provenance needs a list of stages [{name, status, facts?: {branch, sha, build, device…}}], source to live";
var MAX_STAGES = 40;
var MAX_FACTS = 24;
var MAX_EVIDENCE = 12;
function fieldsOf5(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  if ("kind" in value && (value.kind === "node" || value.kind === "action" || value.kind === "binding"))
    return null;
  return value;
}
function str9(value) {
  if (typeof value === "string")
    return value.trim() === "" ? null : value.trim();
  if (typeof value === "number" && Number.isFinite(value))
    return String(value);
  return null;
}
var STATUS_WORDS5 = {
  done: ["done", null],
  success: ["done", null],
  succeeded: ["done", null],
  successful: ["done", null],
  ok: ["done", null],
  pass: ["done", null],
  passed: ["done", null],
  completed: ["done", null],
  complete: ["done", null],
  finished: ["done", null],
  built: ["done", null],
  installed: ["done", null],
  deployed: ["done", null],
  launched: ["done", null],
  live: ["done", null],
  verified: ["done", null],
  failed: ["failed", null],
  failure: ["failed", null],
  fail: ["failed", null],
  error: ["failed", "error"],
  errored: ["failed", "error"],
  broken: ["failed", null],
  crashed: ["failed", "crashed"],
  rejected: ["failed", "rejected"],
  running: ["running", null],
  inprogress: ["running", null],
  active: ["running", null],
  started: ["running", null],
  building: ["running", null],
  installing: ["running", null],
  deploying: ["running", null],
  uploading: ["running", null],
  transferring: ["running", null],
  pending: ["pending", null],
  queued: ["pending", "queued"],
  waiting: ["pending", null],
  scheduled: ["pending", null],
  notstarted: ["pending", null],
  todo: ["pending", null],
  skipped: ["skipped", null],
  skip: ["skipped", null],
  notneeded: ["skipped", null],
  na: ["skipped", null],
  unknown: ["unknown", null],
  timeout: ["unknown", "timed out"],
  timedout: ["unknown", "timed out"],
  noreceipt: ["unknown", null],
  uncertain: ["unknown", null],
  unverified: ["unknown", "unverified"],
  claimed: ["unknown", "claimed, not checked"],
  missing: ["unknown", null]
};
function stageStatus(value) {
  if (typeof value === "boolean")
    return { status: value ? "done" : "failed", note: null };
  const raw = str9(value);
  if (raw === null)
    return { status: "unknown", note: null };
  const word = raw.toLowerCase().replace(/[\s_/-]+/g, "");
  if (Object.hasOwn(STATUS_WORDS5, word)) {
    const [status, note] = STATUS_WORDS5[word];
    return { status, note };
  }
  return { status: "unknown", note: raw };
}
var KEY_ALIASES = {
  sha: "sha",
  commit: "sha",
  commitsha: "sha",
  revision: "sha",
  rev: "sha",
  gitsha: "sha",
  githash: "sha",
  gitcommit: "sha",
  headsha: "sha",
  head: "sha",
  branch: "branch",
  ref: "branch",
  gitbranch: "branch",
  headbranch: "branch",
  build: "build",
  buildnumber: "build",
  buildno: "build",
  bundleversion: "build",
  cfbundleversion: "build",
  version: "version",
  versionname: "version",
  appversion: "version",
  marketingversion: "version",
  cfbundleshortversionstring: "version",
  digest: "digest",
  checksum: "digest",
  sha256: "digest",
  hash: "digest",
  artifactdigest: "digest",
  imagedigest: "digest",
  bundle: "bundle",
  bundleid: "bundle",
  bundleidentifier: "bundle",
  artifact: "artifact",
  ipa: "artifact",
  archive: "artifact",
  package: "artifact",
  model: "model",
  host: "host",
  hostname: "host",
  machine: "host",
  device: "device",
  devicename: "device",
  phone: "device",
  udid: "udid",
  deviceid: "udid",
  url: "url",
  link: "url"
};
var IDENTITY_KEYS2 = { branch: true, sha: true, build: true, version: true, bundle: true, digest: true, model: true };
var KEY_ORDER = ["branch", "sha", "build", "version", "bundle", "digest", "artifact", "model", "host", "device", "udid", "url"];
var KEY_LABEL = { udid: "UDID", url: "URL" };
function shortValue(key, value) {
  if (key === "sha" && /^[0-9a-f]{8,}$/i.test(value))
    return value.slice(0, 7);
  if (key === "digest") {
    const match = /^([a-z0-9]+:)?([0-9a-f]{16,})$/i.exec(value);
    if (match !== null)
      return match[2].slice(0, 12);
  }
  if (key === "url")
    return value.replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return value;
}
function factText(value) {
  if (typeof value === "boolean")
    return value ? "yes" : "no";
  const text = str9(value);
  if (text !== null)
    return text;
  if (value === undefined || value === null || typeof value !== "object")
    return null;
  try {
    return JSON.stringify(value);
  } catch {
    return null;
  }
}
function sameValue(key, a, b) {
  if (key === "sha" || key === "digest") {
    const clean = (value) => value.toLowerCase().replace(/^[a-z0-9]+:(?=[0-9a-f]{16,}$)/, "");
    const x = clean(a);
    const y = clean(b);
    if (x === y)
      return true;
    const [shorter, longer] = x.length <= y.length ? [x, y] : [y, x];
    return /^[0-9a-f]{7,}$/.test(shorter) && /^[0-9a-f]+$/.test(longer) && longer.startsWith(shorter);
  }
  const plain = (value) => value.replace(/^refs\/heads\//, "").replace(/^refs\/remotes\/[^/]+\//, "").replace(/^origin\//, "");
  if (key === "branch")
    return plain(a) === plain(b);
  const loose = (value) => value.normalize("NFC").replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
  return loose(a) === loose(b);
}
function rawFacts(value) {
  const fields = fieldsOf5(value);
  const pairs = fields !== null ? Object.entries(fields) : Array.isArray(value) ? value.flatMap((item) => {
    const entry = fieldsOf5(item);
    const given = entry === null ? null : str9(entry.key ?? entry.name ?? entry.label);
    return entry === null || given === null ? [] : [[given, entry.value]];
  }) : [];
  const out = [];
  const seen = new Set;
  for (const [given, raw] of pairs) {
    if (out.length >= MAX_FACTS)
      break;
    const text = factText(raw);
    if (text === null)
      continue;
    const alias = KEY_ALIASES[given.toLowerCase().replace(/[\s_.-]+/g, "")];
    const key = alias ?? given.trim();
    if (key === "" || seen.has(key))
      continue;
    seen.add(key);
    out.push({ key, label: alias === undefined ? key : KEY_LABEL[key] ?? key, value: text });
  }
  const rank = (key) => {
    const index = KEY_ORDER.indexOf(key);
    return index < 0 ? KEY_ORDER.length : index;
  };
  return out.map((fact, index) => ({ fact, index })).sort((a, b) => rank(a.fact.key) - rank(b.fact.key) || a.index - b.index).map(({ fact }) => fact);
}
var IMAGE_EXTENSION2 = /\.(png|jpe?g|gif|webp|avif|heic)(\?.*)?$/i;
function evidenceOf(raw, label = null) {
  const text = raw.trim();
  if (/^https?:\/\/\S+$/i.test(text)) {
    return IMAGE_EXTENSION2.test(text) && /^https:/i.test(text) ? { kind: "image", src: text, label } : { kind: "url", url: text, label };
  }
  const pathLike = !/\s/.test(text) && (/^(\/|\.{1,2}\/|~\/|\$[A-Z_]+)/.test(text) || text.includes("/") || /\.[a-z0-9]{1,6}(:\d+)?$/i.test(text));
  if (pathLike) {
    const located = /^(.*?):(\d+)(?::\d+)?$/.exec(text);
    const path = located === null ? text : located[1];
    const line = located === null ? null : Number(located[2]);
    if (IMAGE_EXTENSION2.test(path))
      return { kind: "image", src: path, label };
    return { kind: "file", path, line, label };
  }
  return { kind: "text", text, label };
}
function evidenceItem(value) {
  if (typeof value === "string")
    return value.trim() === "" ? null : evidenceOf(value);
  const fields = fieldsOf5(value);
  if (fields === null)
    return null;
  const label = str9(fields.label ?? fields.title ?? fields.name);
  const url = str9(fields.url ?? fields.href ?? fields.link);
  if (url !== null && /^https?:\/\//i.test(url))
    return { ...evidenceOf(url, label), label };
  const image = str9(fields.image ?? fields.src ?? fields.screenshot);
  if (image !== null) {
    const read = evidenceOf(image, label);
    return read.kind === "file" ? { kind: "image", src: read.path, label } : read.kind === "url" ? { kind: "image", src: read.url, label } : read;
  }
  const path = str9(fields.path ?? fields.file ?? fields.log);
  if (path !== null) {
    const line = typeof fields.line === "number" && Number.isInteger(fields.line) && fields.line > 0 ? fields.line : null;
    const read = evidenceOf(path, label);
    if (read.kind === "file")
      return { ...read, line: line ?? read.line };
    return read;
  }
  const text = str9(fields.text ?? fields.note ?? fields.output ?? fields.message);
  return text === null ? null : { kind: "text", text, label };
}
function evidenceList(fields) {
  const out = [];
  const add = (value) => {
    if (value === undefined || value === null)
      return;
    for (const item of Array.isArray(value) ? value : [value]) {
      if (out.length >= MAX_EVIDENCE)
        return;
      const evidence = evidenceItem(item);
      if (evidence !== null)
        out.push(evidence);
    }
  };
  add(fields.evidence);
  add(fields.receipt);
  add(fields.log);
  add(fields.screenshot);
  add(fields.artifacts);
  return out;
}
var VERBS = [
  [/\b(re-?)?install/i, "installed"],
  [/\blaunch|\bopen(ed)? on\b|\brun on\b|\bstart(ed)? on\b/i, "launched"],
  [/\bprobe|\blive\b|\bserv(e|ed|ing)\b|\bsmoke\b|\bhealth/i, "live"],
  [/\bdeploy|\bpromot/i, "deployed"],
  [/\bpublish/i, "published"],
  [/\brelease/i, "released"],
  [/\bupload|\bsubmit/i, "uploaded"],
  [/\btransfer|\bcop(y|ied)\b|\bsync|\bscp\b|\bdownload/i, "transferred"],
  [/\bbuil[dt]|\bcompil|\barchiv|\bbundl/i, "built"],
  [/\bcheck(ed)?[\s-]?out|\bsource\b|\bclone|\bfetch|\bworktree/i, "checked out"],
  [/\bmerge/i, "merged"],
  [/\bpush/i, "pushed"],
  [/\bcommit/i, "committed"]
];
function stageVerb(name) {
  for (const [pattern, verb] of VERBS)
    if (pattern.test(name))
      return verb;
  return null;
}
var SUBJECT = {
  installed: "Installed build",
  launched: "Launched build",
  live: "Deployed revision",
  deployed: "Deployed revision",
  published: "Published revision",
  released: "Released build",
  uploaded: "Uploaded build",
  transferred: "Transferred build",
  built: "Built artifact",
  "checked out": "Checked-out source",
  merged: "Merged revision",
  pushed: "Pushed revision",
  committed: "Commit"
};
function subjectOf(stage) {
  return stage.verb === null ? stage.name : SUBJECT[stage.verb];
}
function valueAt(stage, value) {
  return stage.verb === null ? `${value} at ${stage.name}` : `${stage.verb} ${value}`;
}
function rawStage(value, index) {
  if (typeof value === "string") {
    const name = value.trim();
    return name === "" ? null : { name, status: "unknown", note: null, facts: [], at: null, timeText: null, ms: null, detail: null, evidence: [] };
  }
  const fields = fieldsOf5(value);
  if (fields === null)
    return null;
  const name = str9(fields.name ?? fields.stage ?? fields.title ?? fields.step) ?? `Stage ${index + 1}`;
  const { status, note } = stageStatus(fields.status ?? fields.state ?? fields.result ?? fields.conclusion ?? undefined);
  const timeValue = fields.time ?? fields.at ?? fields.completedAt ?? fields.finishedAt ?? fields.startedAt ?? fields.timestamp ?? undefined;
  const at = timestamp(timeValue);
  const timeText = at === null ? str9(timeValue) : null;
  let ms = parseDuration(fields.duration ?? fields.elapsed ?? undefined);
  if (ms === null) {
    const start = timestamp(fields.startedAt ?? fields.start ?? undefined);
    const end = timestamp(fields.completedAt ?? fields.finishedAt ?? fields.end ?? undefined);
    if (start !== null && end !== null && end >= start)
      ms = end - start;
  }
  const detail = str9(fields.detail ?? fields.note ?? fields.message ?? fields.error ?? undefined);
  return { name, status, note, facts: rawFacts(fields.facts ?? fields.identity ?? undefined), at, timeText, ms, detail, evidence: evidenceList(fields) };
}
function readProvenance(stages, expected) {
  if (!Array.isArray(stages))
    return { ok: false, error: SHAPE_HINT8 };
  if (stages.length > MAX_STAGES)
    return { ok: false, error: `Provenance shows up to ${MAX_STAGES} stages; this chain has ${stages.length}` };
  const raws = stages.map(rawStage).filter((stage) => stage !== null);
  if (stages.length > 0 && raws.length === 0)
    return { ok: false, error: SHAPE_HINT8 };
  const wanted = rawFacts(expected);
  const wantedBy = new Map(wanted.map((fact) => [fact.key, fact.value]));
  const reported = raws.map((stage) => stage.status === "done" || stage.status === "failed" || stage.status === "running");
  const lastReceipt = reported.lastIndexOf(true);
  const mismatches = [];
  const checks = raws.map(() => new Map);
  const previous = new Map;
  raws.forEach((stage, index) => {
    for (const fact of stage.facts) {
      const want = wantedBy.get(fact.key);
      if (want !== undefined) {
        const same = sameValue(fact.key, want, fact.value);
        const check = same ? null : { kind: "expected", expected: want };
        checks[index].set(fact.key, { check, confirmed: same && reported[index] });
        if (check !== null)
          mismatches.push({ stage: index, key: fact.key, label: fact.label, actual: fact.value, check });
        continue;
      }
      if (IDENTITY_KEYS2[fact.key] !== true)
        continue;
      const before = previous.get(fact.key);
      previous.set(fact.key, { stage: index, value: fact.value });
      if (before === undefined)
        continue;
      const same = sameValue(fact.key, before.value, fact.value);
      const check = same ? null : { kind: "changed", stage: before.stage, previous: before.value };
      const confirmed = same && reported[index] && reported[before.stage];
      checks[index].set(fact.key, { check, confirmed });
      if (confirmed && !checks[before.stage].has(fact.key))
        checks[before.stage].set(fact.key, { check: null, confirmed: true });
      if (check !== null)
        mismatches.push({ stage: index, key: fact.key, label: fact.label, actual: fact.value, check });
    }
  });
  const failedAt = raws.findIndex((stage) => stage.status === "failed");
  const runningAt = raws.findIndex((stage) => stage.status === "running");
  const receiptOf = (stage, index) => {
    if (stage.status === "skipped")
      return "skipped";
    if (reported[index])
      return "receipt";
    if (index > lastReceipt && failedAt >= 0 && failedAt <= lastReceipt)
      return "not-reached";
    if (index > lastReceipt && runningAt >= 0)
      return "waiting";
    return "none";
  };
  const receipts = raws.map(receiptOf);
  const gapAfter = receipts.some((receipt, index) => index > lastReceipt && receipt === "none");
  const built = raws.map((stage, index) => ({
    name: stage.name,
    status: stage.status,
    note: stage.note,
    facts: stage.facts.map((fact) => {
      const checked = checks[index].get(fact.key);
      return {
        key: fact.key,
        label: fact.label,
        value: fact.value,
        short: shortValue(fact.key, fact.value),
        identity: IDENTITY_KEYS2[fact.key] === true,
        check: checked?.check ?? null,
        confirmed: checked?.confirmed ?? false
      };
    }),
    at: stage.at,
    timeText: stage.timeText,
    ms: stage.ms,
    detail: stage.detail,
    evidence: stage.evidence,
    receipt: receipts[index],
    last: index === lastReceipt && gapAfter,
    verb: stageVerb(stage.name)
  }));
  const timed = built.filter((stage) => stage.ms !== null);
  const expectedFacts = wanted.map((fact) => ({
    key: fact.key,
    label: fact.label,
    value: fact.value,
    short: shortValue(fact.key, fact.value),
    identity: IDENTITY_KEYS2[fact.key] === true,
    check: null,
    confirmed: built.some((stage) => stage.receipt === "receipt" && stage.facts.some((candidate) => candidate.key === fact.key && candidate.confirmed))
  }));
  return {
    ok: true,
    provenance: {
      stages: built,
      expected: expectedFacts,
      mismatches,
      lastReceipt,
      totalMs: timed.length === 0 ? null : timed.reduce((sum, stage) => sum + (stage.ms ?? 0), 0),
      timed: timed.length,
      verdict: verdictOf2(built, expectedFacts, mismatches, lastReceipt)
    }
  };
}
function mismatchText(stages, mismatch, firstWrong = mismatch.stage) {
  const stage = stages[mismatch.stage];
  const actual = shortValue(mismatch.key, mismatch.actual);
  if (mismatch.check.kind === "expected") {
    const since = firstWrong < mismatch.stage ? ` (wrong from ${stages[firstWrong].name} on)` : "";
    return `expected ${mismatch.label} ${shortValue(mismatch.key, mismatch.check.expected)} · ${valueAt(stage, actual)}${since}`;
  }
  const from = stages[mismatch.check.stage];
  return `${mismatch.label} changed: ${valueAt(from, shortValue(mismatch.key, mismatch.check.previous))} · ${valueAt(stage, actual)}`;
}
function joinNames(names) {
  return names.length <= 1 ? names[0] ?? "" : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
function verdictOf2(stages, expected, mismatches, lastReceipt) {
  const lines = [];
  const expectedWrong = mismatches.filter((mismatch) => mismatch.check.kind === "expected");
  for (const key of new Set(expectedWrong.map((mismatch) => mismatch.key))) {
    const ofKey = expectedWrong.filter((mismatch) => mismatch.key === key);
    lines.push({ text: mismatchText(stages, ofKey[ofKey.length - 1], ofKey[0].stage), tone: "bad" });
  }
  const changed = mismatches.filter((mismatch) => mismatch.check.kind === "changed");
  for (const mismatch of changed)
    lines.push({ text: mismatchText(stages, mismatch), tone: "bad" });
  for (const fact of expected) {
    if (fact.confirmed || expectedWrong.some((mismatch) => mismatch.key === fact.key))
      continue;
    const named = stages.filter((stage) => stage.facts.some((candidate) => candidate.key === fact.key));
    lines.push({
      text: named.length === 0 ? `${fact.label} not confirmed: no stage reports it (expected ${fact.short})` : `${fact.label} ${fact.short} not confirmed: only ${joinNames(named.map((stage) => stage.name))} names it, without a receipt`,
      tone: "warn"
    });
  }
  const missing = stages.filter((stage) => stage.receipt === "none");
  if (missing.length > 0) {
    lines.push({ text: `No receipt: ${missing.map((stage) => stage.note === null ? stage.name : `${stage.name} (${stage.note})`).join(" · ")}`, tone: "warn" });
  }
  const pick = (title, tone) => ({ tone, title, lines });
  if (stages.length === 0)
    return pick("No stages", "neutral");
  const failed = stages.find((stage) => stage.status === "failed");
  if (failed !== undefined)
    return pick(`${failed.name} failed${failed.note === null ? "" : `: ${failed.note}`}`, "bad");
  if (expectedWrong.length > 0) {
    const furthest = expectedWrong[expectedWrong.length - 1];
    const stage = stages[furthest.stage];
    return pick(stage.receipt === "receipt" ? `${subjectOf(stage)} is not the requested one` : `${stage.name}: ${furthest.label} isn't the requested one`, "bad");
  }
  if (changed.length > 0) {
    const last = changed[changed.length - 1];
    if (last.check.kind === "changed") {
      const from = last.check.stage;
      return pick(`${subjectOf(stages[last.stage])} doesn't match ${from === 0 ? "the source" : stages[from].name}`, "bad");
    }
  }
  const running = stages.find((stage) => stage.status === "running");
  if (running !== undefined)
    return pick(`${running.name}: in progress`, "info");
  if (lastReceipt < 0)
    return pick(`No receipts: none of the ${stages.length === 1 ? "stage" : `${stages.length} stages`} reported an outcome`, "warn");
  if (stages.some((stage, index) => index > lastReceipt && stage.receipt !== "skipped")) {
    return pick(`Unknown after ${stages[lastReceipt].name}: no receipt`, "warn");
  }
  const compared = stages.map((stage, index) => ({ stage, index })).filter(({ stage }) => stage.receipt === "receipt" && stage.facts.some((fact) => fact.confirmed));
  const subject = compared.length === 0 ? null : compared[compared.length - 1].stage;
  const unconfirmed = expected.filter((fact) => !fact.confirmed);
  if (subject === null) {
    if (expected.length > 0)
      return pick(`Done, but no stage confirms the requested ${joinNames(expected.map((fact) => fact.label))}`, "warn");
    lines.push({ text: "No identity fact (branch, sha, build, version, digest) appears in two stages, so nothing was compared", tone: "neutral" });
    return pick(stages.length === 1 ? `${stages[0].name} done` : `All ${stages.length} stages done`, "good");
  }
  if (unconfirmed.length > 0)
    return pick(`${subjectOf(subject)}: ${joinNames(unconfirmed.map((fact) => fact.label))} not confirmed`, "warn");
  const agreed = [...new Set(compared.flatMap(({ stage }) => stage.facts.filter((fact) => fact.confirmed).map((fact) => fact.key)))].map((key) => {
    const holding = compared.filter(({ stage }) => stage.facts.some((fact) => fact.key === key && fact.confirmed));
    const fact = holding[0].stage.facts.find((candidate) => candidate.key === key);
    const where = holding.length === stages.length && stages.length > 2 ? `all ${stages.length} stages` : joinNames(holding.map(({ stage }) => stage.name));
    return { text: `${fact?.label ?? key} ${fact?.short ?? ""} at ${where}`, tone: "good" };
  });
  lines.unshift(...agreed);
  if (expected.length > 0)
    return pick(`${subjectOf(subject)} is the requested one`, missing.length > 0 ? "warn" : "good");
  return pick(`${subjectOf(subject)} matches ${compared[0].index === 0 ? "source" : compared[0].stage.name}`, missing.length > 0 ? "warn" : "good");
}
function chainSummary(provenance) {
  const { stages, totalMs, timed } = provenance;
  const counted = stages.filter((stage) => stage.receipt !== "skipped");
  const receipts = counted.filter((stage) => stage.receipt === "receipt").length;
  const parts = [`${stages.length} ${stages.length === 1 ? "stage" : "stages"}`];
  if (receipts < counted.length)
    parts.push(`${receipts} with a receipt`);
  if (totalMs !== null)
    parts.push(`${formatElapsed(totalMs)}${timed < counted.length ? ` (${timed} of ${counted.length} timed)` : ""}`);
  return parts.join(" · ");
}
var RECEIPT_LABEL = {
  none: "no receipt",
  waiting: "waiting",
  "not-reached": "not reached",
  skipped: "skipped"
};

// src/core/markdown.ts
var TONE_DOTS = { good: "\uD83D\uDFE2", warn: "\uD83D\uDFE0", bad: "\uD83D\uDD34", info: "\uD83D\uDD35", neutral: "⚪" };
var STEP_MARKERS = { done: "✅ ", current: "▶️ ", blocked: "⛔ " };
function toMarkdown(roots) {
  return paragraphs(blocks(roots, false));
}
function hasKind(value, kind) {
  return typeof value === "object" && value !== null && "kind" in value && value.kind === kind;
}
function list(value) {
  return Array.isArray(value) ? value : [];
}
function children3(value) {
  return list(value).filter((child) => hasKind(child, "node"));
}
function fields(item, key) {
  return isPlainObject(item) ? item : { [key]: item };
}
function lookup(table, key) {
  return Object.hasOwn(table, key) ? table[key] : "";
}
function paragraphs(parts) {
  return parts.filter((part) => part !== "").join(`

`);
}
function labelledLines(label, lines) {
  if (lines.length === 0)
    return labelled(label, "—");
  return [...label === "" ? [] : [`${label}:`], ...lines].join(`
`);
}
function blocks(nodes, row) {
  const out = [];
  let previous;
  let icon = "";
  for (const node of nodes) {
    if (node.type === "Icon") {
      if (icon !== "")
        out.push(icon);
      icon = block(node);
    } else if (node.type === previous && (node.type === "Button" || row && node.type === "Metric")) {
      out[out.length - 1] += ` · ${node.type === "Button" ? buttonLabel(node) : block(node)}`;
    } else {
      const text = block(node);
      if (icon !== "" && text !== "" && !text.includes(`
`) && !/^[|>#-]/.test(text)) {
        out.push(`${icon} ${text}`);
      } else {
        if (icon !== "")
          out.push(icon);
        out.push(text);
      }
      icon = "";
    }
    previous = node.type;
  }
  if (icon !== "")
    out.push(icon);
  return out;
}
function inline(value) {
  if (value === undefined || value === null)
    return "";
  if (typeof value !== "object")
    return String(value);
  if (Array.isArray(value))
    return value.map(inline).join(", ");
  if (hasKind(value, "node"))
    return value.type === "Button" ? buttonLabel(value) : block(value);
  if (hasKind(value, "binding"))
    return inline(value.value);
  if (hasKind(value, "action"))
    return "";
  return Object.entries(value).map(([key, item]) => `${key}: ${inline(item)}`).join(", ");
}
function buttonLabel(node) {
  return `${node.props.variant === "destructive" ? "⚠ " : ""}${inline(node.props.label)}`;
}
function cell2(value) {
  return inline(value).replace(/\s*\r?\n\s*/g, " ").replace(/\|/g, "\\|");
}
function table3(columns, rows) {
  const header = columns.map(cell2);
  const body = rows.map((row) => (Array.isArray(row) ? row : [row]).map(cell2));
  const width = body.reduce((widest, cells) => Math.max(widest, cells.length), header.length);
  if (width === 0)
    return "";
  const line = (cells) => `| ${Array.from({ length: width }, (_, i) => cells[i] ?? "").join(" | ")} |`;
  return [line(header), line(Array(width).fill("---")), ...body.map(line)].join(`
`);
}
function fence(code, language) {
  const longest = (code.match(/`+/g) ?? []).reduce((max, run) => Math.max(max, run.length), 2);
  const ticks = "`".repeat(longest + 1);
  return `${ticks}${language}
${code.replace(/\n$/, "")}
${ticks}`;
}
function field2(node) {
  const binding = node.props.value;
  const name = hasKind(binding, "binding") ? binding.name : "";
  const label = inline(node.props.label) || name.charAt(0).toUpperCase() + name.slice(1);
  return { label, value: hasKind(binding, "binding") ? binding.value : null };
}
function labelled(label, text) {
  return label === "" ? text : `${label}: ${text}`;
}
function finite2(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function total(values) {
  const numbers = values.filter(finite2);
  return numbers.length === 0 ? null : Number(numbers.reduce((sum, n) => sum + n, 0).toPrecision(12));
}
function location(path, from, to) {
  const start = finite2(from) ? from : finite2(to) ? 1 : null;
  const range = start === null ? "" : finite2(to) && to !== start ? `:${start}-${to}` : `:${start}`;
  return `\`${inline(path)}${range}\``;
}
function pairs(value) {
  if (value !== undefined && isPlainObject(value))
    return Object.entries(value);
  return list(value).flatMap((item) => {
    if (Array.isArray(item))
      return item.length >= 2 ? [[item[0], item[1]]] : [];
    const pair = fields(item, "");
    if (isPlainObject(item) && Object.hasOwn(pair, "label"))
      return [[pair.label, pair.value ?? null]];
    return [];
  });
}
function treeEntry(level, label) {
  const existing = level.find((entry) => entry.label === label);
  if (existing !== undefined)
    return existing;
  const entry = { label, note: "", folder: false, children: [] };
  level.push(entry);
  return entry;
}
function treeEntries(items, into) {
  for (const item of items) {
    if (typeof item === "string" || typeof item === "number") {
      const path = String(item).trim();
      const segments = path.split("/").filter((segment) => segment !== "" && segment !== ".");
      let level = into;
      segments.forEach((segment, index) => {
        const entry = treeEntry(level, segment);
        if (index < segments.length - 1 || path.endsWith("/"))
          entry.folder = true;
        level = entry.children;
      });
    } else if (isPlainObject(item)) {
      const node = fields(item, "");
      const raw = inline(node.label).trim();
      const label = raw.replace(/\/+$/, "");
      if (label === "")
        continue;
      const entry = treeEntry(into, label);
      const note = inline(node.note);
      if (note !== "")
        entry.note = note;
      if (raw !== label || Array.isArray(node.children))
        entry.folder = true;
      treeEntries(list(node.children), entry.children);
    }
  }
  return into;
}
function treeLines(entries, depth) {
  return entries.flatMap((entry) => [
    `${"  ".repeat(depth)}- ${entry.label}${entry.folder || entry.children.length > 0 ? "/" : ""}${entry.note === "" ? "" : ` — ${entry.note}`}`,
    ...treeLines(entry.children, depth + 1)
  ]);
}
function clock(seconds) {
  const whole = Math.round(seconds);
  const pad = (n) => String(n).padStart(2, "0");
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole % 3600 / 60);
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(whole % 60)}` : `${minutes}:${pad(whole % 60)}`;
}
function wholeShare(part, sum) {
  if (!(sum > 0))
    return "";
  const share = part / sum;
  return share > 0 && share < 0.005 ? "<1%" : `${Math.round(share * 100)}%`;
}
function conversion(ratio) {
  const percent = ratio * 100;
  if (percent === 0)
    return "0%";
  if (Math.abs(percent) < 0.1)
    return "<0.1%";
  return `${Number(percent.toFixed(Math.abs(percent) < 10 ? 1 : 0))}%`;
}
var MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function calendarMarkdown(label, days) {
  const entries = days !== undefined && isPlainObject(days) ? Object.entries(days) : list(days).map((item) => {
    if (Array.isArray(item))
      return [item[0], item[1] ?? 1];
    const day = fields(item, "date");
    return [day.date, day.value === undefined ? 1 : day.value];
  });
  const sums = new Map;
  for (const [date, value] of entries) {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !finite2(value))
      continue;
    sums.set(date, (sums.get(date) ?? 0) + value);
  }
  const dates = [...sums.keys()].sort();
  if (dates.length === 0)
    return labelled(label, "—");
  const busiest = (within) => within.reduce((best, date) => sums.get(date) > sums.get(best) ? date : best);
  const peak = busiest(dates);
  const summary = labelled(label, `**${total(dates.map((date) => sums.get(date)))}** total, ${dates[0]} to ${dates[dates.length - 1]}; busiest ${peak} (${sums.get(peak)})`);
  if (dates.length <= 14) {
    return paragraphs([summary, table3(["Date", label || "Value"], dates.map((date) => [date, sums.get(date)]))]);
  }
  const months = new Map;
  for (const date of dates)
    months.set(date.slice(0, 7), [...months.get(date.slice(0, 7)) ?? [], date]);
  return paragraphs([
    summary,
    table3(["Month", "Total", "Active days", "Busiest"], [...months].map(([month, within]) => {
      const top = busiest(within);
      return [
        `${MONTH_NAMES[Number(month.slice(5)) - 1] ?? month} ${month.slice(0, 4)}`,
        total(within.map((date) => sums.get(date))),
        within.filter((date) => sums.get(date) > 0).length,
        `${top} (${sums.get(top)})`
      ];
    }))
  ]);
}
function block(node) {
  const props = node.props;
  switch (node.type) {
    case "Card": {
      const title = inline(props.title);
      return paragraphs([title === "" ? "" : `**${title}**`, ...blocks(children3(props.children), false)]);
    }
    case "Details":
      return paragraphs([`**${inline(props.title)}**`, ...blocks(children3(props.children), false)]);
    case "Row":
      return paragraphs(blocks(children3(props.children), true));
    case "Stack":
    case "Grid":
      return paragraphs(blocks(children3(props.children), false));
    case "Divider":
      return "---";
    case "Text":
      return inline(props.text);
    case "Draft": {
      const title = inline(props.title);
      const body = inline(props.markdown);
      return paragraphs([title === "" ? "**Draft**" : `**Draft: ${title}**`, body]);
    }
    case "Callout": {
      const title = inline(props.title);
      const text = inline(props.text);
      const dot = lookup(TONE_DOTS, inline(props.tone) || "info");
      const content = title === "" ? `${dot} ${text}` : paragraphs([`${dot} **${title}**`, text]);
      return content.split(`
`).map((line) => line === "" ? ">" : `> ${line}`).join(`
`);
    }
    case "Icon":
      return lookup(TONE_DOTS, inline(props.tone));
    case "Metric": {
      const note = inline(props.note);
      return `${inline(props.label)} **${inline(props.value)}**${note === "" ? "" : ` (${note})`}`;
    }
    case "Badge":
      return `${TONE_DOTS[inline(props.tone) || "neutral"]} ${inline(props.text)}`;
    case "KeyValue": {
      const entries = pairs(props.pairs);
      if (entries.length > 3)
        return table3(["", ""], entries);
      return entries.map(([key, value]) => `**${inline(key)}:** ${inline(value)}`).join(`  
`);
    }
    case "Image": {
      const src = inline(props.src).trim();
      const alt = inline(props.alt).trim();
      if (/^https:\/\//i.test(src)) {
        const escapes = { " ": "%20", "(": "%28", ")": "%29" };
        return `![${alt.replace(/[[\]\\]/g, "\\$&")}](${src.replace(/[ ()]/g, (c) => escapes[c])})`;
      }
      return `\uD83D\uDDBC ${alt === "" ? src : `${alt} (${src})`}`;
    }
    case "Table":
      return table3(list(props.columns), list(props.rows));
    case "Chart": {
      const unit = inline(props.unit).trim();
      const withUnit = (name) => unit === "" ? name : `${name} (${unit})`;
      const series = props.series;
      const named = Array.isArray(series) ? [["Value", series]] : isPlainObject(series) ? Object.entries(series).map(([name, values]) => [name, list(values)]) : [];
      const labels = list(props.labels);
      if (props.type === "pie") {
        const [name, values] = named[0] ?? ["Value", []];
        const slices = labels.map((_, index) => {
          const value = values[index];
          return finite2(value) && value > 0 ? value : 0;
        });
        const sum = slices.reduce((all, slice) => all + slice, 0);
        return table3(["", withUnit(name), "%"], labels.map((label, index) => [label, values[index] ?? null, wholeShare(slices[index], sum)]));
      }
      if (props.type === "funnel") {
        const [name, values] = named[0] ?? ["Value", []];
        const first = values[0];
        return table3(["", withUnit(name), "% of first", "% of previous"], labels.map((label, index) => {
          const value = values[index];
          const previous = values[index - 1];
          return [
            label,
            value ?? null,
            index > 0 && finite2(value) && finite2(first) && first > 0 ? conversion(value / first) : "",
            finite2(value) && finite2(previous) && previous > 0 ? conversion(value / previous) : ""
          ];
        }));
      }
      if (props.type === "heatmap") {
        return table3([unit, ...labels], named.map(([name, values]) => [name, ...labels.map((_, index) => values[index] ?? null)]));
      }
      const stacked = props.stacked === true && named.length > 1 && (props.type === "bar" || props.type === "area");
      return table3([props.type === "scatter" ? "x" : "", ...named.map(([name]) => withUnit(name)), ...stacked ? [withUnit("Total")] : []], labels.map((label, index) => {
        const values = named.map(([, values]) => values[index] ?? null);
        return [label, ...values, ...stacked ? [total(values)] : []];
      }));
    }
    case "Sparkline": {
      const values = list(props.values).filter(finite2);
      if (values.length < 2)
        return values.map(String).join("");
      return `${values[0]} → ${values[values.length - 1]} (min ${Math.min(...values)}, max ${Math.max(...values)})`;
    }
    case "Progress": {
      const value = Number(props.value);
      const max = props.max;
      const amount = typeof max !== "number" ? `${value}%` : `${value}/${max}${max === 0 ? "" : ` (${Math.round(value / max * 100)}%)`}`;
      return labelled(inline(props.label), amount);
    }
    case "Steps":
      return list(props.items).map((item, index) => {
        const step = fields(item, "title");
        const detail = inline(step.detail);
        const marker = lookup(STEP_MARKERS, inline(step.status));
        return `${index + 1}. ${marker}${inline(step.title)}${detail === "" ? "" : ` — ${detail}`}`;
      }).join(`
`);
    case "Timeline":
      return list(props.items).map((item) => {
        const event = fields(item, "title");
        const dot = lookup(TONE_DOTS, inline(event.tone));
        const head = [inline(event.time), inline(event.title)].filter((part) => part !== "").join(" · ");
        const detail = inline(event.detail);
        return `- ${dot === "" ? "" : `${dot} `}${head}${detail === "" ? "" : ` — ${detail}`}`;
      }).join(`
`);
    case "Tree":
      return treeLines(treeEntries(list(props.items), []), 0).join(`
`);
    case "Tabs": {
      const labels = list(props.labels);
      return paragraphs(children3(props.children).map((child, index) => {
        const label = inline(labels[index]);
        return paragraphs([label === "" ? "" : `**${label}**`, block(child)]);
      }));
    }
    case "Code":
      return fence(inline(props.code), inline(props.language));
    case "Snippet": {
      const where = location(props.path, props.from, props.to);
      const error = inline(props.error);
      if (error !== "")
        return `${where} _(error: ${error})_`;
      return typeof props.code === "string" ? `${where}
${fence(props.code, inline(props.language))}` : where;
    }
    case "Diff":
      return fence(inline(props.patch), "diff");
    case "Diagram":
      return diagramMarkdown(inline(props.mermaid), props.details);
    case "File": {
      const line = inline(props.line);
      return `\`${inline(props.path)}${line === "" ? "" : `:${line}`}\``;
    }
    case "Slider": {
      const { label, value } = field2(node);
      return labelled(label, `${inline(value) || "—"} (${inline(props.min)}–${inline(props.max)})`);
    }
    case "Toggle": {
      const { label, value } = field2(node);
      return labelled(label, value === true ? "on" : "off");
    }
    case "Choice":
    case "Select": {
      const { label, value } = field2(node);
      return labelled(label, `${inline(value) || "—"} (${list(props.options).map(inline).join(", ")})`);
    }
    case "Radio": {
      const { label, value } = field2(node);
      const options = list(props.options).map((item) => {
        const option = fields(item, "value");
        const picked = value !== null && option.value === value;
        const detail = inline(option.detail);
        return `- ${picked ? "◉" : "○"} ${inline(option.label ?? option.value)}${detail === "" ? "" : ` — ${detail}`}`;
      });
      return labelledLines(label, options);
    }
    case "Checklist": {
      const { label, value } = field2(node);
      const picked = list(value);
      const items = list(props.options).map((option) => `- [${picked.includes(option) ? "x" : " "}] ${inline(option)}`);
      return [label === "" ? "" : `${label}:`, ...items].filter((line) => line !== "").join(`
`);
    }
    case "ListEditor": {
      const { label, value } = field2(node);
      return labelledLines(label, list(value).map((item) => `- ${inline(item)}`));
    }
    case "Stepper":
    case "Input":
    case "TextArea":
    case "DateInput": {
      const { label, value } = field2(node);
      return labelled(label, inline(value) || "—");
    }
    case "Rating": {
      const { label, value } = field2(node);
      const max = finite2(props.max) ? Math.min(10, Math.max(1, Math.round(props.max))) : 5;
      const stars = finite2(value) ? Math.min(max, Math.max(0, Math.round(value))) : 0;
      return labelled(label, `${"★".repeat(stars)}${"☆".repeat(max - stars)} (${stars}/${max})`);
    }
    case "Button":
      return `Options: ${buttonLabel(node)}`;
    case "Other":
      return `Options: ${inline(props.label).trim() || "Other…"}`;
    case "Form":
      return paragraphs([...blocks(children3(props.children), false), `Submit: ${inline(props.submit).trim() || "Send"}`]);
    case "Timer": {
      const seconds = props.seconds;
      return `⏱ ${labelled(inline(props.label), finite2(seconds) && seconds > 0 ? `${clock(seconds)} countdown` : "stopwatch")}`;
    }
    case "Quiz":
      return paragraphs(list(props.questions).map((item, index) => {
        const question = fields(item, "q");
        const marker = `${index + 1}. `;
        const indent = " ".repeat(marker.length);
        const options = list(question.options);
        const answer = question.answer;
        const correct = typeof answer === "number" && Number.isInteger(answer) && answer >= 0 && answer < options.length ? `${String.fromCharCode(65 + answer)}. ${inline(options[answer])}` : "";
        const why = inline(question.why);
        const verdict = [correct, why].filter((part) => part !== "").join(" — ");
        return [
          `${marker}${inline(question.q ?? question.question)}`,
          ...options.map((option, at) => `${indent}- ${String.fromCharCode(65 + at)}. ${inline(option)}`),
          ...verdict === "" ? [] : ["", `${indent}**Answer:** ${verdict}`]
        ].join(`
`);
      }));
    case "Flashcards":
      return list(props.cards).map((item) => {
        const card = fields(item, "front");
        const back = inline(card.back);
        return `- ${inline(card.front)}${back === "" ? "" : ` → ${back}`}`;
      }).join(`
`);
    case "Carousel":
      return paragraphs(blocks(children3(props.children), false));
    case "OptionCards": {
      const { label, value } = field2(node);
      const multiple = Array.isArray(value);
      const options = list(props.options).flatMap((item) => {
        const option = fields(item, "value");
        const chosen = option.value ?? option.title;
        if (chosen === undefined || chosen === null)
          return [];
        const picked = multiple ? list(value).includes(chosen) : chosen === value;
        const marker = multiple ? `[${picked ? "x" : " "}]` : picked ? "◉" : "○";
        const detail = inline(option.detail);
        return [`- ${marker} ${inline(option.title ?? chosen)}${detail === "" ? "" : ` — ${detail}`}`];
      });
      return labelledLines(label, options);
    }
    case "Swatches": {
      const bound = hasKind(props.value, "binding");
      const { label, value } = field2(node);
      const colors = list(props.colors).flatMap((item) => {
        const color = fields(item, "value");
        const css = inline(color.value).trim();
        if (css === "")
          return [];
        const name = inline(color.name).trim();
        const picked = typeof value === "string" && value.trim().toLowerCase() === css.toLowerCase();
        const marker = !bound ? "" : picked ? "◉ " : "○ ";
        return [`- ${marker}${name === "" ? "" : `${name} `}\`${css}\``];
      });
      return labelledLines(label, colors);
    }
    case "EditableTable": {
      const { label, value } = field2(node);
      const columns = editableColumns(props.columns);
      const rows = list(value).map((item) => {
        const row = fields(item, "");
        return columns.map(({ key }) => {
          const cell = Object.hasOwn(row, key) ? row[key] : null;
          return typeof cell === "boolean" ? cell ? "✓" : "✗" : cell;
        });
      });
      return paragraphs([
        label === "" ? "" : `${label}:`,
        rows.length === 0 ? "—" : table3(columns.map((column) => column.label), rows)
      ]);
    }
    case "FollowUps": {
      const prompts = list(props.prompts).map((prompt) => inline(prompt).trim()).filter((prompt) => prompt !== "");
      return prompts.length === 0 ? "" : ["Follow-ups:", ...prompts.map((prompt) => `- ${prompt}`)].join(`
`);
    }
    case "Entity": {
      const name = inline(props.name).trim();
      const kind = inline(props.kind);
      const url = webUrl3(inline(props.url), ["http:", "https:"]);
      const image = remoteImage(inline(props.image), name);
      return paragraphs([
        image ?? "",
        `**${name}**${Object.hasOwn(ENTITY_KINDS, kind) ? ` · ${ENTITY_KINDS[kind]}` : ""}`,
        inline(props.note).trim(),
        pairs(props.facts).map(([key, value]) => `**${inline(key)}:** ${inline(value)}`).join(`  
`),
        url === null ? "" : `\uD83D\uDD17 ${link(url.host.replace(/^www\./i, ""), url)}`
      ]);
    }
    case "Sources": {
      const lines = list(props.links).flatMap((item, index) => {
        const source = fields(item, "url");
        const raw = inline(source.url).trim();
        if (raw === "" && index === list(props.links).length - 1)
          return [];
        const marker = `${index + 1}. `;
        const url = webUrl3(raw, ["https:"]);
        if (url === null)
          return [`${marker}${raw || "—"} _(not an https link)_`];
        const domain = url.host.replace(/^www\./i, "");
        const title = inline(source.title).trim();
        const note = inline(source.note).trim();
        const about = [title === "" ? "" : domain, note].filter((part) => part !== "").join(" · ");
        return [`${marker}${link(title || domain, url)}${about === "" ? "" : ` — ${about}`}`];
      });
      return lines.length === 0 ? "" : ["Sources:", ...lines].join(`
`);
    }
    case "Hotspots": {
      const src = inline(props.image).trim();
      const points = list(props.points).flatMap((item, index) => {
        const point = fields(item, "title");
        const title = inline(point.title).trim() || `Point ${index + 1}`;
        const body = inline(point.text).trim();
        const marker = `${index + 1}. `;
        const text = body.replace(/\n(?=[^\n])/g, `
${" ".repeat(marker.length)}`);
        return [`${marker}**${title}**${body === "" ? "" : ` — ${text}`}`];
      });
      return paragraphs([remoteImage(src, "") ?? (src === "" ? "" : `\uD83D\uDDBC ${src}`), points.join(`
`)]);
    }
    case "ImageSearch": {
      const query = inline(props.query).trim();
      return searchedImage(query, inline(props.alt).trim() || query);
    }
    case "Gallery":
      return paragraphs(list(props.images).map(galleryImage));
    case "Map":
      return placeList(list(props.places), props.route === true);
    case "Gauge": {
      const min = finite2(props.min) ? props.min : 0;
      const max = finite2(props.max) ? props.max : 100;
      return labelled(inline(props.label), `**${inline(props.value)}** (${min}–${max})`);
    }
    case "CalendarHeatmap":
      return calendarMarkdown(inline(props.label), props.days);
    case "SegmentedBar": {
      const unit = inline(props.unit).trim();
      const parts = list(props.parts).map((part) => fields(part, "label")).filter((part) => finite2(part.value) && part.value >= 0);
      const sum = parts.reduce((all, part) => all + part.value, 0);
      return table3(["", unit === "" ? "Value" : `Value (${unit})`, "%"], parts.map((part) => {
        const dot = lookup(TONE_DOTS, inline(part.tone));
        return [`${dot === "" ? "" : `${dot} `}${inline(part.label)}`, part.value, wholeShare(part.value, sum)];
      }));
    }
    case "Walkthrough":
      return paragraphs(list(props.steps).map((item, index) => {
        const step = fields(item, "body");
        const title = inline(step.title).trim();
        const code = inline(step.code);
        return paragraphs([
          `**${index + 1}.${title === "" ? "" : ` ${title}`}**`,
          inline(step.body).trim(),
          code.trim() === "" ? "" : fence(code, inline(step.language).trim())
        ]);
      }));
    case "List":
      return list(props.items).flatMap((item) => {
        const row = fields(item, "title");
        const title = inline(row.title).trim();
        if (title === "")
          return [];
        const dot = lookup(TONE_DOTS, inline(row.tone));
        const actions = Array.isArray(row.action) ? row.action : [row.action];
        const url = actions.flatMap((action) => hasKind(action, "action") && action.type === "openUrl" ? [webUrl3(action.url, ["http:", "https:"])] : [])[0] ?? null;
        const tail = [inline(row.detail).trim(), inline(row.value).trim()].filter((part) => part !== "").join(" · ");
        return [`- ${dot === "" ? "" : `${dot} `}${url === null ? `**${title}**` : link(title, url)}${tail === "" ? "" : ` — ${tail}`}`];
      }).join(`
`);
    case "Calendar":
      return eventCalendarMarkdown(list(props.events), inline(props.month));
    case "Changes":
    case "Commits":
    case "PullRequest":
    case "Threads":
      return projectMarkdown(node);
    case "Tests":
      return testsMarkdown(props.results, inline(props.title));
    case "Json":
      return jsonMarkdown(props.value ?? null, inline(props.label));
    case "Plan":
      return planMarkdown(props.steps, inline(props.submit));
    case "Decision":
      return decisionMarkdown(props.options, props.criteria);
    case "Estimate":
      return estimateMarkdown(props.tasks, props.unit);
    case "Environments":
      return environmentsMarkdown();
    case "Findings":
      return findingsMarkdown(props.items, inline(props.title));
    case "Coverage":
      return coverageMarkdown(props.report);
    case "Board":
      return boardMarkdown(props.items, props.columns, localDay(new Date));
    case "Roadmap":
      return roadmapMarkdown(props.items, localDay(new Date));
    case "Status":
      return statusMarkdown(props.items, localDay(new Date));
    case "Benchmark":
      return benchmarkMarkdown(props.results, inline(props.unit).trim() || null);
    case "Waterfall":
      return waterfallMarkdown(props.spans, inline(props.unit).trim() || null);
    case "Treemap":
      return treemapMarkdown(props.items, inline(props.unit).trim() || null);
    case "Logs":
      return logsMarkdown(props.output, inline(props.command).trim(), props.exit);
    case "StackTrace":
      return stackTraceMarkdown(props.trace, inline(props.title).trim());
    case "Pipeline":
      return pipelineMarkdown(props.run);
    case "Dependencies":
      return dependenciesMarkdown(props.report);
    case "Compare":
      return compareMarkdown(props.images);
    case "Provenance":
      return provenanceMarkdown(props.stages, props.expected);
    case "Acceptance":
      return acceptanceMarkdown(props.criteria, props.columns);
    case "Transcript":
      return transcriptMarkdown(props.tracks, inline(props.audio).trim());
    case "Error":
      return `_(error: ${inline(props.message)})_`;
    case "Loading":
      return `_(loading ${inline(props.path)})_`;
  }
}
function editableColumns(value) {
  return list(value).flatMap((item) => {
    const column = fields(item, "key");
    const key = inline(column.key).trim();
    if (key === "")
      return [];
    return [{ key, label: inline(column.label).trim() || key.charAt(0).toUpperCase() + key.slice(1) }];
  });
}
var ENTITY_KINDS = {
  product: "Product",
  place: "Place",
  person: "Person",
  org: "Organisation",
  link: "Link"
};
function webUrl3(raw, protocols) {
  try {
    const url = new URL(raw.trim());
    return protocols.includes(url.protocol) && url.hostname !== "" ? url : null;
  } catch {
    return null;
  }
}
function link(label, url) {
  return `[${label.replace(/[[\]\\]/g, "\\$&")}](${url.href.replace(/[()]/g, (c) => c === "(" ? "%28" : "%29")})`;
}
function remoteImage(src, alt) {
  const url = webUrl3(src, ["https:"]);
  return url === null ? null : `!${link(alt, url)}`;
}
var searched = new Map;
function toMarkdownWithImages(roots, images) {
  searched = images;
  try {
    return toMarkdown(roots);
  } finally {
    searched = new Map;
  }
}
function imageSearches(roots) {
  const queries = new Set;
  const visit = (value) => {
    if (value === undefined || value === null || typeof value !== "object")
      return;
    if (Array.isArray(value)) {
      value.forEach(visit);
    } else if (hasKind(value, "node")) {
      if (value.type === "ImageSearch")
        queries.add(inline(value.props.query).trim());
      if (value.type === "Gallery") {
        for (const item of list(value.props.images)) {
          const image = fields(item, "src");
          if (inline(image.src).trim() === "")
            queries.add(inline(image.query).trim());
        }
      }
      Object.values(value.props).forEach(visit);
    } else if (isPlainObject(value)) {
      Object.values(value).forEach(visit);
    }
  };
  roots.forEach(visit);
  queries.delete("");
  return [...queries];
}
function searchedImage(query, alt, caption = "") {
  const found = searched.get(query);
  const image = found ? remoteImage(found.url, alt) : null;
  const source = found ? webUrl3(found.sourceUrl, ["https:"]) : null;
  if (!found || image === null || source === null)
    return `\uD83D\uDDBC ${caption || alt}`;
  const credit = `${found.creator}, ${found.license}`.replace(/[*_`[\]\\]/g, "\\$&");
  return [image, caption, `_Photo: ${credit}, ${link("Wikimedia Commons", source)}_`].filter((line) => line !== "").join(`  
`);
}
function galleryImage(item) {
  const image = fields(item, "src");
  const caption = inline(image.caption).trim();
  const src = inline(image.src).trim();
  const query = inline(image.query).trim();
  const alt = inline(image.alt).trim() || caption || query;
  if (src === "")
    return query === "" ? "" : searchedImage(query, alt, caption);
  const remote = remoteImage(src, alt);
  if (remote === null)
    return `\uD83D\uDDBC ${caption === "" ? src : `${caption} (${src})`}`;
  return caption === "" ? remote : `${remote}  
${caption}`;
}
function placeList(places, route) {
  const named = places.flatMap((item) => {
    const place = fields(item, "name");
    const name = inline(place.name).trim();
    return name === "" ? [] : [{ name, note: inline(place.note).trim(), lat: place.lat, lng: place.lng }];
  });
  const lines = named.map(({ name, note, lat, lng }, index) => {
    const located = finite2(lat) && finite2(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    const url = located ? new URL(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`) : new URL(`https://www.openstreetmap.org/search?query=${encodeURIComponent(name)}`);
    return `${index + 1}. **${name}**${note === "" ? "" : ` — ${note}`} · ${link("OpenStreetMap", url)}`;
  });
  const order = route && named.length > 1 ? `Route: ${named.map((place) => place.name).join(" → ")}` : "";
  return paragraphs([order, lines.join(`
`)]);
}
function mermaidLabel(source, id) {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?:^|[\\s;&>-])${escaped}\\s*[[({>]+\\s*"?([^"\\])}\\n]+?)"?\\s*[\\])}]`, "m").exec(source);
  return match?.[1]?.trim() || id;
}
function diagramMarkdown(source, details) {
  const entries = details !== undefined && isPlainObject(details) ? Object.entries(details) : [];
  return paragraphs([
    fence(source, "mermaid"),
    ...entries.map(([id, detail]) => {
      const parts = (Array.isArray(detail) ? detail : [detail]).map((part) => hasKind(part, "node") ? block(part) : inline(part).trim());
      const [first = "", ...rest] = parts.filter((part) => part !== "");
      if (first === "")
        return "";
      const label = `**${mermaidLabel(source, id)}**`;
      const firstIsText = !hasKind(Array.isArray(detail) ? detail[0] : detail, "node");
      return paragraphs(firstIsText ? [`${label} — ${first}`, ...rest] : [label, first, ...rest]);
    })
  ]);
}
var WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var MONTH_LONG = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
function calendarDate(value) {
  const match = typeof value === "string" ? /^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:$|[T\s])/.exec(value) : null;
  if (match === null)
    return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}
function eventCalendarMarkdown(items, month) {
  const events = items.flatMap((item) => {
    if (!isPlainObject(item))
      return [];
    const event = fields(item, "date");
    const date = calendarDate(event.date);
    return date === null ? [] : [{ date, title: inline(event.title).trim(), dot: lookup(TONE_DOTS, inline(event.tone)) }];
  }).sort((a, b) => a.date.getTime() - b.date.getTime());
  if (events.length === 0) {
    const shown = calendarDate(`${month.trim()}-01`);
    return shown === null ? "" : `**${MONTH_LONG.format(shown)}**: no events`;
  }
  const months = [];
  let current = "";
  for (const { date, title, dot } of events) {
    const heading = MONTH_LONG.format(date);
    if (heading !== current) {
      months.push(`**${heading}**`);
      current = heading;
    }
    const line = `- ${WEEKDAY_SHORT[date.getUTCDay()]} ${date.getUTCDate()} — ${dot === "" ? "" : `${dot} `}${title || "Event"}`;
    months[months.length - 1] += `
${line}`;
  }
  return paragraphs(months);
}
var projectAnswers = new Map;
function projectRequest(node) {
  const props = node.props;
  switch (node.type) {
    case "Changes": {
      const target = parseChangesTarget(props.target);
      if (!target.ok)
        return target;
      const paths = parsePathFilter(props.paths);
      if (!paths.ok)
        return paths;
      return { ok: true, value: { kind: "changes", target: target.value, paths: paths.value } };
    }
    case "Commits":
      return { ok: true, value: { kind: "commits" } };
    case "PullRequest":
      return { ok: true, value: { kind: "pullRequest" } };
    case "Threads": {
      const ids = parseThreadIds(props.ids);
      return ids.ok ? { ok: true, value: { kind: "threads", ids: ids.value } } : ids;
    }
    case "Environments":
      return { ok: true, value: { kind: "environments" } };
    default:
      return null;
  }
}
function projectRequests(roots) {
  const requests = new Map;
  const visit = (value) => {
    if (value === undefined || value === null || typeof value !== "object")
      return;
    if (Array.isArray(value)) {
      value.forEach(visit);
    } else if (hasKind(value, "node")) {
      const request = projectRequest(value);
      if (request?.ok)
        requests.set(projectRequestKey(request.value), request.value);
      Object.values(value.props).forEach(visit);
    } else if (isPlainObject(value)) {
      Object.values(value).forEach(visit);
    }
  };
  roots.forEach(visit);
  return [...requests.values()];
}
function toMarkdownWithProject(roots, images, answers) {
  projectAnswers = answers;
  try {
    return toMarkdownWithImages(roots, images);
  } finally {
    projectAnswers = new Map;
  }
}
var PROJECT_TEXT = {
  Changes: { title: "Changes", unanswered: "_The changes in this thread's checkout: open the reply in BB to see them._" },
  Commits: { title: "Commits", unanswered: "_This branch's commits: open the reply in BB to see them._" },
  PullRequest: { title: "Pull request", unanswered: "_This branch's pull request: open the reply in BB to see it._" },
  Threads: { title: "Threads", unanswered: "_Thread status: open the reply in BB to see it._" }
};
var MARKDOWN_ROWS = 50;
function moreLine(shown, total, noun) {
  const more = total - shown;
  return more > 0 ? `_… and ${more} more ${noun}${more === 1 ? "" : "s"}_` : "";
}
function projectMarkdown(node) {
  const text = PROJECT_TEXT[node.type];
  if (text === undefined)
    return "";
  const request = projectRequest(node);
  if (request === null)
    return "";
  if (!request.ok)
    return `_(error: ${request.error})_`;
  const answer = projectAnswers.get(projectRequestKey(request.value));
  if (answer === undefined)
    return text.unanswered;
  if (!answer.ok)
    return `**${text.title}** · _${answer.message}_`;
  if ("scope" in answer)
    return changesMarkdown(answer);
  if ("commits" in answer) {
    const limit = parseCommitLimit(node.props.limit);
    return commitsMarkdown(answer, limit.ok ? limit.value : null);
  }
  if ("pullRequest" in answer)
    return pullRequestMarkdown(answer);
  if ("environments" in answer)
    return "";
  return threadsMarkdown(answer);
}
function changesMarkdown(view) {
  const totals = changeTotals(view.files);
  const filter = view.filter === null ? "" : ` · paths: ${view.filter.join(", ")} (${totals.files} of ${view.totalFiles} files)`;
  const summary = totals.files === 0 ? "no changes" : `${totals.files} file${totals.files === 1 ? "" : "s"}, +${totals.additions} −${totals.deletions}`;
  const header = `**Changes** · ${scopeLabel(view.scope)} · ${summary}${filter}`;
  if (totals.files === 0)
    return header;
  const rows = view.files.slice(0, MARKDOWN_ROWS).map((file) => {
    const counted = file.diff !== "binary";
    const kind = `${CHANGE_LABEL[file.kind]}${file.untracked ? ", untracked" : ""}${counted ? "" : ", binary"}`;
    const from = file.previousPath === null ? "" : ` (from \`${file.previousPath}\`)`;
    return [`\`${file.path}\`${from}`, kind, counted ? `+${file.additions}` : "—", counted ? `−${file.deletions}` : "—"];
  });
  return paragraphs([
    header,
    table3(["File", "Change", "+", "−"], rows),
    moreLine(rows.length, view.files.length, "file"),
    view.listTruncated ? "_BB listed only part of the changed files._" : ""
  ]);
}
function commitsMarkdown(view, limit) {
  const where = view.onBase || view.ahead === null ? view.branch ?? "detached HEAD" : `${view.branch ?? "detached HEAD"} · ${view.ahead} ahead, ${view.behind} behind ${view.base}`;
  const header = `**Commits** · ${where}`;
  if (view.onBase)
    return `${header} · _this is the default branch: no branch commits_`;
  if (view.commits.length === 0)
    return `${header} · no commits since ${view.base}`;
  const shown = view.commits.slice(0, limit ?? MARKDOWN_ROWS);
  const lines = shown.map((commit) => `- \`${commit.shortSha}\` ${commit.subject} — ${commit.author}, ${relativeTime(commit.authoredAt, view.takenAt)}`);
  return paragraphs([header, lines.join(`
`), moreLine(shown.length, view.commits.length, "commit")]);
}
function pullRequestMarkdown(view) {
  const pr = view.pullRequest;
  if (pr === null)
    return `**Pull request** · ${view.branch === null ? "none" : `none for ${view.branch}`}`;
  const url = webUrl3(pr.url, ["https:"]);
  const label = `#${pr.number} ${pr.title}`;
  const counts = checkCounts(pr.checks);
  const attention = ATTENTION_LABEL[pr.attention];
  return [
    `**Pull request** ${url === null ? `**${label}**` : link(label, url)}`,
    PR_STATE_LABEL[pr.state],
    `${pr.baseRef} ← ${pr.headRef}`,
    `${CHECKS_LABEL[pr.checks.state]}${counts === "" ? "" : ` (${counts})`}`,
    REVIEW_LABEL[pr.review.state],
    MERGEABILITY_LABEL[pr.mergeability],
    attention === null ? "" : `needs: ${attention}`
  ].filter((part) => part !== "").join(" · ");
}
function threadsMarkdown(view) {
  const header = view.mode === "subthreads" ? `**Subthreads** (${view.threads.length}${view.truncated ? "+" : ""})` : "**Threads**";
  if (view.threads.length === 0)
    return `${header} · none`;
  const shown = view.threads.slice(0, MARKDOWN_ROWS);
  const lines = shown.map((thread) => {
    if (!thread.found)
      return `- \`${thread.id}\` — not found in this project`;
    const agent = [thread.provider.name ?? thread.provider.id, thread.model, thread.reasoning === null ? null : `${thread.reasoning} reasoning`].filter((part) => part !== null).join(", ");
    const row = [`- **${thread.title}** — ${threadActivityLabel(thread)} · ${agent} · ${relativeTime(thread.updatedAt, view.fetchedAt)}`];
    const pending = thread.pending;
    if (pending !== null) {
      const asked = pending.text === null ? "" : pending.code && !pending.text.includes("`") ? `: \`${pending.text}\`` : `: ${plainMarkdown(pending.text)}`;
      const options = pending.options.length === 0 ? "" : ` (${pending.options.map(plainMarkdown).join(" / ")})`;
      row.push(`  - Needs you: ${pending.action}${asked}${options}${pending.more > 0 ? ` · ${pending.more} more waiting` : ""}`);
    }
    if (thread.lastMessage !== null)
      row.push(`  - Latest message: ${plainMarkdown(previewText(thread.lastMessage.text))}`);
    return row.join(`
`);
  });
  return paragraphs([header, lines.join(`
`), moreLine(shown.length, view.threads.length, "thread")]);
}
var TEST_FAILURES = 20;
var TEST_MESSAGE_LINES = 12;
var TEST_MESSAGE_CHARS = 1500;
function testsMarkdown(results, title) {
  const read = readTestRun(results);
  if (!read.ok)
    return `_(${read.error})_`;
  const { tests, counts, ms } = read.run;
  const dots = [
    counts.failed > 0 ? `\uD83D\uDD34 ${counts.failed} failed` : "",
    counts.passed > 0 ? `\uD83D\uDFE2 ${counts.passed} passed` : "",
    counts.skipped > 0 ? `⚪ ${counts.skipped} skipped` : ""
  ].filter((part) => part !== "");
  const summary = tests.length === 0 ? "No tests ran." : [...dots, ms === null ? "" : formatDuration(ms)].filter((part) => part !== "").join(" · ");
  const failures = tests.filter((test) => test.status === "failed");
  const common = commonDirectory(tests.flatMap((test) => test.file === null ? [] : [test.file]));
  const items = failures.slice(0, TEST_FAILURES).map((test, index) => {
    const where = test.file === null ? "" : ` — \`${displayPath(test.file, null, common)}${test.line === null ? "" : `:${test.line}`}\``;
    const head = `${index + 1}. **${test.name.replace(/[*_`[\]\\]/g, "\\$&")}**${test.detail === null ? "" : ` (${test.detail})`}${where}`;
    if (test.message === null)
      return head;
    const lines = stripAnsi(test.message).replace(/\s+$/, "").split(`
`);
    let kept = lines.slice(0, TEST_MESSAGE_LINES).join(`
`);
    if (kept.length > TEST_MESSAGE_CHARS)
      kept = `${kept.slice(0, TEST_MESSAGE_CHARS)}…`;
    else if (lines.length > TEST_MESSAGE_LINES)
      kept += `
…`;
    return `${head}
${fence(kept, "").replace(/^/gm, "   ")}`;
  });
  const rest = failures.length - items.length;
  return paragraphs([
    title === "" ? summary : `**${title}** — ${summary}`,
    items.length === 0 ? "" : `Failures:
${items.join(`
`)}`,
    rest > 0 ? `…and ${rest} more ${rest === 1 ? "failure" : "failures"}` : ""
  ]);
}
var JSON_LINES = 60;
function jsonMarkdown(value, label) {
  const lines = (JSON.stringify(value, null, 2) ?? "null").split(`
`);
  const kept = lines.length > JSON_LINES ? [...lines.slice(0, JSON_LINES), "…"] : lines;
  return paragraphs([
    label === "" ? "" : `**${label}**`,
    fence(kept.join(`
`), "json"),
    lines.length > JSON_LINES ? `_(first ${JSON_LINES} of ${lines.length} lines)_` : ""
  ]);
}
var RISK_TEXT = { low: "low risk", medium: "medium risk", high: "**high risk**" };
function planMarkdown(value, submit) {
  const { steps, error } = readPlan(value);
  if (error !== null)
    return `_(${error})_`;
  if (steps.length === 0)
    return "**Plan** · no steps";
  const { total, unparsed, mixed } = planTotal(steps, initialChecks(steps));
  const size = total === null ? "" : ` · ${formatQuantity(total)}${unparsed > 0 ? ` + ${unparsed} unsized` : ""}${steps.some((step) => step.optional) ? " without optional steps" : ""}`;
  const lines = steps.slice(0, MARKDOWN_ROWS).flatMap((step, index) => {
    const meta = [step.risk === null ? "" : RISK_TEXT[step.risk], step.estimate === null ? "" : step.amount === null ? step.estimate : formatQuantity(step.amount)].filter((part) => part !== "").join(" · ");
    return [
      `${index + 1}. ${step.optional ? "_(optional)_ " : ""}${step.title}${meta === "" ? "" : ` · ${meta}`}`,
      ...step.detail === null ? [] : [`   ${step.detail.replace(/\s*\r?\n\s*/g, " ")}`],
      ...step.files.length === 0 ? [] : [`   ${step.files.map((file) => `\`${file.path}${file.line === null ? "" : `:${file.line}`}\``).join(" ")}`]
    ];
  });
  return paragraphs([
    `**Plan** · ${steps.length} ${steps.length === 1 ? "step" : "steps"}${size}${mixed ? " · estimates mix points and time" : ""}`,
    lines.join(`
`),
    moreLine(Math.min(steps.length, MARKDOWN_ROWS), steps.length, "step"),
    `Submit: ${submit.trim() || "Approve plan"}`
  ]);
}
function decisionMarkdown(options, criteria) {
  const read = readDecision(options, criteria);
  if (!read.ok)
    return `_(${read.error})_`;
  const model = read.model;
  if (model.options.length === 0)
    return "**Decision** · no options";
  const weights = model.criteria.map((criterion) => criterion.weight);
  const ranked = rankOptions(model, weights);
  const lead = leaderMargin(ranked);
  const score = (total) => String(round(total, 2));
  const top = ranked[0];
  const leader = model.options[top.index].name;
  const verdict = lead !== null && lead.tied.length > 0 ? `${joinAnd([leader, ...lead.tied.map((index) => model.options[index].name)])} are tied at ${score(top.total)} of ${model.scale}` : `${leader} leads with ${score(top.total)} of ${model.scale}${ranked.length > 1 ? `, ${score(lead?.margin ?? 0)} ahead of ${model.options[ranked[1].index].name}` : ""}`;
  const rows = [
    ...model.criteria.map((criterion, index) => [
      criterion.name,
      formatAmount2(criterion.weight),
      ...model.options.map((option) => option.scores[index] === null ? "—" : formatAmount2(option.scores[index] ?? 0))
    ]),
    ["**Weighted score**", "", ...model.options.map((_, index) => {
      const entry = ranked.find((candidate) => candidate.index === index);
      return entry === undefined ? "" : index === top.index ? `**${score(entry.total)}**` : score(entry.total);
    })]
  ];
  const notes = model.options.flatMap((option) => {
    const parts = [...option.pros.map((pro) => `+ ${pro}`), ...option.cons.map((con) => `− ${con}`), ...option.note === null ? [] : [option.note]];
    return parts.length === 0 ? [] : [`- **${option.name}**: ${parts.join("; ")}`];
  });
  return paragraphs([
    `**Decision** · ${verdict}`,
    table3(["Criterion", "Weight", ...model.options.map((option) => option.name)], rows),
    notes.join(`
`),
    model.issues.map((issue) => `_${issue}_`).join(`
`),
    `Options: ${ranked.map((entry) => `Go with ${model.options[entry.index].name}`).join(" · ")}`
  ]);
}
function estimateMarkdown(value, unitValue) {
  const read = readEstimate(value);
  if (read.error !== null)
    return `_(${read.error})_`;
  if (read.tasks.length === 0)
    return "**Estimate** · no tasks";
  const unit = estimateUnit(unitValue);
  const estimates = read.tasks.map(estimateTask);
  const totals = estimateTotals(estimates);
  const amount = (number) => number === null ? "—" : formatAmount2(number);
  const summary = totals.count === 0 ? "no task has a usable low and high" : [
    `expected **${formatWithUnit(totals.mean, unit)}**`,
    `P50 ${formatWithUnit(totals.p50, unit)}`,
    `P80 ${formatWithUnit(totals.p80, unit)}`,
    `P90 ${formatWithUnit(totals.p90, unit)}`,
    `range ${formatAmount2(totals.low)}–${formatWithUnit(totals.high, unit)}`
  ].join(" · ");
  const shown = estimates.slice(0, MARKDOWN_ROWS);
  return paragraphs([
    `**Estimate** · ${read.tasks.length} ${read.tasks.length === 1 ? "task" : "tasks"} · ${summary}`,
    table3(["Task", `Low (${unit})`, "Likely", "High", "PERT mean"], shown.map((estimate) => [
      estimate.task.title,
      amount(estimate.task.low),
      estimate.task.likely === null && estimate.error === null ? `(${amount(estimate.likely)})` : amount(estimate.task.likely),
      amount(estimate.task.high),
      estimate.error === null ? formatAmount2(estimate.mean) : `⚠ not counted: ${estimate.error}`
    ])),
    moreLine(shown.length, estimates.length, "task")
  ]);
}
var ENVIRONMENT_THREAD_LINES = 3;
function environmentsMarkdown() {
  const answer = projectAnswers.get(projectRequestKey({ kind: "environments" }));
  if (answer === undefined)
    return "_This project's environments, their threads and changes: open the reply in BB to see them._";
  if (!answer.ok)
    return `**Environments** · _${answer.message}_`;
  if (!("environments" in answer))
    return "";
  const all = answer.environments;
  if (all.length === 0)
    return "**Environments** · none in this project";
  const { shown, filtered } = defaultEnvironments(all);
  const running = all.reduce((sum, environment) => sum + environment.threadCounts.running, 0);
  const header = [
    "**Environments**",
    filtered ? `${shown.length} with live threads of ${all.length}` : `${all.length}`,
    running > 0 ? `${running} running` : ""
  ].filter((part) => part !== "").join(" · ");
  const rows = shown.slice(0, MARKDOWN_ROWS);
  const items = rows.map((environment) => environmentItem(environment, answer.fetchedAt));
  const left = all.length - rows.length;
  return paragraphs([
    header,
    items.join(`
`),
    left > 0 ? `_… and ${left} more environment${left === 1 ? "" : "s"}${filtered ? " without live threads" : ""}_` : ""
  ]);
}
function environmentItem(environment, now) {
  const title = environmentTitle(environment);
  const life = LIFE_LABEL[environment.life];
  const kind = [kindLabel(environment), environment.current ? "this thread" : "", life ?? ""].filter((part) => part !== "").join(", ");
  const parts = [
    `**${title.replace(/[*_`[\]\\]/g, "\\$&")}** (${kind})`,
    ...environmentGit(environment),
    threadSummary(environment),
    environment.activeAt === null ? "" : relativeTime(environment.activeAt, now)
  ];
  const live = liveThreads(environment).slice(0, ENVIRONMENT_THREAD_LINES);
  const threads = live.map((thread) => `  - ${thread.subthread ? "↳ " : ""}${thread.title.replace(/[*_`[\]\\]/g, "\\$&")} — ${threadStatusLabel(thread)}`);
  return [`- ${parts.filter((part) => part !== "").join(" · ")}`, ...threads].join(`
`);
}
function environmentGit(environment) {
  const detail = environment.detail;
  if (detail === null)
    return [];
  const checkout = detail.checkout;
  if (!checkout.ok)
    return [`_${checkout.message}_${checkout.path === null ? "" : ` (\`${checkout.path}\`)`}`];
  const position = checkout.checkout === "detached" ? `detached ${checkout.head ?? ""}`.trim() : checkout.onBase ? checkout.base === checkout.defaultBranch ? "default branch" : `on base ${checkout.base}` : aheadBehindLabel(checkout);
  const pull = detail.pull;
  let pr = "";
  if (pull !== null && !pull.ok)
    pr = "pull request unknown";
  else if (pull !== null && pull.pullRequest === null)
    pr = "no pull request";
  else if (pull !== null && pull.pullRequest !== null) {
    const request = pull.pullRequest;
    const url = webUrl3(request.url, ["https:"]);
    const label = `#${request.number}`;
    const checks = request.state === "open" || request.state === "draft" ? `, ${CHECKS_LABEL[request.checks.state].toLowerCase()}` : "";
    pr = `PR ${url === null ? label : link(label, url)} ${PR_STATE_LABEL[request.state]}${checks}`;
  }
  return [uncommittedLabel(checkout), position, pr];
}
var SEVERITY_DOTS = { critical: "\uD83D\uDD34", high: "\uD83D\uDD34", medium: "\uD83D\uDFE0", low: "\uD83D\uDD35", info: "⚪" };
function escapeProse(text) {
  return text.split(/(`[^`\n]*`)/).map((part, index) => index % 2 === 1 ? part : part.replace(/[*_[\]\\<>]/g, "\\$&")).join("");
}
function findingsMarkdown(items, title) {
  const read = readFindings(items);
  if (!read.ok)
    return `_(${read.error})_`;
  const { findings, scale, tool, review } = read.report;
  const counts = countSeverities(findings);
  const summary = findings.length === 0 ? "No findings." : SEVERITIES.filter((severity) => counts[severity] > 0).map((severity) => `${SEVERITY_DOTS[severity]} ${severityCount(severity, scale, counts[severity])}`).join(" · ");
  const subject = review?.subject == null ? null : `${review.subject} review`;
  const heading = title !== "" ? title : subject ?? (findings.length === 1 ? "1 finding" : `${findings.length} findings`);
  const header = [`**${heading}**`, summary, tool ?? ""].filter((part) => part !== "").join(" — ");
  const verdict = verdictHeadline(read.report);
  const verdictLine = verdict === null ? "" : `${{ good: "\uD83D\uDFE2", warn: "\uD83D\uDFE0", bad: "\uD83D\uDD34" }[verdict.tone]} **${verdict.text}**`;
  const statuses = statusCounts(findings).map((entry) => entry.text).join(" · ");
  const common = commonDirectory(findings.flatMap((item) => item.file === null ? [] : [item.file]));
  const sorted = sortFindings(findings);
  const lines = sorted.slice(0, MARKDOWN_ROWS).map((item) => {
    const where = item.file === null ? "" : `\`${displayPath(item.file, null, common)}${item.line === null ? "" : `:${item.line}${item.column === null ? "" : `:${item.column}`}`}\` `;
    const url = item.url === null ? null : webUrl3(item.url, ["https:", "http:"]);
    const rule = item.rule === null ? "" : ` (${url === null ? `\`${item.rule}\`` : link(item.rule, url)})`;
    const status = item.status === null ? "" : ` — _${escapeProse(statusSentence(item))}_`;
    return `- ${where}${severityLabel(item.severity, scale)}: ${escapeProse(item.title)}${rule}${status}`;
  });
  return paragraphs([header, verdictLine, statuses, lines.join(`
`), moreLine(lines.length, sorted.length, "finding")]);
}
var COVERAGE_RANGES = 8;
function coverageMarkdown(report) {
  const read = readCoverage(report);
  if (!read.ok)
    return `_(${read.error})_`;
  const { total, unit, files } = read.report;
  const main = headline(total, unit);
  const value = percent(main);
  const tones = { good: "\uD83D\uDFE2", warn: "\uD83D\uDFE0", bad: "\uD83D\uDD34" };
  const lead = value === null || main === null ? `**Coverage** — nothing to cover` : `**Coverage** — ${tones[coverageTone(value)]} **${formatPercent2(value)}** of ${unit} (${main.covered.toLocaleString("en-US")} of ${main.total.toLocaleString("en-US")})`;
  const others = ["statements", "branches", "functions"].filter((metric) => !(metric === "statements" && unit === "statements")).flatMap((metric) => {
    const share = percent(total[metric]);
    return share === null ? [] : [`${metric} ${formatPercent2(share)}`];
  });
  const common = commonDirectory(files.map((file) => file.path));
  const missing = mostUncovered(files, unit).filter((file) => file.missed > 0);
  const shown = missing.slice(0, MARKDOWN_ROWS);
  const rows = shown.map((file) => {
    const share = percent(headline(file, unit));
    const ranges = file.uncovered === null ? "" : `: ${file.uncovered.slice(0, COVERAGE_RANGES).map(rangeLabel).join(", ")}${file.uncovered.length > COVERAGE_RANGES ? ", …" : ""}`;
    return [`\`${displayPath(file.path, null, common)}\``, share === null ? "—" : formatPercent2(share), `${file.missed.toLocaleString("en-US")}${ranges}`];
  });
  const covered = files.length - missing.length;
  return paragraphs([
    [lead, ...others].join(" · "),
    rows.length === 0 ? "" : table3(["File", unit === "lines" ? "Lines" : "Statements", `Uncovered ${unit}`], rows),
    moreLine(shown.length, missing.length, "file"),
    covered > 0 && missing.length > 0 ? `_${covered} more ${covered === 1 ? "file" : "files"} fully covered_` : ""
  ]);
}
var BOARD_COLUMN_ROWS = 20;
var BOARD_TITLE = {
  list: ["Board", "item", "items"],
  tasks: ["Tasks", "task", "tasks"],
  issues: ["Issues", "issue", "issues"],
  pulls: ["Pull requests", "pull request", "pull requests"]
};
function boardCardLine(card, today) {
  const url = card.url === null ? null : webUrl3(card.url, ["http:", "https:"]);
  const parts = [];
  if (card.priority !== null && card.priority !== "none")
    parts.push(card.priority === "urgent" ? "‼️ urgent" : card.priority);
  if (card.owners.length > 0)
    parts.push(card.owners.join(", "));
  if (card.labels.length > 0)
    parts.push(card.labels.map((label) => label.name).join(", "));
  if (card.due !== null) {
    parts.push(cardLate(card, today) ? `**due ${formatDay(card.due, today)} (${relativeDue(card.due, today).text})**` : `due ${formatDay(card.due, today)}`);
  }
  if (card.parent !== null)
    parts.push(`sub-task of ${card.parent}`);
  if (card.agents > 0)
    parts.push(`\uD83D\uDFE2 ${card.agents} ${card.agents === 1 ? "agent" : "agents"} working`);
  const title = url === null ? card.title : link(card.title, url);
  return `- ${card.key === null ? "" : `\`${card.key}\` `}${title}${parts.length === 0 ? "" : ` · ${parts.join(" · ")}`}`;
}
function boardMarkdown(items, columns, today) {
  const read = readBoard(items, columns);
  if (!read.ok)
    return `_(${read.error})_`;
  const board = read.value;
  const [title, one, many] = BOARD_TITLE[board.source];
  const notes = [
    `${board.total}${board.truncated ? "+" : ""} ${board.total === 1 ? one : many}`,
    board.hidden > 0 ? `${board.hidden} in other columns not shown` : "",
    board.skipped > 0 ? `${board.skipped} without a title left out` : ""
  ].filter((note) => note !== "");
  return paragraphs([
    `**${title}** · ${notes.join(" · ")}`,
    ...board.columns.map((column) => {
      const shown = column.cards.slice(0, BOARD_COLUMN_ROWS);
      return [
        `**${column.label}** (${column.cards.length})`,
        ...shown.length === 0 ? ["_none_"] : shown.map((card) => boardCardLine(card, today)),
        ...shown.length < column.cards.length ? [moreLine(shown.length, column.cards.length, one)] : []
      ].join(`
`);
    })
  ]);
}
var ROADMAP_MARKS = { done: "✅", active: "\uD83D\uDD35", planned: "⚪", blocked: "⛔", "at-risk": "\uD83D\uDFE0" };
function roadmapMarkdown(items, today) {
  const read = readRoadmap(items, today);
  if (!read.ok)
    return `_(${read.error})_`;
  const roadmap = read.value;
  if (roadmap.items.length === 0)
    return "**Roadmap** · no items";
  const first = Math.min(...roadmap.items.map((item) => item.start));
  const last = Math.max(...roadmap.items.map((item) => item.end));
  const late = roadmap.items.filter((item) => item.late).length;
  const header = [
    `**Roadmap** · ${formatRange(first, last, today)}`,
    `${roadmap.items.length} ${roadmap.items.length === 1 ? "item" : "items"}`,
    late > 0 ? `${late} late` : ""
  ].filter((part) => part !== "");
  const byIndex = new Map(roadmap.items.map((item) => [item.index, item]));
  const lanes = roadmap.lanes.map((lane) => {
    const lines = lane.items.map((item) => {
      const when = item.milestone ? `${formatDay(item.start, today)} (milestone)` : `${formatRange(item.start, item.end, today)} (${formatDays(itemDays(item))})`;
      const parts = [when];
      if (!item.milestone)
        parts.push(ROADMAP_STATUS_LABEL[item.status].toLowerCase());
      if (item.progress !== null && !item.milestone && item.status !== "done")
        parts.push(`${Math.round(item.progress)}%`);
      if (item.owner !== null)
        parts.push(item.owner);
      if (item.after !== null) {
        const before = item.afterIndex === null ? undefined : byIndex.get(item.afterIndex);
        parts.push(before === undefined ? `after ${item.after}` : `after ${before.title}${item.overlap ? " (overlaps it)" : ""}`);
      }
      if (item.late)
        parts.push(`**late: ${item.milestone ? "was due" : "ended"} ${formatDay(item.end, today)}**`);
      return `- ${item.milestone ? "◆" : ROADMAP_MARKS[item.status]} ${item.title} — ${parts.join(" · ")}`;
    });
    return [...lane.name === "" ? [] : [`**${lane.name}**`], ...lines].join(`
`);
  });
  const skipped = roadmap.skipped.length === 0 ? "" : `_Left out (no usable dates): ${roadmap.skipped.map((skip) => `${skip.title} (${skip.reason})`).join(", ")}_`;
  return paragraphs([header.join(" · "), ...lanes, skipped]);
}
var HEALTH_MARKS = {
  "off-track": "\uD83D\uDD34",
  blocked: "⛔",
  "at-risk": "\uD83D\uDFE0",
  "on-track": "\uD83D\uDFE2",
  "not-started": "⚪",
  done: "✅"
};
function statusMarkdown(items, today) {
  const read = readStatus(items, today);
  if (!read.ok)
    return `_(${read.error})_`;
  const report = read.value;
  if (report.items.length === 0)
    return "**Status** · nothing to report";
  const lines = report.items.slice(0, MARKDOWN_ROWS).map((item) => {
    const parts = [item.status === null ? item.given ?? "no status" : HEALTH_LABEL[item.status]];
    if (item.progress !== null)
      parts.push(`${Math.round(item.progress)}%`);
    if (item.owner !== null)
      parts.push(item.owner);
    if (item.due !== null) {
      const due = relativeDue(item.due, today);
      parts.push(item.status === "done" ? formatDay(item.due, today) : item.late ? `**${due.text}**` : `${due.text} (${formatDay(item.due, today)})`);
    }
    const mark = item.status === null ? "⚪" : HEALTH_MARKS[item.status];
    const note = item.note === null ? [] : item.note.split(/\r?\n/).map((line) => `  ${line}`);
    return [`- ${mark} **${item.name}** — ${parts.join(" · ")}`, ...note].join(`
`);
  });
  return paragraphs([`**Status** · ${healthSummary(report)}`, lines.join(`
`), moreLine(Math.min(report.items.length, MARKDOWN_ROWS), report.items.length, "item")]);
}
var VERDICT_DOTS = { better: "\uD83D\uDFE2", worse: "\uD83D\uDD34", same: "⚪" };
function runLine(run, rank, unit) {
  const spread = run.stddev === null ? "" : ` ± ${formatAmount(run.stddev, unit, 2, run.mean)}`;
  const range = run.min === run.max ? "" : ` (${formatAmount(run.min, unit)} … ${formatAmount(run.max, unit)})`;
  const relative = rank === 1 ? "fastest" : `${formatRatio(run.ratio, run.ratioStddev)} × slower`;
  return `${rank}. \`${run.name}\` — ${formatAmount(run.mean, unit)}${spread}${range} · ${relative}${run.failed ? " · exited non-zero" : ""}`;
}
function benchmarkMarkdown(results, unit) {
  const read = readBenchmark(results, unit);
  if (!read.ok)
    return `_(${read.error})_`;
  const report = read.report;
  if (report.kind === "all-runs")
    return allRunsMarkdown(report);
  if (report.kind === "compare") {
    if (report.rows.length === 0)
      return "**Benchmark** · no results to compare";
    const { better, worse, same } = report.counts;
    const counts = [
      better > 0 ? `${better} ${report.words.better}` : "",
      worse > 0 ? `${worse} ${report.words.worse}` : "",
      same > 0 ? `${same} within noise` : "",
      report.incomparable > 0 ? `${report.incomparable} not comparable (conditions differ)` : "",
      report.geomean === null || Math.abs(1 - report.geomean) < 0.0005 ? "" : `${Math.abs((1 - report.geomean) * 100).toFixed(1)}% ${report.geomean < 1 ? report.words.better : report.words.worse} overall (geometric mean)`
    ].filter((part) => part !== "");
    const shown = report.rows.slice(0, MARKDOWN_ROWS);
    const withConditions = report.rows.some((row) => row.comparability !== null);
    const amount = (value, samples, rowUnit) => `${formatAmount(value, rowUnit)}${samples.length > 1 ? ` (mean of ${samples.length})` : ""}`;
    const rows = shown.map((row) => {
      const change = row.percent === null ? formatDelta(row.delta, row.unit) : `${formatPercent(row.percent)} (${formatDelta(row.delta, row.unit)})`;
      return [
        row.better === "higher" ? `${row.name} (higher is better)` : row.name,
        amount(row.before, row.beforeSamples, row.unit),
        amount(row.after, row.afterSamples, row.unit),
        row.comparable ? `${VERDICT_DOTS[row.verdict]} ${change}` : `⚠️ not comparable · measured ${change}`,
        ...withConditions ? [comparisonConditions(row, report.shared)] : []
      ];
    });
    const shared = formatConditions(report.shared);
    return paragraphs([
      `**Benchmark** · ${counts.join(" · ")}`,
      shared === "" ? "" : `Same conditions for every row: ${shared}`,
      table3(["", "Before", "After", "Change", ...withConditions ? ["Conditions"] : []], rows),
      moreLine(shown.length, report.rows.length, "row")
    ]);
  }
  const groups = report.groups.filter((group) => group.runs.length > 0);
  if (groups.length === 0)
    return "**Benchmark** · no results";
  return paragraphs(groups.map((group) => {
    const [fastest, ...slower] = group.runs;
    const lead = slower.slice(0, 3).map((run) => `${formatRatio(run.ratio, run.ratioStddev)} × faster than \`${run.name}\``);
    const title = `**${group.name ?? "Benchmark"}** · \`${fastest.name}\` is fastest${lead.length === 0 ? "" : `: ${lead.join(", ")}`}`;
    const shown = group.runs.slice(0, MARKDOWN_ROWS);
    return paragraphs([title, shown.map((run, index) => runLine(run, index + 1, report.unit)).join(`
`), moreLine(shown.length, group.runs.length, "run")]);
  }));
}
function spanLine(span, critical) {
  const request = span.request;
  const status = request === null ? "" : request.status > 0 ? ` ${request.status}` : ` ${request.failure ?? "failed"}`;
  const size = request === null ? null : request.transfer ?? request.size;
  const parts = [`${formatMs(span.start)} → ${formatMs(span.end)} (${formatMs(span.end - span.start)})`, size === null ? "" : formatBytes(size), span.detail ?? ""].filter((part) => part !== "");
  return `${"  ".repeat(span.depth)}- ${span.failed ? "\uD83D\uDD34 " : ""}\`${span.name}\`${status} · ${parts.join(" · ")}${critical ? " ◆" : ""}`;
}
function waterfallMarkdown(spans, unit) {
  const read = readWaterfall(spans, unit);
  if (!read.ok)
    return `_(${read.error})_`;
  const data = read.waterfall;
  const counted = data.spans.filter((span) => !span.track);
  const noun = data.source === "har" ? "request" : data.source === "trace" ? "event" : "span";
  if (counted.length === 0)
    return `**Waterfall** · no ${noun}s`;
  const failed = counted.filter((span) => span.failed).length;
  const header = [
    `**Waterfall** · ${counted.length} ${noun}${counted.length === 1 ? "" : "s"} · ${formatMs(data.total)}`,
    failed > 0 ? `${failed} failed` : "",
    data.critical.length > 0 ? `critical path ${formatMs(data.criticalMs)} (◆)` : "",
    ...data.markers.map((marker) => `${marker.label} ${formatMs(marker.at)}`)
  ].filter((part) => part !== "");
  const onPath = new Set(data.critical);
  const shown = data.spans.slice(0, MARKDOWN_ROWS);
  return paragraphs([header.join(" · "), shown.map((span) => spanLine(span, onPath.has(span.index))).join(`
`), moreLine(shown.length, data.spans.length, "row")]);
}
var TREEMAP_TOP = 15;
var TREEMAP_INNER = 5;
function treemapMarkdown(items, unit) {
  const read = readTreemap(items, unit);
  if (!read.ok)
    return `_(${read.error})_`;
  const { root, unit: shownUnit } = read.treemap;
  if (root.value <= 0)
    return "**Treemap** · nothing to show";
  const line = (node, depth) => `${"  ".repeat(depth)}- ${node.name} — ${formatAmount(node.value, shownUnit)} (${formatShare(node.value, root.value)})`;
  const lines = root.children.slice(0, TREEMAP_TOP).flatMap((node) => [
    line(node, 0),
    ...node.children.slice(0, TREEMAP_INNER).map((child) => line(child, 1)),
    ...node.children.length > TREEMAP_INNER ? [`  - _… and ${node.children.length - TREEMAP_INNER} more_`] : []
  ]);
  const name = root.name === "" ? "" : ` · ${root.name}`;
  return paragraphs([
    `**Treemap**${name} · ${formatAmount(root.value, shownUnit)} · ${root.children.length} ${root.children.length === 1 ? "item" : "items"}`,
    lines.join(`
`),
    moreLine(Math.min(root.children.length, TREEMAP_TOP), root.children.length, "item")
  ]);
}
var TRACE_SECTIONS = 6;
var TRACE_FRAMES = 12;
var LOG_TAIL = 30;
var LOG_LINE_CHARS = 300;
function traceFrameLine(frame, common) {
  const location = frame.location;
  if (location === null)
    return frame.text.replace(/^at\s+/, "");
  const where = `${displayPath(location.path, null, common)}:${location.line}${location.column === null ? "" : `:${location.column}`}`;
  return frame.fn === null ? where : `${frame.fn} (${where})`;
}
function stackTraceMarkdown(value, title) {
  const read = readTrace2(value);
  if (!read.ok)
    return `_(${read.error})_`;
  const { sections } = read.trace;
  const common = commonDirectory(sections.flatMap((s) => s.frames.flatMap((f) => f.app && f.location?.linkable ? [f.location.path.replace(/^file:\/\//, "")] : [])));
  const places = memberPlaces(sections);
  const parts = sections.slice(0, TRACE_SECTIONS).map((section, index) => {
    const label = relationLabel(section.relation, places[index]);
    const [first, ...rest] = section.message.split(`
`);
    const type = section.type === "" ? "" : `**${section.type}**`;
    const head = `${label === "" ? "" : `${label}: `}${type}${first === "" ? "" : `${type === "" ? "" : ": "}${first}`}` || "**Error**";
    const marked = section.frames.findIndex((f) => f.app);
    const rows = frameRows(section.frames, new Set);
    const lines = rows.slice(0, TRACE_FRAMES).map((row) => row.type === "fold" ? `  … ${row.count} library frames` : `${row.index === marked ? "→" : " "} ${traceFrameLine(section.frames[row.index], common)}`);
    if (rows.length > TRACE_FRAMES)
      lines.push(`  … ${rows.length - TRACE_FRAMES} more`);
    if (section.omitted > 0)
      lines.push(`  … ${section.omitted} more as in ${read.trace.language === "java" ? "the error above" : "the cause"}`);
    const body = [...rest, ...rest.length > 0 && lines.length > 0 ? [""] : [], ...lines];
    const fields = section.fields.map(([key, text]) => `${key} ${text}`).join(" · ");
    return paragraphs([fields === "" ? head : `${head}  
${fields}`, body.length === 0 ? "" : fence(body.join(`
`), "")]);
  });
  return paragraphs([title === "" ? "" : `**${title}**`, ...parts, moreLine(Math.min(sections.length, TRACE_SECTIONS), sections.length, "error")]);
}
function logsMarkdown(value, command, exit) {
  const read = readLogs(value);
  if (!read.ok)
    return `_(${read.error})_`;
  const { lines, counts, context, utc } = read.output;
  const clip = (text) => text.length > LOG_LINE_CHARS ? `${text.slice(0, LOG_LINE_CHARS - 1)}…` : text;
  const nouns = { fatal: "fatal", error: "error", warn: "warning" };
  const facts = [
    command === "" ? "**Output**" : command.includes("`") ? `\`\` $ ${command} \`\`` : `\`$ ${command}\``,
    finite2(exit) ? `${exit === 0 ? TONE_DOTS.good : TONE_DOTS.bad} exit ${exit}` : "",
    `${lines.length} ${lines.length === 1 ? "line" : "lines"}`,
    ...LOG_LEVELS.filter((level) => Object.hasOwn(nouns, level) && counts[level] > 0).map((level) => `${counts[level]} ${nouns[level]}${counts[level] === 1 || level === "fatal" ? "" : "s"}`),
    ...context.map(([key, text]) => `${key} ${text}`),
    utc ? "times UTC" : ""
  ].filter((fact) => fact !== "");
  if (lines.length === 0)
    return paragraphs([facts.join(" · "), "_No output._"]);
  const earlier = Math.max(0, lines.length - LOG_TAIL);
  const tail = foldRepeats(lines, lines.slice(earlier).map((_, offset) => earlier + offset)).map((row) => `${clip(lines[row.index].text)}${row.count > 1 ? `  (× ${row.count})` : ""}`);
  const error = firstError(lines);
  return paragraphs([
    facts.join(" · "),
    earlier > 0 ? `_… ${earlier} earlier ${earlier === 1 ? "line" : "lines"}_` : "",
    fence(tail.join(`
`), "text"),
    error !== -1 && error < earlier ? `First error, line ${lines[error].number}: \`${clip(lines[error].text).replace(/`/g, "'")}\`` : ""
  ]);
}
var PIPELINE_DOTS = {
  failure: "\uD83D\uDD34",
  in_progress: "\uD83D\uDFE1",
  queued: "⏳",
  cancelled: "⚫",
  success: "\uD83D\uDFE2",
  neutral: "⚪",
  skipped: "⚪"
};
var PIPELINE_STAGE_JOBS = 15;
function maybeLink(label, url) {
  const parsed = url === null ? null : webUrl3(url, ["https:", "http:"]);
  return parsed === null ? escapeProse(label) : link(label, parsed);
}
function pipelineJobLine(job, label) {
  const time = job.status === "in_progress" ? job.ms === null ? "running" : `running ${formatElapsed(job.ms)}` : job.ms === null ? "" : formatElapsed(job.ms);
  const step = job.failedStep < 0 ? null : job.steps[job.failedStep];
  const running = job.steps.find((candidate) => candidate.status === "in_progress");
  const where = step !== null ? `failed at ${step.number === null ? "" : `step ${step.number} `}"${step.name}"${step.ms === null ? "" : ` (${formatElapsed(step.ms)})`}` : running !== undefined ? `at "${running.name}"` : "";
  const parts = [`- ${PIPELINE_DOTS[job.status]} ${maybeLink(label, job.url)}`, job.detail ?? "", time, where].filter((part) => part !== "");
  const message = job.message ?? step?.message ?? null;
  return `${parts.join(" — ")}${message === null ? "" : `
  ${escapeProse(message.split(`
`)[0])}`}`;
}
function pipelineMarkdown(value) {
  const read = readPipeline(value);
  if (!read.ok)
    return `_(${read.error})_`;
  const run = read.run;
  const title = run.title ?? run.name ?? (run.source === "checks" ? "Checks" : "Pipeline");
  const sha = run.sha === null ? "" : `\`${run.sha.slice(0, 7)}\``;
  const facts = [
    `${PIPELINE_DOTS[run.status]} ${STATUS_LABEL2[run.status]}${run.detail === null ? "" : ` (${run.detail})`}`,
    run.title !== null && run.name !== null ? escapeProse(run.name) : "",
    run.branch === null ? sha : `\`${run.branch}\`${sha === "" ? "" : ` @ ${sha}`}`,
    run.event?.replace(/_/g, " ") ?? "",
    run.ms === null ? "" : formatElapsed(run.ms)
  ].filter((part) => part !== "");
  const noun = run.source === "checks" ? "check" : "job";
  const header = `**${maybeLink(title, run.url)}** — ${facts.join(" · ")}`;
  if (run.jobCount === 0)
    return `${header}

No ${noun}s.`;
  const counts = `${run.jobCount} ${noun}${run.jobCount === 1 ? "" : "s"}: ${jobCountsText(run.counts, " · ")}`;
  const many = run.stages.length > 1;
  const stages = run.stages.map((stage, index) => {
    const self = stage.jobs.length === 1 && stage.jobs[0].name === stage.name;
    const matrix = stage.name === null ? matrixPrefix(stage.jobs.map((job) => job.name)) : null;
    const label = self ? null : stage.name ?? matrix?.label ?? (many ? `Stage ${index + 1}` : null);
    const pressing = stage.jobs.filter((job) => job.status === "failure" || job.status === "in_progress").length;
    const shown = stage.jobs.slice(0, Math.max(PIPELINE_STAGE_JOBS, pressing));
    const lines = shown.map((job) => pipelineJobLine(job, job.name.slice(matrix?.length ?? 0)));
    const rest = stage.jobs.length - shown.length;
    if (rest > 0)
      lines.push(`- … and ${rest} more ${noun}${rest === 1 ? "" : "s"}`);
    const meta = [`${stage.jobs.length} ${noun}${stage.jobs.length === 1 ? "" : "s"}`, stage.ms === null || stage.ms === 0 ? "" : formatElapsed(stage.ms)].filter((part) => part !== "");
    return label === null ? lines.join(`
`) : `${PIPELINE_DOTS[stage.status]} **${escapeProse(label)}** (${meta.join(" · ")}):
${lines.join(`
`)}`;
  });
  return paragraphs([`${header}
${counts}`, ...stages]);
}
var DEPENDENCY_DOTS = { critical: "\uD83D\uDD34", high: "\uD83D\uDD34", moderate: "\uD83D\uDFE0", low: "⚪", info: "⚪" };
var DEPENDENCY_ROWS = 25;
var DEPENDENCY_SOURCE = { npm: "npm outdated", pnpm: "pnpm outdated", pip: "pip list --outdated" };
function changedVersion(from, to) {
  const [same, changed] = splitChange(from, to);
  return changed === "" ? same : `${same}**${changed}**`;
}
function vulnerableLine(item) {
  const reach = item.direct === true ? "direct" : item.pulledInBy.length > 0 ? `via ${item.pulledInBy.join(", ")}` : item.direct === false ? "transitive" : "";
  const first = item.advisories[0];
  const advisory = first === undefined ? item.through.length > 0 ? `through ${item.through.join(", ")}` : "" : `${maybeLink(first.title, first.url)}${item.advisories.length > 1 ? ` (+${item.advisories.length - 1} more)` : ""}`;
  const target = item.fix === null || item.fix.name === null ? "" : ` ${item.fix.name}${item.fix.version === null ? "" : ` ${item.fix.version}`}`;
  const fix = item.fix === null ? "no fix yet" : `fix:${target === "" ? " available" : target}${item.fix.major ? " (semver-major)" : ""}`;
  const head = `- ${DEPENDENCY_DOTS[item.severity]} **${item.severity}** \`${item.name}\`${item.range === null ? "" : ` ${item.range}`}`;
  return [head, reach, advisory, fix].filter((part) => part !== "").join(" — ");
}
function outdatedLine(item) {
  const tags = [
    item.type === "dev" || item.type === "optional" || item.type === "peer" ? item.type : "",
    item.deprecated ? "deprecated" : "",
    item.breaking ? "0.x: may break" : "",
    item.severity ?? ""
  ].filter((tag) => tag !== "");
  const suffix = `${tags.length === 0 ? "" : ` (${tags.join(", ")})`}${item.note === null ? "" : ` — ${escapeProse(item.note)}`}`;
  if (item.current === null) {
    const versions = [item.wanted === null ? "" : `wants ${item.wanted}`, item.latest === null || item.latest === item.wanted ? "" : `latest ${item.latest}`].filter((part) => part !== "");
    return `- \`${item.name}\` — not installed${versions.length === 0 ? "" : ` (${versions.join(", ")})`}${suffix}`;
  }
  const wanted = item.wanted !== null && item.wanted !== item.current && item.wanted !== item.latest ? item.wanted : null;
  const steps = [item.current];
  if (wanted !== null)
    steps.push(`${changedVersion(item.current, wanted)} (wanted)`);
  if (item.latest !== null)
    steps.push(`${changedVersion(wanted ?? item.current, item.latest)}${item.ahead ? " (older than installed)" : ""}`);
  return `- \`${item.name}\` ${steps.join(" → ")}${suffix}`;
}
function dependenciesMarkdown(value) {
  const read = readDependencies(value);
  if (!read.ok)
    return `_(${read.error})_`;
  const report = read.report;
  const vulnerable = SEVERITIES2.some((severity) => report.severities[severity] > 0);
  const parts = [];
  if (vulnerable) {
    const strip = SEVERITIES2.filter((severity) => report.severities[severity] > 0).map((severity) => `${DEPENDENCY_DOTS[severity]} ${report.severities[severity]} ${severity}`).join(" · ");
    const scanned = report.scanned === null ? "" : ` (${report.scanned} dependencies scanned)`;
    parts.push(`**Vulnerabilities**${report.auditSource === null ? "" : ` — ${report.auditSource}`}: ${strip}${scanned}`);
    const more = moreLine(Math.min(report.vulnerable.length, DEPENDENCY_ROWS), report.vulnerable.length, "package");
    parts.push([...report.vulnerable.slice(0, DEPENDENCY_ROWS).map(vulnerableLine), ...more === "" ? [] : [more]].join(`
`));
  } else if (report.auditSource !== null) {
    parts.push(`**Vulnerabilities** — ${report.auditSource}: none found${report.scanned === null ? "" : ` in ${report.scanned} dependencies`}.`);
  }
  if (report.outdated.length > 0) {
    const groups = groupOutdated(report.outdated);
    const source = report.source === null ? "" : DEPENDENCY_SOURCE[report.source] ?? "";
    const summary = groups.map((group) => `${group.packages.length} ${GROUP_LABEL[group.key].toLowerCase()}`).join(" · ");
    parts.push(`**Outdated**${source === "" ? "" : ` — ${source}`}: ${report.outdated.length} ${report.outdated.length === 1 ? "package" : "packages"} (${summary})`);
    for (const group of groups) {
      const lines = group.packages.slice(0, DEPENDENCY_ROWS).map(outdatedLine);
      const more = moreLine(lines.length, group.packages.length, "package");
      parts.push([`${GROUP_LABEL[group.key]} (${group.packages.length}):`, ...lines, ...more === "" ? [] : [more]].join(`
`));
    }
  } else if (report.source !== null || !vulnerable) {
    parts.push(report.auditSource === null ? "**Dependencies** — every dependency is on its latest version." : "Every dependency is on its latest version.");
  }
  return paragraphs(parts);
}
function plainMarkdown(text) {
  return text.replace(/[*_`[\]\\<>]/g, "\\$&");
}
function comparisonConditions(row, shared) {
  const comparability = row.comparability;
  if (comparability === null)
    return "";
  return [
    ...comparability.differing.map((item) => `${item.key} differs: ${item.before} before, ${item.after} after`),
    ...comparability.varied.map((item) => `${item.key} ${item.before ?? "not recorded"} → ${item.after ?? "not recorded"} (varied on purpose)`),
    ...comparability.oneSided.map((item) => `${item.key} ${item.before ?? item.after} (${item.before === null ? "after" : "before"} only)`),
    ...Object.entries(comparability.same).filter(([key]) => !Object.hasOwn(shared, key)).map(([key, value]) => `${key} ${value}`)
  ].join(" · ");
}
function allRunsMarkdown(report) {
  if (report.runs.length === 0)
    return "**Benchmark** · no runs";
  const total = report.runs.length;
  const summary = [
    `**Benchmark** · ${total} ${total === 1 ? "run" : "runs"}`,
    report.counts.ok < total ? `${report.counts.ok} measured` : "",
    ...unmeasuredCounts(report.runs).map((entry) => `${entry.count} ${entry.word}`),
    report.varying.length > 0 ? `conditions differ: ${report.varying.join(", ")}` : ""
  ].filter((part) => part !== "");
  const shared = formatConditions(report.shared);
  const metricHeads = report.metrics.map((metric) => `${metric.label} ${metric.better === "higher" ? "↑" : "↓"}`);
  const cohorts = groupRuns(report, report.groupBy);
  let budget = MARKDOWN_ROWS;
  const sections = cohorts.map((cohort) => {
    const conditions = cohort.varying;
    const notes = cohort.runs.some((run) => run.note !== null);
    const shown = cohort.runs.slice(0, Math.max(0, budget));
    budget -= shown.length;
    const rows = shown.map((run) => [
      run.name,
      ...report.metrics.map((metric) => {
        if (run.status !== "ok")
          return runStatusWord(run);
        if (!Object.hasOwn(run.values, metric.key))
          return "—";
        const value = run.values[metric.key];
        const text = formatAmount(value, metric.unit, 4);
        return cohort.best[metric.key] === value ? `**${text}** ★` : text;
      }),
      ...conditions.length === 0 ? [] : [conditions.flatMap((key) => Object.hasOwn(run.context, key) ? [`${key} ${run.context[key]}`] : []).join(" · ")],
      ...notes ? [run.note ?? ""] : []
    ]);
    const title = cohort.key === null ? "" : `**${cohort.value === null ? `${cohort.key} not recorded` : `${cohort.key}: ${cohort.value}`}** · ${cohort.runs.length} ${cohort.runs.length === 1 ? "run" : "runs"}`;
    return paragraphs([
      title,
      table3(["Run", ...metricHeads, ...conditions.length === 0 ? [] : ["Conditions"], ...notes ? ["Note"] : []], rows),
      moreLine(shown.length, cohort.runs.length, "run")
    ]);
  });
  const unlike = cohorts.some((cohort) => cohort.varying.length > 0 && Object.keys(cohort.best).length > 0);
  return paragraphs([
    summary.join(" · "),
    shared === "" ? "" : `Same conditions for every run: ${shared}`,
    ...sections,
    `↑ higher is better · ↓ lower is better · ★ best of the measured runs${report.groupBy === null ? "" : ` per ${report.groupBy}`}${unlike ? ", among runs whose conditions differ" : ""}`
  ]);
}
function compareImageLine(image, position) {
  const remote = remoteImage(image.src, image.label);
  const facts = image.meta.map(([key, value]) => `${key} ${value}`).join(" · ");
  const parts = [remote ?? `\`${image.src}\``, facts, image.note === null ? "" : escapeProse(image.note)].filter((part) => part !== "");
  return `${position + 1}. **${escapeProse(image.label)}**${position === 0 ? " (reference)" : ""} — ${parts.join(" — ")}`;
}
function compareMarkdown(value) {
  const read = readCompare(value);
  if (!read.ok)
    return `_(${read.error})_`;
  const [reference, ...others] = read.images;
  if (reference === undefined)
    return "**Image comparison** · no images";
  const warnings = others.flatMap((other) => {
    const warning = conditionsWarning(conditionDifferences(reference, other), reference.label, other.label);
    return warning === null ? [] : [`⚠️ ${others.length > 1 ? `${escapeProse(other.label)}: ` : ""}${escapeProse(warning)}`];
  });
  const title = others.length === 0 ? `**Image comparison** · only the reference so far` : `**Image comparison** · ${escapeProse(reference.label)} vs ${others.map((other) => escapeProse(other.label)).join(", ")}`;
  return paragraphs([
    title,
    read.images.map(compareImageLine).join(`
`),
    warnings.join(`
`),
    read.ignored > 0 ? `_${read.ignored} ${read.ignored === 1 ? "entry" : "entries"} without a src left out_` : "",
    others.length === 0 ? "" : "_Side by side, wipe, overlay and the pixel difference with its changed regions show in BB._"
  ]);
}
function provenanceCode(value) {
  const longest = (value.match(/`+/g) ?? []).reduce((max, run) => Math.max(max, run.length), 0);
  const ticks = "`".repeat(longest + 1);
  return longest === 0 ? `${ticks}${value}${ticks}` : `${ticks} ${value} ${ticks}`;
}
var PROVENANCE_MARKS = { done: "✅", failed: "❌", running: "\uD83D\uDD04", none: "❔", waiting: "⏳", "not-reached": "⚪", skipped: "⏭️" };
function provenanceFact(fact, requested) {
  const url = fact.key === "url" ? webUrl3(fact.value, ["https:", "http:"]) : null;
  const value = url === null ? provenanceCode(fact.short) : link(fact.short, url);
  if (fact.check === null)
    return `${escapeProse(fact.label)} ${value}${requested && fact.confirmed ? " ✓" : ""}`;
  const other = fact.check.kind === "expected" ? `expected ${provenanceCode(shortValue(fact.key, fact.check.expected))}` : `was ${provenanceCode(shortValue(fact.key, fact.check.previous))}`;
  return `${escapeProse(fact.label)} ${value} ✗ ${other}`;
}
function provenanceEvidence(evidence) {
  const label = evidence.label === null ? "" : `${escapeProse(evidence.label)}: `;
  switch (evidence.kind) {
    case "url": {
      const url = webUrl3(evidence.url, ["https:", "http:"]);
      return url === null ? `${label}${provenanceCode(evidence.url)}` : link(evidence.label ?? evidence.url.replace(/^https?:\/\//, ""), url);
    }
    case "image":
      return `${label === "" ? "image: " : label}${provenanceCode(evidence.src)}`;
    case "file":
      return `${label}${provenanceCode(evidence.line === null ? evidence.path : `${evidence.path}:${evidence.line}`)}`;
    case "text":
      return `${label}${provenanceCode(evidence.text.replace(/\s*\n\s*/g, " "))}`;
  }
}
function provenanceMarkdown(stages, expected) {
  const read = readProvenance(stages, expected);
  if (!read.ok)
    return `_(${read.error})_`;
  const chain = read.provenance;
  if (chain.stages.length === 0)
    return "**Provenance** · no stages yet";
  const { verdict } = chain;
  const requested = new Set(chain.expected.map((fact) => fact.key));
  const head = [`${TONE_DOTS[verdict.tone]} **${escapeProse(verdict.title)}**`, ...verdict.lines.map((line) => `- ${escapeProse(line.text)}`)].join(`
`);
  const wanted = chain.expected.length === 0 ? "" : ` · requested: ${chain.expected.map((fact) => {
    const wrong = chain.mismatches.some((mismatch) => mismatch.key === fact.key && mismatch.check.kind === "expected");
    return `${escapeProse(fact.label)} ${provenanceCode(fact.short)} ${wrong ? "✗" : fact.confirmed ? "✓" : "(not confirmed)"}`;
  }).join(", ")}`;
  const lines = chain.stages.map((stage, index) => {
    const wrong = stage.facts.some((fact) => fact.check !== null);
    const mark = stage.receipt === "receipt" ? stage.status === "done" && wrong ? "⚠️" : PROVENANCE_MARKS[stage.status] : PROVENANCE_MARKS[stage.receipt];
    const state = stage.receipt === "receipt" ? stage.status === "done" ? "" : STAGE_STATUS_LABEL[stage.status].toLowerCase() : RECEIPT_LABEL[stage.receipt];
    const meta = [state, stage.note ?? "", stage.ms === null ? "" : formatElapsed(stage.ms), stage.last ? "last receipt" : ""].filter((part) => part !== "");
    const out = [`${index + 1}. ${mark} **${escapeProse(stage.name)}**${meta.length === 0 ? "" : ` — ${meta.map(escapeProse).join(" · ")}`}`];
    if (stage.facts.length > 0)
      out.push(`   ${stage.facts.map((fact) => provenanceFact(fact, requested.has(fact.key))).join(" · ")}`);
    if (stage.detail !== null)
      out.push(`   ${escapeProse(stage.detail.replace(/\s*\n\s*/g, " "))}`);
    if (stage.evidence.length > 0)
      out.push(`   Evidence: ${stage.evidence.map(provenanceEvidence).join(" · ")}`);
    return out.join(`
`);
  });
  return paragraphs([head, `${escapeProse(chainSummary(chain))}${wanted}`, lines.join(`
`)]);
}
function acceptanceMark(check) {
  if (check.notApplicable)
    return "➖";
  return { passed: "✅", failed: "❌", blocked: "⛔", untested: "⚪", claimed: "\uD83D\uDCAC", skipped: "⏭️" }[check.status];
}
function acceptanceEvidence(item) {
  const label = item.label === null ? "" : `${escapeProse(item.label)}: `;
  if (item.kind === "file")
    return `${label}\`${item.path}${item.line === null ? "" : `:${item.line}${item.endLine === null ? "" : `-${item.endLine}`}`}\``;
  if (item.kind === "text") {
    const first = item.text.split(`
`)[0].trim();
    return `${label}“${escapeProse(first.length > 120 ? `${first.slice(0, 119)}…` : first)}”`;
  }
  const href = item.kind === "url" ? item.url : item.src;
  const url = webUrl3(href, ["https:", "http:"]);
  return url === null ? `${label}\`${href}\`` : link(item.label ?? (item.kind === "image" ? "image" : url.host + url.pathname.replace(/\/$/, "")), url);
}
function acceptanceDetail(check) {
  const facts = [check.method, check.run, check.at].filter((part) => part !== null);
  return [
    check.note === null ? "" : `  ${escapeProse(check.note.replace(/\s*\n\s*/g, " "))}`,
    facts.length === 0 ? "" : `  _${facts.map(escapeProse).join(" · ")}_`,
    check.evidence.length === 0 ? "" : `  Evidence: ${check.evidence.map(acceptanceEvidence).join(" · ")}`
  ].filter((part) => part !== "");
}
function acceptanceMarkdown(criteria, columns) {
  const read = readAcceptance(criteria, columns);
  if (!read.ok)
    return `_(${read.error})_`;
  const report = read.report;
  const verdict = acceptanceVerdict(report);
  const title = `**${escapeProse(report.title ?? "Acceptance")}**`;
  if (report.criteria.length === 0)
    return `${title} · no criteria yet`;
  const more = report.criteria.length > MARKDOWN_ROWS ? `_… and ${report.criteria.length - MARKDOWN_ROWS} more criteria_` : "";
  const contradiction = ownerContradiction(report, verdict);
  const cells = cellsLine(verdict);
  const head = [
    [
      title,
      `${report.criteria.length} ${report.criteria.length === 1 ? "criterion" : "criteria"}`,
      verdict.optional.total > 0 ? `${verdict.optional.total} optional` : "",
      report.columns.length > 0 ? `${report.columns.length} conditions` : "",
      report.hiddenColumns > 0 ? `${report.hiddenColumns} more not shown` : ""
    ].filter((part) => part !== "").join(" · "),
    `**${verdict.headline}**: ${[verdict.proven, ...verdict.parts].join(" · ")}`,
    cells === null ? "" : `_${cells}_`,
    contradiction === null ? "" : `⚠️ ${contradiction}`,
    report.statedVerdict === null ? "" : `Stated verdict: “${escapeProse(report.statedVerdict)}”`
  ].filter((part) => part !== "");
  const needs = verdict.needsYou.length === 0 ? "" : ["**Needs you**", ...verdict.needsYou.map((item) => `- ${escapeProse(item.what || "Your input")} — ${escapeProse(needsPlaces(item))}`)].join(`
`);
  const limitations = report.limitations.length === 0 ? "" : ["Limitations the owner stated:", ...report.limitations.map((item) => `- ${escapeProse(item)}`)].join(`
`);
  const shown = report.criteria.slice(0, MARKDOWN_ROWS);
  if (report.columns.length === 0) {
    const lines = shown.map((criterion) => {
      const check = criterion.own;
      const optional = criterion.required ? "" : " _(optional)_";
      return [`- ${acceptanceMark(check)} ${escapeProse(criterion.name)}${optional} — ${escapeProse(checkLabel(check))}`, ...acceptanceDetail(check)].join(`
`);
    });
    return paragraphs([head.join(`
`), needs, limitations, [lines.join(`
`), more].filter((part) => part !== "").join(`
`)]);
  }
  const rows = shown.map((criterion) => [
    `${acceptanceMark(criterion.own)} ${criterion.name}${criterion.required ? "" : " (optional)"}`,
    ...criterion.cells.map((check) => acceptanceMark(check))
  ]);
  const marks = new Set(shown.flatMap((criterion) => [criterion.own, ...criterion.cells].map(acceptanceMark)));
  const legend = Object.entries({ "✅": "passed", "❌": "failed", "⛔": "blocked", "⚪": "not tested", "\uD83D\uDCAC": "only claimed", "⏭️": "skipped", "➖": "not applicable" }).filter(([mark]) => marks.has(mark)).map(([mark, word]) => `${mark} ${word}`).join(" · ");
  let gapCells = 0;
  const gaps = shown.flatMap((criterion) => {
    if (!isGap(criterion))
      return [];
    const own = acceptanceDetail({ ...criterion.own, method: null, run: null, at: null });
    const row = own.length === 0 ? [] : [[`- ${acceptanceMark(criterion.own)} **${escapeProse(criterion.name)}**${criterion.own.by === null ? "" : ` (${escapeProse(criterion.own.by)})`}`, ...own].join(`
`)];
    const cells = criterion.cells.flatMap((check, position) => {
      if (!isCellGap(check))
        return [];
      const where = `${escapeProse(criterion.name)} · ${escapeProse(report.columns[position] ?? "")}`;
      return [[`- ${acceptanceMark(check)} ${where} — ${escapeProse(checkLabel(check))}`, ...acceptanceDetail(check)].join(`
`)];
    });
    gapCells += cells.length;
    return [...row, ...cells];
  });
  const gapList = gaps.slice(0, MARKDOWN_ROWS);
  return paragraphs([
    head.join(`
`),
    needs,
    limitations,
    [table3(["Criterion", ...report.columns], rows), more].filter((part) => part !== "").join(`
`),
    `_${legend}_`,
    gapList.length === 0 ? "" : [`**Gaps** (${gapCells} ${gapCells === 1 ? "cell" : "cells"})`, ...gapList, moreLine(gapList.length, gaps.length, "gap")].filter((part) => part !== "").join(`
`)
  ]);
}
var TRANSCRIPT_EXCERPT_WORDS = 80;
function transcriptMarkdown(value, audio) {
  const read = readTracks(value);
  if (!read.ok)
    return `_(${read.error})_`;
  const analysis = analyse(read.tracks);
  if (analysis === null)
    return "**Transcript** · no words";
  const { reference, refTokens, comparisons, regions } = analysis;
  const end = Math.max(0, ...read.tracks.flatMap((track) => track.words.map((word) => word.end ?? 0)));
  const facts = [`${refTokens.length} ${refTokens.length === 1 ? "word" : "words"}`, end > 0 ? formatClock(end, false) : ""].filter((part) => part !== "");
  const recording = audio === "" ? "" : `Recording: \`${audio}\``;
  if (comparisons.length === 0) {
    const words = reference.words.slice(0, TRANSCRIPT_EXCERPT_WORDS).map((word) => word.text);
    return paragraphs([
      [`**Transcript** · ${reference.name}`, ...facts].join(" · "),
      `> ${words.join(" ")}${reference.words.length > words.length ? " …" : ""}`,
      recording
    ]);
  }
  const score = (index) => {
    const comparison = comparisons[index];
    return `WER ${comparison.wer === null ? "—" : formatWer(comparison.wer)} (${countsText(comparison.counts)})`;
  };
  const head = comparisons.length === 1 ? `**Transcript** · ${read.tracks[1].name} against ${reference.name}: ${score(0)} · ${facts.join(" · ")}` : [
    [`**Transcript** · ${comparisons.length} transcripts against ${reference.name}`, ...facts].join(" · "),
    ...comparisons.map((comparison, index) => `- ${read.tracks[comparison.track].name}: ${score(index)}`)
  ].join(`
`);
  const shown = regions.slice(0, MARKDOWN_ROWS);
  const lines = shown.map((region) => {
    const at = region.start === null ? "" : `${formatClock(region.start)} `;
    const who = comparisons.length > 1 ? `${read.tracks[region.track].name}: ` : "";
    return `- ${at}${who}${describeRegion(region)}`;
  });
  return paragraphs([head, lines.length === 0 ? "" : [...lines, moreLine(shown.length, regions.length, "error")].filter((part) => part !== "").join(`
`), recording]);
}

// src/core/index.ts
function compile(source) {
  const diagnostics = new DiagnosticList;
  if (source.length > LIMITS.sourceChars) {
    diagnostics.report({ line: 1, column: 1 }, `the spec has ${source.length} characters; the limit is ${LIMITS.sourceChars}`);
    return { program: null, diagnostics: diagnostics.items };
  }
  const statements = parse(tokenize(source, diagnostics), diagnostics);
  const program = diagnostics.hasErrors ? null : validate(statements, diagnostics);
  const sorted = [...diagnostics.items].sort((a, b) => a.line - b.line || a.column - b.column);
  return { program: diagnostics.hasErrors ? null : program, diagnostics: sorted };
}
function formatDiagnostics(diagnostics) {
  return diagnostics.map((d) => `${d.line}:${d.column} ${d.severity}: ${d.message}`).join(`
`);
}

// src/fallback.ts
async function findImages(roots, find) {
  if (find === undefined)
    return new Map;
  return new Map(await Promise.all(imageSearches(roots).map(async (query) => [query, await find(query)])));
}
async function rootsMarkdown(roots, find, project) {
  const requests = project === undefined ? [] : projectRequests(roots);
  const [images, answers] = await Promise.all([
    findImages(roots, find),
    Promise.all(requests.map(async (request) => [projectRequestKey(request), await project(request)]))
  ]);
  return toMarkdownWithProject(roots, images, new Map(answers));
}
var LAYOUT = new Set(["Card", "Row", "Stack", "Grid", "Tabs", "Details", "Divider", "Carousel"]);
async function specProblems(spec, load) {
  const compiled = compile(spec);
  if (compiled.program === null) {
    return { problems: [`The block does not compile:
${formatDiagnostics(compiled.diagnostics)}`], roots: null };
  }
  const requests = collectLoads(compiled.program);
  const loaded = await Promise.all(requests.map(async (request) => [request, await load(request)]));
  const data = new Map(loaded.map(([request, result]) => [dataKey(request), result]));
  const { roots, diagnostics } = evaluate(compiled.program, initialState(compiled.program, data), data);
  const problems = [
    ...loaded.flatMap(([request, result]) => result.ok ? [] : [`${request.path}: ${result.error}`]),
    ...diagnostics.length > 0 ? [formatDiagnostics(diagnostics)] : []
  ];
  return { problems, roots };
}
async function checkSpec(spec, load, find, project) {
  const { problems, roots } = await specProblems(spec, load);
  if (roots === null)
    return { ok: false, report: problems[0] };
  const preview = `Text version of what the user will see:

${await rootsMarkdown(roots, find, project)}`;
  return problems.length === 0 ? { ok: true, report: `No errors. ${preview}` } : { ok: false, report: `Fix before replying:
${problems.join(`
`)}

${preview}` };
}

// src/host/data-read.ts
import { constants } from "node:fs";
import { mkdir, open, realpath } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
var MAX_DATA_BYTES = 2 * 1024 * 1024;
var MAX_IMAGE_BYTES = 5 * 1024 * 1024;
var MAX_AUDIO_BYTES = 25 * 1024 * 1024;
var IMAGE_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  avif: "image/avif"
};
var AUDIO_TYPES = {
  wav: "audio/wav",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/ogg",
  flac: "audio/flac",
  webm: "audio/webm",
  caf: "audio/x-caf"
};
var REFUSAL = "only files in this Session's working directory, its scratch directory, the system temp folder, or a folder added in Inline UI settings can be loaded";
function scratchDirOf() {
  return path.join(os.tmpdir(), "dsh-genui");
}
function scratchRoot(sessionId) {
  const safe = sessionId.replace(/[^A-Za-z0-9._-]/g, "_");
  return path.join(scratchDirOf(), safe);
}
function contains(root, target) {
  const resolvedRoot = path.resolve(root);
  const resolvedTarget = path.resolve(target);
  if (resolvedRoot === resolvedTarget)
    return false;
  const relative = path.relative(resolvedRoot, resolvedTarget);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
async function readInside(root, target, requested, maxBytes) {
  if (!contains(root, target))
    return { ok: false, error: REFUSAL, outside: true };
  let realRoot;
  try {
    realRoot = await realpath(root);
  } catch {
    return { ok: false, error: REFUSAL };
  }
  let realTarget;
  try {
    realTarget = await realpath(target);
  } catch (cause) {
    return { ok: false, error: missingOr(cause) };
  }
  if (!contains(realRoot, realTarget))
    return { ok: false, error: REFUSAL, outside: true };
  const flags = constants.O_RDONLY | (typeof constants.O_NOFOLLOW === "number" ? constants.O_NOFOLLOW : 0);
  let handle;
  try {
    handle = await open(realTarget, flags);
    const info = await handle.stat();
    if (!info.isFile())
      return { ok: false, error: "not a regular file" };
    if (info.size > maxBytes)
      return { ok: false, error: `${String(info.size)} bytes is over the ${String(maxBytes)}-byte limit` };
    const extension = extensionOf(requested);
    const binary = Object.hasOwn(IMAGE_TYPES, extension) && extension !== "svg" || Object.hasOwn(AUDIO_TYPES, extension);
    const bytes = await handle.readFile();
    return {
      ok: true,
      content: binary ? bytes.toString("base64") : bytes.toString("utf8"),
      encoding: binary ? "base64" : "utf8"
    };
  } catch (cause) {
    return { ok: false, error: missingOr(cause) };
  } finally {
    await handle?.close().catch(() => {
      return;
    });
  }
}
function missingOr(cause) {
  const code = typeof cause === "object" && cause !== null && "code" in cause ? cause.code : null;
  if (code === "ENOENT" || code === "ENOTDIR")
    return "file not found";
  return cause instanceof Error ? cause.message : String(cause);
}
function extensionOf(requested) {
  return /\.([^./\\]+)$/.exec(requested)?.[1]?.toLowerCase() ?? "";
}
function attemptsFor(scope, requested) {
  const roots = [scope.workspace, scope.scratch, os.tmpdir(), ...scope.extra].filter((root) => typeof root === "string" && root !== "");
  if (path.isAbsolute(requested)) {
    const target = path.resolve(requested);
    return roots.filter((root) => contains(root, target)).map((root) => ({ root, target }));
  }
  return roots.map((root) => ({ root, target: path.resolve(root, requested) })).filter((attempt) => contains(attempt.root, attempt.target));
}
async function readScoped(scope, requested, maxBytes) {
  const attempts = attemptsFor(scope, requested);
  if (attempts.length === 0)
    return { ok: false, error: REFUSAL };
  let first;
  for (const attempt of attempts) {
    const result = await readInside(attempt.root, attempt.target, requested, maxBytes);
    if (result.ok)
      return result;
    if (result.outside === true)
      return { ok: false, error: REFUSAL };
    first ??= { ok: false, error: result.error };
  }
  return first ?? { ok: false, error: REFUSAL };
}
async function readData(scope, requested, raw) {
  const file = await readScoped(scope, requested, MAX_DATA_BYTES);
  if (!file.ok)
    return file;
  if (file.encoding !== "utf8")
    return { ok: false, error: "not a text file" };
  if (raw)
    return { ok: true, value: file.content.replace(/^\uFEFF/, "") };
  return parseDataFile(requested, file.content);
}
async function readMedia(scope, requested, types, maxBytes, noun) {
  const extension = extensionOf(requested);
  if (!Object.hasOwn(types, extension)) {
    return { ok: false, error: `only ${Object.keys(types).join(", ")} ${noun} can be shown` };
  }
  const file = await readScoped(scope, requested, maxBytes);
  if (!file.ok)
    return file;
  const base64 = file.encoding === "base64" ? file.content : Buffer.from(file.content, "utf8").toString("base64");
  return { ok: true, dataUrl: `data:${types[extension]};base64,${base64}` };
}
function createDataReader(settings, workspaceOf, galleryRoot) {
  const scopeOf = (sessionId) => {
    const current = settings.get();
    const scratch = sessionId === null ? path.join(os.tmpdir(), "dsh-genui", "gallery") : scratchRoot(sessionId);
    return {
      workspace: workspaceOf(sessionId),
      scratch,
      extra: current.extraFolders
    };
  };
  return {
    async read(sessionId, requested, raw) {
      const scope = scopeOf(sessionId);
      await mkdir(scope.scratch, { recursive: true }).catch(() => {
        return;
      });
      return await readData(scope, requested, raw);
    },
    async image(sessionId, requested) {
      const scope = scopeOf(sessionId);
      await mkdir(scope.scratch, { recursive: true }).catch(() => {
        return;
      });
      return await readMedia(scope, requested, IMAGE_TYPES, MAX_IMAGE_BYTES, "images");
    },
    async audio(sessionId, requested) {
      const scope = scopeOf(sessionId);
      await mkdir(scope.scratch, { recursive: true }).catch(() => {
        return;
      });
      return await readMedia(scope, requested, AUDIO_TYPES, MAX_AUDIO_BYTES, "recordings");
    },
    loader: async (request) => {
      const scope = scopeOf(null);
      const galleryScope = galleryRoot === undefined ? scope : { workspace: galleryRoot, scratch: scope.scratch, extra: scope.extra };
      const fromGallery = await readData(galleryScope, request.path, request.raw === true);
      if (fromGallery.ok || galleryRoot === undefined)
        return fromGallery;
      return await readData(scope, request.path, request.raw === true);
    }
  };
}

// src/host/gallery.ts
import { readFile, readdir, realpath as realpath2 } from "node:fs/promises";
import path2 from "node:path";
var MAX_SPEC_BYTES = 64 * 1024;
var MAX_DATA_BYTES2 = 1024 * 1024;
var IMAGE_TYPES2 = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml"
};
var REFUSAL2 = "examples can only load files inside the gallery folder";
function contains2(root, target) {
  const resolvedRoot = path2.resolve(root);
  const resolvedTarget = path2.resolve(target);
  if (resolvedRoot === resolvedTarget)
    return false;
  const relative = path2.relative(resolvedRoot, resolvedTarget);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path2.sep}`) && !path2.isAbsolute(relative);
}
function createGalleryReader(root) {
  const readInside = async (requested, maxBytes) => {
    const target = path2.resolve(root, requested);
    if (!contains2(root, target))
      return { ok: false, error: REFUSAL2 };
    let realRoot;
    let realTarget;
    try {
      [realRoot, realTarget] = await Promise.all([realpath2(root), realpath2(target)]);
    } catch {
      return { ok: false, error: "file not found" };
    }
    if (!contains2(realRoot, realTarget))
      return { ok: false, error: REFUSAL2 };
    const body = await readFile(realTarget);
    if (body.byteLength > maxBytes) {
      return { ok: false, error: `${String(body.byteLength)} bytes is over the ${String(maxBytes)}-byte limit` };
    }
    return { ok: true, body };
  };
  return {
    async list() {
      try {
        const entries = await readdir(root, { withFileTypes: true });
        return entries.filter((entry) => entry.isFile() && entry.name.endsWith(".ui")).map((entry) => entry.name).sort((a, b) => a.localeCompare(b));
      } catch {
        return [];
      }
    },
    async read(name) {
      if (name.includes("/") || name.includes("\\") || name.startsWith(".")) {
        throw new Error("an example name is a plain file name");
      }
      const file = await readInside(name, MAX_SPEC_BYTES);
      if (!file.ok)
        throw new Error(file.error);
      return file.body.toString("utf8");
    },
    async data(requested, raw) {
      const file = await readInside(requested, MAX_DATA_BYTES2);
      if (!file.ok)
        return file;
      const content = file.body.toString("utf8");
      if (raw)
        return { ok: true, value: content.replace(/^\uFEFF/, "") };
      return parseDataFile(requested, content);
    },
    async image(requested) {
      const extension = /\.([^./\\]+)$/.exec(requested)?.[1]?.toLowerCase() ?? "";
      const mime = IMAGE_TYPES2[extension];
      if (mime === undefined)
        return { ok: false, error: "only png, jpeg, gif, webp or svg images can be shown" };
      const file = await readInside(requested, 5 * 1024 * 1024);
      if (!file.ok)
        return file;
      return { ok: true, dataUrl: `data:${mime};base64,${file.body.toString("base64")}` };
    },
    async audio(requested) {
      const extension = /\.([^./\\]+)$/.exec(requested)?.[1]?.toLowerCase() ?? "";
      const types = {
        wav: "audio/wav",
        mp3: "audio/mpeg",
        m4a: "audio/mp4",
        ogg: "audio/ogg",
        flac: "audio/flac"
      };
      const mime = types[extension];
      if (mime === undefined)
        return { ok: false, error: "only wav, mp3, m4a, ogg or flac recordings can be played" };
      const file = await readInside(requested, 25 * 1024 * 1024);
      if (!file.ok)
        return file;
      return { ok: true, dataUrl: `data:${mime};base64,${file.body.toString("base64")}` };
    }
  };
}

// src/host/project.ts
import { execFile } from "node:child_process";
import { promisify } from "node:util";
var execFileAsync = promisify(execFile);
function failure(reason, message) {
  return { ok: false, reason, message };
}
async function runGit(cwd, args) {
  try {
    const { stdout } = await execFileAsync("git", [...args], {
      cwd,
      maxBuffer: 8 * 1024 * 1024,
      timeout: 1e4
    });
    return { ok: true, stdout };
  } catch (cause) {
    return { ok: false, error: cause instanceof Error ? cause.message : String(cause) };
  }
}
async function detectGitBranches(cwd) {
  const inside = await runGit(cwd, ["rev-parse", "--is-inside-work-tree"]);
  if (!inside.ok || inside.stdout.trim() !== "true") {
    return failure("not-git", "This agent's workspace isn't a git checkout");
  }
  const sym = await runGit(cwd, ["symbolic-ref", "--short", "-q", "HEAD"]);
  const headRes = await runGit(cwd, ["rev-parse", "--verify", "-q", "HEAD"]);
  const head = headRes.ok ? headRes.stdout.trim().slice(0, 7) : null;
  const branch = sym.ok ? sym.stdout.trim() || null : null;
  const checkout = head === null ? "unborn" : branch !== null ? "branch" : "detached";
  const originHead = await runGit(cwd, ["symbolic-ref", "--short", "-q", "refs/remotes/origin/HEAD"]);
  const defaultBranch = originHead.ok ? originHead.stdout.trim().replace(/^origin\//, "") : "";
  const { base, baseRef } = await closestBase(cwd, branch, head !== null, defaultBranch);
  return { ok: true, branch, head, base, baseRef, checkout };
}
var BASE_CANDIDATES = ["main", "master", "dev", "develop"];
async function closestBase(cwd, branch, hasHead, defaultBranch) {
  const names = [...new Set([defaultBranch, ...BASE_CANDIDATES].filter(Boolean))];
  const refs = names.flatMap((name) => [`origin/${name}`, name].map((ref) => ({ name, ref })));
  const resolved = await Promise.all(refs.map(async (c) => (await runGit(cwd, ["rev-parse", "--verify", "-q", `${c.ref}^{commit}`])).ok ? c : null));
  const existing = resolved.filter((c) => c !== null);
  const fallback = existing[0] ?? { name: defaultBranch || "main", ref: defaultBranch || "main" };
  const own = existing.find((c) => c.name === branch);
  if (own)
    return { base: own.name, baseRef: own.ref };
  if (!hasHead || existing.length < 2)
    return { base: fallback.name, baseRef: fallback.ref };
  const scored = await Promise.all(existing.map(async (c) => {
    const [ahead, behind] = await Promise.all([
      runGit(cwd, ["rev-list", "--count", `${c.ref}..HEAD`]),
      runGit(cwd, ["rev-list", "--count", `HEAD..${c.ref}`])
    ]);
    const aheadCount = ahead.ok ? Number(ahead.stdout.trim()) : Number.POSITIVE_INFINITY;
    const mergedIn = aheadCount === 0 && behind.ok && Number(behind.stdout.trim()) > 0;
    return { ...c, ahead: aheadCount, mergedIn };
  }));
  const pool = scored.some((c) => !c.mergedIn) ? scored.filter((c) => !c.mergedIn) : scored;
  const best = pool.reduce((a, b) => b.ahead < a.ahead ? b : a);
  return { base: best.name, baseRef: best.ref };
}
function mapStatusChar(code) {
  switch (code[0]) {
    case "A":
      return "added";
    case "D":
      return "deleted";
    case "R":
      return "renamed";
    case "C":
      return "copied";
    default:
      return "modified";
  }
}
function demoChanges(target, filter) {
  const allFiles = [
    {
      path: "src/worker/retry.ts",
      previousPath: null,
      kind: "modified",
      additions: 28,
      deletions: 6,
      untracked: false,
      diff: "inline"
    },
    {
      path: "src/worker/retry.test.ts",
      previousPath: null,
      kind: "added",
      additions: 54,
      deletions: 0,
      untracked: false,
      diff: "inline"
    },
    {
      path: "src/config/limits.ts",
      previousPath: null,
      kind: "modified",
      additions: 4,
      deletions: 2,
      untracked: false,
      diff: "inline"
    }
  ];
  const files = allFiles.filter((file) => matchesPathFilter(file.path, filter));
  const patches = [
    {
      path: "src/worker/retry.ts",
      patch: `@@ -14,6 +14,12 @@ export async function scheduleRetry(job: Job, status: number) {
-  const waitMs = Math.min(30_000, 1_000 * 2 ** job.attempt);
+  const retryAfter = job.headers?.["retry-after"];
+  const parsed = retryAfter ? Number(retryAfter) * 1_000 : NaN;
+  const waitMs = Number.isFinite(parsed)
+    ? Math.min(60_000, Math.max(1_000, parsed))
+    : Math.min(30_000, 1_000 * 2 ** job.attempt);
   await queue.delay(job.id, waitMs);
 }`,
      truncated: false
    },
    {
      path: "src/worker/retry.test.ts",
      patch: `@@ -0,0 +1,12 @@
+import { describe, expect, it } from "vitest";
+import { scheduleRetry } from "./retry";
+
+describe("scheduleRetry", () => {
+  it("respects Retry-After on 429 responses", async () => {
+    const delay = await scheduleRetry({ id: "j_1", attempt: 1, headers: { "retry-after": "8" } }, 429);
+    expect(delay).toBe(8_000);
+  });
+});`,
      truncated: false
    },
    {
      path: "src/config/limits.ts",
      patch: `@@ -4,2 +4,4 @@
-export const MAX_RETRY_MS = 30_000;
+export const MAX_RETRY_MS = 60_000;
+export const MIN_RETRY_MS = 1_000;`,
      truncated: false
    }
  ];
  const scope = target.kind === "commit" ? { kind: "commit", sha: target.sha, subject: "Honour Retry-After on 429" } : target.kind === "uncommitted" ? { kind: "uncommitted", branch: "feat/retry-after", unborn: false } : { kind: "branch", branch: "feat/retry-after", head: "a4f91c2", base: "main", onBase: false };
  return {
    ok: true,
    scope,
    files,
    totalFiles: allFiles.length,
    filter,
    listTruncated: false,
    patches: patches.filter((p) => files.some((f) => f.path === p.path)),
    livePatches: true,
    takenAt: Date.now(),
    stored: false
  };
}
function demoCommits() {
  const now = Math.floor(Date.now() / 1000);
  return {
    ok: true,
    branch: "feat/retry-after",
    checkout: "branch",
    head: "a4f91c2",
    base: "main",
    onBase: false,
    ahead: 3,
    behind: 0,
    commits: [
      {
        sha: "a4f91c28b019e4321c98d71a0e92341b87c65120",
        shortSha: "a4f91c2",
        subject: "Cover Retry-After header parsing in worker tests",
        author: "Ada Lovelace",
        authoredAt: now - 900
      },
      {
        sha: "7b3d08e912a4f50c11e9823a4b5c6d7e8f901234",
        shortSha: "7b3d08e",
        subject: "Honour Retry-After header on 429 responses",
        author: "Ada Lovelace",
        authoredAt: now - 2400
      },
      {
        sha: "1c8e44a092b3d18f7e6a5c4b3a291807f6e5d4c3",
        shortSha: "1c8e44a",
        subject: "Raise max retry cap to 60s",
        author: "Ada Lovelace",
        authoredAt: now - 5400
      }
    ],
    commitsTruncated: false,
    takenAt: Date.now(),
    stored: false
  };
}
function demoPullRequest() {
  return {
    ok: true,
    branch: "feat/retry-after",
    pullRequest: {
      number: 142,
      title: "Honour Retry-After on 429 worker responses",
      url: "https://github.com/acme/worker/pull/142",
      state: "open",
      baseRef: "main",
      headRef: "feat/retry-after",
      checks: {
        state: "passing",
        passed: 6,
        failed: 0,
        pending: 0,
        total: 6
      },
      review: {
        state: "approved",
        requests: 0
      },
      mergeability: "mergeable",
      attention: "ready_to_merge",
      autoMerge: false,
      inMergeQueue: false,
      updatedAt: Date.now() - 600000
    },
    fetchedAt: Date.now()
  };
}
async function readProjectChanges(cwd, rawTarget, rawPaths) {
  const parsedTarget = parseChangesTarget(rawTarget);
  if (!parsedTarget.ok)
    return failure("invalid", parsedTarget.error);
  const parsedPaths = parsePathFilter(rawPaths);
  if (!parsedPaths.ok)
    return failure("invalid", parsedPaths.error);
  const target = parsedTarget.value;
  const filter = parsedPaths.value;
  if (cwd === "")
    return demoChanges(target, filter);
  const gitInfo = await detectGitBranches(cwd);
  if (!gitInfo.ok)
    return gitInfo;
  let diffArgs;
  let numstatArgs;
  let scope;
  if (target.kind === "commit") {
    const subj = await runGit(cwd, ["show", "-s", "--format=%s", target.sha]);
    scope = {
      kind: "commit",
      sha: target.sha,
      subject: subj.ok ? subj.stdout.trim() || null : null
    };
    diffArgs = ["show", "--format=", "--unified=3", target.sha];
    numstatArgs = ["show", "--format=", "--numstat", "--find-renames", target.sha];
  } else if (target.kind === "uncommitted" || gitInfo.checkout === "unborn" || gitInfo.branch === gitInfo.base) {
    scope = target.kind === "uncommitted" || gitInfo.checkout === "unborn" ? { kind: "uncommitted", branch: gitInfo.branch, unborn: gitInfo.checkout === "unborn" } : { kind: "branch", branch: gitInfo.branch, head: gitInfo.head, base: gitInfo.base, onBase: true };
    diffArgs = ["diff", "HEAD", "--unified=3"];
    numstatArgs = ["diff", "HEAD", "--numstat", "--find-renames"];
  } else {
    scope = {
      kind: "branch",
      branch: gitInfo.branch,
      head: gitInfo.head,
      base: gitInfo.base,
      onBase: false
    };
    diffArgs = ["diff", `${gitInfo.baseRef}...HEAD`, "--unified=3"];
    numstatArgs = ["diff", `${gitInfo.baseRef}...HEAD`, "--numstat", "--find-renames"];
  }
  const [numstatRes, nameStatusRes, patchRes] = await Promise.all([
    runGit(cwd, numstatArgs),
    runGit(cwd, [numstatArgs[0], ...numstatArgs.slice(1).map((a) => a === "--numstat" ? "--name-status" : a)]),
    runGit(cwd, diffArgs)
  ]);
  if (!numstatRes.ok)
    return failure("unavailable", numstatRes.error);
  const kindByPath = new Map;
  if (nameStatusRes.ok) {
    for (const line of nameStatusRes.stdout.split(`
`)) {
      if (!line.trim())
        continue;
      const parts = line.split("\t");
      const code = parts[0] ?? "M";
      if ((code.startsWith("R") || code.startsWith("C")) && parts.length >= 3) {
        kindByPath.set(parts[2], { kind: mapStatusChar(code), previousPath: parts[1] });
      } else if (parts[1]) {
        kindByPath.set(parts[1], { kind: mapStatusChar(code), previousPath: null });
      }
    }
  }
  const allFiles = [];
  for (const line of numstatRes.stdout.split(`
`)) {
    if (!line.trim())
      continue;
    const [addStr, delStr, rawPath] = line.split("\t");
    if (!rawPath)
      continue;
    const binary = addStr === "-" || delStr === "-";
    const additions = binary ? 0 : Number(addStr) || 0;
    const deletions = binary ? 0 : Number(delStr) || 0;
    const meta = kindByPath.get(rawPath) ?? { kind: "modified", previousPath: null };
    allFiles.push({
      path: rawPath,
      previousPath: meta.previousPath,
      kind: meta.kind,
      additions,
      deletions,
      untracked: false,
      diff: binary ? "binary" : "inline"
    });
  }
  const files = allFiles.filter((f) => matchesPathFilter(f.path, filter) || f.previousPath !== null && matchesPathFilter(f.previousPath, filter));
  const patches = parseUnifiedPatches(patchRes.ok ? patchRes.stdout : "").filter((p) => files.some((f) => f.path === p.path));
  return {
    ok: true,
    scope,
    files,
    totalFiles: allFiles.length,
    filter,
    listTruncated: false,
    patches,
    livePatches: true,
    takenAt: Date.now(),
    stored: false
  };
}
function parseUnifiedPatches(rawDiff) {
  const patches = [];
  const chunks = rawDiff.split(/^diff --git /m);
  for (const chunk of chunks) {
    if (!chunk.trim())
      continue;
    const lines = chunk.split(`
`);
    const header = lines[0] ?? "";
    const match = / b\/(.+)$/.exec(header);
    const filePath = match?.[1]?.trim();
    if (!filePath)
      continue;
    const hunkStart = lines.findIndex((line) => line.startsWith("@@ "));
    if (hunkStart === -1)
      continue;
    patches.push({
      path: filePath,
      patch: lines.slice(hunkStart).join(`
`).trimEnd(),
      truncated: false
    });
  }
  return patches;
}
async function readProjectPatches(cwd, rawTarget, paths) {
  const changes = await readProjectChanges(cwd, rawTarget, paths);
  if (!changes.ok)
    return changes;
  return { ok: true, patches: changes.patches };
}
async function readProjectCommits(cwd) {
  if (cwd === "")
    return demoCommits();
  const gitInfo = await detectGitBranches(cwd);
  if (!gitInfo.ok)
    return gitInfo;
  const onBase = gitInfo.branch === gitInfo.base;
  const range = onBase ? `-n ${MAX_COMMITS}` : `${gitInfo.baseRef}..HEAD`;
  const logArgs = onBase ? ["log", `-n`, String(MAX_COMMITS), "--format=%H%x09%h%x09%s%x09%an%x09%at"] : ["log", range, "--format=%H%x09%h%x09%s%x09%an%x09%at"];
  const logRes = await runGit(cwd, logArgs);
  const commits = (logRes.ok ? logRes.stdout.split(`
`) : []).filter((line) => line.trim() !== "").map((line) => {
    const [sha = "", shortSha = "", subject = "", author = "", authoredAtStr = "0"] = line.split("\t");
    return {
      sha,
      shortSha,
      subject,
      author,
      authoredAt: Number(authoredAtStr) || 0
    };
  });
  let ahead = null;
  let behind = null;
  if (!onBase) {
    const counts = await runGit(cwd, ["rev-list", "--left-right", "--count", `${gitInfo.baseRef}...HEAD`]);
    if (counts.ok) {
      const [bStr, aStr] = counts.stdout.trim().split(/\s+/);
      behind = Number(bStr) || 0;
      ahead = Number(aStr) || 0;
    }
  }
  return {
    ok: true,
    branch: gitInfo.branch,
    checkout: gitInfo.checkout,
    head: gitInfo.head,
    base: gitInfo.base,
    onBase,
    ahead,
    behind,
    commits: commits.slice(0, MAX_COMMITS),
    commitsTruncated: commits.length > MAX_COMMITS,
    takenAt: Date.now(),
    stored: false
  };
}
async function readProjectPullRequest(cwd) {
  if (cwd === "")
    return demoPullRequest();
  const gitInfo = await detectGitBranches(cwd);
  if (!gitInfo.ok)
    return gitInfo;
  try {
    const { stdout } = await execFileAsync("gh", [
      "pr",
      "view",
      "--json",
      "number,title,url,state,isDraft,baseRefName,headRefName,reviewDecision,reviewRequests,mergeStateStatus,statusCheckRollup,updatedAt,autoMergeRequest"
    ], { cwd, timeout: 1e4 });
    const pr = JSON.parse(stdout);
    const rawState = String(pr.state ?? "OPEN").toUpperCase();
    const state = rawState === "MERGED" ? "merged" : rawState === "CLOSED" ? "closed" : pr.isDraft ? "draft" : "open";
    const rollup = Array.isArray(pr.statusCheckRollup) ? pr.statusCheckRollup : [];
    let passed = 0;
    let failed = 0;
    let pending = 0;
    for (const check of rollup) {
      if (typeof check !== "object" || check === null)
        continue;
      const c = check;
      const conclusion = String(c.conclusion ?? c.state ?? "").toUpperCase();
      if (conclusion === "SUCCESS" || conclusion === "NEUTRAL" || conclusion === "SKIPPED")
        passed++;
      else if (conclusion === "FAILURE" || conclusion === "ERROR" || conclusion === "TIMED_OUT")
        failed++;
      else
        pending++;
    }
    const total = passed + failed + pending;
    const checksState = total === 0 ? "no_checks" : failed > 0 ? "failing" : pending > 0 ? "pending" : "passing";
    const decision = String(pr.reviewDecision ?? "").toUpperCase();
    const reviewRequests = Array.isArray(pr.reviewRequests) ? pr.reviewRequests.length : 0;
    const reviewState = decision === "APPROVED" ? "approved" : decision === "CHANGES_REQUESTED" ? "changes_requested" : reviewRequests > 0 ? "review_requested" : decision === "REVIEW_REQUIRED" ? "review_required" : "none";
    const mergeStatus = String(pr.mergeStateStatus ?? "").toUpperCase();
    const mergeability = mergeStatus === "CLEAN" || mergeStatus === "HAS_HOOKS" ? "mergeable" : mergeStatus === "DIRTY" ? "conflicts" : mergeStatus === "BLOCKED" ? "blocked" : "unknown";
    const attention = state === "merged" ? "merged" : state === "closed" ? "closed" : state === "draft" ? "draft" : mergeability === "conflicts" ? "conflicts" : checksState === "failing" ? "checks_failed" : reviewState === "changes_requested" ? "changes_requested" : reviewState === "approved" && checksState === "passing" ? "ready_to_merge" : "review_requested";
    return {
      ok: true,
      branch: gitInfo.branch,
      pullRequest: {
        number: Number(pr.number) || 0,
        title: String(pr.title ?? ""),
        url: String(pr.url ?? ""),
        state,
        baseRef: String(pr.baseRefName ?? gitInfo.base),
        headRef: String(pr.headRefName ?? gitInfo.branch ?? ""),
        checks: { state: checksState, passed, failed, pending, total },
        review: { state: reviewState, requests: reviewRequests },
        mergeability,
        attention,
        autoMerge: Boolean(pr.autoMergeRequest),
        inMergeQueue: false,
        updatedAt: typeof pr.updatedAt === "string" ? Date.parse(pr.updatedAt) : null
      },
      fetchedAt: Date.now()
    };
  } catch {
    return {
      ok: true,
      branch: gitInfo.branch,
      pullRequest: null,
      fetchedAt: Date.now()
    };
  }
}
async function readProjectThreads(ids) {
  return {
    ok: false,
    reason: "unavailable",
    message: "Thread status is not available to plugins in this Harness"
  };
}
async function readProjectEnvironments() {
  return {
    ok: false,
    reason: "unavailable",
    message: "Workspace environments are not available to plugins in this Harness"
  };
}
async function readProjectEnvironment(environmentId) {
  return {
    ok: false,
    reason: "not-found",
    message: `Workspace ${String(environmentId)} is not available to plugins in this Harness`
  };
}
function createProjectReader(workspaceOf) {
  const cwdOf = (sessionId) => workspaceOf(sessionId) ?? "";
  const reader = async (request) => {
    switch (request.kind) {
      case "changes":
        return await readProjectChanges(cwdOf(null), request.target.kind === "commit" ? request.target.sha : request.target.kind === "uncommitted" ? "uncommitted" : null, request.paths);
      case "commits":
        return await readProjectCommits(cwdOf(null));
      case "pullRequest":
        return await readProjectPullRequest(cwdOf(null));
      case "threads":
        return await readProjectThreads(request.ids);
      case "environments":
        return await readProjectEnvironments();
    }
  };
  return {
    reader,
    changes: (sessionId, target, paths) => readProjectChanges(cwdOf(sessionId), target, paths),
    patches: (sessionId, target, paths) => readProjectPatches(cwdOf(sessionId), target, paths ?? []),
    commits: (sessionId) => readProjectCommits(cwdOf(sessionId)),
    pullRequest: (sessionId) => readProjectPullRequest(cwdOf(sessionId)),
    threads: (sessionId, ids) => readProjectThreads(ids),
    environments: (sessionId) => readProjectEnvironments(),
    environment: (sessionId, environmentId) => readProjectEnvironment(environmentId)
  };
}

// src/host/lookups.ts
import { setTimeout as sleep } from "node:timers/promises";

// src/host/cache.ts
var ROW_OVERHEAD = 256;

class WebCache {
  maxBytes;
  now;
  rows = new Map;
  totalBytes = 0;
  constructor(maxBytes, now = Date.now) {
    this.maxBytes = maxBytes;
    this.now = now;
  }
  get(key) {
    const row = this.rows.get(key);
    if (row === undefined)
      return null;
    const now = this.now();
    row.usedAt = now;
    this.rows.delete(key);
    this.rows.set(key, row);
    return { body: row.body, meta: row.meta, expired: row.expiresAt <= now };
  }
  put(key, body, meta, ttlMs) {
    const existing = this.rows.get(key);
    if (existing !== undefined) {
      this.totalBytes -= existing.bytes;
      this.rows.delete(key);
    }
    const now = this.now();
    const bytes = body.length + meta.length + ROW_OVERHEAD;
    this.rows.set(key, {
      body,
      meta,
      bytes,
      expiresAt: now + ttlMs,
      usedAt: now
    });
    this.totalBytes += bytes;
    this.evict();
  }
  renew(key, meta, ttlMs) {
    const existing = this.rows.get(key);
    if (existing === undefined)
      return;
    const now = this.now();
    this.totalBytes -= existing.bytes;
    const bytes = existing.body.length + meta.length + ROW_OVERHEAD;
    this.rows.delete(key);
    this.rows.set(key, {
      body: existing.body,
      meta,
      bytes,
      expiresAt: now + ttlMs,
      usedAt: now
    });
    this.totalBytes += bytes;
  }
  size() {
    return this.totalBytes;
  }
  evict() {
    if (this.totalBytes <= this.maxBytes)
      return;
    const target = this.maxBytes * 0.8;
    for (const [key, row] of this.rows.entries()) {
      if (this.totalBytes <= target)
        break;
      this.rows.delete(key);
      this.totalBytes -= row.bytes;
    }
  }
}

// src/host/commons.ts
function readFoundImage(value) {
  if (typeof value !== "object" || value === null)
    return null;
  const record = value;
  if (typeof record.url !== "string" || typeof record.width !== "number" || typeof record.height !== "number")
    return null;
  if (typeof record.title !== "string" || typeof record.creator !== "string")
    return null;
  if (typeof record.license !== "string" || typeof record.sourceUrl !== "string")
    return null;
  const licenseUrl = record.licenseUrl;
  if (licenseUrl !== null && typeof licenseUrl !== "string")
    return null;
  return {
    url: record.url,
    width: record.width,
    height: record.height,
    title: record.title,
    creator: record.creator,
    license: record.license,
    licenseUrl,
    sourceUrl: record.sourceUrl
  };
}
var API = "https://commons.wikimedia.org/w/api.php";
var THUMB_WIDTH = 1280;
var CANDIDATES = 12;
var MIN_WIDTH = 480;
function searchUrl(query) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: String(CANDIDATES),
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: String(THUMB_WIDTH),
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|ObjectName",
    maxlag: "5"
  });
  return `${API}?${params}`;
}
function plain(html) {
  if (typeof html !== "string")
    return "";
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };
  return html.replace(/<[^>]*>/g, " ").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name) => entities[name]).replace(/\s+/g, " ").trim();
}
function record3(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
}
function metadata(fields, name) {
  return plain(record3(fields[name]).value);
}
function https(value) {
  if (typeof value !== "string")
    return null;
  try {
    const url = new URL(value, "https://commons.wikimedia.org");
    for (const key of [...url.searchParams.keys()])
      if (key.startsWith("utm_"))
        url.searchParams.delete(key);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
function pickImage(response) {
  const pages = record3(record3(response).query).pages;
  if (!Array.isArray(pages))
    return null;
  const candidates = pages.map(record3).sort((a, b) => Number(a.index ?? 0) - Number(b.index ?? 0)).flatMap((page) => {
    const info = record3(Array.isArray(page.imageinfo) ? page.imageinfo[0] : undefined);
    const mime = typeof info.mime === "string" ? info.mime : "";
    const width = Number(info.width);
    const height = Number(info.height);
    const url = https(info.thumburl) ?? https(info.url);
    const sourceUrl = https(info.descriptionurl);
    if (url === null || sourceUrl === null || !Number.isFinite(width) || !Number.isFinite(height))
      return [];
    if (width < MIN_WIDTH || height < MIN_WIDTH * 0.5)
      return [];
    if (mime !== "image/jpeg" && mime !== "image/png" && mime !== "image/webp")
      return [];
    const fields = record3(info.extmetadata);
    const fileTitle = typeof page.title === "string" ? page.title.replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "") : "";
    const thumbWidth = Number(info.thumbwidth);
    const thumbHeight = Number(info.thumbheight);
    const scaled = Number.isFinite(thumbWidth) && Number.isFinite(thumbHeight) && thumbWidth > 0;
    return [
      {
        mime,
        url,
        width: scaled ? thumbWidth : width,
        height: scaled ? thumbHeight : height,
        title: (metadata(fields, "ObjectName") || fileTitle).slice(0, 200),
        creator: (metadata(fields, "Artist") || "Unknown author").slice(0, 120),
        license: metadata(fields, "LicenseShortName") || "See source page",
        licenseUrl: https(record3(fields.LicenseUrl).value),
        sourceUrl
      }
    ];
  });
  const chosen = candidates.find((candidate) => candidate.mime === "image/jpeg") ?? candidates[0];
  if (chosen === undefined)
    return null;
  const { mime: _mime, ...image } = chosen;
  return image;
}

// src/host/geocode.ts
function readLocated(value) {
  if (typeof value !== "object" || value === null)
    return null;
  const record = value;
  if (typeof record.lat !== "number" || typeof record.lng !== "number")
    return null;
  if (!Number.isFinite(record.lat) || !Number.isFinite(record.lng))
    return null;
  if (Math.abs(record.lat) > 90 || Math.abs(record.lng) > 180)
    return null;
  return { lat: record.lat, lng: record.lng };
}
var API2 = "https://photon.komoot.io/api/";
function geocodeUrl(name, near) {
  const params = new URLSearchParams({ q: name, limit: "1" });
  if (near !== null) {
    params.set("lat", near.lat.toFixed(3));
    params.set("lon", near.lng.toFixed(3));
    params.set("zoom", "8");
    params.set("location_bias_scale", "0.3");
  }
  return `${API2}?${params}`;
}
function pickLocation(response) {
  if (typeof response !== "object" || response === null)
    return null;
  const features = response.features;
  if (!Array.isArray(features) || features.length === 0)
    return null;
  const first = features[0];
  if (typeof first !== "object" || first === null)
    return null;
  const geometry = first.geometry;
  if (typeof geometry !== "object" || geometry === null)
    return null;
  const coordinates = geometry.coordinates;
  if (!Array.isArray(coordinates) || coordinates.length < 2)
    return null;
  const lng = coordinates[0];
  const lat = coordinates[1];
  if (typeof lat !== "number" || typeof lng !== "number")
    return null;
  return Math.abs(lat) > 90 || Math.abs(lng) > 180 ? null : { lat, lng };
}

// src/host/image.ts
function startsWith(body, bytes, at = 0) {
  return body.length >= at + bytes.length && bytes.every((byte, index) => body[at + index] === byte);
}
function ascii(text) {
  return [...text].map((char) => char.charCodeAt(0));
}
var SVG_START = /^(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>/]/i;
function sniffImage(body) {
  if (startsWith(body, [137, 80, 78, 71, 13, 10, 26, 10]))
    return "image/png";
  if (startsWith(body, [255, 216, 255]))
    return "image/jpeg";
  if (startsWith(body, ascii("GIF87a")) || startsWith(body, ascii("GIF89a")))
    return "image/gif";
  if (startsWith(body, ascii("RIFF")) && startsWith(body, ascii("WEBP"), 8))
    return "image/webp";
  if (startsWith(body, ascii("ftyp"), 4) && (startsWith(body, ascii("avif"), 8) || startsWith(body, ascii("avis"), 8))) {
    return "image/avif";
  }
  const head = new TextDecoder("utf-8", { fatal: false }).decode(body.subarray(0, 4096)).replace(/^\uFEFF/, "").trimStart();
  return SVG_START.test(head) ? "image/svg+xml" : null;
}
function declaresImage(contentType) {
  return contentType !== undefined && /^image\/[a-z0-9.+-]+\s*(;|$)/i.test(contentType.trim());
}

// src/host/net.ts
import { lookup as dnsLookup } from "node:dns";
import { Agent, request } from "node:https";
import { isIP as isIP2 } from "node:net";
import { brotliDecompressSync, gunzipSync, inflateSync } from "node:zlib";

// src/host/address.ts
import { BlockList, isIP } from "node:net";
var PRIVATE_V4 = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4]
];
var SPECIAL_V6 = [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20]
];
var privateV4 = new BlockList;
for (const [network, prefix] of PRIVATE_V4)
  privateV4.addSubnet(network, prefix, "ipv4");
var globalV6 = new BlockList;
globalV6.addSubnet("2000::", 3, "ipv6");
var specialV6 = new BlockList;
for (const [network, prefix] of SPECIAL_V6)
  specialV6.addSubnet(network, prefix, "ipv6");
function isPublicAddress(address) {
  const bare = address.startsWith("[") && address.endsWith("]") ? address.slice(1, -1) : address;
  if (bare.includes("%"))
    return false;
  switch (isIP(bare)) {
    case 4:
      return !privateV4.check(bare, "ipv4");
    case 6:
      return globalV6.check(bare, "ipv6") && !specialV6.check(bare, "ipv6");
    default:
      return false;
  }
}

// src/host/net.ts
var USER_AGENT = "dsh-genui/0.1 (Inline UI plugin for DeepSeek Harness)";
var MAX_REDIRECTS = 5;
var IDLE_MS = 8000;

class Refused extends Error {
}
var publicLookup = (hostname, options, callback) => {
  dnsLookup(hostname, { all: true, verbatim: true }, (error, addresses) => {
    if (error) {
      callback(error);
      return;
    }
    if (addresses.length === 0 || addresses.some((entry) => !isPublicAddress(entry.address))) {
      callback(new Refused(`${hostname} is not on the public internet`));
      return;
    }
    if (options.all)
      callback(null, addresses);
    else
      callback(null, addresses[0].address, addresses[0].family);
  });
};
var agent = new Agent({ keepAlive: true, maxSockets: 6, lookup: publicLookup });
function refusal(url) {
  if (url.protocol !== "https:")
    return "only https links can be fetched";
  if (url.username !== "" || url.password !== "")
    return "links with credentials can't be fetched";
  if (url.port !== "")
    return "only the standard https port is allowed";
  const host = url.hostname.startsWith("[") ? url.hostname.slice(1, -1) : url.hostname;
  if (host === "")
    return "the link has no host";
  if (isIP2(host) !== 0 && !isPublicAddress(host))
    return `${host} is not on the public internet`;
  return null;
}
function failure2(cause, deadline) {
  if (deadline.aborted)
    return "the request timed out";
  if (cause instanceof Refused)
    return cause.message;
  const code = typeof cause === "object" && cause !== null && "code" in cause ? String(cause.code) : "";
  if (code === "ENOTFOUND" || code === "EAI_AGAIN")
    return "the host could not be found";
  if (code === "ECONNREFUSED" || code === "ECONNRESET" || code === "EHOSTUNREACH")
    return "the host could not be reached";
  if (code.startsWith("ERR_TLS") || code.includes("CERT"))
    return "the host's certificate was not accepted";
  return cause instanceof Error ? cause.message : String(cause);
}
function decode2(body, encoding, maxBytes) {
  const options = { maxOutputLength: maxBytes };
  switch ((encoding ?? "identity").trim().toLowerCase()) {
    case "identity":
    case "":
      return body;
    case "gzip":
    case "x-gzip":
      return gunzipSync(body, options);
    case "deflate":
      return inflateSync(body, options);
    case "br":
      return brotliDecompressSync(body, options);
    default:
      throw new Error(`unsupported content encoding ${encoding}`);
  }
}
function hop(url, options, deadline) {
  return new Promise((resolve) => {
    let settled = false;
    const settle = (result) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };
    const req = request(url.href, {
      method: "GET",
      agent,
      lookup: publicLookup,
      signal: deadline,
      timeout: IDLE_MS,
      headers: {
        "user-agent": USER_AGENT,
        accept: options.accept,
        "accept-encoding": "identity",
        ...options.headers
      }
    }, (res) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && status !== 304) {
        res.resume();
        settle({ kind: "redirect", location: res.headers.location });
        return;
      }
      if (status !== 200 && status !== 304) {
        res.resume();
        settle({ kind: "failed", error: `the server answered ${status}` });
        return;
      }
      const declared = Number(res.headers["content-length"]);
      const tooLarge = `the response is over the ${Math.round(options.maxBytes / 1024 / 1024)} MB limit`;
      if (Number.isFinite(declared) && declared > options.maxBytes) {
        res.destroy();
        settle({ kind: "failed", error: tooLarge });
        return;
      }
      const chunks = [];
      let size = 0;
      res.on("data", (chunk) => {
        size += chunk.length;
        if (size > options.maxBytes) {
          res.destroy();
          settle({ kind: "failed", error: tooLarge });
        } else {
          chunks.push(chunk);
        }
      });
      res.on("end", () => {
        try {
          const body = decode2(Buffer.concat(chunks), res.headers["content-encoding"], options.maxBytes);
          settle({ kind: "done", status: status === 304 ? 304 : 200, headers: res.headers, body });
        } catch (cause) {
          settle({ kind: "failed", error: failure2(cause, deadline) });
        }
      });
      res.on("error", (cause) => settle({ kind: "failed", error: failure2(cause, deadline) }));
      res.on("close", () => settle({ kind: "failed", error: "the connection closed early" }));
    });
    req.on("timeout", () => req.destroy(new Error("the host stopped responding")));
    req.on("error", (cause) => settle({ kind: "failed", error: failure2(cause, deadline) }));
    req.end();
  });
}
async function safeGet(input, options) {
  let url;
  try {
    url = new URL(input);
  } catch {
    return { ok: false, error: "the link is not a valid URL" };
  }
  const controller = new AbortController;
  const timer = setTimeout(() => controller.abort(), options.timeoutMs);
  const deadline = controller.signal;
  try {
    for (let redirects = 0;redirects <= MAX_REDIRECTS; redirects += 1) {
      const refused = refusal(url);
      if (refused !== null)
        return { ok: false, error: refused };
      const result = await hop(url, options, deadline);
      if (result.kind === "failed")
        return { ok: false, error: result.error };
      if (result.kind === "done") {
        return { ok: true, status: result.status, url: url.href, headers: result.headers, body: result.body };
      }
      if (result.location === undefined)
        return { ok: false, error: "a redirect had no destination" };
      try {
        url = new URL(result.location, url);
      } catch {
        return { ok: false, error: "a redirect pointed at an invalid URL" };
      }
    }
    return { ok: false, error: "too many redirects" };
  } finally {
    clearTimeout(timer);
  }
}

// src/host/lookups.ts
var MAX_REMOTE_IMAGE_BYTES = 5 * 1024 * 1024;
var CACHE_BYTES = 64 * 1024 * 1024;
var DAY_MS2 = 86400000;
var TILE_TTL_MS = 7 * DAY_MS2;
var IMAGE_TTL_MS = 7 * DAY_MS2;
var FOUND_TTL_MS = 30 * DAY_MS2;
var MISS_TTL_MS = DAY_MS2;
var GEOCODE_SPACING_MS = 1100;
var MAX_TILE_ZOOM = 19;
var OFF = {
  ok: false,
  off: true,
  error: "Web lookups are off in the Inline UI plugin settings"
};
function limiter(max) {
  let active = 0;
  const waiting = [];
  return async (task) => {
    if (active >= max)
      await new Promise((resolve) => waiting.push(resolve));
    active += 1;
    try {
      return await task();
    } finally {
      active -= 1;
      waiting.shift()?.();
    }
  };
}
function dataUrl(mime, body) {
  return `data:${mime};base64,${body.toString("base64")}`;
}
function parseJson(body) {
  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    return;
  }
}
function metaOf(entry) {
  const meta = parseJson(Buffer.from(entry.meta, "utf8"));
  return typeof meta === "object" && meta !== null && !Array.isArray(meta) ? Object.fromEntries(Object.entries(meta)) : {};
}
function normalize(text) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}
function createWebLookups(settings) {
  const isEnabled = async () => settings.get().webLookups;
  const isOnSync = () => settings.get().webLookups;
  const cache = new WebCache(CACHE_BYTES);
  const inFlight = new Map;
  function once(key, task) {
    const running = inFlight.get(key);
    if (running !== undefined)
      return running;
    const started = task().finally(() => inFlight.delete(key));
    inFlight.set(key, started);
    return started;
  }
  function cached(key) {
    try {
      return cache.get(key);
    } catch {
      return null;
    }
  }
  function store(write) {
    try {
      write();
    } catch {}
  }
  const images = limiter(4);
  const tiles = limiter(2);
  const api = limiter(2);
  let nextGeocodeAt = 0;
  const imageRequest = {
    accept: "image/avif,image/webp,image/png,image/jpeg,image/gif,image/svg+xml;q=0.8",
    maxBytes: MAX_REMOTE_IMAGE_BYTES,
    timeoutMs: 20000
  };
  const jsonRequest = {
    accept: "application/json",
    maxBytes: 2 * 1024 * 1024,
    timeoutMs: 15000
  };
  async function image(input) {
    if (!await isEnabled())
      return OFF;
    let url;
    try {
      url = new URL(input).href;
    } catch {
      return { ok: false, error: "not a valid URL" };
    }
    const key = `img:${url}`;
    return once(key, async () => {
      const hit = cached(key);
      const hitMime = hit === null ? null : metaOf(hit).mime;
      if (hit !== null && !hit.expired && typeof hitMime === "string") {
        return { ok: true, dataUrl: dataUrl(hitMime, hit.body) };
      }
      const fetched = await images(() => safeGet(url, imageRequest));
      if (!fetched.ok) {
        return hit !== null && typeof hitMime === "string" ? { ok: true, dataUrl: dataUrl(hitMime, hit.body) } : fetched;
      }
      const mime = sniffImage(fetched.body);
      if (mime === null || !declaresImage(fetched.headers["content-type"])) {
        return { ok: false, error: "the link is not a png, jpeg, gif, webp, avif or svg image" };
      }
      store(() => cache.put(key, fetched.body, JSON.stringify({ mime }), IMAGE_TTL_MS));
      return { ok: true, dataUrl: dataUrl(mime, fetched.body) };
    });
  }
  async function search(query) {
    if (!await isEnabled())
      return OFF;
    const normalized = normalize(query);
    if (normalized === "")
      return { ok: false, error: "the search is empty" };
    const key = `search:${normalized}`;
    const notFound = { ok: false, error: `no photo found for “${query.trim()}”` };
    return once(key, async () => {
      const hit = cached(key);
      const remembered = hit === null ? null : readFoundImage(metaOf(hit).image);
      if (hit !== null && !hit.expired) {
        return remembered === null ? notFound : { ok: true, image: remembered };
      }
      const fetched = await api(() => safeGet(searchUrl(normalized), jsonRequest));
      if (!fetched.ok)
        return remembered !== null ? { ok: true, image: remembered } : fetched;
      const found = pickImage(parseJson(fetched.body));
      store(() => cache.put(key, Buffer.alloc(0), JSON.stringify({ image: found }), found === null ? MISS_TTL_MS : FOUND_TTL_MS));
      return found === null ? notFound : { ok: true, image: found };
    });
  }
  async function geocode(name, near) {
    if (!await isEnabled())
      return OFF;
    const normalized = normalize(name);
    if (normalized === "")
      return { ok: false, error: "the place has no name" };
    const bias = near === null ? "" : `${near.lat.toFixed(1)},${near.lng.toFixed(1)}`;
    const key = `geo:${normalized}|${bias}`;
    const notFound = { ok: false, error: `couldn't find “${name.trim()}” on the map` };
    return once(key, async () => {
      const hit = cached(key);
      const remembered = hit === null ? null : readLocated(metaOf(hit).place);
      if (hit !== null && !hit.expired) {
        return remembered === null ? notFound : { ok: true, ...remembered };
      }
      const now = Date.now();
      const slot = Math.max(now, nextGeocodeAt);
      nextGeocodeAt = slot + GEOCODE_SPACING_MS;
      if (slot > now)
        await sleep(slot - now);
      const fetched = await safeGet(geocodeUrl(normalized, near), jsonRequest);
      if (!fetched.ok)
        return remembered !== null ? { ok: true, ...remembered } : fetched;
      const found = pickLocation(parseJson(fetched.body));
      store(() => cache.put(key, Buffer.alloc(0), JSON.stringify({ place: found }), found === null ? MISS_TTL_MS : FOUND_TTL_MS));
      return found === null ? notFound : { ok: true, ...found };
    });
  }
  async function tile(z, x, y) {
    if (!await isEnabled())
      return OFF;
    const span = 2 ** z;
    if (![z, x, y].every(Number.isInteger) || z < 0 || z > MAX_TILE_ZOOM || x < 0 || y < 0 || x >= span || y >= span) {
      return { ok: false, error: "no such tile" };
    }
    const key = `tile:${z}/${x}/${y}`;
    return once(key, async () => {
      const hit = cached(key);
      const meta = hit === null ? {} : metaOf(hit);
      if (hit !== null && !hit.expired)
        return { ok: true, dataUrl: dataUrl("image/png", hit.body) };
      const validators = {};
      if (hit !== null && typeof meta.etag === "string")
        validators["if-none-match"] = meta.etag;
      if (hit !== null && typeof meta.lastModified === "string")
        validators["if-modified-since"] = meta.lastModified;
      const fetched = await tiles(() => safeGet(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`, {
        accept: "image/png",
        maxBytes: 1024 * 1024,
        timeoutMs: 15000,
        headers: validators
      }));
      if (!fetched.ok)
        return hit !== null ? { ok: true, dataUrl: dataUrl("image/png", hit.body) } : fetched;
      if (fetched.status === 304 && hit !== null) {
        store(() => cache.renew(key, hit.meta, TILE_TTL_MS));
        return { ok: true, dataUrl: dataUrl("image/png", hit.body) };
      }
      if (sniffImage(fetched.body) !== "image/png") {
        return { ok: false, error: "the tile server sent something other than a png" };
      }
      const etag = fetched.headers.etag;
      const lastModified = fetched.headers["last-modified"];
      store(() => cache.put(key, fetched.body, JSON.stringify({ etag, lastModified }), TILE_TTL_MS));
      return { ok: true, dataUrl: dataUrl("image/png", fetched.body) };
    });
  }
  async function findImage(query) {
    const found = await search(query);
    return found.ok ? found.image : null;
  }
  return { image, search, geocode, tile, isOn: isOnSync, findImage };
}

// src/host/settings.ts
import os2 from "node:os";
import path3 from "node:path";
var DEFAULTS = {
  autoInstructions: true,
  webLookups: true,
  extraFolders: []
};
var NAMESPACE = "dsh-genui";
function readSettings(ctx) {
  let current = DEFAULTS;
  const service = ctx.get("settings");
  if (service?.get !== undefined) {
    try {
      current = normalize2(service.get(NAMESPACE));
    } catch {
      current = DEFAULTS;
    }
  }
  if (service?.watch !== undefined) {
    ctx.effect(() => service.watch?.(NAMESPACE, (value) => {
      current = normalize2(value);
    }), "inline-ui: settings watch");
  }
  return {
    get: () => current,
    update(patch) {
      current = normalize2({ ...current, ...patch });
      try {
        service?.set?.(NAMESPACE, current);
      } catch {}
    }
  };
}
function normalize2(value) {
  if (typeof value !== "object" || value === null)
    return DEFAULTS;
  const record = value;
  return {
    autoInstructions: typeof record.autoInstructions === "boolean" ? record.autoInstructions : DEFAULTS.autoInstructions,
    webLookups: typeof record.webLookups === "boolean" ? record.webLookups : DEFAULTS.webLookups,
    extraFolders: Array.isArray(record.extraFolders) ? record.extraFolders.filter((entry) => typeof entry === "string").map(expandHome).filter((folder) => path3.isAbsolute(folder)) : DEFAULTS.extraFolders
  };
}
function expandHome(requested) {
  if (requested === "~")
    return os2.homedir();
  if (requested.startsWith("~/"))
    return path3.join(os2.homedir(), requested.slice(1));
  return requested;
}

// src/host/tool.ts
function asCheckResult(value) {
  if (typeof value !== "object" || value === null)
    return { ok: false, report: "the check returned nothing" };
  const record = value;
  return {
    ok: record.ok === true,
    report: typeof record.report === "string" ? record.report : ""
  };
}
function renderUiTool(options) {
  return {
    name: "render_ui",
    description: "Check an Inline UI spec before writing it in a reply. Returns the diagnostics that a ```ui block would show, or confirms the spec compiles and every file it loads can be read. Use it when a card is complex; a simple card can be written directly.",
    parameters: {
      type: "object",
      properties: {
        spec: {
          type: "string",
          description: "The spec body, without the ```ui fence."
        },
        reference: {
          type: "boolean",
          description: "Return the component reference instead of checking a spec."
        }
      },
      additionalProperties: false
    },
    output: {
      schema: {
        type: "object",
        properties: {
          ok: { type: "boolean" },
          report: { type: "string" }
        },
        required: ["ok", "report"],
        additionalProperties: false
      },
      render: (_args, value) => {
        const result = asCheckResult(value);
        return [{ type: "text", text: `${result.ok ? "OK" : "Fix needed"}
${result.report}` }];
      }
    },
    async execute(args) {
      const input = args ?? {};
      if (input.reference === true)
        return { ok: true, report: options.reference() };
      if (typeof input.spec !== "string" || input.spec.trim() === "") {
        return { ok: false, report: "spec is required: pass the body of the ```ui block" };
      }
      return await options.check(input.spec);
    }
  };
}

// src/host/index.ts
var SECTION = "inline-ui";
var HERE = path4.dirname(fileURLToPath(import.meta.url));
var GALLERY_DIR = path4.join(HERE, "gallery");
var MAX_ARGS_CHARS = 256 * 1024;
var inject = ["tools", "systemPrompt", "webServer", "agents"];
function apply(raw) {
  const ctx = raw;
  const settings = readSettings(ctx);
  const gallery = createGalleryReader(GALLERY_DIR);
  const web = createWebLookups(settings);
  const workspaceOf = (sessionId) => {
    if (sessionId === null)
      return null;
    const agent = ctx.agents.get(sessionId);
    const cwd = agent?.session.header.cwd;
    return typeof cwd === "string" && cwd !== "" ? cwd : null;
  };
  const data = createDataReader(settings, workspaceOf, GALLERY_DIR);
  const project = createProjectReader(workspaceOf);
  const reference = () => {
    const current = settings.get();
    return buildFullInstructions(current.webLookups, current.extraFolders, {
      scratch: scratchDirOf()
    });
  };
  ctx.systemPrompt.section({
    name: SECTION,
    order: 640,
    text: () => settings.get().autoInstructions ? reference() : ""
  });
  ctx.tools.register(renderUiTool({
    check: async (spec) => await checkSpec(spec, data.loader, web.findImage, project.reader),
    reference
  }));
  ctx.effect(() => ctx.webServer.register({
    kind: "exact",
    path: "/api/dsh-genui",
    async resource(request) {
      const url = new URL(request.url);
      const operation = url.searchParams.get("operation");
      if (operation === null || operation === "")
        return json({ error: "operation is required" }, 400);
      const sessionId = url.searchParams.get("sessionId");
      const rawArgs = url.searchParams.get("args");
      let args = {};
      if (rawArgs !== null) {
        if (rawArgs.length > MAX_ARGS_CHARS)
          return json({ error: "arguments are too large" }, 413);
        try {
          const parsed = JSON.parse(rawArgs);
          if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
            return json({ error: "arguments must be an object" }, 400);
          }
          args = parsed;
        } catch {
          return json({ error: "arguments are not valid JSON" }, 400);
        }
      }
      try {
        return json(await dispatch({ operation, sessionId, args }, {
          gallery,
          web,
          data,
          project,
          settings
        }));
      } catch (cause) {
        return json({ error: cause instanceof Error ? cause.message : String(cause) }, 500);
      }
    }
  }), "inline-ui: host route");
}
async function dispatch(body, context) {
  const args = body.args ?? {};
  const sessionId = typeof body.sessionId === "string" ? body.sessionId : null;
  switch (body.operation) {
    case "loadData":
      return await context.data.read(sessionId, text(args.path), args.raw === true);
    case "loadImage":
      return await context.data.image(sessionId, text(args.path));
    case "loadAudio":
      return await context.data.audio(sessionId, text(args.path));
    case "galleryList":
      return { names: await context.gallery.list() };
    case "galleryGet":
      return { source: await context.gallery.read(text(args.name)) };
    case "galleryData":
      return await context.gallery.data(text(args.path), args.raw === true);
    case "galleryImage":
      return await context.gallery.image(text(args.path));
    case "galleryAudio":
      return await context.gallery.audio(text(args.path));
    case "webImage":
      return await context.web.image(text(args.url));
    case "webSearch":
      return await context.web.search(text(args.query));
    case "webGeocode":
      return await context.web.geocode(text(args.name), located(args.near));
    case "webTile":
      return await context.web.tile(number(args.z), number(args.x), number(args.y));
    case "projectChanges":
      return await context.project.changes(sessionId, optionalText(args.target), stringList(args.paths));
    case "projectPatches":
      return await context.project.patches(sessionId, optionalText(args.target), stringList(args.paths));
    case "projectCommits":
      return await context.project.commits(sessionId);
    case "projectPullRequest":
      return await context.project.pullRequest(sessionId);
    case "projectThreads":
      return await context.project.threads(sessionId, stringList(args.ids));
    case "projectEnvironments":
      return await context.project.environments(sessionId);
    case "projectEnvironment":
      return await context.project.environment(sessionId, text(args.environmentId));
    case "checkSpec":
      return await checkSpec(text(args.spec), context.data.loader, context.web.findImage, context.project.reader);
    default:
      throw new Error(`unknown operation "${String(body.operation)}"`);
  }
}
function text(value) {
  if (typeof value !== "string" || value === "")
    throw new Error("a required text argument is missing");
  return value;
}
function optionalText(value) {
  return typeof value === "string" && value !== "" ? value : null;
}
function number(value) {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new Error("a required number argument is missing");
  return value;
}
function stringList(value) {
  if (!Array.isArray(value))
    return null;
  return value.filter((entry) => typeof entry === "string");
}
function located(value) {
  if (typeof value !== "object" || value === null)
    return null;
  const record = value;
  if (typeof record.lat !== "number" || typeof record.lng !== "number")
    return null;
  return { lat: record.lat, lng: record.lng };
}
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" }
  });
}
export {
  apply,
  inject
};
