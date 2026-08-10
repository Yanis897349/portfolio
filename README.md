# Yanis Kernoua Portfolio

A minimal editorial portfolio built with Next.js, TypeScript, Tailwind CSS, and Motion.

## Development

```bash
npx --yes pnpm@11.21.0 install
npx --yes pnpm@11.21.0 dev
```

The site is static-rendered and has no backend or runtime GitHub dependency. Set
`NEXT_PUBLIC_SITE_URL` to the production origin when deploying outside Vercel.
Vercel deployments use `VERCEL_PROJECT_PRODUCTION_URL` automatically.

## Verification

```bash
npx --yes pnpm@11.21.0 lint
npx --yes pnpm@11.21.0 typecheck
npx --yes pnpm@11.21.0 test
npx --yes pnpm@11.21.0 test:e2e
npx --yes pnpm@11.21.0 build
```
