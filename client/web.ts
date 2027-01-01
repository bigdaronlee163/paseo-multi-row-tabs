import { settingsRpc } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { Platform } from "react-native";
import {
  DEFAULT_MULTI_ROW_TABS_SETTINGS,
  MULTI_ROW_TABS_SETTINGS,
  MULTI_ROW_TABS_SETTINGS_SCHEMA,
  type MultiRowTabsSettings,
} from "../shared/settings";

// Typechecks without the DOM library. Declare only what this module uses.
interface StyleElement {
  id: string;
  textContent: string | null;
  remove(): void;
  setAttribute(name: string, value: string): void;
}
declare const document:
  | {
      head?: { appendChild(node: StyleElement): unknown } | null;
      createElement(tag: "style"): StyleElement;
      getElementById(id: string): StyleElement | null;
    }
  | undefined;

const STYLE_ATTR = "data-paseo-multi-row-tabs";

type SettingsListener = (settings: MultiRowTabsSettings) => void;

let cachedSettings: MultiRowTabsSettings = { ...DEFAULT_MULTI_ROW_TABS_SETTINGS };
let styleActive = false;
let ownedStyleEl: StyleElement | null = null;
const listeners = new Set<SettingsListener>();

export function getCachedMultiRowTabsSettings(): MultiRowTabsSettings {
  return cachedSettings;
}

export function subscribeMultiRowTabsSettings(listener: SettingsListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function buildMultiRowTabsCss(settings: MultiRowTabsSettings): string {
  if (!settings.enabled) {
    return "";
  }

  const rowScope = settings.wrapExplorerTabs
    ? '[data-testid="workspace-tabs-row"]'
    : '[data-testid="workspace-tabs-row"]:not([data-testid="workspace-explorer-sidebar"] *)';

  const minWidthPx = Number(settings.minTabWidth) || 150;
  const maxWidthCss =
    settings.maxTabWidth === "auto"
      ? "none"
      : `${Math.max(minWidthPx, Number(settings.maxTabWidth) || 260)}px`;

  const isCompact = settings.tabDensity === "compact";
  const tabHeightPx = isCompact ? 24 : 28;
  const rowGapPx = isCompact ? 3 : 4;
  const rowVerticalPadPx = isCompact ? 4 : 5;
  const rowMinHeightPx = isCompact ? 34 : 40;

  let maxScrollHeightRule = "max-height: none !important;\n  overflow-y: visible !important;";
  if (settings.maxRows !== "unlimited") {
    const rows = Math.max(1, Number(settings.maxRows) || 4);
    const maxHeightPx = rows * tabHeightPx + (rows - 1) * rowGapPx + 8;
    maxScrollHeightRule = [
      `max-height: ${maxHeightPx}px !important;`,
      "overflow-y: auto !important;",
      "scrollbar-width: thin;",
    ].join("\n  ");
  }

  const tabChipSelector =
    '[data-testid^="workspace-tab-"][aria-selected]:not([data-testid^="workspace-tab-modified-"]):not([data-testid^="workspace-tab-tooltip-"]):not([data-testid^="workspace-tab-context-"]):not([data-testid^="workspace-tab-menu-"])';

  // Support all Paseo workspace tab-strip DOM trees without version sniffing:
  // 1) Paseo 0.23+ fit-content mode: SortableList itself carries workspace-tabs-scroll (multiple direct children)
  // 2) Paseo 0.18-0.22: ScrollView[workspace-tabs-scroll] > div:only-child (tabsContent) > SortableItem
  // 3) Paseo 0.23+ overflow mode: ScrollView[workspace-tabs-scroll] > div:only-child > div:only-child (SortableList) > SortableRow
  const scrollWrapContainers = [
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:only-child`,
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:only-child > div:only-child:has(> div:not(:only-child))`,
  ].join(",\n");

  const tabItemSelector = [
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:not(:only-child):has(${tabChipSelector})`,
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:only-child > div:not(:only-child):has(${tabChipSelector})`,
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:only-child > div:only-child > div:not(:only-child):has(${tabChipSelector})`,
  ].join(",\n");

  const tabItemInnerWrappers = [
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:not(:only-child):has(${tabChipSelector}) div:has(${tabChipSelector})`,
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:only-child > div:not(:only-child):has(${tabChipSelector}) div:has(${tabChipSelector})`,
    `${rowScope} [data-testid="workspace-tabs-scroll"] > div:only-child > div:only-child > div:not(:only-child):has(${tabChipSelector}) div:has(${tabChipSelector})`,
  ].join(",\n");

  const itemRules = settings.fillRowWidth
    ? `
${tabItemSelector} {
  flex: 1 1 ${minWidthPx}px !important;
  min-width: ${minWidthPx}px !important;
  max-width: ${maxWidthCss} !important;
  box-sizing: border-box !important;
}

${tabItemInnerWrappers} {
  flex: 1 1 auto !important;
  width: 100% !important;
  min-width: 0 !important;
  max-width: 100% !important;
}

${rowScope} ${tabChipSelector} {
  width: 100% !important;
  min-width: 0 !important;
  max-width: 100% !important;
  height: ${tabHeightPx}px !important;
  overflow: hidden !important;
}
`
    : `
${tabItemSelector} {
  flex: 0 1 auto !important;
  width: auto !important;
  min-width: 0 !important;
  max-width: ${maxWidthCss} !important;
}

${rowScope} ${tabChipSelector} {
  width: auto !important;
  min-width: ${minWidthPx}px !important;
  max-width: ${maxWidthCss} !important;
  height: ${tabHeightPx}px !important;
  overflow: hidden !important;
}
`;

  return `
/* Multi-Row Tabs (VS Code wrapTabs style for Paseo desktop/web 0.18-0.23+) */
${rowScope} {
  height: auto !important;
  min-height: ${rowMinHeightPx}px !important;
  align-items: flex-start !important;
  padding-top: ${rowVerticalPadPx}px !important;
  padding-bottom: ${rowVerticalPadPx}px !important;
}

${rowScope} > div:has(> [data-testid="workspace-tabs-scroll"]) {
  height: auto !important;
  align-self: stretch !important;
  overflow: visible !important;
}

${rowScope} [data-testid^="workspace-tabs-scroll-shade"] {
  display: none !important;
}

${rowScope} [data-testid="workspace-tabs-scroll"] {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  align-content: flex-start !important;
  row-gap: ${rowGapPx}px !important;
  column-gap: 0px !important;
  flex: 1 1 auto !important;
  min-width: 0 !important;
  max-width: 100% !important;
  height: auto !important;
  overflow-x: hidden !important;
  ${maxScrollHeightRule}
}

${rowScope} [data-testid="workspace-tabs-scroll"]::-webkit-scrollbar {
  width: 6px;
}

${rowScope} [data-testid="workspace-tabs-scroll"]::-webkit-scrollbar-track {
  background: transparent;
}

${rowScope} [data-testid="workspace-tabs-scroll"]::-webkit-scrollbar-thumb {
  background: rgba(128, 128, 128, 0.35);
  border-radius: 3px;
}

${scrollWrapContainers} {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  align-content: flex-start !important;
  row-gap: ${rowGapPx}px !important;
  column-gap: 0px !important;
  width: 100% !important;
  min-width: 0 !important;
  max-width: 100% !important;
  height: auto !important;
  box-sizing: border-box !important;
}
${itemRules}
`;
}

function applyStyleElement(settings: MultiRowTabsSettings): void {
  if (!styleActive || Platform.OS !== "web" || typeof document === "undefined" || !document.head) {
    return;
  }

  const css = buildMultiRowTabsCss(settings);
  if (!css) {
    ownedStyleEl?.remove();
    ownedStyleEl = null;
    return;
  }

  if (ownedStyleEl) {
    if (ownedStyleEl.textContent !== css) {
      ownedStyleEl.textContent = css;
    }
    return;
  }

  const style = document.createElement("style");
  style.setAttribute(STYLE_ATTR, "1");
  style.textContent = css;
  document.head.appendChild(style);
  ownedStyleEl = style;
}

export function updateCachedMultiRowTabsSettings(patch: Partial<MultiRowTabsSettings>): void {
  const next: MultiRowTabsSettings = {
    enabled: patch.enabled ?? cachedSettings.enabled,
    minTabWidth: patch.minTabWidth ?? cachedSettings.minTabWidth,
    maxTabWidth: patch.maxTabWidth ?? cachedSettings.maxTabWidth,
    maxRows: patch.maxRows ?? cachedSettings.maxRows,
    tabDensity: patch.tabDensity ?? cachedSettings.tabDensity,
    fillRowWidth: patch.fillRowWidth ?? cachedSettings.fillRowWidth,
    wrapExplorerTabs: patch.wrapExplorerTabs ?? cachedSettings.wrapExplorerTabs,
  };

  const changed =
    next.enabled !== cachedSettings.enabled ||
    next.minTabWidth !== cachedSettings.minTabWidth ||
    next.maxTabWidth !== cachedSettings.maxTabWidth ||
    next.maxRows !== cachedSettings.maxRows ||
    next.tabDensity !== cachedSettings.tabDensity ||
    next.fillRowWidth !== cachedSettings.fillRowWidth ||
    next.wrapExplorerTabs !== cachedSettings.wrapExplorerTabs;

  cachedSettings = next;
  applyStyleElement(cachedSettings);

  if (changed) {
    for (const listener of listeners) {
      listener(cachedSettings);
    }
  }
}

export function installMultiRowTabsStyle(): () => void {
  styleActive = true;
  applyStyleElement(cachedSettings);
  return () => {
    styleActive = false;
    ownedStyleEl?.remove();
    ownedStyleEl = null;
  };
}

export function loadMultiRowTabsSettingsAtStartup(client: PluginClientContext): () => void {
  let cancelled = false;
  const rpc = settingsRpc(MULTI_ROW_TABS_SETTINGS.id);
  void client
    .rpc(rpc.read, {})
    .then((result) => {
      if (cancelled || result.status !== "ready") return;
      const parsed = MULTI_ROW_TABS_SETTINGS_SCHEMA.safeParse(result.values);
      if (parsed.success) {
        updateCachedMultiRowTabsSettings(parsed.data);
      }
    })
    .catch(() => {
      // Keep default settings if the host is temporarily unavailable.
    });

  return () => {
    cancelled = true;
  };
}

export async function toggleMultiRowTabsEnabled(client: PluginClientContext): Promise<boolean> {
  const nextEnabled = !cachedSettings.enabled;
  updateCachedMultiRowTabsSettings({ enabled: nextEnabled });

  const rpc = settingsRpc(MULTI_ROW_TABS_SETTINGS.id);
  try {
    const current = await client.rpc(rpc.read, {});
    if (current.status === "ready") {
      const parsed = MULTI_ROW_TABS_SETTINGS_SCHEMA.safeParse(current.values);
      const base = parsed.success ? parsed.data : cachedSettings;
      const next: MultiRowTabsSettings = { ...base, enabled: nextEnabled };
      const saved = await client.rpc(rpc.write, {
        revision: current.revision,
        values: next,
      });
      if (saved.status === "saved") {
        const savedParsed = MULTI_ROW_TABS_SETTINGS_SCHEMA.safeParse(saved.values);
        if (savedParsed.success) {
          updateCachedMultiRowTabsSettings(savedParsed.data);
        }
      }
    }
  } catch {
    // Immediate local toggle already applied; persistence will retry next time settings are saved.
  }

  return nextEnabled;
}
