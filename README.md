# Picsart Academy – Authentication App

A registration / login application built with **Frontend** (HTML/CSS/JS) + **Backend** (Node.js, Express) + **PostgreSQL**.

The backend serves the frontend itself, so the entire application is accessible through a single URL: **http://localhost:3001**

---

## Quick Start (For Instructors / New Users)

The easiest way to get started is Docker. There is no need to install Node.js or PostgreSQL separately.

1. Install and **start** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows / macOS / Linux). Wait until you see "Docker is running" at the bottom.
2. Open the project folder (first **Extract** the ZIP file) and open a terminal in that folder:
   - **Windows:** Click the address bar inside the folder, type `cmd`, and press Enter.
   - **macOS / Linux:** Open Terminal → `cd path/to/picsart-auth`
3. Run:

   ```bash
   docker compose up --build
   ```

   The first run takes approximately 2–5 minutes (Docker downloads the required images).

4. When the terminal displays `Server is running on http://localhost:3001`, open the following URL in your browser: **http://localhost:3001**

To stop the application, press `Ctrl+C` (or run `docker compose down` from another terminal).

---

## Option 1: Docker (Recommended)

| Action | Command |
|---|---|
| Start (first run / after code changes) | `docker compose up --build` |
| Start in the background | `docker compose up -d` |
| View logs | `docker compose logs -f app` |
| Stop (data is preserved) | `docker compose down` |
| Stop and **delete the database** | `docker compose down -v` |

### What happens automatically?

- A PostgreSQL 16 container is started (data is stored in the `pgdata` volume).
- The backend waits until the database is ready and automatically creates the `students` table using `db/init.sql`.
- The application runs with default values and requires **no additional configuration**. Optionally, copy `.env.example` → `.env` and change the passwords.

> If you change `DB_PASSWORD` in `.env` after the database has already been initialized, the old password will remain stored in the volume. Solution: run `docker compose down -v`, then run `docker compose up --build` again.

---

## Option 2: Without Docker (Local Setup)

Requirements: **Node.js 20+** and **PostgreSQL 14+**.

1. Create the database and user (using `psql` or pgAdmin):

   ```sql
   CREATE USER picsart_user WITH PASSWORD 'your_password';
   CREATE DATABASE picsart_auth OWNER picsart_user;
   ```

2. Configure the backend:

   ```bash
   cd backend
   cp .env.example .env          # Windows (cmd): copy .env.example .env
   ```

   Open `backend/.env` and set `DB_PASSWORD` (the same password used in Step 1) and `JWT_SECRET`.

   To generate a `JWT_SECRET`, run:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Install dependencies and start the application:

   ```bash
   npm install
   npm start          # or: npm run dev (with automatic restarts)
   ```

   The `students` table is created automatically when the server starts (`db/init.sql`).

4. Open **http://localhost:3001**

### Environment Variables (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `3001` |
| `DB_HOST` / `DB_PORT` | PostgreSQL host and port | `localhost` / `5432` |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` | Database credentials | `picsart_auth` / `picsart_user` / — |
| `DATABASE_URL` | Alternative to the variables above (e.g. `postgres://user:pass@host:5432/db`) | — |
| `JWT_SECRET` | **Required.** Secret key used to sign tokens | — |
| `COOKIE_SECURE` | Set to `true` only when using HTTPS | `false` |

---

## Frequently Encountered Issues

| Error / Symptom | Cause and Solution |
|---|---|
| `Cannot connect to the Docker daemon` / `docker: command not found` | Docker Desktop is not installed or is not running. Open it and wait until it is ready. |
| `port is already allocated` / `EADDRINUSE: 3001` | Port 3001 is already in use. Stop the application using that port, or change `"3001:3001"` → `"3002:3001"` in `docker-compose.yml` and open `http://localhost:3002`. |
| `JWT_SECRET is not set` | (Without Docker) You have not created `backend/.env`. See Option 2, Step 2. |
| `password authentication failed for user` | The `DB_PASSWORD` in `.env` does not match the actual database password. With Docker, run `docker compose down -v`. |
| `Waiting for database (n/30)` for an extended period | The database is still starting, or (without Docker) PostgreSQL is not running / `DB_HOST` is incorrect. |
| "Server error" after registration | Check the terminal logs. They contain the actual error details. |
| `docker compose` command not found on Windows | On older versions, try `docker-compose up --build`. |

---

## API

| Method | Path | Description | Protected |
|---|---|---|---|
| POST | `/api/auth/register` | User registration (`full_name`, `email`, `password` ≥ 8 characters) | — |
| POST | `/api/auth/login` | User login (JWT stored in an HttpOnly cookie, valid for 1 hour) | — |
| POST | `/api/auth/logout` | User logout | — |
| GET | `/api/auth/profile` | Retrieve profile information | ✔ |
| PATCH | `/api/auth/profile` | Update name | ✔ |
| PATCH | `/api/auth/password` | Change password | ✔ |
| DELETE | `/api/auth/account` | Delete account | ✔ |
| GET | `/api/health` | Check server status | — |
| GET | `/api/db-test` | Check database connection | — |

---

## Project Structure

```text
picsart-auth/
├── frontend/            index.html, style.css, script.js
├── backend/             server.js, db.js, package.json, .env.example
├── db/                  init.sql   (students table schema)
├── Dockerfile
├── docker-compose.yml
├── .env.example         (optional Docker Compose configuration)
└── README.md
```

---

## Instructions for Submitting the Project to the Instructor

- Send the project as a **ZIP file** (or provide a GitHub link), **excluding** `node_modules/` and all `.env` files. These files are not required for submission and may contain sensitive information.
- The instructor only needs to install Docker Desktop and follow the steps in the "Quick Start" section.

