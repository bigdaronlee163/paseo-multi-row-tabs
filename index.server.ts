import type { PluginServerContext } from "@getpaseo/plugin/server";
import { MULTI_ROW_TABS_SETTINGS } from "./shared/settings";

export default function contribute(server: PluginServerContext) {
  server.registerSettings(MULTI_ROW_TABS_SETTINGS);
  return () => {};
}
