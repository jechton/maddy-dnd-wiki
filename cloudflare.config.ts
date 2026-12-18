import * as entrypoint from "@astrojs/cloudflare/entrypoints/server" with { type: "cf-worker" };
import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "maddy-dnd-wiki",
    compatibilityDate: "2026-12-08",
    compatibilityFlags: ["global_fetch_strictly_public"],
    domains: ["bpnation.monster"],
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        name: "wiki-db",
        id: "f0da7d2e-222c-4312-a277-899c15ede391",
      }),
    },
    observability: {
      enabled: true,
    },
  },
});
