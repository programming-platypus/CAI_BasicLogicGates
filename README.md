# Logic Gates Learning App

The app uses a React/Vite frontend, an Express API, and MariaDB for accounts and application data.

## Source layout

- `src/App.tsx` owns application state, authentication, and view routing.
- `src/views/` contains the landing, learning, results, and teacher screens.
- `src/components/` contains reusable graphics and navigation UI; `src/utils/` contains shared helpers.
- `src/api.ts` is the frontend API client.
- `server/` contains the Express API and database setup; `database/schema.sql` defines the MariaDB tables.

## Downloads and requirements

Install these before setting up the app:

- **Node.js 20 or newer (LTS recommended):** [Download Node.js](https://nodejs.org/en/download). The installer includes `npm`, which installs the app's JavaScript dependencies.
- **MariaDB Server:** [Download MariaDB Community Server](https://mariadb.org/download/). Keep it running while using the app. During installation, note the database username and password. That account must be allowed to create a database and tables.

Optional:

- **Git:** [Download Git](https://git-scm.com/downloads) if you plan to clone the project instead of receiving its folder as a ZIP.
- **Visual Studio Code:** [Download VS Code](https://code.visualstudio.com/Download), if you want to edit and run the project in VS Code. It is not required to run the app.

After installing Node.js, open PowerShell and check that both Node.js and npm are available:

```powershell
node --version
npm --version
```

Both commands should print a version number.

## Get the project

Open PowerShell in the project folder. If you have the project as a ZIP, extract it first and change to the extracted folder. If you have a Git repository URL, you can instead clone it:

```powershell
git clone <repository-url>
Set-Location <repository-folder>
```

## Configure MariaDB

In PowerShell, create your local environment file:

```powershell
Copy-Item .env.example .env
```

Open `.env` in a text editor and set:

- `DB_HOST` and `DB_PORT` to your MariaDB server address and port (the defaults work for a local default installation).
- `DB_USER` and `DB_PASSWORD` to a MariaDB account allowed to create the app database and tables.
- `DB_NAME` to the database name to create (default: `logic_gates`).
- `SEED_STUDENT_PASSWORD` and `SEED_TEACHER_PASSWORD` to different, unique passwords of at least 12 characters.

Keep `.env` private; it is excluded from Git.

## Install and initialize

```powershell
npm install
npm run db:setup
```

`npm install` downloads the app's dependencies. `npm run db:setup` creates the database and schema, then seeds the course modules, lessons, flashcards, quizzes, final exam, sample accounts, and initial sample records. It does not overwrite passwords for accounts that already exist.

Sample account IDs are `TUPC-26-0101` (student) and `PROF-01` (teacher). Sign in with the corresponding student or teacher seed password from `.env`. `TUPC-26-0102` is pre-registered but unactivated and can be activated with its registered ID and full name. Users can change their password after signing in.

## Run locally

Start the API and frontend in **separate PowerShell terminals**, from the project folder. Keep both terminals open while using the app.

Terminal 1 — API:
```powershell
npm run dev:api
```

Terminal 2 — frontend:
```powershell
npm run dev
```

Open the local URL printed by Vite in the frontend terminal (usually `http://localhost:5173/`). Vite proxies `/api` requests to the API on port `3001` by default; change `API_PORT` in `.env` if needed.

## Stored data

MariaDB stores user accounts and hashed passwords, sessions, per-user appearance settings, course content, flashcard progress and starred cards, quiz and final-exam attempts, in-progress final exams, calendar events, and user memos. Quiz and exam scores are calculated by the API from the stored question bank.

## Validation

```powershell
npm run lint
npm run build
```
