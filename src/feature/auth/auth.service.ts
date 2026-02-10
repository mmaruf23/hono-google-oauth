import { db } from '@/db';
import { tokens } from '@/db/schema/token';
import { users, type User } from '@/db/schema/user';
import type {
  GoogleTokenPayload,
  RefreshTokenPayload,
} from '@/types/response.type';
import { env } from 'cloudflare:workers';
import { decode, sign } from 'hono/jwt';

export const newUrlWithState = async () => {
  const state = crypto.randomUUID();
  await env.KV.put(state, '1', { expirationTtl: 300 });

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    state,
  });

  return new URL(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
};

export const getTokenPayload = async (code: string) => {
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: env.GOOGLE_REDIRECT_URI,
    }),
  });

  const token = await tokenRes.json<{ id_token: string }>();
  const googleTokenPayload = decode(token.id_token)
    .payload as GoogleTokenPayload;

  return googleTokenPayload;
};

export const getUser = async (payload: GoogleTokenPayload) => {
  let user: User | undefined;
  user = await db.query.users.findFirst({
    where(fields, operators) {
      return operators.eq(fields.id, payload.sub);
    },
  });

  if (!user) {
    const [newuser] = await db
      .insert(users)
      .values({
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        avatar: payload.picture,
      })
      .returning();

    user = newuser;
  }

  return user;
};

export const issueAccessToken = async (user: User) => {
  const appToken = await sign(
    {
      sub: user.id,
      name: user.name,
      email: user.email,
      exp: Math.floor(Date.now() / 1000) + 60 * 30,
    },
    env.JWT_SECRET,
  );

  return appToken;
};

export const issueRefreshToken = async (userId: string) => {
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);
  const id = crypto.randomUUID();

  const payload: RefreshTokenPayload = {
    id,
    sub: userId,
    exp: Math.floor(expiresAt.getTime() / 1000),
  };
  await db.insert(tokens).values({ id, userId, expiresAt });

  const token = await sign(payload, env.JWT_SECRET);
  return token;
};
