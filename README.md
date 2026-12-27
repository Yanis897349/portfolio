# Portfolio

A minimal English and French portfolio built with Next.js, TypeScript and Tailwind CSS.

## Content

- English lives at `/` and French at `/fr`. Both pages and their social cards are generated at build time.
- Edit roles, dates, projects, education and profile links in `lib/content.ts`. The bilingual introduction and its typing sequence live in `components/introduction.tsx`. Edit the three questions and replies in `components/questions.tsx` and the contact copy in `components/portfolio.tsx`.
- Replace `public/yanis-kernoua-resume.pdf` to update the download in both languages.
- The round header avatar and the browser icon both use `public/images/avatar.jpg`. The icon is generated at build time.
- The footer pairs sketches of Paris and Beijing. Social cards use the Paris sketch.
- The first visit opens on white. The half-filled circle beside EN and FR switches themes. Both languages share the saved choice. Language changes keep the current section.
- Projects start as a list. Hover or focus any row on a wide screen to preview it. Vueling opens the gallery and the other five projects link to GitHub. The miniature interfaces use illustrative data.

The FAQ, writing indicator, streaming text and reading rail take inspiration from [Rare UI](https://www.rareui.com/). See the [design notes](docs/design.md) for the motion choices and interaction checks.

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
