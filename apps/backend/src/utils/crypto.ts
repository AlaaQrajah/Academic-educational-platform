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

const getAccessSecret = () => {
  const secret =
    env.JWT_ACCESS_SECRET ||
    (process.env.NODE_ENV === "test"
      ? "test_access_secret_minimum_32_characters_long_123"
      : "");
  if (!secret || secret.length < 32) {
    throw new Error("JWT_ACCESS_SECRET is not configured (minimum 32 characters)");
  }
  return new TextEncoder().encode(secret);
};

const getRefreshSecret = () => {
  const secret =
    env.JWT_REFRESH_SECRET ||
    (process.env.NODE_ENV === "test"
      ? "test_refresh_secret_minimum_32_characters_long_123"
      : "");
  if (!secret || secret.length < 32) {
    throw new Error("JWT_REFRESH_SECRET is not configured (minimum 32 characters)");
  }
  return new TextEncoder().encode(secret);
};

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

export async function signTwoFactorTempToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId, purpose: "2fa" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(getAccessSecret());
}

export async function verifyTwoFactorTempToken(token: string): Promise<{ sub: string }> {
  const { payload } = await jwtVerify(token, getAccessSecret());
  if (payload.purpose !== "2fa" || typeof payload.sub !== "string") {
    throw new Error("Invalid 2FA token");
  }
  return { sub: payload.sub };
}
