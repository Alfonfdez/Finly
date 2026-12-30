import { t } from '../../i18n';
import { ICONS } from '../../constants/icons';
import { PHOTO_CONFIRM, type PhotoConfirm } from '../../constants/types';
import DeleteConfirmationModal from '../DeleteConfirmationModal';
import PhotoViewer from '../PhotoViewer';

interface ViewerState {
  photos: string[];
  index: number;
}

interface Props {
  confirm: PhotoConfirm | null;
  busy: boolean;
  selectedCount: number;
  missingCount: number;
  onConfirmCancel: () => void;
  onConfirmDelete: () => void;
  viewer: ViewerState | null;
  onCloseViewer: () => void;
}

/** Delete/remove-missing confirmations and the fullscreen photo viewer. */
export default function PhotosScreenModals({
  confirm,
  busy,
  selectedCount,
  missingCount,
  onConfirmCancel,
  onConfirmDelete,
  viewer,
  onCloseViewer,
}: Props) {
  const labels = t();

  return (
    <>
      <DeleteConfirmationModal
        visible={confirm === PHOTO_CONFIRM.delete}
        title={labels.photos_delete_title(selectedCount)}
        message={labels.photos_delete_message}
        confirmLabel={labels.delete}
        cancelLabel={labels.cancel}
        onConfirm={onConfirmDelete}
        onCancel={onConfirmCancel}
        busy={busy}
      />

      <DeleteConfirmationModal
        visible={confirm === PHOTO_CONFIRM.missing}
        icon={ICONS.warning}
        title={labels.photos_remove_missing_title(missingCount)}
        message={labels.photos_remove_missing_message}
        confirmLabel={labels.photos_remove_missing}
        cancelLabel={labels.cancel}
        onConfirm={onConfirmDelete}
        onCancel={onConfirmCancel}
        busy={busy}
      />

      <PhotoViewer
        photos={viewer?.photos ?? []}
        visible={viewer !== null}
        selectedIndex={viewer?.index ?? 0}
        onClose={onCloseViewer}
      />
    </>
  );
}
