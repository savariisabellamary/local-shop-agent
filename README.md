# local-shop-agent# Independent Shop Agent — Open Agentic Web Challenge

A lightweight, browser-runnable agentic website for an independent local shop (**Corner Tiffin & Bakehouse**). It publishes a transparent, machine-readable agent network manifest and menu catalog with zero backend required.

## Live Demo
- **Website:** https://<your-username>.github.io/local-shop-agent/
- **Agent Manifest:** `./agent-network.json`
- **Catalog:** `./menu.json`

## Architecture (3-Agent Flow)
1. **`catalog_agent`** — Matches user requests against menu items, prices, and dietary/allergen tags.
2. **`policy_agent`** — Enforces shop pickup hours, order cutoff times, and user budget constraints.
3. **`draft_agent`** — Generates a non-binding pickup draft requiring explicit human confirmation (no payment processed).

## Features
- One-tap sample prompt chips for fast mobile testing.
- Built-in **Inspect Live JSON Manifest** toggle for full transparency.
- Optional session-only **BYO API Key** support (never stored or committed) with automatic offline/local deterministic fallback.
