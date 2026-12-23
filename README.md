# WALIULLAH AI

A multilingual AI assistant supporting **Pashto (پښتو)**, **English**, **Urdu (اردو)**, and **Persian (فارسی)** with automatic RTL/LTR detection, real-time server-side streaming via Gemini, Markdown and syntax-highlighted code blocks, document analysis, and image understanding.

## Features

- **Multilingual UI & AI**: Pashto, English, Urdu, and Persian with automatic script detection, proper RTL/LTR layouts, and localized navigation and error messages.
- **Real-Time Streaming Chat**: Server-side streaming responses via `@google/genai` (`gemini-helium`), stop generation, regenerate, copy message, copy code, timestamps, and auto-scroll.
- **Specialized Modes**: General, Writing, Coding, Translation, Mathematics, Education, Creative Writing, Document Analysis (PDF/TXT/MD/CSV/JSON), and Image Understanding (PNG/JPEG/WebP/GIF).
- **Conversation Management**: Search, rename, delete, JSON export, and grouped history (`Today`, `Yesterday`, `Earlier`).
- **Design System**: Dark mode (`#080B10` / `#111722` / `#10B981` emerald accent) and light mode, mobile-first drawer navigation, collapsible desktop sidebar, original SVG brand mark, favicon, app icon, and brief splash screen.
- **Honest Local Persistence**: Because Firebase setup was declined during generation, conversations, preferences, and local display name are currently saved locally in browser `localStorage`.

---

## 1. Local Development

```bash
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` inside `.env`, then run:

```bash
npm run dev
```

Open `http://localhost:3000`.

### Production Server

```bash
npm run build:local
NODE_ENV=production npm start
```

---

## 2. Gemini AI Backend Configuration

All Gemini API calls run exclusively on the server (`server.ts`) so your API key is never exposed in the frontend bundle.

Environment variables:

- `GEMINI_API_KEY` (required on server): Your Gemini API key from Google AI Studio.
- `PORT` (optional): Server port (default `3000`).
- `ALLOWED_ORIGINS` (optional): Comma-separated origins allowed to call `/api/*` (for example `https://afridihaseeb360-arch.github.io` when GitHub Pages calls a separately hosted backend).
- `VITE_API_URL` (optional at frontend build time): Base URL of your hosted backend server when deploying the frontend statically to GitHub Pages.

---

## 3. GitHub Pages Deployment

The Vite config defaults production builds to `base: '/WALIULLAH-AI/'`, and `.github/workflows/deploy.yml` builds and deploys `./dist` using official GitHub Pages actions.

1. Push this repository to GitHub as `WALIULLAH-AI`.
2. Open **Settings → Pages → Build and deployment** and select **GitHub Actions**.
3. If you host `server.ts` separately (for example on Cloud Run, Render, or Railway), set the repository variable `VITE_API_URL` under **Settings → Secrets and variables → Actions → Variables** to that backend URL, and add `https://afridihaseeb360-arch.github.io` to `ALLOWED_ORIGINS` on your backend.
4. Push to `main` (or trigger the workflow manually). Your site will publish to:
   `https://afridihaseeb360-arch.github.io/WALIULLAH-AI/`

> **Important**: GitHub Pages only serves static files. It cannot run `server.ts` or securely store `GEMINI_API_KEY`. Without a hosted backend URL set in `VITE_API_URL`, the UI will load normally and clearly inform users that `/api/chat` is unreachable.

---

## 4. Optional Firebase Setup (Cloud Sync & Auth)

Firebase was not initialized in this workspace because setup was declined. If you decide to add cloud accounts and Firestore sync later:

1. Create a Firebase project in the Firebase Console.
2. Enable **Authentication** (Email/Password and Google Sign-In) and **Cloud Firestore**.
3. Add authorized domains (`afridihaseeb360-arch.github.io` and `localhost`).
4. Install `firebase` and store client config in `VITE_FIREBASE_*` variables.
5. Structure Firestore collections privately per user:
   - `users/{userId}/profile`
   - `users/{userId}/preferences`
   - `users/{userId}/conversations/{conversationId}/messages/{messageId}`
6. Enforce strict rules so users can only access documents under `users/$(request.auth.uid)`.

---

## 5. Android Packaging (Capacitor)

A ready-to-use `capacitor.config.ts` and SVG app icon (`public/app-icon.svg`) are included. No APK has been built yet; to build one locally with Android Studio installed:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
VITE_BASE_PATH=./ npm run build
npx cap add android
npx cap sync android
npx cap open android
```

From Android Studio, build a debug or signed release APK via **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
Note: For mobile builds connecting to your server backend, set `VITE_API_URL` to your HTTPS backend URL before running `npm run build`.
