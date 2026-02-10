import { Hono } from 'hono';
import {
  getTokenPayload,
  getUser,
  issueAccessToken,
  issueRefreshToken,
  newUrlWithState,
} from './auth.service';
import { callbackStateMiddleware } from './auth.middleware';
import { setCookie } from 'hono/cookie';

export const auth = new Hono<{ Bindings: CloudflareBindings }>();

auth.get('/google', async (c) => {
  const url = await newUrlWithState();
  return c.redirect(url);
});

auth.get('/google/callback', callbackStateMiddleware, async (c) => {
  const code = c.get('code');
  const tokenPayload = await getTokenPayload(code);

  const user = await getUser(tokenPayload);

  const accessToken = await issueAccessToken(user);
  const refreshToken = await issueRefreshToken(user.id);
  setCookie(c, 'refresh_token', refreshToken, {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    path: '/auth/refresh',
    maxAge: 2592000, // 1 month
  });

  return c.redirect(`/login/callback?token=${accessToken}`);
});
