# Portfolio

A minimal editorial portfolio built with Next.js, TypeScript, Tailwind CSS, and Motion.

## Development

```bash
mise install
mise exec -- pnpm install --frozen-lockfile
mise exec -- pnpm dev
```

The site is static-rendered and has no backend or runtime GitHub dependency. Set
`NEXT_PUBLIC_SITE_URL` to the production origin when deploying outside Vercel.
Vercel deployments use `VERCEL_PROJECT_PRODUCTION_URL` automatically.

## Verification

```bash
mise exec -- pnpm lint
mise exec -- pnpm typecheck
mise exec -- pnpm test
mise exec -- pnpm test:e2e
mise exec -- pnpm build
mise exec -- pnpm audit --prod
```
