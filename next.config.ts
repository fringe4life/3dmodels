import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin";
import { varlockNextConfigPlugin } from "@varlock/nextjs-integration/plugin";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The docs pointer lives in the nextjs-docs skill, not a managed AGENTS.md block.
  agentRules: false,
  // Explicit: no AGENTS.md feedback block, no telemetry draft loop.
  agentFeedback: false,
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  experimental: {
    // No reminders and no AGENTS.md upgrade block; Dependabot and the lockfile audit cover advisories.
    agentUpgrade: false,
    // #148/#138: `unauthorized()` / `forbidden()` on the owner liked-models
    // route. Ships in the same change as that route and its fallback files,
    // never earlier. Until Next ships lazy fallbacks the built-in 401/403 HTML
    // rides along in every page — an accepted ~3 KB.
    authInterrupts: true,
    // Instant() e2e against `next start` needs this (auto-on in `next dev`).
    // Build with EXPOSE_TESTING_API=1 for prod e2e; do not enable on public deploys.
    exposeTestingApiInProductionBuild: process.env.EXPOSE_TESTING_API === "1",
    // #460: Dev hydration can race the async runtime that reveals streamed boundaries.
    externalBrowserRuntime: process.env.NODE_ENV === "production",
    // imgOptSafeMode left off: catalog is first-party AVIF; logos unoptimized;
    // only remote is tiny GitHub avatars. Keep bunfig age excludes (next still deps the package).
    // Env types: Varlock `.env.schema` + `src/env.d.ts` (not Next typedEnv)
    optimizePackageImports: ["valibot"],
    // Unmerged pieces beside each merged chunk, so a later page can fetch
    // what it is missing instead of downloading the merged file again.
    // https://github.com/fringe4life/3dmodels/issues/109
    turbopackChunking: {
      generateComponentChunks: true,
    },
    turbopackFileSystemCacheForBuild: true,
    turbopackFileSystemCacheForDev: true,
    // Default on in 16.5; keep explicit so we notice if upstream flips it.
    turbopackGc: true,
    // Dev only: compile client import() when the browser requests the chunk.
    turbopackLazyDynamicImports: true,
    turbopackLazyDynamicImportsSSR: true,
    // 16.4 defaults mangling on for production only, and only when this flag is
    // unset. Explicit `true` also enables namespace-facade mangling.
    turbopackMangleExportNames: true,
    // 16.6 replaced `turbopackMinifyBeforeChunking` with this; it is now the
    // single production-minification switch, so `false` stops minifying.
    turbopackMinify: true,
    turbopackRustReactCompiler: true,
    turbopackSharedRuntime: true,
    useOffline: true,
    // TypeScript 7 has no JS compiler API; next build uses project-local `tsc` instead
    useTypeScriptCli: true,
  },
  mcpServer: true,
  images: {
    remotePatterns: [
      {
        hostname: "avatars.githubusercontent.com",
        pathname: "/**",
        protocol: "https",
      },
    ],
  },
  logging: {
    browserToTerminal: true,
  },
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
};

const withVanillaExtract = createVanillaExtractPlugin({
  unstable_turbopack: { mode: "auto" },
});

// Varlock returns a config function; vanilla-extract spreads a config object.
export default varlockNextConfigPlugin()(withVanillaExtract(nextConfig));
