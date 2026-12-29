import { useEffect } from "react";
import { useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import {
  Loading,
  ScrollView,
  SettingsAction,
  SettingsCard,
  SettingsSection,
  SettingsSelect,
  SettingsSwitch,
  useToast,
} from "@getpaseo/plugin/client/ui";
import { StyleSheet, Text } from "react-native";
import {
  DEFAULT_MULTI_ROW_TABS_SETTINGS,
  MULTI_ROW_TABS_SETTINGS,
  type MaxRows,
  type MaxTabWidth,
  type MinTabWidth,
  type MultiRowTabsSettings,
  type TabDensity,
} from "../shared/settings";
import { updateCachedMultiRowTabsSettings } from "./web";

const MIN_TAB_WIDTH_ITEMS: readonly { label: string; value: MinTabWidth }[] = [
  { value: "100", label: "100 px（更紧凑 / More tabs per row）" },
  { value: "120", label: "120 px（紧凑 / Compact）" },
  { value: "150", label: "150 px（推荐 / Balanced）" },
  { value: "180", label: "180 px（较宽 / Wide）" },
  { value: "210", label: "210 px（宽标题 / Extra wide）" },
];

const MAX_TAB_WIDTH_ITEMS: readonly { label: string; value: MaxTabWidth }[] = [
  { value: "180", label: "180 px" },
  { value: "220", label: "220 px" },
  { value: "260", label: "260 px（推荐 / Balanced）" },
  { value: "320", label: "320 px" },
  { value: "auto", label: "不限制（按标题完整展开 / Auto）" },
];

const MAX_ROWS_ITEMS: readonly { label: string; value: MaxRows }[] = [
  { value: "2", label: "2 行（超出纵向滚动）" },
  { value: "3", label: "3 行（超出纵向滚动）" },
  { value: "4", label: "4 行（推荐 / Balanced）" },
  { value: "6", label: "6 行（超出纵向滚动）" },
  { value: "unlimited", label: "不限行数（全部展开）" },
];

const TAB_DENSITY_ITEMS: readonly { label: string; value: TabDensity }[] = [
  { value: "compact", label: "紧凑（24px 行高，推荐）" },
  { value: "normal", label: "标准（28px 原生行高）" },
];

export function SettingsScreen({ theme }: PluginSurfaceProps) {
  const settings = useSettings(MULTI_ROW_TABS_SETTINGS);
  const toast = useToast();

  const readyValues = settings.status === "ready" ? settings.values : null;

  useEffect(() => {
    if (readyValues) {
      updateCachedMultiRowTabsSettings(readyValues);
    }
  }, [readyValues]);

  if (settings.status === "loading") {
    return <Loading />;
  }

  if (settings.status === "error") {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.errorText, { color: theme.colors.statusDanger }]}>
          {settings.error}
        </Text>
        <SettingsCard>
          <SettingsAction
            label="无法读取多行标签页配置"
            hint="请检查 Paseo Host 连接状态后重试。"
            actionLabel="重试"
            onPress={() => {
              void settings.reload();
            }}
          />
        </SettingsCard>
      </ScrollView>
    );
  }

  if (settings.status === "invalid") {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.errorText, { color: theme.colors.statusDanger }]}>
          {settings.error}
        </Text>
        <SettingsCard>
          <SettingsAction
            label="配置格式异常"
            hint="将多行标签页配置恢复为默认值。"
            actionLabel="恢复默认"
            disabled={settings.saving}
            onPress={() => {
              void settings.reset().then((ok) => {
                if (ok) {
                  updateCachedMultiRowTabsSettings(DEFAULT_MULTI_ROW_TABS_SETTINGS);
                  toast.show("已恢复默认配置", { variant: "success" });
                }
              });
            }}
          />
        </SettingsCard>
      </ScrollView>
    );
  }

  const values = settings.values;

  const savePatch = (patch: Partial<MultiRowTabsSettings>) => {
    const next: MultiRowTabsSettings = {
      enabled: patch.enabled ?? values.enabled,
      minTabWidth: patch.minTabWidth ?? values.minTabWidth,
      maxTabWidth: patch.maxTabWidth ?? values.maxTabWidth,
      maxRows: patch.maxRows ?? values.maxRows,
      tabDensity: patch.tabDensity ?? values.tabDensity,
      fillRowWidth: patch.fillRowWidth ?? values.fillRowWidth,
      wrapExplorerTabs: patch.wrapExplorerTabs ?? values.wrapExplorerTabs,
    };
    updateCachedMultiRowTabsSettings(next);
    void settings.save(next, settings.revision).then((ok) => {
      if (!ok) {
        toast.error("保存多行标签页配置失败");
      }
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SettingsSection title="基础开关 / General">
        <SettingsCard>
          <SettingsSwitch
            label="启用多行标签页（Wrap Tabs）"
            hint="类似 VS Code 的顶部多行自动换行标签栏，仅作用于桌面端与 Web 端。"
            value={values.enabled}
            onValueChange={(enabled) => savePatch({ enabled })}
          />
          <SettingsSelect
            label="最大显示行数"
            hint="超过该行数后标签区域内部纵向滚动，避免挤占过多对话高度。"
            value={values.maxRows}
            options={MAX_ROWS_ITEMS}
            onValueChange={(maxRows) => savePatch({ maxRows })}
          />
          <SettingsSelect
            label="标签行高密度"
            hint="紧凑模式在 2～4 行时更省纵向空间。"
            value={values.tabDensity}
            options={TAB_DENSITY_ITEMS}
            onValueChange={(tabDensity) => savePatch({ tabDensity })}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="标签宽度与排布 / Sizing">
        <SettingsCard>
          <SettingsSelect
            label="单个标签最小宽度"
            hint="保证标签标题清晰可读，不再被 Paseo 压缩成极窄块。"
            value={values.minTabWidth}
            options={MIN_TAB_WIDTH_ITEMS}
            onValueChange={(minTabWidth) => savePatch({ minTabWidth })}
          />
          <SettingsSelect
            label="单个标签最大宽度"
            hint="限制超长 Agent 标题占满一整行。"
            value={values.maxTabWidth}
            options={MAX_TAB_WIDTH_ITEMS}
            onValueChange={(maxTabWidth) => savePatch({ maxTabWidth })}
          />
          <SettingsSwitch
            label="每行等宽拉满（Fill Row）"
            hint="开启后同一行的标签自动均分剩余宽度；关闭则按标题自然宽度排列。"
            value={values.fillRowWidth}
            onValueChange={(fillRowWidth) => savePatch({ fillRowWidth })}
          />
          <SettingsSwitch
            label="同时对右侧 Explorer 标签换行"
            hint="默认仅对主工作区 Agent/文件标签生效，不影响右侧 Explorer 面板。"
            value={values.wrapExplorerTabs}
            onValueChange={(wrapExplorerTabs) => savePatch({ wrapExplorerTabs })}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="维护 / Reset">
        <SettingsCard>
          <SettingsAction
            label="恢复默认设置"
            hint="重置为推荐参数（启用、150~260px、最多 4 行、紧凑行高）。"
            actionLabel="重置"
            disabled={settings.saving}
            onPress={() => {
              void settings.reset().then((ok) => {
                if (ok) {
                  updateCachedMultiRowTabsSettings(DEFAULT_MULTI_ROW_TABS_SETTINGS);
                  toast.show("已恢复默认设置", { variant: "success" });
                }
              });
            }}
          />
        </SettingsCard>
      </SettingsSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
