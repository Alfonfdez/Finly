import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { transactionRepository } from '../database';
import { type NavigationProp } from '../constants/types';
import { ERROR_PREFIXES, runWithErrorAlert, showErrorAlert } from '../utils/errors';
import { useBusyGuard } from './useBusyGuard';
import { useDeleteConfirmation } from './useDeleteConfirmation';

interface Params {
  originalComment: string;
  navigation: NavigationProp<'ModifyComment'>;
}

/** State, save and delete wiring for ModifyCommentScreen. */
export function useModifyCommentScreen({ originalComment, navigation }: Params) {
  const { busy, run } = useBusyGuard();
  const [comment, setComment] = useState(originalComment);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    transactionRepository.countByDescription(originalComment).then(n => {
      if (active) setCount(n);
    }).catch(() => showErrorAlert());
    return () => {
      active = false;
    };
  }, [originalComment]);

  const trimmed = comment.trim();
  const isEmpty = !trimmed;
  const isUnchanged = trimmed === originalComment;
  const isDisabled = isEmpty || isUnchanged;

  const handleSave = async () => {
    Keyboard.dismiss();
    if (isDisabled) return;
    await run(async () => {
      await runWithErrorAlert(async () => {
        await transactionRepository.updateComment(originalComment, trimmed);
        navigation.goBack();
      }, ERROR_PREFIXES.commentUpdate);
    });
  };

  const {
    visible: deleteModalVisible, busy: deleting, open: openDeleteModal,
    close: closeDeleteModal, confirm: confirmDelete,
  } = useDeleteConfirmation({
    deleteFn: () => transactionRepository.deleteComment(originalComment),
    onSuccess: () => navigation.goBack(),
    errorPrefix: ERROR_PREFIXES.commentDelete,
  });

  return {
    comment,
    setComment,
    count,
    busy,
    handleSave,
    isEmpty,
    isDisabled,
    deleteModalVisible,
    deleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  };
}
