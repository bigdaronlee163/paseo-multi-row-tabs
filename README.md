# Multi-Row Tabs for Paseo

![Multi-Row Tabs preview](assets/preview.png)

VS Code-style multi-row wrapping workspace tabs (`workbench.editor.wrapTabs`) for Paseo Desktop and Web.

## Features

- Wraps top workspace tabs into multiple rows so open Agent, Terminal, and File tabs stay readable without shrinking into narrow chips or requiring horizontal scrolling.
- Preserves native Paseo themes, active tab highlighting, status indicators, hover close buttons, drag-and-drop handles, and top-right split/maximize controls.
- Configurable in **Settings → Plugins → Multi-Row Tabs**:
  - Enable / disable toggle (also available via Command Center: **Toggle Multi-Row Tabs**)
  - Minimum tab width (`100` / `120` / `150` / `180` / `210 px`)
  - Maximum tab width (`180` / `220` / `260` / `320 px` / `auto`)
  - Max visible rows before vertical scrolling (`2` / `3` / `4` / `6` / `unlimited`)
  - Density (`compact` 24px or `normal` 28px)
  - Equal-width row fill (`fillRowWidth`)
  - Optional wrapping for the right Explorer sidebar (`wrapExplorerTabs`)

## Install

Requires Paseo `0.18.0` or later with plugins enabled on your host.

```sh
paseo plugin add git:bigdaronlee163/paseo-multi-row-tabs
```

See [OVERVIEW.md](OVERVIEW.md) ([简体中文](OVERVIEW.zh-CN.md)) for configuration and limitations.

## License

MIT
