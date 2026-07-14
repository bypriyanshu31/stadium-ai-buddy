# StadiumAI 26 — Intelligent Companion for FIFA World Cup 2026

> One Stadium. Thousands of Decisions. One Intelligent Copilot.

A GenAI-powered stadium intelligence prototype built for **PromptWars Virtual Hackathon — Challenge 4: Smart Stadiums & Tournament Operations**.

**⚠︎ Hackathon prototype. All operational data is simulated. Not affiliated with FIFA.**

---

## Challenge

Build a GenAI-enabled solution that enhances stadium operations and the overall tournament experience for fans, organizers, volunteers, or venue staff — covering navigation, crowd management, accessibility, transportation, sustainability, multilingual assistance, operational intelligence, or real-time decision support during the FIFA World Cup 2026.

## Problem

Large-tournament venues generate thousands of parallel decisions per minute across fans, operators and staff. Signage, help desks and static maps don't scale. Language, accessibility and safety add compounding friction.

## Solution

StadiumAI 26 is a single, opinionated web platform that surfaces the right stadium context for the right role:

- **Fans** get a multilingual AI copilot, congestion-aware navigation, accessible pathfinding, transport guidance, and step-by-step emergency help.
- **Organizers** get a command center with an on-demand AI operations brief that summarizes gates, incidents, accessibility and sustainability status.
- **Everyone** benefits from a strict grounding contract: the AI only speaks about what's in the structured stadium context, and clearly escalates real emergencies to on-site personnel.

## Key Features

1. **AI Stadium Copilot** — Gemini-backed conversational assistant grounded in structured stadium context (gates, sections, facilities, crowd, incidents, transport, sustainability).
2. **Multilingual** — English, Bengali, Hindi, Spanish, French.
3. **Smart Navigation** — Interactive SVG stadium map with congestion-aware, accessibility-filtered routing.
4. **Crowd Intelligence** — Live-looking density stream, gate queue charts, AI redirect recommendations.
5. **Accessibility** — Wheelchair routing, high-contrast, large text, reduced motion, keyboard nav, ARIA landmarks, skip link, screen-reader friendly.
6. **Emergency Assistant** — Guided steps for medical, lost person, evacuation, security and accessibility scenarios — with a hard safety rule that AI never replaces on-site personnel.
7. **Organizer Command Center** — Consolidated ops view + on-demand AI Operations Brief.
8. **Transportation** — Metro / bus / shuttle / taxi / walk ranked by crowd and accessibility.
9. **Sustainability** — Simulated transport adoption, recycling, energy, water refills, carbon savings + AI suggestions.
10. **PWA-friendly** — Web manifest, theme color, responsive dark UI.

## How Generative AI is used

- All AI calls go through server-side TanStack Start route handlers (`src/routes/api/ai/*`). API keys never touch the browser.
- The default model is `google/gemini-3-flash-preview` via the **Lovable AI Gateway** (OpenAI-compatible endpoint).
- A strict system prompt instructs the model to (a) use ONLY the provided stadium context for facts, (b) refuse to invent evacuation routes, (c) escalate life-threatening situations to on-site staff / emergency services, (d) respond in the user's language.
- Structured stadium context is compiled server-side from `src/lib/stadium-data.ts` and injected as a system message.
- **Demo Mode fallback**: if `LOVABLE_API_KEY` is missing or the gateway fails, deterministic contextual responses (`src/lib/ai-demo.ts`) take over and the UI clearly labels the current mode.

## Architecture

```
┌───────────────────────────────────────────────────────────┐
│  React 19 + TanStack Start + TypeScript (single deploy)   │
├─────────────────────────────┬─────────────────────────────┤
│  Client                     │  Server (TanStack routes)   │
│  ─ Pages (assistant, map,   │  ─ /api/ai/chat             │
│    crowd, organizer, …)     │  ─ /api/ai/operations-brief │
│  ─ Preferences (i18n, a11y) │  ─ Zod validation           │
│  ─ Recharts, Lucide icons   │  ─ In-memory rate limit     │
│  ─ Interactive SVG map      │  ─ Demo Mode fallback       │
└─────────────────────────────┴──────────────┬──────────────┘
                                             │
                                     Lovable AI Gateway
                                     (google/gemini-3-flash-preview)
```

## Tech Stack

- **React 19**, **TypeScript**, **TanStack Start** (file-based routing + server routes)
- **Tailwind CSS v4** design system with `oklch` tokens
- **TanStack Query** for data fetching / mutations
- **Recharts** for crowd charts, **Lucide** for icons, **Sonner** for toasts
- **Zod** for input validation
- **Vitest** for unit tests

> The prompt suggested Node/Express + separate frontend. TanStack Start's server routes give us the same server boundary in one deploy — smaller repo, one CI, still fully separated (client cannot reach `.server.ts` files).

## Project Structure

```
src/
  routes/
    __root.tsx              # HTML shell, providers, error/not-found
    index.tsx               # Landing page
    assistant.tsx           # AI Stadium Copilot
    map.tsx                 # Interactive SVG stadium map
    crowd.tsx               # Crowd intelligence dashboard
    accessibility.tsx       # Accessibility preferences + facility list
    transport.tsx           # Transportation ranking
    sustainability.tsx      # Sustainability metrics + suggestions
    organizer.tsx           # Command center + AI ops brief
    emergency.tsx           # Guided emergency scenarios
    api/ai/chat.ts          # POST /api/ai/chat  (Gemini + demo fallback)
    api/ai/operations-brief.ts
    sitemap[.]xml.ts
  lib/
    stadium-data.ts         # Types + simulated stadium data
    routing.ts              # Route/gate/facility recommendation logic
    ai.server.ts            # Server-only Gemini wrapper
    ai-demo.ts              # Deterministic Demo Mode replies
    i18n.ts                 # 5-language string table
    preferences.tsx         # Language + accessibility context
  components/AppShell.tsx   # Header, nav, footer, skip link
tests/
  routing.test.ts
  ai-demo.test.ts
  validation.test.ts
```

## Local Setup

Requires Bun (or Node 20+).

```bash
bun install
cp .env.example .env       # optional — leave empty to run in Demo Mode
bun run dev                # http://localhost:8080
```

## Environment Variables

| Name              | Where used                    | Required            |
| ----------------- | ----------------------------- | ------------------- |
| `LOVABLE_API_KEY` | Server (`src/lib/ai.server.ts`) | No — falls back to Demo Mode |

The key powers `google/gemini-3-flash-preview` via the Lovable AI Gateway. It is only read inside server route handlers — never bundled into client code.

## Demo Mode

When `LOVABLE_API_KEY` is missing, or when the AI gateway returns an error, the server responds with deterministic contextual answers driven by the same stadium context. The UI badge switches from **Live AI** to **Demo Mode** on every response so users are never misled.

## Security

- All model calls proxied server-side; no keys in client bundles.
- Zod input validation on every AI endpoint (role/content/length/language).
- Per-IP in-memory rate limiter (30 req/min) on `/api/ai/chat`.
- Fail-closed error handling — never returns raw provider text on failure.
- Strict system prompt prevents fabricated emergency routing.
- `.env` and `node_modules` git-ignored; only `.env.example` committed.

## Accessibility

- Semantic HTML, single `<main>`, header/footer landmarks, skip link.
- Full keyboard operability; visible focus rings tuned for the dark theme.
- ARIA live regions on chat/log surfaces.
- Toggleable high-contrast mode, large text, and reduced-motion class (plus honoring `prefers-reduced-motion`).
- Wheelchair routing preference that filters gates and inserts elevator waypoints.
- Color is never the sole channel: text labels accompany every congestion badge.

## Testing

```bash
bun add -D vitest
bun x vitest run
```

Tests cover:

- Route recommendation (basic path + accessible waypoint insertion + congestion warning + unknown-id handling).
- Alternative gate recommendation with/without accessibility filter.
- Nearest facility filtering.
- Chat request Zod validation (empty content, oversize content, unknown language, empty list).
- Demo Mode reply routing (gate→section, shortest queue, medical escalation, fallback).

## Deployment

The app is a single TanStack Start deploy — no separate backend service needed.

- **Cloudflare Workers / Pages** (default template target): `bun run build && bunx wrangler deploy`.
- **Vercel / Netlify**: import the repo, framework auto-detects, set `LOVABLE_API_KEY` in project env vars.

Set `LOVABLE_API_KEY` in the hosting environment to activate Live AI. Without it, the app still ships and runs in Demo Mode.

## Keeping the repo under 10 MB

`.gitignore` already excludes `node_modules`, `dist`, `.env`, logs and OS files. Additional guidance:

- Icons come from `lucide-react` — no bitmap assets committed.
- No committed videos or hero images; visuals are CSS gradients + SVG.
- Run `du -sh .git .` before pushing; the working tree is well under 10 MB.

## Hackathon Evaluation Alignment

| Criterion | Where it shows up |
| --- | --- |
| **Code Quality** | Typed data (`stadium-data.ts`), pure `routing.ts` logic, TanStack conventions, Zod validation, small focused files. |
| **Security** | Server-only AI calls, no client keys, input validation, rate limit, safe error paths, `.env.example` only. |
| **Efficiency** | Single-deploy stack, no framework bloat, tree-shaken icons, lazy chart rendering, tiny SVG map (no map SDK). |
| **Testing** | Vitest unit tests for the most consequential logic (routing, recommendations, validation, demo fallback). |
| **Accessibility** | Skip link, semantic landmarks, ARIA live, keyboard nav, high-contrast / large-text / reduced-motion toggles, wheelchair routing. |
| **Problem Alignment** | Directly covers navigation, crowd, accessibility, transport, sustainability, emergency, multilingual and operational intelligence — the full challenge surface. |

## Future Improvements

- Real-time backend feed (WebSocket) replacing the simulated interval.
- Native offline mode with a service worker.
- Voice input for the copilot.
- Per-language demo-mode phrasebook expansion.
- Integration with real venue CAD/BIM data for pixel-accurate maps.

## Screenshots

_Add screenshots of `/`, `/assistant`, `/map`, `/organizer` here after first build._
