import { View, Text, ScrollView } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import { useConfig, type Config } from '../../context/ConfigContext';
import { useApp } from '../../context/AppContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t, getDisplayAccountName } from '../../i18n';
import { isTotalAccount } from '../../database/helpers';
import { CONFIG_NULL_SENTINEL } from '../../database/configDefaults';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { type Option } from '../../components/SelectorInline';
import IconBadge from '../../components/IconBadge';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import { BADGE_SIZES } from '../../components/componentStyles';
import CheckboxRow from '../../components/settings/CheckboxRow';
import ToggleRow from '../../components/settings/ToggleRow';
import SettingsSelectRow from '../../components/settings/SettingsSelectRow';
import SettingsPickerRow from '../../components/settings/SettingsPickerRow';
import SettingsSection from '../../components/settings/SettingsSection';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { PERIODS, type Period } from '../../constants/types';
import { FONT_SIZES } from '../../constants/fontSizes';

const HOME_TOTAL_OPTION = 'total' as const;

export default function PersonalizationScreen() {
  const { config, activeColors: c, updateConfig } = useConfig();
  const { accounts } = useApp();
  const fs = useFontSize();
  const labels = t();

  const allAccounts = accounts.filter(a => isTotalAccount(a)).concat(
    accounts.filter(a => !isTotalAccount(a)).sort((a, b) => a.name.localeCompare(b.name)),
  );

  const homeAccounts: Option<string>[] = [
    { label: labels.account_total, value: HOME_TOTAL_OPTION },
    ...allAccounts.filter(a => !isTotalAccount(a)).map(a => ({
      label: getDisplayAccountName(a),
      value: String(a.id),
      icon: <IconBadge icon={a.icon} color={a.color} shape={badgeShapeFor(config, BADGE_KINDS.account)} size={BADGE_SIZES.compact} iconSize={ICON_SIZES.inline} />,
    })),
  ];

  const notSelectedAccounts: Option<string>[] = [
    { label: labels.settings_not_selected, value: CONFIG_NULL_SENTINEL },
    ...allAccounts.filter(a => !isTotalAccount(a)).sort((a, b) => a.name.localeCompare(b.name)).map(a => ({
      label: getDisplayAccountName(a),
      value: String(a.id),
      icon: <IconBadge icon={a.icon} color={a.color} shape={badgeShapeFor(config, BADGE_KINDS.account)} size={BADGE_SIZES.compact} iconSize={ICON_SIZES.inline} />,
    })),
  ];

  const homeSelected =
    config.homeDefaultAccountId !== null && homeAccounts.some(o => o.value === String(config.homeDefaultAccountId))
      ? String(config.homeDefaultAccountId)
      : HOME_TOTAL_OPTION;

  const addSelected =
    config.addDefaultAccountId !== null && notSelectedAccounts.some(o => o.value === String(config.addDefaultAccountId))
      ? String(config.addDefaultAccountId)
      : CONFIG_NULL_SENTINEL;

  const createRecurringSelected =
    config.createRecurringDefaultAccountId !== null && notSelectedAccounts.some(o => o.value === String(config.createRecurringDefaultAccountId))
      ? String(config.createRecurringDefaultAccountId)
      : CONFIG_NULL_SENTINEL;

  const PERIOD_OPTIONS: Option<Period>[] = [
    { label: labels.settings_home_default_period_day, value: PERIODS.day },
    { label: labels.settings_home_default_period_week, value: PERIODS.week },
    { label: labels.settings_home_default_period_month, value: PERIODS.month },
    { label: labels.settings_home_default_period_year, value: PERIODS.year },
  ];

  return (
    <ScreenShell>
      <ScrollView style={[settingsStyles.container, { backgroundColor: c.background }]} contentContainerStyle={settingsStyles.content}>
        <SettingsSection title={labels.settings_home_screen} card={false}>
          <SettingsPickerRow
            label={labels.settings_default_account}
            options={homeAccounts}
            selected={homeSelected}
            onSelect={(v) => updateConfig({ homeDefaultAccountId: v === HOME_TOTAL_OPTION ? null : Number(v) })}
            title={labels.settings_default_account}
            icon={ICONS.wallet}
          />
          <SettingsSelectRow
            label={labels.settings_default_period}
            options={PERIOD_OPTIONS}
            selected={config.homeDefaultPeriod}
            onSelect={(v) => updateConfig({ homeDefaultPeriod: v as Config['homeDefaultPeriod'] })}
          />
        </SettingsSection>

        <SettingsSection title={labels.add_title} card={false}>
          <SettingsPickerRow
            label={labels.settings_default_account}
            options={notSelectedAccounts}
            selected={addSelected}
            onSelect={(v) => updateConfig({ addDefaultAccountId: v === CONFIG_NULL_SENTINEL ? null : Number(v) })}
            title={labels.settings_default_account}
            icon={ICONS.wallet}
          />
          <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
            <Text style={[settingsStyles.label, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{labels.settings_optional_fields}</Text>
            <CheckboxRow
              checked={config.addShowLabels}
              onToggle={() => updateConfig({ addShowLabels: !config.addShowLabels })}
              label={labels.settings_labels}
            />
            <CheckboxRow
              checked={config.addShowComments}
              onToggle={() => updateConfig({ addShowComments: !config.addShowComments })}
              label={labels.settings_comments}
            />
            <CheckboxRow
              checked={config.addShowPhoto}
              onToggle={() => updateConfig({ addShowPhoto: !config.addShowPhoto })}
              label={labels.settings_photo}
            />
          </View>
        </SettingsSection>

        <SettingsSection title={labels.modify_title} card={false}>
          <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
            <Text style={[settingsStyles.label, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{labels.settings_optional_fields}</Text>
            <CheckboxRow
              checked={config.modifyShowLabels}
              onToggle={() => updateConfig({ modifyShowLabels: !config.modifyShowLabels })}
              label={labels.settings_labels}
            />
            <CheckboxRow
              checked={config.modifyShowComments}
              onToggle={() => updateConfig({ modifyShowComments: !config.modifyShowComments })}
              label={labels.settings_comments}
            />
            <CheckboxRow
              checked={config.modifyShowPhoto}
              onToggle={() => updateConfig({ modifyShowPhoto: !config.modifyShowPhoto })}
              label={labels.settings_photo}
            />
          </View>
        </SettingsSection>

        <SettingsSection title={labels.recurring_create_title} card={false}>
          <SettingsPickerRow
            label={labels.settings_default_account}
            options={notSelectedAccounts}
            selected={createRecurringSelected}
            onSelect={(v) => updateConfig({ createRecurringDefaultAccountId: v === CONFIG_NULL_SENTINEL ? null : Number(v) })}
            title={labels.settings_default_account}
            icon={ICONS.wallet}
          />
          <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
            <Text style={[settingsStyles.label, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{labels.settings_optional_fields}</Text>
            <CheckboxRow
              checked={config.createRecurringShowLabels}
              onToggle={() => updateConfig({ createRecurringShowLabels: !config.createRecurringShowLabels })}
              label={labels.settings_labels}
            />
            <CheckboxRow
              checked={config.createRecurringShowComments}
              onToggle={() => updateConfig({ createRecurringShowComments: !config.createRecurringShowComments })}
              label={labels.settings_comments}
            />
          </View>
        </SettingsSection>

        <SettingsSection title={labels.recurring_edit_title} card={false}>
          <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
            <Text style={[settingsStyles.label, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{labels.settings_optional_fields}</Text>
            <CheckboxRow
              checked={config.editRecurringShowLabels}
              onToggle={() => updateConfig({ editRecurringShowLabels: !config.editRecurringShowLabels })}
              label={labels.settings_labels}
            />
            <CheckboxRow
              checked={config.editRecurringShowComments}
              onToggle={() => updateConfig({ editRecurringShowComments: !config.editRecurringShowComments })}
              label={labels.settings_comments}
            />
          </View>
        </SettingsSection>

        <SettingsSection title={labels.settings_privacy} card={false}>
          <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
            <ToggleRow
              checked={config.hideBalances}
              onToggle={() => updateConfig({ hideBalances: !config.hideBalances })}
              label={labels.settings_hide_balances}
            />
          </View>
        </SettingsSection>
      </ScrollView>
    </ScreenShell>
  );
}
