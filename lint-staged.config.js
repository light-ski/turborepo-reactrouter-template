export default {
  // Run prettier and eslint on all files. Sequence them consecutively so we don't
  // fix and write at the same time.
  "**/*.{ts,tsx,js,jsx}": [
    "prettier --write --ignore-unknown",
    // TODO: Linting is waaaaay too slow right now (and even runs out of memory).
    // Fix that before turning this back on.
    // (files) => "npm run lint -- -- --fix",
  ],
  "**/*!(.{ts,tsx,js,jsx})": "prettier --write --ignore-unknown",
  // Run tests
  "**/*.{ts,tsx,js,jsx}": (files) => "npm run test",
  // Run typecheck when TS files change
  "**/*.{ts,tsx}": (files) => "npm run typecheck",
  // Run Drizzle consistency check whenever database is changed
  "packages/database/**/*": (files) => "npm run db:check",

  // Ensure app code doesn't import server-only packages directly
  "apps/react-router/**/*.{ts,tsx,js,jsx}": (files) =>
    `npx tsx bin/check-app-imports.mts ${files.join(" ")}`,

  // TODO: We should enforce that DB imports from the React Router codebase always go
  // through "apps/utils/db.server" and services through "apps/utils/services.server".
  // We now check this via bin/check-app-imports.mts. If we add more workspaces,
  // update the script accordingly.
};
