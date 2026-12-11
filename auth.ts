import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Nodemailer from "next-auth/providers/nodemailer";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { getClientPromise } from "@/lib/mongodb";
import { authConfig } from "@/auth.config";
import {
  claimAccountWithEmailLink,
  claimAccountWithGoogle,
  getUserByEmail,
  verifyPassword,
} from "@/lib/users";
import {
  SIGN_IN_LINK_MINUTES,
  emailConfigured,
  emailFrom,
  emailServer,
  sendSignInEmail,
} from "@/lib/email";

/**
 * Full Auth.js config (edge-safe base + MongoDB).
 * Node.js only — never import from middleware.ts.
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  pages: {
    ...authConfig.pages,
    verifyRequest: "/login/check-email",
  },
  providers: [
    ...authConfig.providers,
    // Email sign-in link (also the way back in after a forgotten password).
    // Only when Gmail SMTP is configured; see lib/email.ts.
    ...(emailConfigured()
      ? [
          Nodemailer({
            server: emailServer(),
            from: emailFrom(),
            maxAge: SIGN_IN_LINK_MINUTES * 60,
            async sendVerificationRequest({ identifier, url }) {
              await sendSignInEmail(identifier, url);
            },
          }),
        ]
      : []),
    // Lives here, not in auth.config.ts, because authorize() needs MongoDB.
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const email = typeof raw.email === "string" ? raw.email : "";
        const password = typeof raw.password === "string" ? raw.password : "";
        if (!email || !password) return null;

        const user = await getUserByEmail(email);
        // Same null for "no password" and "wrong password" — no email probing.
        if (!user?.passwordHash) return null;
        if (!(await verifyPassword(password, user.passwordHash))) return null;

        return {
          id: user._id.toHexString(),
          name: user.name ?? null,
          email: user.email,
          image: user.image ?? null,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    // Runs before Auth.js marks the email verified. An email link proves the
    // owner, so drop any password someone else may have set on that address.
    async signIn({ user, account, email }) {
      if (account?.type === "email" && !email?.verificationRequest && user.email) {
        await claimAccountWithEmailLink(user.email);
      }
      return true;
    },
  },
  events: {
    // Google proves who owns the email. Drop any password set before that,
    // so nobody can pre-register someone else's address and keep access.
    async linkAccount({ user, account }) {
      if (account.provider === "google" && user.id) {
        await claimAccountWithGoogle(user.id);
      }
    },
  },
  adapter: MongoDBAdapter(getClientPromise, {
    // Prefixed so the adapter never touches the older "users" collection in Gen-Ai.
    collections: {
      Users: "auth_users",
      Accounts: "auth_accounts",
      Sessions: "auth_sessions",
      VerificationTokens: "auth_verification_tokens",
    },
  }),
});
