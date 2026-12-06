# Inline UI

Agents answer with interactive cards drawn inside the Chat transcript: charts,
diagrams, maps, plans, tables, and forms. A card recomputes locally, so moving a
slider costs no model call, and a button sends the user's choice back as their
next message.

## How a card appears

The model writes a fenced `ui` block after a plain answer sentence:

````
```ui
Card("Deploy plan", [
  Steps([
    {title: "Build", status: "done"},
    {title: "Migrate", status: "current"},
    {title: "Verify", status: "blocked"}
  ]),
  Button("Start the migration", Send("Start the migration"), variant: "primary")
])
```
````

Chat draws a card with the steps and one button. While the reply streams, the
card shows that it is being built; when the reply settles, the card is compiled
and drawn. A spec that does not compile shows the diagnostics with the source
one click away, so the model can fix it.

An `app` block runs a self-contained HTML page in a sandbox that allows scripts
and blocks network access.

## What a spec can read

A spec may name a file: `Load("report.json")`, `Snippet("src/app.ts", 10, 40)`,
`Image("shot.png")`. Reads are confined to:

- the Session's working directory;
- the Session's scratch directory under the system temp folder;
- the system temp folder;
- any folder added in this plugin's settings.

Containment is checked on resolved paths, so a symlink cannot escape a root. A
refused read reports why, and the card shows the reason.

Three components read the repository instead of a file:

| Component | Reads |
|---|---|
| `Changes(target, paths)` | files this branch changed, with line counts and diffs |
| `Commits(limit)` | commits since the default branch |
| `PullRequest()` | the branch's pull request, its checks, and its review state |

These need a git checkout in the Session's working directory. A Session without
one shows a worked example, so a spec stays legible.

## Web lookups

`ImageSearch`, `Map`, and `Gallery` with a `query` reach the web. Photo search
uses Wikimedia Commons, geocoding uses Photon, and map tiles come from
OpenStreetMap. Every request goes to a public address: the address is checked
inside the connection's own DNS lookup, so the address that was checked is the
address connected to, and every redirect hop is checked again.

Turning web lookups off in settings stops every outbound request; the affected
components then report that lookups are off.

## Settings

| Setting | Default | Effect |
|---|---|---|
| Teach new sessions the language | on | Adds the component reference to a new session's system prompt |
| Allow web lookups | on | Permits photo search, geocoding, and map tiles |
| Extra folders | empty | Absolute folders, besides the workspace, that a spec may read |

## Limits

- A card's `$state` is stored in the browser, so two people see their own values.
- `Threads()` and `Environments()` report that the Harness does not publish the
  delegation tree or the workspace list to plugins, rather than inventing rows.
- A file larger than its component's limit is refused with the size and the
  limit, so the model can narrow the request.
