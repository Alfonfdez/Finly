/**
 * Public backup entrypoint: re-exports the split format, validation, snapshot
 * build and import-apply modules so callers/mocks keep one module contract.
 */
export { BACKUP_FORMAT_VERSION } from '../constants/backup';
export { BACKUP_VALIDATION_CODES, BackupValidationError, type BackupValidationCode } from '../utils/backupValidation';
export { parseBackup, serializeBackup } from './backupFormat';
export { assertImportableBackup } from './backupValidate';
export { buildBackup } from './backupBuild';
export { applyBackup } from './backupApply';
