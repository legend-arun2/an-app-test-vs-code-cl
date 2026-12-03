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

## Put it online

The whole app can run as one website on [Render](https://render.com), with accounts kept in a [Neon](https://neon.com) Postgres database. GitHub Pages can't run it, because Pages has no Python backend.

1. In Neon, create a project with **Postgres** only, then copy the connection string from **Connect**.
2. Push this project to GitHub.
3. In Render, choose **New**, then **Blueprint**, and pick the repository. Render reads `render.yaml`.
4. Type these values when Render asks. Never write them in a file that goes to GitHub.

| Name | Value |
|---|---|
| `DATABASE_URL` | The Neon connection string |
| `ANTHROPIC_API_KEY` | Your API key |
| `ADMIN_EMAIL` | The admin account's email |
| `INVITED_EMAILS` | Other emails allowed to sign up, separated by commas |

5. Open the `onrender.com` address and create the admin account straight away. To invite someone later, add their email to `INVITED_EMAILS` in Render's **Environment** settings.

Good to know:

- On the free plan the site sleeps when unused, so the first visit afterwards takes about a minute.
- There is no email check: whoever signs up first with an invited address gets that account.
- Removing an email from `INVITED_EMAILS` doesn't remove an existing account. Delete it on the **Admin** page.
- Accounts made on your computer aren't copied online.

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
| `backend/app/config.py` | Model name and settings such as the API key |
| `backend/app/schemas.py` | Shape of requests and AI answers |
| `backend/app/prompt.py` | Instructions given to Claude. Edit this to change how it answers |
| `backend/app/claude_service.py` | Calls Claude, checks the answer, explains errors |
| `backend/app/auth.py` | Sign up, log in, log out |
| `backend/app/users.py` | Stores accounts and sign-in sessions |
| `backend/app/database.py` | Connects to SQLite on your computer, or Postgres online |
| `backend/app/usage.py` | Daily limits on AI analyses |
| `backend/app/limits.py`, `headers.py` | Refuses oversized requests, and sets browser security headers |
| `backend/app/security.py` | Password hashing and session tokens |
| `backend/app/admin.py` | Lists and deletes accounts, for the admin only |
| `backend/app/site.py` | Serves the built screen when the app is online |
| `render.yaml` | How Render builds and runs the app |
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

Files ending in `.test.ts` test the file with the matching name.

## Good to know

- **Your key** stays in `backend/.env`. Don't share that file.
- **Who can use it.** On your computer the backend accepts only requests addressed to this computer. Online, only invited emails can create an account.
- **Limits.** Each account gets 10 AI analyses a day and the whole app 30 (the day changes at 00:00 UTC). Attempts that fail after reaching Claude count too. Change the numbers in `backend/app/config.py`, and still give your API key a low spend limit.
- **Log-in protection.** 5 wrong passwords lock that email for 15 minutes, and 30 log-in tries a minute across all emails pause new log-ins briefly.
- **Saved decisions** are stored in your browser (the latest 20 for each account, and for visitors).
