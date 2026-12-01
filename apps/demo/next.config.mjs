import { fileURLToPath } from "node:url";

// The repo root, so the app can import the package from ../../base (file: link, the code of
// this same commit) and the team's receipts from ../../evidence.
const root = fileURLToPath(new URL("../..", import.meta.url));

// The demo lives at nirium.xyz/base: nirium.xyz rewrites /base/* to this deployment, so every
// path here starts with /base. The old address (base.nirium.xyz/ and /explorer) redirects there.
/** @type {import("next").NextConfig} */
export default {
  basePath: "/base",
  async redirects() {
    return [
      { source: "/", destination: "https://nirium.xyz/base", permanent: false, basePath: false },
      { source: "/explorer", destination: "https://nirium.xyz/base/explorer", permanent: false, basePath: false },
    ];
  },
  turbopack: { root },
  outputFileTracingRoot: root,
  poweredByHeader: false,
};
