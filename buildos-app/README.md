# BuildOS

```
buildos-app/
├── client/   React + Vite + Tailwind (landing page, register, dashboard placeholder)
└── server/   Express + MongoDB (register, /me)
```

## Setup
1. Make sure MongoDB is running locally, or put an Atlas connection string in `server/.env`.
2. Server:
   ```bash
   cd server
   npm install
   npm run dev        # http://localhost:5000
   ```
3. Client (second terminal):
   ```bash
   cd client
   npm install
   npm run dev        # http://localhost:5173
   ```
4. Open http://localhost:5173/register and create an account.

## API
| Method | Route | Description |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/auth/register | Create company + admin user, returns JWT |
| GET | /api/auth/me | Current user (Bearer token) |

Change `JWT_SECRET` in `server/.env` before deploying anywhere.
