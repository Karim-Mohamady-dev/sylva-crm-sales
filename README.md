# Sylva | Sales CRM

A dark green + lime sales CRM dashboard. An original rebuild inspired by a
dashboard shown in a video — all code written from scratch for this project.

## Features

- **Live pipeline stats** — open deals, pipeline value, weighted pipeline
  value and average deal size, all computed from the deals data (never
  hardcoded).
- **Kanban board** — three stages: Lead (20%), Qualified (50%), Proposal (80%).
  Each card shows the deal title, client, value in kr, probability and close date.
- **Move deals** — "Move forward / back" buttons on every card, an editable
  stage selector in the deal detail modal, plus HTML5 drag-and-drop between
  columns. Moving a deal updates column counts and stats immediately.
- **Add a deal** — a form (title, client, value, stage, probability, close
  date) that adds the deal to the chosen column and updates the stats.
- **Deal detail** — click any card to open a modal with all deal fields, an
  editable stage selector and a delete button.
- **Search** — the header search box filters deals by title or client.
- **Bilingual** — full English / Arabic UI with an EN/عربي toggle saved in
  localStorage (key `sylva-lang`), with RTL layout in Arabic.
- **Persistence** — all deal state is saved in localStorage (key `sylva-deals`)
  and restored on reload.

## Demo data

All deals are demo data (Norwegian-style demo clients such as Nordlys Solar
and Fjellvarme) and are labelled "Demo data" in the footer. The 12 seeded
deals total kr 1,500,000 in pipeline value with a weighted value of
kr 546,000 (stage probabilities: Lead 20%, Qualified 50%, Proposal 80%).

## Tech

React 19 + TypeScript + Vite + Tailwind CSS v4. No backend; state lives in
the browser.

## Run

```bash
npm run build   # type-check + production build
npm run dev     # local dev server
npm run preview # preview the production build
```
