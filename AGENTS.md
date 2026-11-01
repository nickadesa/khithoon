<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- KhitHoon uses TanStack file routes with a shared shell and bilingual context; keeps each content page shareable and navigation consistent.
- Shared semantic surface tokens and Button variants govern frontend chrome, numeric typography and touch targets; keeps every screen consistent without changing investment logic.
- Secondary mobile destinations live in the shared shell's More sheet; keeps bottom navigation focused without removing shareable pages.
- Stock reference data is browser-safe; live quotes go through a public server function and a shared Query cache so private provider credentials never reach the browser.
- Watchlists and paper orders use Cloud tables with user-scoped RLS; accounts own their data and paper investing never places real brokerage orders.
- Unconfigured live quotes display unavailable values, and illustrative charts and ratios are explicitly labeled; never imply static examples are current prices.

- AI rankings are immutable public snapshots generated only by a cron-authenticated bounded job with a database lease and persisted terminal pause; page visits only read cached research to avoid duplicate AI charges.
- AI scores use code-calculated weighted qualitative dimensions; upside requires a verified target and dated quote, preventing invented return forecasts when evidence is missing.
- Any-ticker US search and detail quotes go through public server functions (search.functions.ts); curated sample stocks keep illustrative ratios, other tickers show live price fields only, so ratios are never invented.
