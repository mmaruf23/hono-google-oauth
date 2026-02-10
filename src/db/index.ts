import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { users } from './schema/user';
import { tokens } from './schema/token';

export const db = drizzle(env.DB, {
  schema: { users, tokens },
});
