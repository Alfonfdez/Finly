import { View, ScrollView } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import { useConfig, type Config } from '../../context/ConfigContext';
import { useApp } from '../../context/AppContext';
import { t, getDisplayAccountName } from '../../i18n';
import { isTotalAccount } from '../../database/helpers';
import { CONFIG_NULL_SENTINEL } from '../../database/configDefaults';
import { ICON_SIZES } from '../../constants/icons';
import { type Option } from '../../components/SelectorInline';
import IconBadge from '../../components/IconBadge';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import { BADGE_SIZES } from '../../components/componentStyles';
import ToggleRow from '../../components/settings/ToggleRow';
import SettingsSelectRow from '../../components/settings/SettingsSelectRow';
import SettingsSection from '../../components/settings/SettingsSection';
import DefaultAccountRow from '../../components/settings/DefaultAccountRow';
import OptionalFieldsCard from '../../components/settings/OptionalFieldsCard';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { PERIODS, type Period } from '../../constants/types';

const HOME_TOTAL_OPTION = 'total' as const;

export default function PersonalizationScreen() {
  const { config, activeColors: c, updateConfig } = useConfig();
  const { accounts } = useApp();
  const labels = t();

  const regularAccounts = accounts
    .filter(a => !isTotalAccount(a))
    .sort((a, b) => getDisplayAccountName(a).localeCompare(getDisplayAccountName(b)));

  const accountOptions = regularAccounts.map(a => ({
    label: getDisplayAccountName(a),
    value: String(a.id),
    icon: <IconBadge icon={a.icon} color={a.color} shape={badgeShapeFor(config, BADGE_KINDS.account)} size={BADGE_SIZES.compact} iconSize={ICON_SIZES.inline} />,
  }));

  const homeAccounts: Option<string>[] = [
    { label: labels.account_total, value: HOME_TOTAL_OPTION },
    ...accountOptions,
  ];

  const notSelectedAccounts: Option<string>[] = [
    { label: labels.settings_not_selected, value: CONFIG_NULL_SENTINEL },
    ...accountOptions,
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
          <DefaultAccountRow
            options={homeAccounts}
            selected={homeSelected}
            onSelect={(v) => updateConfig({ homeDefaultAccountId: v === HOME_TOTAL_OPTION ? null : Number(v) })}
          />
          <SettingsSelectRow
            label={labels.settings_default_period}
            options={PERIOD_OPTIONS}
            selected={config.homeDefaultPeriod}
            onSelect={(v) => updateConfig({ homeDefaultPeriod: v as Config['homeDefaultPeriod'] })}
          />
        </SettingsSection>

        <SettingsSection title={labels.add_title} card={false}>
          <DefaultAccountRow
            options={notSelectedAccounts}
            selected={addSelected}
            onSelect={(v) => updateConfig({ addDefaultAccountId: v === CONFIG_NULL_SENTINEL ? null : Number(v) })}
          />
          <OptionalFieldsCard
            items={[
              {
                key: 'addShowLabels',
                checked: config.addShowLabels,
                label: labels.settings_labels,
                onToggle: () => updateConfig({ addShowLabels: !config.addShowLabels }),
              },
              {
                key: 'addShowComments',
                checked: config.addShowComments,
                label: labels.settings_comments,
                onToggle: () => updateConfig({ addShowComments: !config.addShowComments }),
              },
              {
                key: 'addShowPhoto',
                checked: config.addShowPhoto,
                label: labels.settings_photo,
                onToggle: () => updateConfig({ addShowPhoto: !config.addShowPhoto }),
              },
            ]}
          />
        </SettingsSection>

        <SettingsSection title={labels.modify_title} card={false}>
          <OptionalFieldsCard
            items={[
              {
                key: 'modifyShowLabels',
                checked: config.modifyShowLabels,
                label: labels.settings_labels,
                onToggle: () => updateConfig({ modifyShowLabels: !config.modifyShowLabels }),
              },
              {
                key: 'modifyShowComments',
                checked: config.modifyShowComments,
                label: labels.settings_comments,
                onToggle: () => updateConfig({ modifyShowComments: !config.modifyShowComments }),
              },
              {
                key: 'modifyShowPhoto',
                checked: config.modifyShowPhoto,
                label: labels.settings_photo,
                onToggle: () => updateConfig({ modifyShowPhoto: !config.modifyShowPhoto }),
              },
            ]}
          />
        </SettingsSection>

        <SettingsSection title={labels.recurring_create_title} card={false}>
          <DefaultAccountRow
            options={notSelectedAccounts}
            selected={createRecurringSelected}
            onSelect={(v) => updateConfig({ createRecurringDefaultAccountId: v === CONFIG_NULL_SENTINEL ? null : Number(v) })}
          />
          <OptionalFieldsCard
            items={[
              {
                key: 'createRecurringShowLabels',
                checked: config.createRecurringShowLabels,
                label: labels.settings_labels,
                onToggle: () => updateConfig({ createRecurringShowLabels: !config.createRecurringShowLabels }),
              },
              {
                key: 'createRecurringShowComments',
                checked: config.createRecurringShowComments,
                label: labels.settings_comments,
                onToggle: () => updateConfig({ createRecurringShowComments: !config.createRecurringShowComments }),
              },
            ]}
          />
        </SettingsSection>

        <SettingsSection title={labels.recurring_edit_title} card={false}>
          <OptionalFieldsCard
            items={[
              {
                key: 'editRecurringShowLabels',
                checked: config.editRecurringShowLabels,
                label: labels.settings_labels,
                onToggle: () => updateConfig({ editRecurringShowLabels: !config.editRecurringShowLabels }),
              },
              {
                key: 'editRecurringShowComments',
                checked: config.editRecurringShowComments,
                label: labels.settings_comments,
                onToggle: () => updateConfig({ editRecurringShowComments: !config.editRecurringShowComments }),
              },
            ]}
          />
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
