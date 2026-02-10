import type { MiddlewareHandler } from 'hono';

export const callbackStateMiddleware: MiddlewareHandler<{
  Bindings: CloudflareBindings;
}> = async (c, next) => {
  const { code, state, error } = c.req.query();
  if (error) {
    return c.json({ message: error }, 400);
  }

  if (!code || !state) {
    return c.json({ message: 'Invalid callback' }, 400);
  }
  const valid = await c.env.KV.get(state);
  if (!valid) {
    return c.json({ message: 'Invalid state' }, 401);
  }

  await c.env.KV.delete(state);
  c.set('code', code);

  await next();
};
