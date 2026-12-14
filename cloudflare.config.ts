import * as entrypoint from "@astrojs/cloudflare/entrypoints/server" with { type: "cf-worker" };
import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "maddy-dnd-wiki",
    compatibilityDate: "2026-12-08",
    compatibilityFlags: ["global_fetch_strictly_public"],
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        name: "wiki-db",
        id: "f58c9fb4-1262-4c87-9c94-cc212fdcfe33",
      }), // id is a local stand-in for now
    },
    observability: {
      enabled: true,
    },
  },
});
