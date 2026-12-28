# galmeida.uk

Personal site: landing page, blog, CV and an Access-gated review studio. Next.js (App Router) on Cloudflare Workers via OpenNext; posts, revisions and review threads live in D1.

## Pages

| Route | What |
|---|---|
| `/` | Landing: served as raw HTML by `app/route.ts` + `lib/landing.ts` (no Next client JS, preloaded fonts, *Latest* read from D1). |
| `/blog` | Post index — date, title, summary. |
| `/blog/[slug]` | Published post; serves the `rendered_html` snapshot stored on the published revision, plus a *More writing* list of other posts. |
| `/cv` | HTML CV with a Download PDF link (`/cv.pdf`). |
| `/studio`, `/studio/[slug]` | Review studio (Cloudflare Access). |
| `/api/*` | Studio/agent API (Cloudflare Access). |
| `/minigram` | 301 → `/` |

## Local development

```bash
npm install --legacy-peer-deps
npx wrangler d1 execute DB --local --file=migrations/0001_init.sql
node scripts/seed.mjs | npx wrangler d1 execute DB --local --file=/dev/stdin
npm run dev
```

`next.config.mjs` calls `initOpenNextCloudflareForDev()`, so the D1 binding works in `next dev`. Without Access env vars configured, `/studio` and `/api/*` are open in development and closed in production.

Deploy: `npm run deploy` (OpenNext build + `wrangler deploy`).

## D1

Database `personal-blog` (id in `wrangler.toml`). Tables: `posts`, `revisions` (immutable MDX snapshots + `rendered_html`), `threads` (text-quote anchors), `messages`. Migration in `migrations/0001_init.sql`.

`scripts/seed.mjs` compiles the legacy MDX (`content-src/`) with the real MDX compiler, renders it to HTML and emits SQL. `node scripts/seed.mjs --update` emits an `UPDATE revisions SET rendered_html …` statement for the published post instead (refresh the stored HTML without touching posts or threads).

Rendered code: fenced blocks are highlighted by `rehype-highlight` at compile time; the `Code` and `CodeWithImage` components highlight their code with highlight.js (language inferred from `filename`), both in preview and in the stored HTML.

## Studio and agent API

Cloudflare Access protects `galmeida.uk/studio` (the owner's email) and `galmeida.uk/api` (owner's email + a service token for agents). The Worker verifies `Cf-Access-Jwt-Assertion` against the Access team JWKS and the two app AUD tags listed in `POLICY_AUD` (`TEAM_DOMAIN`, `POLICY_AUD` are plain vars in `wrangler.toml`).

Studio behaviour (a writing room built around Monaco):

- The MDX source is the main surface: Monaco with a warm "paper" theme, Monaco's embedded **MDX grammar** (JSX tags, embedded JS, fences; `basic-languages/mdx`), word wrap, find/replace.
- Autocomplete: type `<` for the MDX components (`Cover`, `Code`, `CodeWithImage`) with prop snippets; inside a tag it offers the remaining props (`src`, `alt`, `caption`, `code`, `image`, `filename`, `display`, `language`).
- Select text in the editor → a floating **Comment** button (or ⌘⇧M / right-click → *Add comment on selection*); threads are anchored by quote + context, tinted in the editor with a margin dot, and listed in the sidebar. Clicking a thread's quote is one click away via **Show**.
- **Preview** toggles a right-hand pane compiled in the browser with the same MDX pipeline as publishing; text selected there can be commented on too.
- **Save** (⌘S) inserts an immutable revision; the **History** tab lists revisions with *Diff to editor* (word diff) and *Load*. **Publish** saves first if needed, compiles to HTML and points the post at it. No rebuild.
- Status bar: word count, cursor position, saved state, revision id, published state.
- Monaco is self-hosted from `public/monaco/vs` (pruned to editor + Markdown grammar, copied by `scripts/copy-monaco.mjs` on prebuild).

### AI drafts

Agents can submit finished pieces unprompted as **AI drafts** — they land in a review queue, separate from your drafts and invisible on the public site (status `proposed`). In `/studio` they appear in an **AI drafts (n to review)** box above your own drafts; open one to read it in the editor (with the same preview) and **Accept** (status becomes `draft`, a normal draft you can edit and publish) or **Decline** (status `declined`; it leaves the queue and is hidden everywhere).

Agents submit with `scripts/submit-proposal.mjs` (or raw API):

```bash
# export BLOG_AGENT_ACCESS_CLIENT_ID / BLOG_AGENT_ACCESS_CLIENT_SECRET first (Infisical)
node scripts/submit-proposal.mjs --title "…" --summary "…" --file draft.mdx [--date YYYY-MM-DD] [--slug slug]
# local dev: add --local
curl "$BASE/api/proposals?status=proposed|draft|published|all"   # see what happened to a proposal
```

Decision endpoints: `POST /api/posts/:slug/decision` `{ "decision": "accept" | "decline" }` (studio UI uses the same endpoint and your Access session).

Agent API (send `CF-Access-Client-Id` / `CF-Access-Client-Secret` headers):

```
GET    /api/posts                          list posts with open-thread counts
POST   /api/posts                          {title, content?, slug?, date?} → new draft
GET    /api/posts/:slug                    current revision + revisions + threads
POST   /api/posts/:slug/revisions          {parent_id, title, summary, date, content, message, resolves[]}
POST   /api/posts/:slug/threads            {revision_id, quote, prefix, suffix, body}
POST   /api/posts/:slug/publish            {revision_id, rendered_html, title, summary, date}
POST   /api/threads/:id/messages           {body}
PATCH  /api/threads/:id                    {status: open|addressed|resolved|stale}
GET    /api/proposals?status=proposed      AI drafts in the queue (or draft|published|all)
POST   /api/proposals                      {title, summary?, date?, content, slug?, message?} → AI draft
POST   /api/posts/:slug/decision           {decision: accept|decline}
```

A `POST .../revisions` with `resolves: [threadId]` marks those threads `addressed`; the owner resolves them in the studio.

## SEO

- `lib/seo.ts` holds the canonical site name/description/OG image and JSON-LD Person/WebSite objects.
- Every page sets its own canonical, Open Graph and Twitter metadata; post pages emit `og:type=article` with `publishedTime` and a `BlogPosting` JSON-LD block; the home page emits `WebSite` + `Person` JSON-LD; the blog index emits `CollectionPage`.
- `public/og.png` is the 1200×630 share card (source in `scripts/og.html`; re-render with headless Chromium if the copy changes).
- `app/not-found.tsx` is the styled 404; `app/sitemap.ts` lists published posts; `app/robots.ts` disallows `/studio` and `/api/`. `www.galmeida.uk` 301s to the apex via a Cloudflare redirect rule.

## Images

Content images live under `public/blog/<slug>/` and follow a standard enforced at two points:

- `scripts/check-images.mjs` (runs in `prebuild`): every image under `public/blog` must be jpg/jpeg/png/webp, have a long edge of at least **900 px**, and be at most **400 KB** — otherwise the build fails.
- The studio publish pre-flight (`validateImages`): before publishing it checks the same-origin images referenced in the MDX (markdown images, `<img src>`, `<Cover src>`, `<CodeWithImage image>`): long edge ≥ 900 px and ≤ 400 KB; publishing is blocked with a message otherwise. External images are not checked.
- Rendering adds `loading="lazy" decoding="async"` to every image after the first (markdown images via `lib/rehype-images.mjs`; components in `components/mdx-content.tsx` / `scripts/render-mdx.mjs`).
- After changing the render pipeline, re-render stored HTML with `node scripts/rerender-post.mjs <slug>`.

## Fonts

Fraunces and Source Serif 4, self-hosted woff2. The source files live in `app/fonts/` and are copied to `public/fonts/` by `scripts/copy-fonts.mjs` (prebuild); `globals.css` declares `@font-face` against `/fonts/...` and the root layout (and the raw landing HTML) preload the two regular weights.
