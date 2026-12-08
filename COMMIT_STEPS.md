# Commit & GitHub steps

The `.git` folder in this ZIP already contains these commits (run `git log --oneline` to see them):
1. chore: initial project structure and setup
2. feat(frontend): React UI, auth context and shared components
3. feat(frontend): routing, protected routes and pages
4. feat(backend): Express API, JWT auth and middleware
5. feat(backend): Mongoose models, validations, indexes, seed script
6. feat(backend): appointment booking, conflict detection, cancel, status flow
7. feat(backend): node-cache for doctors + EventEmitter reminder
8. perf(frontend): lazy-load DoctorPanel (React.lazy + Suspense)
9. fix(frontend): navbar fixes
10. docs: README, run guide, commit steps, task map
11. chore: add package-lock files

Note: commits are grouped by feature area. Files were finished together, so an early commit alone may not run; the final state does.

## A. Put your name on the commits (they use a placeholder author)
```bash
git config user.name  "Your Name"
git config user.email "your-github-email@example.com"
git rebase -r --root --exec "git commit --amend --reset-author --no-edit"
```
## B. Rename the folder
Rename `itue301-exam-ROLLNO-BATCH` → `itue301-exam-24it045-A` (your real roll number + batch), and replace `[ROLL_NUMBER]`, `[BATCH]`, `[NAME]` in README.md.

## C. Create the repo on GitHub
github.com → New repository → name **exactly** `itue301-exam-24it045-A` → **Public** → do NOT add README/.gitignore → Create.

## D. Push
```bash
cd itue301-exam-24it045-A
git remote add origin https://github.com/<your-username>/itue301-exam-24it045-A.git
git branch -M main
git push -u origin main
```
(Login with GitHub username + a Personal Access Token, or `gh auth login`.)

## E. Commit your evidence later
After adding screenshots and filling README tables:
```bash
git add screenshots README.md
git commit -m "docs: add measurements and screenshots"
git push
git rev-parse HEAD        # final commit SHA to submit
```
Check before pushing: `git status` shows no `.env`; `git ls-files | grep -i env` shows only `.env.example`.
