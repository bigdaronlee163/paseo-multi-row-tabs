import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const MIN_TAB_WIDTH_OPTIONS = ["100", "120", "150", "180", "210"] as const;
export const MinTabWidthSchema = z.enum(MIN_TAB_WIDTH_OPTIONS);
export type MinTabWidth = z.infer<typeof MinTabWidthSchema>;

export const MAX_TAB_WIDTH_OPTIONS = ["180", "220", "260", "320", "auto"] as const;
export const MaxTabWidthSchema = z.enum(MAX_TAB_WIDTH_OPTIONS);
export type MaxTabWidth = z.infer<typeof MaxTabWidthSchema>;

export const MAX_ROWS_OPTIONS = ["2", "3", "4", "6", "unlimited"] as const;
export const MaxRowsSchema = z.enum(MAX_ROWS_OPTIONS);
export type MaxRows = z.infer<typeof MaxRowsSchema>;

export const TAB_DENSITY_OPTIONS = ["normal", "compact"] as const;
export const TabDensitySchema = z.enum(TAB_DENSITY_OPTIONS);
export type TabDensity = z.infer<typeof TabDensitySchema>;

export const DEFAULT_MULTI_ROW_TABS_SETTINGS = {
  enabled: true,
  minTabWidth: "150",
  maxTabWidth: "260",
  maxRows: "4",
  tabDensity: "compact",
  fillRowWidth: false,
  wrapExplorerTabs: false,
} as const;

export const MULTI_ROW_TABS_SETTINGS_SCHEMA = z.object({
  enabled: z.boolean().default(DEFAULT_MULTI_ROW_TABS_SETTINGS.enabled),
  minTabWidth: MinTabWidthSchema.default(DEFAULT_MULTI_ROW_TABS_SETTINGS.minTabWidth),
  maxTabWidth: MaxTabWidthSchema.default(DEFAULT_MULTI_ROW_TABS_SETTINGS.maxTabWidth),
  maxRows: MaxRowsSchema.default(DEFAULT_MULTI_ROW_TABS_SETTINGS.maxRows),
  tabDensity: TabDensitySchema.default(DEFAULT_MULTI_ROW_TABS_SETTINGS.tabDensity),
  fillRowWidth: z.boolean().default(DEFAULT_MULTI_ROW_TABS_SETTINGS.fillRowWidth),
  wrapExplorerTabs: z.boolean().default(DEFAULT_MULTI_ROW_TABS_SETTINGS.wrapExplorerTabs),
});

export type MultiRowTabsSettings = z.infer<typeof MULTI_ROW_TABS_SETTINGS_SCHEMA>;

export const MULTI_ROW_TABS_SETTINGS = defineSettings({
  id: "preferences",
  scope: "host",
  version: 1,
  schema: MULTI_ROW_TABS_SETTINGS_SCHEMA,
});
