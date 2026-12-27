import { defineConfig, sessionDrivers } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://discoder.petto.sbs',
  output: 'server',
  adapter: cloudflare(),
  integrations: [react()],
  // The site does not use sessions. Without a driver the adapter adds a KV binding (SESSION) with no namespace id, and the
  // preview deploys of Workers Builds fail with "binding SESSION of type kv_namespace must have a namespace_id".
  session: { driver: sessionDrivers.null() },
});
