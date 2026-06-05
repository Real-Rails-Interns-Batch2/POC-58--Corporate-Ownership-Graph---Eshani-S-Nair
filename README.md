# Corporate Ownership Graph
**Real Rails Intelligence Library · POC #58 · Governance & Trust**

---

## What Is This Project?

The Corporate Ownership Graph is a dark-theme intelligence dashboard that visually maps hidden corporate ownership networks — who owns stakes in whom, at what percentage, and across which jurisdictions. It is part of the **Real Rails Intelligence Library**: a suite of tools that expose the hidden infrastructure of economic power.

Built for three audiences:
- **Allocators** — investors who need to understand concentration risk and hidden cross-holdings in their portfolios.
- **Builders** — developers who want a reusable, typed, open-architecture template for entity graph intelligence.
- **Everyday viewers** — anyone curious about how corporate control is really structured beneath the brand names.

---

## Project Structure

```
frontend/
├── app/
│   ├── api/
│   │   └── graph/
│   │       └── route.ts          ← Next.js API route: proxies to FastAPI, falls back to mock
│   ├── globals.css               ← Global dark theme + ReactFlow style overrides
│   ├── layout.tsx                ← Root HTML layout
│   └── page.tsx                  ← Main dashboard: all state lives here
│
├── components/
│   ├── GraphVisualization.tsx    ← ReactFlow canvas: nodes, edges, hover, click, panels
│   ├── GraphControls.tsx         ← Search box + sector & jurisdiction filter pills
│   └── Sidebar.tsx               ← 30% intelligence panel (metrics, narratives, top entities)
│
├── data/
│   └── mockGraphData.ts          ← Built-in fallback (5 companies, 3 ownership edges)
│
├── lib/
│   └── dataAdapter.ts            ← Fetch from /api/graph; auto-fallback to mock on error
│
├── types.ts                      ← TypeScript: Entity, Ownership, GraphData interfaces
├── .env.example                  ← Copy to .env.local before first run
├── .env.local                    ← Your local environment variables (git-ignored)
├── next.config.mjs               ← transpilePackages: ['reactflow'] included
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Getting Started

### Requirements
- **Node.js 18+** — download from https://nodejs.org
- **npm** (comes with Node) or **yarn**

### Step-by-step

```bash
# 1. Go into the frontend folder
cd frontend

# 2. Install all dependencies
npm install

# 3. Create your local environment file
#    (already done — .env.local is included, no editing needed for local dev)

# 4. Start the development server
npm run dev

# 5. Open your browser
#    http://localhost:3000
```

> **Windows users:** run the same commands in PowerShell or Command Prompt. Node.js works identically on Windows.

### Build for production

```bash
npm run build
npm run start
```

---

## Environment Variables

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_BACKEND_URL` | `http://localhost:8000` | URL of your FastAPI backend |

Edit `.env.local` to point at a different backend URL. Never commit `.env.local` to git.

---

## Features

### Working Features

| Feature | How it works |
|---|---|
| **Interactive ownership graph** | ReactFlow renders companies as nodes, ownership stakes as directed edges with percentage labels |
| **Circular auto-layout** | Nodes are automatically arranged in a circle — scales cleanly from 2 to 20+ entities |
| **Sector-coded node colours** | Each sector gets a unique colour (Technology = cyan, Energy = amber, Conglomerate = indigo, etc.) |
| **Hover tooltips** | Hover any node → tooltip shows HQ, founding year, influence score, and description |
| **Click to select** | Click any node → it highlights cyan, connected edges animate, a detail panel appears |
| **Click to deselect** | Click the same node again, click the ✕ in the panel, or click empty canvas to clear |
| **Live search** | Type in the search box → graph instantly filters to matching entities and their connections |
| **Search by name** | e.g. "Apple" shows only Apple Inc. |
| **Search by sector** | e.g. "technology" shows all Technology entities |
| **Search by jurisdiction** | e.g. "US" shows all US-registered entities |
| **Search by description** | Searches the full description text of each entity |
| **Search clear button** | ✕ button resets the search instantly |
| **Sector filter pills** | Click any sector pill to isolate those entities; click again to toggle off |
| **Jurisdiction filter pills** | Click any country code to filter by registration country |
| **Combined filters** | Search + sector + jurisdiction all work together (AND logic) |
| **Empty state** | If nothing matches, shows "No entities found" — no crash |
| **Sidebar metrics** | Entity and relationship counts update live as filters change |
| **Sidebar narratives** | "Why This Matters" and "Who Controls the Rail" sections always visible |
| **Top entities list** | Ranked by influence score with sector, jurisdiction, and link count |
| **Sector & jurisdiction tags** | Counts shown for each sector and jurisdiction in current filtered view |
| **Download Snapshot** | Downloads full original graph data as `corporate_ownership_graph.json` |
| **Mock data fallback** | If FastAPI backend is unreachable, mock data loads automatically — UI always works |

### Not Yet Implemented (V2 Scope)

| Feature | Notes |
|---|---|
| Live OpenCorporates / SEC EDGAR data | Requires API keys + FastAPI ETL layer |
| Multi-hop path tracing | "Who ultimately controls X through N layers?" |
| Graph export as PNG/SVG | Image download of the canvas |
| Zoom-to-node from sidebar | Click Top Entity → graph centres on that node |
| Ownership layer toggle | Show/hide by ownership percentage threshold |

---

## How Filtering Works

All three filters (search, sector, jurisdiction) feed into a single `useMemo` in `page.tsx`:

1. A node is shown only if it passes **all active conditions** (AND logic).
2. An edge is shown only if **both its source and target nodes** pass filtering.
3. The sidebar metrics (entity count, relationship count) update to reflect the filtered view.
4. The download always exports the **full unfiltered dataset** regardless of active filters.

When a filter changes, `GraphVisualization` receives new `data` props. A `useEffect` inside the component syncs ReactFlow's internal node/edge state — this is the fix that makes the graph actually re-render when you type in the search box.

---

## How the Backend Connection Works

```
Browser → /api/graph (Next.js route) → FastAPI at localhost:8000/graph-data
                                     ↓ (if error or backend down)
                                     → mockGraphData.ts (built-in fallback)
```

The fallback is automatic — no configuration needed. The UI will always render, whether or not the backend is running.

---

## Design System (Real Rails DNA)

| Token | Value | Used for |
|---|---|---|
| Background | `#030712` | Page, graph canvas |
| Surface | `#0B1117` | Nodes, cards, sidebar |
| Border | `#1F2937` | All borders, 1px |
| Accent Cyan | `#38BDF8` | Selection, active states, search focus, links |
| Accent Indigo | `#818CF8` | Influence scores, secondary data, sector pills |
| Text Primary | `#e2e8f0` | Entity names, headings |
| Text Muted | `#9CA3AF` | Descriptions, field values |
| Text Dim | `#6B7280` | Field labels, metadata |

---

## Real Rails Protocol Compliance

| Requirement | Status |
|---|---|
| Background `#030712` | ✅ |
| Sidebar exactly 30% width | ✅ |
| Filters update graph without full page refresh | ✅ |
| Mock data fallback on API error | ✅ |
| No API keys hardcoded (`.env.local` only) | ✅ |
| Terminology consistent with Governance & Trust rail | ✅ |
| "Why This Matters" panel | ✅ |
| "Who Controls the Rail" panel | ✅ |
| Download Sample Data button | ✅ |

---

## Troubleshooting

**Graph shows but doesn't update when I search**
→ Make sure you are running the version from this zip, not an older version. The fix is the `useEffect` sync in `GraphVisualization.tsx`.

**`npm install` fails with node version error**
→ Check your Node version: `node -v`. Upgrade to 18+ from https://nodejs.org.

**Page loads blank / white screen**
→ Open browser DevTools (F12) → Console tab. Share the error. Most common cause: missing `npm install`.

**`reactflow` import error at startup**
→ Check `next.config.mjs` contains `transpilePackages: ['reactflow']`. It does in this version.

**Backend connection refused**
→ This is expected if you haven't started a FastAPI backend. The app will use mock data automatically.

---

*Real Rails Intelligence Library · POC #58 · Corporate Ownership Graph · Governance & Trust*
