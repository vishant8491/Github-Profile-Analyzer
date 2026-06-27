# GitHub Profile Analyzer API

Node.js + Express backend that fetches a GitHub user's public profile,
extracts useful insights, and stores them in a MySQL database.

## Tech Stack

- **Node.js** + **Express.js** — server and routing
- **MySQL** (via `mysql2` driver) — data storage
- **GitHub Public API** — third-party data source (no auth needed for public profiles)
- **Axios** — HTTP client for calling GitHub's API

## Project Structure

```
src/
├── config/db.js              # MySQL connection pool + table setup
├── services/githubService.js # Calls the GitHub public API
├── db/profileRepository.js   # SQL queries (insert/select)
├── controllers/profileController.js  # Request handling logic
├── routes/profileRoutes.js   # URL → controller mapping
└── server.js                 # App entry point
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|--------------|
| POST | `/api/analyze/:username` | Fetches a GitHub profile, stores insights in MySQL |
| GET | `/api/profiles` | Returns all stored/analyzed profiles |
| GET | `/api/profiles/:username` | Returns one stored profile |

### Example

```bash
curl -X POST http://localhost:3000/api/analyze/iamvtyagi
curl http://localhost:3000/api/profiles
curl http://localhost:3000/api/profiles/iamvtyagi
```

## Database Schema

```sql
CREATE TABLE profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255),
  bio TEXT,
  public_repos INT DEFAULT 0,
  followers INT DEFAULT 0,
  following INT DEFAULT 0,
  avatar_url VARCHAR(500),
  account_created_at DATETIME,
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

This table is created automatically the first time the server starts —
you don't need to run this manually, but it's documented here per the
assignment's "database schema" requirement.

## Setup — Step by Step (if this is your first time using MySQL)

### 1. Create a free MySQL database on Aiven

Render's free tier doesn't include MySQL hosting, so the database lives
on **Aiven** (free MySQL, no credit card required) and only the Node.js
app is deployed on Render.

1. Go to [aiven.io](https://aiven.io/free-tier) and sign up (no card needed).
2. Create a new service → choose **MySQL** → select the **Free** plan.
3. Wait ~2 minutes for it to provision.
4. On the service's Overview page, find **Connection details** —
   you'll see Host, Port, User, Password, and Database name.

### 2. Configure your local `.env`

```bash
cp .env.example .env
```

Fill in the values from Aiven's Connection details:

```
DB_HOST=your-service-name.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=your_actual_password
DB_NAME=defaultdb
PORT=3000
```

### 3. Install and run

```bash
npm install
npm start
```

You should see:
```
[db] profiles table ready
[server] running on http://localhost:3000
```

If you see a connection error instead, double-check the `.env` values
match exactly what Aiven's dashboard shows — a common mistake is leaving
out the port number, which is NOT the default 3306 on Aiven.

### 4. Test it

```bash
curl -X POST http://localhost:3000/api/analyze/torvalds
curl http://localhost:3000/api/profiles
```

## Deployment (Railway)

1. Push this code to a GitHub repository.
2. Go to [railway.com](https://railway.com) → New → Web Service → connect your repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add the same environment variables from your `.env` file under
   Render's **Environment** tab (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD,
   DB_NAME).
6. Deploy. Render gives you a live URL like `https://your-app.onrailway.com`.

## What's been tested, and what requires a live MySQL connection

To be transparent about exactly what was verified before this was handed
to you:

**Verified directly, in this environment:**
- The full HTTP request/response cycle for all 3 endpoints (analyze,
  list, get-one), tested end-to-end through real Express routing with a
  mocked database layer — confirmed correct status codes (201, 200, 404)
  and response shapes.
- The GitHub API integration code's data-transform logic, verified
  against a realistic sample GitHub API response.
- A live call to the real GitHub API (`api.github.com/users/octocat`)
  was attempted, but this sandbox's shared IP had already hit GitHub's
  60-requests/hour unauthenticated rate limit from other activity — the
  code's 429 error handling correctly caught and reported this. On your
  own machine, with your own IP, this will work normally.
- The SQL INSERT statement's placeholder count was manually checked
  against its column list (8 and 8 — a mismatch here is one of the most
  common MySQL bugs).

**Not run here — requires your actual Aiven MySQL connection:**
- Live execution of the `CREATE TABLE` and `INSERT ... ON DUPLICATE KEY
  UPDATE` statements against a real MySQL server. This sandbox could not
  install a MySQL server (the package mirror returned a 404 for the
  `mysql-server` package), so the SQL was checked carefully by hand
  rather than actually executed.

**Recommended before you submit:** run through the "Test it" steps above
yourself once your Aiven database is connected, and confirm you get a
real 201 response with real GitHub data. If anything errors, paste me
the exact error message and I'll help debug it — don't submit without
seeing it work at least once end-to-end.

## Postman Collection

Import these 3 requests into Postman:
1. `POST {{base_url}}/api/analyze/octocat`
2. `GET {{base_url}}/api/profiles`
3. `GET {{base_url}}/api/profiles/octocat`

Set `base_url` as a Postman environment variable — `http://localhost:3000` 
locally, or your Railway URL once deployed (e.g. https://github-profile-analyzer-production-c350.up.railway.app).
