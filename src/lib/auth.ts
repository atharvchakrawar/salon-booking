import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  account: {
    storeStateStrategy: "database",
    // In local dev, IDE-to-Chrome window switches can drop the state cookie;
    // keep strict cookie verification enabled in production.
    skipStateCookieCheck: process.env.NODE_ENV === "development",
  },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    async sendResetPassword({ user, url }) {
      // Phase 4: print reset link in server terminal; Phase 7 sends real email via Resend.
      console.log(
        `\n[Password Reset] For ${user.email}: ${url}\n`
      );
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "CUSTOMER",
        input: false, // Security: never let signup requests choose their own role
        returned: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
        returned: true,
      },
    },
  },
  plugins: [nextCookies()],
});
