# GestureX — English to Indian Sign Language (ISL) Translator

**GestureX** is a full-stack web application that converts English text and speech into visual **Indian Sign Language (ISL)** representations. It combines a rule-based ISL grammar engine, real-world human hand reference photography, an interactive two-handed manual alphabet suite, and server-side AI sign synthesis for out-of-vocabulary words.

> **Disclaimer:** Illustrative and AI-generated signs should be verified against authoritative Indian Sign Language resources such as the Indian Sign Language Research and Training Centre (ISLRTC).

---

## Features

- **English to ISL Translation Engine**
  - **ISL Natural (SOV) Mode:** Reorders English Subject–Verb–Object sentences into natural ISL Subject–Object–Verb structure, omits common copulas/articles/prepositions (`is`, `are`, `am`, `a`, `an`, `the`, `in`, `at`, `on`, `for`, `by`, `from`, etc.), shifts time expressions to the start, and places WH-question words at the end.
  - **Direct Word-by-Word Mode:** Maps input words sequentially without syntactic reordering.
  - **Fingerspelling Fallback:** Automatically breaks unlisted words into two-handed ISL manual alphabet letters.
  - **Copyable Gloss & Grammar Notes:** Displays the uppercase ISL gloss string alongside explanations of the rules applied.
- **Voice Input (Speech-to-Sign)**
  - Uses the browser **Web Speech API** (`en-IN` locale) with explicit microphone permission checks (`getUserMedia`), live interim transcription, a pulsing listening banner, and actionable error messages.
  - Declares `"microphone"` in `metadata.json` (`requestFramePermissions`) for iframe compatibility.
- **Photorealistic Hand References & Upgraded Fallbacks**
  - Real-world studio photographs of human hands for core signs including `Namaste`, `Hello`, `Thank You`, `Help`, `You`, `I / Me`, `How / What`, `Friend`, `Water`, `Eat / Food`, `India`, `Telangana`, and `Hyderabad`.
  - Natural skin-toned vector diagrams with motion cues for signs without a studio photograph yet.
- **Server-Side AI Sign Generation**
  - Powered by `@google/genai` inside `server/geminiSignService.ts` (never exposed to the client).
  - Synthesizes structured ISL linguistic metadata (gloss, handshape, movement, facial expression, dominant/base hand actions, examples) and photorealistic hand imagery for unlisted words.
  - Protected by a 6-second timeout with an immediate visual fallback so translation never stalls.
  - Accessible both on-demand per unlisted word, via the **Auto-Generate** toggle during translation, and from the Dictionary page.
- **Interactive Sign Playback Player**
  - Step-by-step playback with play/pause, previous/next, restart, loop, fullscreen, playback speed controls, and optional browser text-to-speech (`speechSynthesis`).
- **ISL Alphabet & Numbers Learning Suite**
  - Interactive guide to the two-handed ISL manual alphabet (`A–Z`, including the `A-E-I-O-U` vowel mnemonic) and numbers (`0–10`).
  - Built-in practice quiz to reinforce recognition.
- **Searchable Sign Dictionary**
  - Filter curated signs by keyword, category (11 categories), and difficulty level.
- **Authentication, History & Admin Vocabulary Manager**
  - Sign up / sign in with demo Learner and Admin profiles.
  - Per-user translation history with replay and deletion controls.
  - Admin dashboard to add, edit, delete, or reset/seed signs in the dataset.
- **Dark & Light Theme**
  - Responsive Tailwind CSS v4 interface with persistent theme switching.

---

## Tech Stack

| Layer | Technology | Where & Why It Is Used |
| --- | --- | --- |
| **Frontend UI** | React 19, TypeScript, Tailwind CSS v4 | Component-based SPA for translation, learning, dictionary, history, and admin views. |
| **Icons & Motion** | `lucide-react`, `motion` | Consistent iconography and subtle UI transitions. |
| **Build Tool** | Vite 8 | Fast bundling and dev middleware integration inside Express. |
| **Backend Server** | Node.js, Express 4 (`tsx`) | REST API serving translation, dictionary CRUD, auth, history, and AI proxy routes on port `3000`. |
| **AI Service** | `@google/genai` (server-side) | Generates ISL linguistic metadata and imagery for out-of-vocabulary words while keeping API keys server-side. |
| **Data Store** | In-memory document collections | Simulates MongoDB collections (`signsDatabase`, `usersDatabase`, `historyDatabase`) initialized from `src/data/islSigns.ts`. Can be swapped for MongoDB / Atlas in production. |
| **Speech APIs** | Web Speech API & Speech Synthesis | Client-side voice-to-text input (`en-IN`) and spoken word pronunciation during playback. |

---

## System Architecture & Flow

```
[ React Frontend (Vite) ]
        │  HTTP JSON requests (/api/*)
        ▼
[ Express.js Server (server.ts, Port 3000) ]
   ├──► ISL Grammar Engine (src/utils/islGrammar.ts)
   │       • Cleans & normalizes input text
   │       • Matches multi-word phrases ("thank you", "how are you", ...)
   │       • Applies SOV reordering, copula drop, WH-final, time-initial rules
   │       • Maps words to signs or 2-handed fingerspelling
   ├──► Curated Sign Store (in-memory, seeded from src/data/islSigns.ts)
   └──► AI Sign Service (server/geminiSignService.ts)
           • Synthesizes linguistic plan + image for unlisted words
           • Returns resilient fallback on timeout or missing key
```

1. The user types or speaks an English sentence in **Translate**.
2. React sends `POST /api/translate` with the text, `grammarMode`, optional `userId`, and `autoGenerateWithGemini`.
3. Express runs `translateEnglishToISL` against `signsDatabase`.
4. If auto-generation is enabled, up to 3 unlisted words are passed to `generateISLSignWithGemini`, added to `signsDatabase`, and the sentence is re-translated.
5. If a `userId` is attached, a record is saved to `historyDatabase` and the user's translation count increments.
6. React renders the gloss, grammar notes, interactive **SignPlayer**, and lexical breakdown cards using photorealistic hand images when available.

---

## Project Structure

```
.
├── .env.example              # Environment variable template (no secrets)
├── index.html                # HTML entry point & metadata
├── metadata.json             # App metadata & iframe permissions (microphone)
├── package.json              # Scripts and dependencies
├── server.ts                 # Standalone Express + Vite dev/static server (port 3000)
├── tsconfig.json             # TypeScript configuration
├── vercel.json               # Vercel build, API rewrite & SPA routing config
├── vite.config.ts            # Vite bundler configuration
├── api/
│   └── index.ts              # Vercel Serverless Function entrypoint for /api/*
├── public/
│   └── images/               # Studio photographs of real human hands & UI visuals
├── server/
│   ├── app.ts                # Shared Express API routes (used by server.ts & Vercel)
│   └── geminiSignService.ts  # Server-side @google/genai ISL metadata & image synthesis
└── src/
    ├── App.tsx               # App shell, navigation & routing state
    ├── main.tsx              # React DOM entry point
    ├── index.css             # Tailwind CSS v4 import & global styles
    ├── components/
    │   ├── Footer.tsx        # Educational links & attribution footer
    │   ├── HandSvg.tsx       # Photo reference renderer (REAL_HAND_PHOTO_MAP) + vector fallback
    │   ├── Navbar.tsx        # Navigation bar, theme toggle & user/role menu
    │   ├── SignCard.tsx      # Dictionary & sign preview card
    │   └── SignPlayer.tsx    # Interactive step-by-step sign sequence player
    ├── context/
    │   ├── AuthContext.tsx   # Client auth & demo session state
    │   └── ThemeContext.tsx  # Light / dark mode context
    ├── data/
    │   ├── islAlphabet.ts    # Two-handed ISL alphabet (A–Z) & numbers (0–10)
    │   └── islSigns.ts       # Curated ISL vocabulary dataset
    ├── pages/
    │   ├── AdminPage.tsx     # CRUD manager & seed reset for signs
    │   ├── AuthModal.tsx     # Login & registration modal
    │   ├── DictionaryPage.tsx# Searchable lexicon & on-demand AI synthesizer
    │   ├── HistoryPage.tsx   # User translation history & replay
    │   ├── LearnPage.tsx     # Alphabet/numbers explorer & practice quiz
    │   └── TranslatePage.tsx # Main English-to-ISL workbench with voice input
    ├── services/
    │   └── api.ts            # Typed frontend client for /api/* endpoints
    ├── types/
    │   └── index.ts          # Shared TypeScript interfaces
    └── utils/
        └── islGrammar.ts     # Rule-based English-to-ISL grammar transformer
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service status check and total sign count. |
| `POST` | `/api/translate` | Translates English text to ISL (`text`, `grammarMode`, `userId`, `autoGenerateWithGemini`). |
| `POST` | `/api/ai/generate-sign` | Generates ISL metadata and an image for an unlisted word (`word`, `contextSentence`). |
| `GET` | `/api/signs` | Lists signs with optional `search`, `category`, and `difficulty` query filters. |
| `GET` | `/api/signs/:id` | Retrieves a single sign by ID. |
| `GET` | `/api/alphabet` | Returns the two-handed ISL alphabet (`A–Z`) and numbers (`0–10`). |
| `POST` | `/api/auth/register` | Registers a user account in the session store. |
| `POST` | `/api/auth/login` | Logs in an existing user (or creates an instant demo profile). |
| `GET` | `/api/auth/me` | Validates a Bearer session token and returns the user profile. |
| `GET` | `/api/history` | Fetches translation history (filterable by `userId`). |
| `DELETE` | `/api/history/:id` | Deletes a single history entry. |
| `DELETE` | `/api/history` | Clears history (all or scoped by `userId`). |
| `POST` | `/api/admin/signs` | Adds a new sign to the dataset. |
| `PUT` | `/api/admin/signs/:id` | Updates an existing sign. |
| `DELETE` | `/api/admin/signs/:id` | Deletes a sign from the dataset. |
| `POST` | `/api/admin/seed` | Resets the dictionary back to `INITIAL_ISL_SIGNS`. |

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- A modern Chromium-based browser (Chrome or Edge) for Web Speech API voice input
- Optional: a server-side `GEMINI_API_KEY` for live AI sign generation

### Environment Variables

Copy `.env.example` to `.env` and populate your values (never commit `.env` or expose keys in client code):

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```

### Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the full-stack server (Express + Vite middleware on port 3000)
npm run dev
```

Open `http://localhost:3000` in your browser.

### Available Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `tsx server.ts` | Runs Express with Vite middleware in development on port `3000`. |
| `start` | `tsx server.ts` | Starts the server on port `3000` (set `NODE_ENV=production` to serve `dist/`). |
| `build` | `vite build` | Builds the frontend production bundle into `dist/`. |
| `preview` | `vite preview` | Previews the built static frontend bundle. |
| `lint` | `tsc --noEmit` | Type-checks the TypeScript codebase. |
| `clean` | `rm -rf dist server.js` | Removes build artifacts. |

---

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. `vercel.json` automatically builds the Vite frontend into `dist/`, serves static images from `public/images/` as `/images/*`, and routes `/api/*` requests to the serverless Express handler in `api/index.ts`.
3. Optionally set `GEMINI_API_KEY` in **Vercel Project Settings → Environment Variables** to enable live AI sign generation.

> Note: On serverless platforms like Vercel, the in-memory collections (`signsDatabase`, `usersDatabase`, `historyDatabase`) reset on cold starts. Connect a persistent database (e.g., MongoDB Atlas or Firestore) for durable storage.

---

## Demo Accounts

Two demo profiles are pre-seeded in `server/app.ts` for testing user history and the admin vocabulary manager:

- **Learner:** `learner@gesturex.org`
- **Admin:** `admin@gesturex.org`

> Note: Demo authentication is simplified for local prototyping. Before deploying publicly, replace the in-memory store with a persistent database, hash passwords with `bcrypt`, sign verified JWTs, and enforce server-side role checks on `/api/admin/*` routes.

---

## Microphone Input Notes

- Voice input relies on `window.SpeechRecognition` / `window.webkitSpeechRecognition`, supported best in Google Chrome and Microsoft Edge.
- Grant microphone permission when prompted by your browser (check the site lock/settings icon in the address bar if blocked).
- In embedded previews, microphone access requires `requestFramePermissions: ["microphone"]` in `metadata.json`.

---

## Future Roadmap

- Replace in-memory collections with **MongoDB / MongoDB Atlas** (via Mongoose) for durable persistence across restarts.
- Harden authentication with `bcrypt` password hashing, signed JWTs, and role-based middleware on admin endpoints.
- Expand studio-verified human hand photography and video clips across all dictionary categories in alignment with ISLRTC references.
- Enhance NLP grammar processing for compound tenses, negation markers, and regional ISL dialect variations.
