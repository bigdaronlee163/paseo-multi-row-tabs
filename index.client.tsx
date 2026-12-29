import type { PluginClientContext } from "@getpaseo/plugin/client";
import { SettingsScreen } from "./client/SettingsScreen";
import {
  installMultiRowTabsStyle,
  loadMultiRowTabsSettingsAtStartup,
  toggleMultiRowTabsEnabled,
} from "./client/web";

export default function contribute(client: PluginClientContext) {
  const stopStyle = installMultiRowTabsStyle();
  const stopSettings = loadMultiRowTabsSettingsAtStartup(client);

  const removeSettingsScreen = client.addSettingsScreen({
    id: "settings",
    title: "Multi-Row Tabs",
    icon: "Layers",
    Component: SettingsScreen,
  });

  const removeToggleCommand = client.addCommandCenterItem({
    id: "toggle",
    context: "global",
    title: "Toggle Multi-Row Tabs",
    icon: "Layers",
    keywords: ["tabs", "multi-row", "wrap", "多行", "标签页"],
    onSelect() {
      void toggleMultiRowTabsEnabled(client);
    },
  });

  return () => {
    removeToggleCommand();
    removeSettingsScreen();
    stopSettings();
    stopStyle();
  };
}
