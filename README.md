# Inline UI for DeepSeek Harness

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[English](README.md) · [中文](README.zh.md)

dsh-genui — a DeepSeek Harness plugin. Agents answer with charts, diagrams,
maps, plans, and forms drawn inside the Chat transcript, not pasted as Markdown
tables.

A model writes a fenced `ui` block in its reply:

````
```ui
$seats = 12
$plan = "Pro"
price = $plan == "Pro" ? 29 : 12
Card("Estimate", [
  Row([Choice($plan, ["Basic", "Pro"]), Slider($seats, 1, 50, label: "Seats")]),
  Metric("Total", "$" + fmt(price * $seats)),
  Button("Choose " + $plan, Send("Choose " + $plan + " with " + $seats + " seats"), variant: "primary")
])
```
````

The reply shows a card with a plan switch, a seat slider, and a live total.
Moving the slider recomputes the total in place with no further model call.
Pressing the button sends the choice as the user's next message.

An `app` block instead runs a self-contained HTML page in a sandbox with no
network access.

## Credits and provenance

This plugin is a port of [anh-chu/paseo-plugin-genui](https://github.com/anh-chu/paseo-plugin-genui)
(the "Generative UI" plugin for [Paseo](https://github.com/getpaseo/paseo),
Apache-2.0 — see [its license](https://github.com/anh-chu/paseo-plugin-genui/blob/main/LICENSE)).
The component language, the 88-component catalog, the gallery examples, and the
fence/gallery/render architecture originate there; this repository adapts them
to the DeepSeek Harness plugin API — the Host half (`src/host/`, Harness
system-prompt section, HTTP route, `render_ui` tool), the DOM port of the React
Native primitives (`src/dom/`), and the Harness slot registrations
(`src/client.tsx`) are written for this host. All credit for the original
design and examples belongs to the upstream author.

## Read the manual

`docs/MANUAL.md` covers the architecture, the spec language, every component
group, the security boundary, and how to feed the order board from an MCP tool.

## What ships

- **88 components in 10 groups** — layout, content, data, media, inputs,
  widgets, project, dev, manage, and evidence.
- **176 worked examples** in the gallery, each drawn live from its bundled spec.
- **Confined file reads** — `Load(path)`, `Snippet(path, from, to)`, and
  `Image(path)` read only the Session's working directory, its scratch
  directory, the system temp folder, and folders you add in settings.
- **Repository state** — `Changes()`, `Commits()`, and `PullRequest()` read the
  Session's checkout with git and `gh`, so the numbers come from the repository.
- **A checked spec** — the `render_ui` tool compiles a spec and reports its
  diagnostics before the reply ships.

## Install

Clone the repo, then add the checkout directory in **Plugins → Add plugin**
(or install it as a profile dependency: `dsh plugin --profile <name> add
<path-to-checkout>`). The Host half and the browser half load together; a new
session picks up the component reference.

To build from source, run `bun install` then `npm run build` (the build needs
[bun](https://bun.sh) on `PATH`); `npm run typecheck` runs `tsc --noEmit`.

## Where it appears

- **In Chat** — a `ui` or `app` fence in any reply becomes a card or a page.
- **In the sidebar** — the Inline UI entry opens the gallery, with a browser and
  a playground.

## Limits

- A card's `$state` is stored per browser, so two people see their own values.
- `Changes()`, `Commits()`, and `PullRequest()` need a git checkout in the
  Session's working directory; a Session without one shows a worked example.
- Web lookups (photo search, geocoding, map tiles) can be turned off in settings,
  which also stops every outbound request.
