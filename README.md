# Portfolio

A minimal English and French portfolio built with Next.js, TypeScript and Tailwind CSS.

## Content

- English lives at `/` and French at `/fr`. Both pages and their social cards are generated at build time.
- Edit roles, dates, projects, education and profile links in `lib/content.ts`. The bilingual introduction and contact copy live in `components/portfolio.tsx`.
- Replace `public/yanis-kernoua-resume.pdf` to update the download in both languages.
- The header is text-only. The social cards use the Paris sketch. The city clock switches between Paris and Beijing.

## Development

```bash
mise install
mise exec -- pnpm install --frozen-lockfile
mise exec -- pnpm dev
```

The site has no backend or runtime GitHub dependency. Set `NEXT_PUBLIC_SITE_URL`
before building to override the origin for canonical URLs, metadata and sitemaps.
It defaults to `VERCEL_PROJECT_PRODUCTION_URL` on Vercel, otherwise
`https://yanis-kernoua.dev` in production and `http://localhost:3000` in development.

## Verification

```bash
mise exec -- pnpm lint
mise exec -- pnpm typecheck
mise exec -- pnpm test
mise exec -- pnpm exec playwright install chromium --only-shell
mise exec -- pnpm test:e2e
mise exec -- pnpm build
mise exec -- pnpm audit --prod
```
