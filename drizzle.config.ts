import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema',
  dialect: 'sqlite',
  out: 'drizzle/migration',
  dbCredentials: {
    url: '.wrangler\state\v3\d1\miniflare-D1DatabaseObject\d7e7dad26bda2eb41e10f2b5b0776873c53023ab37e537e0aca2622a0a57c851.sqlite',
  },
});
