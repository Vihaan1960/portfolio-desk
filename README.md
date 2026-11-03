# Portfolio Desk

A single-file, offline-first desk for analysing an Indian mutual fund portfolio. Open-ended equity, with look-through analytics: market-cap exposure, sector and stock overlap, cost drag, exit cost, rebalancing and tax-harvest candidates, scenarios, and a research journal.

The whole app is one HTML file. No build step, no server, no account, no tracking.

**[Open it →](https://vihaan1960.github.io/portfolio-desk/)** · or download `index.html` and double-click it.

## The rule the tool is built around

Every number on screen is one of four things, and it says which:

| | |
|---|---|
| **ENT** | you entered it |
| **CMP** | computed from values you entered |
| **RET** | retrieved from a source, with the source and date stamped on it |
| **GAP** | missing — and nothing is estimated in its place |

Nothing is inferred, filled in or smoothed over. Where a figure is missing, the analysis that depends on it says so and stops, rather than quietly guessing. Exit cost and XIRR do not appear until you have given the purchase tranches they need.

## What it does

- **Holdings** — invested, value, P&L, XIRR per fund and for the portfolio, with units shown so you can reconcile against your broker.
- **NAV sync** — daily NAVs from [mfapi.in](https://www.mfapi.in/), which republishes AMFI's file. Funds are found by name; the scheme code is resolved once and saved.
- **Look-through analysis** — market-cap exposure, sector weights, top-holding overlap between funds, effective stock count, concentration (HHI, top-5), all computed only over what you have pasted, with coverage reported.
- **Costs** — TER drag, direct-vs-regular switch saving, exit load and the holding date it falls away.
- **Rebalancing** — drift against your target model, and where your next SIP instalment should go.
- **Tax** — STCG/LTCG split on an exit, harvest candidates against your own rates.
- **Scenarios** — projections that grow your SIPs alongside the holdings.
- **Research journal** — claims with sources and retrieval dates, attached to funds.
- **Print summary** — Portfolio and Analysis on one page, laid out for paper.
- **Install as an app** — it is a PWA: install it and it works fully offline.

## Your data

Everything you enter lives in your browser's IndexedDB, on your device. It is never uploaded, and there is no backend to upload it to. Export and import are manual, through a JSON file you control.

The app makes exactly two kinds of outbound request, both for public NAV data and neither carrying anything of yours:

- `api.mfapi.in` — scheme search, latest NAV, NAV history.
- `portal.amfiindia.com` — a fallback read of AMFI's own NAV file when mfapi.in has fallen two or more trading days behind. **This currently always fails from a browser**: AMFI sends no `Access-Control-Allow-Origin` header, so the request is blocked by CORS. The code keeps the attempt — it costs one failed request and starts working the day AMFI allows cross-origin reads — but when mfapi.in lags, the honest outcome today is the amber *"mfapi.in stale"* badge rather than a second source.

Turn sync off entirely in the NAV panel and the app never touches the network.

## Getting started

1. Open the app. The desk starts empty — it ships with no funds, no profile and no assumptions.
2. **Add fund** searches mfapi.in by name and adds the Direct–Growth scheme. Name, fund house, category and NAV history come from there.
3. Enter what you hold: units and amount invested, from your CAS or broker.
4. Fill the assumptions the analysis needs — tax rates, risk-free rate, drawdown tolerance, target market-cap model. Until you do, the tools that depend on them report a gap instead of a number.
5. Paste each fund's market-cap split, sector weights and top holdings from its monthly portfolio disclosure to unlock the look-through analysis.

### A note on units

A fund's value is `units × latest NAV`. When you use **Add investment**, the units are an *estimate*: the amount divided by the NAV declared on the date you gave. That matches the allotted units only when that date is the allotment date from your CAS — a day either side prices the purchase at a different NAV and the unit count stays slightly wrong. Your CAS unit count always wins: correct it under **Units held** and the value follows immediately.

## Benchmarks

Each fund is compared against an index fund whose NAV tracks its benchmark — an index fund trails its TRI by expense ratio and tracking error, so these are close proxies, not the index itself. The proxy is chosen from the fund's SEBI category (Nifty 50, Nifty 500, Nifty Midcap 150, Nifty Smallcap 250, domestic gold), and anything you set in `sync.benchmarkCodeMap` overrides it.

Categories with no honest equity proxy — hybrid, debt, international, fund-of-funds — are deliberately left unmapped. No benchmark is shown for them, because a misleading benchmark is worse than none.

## Hacking on it

`index.html` is a bundle: a loader, the inlined dependencies, and the app itself as a JSON string on one line (`<script type="__bundler/template">`). To change the app, decode that line, edit the HTML/CSS/JS inside it, and re-encode it — escaping `</` as `</` so a closing tag inside the string cannot end the script early.

The hero background is a radial gradient. To use a photograph instead, add it as a background layer in front of the gradient on `.pd-home`.

## Built with

- [React](https://react.dev/) — MIT
- [IBM Plex Sans & IBM Plex Mono](https://github.com/IBM/plex) — SIL Open Font License 1.1
- NAV data from [mfapi.in](https://www.mfapi.in/), sourced from AMFI

## Disclaimer

An analysis tool, not investment advice, and not the output of a licensed adviser. Every input is yours to verify. No figure here is retrieved from a market data feed unless it carries a source stamp. NAV data comes from a free third-party API and may be delayed or wrong; check anything that matters against your CAS or the AMC.

## Licence

[MIT](LICENSE).
