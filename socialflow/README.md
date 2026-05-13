# SocialFlow AI — Full-Stack Setup Guide

## Project Structure

```
socialflow/
├── package.json          ← root (concurrently)
├── server/               ← Express + MongoDB backend
│   ├── .env              ← environment variables
│   ├── index.js          ← server entry point
│   ├── config/db.js      ← MongoDB connection
│   ├── middleware/       ← auth, errorHandler, validators
│   ├── models/           ← Mongoose models
│   ├── routes/           ← Express routers
│   ├── controllers/      ← request handlers
│   ├── services/         ← Gemini AI service
│   └── utils/jwt.js      ← JWT helpers
└── client/               ← React + Vite frontend
    ├── index.html
    ├── vite.config.js    ← proxy: /api → localhost:4000
    └── src/
        ├── main.jsx
        ├── App.jsx       ← full UI
        ├── api.js        ← axios client + services
        └── store.js      ← zustand stores
```

## Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- MongoDB Atlas account (URI in `.env`)
- Google Gemini API key (in `.env`)

## Quick Start

### 1. Install all dependencies

```bash
# From the socialflow/ root folder:
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

Or use the shortcut:
```bash
npm run install:all
```

### 2. Configure environment

The `server/.env` file is pre-configured. Update values if needed:

```env
PORT=4000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Run both servers (recommended)

```bash
# From socialflow/ root:
npm run dev
```

This starts:
- **Backend**: http://localhost:4000
- **Frontend**: http://localhost:5173

### 4. Or run them separately

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

## API Endpoints

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | /api/auth/signup | Register | Public |
| POST | /api/auth/login | Login | Public |
| GET | /api/auth/me | Get profile | ✓ |
| PUT | /api/auth/profile | Update profile | ✓ |
| GET | /api/workspaces | List workspaces | ✓ |
| POST | /api/workspaces | Create workspace | ✓ |
| POST | /api/ai/generate | Generate content | ✓ |
| POST | /api/ai/regenerate | Regen content | ✓ |
| GET | /api/content | List content | ✓ |
| POST | /api/content | Save content | ✓ |
| GET | /api/content/stats | Dashboard stats | ✓ |
| GET | /api/schedule | Get scheduled | ✓ |
| POST | /api/schedule | Schedule post | ✓ |
| GET | /api/export/markdown | Export .md | ✓ |
| GET | /api/export/json | Export .json | ✓ |
| GET | /api/export/pdf | Export .html | ✓ |
| GET | /api/export/zip | Export .zip | ✓ |
| GET | /api/health | Health check | Public |

## Health Check

```bash
curl http://localhost:4000/api/health
```

## Tech Stack

- **Frontend**: React 18, Vite, Zustand, Axios, react-hot-toast
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT
- **AI**: Google Gemini 1.5 Flash
- **Exports**: archiver (ZIP), HTML/PDF, Markdown, JSON
