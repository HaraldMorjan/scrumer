# Scrumer

Full **Scrum lifecycle** workspace — not just a Kanban board. Plan sprints, run ceremonies, track velocity, and ship with clarity. Built to showcase **React** at portfolio depth.

![React](https://img.shields.io/badge/React-19-61dafb)
![Zustand](https://img.shields.io/badge/Zustand-state-orange)
![DnD Kit](https://img.shields.io/badge/dnd--kit-drag%20%26%20drop-blue)

## What it covers (the whole Scrum framework)

| Area | Features |
|------|----------|
| **Product Backlog** | Epics, stories, bugs, spikes · story points · priorities · acceptance criteria |
| **Sprint Planning** | Create sprint, set goal & dates, commit backlog items, auto-start |
| **Sprint Board** | 4-column Kanban (To Do → In Progress → Review → Done) with drag & drop |
| **Daily Scrum** | Per-member standups (yesterday / today / blockers) with history |
| **Sprint Review** | Demo checklist, stakeholder feedback, accept completed work |
| **Retrospective** | Start / Stop / Continue board with voting |
| **Dashboard** | Burndown chart, velocity history, ceremony checklist, team roster, activity feed |

## Stack

- **React 19** + Vite
- **Zustand** (persisted state)
- **@dnd-kit** (accessible drag & drop)
- **date-fns** · **lucide-react**
- **Tailwind CSS v4**

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The app ships with **realistic demo data** (Nova Platform team, Sprint 13 in progress). Use **Reset demo** on the dashboard to restore seed data.

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `⌘/Ctrl + K` | Command palette |
| Drag cards | Move across board columns |

## Project structure

```
src/
  pages/          Dashboard, Backlog, Planning, Board, Daily, Review, Retro
  store/          useScrumerStore.js — single source of truth
  components/     Board, charts, items, layout
  lib/            constants, seed data, utils
```

## Portfolio talking points

- **Full Scrum**, not a Trello clone — ceremonies are first-class routes
- **Zustand** store with computed selectors (burndown, velocity, streaks)
- **DnD Kit** for accessible Kanban
- **Persisted state** — survives refresh via localStorage
- **Command palette** for power-user navigation
- **Ceremony progress** tracked on sidebar (green dots when logged)

## License

MIT
