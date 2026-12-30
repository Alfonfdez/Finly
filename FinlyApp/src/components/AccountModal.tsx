import { useState, useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import type { Account } from '../database/types';
import { formatAmount, HIDDEN_BALANCE } from '../utils/currencyFormat';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { useResetOnOpen } from '../hooks/useResetOnOpen';
import { t, getDisplayAccountName } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { BADGE_KINDS, badgeShapeFor } from '../utils/badgeShape';
import EyeToggle from './EyeToggle';
import AmountText, { fitsRowSlot } from './AmountText';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ListItemRow from './ListItemRow';
import ModalFooter from './ModalFooter';
import RadioButton from './RadioButton';
import { RADIO_BUTTON_SIZE } from './componentStyles';

interface AccountWithBalance extends Account {
  balance: number;
}

interface Props {
  visible: boolean;
  accounts: AccountWithBalance[];
  selectedId?: number;
  onSelect: (id: number) => void;
  onClose: () => void;
}

export default function AccountModal({ visible, accounts, selectedId, onSelect, onClose }: Props) {
  const { config, activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const [tempId, setTempId] = useState(selectedId);
  const [isRevealed, setIsRevealed] = useState(false);

  const resetOnOpen = useCallback(() => {
    setTempId(selectedId);
    setIsRevealed(false);
  }, [selectedId]);
  useResetOnOpen(visible, resetOnOpen);

  const isBalanceHidden = config.hideBalances !== isRevealed;

  const renderItem = useCallback(({ item }: { item: AccountWithBalance }) => {
    const isSelected = item.id === tempId;
    const balanceText = isBalanceHidden ? HIDDEN_BALANCE : formatAmount(item.balance, config);
    const wideBalance = !fitsRowSlot(balanceText, fs(FONT_SIZES.label));
    return (
      <ListItemRow
        title={getDisplayAccountName(item)}
        leading={<RadioButton selected={isSelected} size={RADIO_BUTTON_SIZE} borderColor={c.textSecondary} />}
        icon={item.icon}
        color={item.color}
        shape={badgeShapeFor(config, BADGE_KINDS.account)}
        badgeSize={36}
        badgeIconSize={ICON_SIZES.control}
        badgeRadius={8}
        divider
        style={styles.row}
        middle={wideBalance ? (
          <AmountText
            text={balanceText}
            size={fs(FONT_SIZES.label)}
            color={c.textSecondary}
            style={styles.balanceOwnLine}
            lines={1}
          />
        ) : undefined}
        right={wideBalance ? undefined : (
          <AmountText
            text={balanceText}
            size={fs(FONT_SIZES.label)}
            color={c.textSecondary}
          />
        )}
        onPress={() => setTempId(item.id)}
      />
    );
  }, [tempId, isBalanceHidden, c, config, fs]);

  return (
    <ModalShell visible={visible} onClose={onClose}>
      <ModalHeader
        title={labels.account_select}
        icon={ICONS.wallet}
        right={(
          <EyeToggle
            isHidden={isBalanceHidden}
            onToggle={() => setIsRevealed(prev => !prev)}
            color={c.textSecondary}
          />
        )}
      />
      <FlatList
        data={accounts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />
      <ModalFooter
        cancelLabel={labels.cancel}
        confirmLabel={labels.transactions_confirm}
        onCancel={onClose}
        onConfirm={() => { if (tempId != null) onSelect(tempId); }}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 0,
  },
  balanceOwnLine: {
    alignSelf: 'flex-end',
    marginTop: SPACING.xs,
  },
});
