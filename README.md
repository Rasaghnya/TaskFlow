# TaskFlow

A dark-themed task manager with golden accents featuring Pomodoro focus sessions, XP/level-up gamification, task analytics, and real-time Firebase sync.

## Features

- **Task Management**: Create, search, filter (`Dashboard`, `Focus Today`, `Collaboration`), edit, complete, and delete tasks with priorities (`low`, `medium`, `high`, `urgent`), descriptions, deadlines, subtasks, tags, and recurring options.
- **Pomodoro Timer**: Built-in 25-minute focus timer tied to individual tasks, tracking completed sessions and total time spent per task with celebratory confetti on completion.
- **Gamification**: Earn XP for completing tasks (`10 XP` standard, `25 XP` urgent) and level up every `100 XP`, displayed alongside a daily completion goal ring and bar chart analytics.
- **Real-Time Sync & Offline Cache**: Powered by Firebase Authentication (Google Sign-In) and Cloud Firestore with persistent multi-tab local caching via IndexedDB.
- **Motivational Quotes**: Server-side `/api/quote` endpoint that fetches a short motivational quote via the `@google/genai` SDK (`gemini-helium`).
- **Data Export**: Export your task list as a JSON file directly from the dashboard.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, `@base-ui/react` UI components, Motion, Recharts, Lucide icons, Sonner toasts, `canvas-confetti`
- **Backend**: Express (`server.ts`) with Vite middleware in development
- **Database & Auth**: Firebase Authentication & Cloud Firestore (`firebase` v12)
- **AI Endpoint**: `@google/genai` (server-side only)

## Project Structure

```text
├── server.ts                  # Express server, Vite middleware, and /api/quote route
├── firebase-applet-config.json # Firebase client configuration and Firestore database ID
├── firebase-blueprint.json    # Firestore data schema blueprint
├── firestore.rules            # Firestore security rules
├── src/
│   ├── App.tsx                # Auth gating and root providers
│   ├── types.ts               # Shared TypeScript interfaces (Task, UserProfile, Quote)
│   ├── hooks/
│   │   ├── useAuth.tsx        # Google sign-in and user profile management
│   │   └── useTasks.tsx       # Real-time Firestore task queries and CRUD helpers
│   ├── lib/
│   │   ├── firebase.ts        # Firebase initialization with persistent local cache
│   │   └── utils.ts           # Tailwind class merging helper
│   └── components/
│       ├── Dashboard.tsx      # Main workspace, task list, Pomodoro timer, analytics
│       ├── Login.tsx          # Google sign-in landing view
│       ├── TaskModal.tsx      # Task configuration dialog
│       └── ui/                # Reusable UI primitives
└── .env.example               # Environment variable template
```

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project with Google Sign-In and Cloud Firestore enabled
- A Gemini API key (optional; required only for `/api/quote`)

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables (copy `.env.example` to `.env` or set them in your environment):

   | Variable | Description |
   | --- | --- |
   | `GEMINI_API_KEY` | Server-side API key used by `GET /api/quote` |
   | `APP_URL` | Hosted application URL |

3. Ensure `firebase-applet-config.json` points to your Firebase project and `firestoreDatabaseId`, and deploy `firestore.rules` to Firestore.

4. Start the development server (runs on port `3000`):

   ```bash
   npm run dev
   ```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Express + Vite development server on port `3000` |
| `npm run build` | Builds the production client bundle into `dist/` |
| `npm run preview` | Previews the built client bundle |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes the `dist/` build directory |

## API Endpoints

- `GET /api/quote` — Returns `{ "quote": string, "author": string }` generated on the server with `@google/genai`. Returns a JSON error status if `GEMINI_API_KEY` is missing or invalid.
