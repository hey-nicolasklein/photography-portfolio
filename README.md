### 📸 Photography Portfolio (Next.js)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fhey-nicolasklein%2Fphotography&root-directory=photography-portfolio&project-name=photography-portfolio&repository-name=photography-portfolio)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/docs) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/docs) [![Vercel](https://img.shields.io/badge/Hosted_on-Vercel-000?logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](#license)

Modern, no-nonsense photography portfolio built with Next.js 16. Content lives in the repo as static JSON and locally-hosted images — no CMS, no backend, no database to run. The UI is animated, mobile-first, and fast by default. You can visit my portfolio at [nicolasklein.photography](https://nicolasklein.photography) ✨

![UI Screenshot](public/ui_screenshot.png)

## Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- Gallery motion uses CSS transitions and the Web Animations API.
- **Content**: Git-based JSON in `content/` + images in `public/images/**` (no CMS)
- Search matches local descriptions, tags and synonyms.
- **Hosting**: Vercel

## Features

- The gallery opens in a curated order. Visitors can filter by category, shuffle the images, change grid density and search across projects.
- Edit `selection` in `app/page.tsx` to change the opening sequence. Other photos follow in content order.
- Open a photo full-screen and use the arrow keys, controls or a swipe to browse. Escape closes the viewer.
- Each project has a horizontally scrolling strip in the order specified by `content/stories.json`.
- Gallery transitions respect the system’s reduced motion preference.
- **Sharing dialog with live QR**: One-tap share dialog that renders a QR code dynamically for quick phone handoff.

## Prerequisites

- Node.js 26 (see `.nvmrc`)
- pnpm (recommended): `npm i -g pnpm`

## Quick start (local)

1) Install dependencies

```bash
pnpm install
```

2) Optional environment configuration

Copy `example.env` to `.env.local` and set values:

```bash
cp example.env .env.local
```

`.env.local` keys:

```bash
# Optional for chat and offline tag generation. Gallery search needs no key.
OPENAI_API_KEY=your_openai_api_key
# Optional (Vercel Analytics)
# VERCEL_ANALYTICS_ID=...
```

3) Run the frontend

```bash
pnpm dev
```

Visit `http://localhost:3000`.

## Content model

All content is stored in the repo — there is nothing to fetch at runtime.

- `content/gallery.json` — gallery grid images: `{ id, src, alt, caption, category, embeddingDescription }`
- `content/portfolio.json` — project images: `{ id, title, category, image, alt }`
- `content/bio.json` — the bio block: `{ id, tags, title, description, profileImage, profileImageAlt }`
- `content/stories.json` — projects/stories with their image sets, newest first
- `public/images/**` — the images themselves (downsized WebP), referenced by the JSON above

The data layer lives in `lib/strapi.ts` (name kept for continuity) and simply reads these JSON files, so the rest of the app is untouched.

### Photo search

The static homepage includes a local index built from the content files. Queries run in the browser without an API key, model or search request. Only the matching images need to load. The optional `/api/search-images` endpoint uses the same ranking.

- Write a specific `alt` for each story or portfolio photo. Put shared subjects, client names and locations in a story’s `searchTags`. Only include details that apply to the whole series.
- For gallery photos, add comma-separated terms to `caption` and a description to `embeddingDescription`. This is plain text.
- The next build incorporates changes. The German and English vocabulary lives in `lib/photo-search.ts`. Searches combine all keywords, ignore common filler words and support prefixes and small typos.

### Adding or editing content

1. Add your image(s) to the relevant folder under `public/images/` (gallery, portfolio, stories, or bio). Keep them reasonably sized (~2000px long edge) — `next/image` generates the responsive variants.
2. Add or edit the matching entry in the corresponding `content/*.json` file.
3. (Optional, for gallery items) generate the semantic-search description:

```bash
pnpm add-tags            # metadata-based descriptions
pnpm add-tags:vision     # look at the image (slower, more accurate)
pnpm add-tags:dry-run    # preview without writing
```

Commit the JSON and images together — that's the whole "publish" step.

## Scripts

```bash
pnpm dev        # Run Next.js in development
pnpm build      # Build for production
pnpm start      # Start production server (after build)
pnpm lint       # Lint with ESLint
pnpm typecheck  # Type-check with tsc
pnpm add-tags   # Generate embeddingDescription for gallery items (see above)
```

## Deployment

Deploy the frontend to Vercel (or any Node host). There is no backend to run.

- Set `OPENAI_API_KEY` only if you use the optional chat route or tagging scripts.
- Optionally set `VERCEL_ANALYTICS_ID`.
- Content and images are part of the repo, so a normal deploy publishes them.

### Environment variables

| Name | Required | Example |
| --- | --- | --- |
| `OPENAI_API_KEY` | Only for chat or AI tagging | `sk-...` |
| `VERCEL_ANALYTICS_ID` | Optional | `...` |

## Troubleshooting

- **Chat returns nothing or errors**: Check that `OPENAI_API_KEY` is set and valid.
- **Images don’t load**: Confirm the path in `content/*.json` matches a file under `public/images/**` (paths are root-relative, e.g. `/images/gallery/foo.webp`).
- **A photo appears twice**: The gallery and search results each remove duplicates by camera-frame id (`imageFrameId` in `lib/strapi.ts`); make sure re-uploaded shots keep their original `DSCF_####` / `IMG_####` prefix so they can be matched.

## Notes

- The UI was initially scaffolded with v0.
- `scripts/export-strapi.ts` is the one-time migration that pulled content out of the old Strapi CMS into `content/` and `public/images/`. It's kept for reference and is not needed for normal development.

## License

[MIT License](http://zenorocha.mit-license.org/) © Vibe coded with ❤️ by Nicolas Klein
