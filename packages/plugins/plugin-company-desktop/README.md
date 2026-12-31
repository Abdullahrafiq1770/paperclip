# Company Desktop

A Paperclip plugin that shows the whole company as a desktop: a menu bar, widgets, windows that you can move, and a dock. On a phone it becomes a home screen with apps.

It only reads data. To approve or change something, select it and Paperclip opens that item.

## What it shows

| App | Source |
| --- | --- |
| Needs you | Pending approvals, tasks assigned to a person, and agents with an error |
| Pickups, Leads, Drop-offs | Tasks in the project with that name, in columns by stage |
| Team | Agents, what each one is working on, and whether it is paused |
| Tasks | Open tasks, and tasks finished in the last 7 days |
| Budget | AI spending this month, in total and by agent |
| Activity | The latest entries in the activity log |

Data refreshes every 10 seconds while the page is visible. If a source fails, the last good data stays on screen and the menu bar names the source.

## How boards read tasks

Agents write `- Key: value` lines at the top of a task description. The boards read `Stage`, `City and state`, `Pickup date` and `Next step`. A task without a known stage goes in the first column with a note. A finished task goes in the closing column even if its stage line is old. Drop-offs appears only when that project exists.

Approval titles that start with `Email:`, `Quote:` or `Spend:` get that label.

## Install

From the repository root, on the machine that runs Paperclip:

```sh
pnpm install
pnpm --filter @paperclipai/plugin-company-desktop build
pnpm paperclipai plugin install ./packages/plugins/plugin-company-desktop
```

Then select **Desktop** in the top bar, or open `/<company prefix>/desktop`.

The plugin settings hold the pickup target. The default is 50 pickups in the last 90 days.

## Preview without a server

```sh
pnpm --filter @paperclipai/plugin-company-desktop build:preview
```

This writes `dist/preview.html`, one file with sample data.
