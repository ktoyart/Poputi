import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { cache } from "react";
import { headers } from "next/headers";
import { db } from "./db";

const {
  BETTER_AUTH_URL,
  VERCEL_URL,
  VERCEL_BRANCH_URL,
  VERCEL_PROJECT_PRODUCTION_URL,
} = process.env;
export const secure =
  !!VERCEL_URL ||
  BETTER_AUTH_URL?.startsWith("https://") ||
  process.env.COOKIE_SECURE === "1";
export const auth = betterAuth({
  appName: "Попути",
  baseURL: BETTER_AUTH_URL || {
    allowedHosts: VERCEL_URL
      ? [VERCEL_URL, VERCEL_BRANCH_URL, VERCEL_PROJECT_PRODUCTION_URL].filter(
          (v): v is string => !!v,
        )
      : ["localhost:*", "127.0.0.1:*"],
    protocol: secure ? "https" : "http",
  },
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  session: { expiresIn: 30 * 86400, updateAge: 86400 },
  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: {
      "/sign-up/email": { window: 60, max: 5 },
      "/sign-in/email": { window: 60, max: 10 },
    },
  },
  advanced: {
    cookiePrefix: "poputi",
    useSecureCookies: secure,
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax", path: "/" },
  },
});

export const currentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});
