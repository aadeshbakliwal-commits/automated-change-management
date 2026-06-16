# Onboarding: change-management-prototype-tkancelista

Hey — you've been added to the repo. Here's how to get set up locally so you can work on it with VS Code + Claude.

---

## 0. What you need before starting

- **macOS** (these instructions assume Mac; on Windows the same commands work in Git Bash)
- **VS Code** installed
- A **Zendesk JFrog account** (you should already have this — it's how internal npm packages are fetched)
- **GitHub account** with Write access to the repo (ask Tomas if you don't have it yet)

---

## 1. Install command-line tools

Open **Terminal** (Cmd+Space → "Terminal"). Then check if Homebrew is installed:

```
brew --version
```

If you see a version number, skip ahead. If you see "command not found," install Homebrew first:

```
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Now install the tools you'll need:

```
brew install git gh node
```

(`git` for version control, `gh` for GitHub CLI, `node` for running the app.)

Verify they all work:

```
git --version
gh --version
node --version
```

---

## 2. Log into GitHub from the terminal

```
gh auth login
```

Answer the prompts:
- **Account?** → GitHub.com
- **Protocol?** → HTTPS
- **Authenticate Git with your GitHub credentials?** → Yes
- **How?** → Login with a web browser

Copy the one-time code it shows, paste it in the browser when it opens, log in, approve.

Verify:

```
gh auth status
```

You should see "Logged in to github.com account <your-username>."

---

## 3. Set up the JFrog npm registry

The project pulls private Zendesk packages (`@zendesk/...`, `@zendesk-ui/...`) from JFrog. You need an auth token in your `~/.npmrc`.

1. Open https://zdrepo.jfrog.io in your browser, log in.
2. Click **Artifacts** → expand the **npm** repository → click **Set Me Up** (top-right of the repo view).
3. Choose package type **npm** → enter your JFrog password if prompted.
4. In the **Edit .npmrc** section, copy the line that looks like:
   ```
   //zdrepo.jfrog.io/artifactory/api/npm/npm/:_authToken=eyJ...
   ```
5. Open your `~/.npmrc` (in Terminal: `code ~/.npmrc` if you have the `code` CLI, or `open -e ~/.npmrc`) and paste these three lines (replace the token placeholder with the one you copied):
   ```
   @zendesk:registry=https://zdrepo.jfrog.io/artifactory/api/npm/npm/
   @zendesk-ui:registry=https://zdrepo.jfrog.io/artifactory/api/npm/npm/
   //zdrepo.jfrog.io/artifactory/api/npm/npm/:_authToken=PASTE_YOUR_TOKEN_HERE
   ```
6. Save the file.

---

## 4. Clone the repo

Pick a folder where you keep projects (e.g., `~/Documents`). Then:

```
cd ~/Documents
git clone https://github.com/zendesk/change-management-prototype-tkancelista.git
cd change-management-prototype-tkancelista
```

---

## 5. Install dependencies

```
npm install
```

This takes a minute. Some warnings about React peer dependencies are normal — ignore them.

---

## 6. Start the dev server

```
npm run dev
```

You'll see something like `Local: http://localhost:5173/`. Open that in your browser. You should see the version showcase. Click **V5 (current)** to see the live app.

Leave this terminal running — it auto-reloads when you save files.

---

## 7. Open the project in VS Code

Open a new terminal tab (Cmd+T) and:

```
code .
```

(Or: open VS Code → File → Open Folder → pick the `change-management-prototype-tkancelista` folder.)

---

## 8. Set up Claude in VS Code

1. In VS Code, open **Extensions** (Cmd+Shift+X).
2. Search for **Claude Code** (made by Anthropic).
3. Click **Install**.
4. Sign in with your Anthropic account when prompted (or use the "Sign in with Claude.ai" flow).
5. Open the Claude panel (Cmd+Esc, or click the Claude icon in the sidebar).

You're ready. Try a quick test: ask Claude "what does this project do?" and it should read the codebase and explain.

---

## 9. The daily workflow

**Important:** Multiple people work on this repo, so we use branches to avoid stepping on each other.

### Starting a new task

Always start from a fresh, up-to-date `main`:

```
git checkout main
git pull
git checkout -b yourname/whatever-im-doing
```

(Replace `yourname/whatever-im-doing` with something descriptive — `sourabh/templates-redesign`, `sourabh/calendar-fix`, etc.)

### While working

Edit freely. Save files. The browser auto-reloads.

### Saving your progress to GitHub

```
git add .
git commit -m "what I changed"
git push
```

(First push of a new branch: git will ask you to use `git push -u origin yourname/whatever-im-doing` — just copy what it suggests.)

### When ready to merge into main

1. Go to https://github.com/zendesk/change-management-prototype-tkancelista
2. You'll see a banner offering to "Compare & pull request" for your branch — click it.
3. Add a short description.
4. Click **Create pull request**, then **Merge pull request**, then **Confirm merge**.
5. Your changes are now on `main`. Pull them locally:
   ```
   git checkout main
   git pull
   ```

### Important rules

- **Never push directly to `main`** — GitHub will block you anyway. Always use a branch + PR.
- **Pull before you start a new branch** so you have everyone else's latest changes.
- **Don't run `git push --force` or `git reset --hard`** unless you really know what you're doing — when in doubt, ask first.

---

## 10. Project rules

Read [CLAUDE.md](CLAUDE.md) and [VERSIONING.md](VERSIONING.md) at the root of the repo. Two big things to know:

- **Don't fabricate Zendesk product content** (nav items, labels, icons, statuses) — use real screenshots/references or ask.
- **V5 is the current version**; we work in `src/components/admin/`, `src/components/change/`, `src/components/ticket/`, and `src/pages/AdminCenter.tsx`. V4 lives in `v4-snapshot/` and is frozen.

---

## If something breaks

- `npm install` fails with auth error → JFrog token is wrong/expired (Step 3).
- `git push` says "Permission denied" → run `gh auth status`, re-run `gh auth login` if needed.
- App won't start → make sure `npm install` finished without errors, then `npm run dev`.
- Anything weird → ask Tomas, or paste the error into Claude in VS Code and ask.

Welcome aboard.
