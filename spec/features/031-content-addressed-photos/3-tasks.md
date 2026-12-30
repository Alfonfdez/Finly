# 031 - Tasks

- [x] `expo-crypto` dependency, content-addressed `photo_<64hex>.jpg` save/reuse/web flag.
- [x] Legacy timestamp names accepted across URI validation, storage listing, backups and cleanup.
- [x] Form draft dedupe and created/shared file lifecycle in `usePhotos`.
- [x] Transactional reference scan (`releasedPhotoUris`) wired into transaction, category, account and Photos deletion/update paths.
- [x] Wipe collects every stored app photo file (including orphans/legacy root) before wipe and deletes after commit.
- [x] Tests updated/added across utils, hooks and repositories (243 files / 1986 tests).
- [x] Web check: duplicate in draft, shared photo across transactions, edit removal keeps other transaction's photo.
- [x] Phone check: two transactions share one `photo_<hash>.jpg`, export embeds one entry with matching SHA-256(base64), shared removal keeps file, last removal deletes file, legacy timestamp fixture + wipe verified, logcat clean.
- [x] Spec 031, 029/023 bullets, tech-stack, roadmap and changelog.
