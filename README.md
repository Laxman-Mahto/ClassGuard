<div align="center">

# 🛡️ ClassGuard

### Real-time exam monitoring for in-class, paper-based tests

Questions on-screen, answers on paper — ClassGuard watches for tab switches, split-screen, and app-switching in real time, so a teacher always knows what's actually happening across the room.

<p>
<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white"/>
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/TailwindCSS-38BDF8?style=for-the-badge&logo=tailwind-css&logoColor=white"/>
<img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white"/>
</p>

**[Live Demo](https://class-guard-9kvbpc74x-potato19.vercel.app/)** · **[Report a Bug](https://github.com/Laxman-Mahto/ClassGuard/issues)**

</div>

---

## Table of Contents

- [About](#about)
- [Why it exists](#why-it-exists)
- [Screenshots](#screenshots)
- [Features](#features)
- [How it works](#how-it-works)
- [Architecture](#architecture)
- [Database schema](#database-schema)
- [Tech stack](#tech-stack)
- [Running locally](#running-locally)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Author](#author)

---

## About

ClassGuard is a browser-based monitoring tool for **in-class, pen-and-paper tests**. Students still need a device to read the questions — ClassGuard's job is to watch that device honestly while the actual exam happens on paper, and report anything suspicious to the teacher's dashboard the instant it happens.

No installs. No student accounts. No webcam. Just a browser tab on one side and a live dashboard on the other, kept in sync in real time.

## Why it exists

A teacher can't watch every screen in the room at once. A student with the questions open in a browser tab can just as easily split the screen or flip to another app to look something up. Most tools that address this are either full commercial proctoring suites (overkill for a class test) or don't exist at all for this specific use case.

ClassGuard is deliberately narrow: it doesn't grade, it doesn't replace the teacher, and it isn't "cheat-proof" — no browser-based tool honestly can be. It's a detection and deterrence layer, meant to work **alongside** a teacher who's physically in the room and can act on what the dashboard shows them.

## Screenshots

| Landing Page | Teacher Dashboard |
|---|---|
| ![Landing](./screenshots/Landing.png) | ![Dashboard](./screenshots/Dashboard.png) |

| Student Waiting Room | Live Monitoring in Action |
|---|---|
| ![Waiting Room](./screenshots/Waiting.png) | ![Live Monitoring](./screenshots/Monitoring.png) |

> Screenshots live in a `/screenshots` folder in the repo root. Capture: the landing page hero, the teacher dashboard mid-test with at least one flagged student, the student waiting room, and the exam view with a question showing.

## Features

### Teacher
- Email/password login (Supabase Auth)
- Create a test — text and/or photo/PDF questions, custom duration
- Auto-generated 6-character join code to share with the class
- **Waiting room** — every joined student starts together, on a single teacher-triggered command, with a synced countdown
- **Live dashboard** — students appear the moment they join; flags appear the moment they happen, each tagged with how long the student was actually gone
- Remove a student mid-test
- End the test and get a full **summary**: clean vs. flagged vs. removed counts, per-student breakdown, and the complete event timeline

### Student
- Join with just a name and the code — no account
- Fullscreen enforced on Android before the exam starts, with a one-tap "Return to fullscreen" if it's exited
- On iOS (no Fullscreen API available), the app switches to detection-only and tells the student so, honestly
- Instantly shown a "removed from test" screen if the teacher removes them — live, no refresh

### What's actually detected

| Signal | How |
|---|---|
| Tab / app switch | Visibility API, with a grace period to ignore quick accidental switches |
| Fullscreen exit | Fullscreen API (Android only) |
| Possible split-screen | Viewport height drop while still visible |
| Time away | Measured precisely and shown on the dashboard, not just a yes/no flag |

## How it works

```
Teacher creates a test
        │
        ▼
Students join with name + code → wait together
        │
        ▼
Teacher starts the test for everyone at once
        │
        ▼
Each student's device is watched: tab switches,
fullscreen exits, and split-screen are flagged
        │
        ▼
Every flag streams to the teacher's dashboard instantly
        │
        ▼
Teacher ends the test → gets a full summary report
```

## Architecture

```
 Student browser                         Teacher browser
 (Vite + React)                          (Vite + React)
        │                                        │
        │            REST (auth, CRUD)           │
        ├───────────────────────────────────────►│
        │                                        │
        │         Supabase (Postgres + Auth       │
        │         + Storage + Realtime)           │
        │                                        │
        │◄───────── live event stream ───────────►│
        │        (Supabase Realtime, no polling)  │
```

Everything — question fetching, auth, file storage, and the live dashboard sync — runs through Supabase. There's no separate backend server; Realtime subscriptions replace what would otherwise need a WebSocket server.
## Database schema

| Table | Purpose |
|---|---|
| `sessions` | One row per test — title, duration, join code, status, `teacher_id` (references Supabase Auth), `started_at` |
| `questions` | `question_text` and/or `image_url` per question, linked to a session |
| `participants` | One row per student per test — name, device type, status (`active` / `left` / `removed`) |
| `events` | Every flagged incident — type, duration in seconds, linked to a participant |

Teacher identity comes directly from Supabase Auth (`auth.users`) — there's no separate custom teachers table. Every table has Row Level Security enabled with explicit policies; the `question-files` storage bucket is similarly locked down.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | Vite, React, React Router, Tailwind CSS, Framer Motion, lucide-react |
| Backend / data | Supabase — Postgres, Auth, Storage, Realtime |
| Hosting | Vercel, auto-deployed from GitHub on every push |

## Running locally

```bash
git clone https://github.com/Laxman-Mahto/ClassGuard.git
cd ClassGuard
npm install
```

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Then:

```bash
npm run dev
```

You'll need your own Supabase project with the four tables above, RLS policies matching the access patterns described, and a public `question-files` storage bucket for photo/PDF questions.

## Known limitations

These are honest platform constraints, not bugs:

- **No web tool can see a second device.** A hidden phone next to the exam device is invisible to any browser-based monitor — this assumes a teacher is physically present.
- **iOS has no Fullscreen API.** Enforcement is Android-only; iOS gets detection-only, and students are told this upfront.
- **Split-screen detection is a heuristic**, not a guarantee — a sudden viewport height drop usually means split-screen, but can occasionally be triggered by things like an on-screen keyboard.

## Roadmap

- [ ] Optional roll number field to disambiguate duplicate student names
- [ ] Custom domain
- [ ] PDF export of the post-test summary report

## Author

**Laxman Mahto**

[GitHub](https://github.com/Laxman-Mahto) · [LinkedIn](https://www.linkedin.com/in/laxmanmahto/) · [X](https://x.com/ilaxmanmahto)

---

<div align="center">
© 2026 ClassGuard. All rights reserved.
</div>