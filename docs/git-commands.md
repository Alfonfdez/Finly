# Git Commands — Finly

## Important Rules for opencode

opencode must **never** run any of the following git commands. Only the developer performs these actions manually:

- `git commit`
- `git push`
- `git pull`
- `git fetch`
- `git checkout` / `git switch`
- `git merge`
- `gh pr create` / `gh pr merge`
- Any command that modifies the repository state

opencode is only allowed to run **read-only** git commands (e.g., `git status`, `git diff`, `git log`, `git branch`).

---

## Commit Message Generation

This runs **after every implementation**, not only when the developer asks for it.
Before reporting done, inspect the work with these read-only commands:

```bash
git status --short
git diff --stat
git diff --cached --stat
```

Then reply with exactly two copy-paste blocks:

1. **Branch**, following the project convention (`feature/NNN-description`, `fix/`, `refactor/`, `chore/`, `docs/`).
2. **Commit message**, Conventional Commits with a bullet body:

   ```
   <type>(<scope>): <description>

   - What changed and why, one bullet per real change.
   - New/removed files and the tests that cover them.
   ```

   - Types: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`
   - Scope is optional (e.g., `feat(accounts):`, `fix(home):`)
   - Description in English, imperative mood, lowercase, no period
   - Max 50 chars for the subject line

Name untracked paths the developer must `git add` (e.g. `?? FinlyApp/src/hooks/useFoo.ts`) and warn about anything already staged. Use repo-relative paths (`FinlyApp/src/...`, `spec/...`), never absolute paths.

### Branch-name-only requests

When the user asks only for **"the branch name"** (not a commit message), return just the
branch name following the same convention (e.g., `fix/form-name-check-button-blink`). The
developer creates and switches branches — opencode never runs `git checkout` / `git switch`
/ `git branch -b`.

If the developer explicitly says **"do not create a branch"** for a given task (a common
one-off instruction), follow it: do not suggest branch creation, do not add a branch to the
workflow for that task, and do not run any branch-related git command.

---

## Branch Cleanup

Delete all local branches except `develop` and `main`:

```bash
git branch | Where-Object { $_.Trim() -notmatch '^\*?\s*(develop|main)$' } | ForEach-Object { git branch -D $_.Trim() }
```

> **Note:** The `.Trim()`, `\*?`, and `\s*` handle the current-branch `* ` prefix correctly, so `main` or `develop` are never accidentally deleted.
