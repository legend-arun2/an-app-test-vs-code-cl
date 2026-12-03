# The Tiebreaker

A small app that helps you make decisions with pros and cons, a weighted comparison table and a SWOT analysis. The screen is built with React and TypeScript. A Python backend holds your API key and asks Claude Haiku 5.5 for the analysis.

## First-time setup

You need [Python](https://www.python.org/) and [Node.js](https://nodejs.org/) (long-term support version). Run these from the project folder in PowerShell.

```powershell
# Backend
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
Copy-Item .env.example .env      # then open .env and paste your API key
cd ..

# Screen
cd frontend
npm.cmd install
```

If `backend\.venv` or `frontend\node_modules` already exists, that step is done. Don't copy over a `.env` that already holds your key.

## Run the app

Use two terminals and leave both open.

| Terminal | Commands |
|---|---|
| 1: backend | `cd backend` then `.venv\Scripts\python -m uvicorn app.main:app --port 8000` |
| 2: screen | `cd frontend` then `npm.cmd run dev` |

Open <http://127.0.0.1:5173>. Press `Ctrl+C` in a terminal to stop it.

Without an API key you can still use **Fill it in myself**.

## Accounts

**Analyze with AI** needs an account. Click **Log in** at the top, then **Create an account**. Accounts are stored in `backend/tiebreaker.db`; deleting that file removes them all. There is no password reset.

### Admin page

1. Create your own account first.
2. Add this line to `backend/.env`, with that account's email: `ADMIN_EMAIL=you@example.com`
3. Restart the backend and log in. **Admin** appears in the top bar, where you can see account emails and delete accounts.

There is no email check, so whoever holds the account with that email is the admin.

## Run the tests

| What | Commands |
|---|---|
| Backend | `cd backend` then `.venv\Scripts\python -m pytest` |
| Screen | `cd frontend` then `npm.cmd test` |
| Type check and production build | `cd frontend` then `npm.cmd run build` |

The tests simulate Claude, so they need no key and cost nothing.

## Where things are

| Path | What it does |
|---|---|
| `backend/app/main.py` | The web server and its addresses |
| `backend/app/config.py` | Model name and API key loading |
| `backend/app/schemas.py` | Shape of requests and AI answers |
| `backend/app/prompt.py` | Instructions given to Claude. Edit this to change how it answers |
| `backend/app/claude_service.py` | Calls Claude, checks the answer, explains errors |
| `backend/app/auth.py` | Sign up, log in, log out |
| `backend/app/users.py` | Stores accounts and sign-in sessions |
| `backend/app/security.py` | Password hashing and session tokens |
| `backend/app/admin.py` | Lists and deletes accounts, for the admin only |
| `backend/tests/` | Backend tests |
| `frontend/src/App.tsx` | The overall page and what the buttons do |
| `frontend/src/types.ts` | What a decision contains |
| `frontend/src/pages/` | Landing, options, results and saved decisions pages |
| `frontend/src/components/` | One file for each part of the screen |
| `frontend/src/logic/` | Scoring, chart numbers, Markdown export, data checks, blank template |
| `frontend/src/hooks/useHistory.ts` | Saved decisions, delayed saving and undo |
| `frontend/src/hooks/useScreen.ts` | Which page is showing, and the Back button |
| `frontend/src/api/analyze.ts` | Sends your decision to the backend |
| `frontend/src/api/auth.ts`, `hooks/useAuth.ts` | Signing in and who is signed in |
| `frontend/src/data/examples.ts` | Sample decisions used only by the tests |
| `frontend/src/data/contact.ts` | Add your email here to show the Contact section |
| `frontend/src/styles/` | Colors (`theme.css`), basics (`global.css`), pages (`pages.css`), charts and option path (`insights.css`) |
| `tiebreaker.html` | The earlier single-file version. The new app doesn't use it |

Files ending in `.test.ts` test the file with the matching name.

## Good to know

- **Your key** stays in `backend/.env`. Don't share that file.
- **Local use only.** The backend accepts requests addressed to this computer. Anyone who can open it can create an account, so putting it online would first need limits on sign-up and usage, and https.
- **Saved decisions** are stored in your browser (the latest 20 for each account, and for visitors). Decisions saved by `tiebreaker.html` don't appear here.
