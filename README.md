# ApplyTrack — Placement Application Tracker

A small MERN application that helps students manage internship and job applications, track their progress, and keep upcoming deadlines in one place. Built as a focused technical-assessment project for Frigga Cloud Labs.

## Problem and user workflow

During placement season, opportunities are often scattered across spreadsheets, emails and job portals. ApplyTrack provides a single local workspace:

1. Save an opportunity by entering its company, role, job type, location and optional URL.
2. Record the applied date, next deadline and notes.
3. Update the status as the application moves through Saved, Applied, Assessment, Interview, Offer or Rejected.
4. Search, filter and sort opportunities, check deadlines and remove records.

## Features

- Responsive React dashboard: application counts, pipeline breakdown, separate upcoming and overdue deadlines (up to four per group).
- Create, read, update and delete applications using a REST API.
- Search by company, role or location; filter by status; sort by deadline, company or newest.
- Inline status updates, edit form and deletion confirmation.
- Persistent MongoDB storage in normal mode; a disposable real MongoDB instance for demonstration and automated tests.
- Required-field, length, enum, date, URL and ID validation.
- Clear API errors, loading/empty states and database connection health endpoint.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React + Vite | Frontend UI and production build |
| Node.js + Express | REST API and static frontend serving |
| MongoDB + Mongoose | Document storage, schema and queries |
| JavaScript (ES modules) | Shared language for UI and API |
| Supertest + Node test runner | Automated API verification |
| mongodb-memory-server | Actual temporary MongoDB for tests/demo |

## Architecture

```mermaid
flowchart LR
  U[Browser / React] -->|HTTP JSON| R[Express routes]
  R --> C[Controllers]
  C --> V[Validation]
  V --> M[Mongoose application model]
  M --> D[(MongoDB)]
  R --> E[Central error handler]
```

The frontend calls relative `/api` URLs. In development Vite proxies them to Express; in production Express serves the generated frontend and the API on the same origin.

```text
ApplyTrack/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/          # Dashboard, form, API client, styling
├── server/
│   ├── app.js        # Express application factory
│   ├── index.js      # Startup and graceful shutdown
│   ├── config/       # MongoDB connection
│   ├── controllers/  # CRUD handlers
│   ├── middleware/   # Central error responses
│   ├── models/       # Mongoose schema and enums
│   ├── routes/       # REST route definitions
│   └── utils/        # Input validation
├── scripts/demo.js   # Temporary database + fictional seed records
├── tests/            # Integration tests against genuine MongoDB
├── docs/             # Testing and development activity records
├── .env.example
├── package.json
└── package-lock.json
```

## Install and run

Prerequisite: **Node.js 22.12+ or Node.js 24 LTS**, npm and Git (if cloning).

```bash
npm ci
```

### Option A: quick evaluation demo (no MongoDB account required)

```bash
npm run demo
```

Open **http://127.0.0.1:5000**. The first run downloads a compatible MongoDB binary from the MongoDB distribution service if not already available. The script starts a genuine local MongoDB process with six fictional sample applications, builds and serves React, and shuts down on Ctrl+C. Demo changes are temporary; the database is removed when the process stops.

### Option B: persistent local or Atlas MongoDB

1. Start MongoDB Community Server locally, or use an existing Atlas database.
2. Copy `.env.example` to `.env`. On Windows PowerShell: `Copy-Item .env.example .env`.
3. Set `MONGO_URI` to a working connection URL. Default local URL: `mongodb://127.0.0.1:27017/applytrack`. Do not commit real credentials.
4. Start development:

```bash
npm run dev
```

Open **http://127.0.0.1:5173**. Express listens at port 5000 by default. The production build can be run with:

```bash
npm run build
npm start
```

Open **http://127.0.0.1:5000**. With a persistent MongoDB server, records survive application restarts.

## REST API

| Method | Route | Purpose | Success |
| --- | --- | --- | --- |
| GET | /api/health | Check MongoDB connectivity | 200 |
| GET | /api/applications | List; accepts `?status=Applied&q=cloud` | 200 |
| GET | /api/applications/:id | Read one | 200 |
| POST | /api/applications | Create | 201 |
| PATCH | /api/applications/:id | Update provided fields | 200 |
| DELETE | /api/applications/:id | Remove | 204 |

Example request body for POST:

```json
{
  "company": "Example Labs",
  "role": "Software Developer Intern",
  "jobType": "Internship",
  "status": "Applied",
  "location": "Hyderabad",
  "appliedOn": "2026-12-18",
  "deadline": "2026-12-30",
  "notes": "Review application requirements."
}
```

Success responses use `{"data": ...}`; delete has an empty body. Invalid input returns 400, unknown record/route 404, too-large JSON 413, database-unavailable health 503, and unexpected errors 500 with a general message. Company and role are required; other fields have defaults. User-provided search input is treated literally, and permitted updates are whitelisted.

## Database design

The `applications` collection stores company, role, location, jobType, status, appliedOn, deadline, link, notes, timestamps and MongoDB's unique `_id`. The schema includes size/enum/date validation and a compound index on status and deadline. Dates are calendar-date strings, avoiding timezone conversion of date-only inputs. This application intentionally uses one collection, since each application and its notes are independently managed.

## Testing and debugging

```bash
npm test
```

The integration suite creates a disposable MongoDB instance (not a mock), checks REST requests using Supertest and verifies real stored records. It covers CRUD, filters, validation, malformed JSON, missing/invalid IDs and rejection of empty PATCH requests without modifying the stored document. The final local Windows run on 18 December 2026 reported **14 tests passed, 0 failed, 0 skipped**; the React production build also succeeded. See [testing notes](docs/TESTING.md) for observed results and manual checks.

## Demonstration screenshots

The screenshots below show the running demo with sample records stored in a genuine temporary MongoDB instance. The original dashboard, form and mobile screenshots are from the initial version; the final dashboard and status update were captured after the Code0 improvements. Sample data is for demonstration only.

![Dashboard](docs/dashboard.png)

[Application form](docs/application-form.png) · [Mobile view](docs/mobile.png) · [Final dashboard](docs/final-dashboard.webp) · [Final status-update example](docs/final-status-update.webp)

## Code0 development experience

The initial implementation was scaffolded with ChatGPT assistance. I then used the **Frigga Code0 VS Code extension**, with Codex as its AI provider, for three substantive development activities against the local ApplyTrack source.

| Activity | How Code0 helped | Independent verification / outcome |
| --- | --- | --- |
| Architecture exploration | Analysed React components, Express API routing, Mongoose schema, validation and data flow, citing source paths and functions. | Reviewed the returned architecture and compared it with the running application and passing API integration suite. No code changed during this analysis. |
| Deadline display improvement | Diagnosed why overdue records could occupy the four slots intended for upcoming deadlines; implemented separate Upcoming and Overdue groups in `client/src/App.jsx`. Each group displays up to four records, sorted by deadline, and excludes Offer/Rejected. | Ran `npm run build` and `npm test` (13/13 at that stage), restarted the demo and inspected the new panel, including its overdue empty state. Code0 reported checks for ordering, limits and badges; an actual overdue-record example was not independently demonstrated in the supplied screenshots. |
| API integration test improvement | Added a test in `tests/applications.test.js` verifying that an empty PATCH body returns HTTP 400 and leaves the entire MongoDB document unchanged. | Code0's own integration run was blocked by filesystem permissions. I ran `npm test` from my Windows terminal and obtained **14/14 passing**, with zero failures or skips. |

See the [Code0 activity log](docs/CODE0_ACTIVITY_LOG.md) and [testing notes](docs/TESTING.md) for details.
## Known limitations

- Single-user, local-first workspace. No authentication or role-based access; the server binds to localhost. Do not deploy as a public data-entry service without adding authentication and authorization.
- No file uploads, employer contact integration or automated email reminders.
- Listing all applications is appropriate for a small personal dataset; high-volume use would need pagination.
- Each deadline group displays up to four records; the upcoming count includes all eligible future deadlines. Dates are stored as date-only strings. Other clients do not automatically synchronize.
- The temporary demo database resets on exit. Use a persistent MongoDB connection for real data.
- If the MongoDB binary download is restricted, run with your own local or Atlas MongoDB instance.

## Author

Shaik Fayaz — 5th year CSE (IDP), JNTUH.
