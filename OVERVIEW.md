Multi-Row Tabs wraps Paseo's top workspace tab bar into multiple rows—similar to VS Code's `workbench.editor.wrapTabs`—so open agent, terminal, and file tabs stay readable instead of shrinking into narrow chips or requiring horizontal scrolling.

## What it does

- **Multi-row wrapping**: Turns the single-row horizontal tab strip into a wrapping flex layout while keeping native Paseo themes, active tab highlights, status dots, hover close buttons, and top-right split/maximize controls intact.
- **Readable tab widths**: Overrides the minimum compressed tab width so titles remain legible even with a dozen or more open agents.
- **Bounded height**: Caps the visible number of tab rows (2, 3, 4, 6, or unlimited) and scrolls vertically inside the tab area when exceeded, keeping chat space clear.
- **Quick toggle**: Includes a **Toggle Multi-Row Tabs** action in the Command Center for instant switching between single-row and multi-row layouts.

## Configuration

Open **Settings → Plugins → Multi-Row Tabs** to adjust:

- **Enable Multi-Row Tabs** (default: on)
- **Max visible rows** (`2`, `3`, `4`, `6`, or `unlimited`; default: `4`)
- **Tab density** (`compact` 24px or `normal` 28px; default: `compact`)
- **Minimum tab width** (`100`–`210 px`; default: `150 px`)
- **Maximum tab width** (`180`–`320 px` or `auto`; default: `260 px`)
- **Fill row width** (stretch tabs evenly across each row vs. fit to title width; default: off)
- **Wrap Explorer tabs** (optionally apply wrapping to the right-side Explorer sidebar; default: off)

Settings are stored on the Paseo host via Paseo's plugin settings API and apply immediately without restarting.

## Limitations

- **Desktop and Web only**: Applies CSS rules in Paseo Desktop and Web apps. Mobile (iOS and Android) layouts are left unchanged.
- **Relies on Paseo DOM test IDs**: Targets Paseo's workspace tab bar elements (`workspace-tabs-row`, `workspace-tabs-scroll`, `workspace-tab-*`). A future Paseo release that renames those attributes may require a plugin update.
- **No external access**: Performs no network requests, filesystem access, or subprocess execution.
