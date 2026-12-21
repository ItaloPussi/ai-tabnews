# TabNews

A minimal Next.js application using TypeScript and the [App Router](https://nextjs.org/docs/app/getting-started/installation). The home page displays **We’re rebuilding TabNews.**

Use Node.js 20.19+, 22.12+, or 24+ with npm.

## Development

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Edit `app/page.tsx` to change the page, `app/layout.tsx` for the shared layout and metadata, and `app/globals.css` for styles.

## Local PostgreSQL

PostgreSQL 19.0 runs in Docker and listens only on `127.0.0.1:5432`. The database and user are both named `tabnews`.

For a fresh database, create the external Docker volume and generate local credentials once. The shell will refuse to overwrite an existing `.env.development`.

```sh
docker volume create tabnews_pgdata
(
  umask 077
  set -C
  password=$(node -p "require('node:crypto').randomBytes(48).toString('base64url')") || exit 1
  cat > .env.development <<EOF
POSTGRES_HOST=127.0.0.1
POSTGRES_PORT=5432
POSTGRES_DB=tabnews
POSTGRES_USER=tabnews
POSTGRES_PASSWORD=$password
EOF
)
```

Start PostgreSQL and open a SQL shell with

```sh
docker compose up -d --wait
docker compose exec postgres psql -U tabnews -d tabnews
```

Run `docker compose down` to stop the database. The `tabnews_pgdata` volume keeps your data across container replacements. Keep the matching `.env.development` file, which Git ignores. Changing the file alone won't update the password of an existing database.

## Database connection

The app and E2E tests prefer a nonempty `DATABASE_URL` at startup. When it is unset or blank, they use the individual `POSTGRES_*` variables shown above.

For Vercel previews, set `DATABASE_URL` to the Neon PostgreSQL connection string and redeploy. URL connections use TLS with certificate verification by default. Explicit SSL options in the URL take precedence. For a local Docker database without TLS, append `?sslmode=disable` to its URL or use the individual variables.

## Status API

With PostgreSQL and the development server running, request [GET /api/v1/status](http://localhost:3000/api/v1/status). The JSON response includes a UTC `timestamp` and two sets of connection metrics.

- `database.version` is the PostgreSQL version. `database.max_connections` is the server-wide limit, and `database.current_connections` counts open client sessions for the configured database.
- `pool.max_connections` is the limit for the responding Next.js process. `pool.current_connections` includes both active and idle clients in that pool.

If PostgreSQL is unavailable, the route returns HTTP 503.

## Type checking

```sh
npm run typecheck
```

This generates Next.js route types and runs TypeScript in strict mode. Next.js manages `next-env.d.ts`; it and the TypeScript build cache are ignored by Git.

## Production build and route tests

Start the local database before building. The tests load `.env.development` when present. CI supplies its own PostgreSQL service and environment variables.

```sh
docker compose up -d --wait
npm run build
```

Vitest starts a temporary Next.js production server. It checks the homepage message, the 404 response for `/xyz`, and the status API against a live PostgreSQL connection.

Run `npm test` to repeat the checks against the existing build. Run `npm run build` again after changing the app. To serve the production build, configure the database connection in the server environment and run `npm start`.

Vercel runs `next build` for deployments. GitHub Actions tests both connection methods against its own PostgreSQL service, so deployment builds do not need a test database. The deployed status API still needs a database connection at runtime.
