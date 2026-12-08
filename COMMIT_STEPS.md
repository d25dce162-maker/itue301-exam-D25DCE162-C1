# Commit & GitHub steps

The `.git` folder in this ZIP already contains these 9 commits (the last one is added when you commit the docs):
1. chore: initial project structure and setup
2. feat(frontend): implement React UI, auth context and shared components
3. feat(frontend): implement routing, protected routes and booking/appointments/doctor pages
4. feat(backend): implement Express API, JWT auth and middleware
5. feat(backend): add Mongoose models, validations, indexes and seed script
6. feat(backend): implement appointment booking, conflict detection, cancel and status flow
7. feat(backend): add node-cache for doctors and EventEmitter reminder processing
8. perf(frontend): lazy-load DoctorPanel with React.lazy and Suspense
9. fix(frontend) navbar fix, then docs: add README and final documentation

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
