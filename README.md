# TabNews

A minimal Next.js application using TypeScript and the [App Router](https://nextjs.org/docs/app/getting-started/installation). The home page displays **We’re rebuilding TabNews.**

Use Node.js 20.19+, 22.12+, or 24+ with npm.

## Development

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Edit `app/page.tsx` to change the page, `app/layout.tsx` for the shared layout and metadata, and `app/globals.css` for styles.

## Type checking

```sh
npm run typecheck
```

This generates Next.js route types and runs TypeScript in strict mode. Next.js manages `next-env.d.ts`; it and the TypeScript build cache are ignored by Git.

## Production build and route tests

```sh
npm run build
```

The build runs Vitest against a temporary local Next.js production server. It fails if `/` does not return 200 with the two-line rebuilding message or if `/xyz` does not return 404.

Run `npm test` to repeat the checks against the existing build. Run `npm run build` again after changing the app. To serve the production build, run `npm start`.
