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
- Motion uses shared CSS tokens, a sampled damped release curve and retargetable native surface animations; preserve native scrolling and reduced-motion support instead of intercepting touch gestures.
- Optional glass loads Glisse only after hydration and portals decorative material behind existing controls; routing, semantics and text stay app-owned with opaque fallback surfaces.
- Locale and display preferences share a validated browser preference record and centralized translation catalog; avoid hydration reads and never translate user content implicitly.
- Stock identities use one shared local SVG/ticker badge across lists, search, detail and AI rankings; ensures consistent recognizable marks without external image requests or guessed company logos.
- Secondary destinations live in the header profile menu and desktop sidebar; keeps the four main mobile destinations focused without removing shareable pages.
- Stock reference data is browser-safe; live quotes go through a public server function and a shared Query cache so private provider credentials never reach the browser.
- Watchlists use a Cloud table with user-scoped RLS; the app is research-only with no trading, portfolio or wallet features.
- Charts and synthetic price series are not rendered; current financial metrics and holders require provider evidence, and optional reference metrics remain explicitly labeled.

- AI rankings are immutable public snapshots generated only by a cron-authenticated bounded job with a database lease and persisted terminal pause; page visits only read cached research to avoid duplicate AI charges.
- AI uses a browser-safe reference universe, period-specific code weights, stored five-language reasons and exclusion against other current snapshots; evidence gates stop inference when coverage is insufficient.
- Any-ticker US search and detail quotes go through public server functions (search.functions.ts); curated sample stocks keep illustrative ratios, other tickers show live price fields only, so ratios are never invented.
- Social writes use the generated browser client with owner-scoped RLS; public loader functions project only public profiles and posts, never account emails.
- Direct messages require mutual follows in both SELECT and INSERT database policies; UI checks are not the privacy boundary.
- Community images use a private storage bucket with published-post read policies and temporary signed URLs; unpublished uploads are owner-only.
- Ranking publication sorts code-calculated scores and persists the bounded shortlist; readers require the current evidence/schema version so legacy methodology is not mislabeled.
- Display preferences validate theme, glass material preset and motion alongside locale; system-theme changes are handled after hydration.
- Macro and company research use public server functions with dated sources and unavailable states; FX impact is a pure tested calculation and guides live in a bilingual content catalog.
