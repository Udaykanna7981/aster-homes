# Aster Homes

An independent full-stack real-estate web application with a React, Vite, Tailwind CSS v4, and React Router frontend backed by a Node.js, Express, and Supabase PostgreSQL REST API. Seeded properties and contact profiles are fictional demonstration records.

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router, Lucide React
- **Backend:** Node.js, Express 5, `pg` (`node-postgres`), `dotenv`
- **Database:** Supabase Managed PostgreSQL

## Project Structure

```text
REA/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthModal.jsx
│   │   │   ├── ContactModal.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Header.jsx
│   │   │   └── PropertyCard.jsx
│   │   ├── hooks/
│   │   │   └── useFavorites.js
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── PostPropertyPage.jsx
│   │   │   ├── PropertiesPage.jsx
│   │   │   └── PropertyDetailsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── db/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── scripts/
│   │   └── setup-database.js
│   ├── src/
│   │   ├── routes/
│   │   │   ├── locations.js
│   │   │   └── properties.js
│   │   ├── db.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

In PowerShell, use `npm.cmd` if script execution policy blocks `npm`:

```powershell
cd client
npm.cmd install

cd ..\server
npm.cmd install
```

### 2. Configure Supabase PostgreSQL

1. Sign in to [Supabase](https://supabase.com) and create a new project (e.g. `aster-homes`).
2. Open **Project Settings -> Database -> Connection string** (or click **Connect** in the project header).
3. Copy the **URI** connection string (Transaction Pooler or Session Pooler URI recommended for local apps, or Direct URI).
4. Copy `server/.env.example` to `server/.env` and paste your connection string into `DATABASE_URL=`:

```env
PORT=3001
DATABASE_URL=postgresql://postgres.<project-ref>:<your-password>@aws-0-<region>.pooler.supabase.com:6543/postgres
```

Never commit `server/.env` to Git (`.env` is already ignored in `.gitignore`).

### 3. Apply Schema and Seed Data

From `server/`:

```powershell
npm.cmd run db:setup
```

This connects securely with SSL to Supabase, applies `db/schema.sql`, and upserts 25 sample Bengaluru listings across Whitefield, Electronic City, Marathahalli, Sarjapur Road, HSR Layout, BTM Layout, Koramangala, Indiranagar, Bellandur, and Hebbal without creating duplicates when re-run.

### 4. Run Locally

Start the Express API (port `3001`) and Vite frontend (port `5173`) in separate terminals:

```powershell
# Terminal 1 (Backend)
cd server
npm.cmd run dev

# Terminal 2 (Frontend)
cd client
npm.cmd run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:3001`.

### 5. Production Build

```powershell
cd client
npm.cmd run build
```

## API Endpoints

- `GET /api/health` — Returns API status and PostgreSQL connection status (`connected`, `not_configured`, or `disconnected`).
- `GET /api/properties` — Lists properties with filtering, sorting, and pagination (`city`, `locality`, `listing_type`, `property_type`, `bhk`, `min_bhk`, `min_price`, `max_price`, `furnishing`, `featured`, `q`, `sort`, `page`, `limit`).
- `GET /api/properties/:id` — Returns a single property by ID.
- `POST /api/properties` — Creates a new property listing with server-side input validation.
- `GET /api/locations` — Returns distinct cities and localities with listing counts.
