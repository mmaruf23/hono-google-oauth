import 'hono';

declare module 'hono' {
  interface ContextVariableMap {
    code: string;
  }
}
