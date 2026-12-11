import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@repo/shared";
import { env } from "@/config/env";

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: Role;
  jti?: string;
}

const getAccessSecret = () =>
  new TextEncoder().encode(
    env.JWT_ACCESS_SECRET || "test_access_secret_minimum_32_characters_long_123"
  );

const getRefreshSecret = () =>
  new TextEncoder().encode(
    env.JWT_REFRESH_SECRET || "test_refresh_secret_minimum_32_characters_long_123"
  );

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signAccessToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(env.JWT_ACCESS_EXPIRES_IN)
    .sign(getAccessSecret());
}

export async function signRefreshToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(env.JWT_REFRESH_EXPIRES_IN)
    .sign(getRefreshSecret());
}

export async function verifyAccessToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, getAccessSecret());
  return payload as unknown as JwtPayload;
}

export async function verifyRefreshToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, getRefreshSecret());
  return payload as unknown as JwtPayload;
}
