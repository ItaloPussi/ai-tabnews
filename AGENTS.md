# AGENTS.md

## About the Project

AI first clone of https://tabnews.com.br developed on https://curso.dev/ia to improve my AI capabilities and mindset. This application is hosted on https://ai-tabnews.italopussi.com

## Commands

```bash
npm run dev
npm run build
npm test # Run end-to-end tests against the existing build
npm start
npm run lint # Report lint diagnostics
npm run lint -- --write # Apply safe lint fixes
npm run format # Apply formatting
```

## Branches

Before making changes, create and switch to a new branch from an up-to-date `main`. If you're already on a branch for the task, continue working there.

## End-to-end tests

Every route must have an end-to-end test that sends an HTTP request to the running Next.js server and verifies the response. For routes that use a database, exercise real PostgreSQL through the route and verify the relevant data or effects. Do not mock the server or database in these tests.

## Pull requests

1. When the user requests a PR, open it and monitor CI until all checks finish. If a check fails, automatically diagnose and fix the failure, push the fix to the same PR branch, and monitor CI again. Repeat until all checks pass. If a fix would conflict with the project's domain rules or the user's request, pause and ask the user before applying it.
2. Report the results. Once CI passes, ask the user for explicit approval and wait for it before merging.
3. Always squash-merge approved PRs. After merging, switch to `main`, sync it with `origin/main`, and delete the merged branch both locally and on the remote.
