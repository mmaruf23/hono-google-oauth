import type { JWTPayload } from 'hono/utils/jwt/types';

export interface GoogleTokenPayload extends JWTPayload {
  sub: string;
  email: string;
  email_verified: boolean;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
}

export interface AccessTokenPayload extends JWTPayload {
  sub: string;
  name: string;
  email: string;
}

export interface RefreshTokenPayload extends JWTPayload {
  sub: string;
  id: string;
}
