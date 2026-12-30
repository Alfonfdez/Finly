import { View, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { ROUTES } from '../constants/types';
import ScreenShell from '../components/ScreenShell';
import { useConfig } from '../context/ConfigContext';
import { useTransactionDetails } from '../hooks/useTransactionDetails';
import { t } from '../i18n';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import EmptyState from '../components/EmptyState';
import LoadErrorState from '../components/LoadErrorState';
import PhotoViewer from '../components/PhotoViewer';
import TransactionDetailsData from '../components/transactionDetails/TransactionDetailsData';
import TransactionDetailsActions from '../components/transactionDetails/TransactionDetailsActions';
import { SPACING } from '../constants/spacing';

export default function TransactionDetailsScreen() {
  const { activeColors: c } = useConfig();
  const labels = t();
  const {
    transactionId,
    transaction,
    loading,
    error,
    retry,
    parsedPhotos,
    category,
    account,
    transactionDate,
    ruleName,
    ruleId,
    tagNames,
    createdDate,
    updatedDate,
    photoViewerVisible,
    selectedPhotoIndex,
    openPhotoViewer,
    closePhotoViewer,
    deleteModalVisible,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
    navigation,
  } = useTransactionDetails();

  if (error && !loading) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  if (loading && !transaction) {
    return (
      <ScreenShell>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  if (!transaction) {
    return (
      <ScreenShell>
        <View style={styles.content}>
          <EmptyState message={labels.transactions_empty} />
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TransactionDetailsData
          transaction={transaction}
          parsedPhotos={parsedPhotos}
          category={category}
          account={account}
          transactionDate={transactionDate}
          ruleName={ruleName}
          ruleId={ruleId}
          tagNames={tagNames}
          onOpenPhoto={openPhotoViewer}
          onEditRecurring={id => navigation.navigate(ROUTES.modifyRecurring, { ruleId: id })}
        />

        <TransactionDetailsActions
          createdDate={createdDate}
          updatedDate={updatedDate}
          onDeletePress={openDeleteModal}
          onEditPress={() => navigation.navigate(ROUTES.modifyTransaction, { transactionId })}
        />
      </ScrollView>

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.details_delete_title}
        message={labels.details_delete_message}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
      />

      <PhotoViewer
        photos={parsedPhotos}
        visible={photoViewerVisible}
        selectedIndex={selectedPhotoIndex}
        onClose={closePhotoViewer}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1 },
  scrollContent: { paddingBottom: SPACING.xxxl },
});
