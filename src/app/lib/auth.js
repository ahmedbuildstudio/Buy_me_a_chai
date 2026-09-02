import { betterAuth } from "better-auth";

const isProd = process.env.NODE_ENV === "production";

export const auth = betterAuth({
  database: process.env.MONGODB_URI
    ? {
        provider: "mongodb",
        url: process.env.MONGODB_URI,
        collections: {
          users: "users",
          sessions: "sessions",
          accounts: "accounts",
          verifications: "verifications",
        },
      }
    : undefined,

  // Email & Password Authentication
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    resetPassword: {
      enabled: true,
    },
  },

  // Social Providers
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET || process.env.GITHUB_SECRET,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_SECRET,
    },
    spotify: {
      clientId: process.env.SPOTIFY_CLIENT_ID || process.env.SPOTIFY_ID,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET || process.env.SPOTIFY_SECRET,
      scope: "user-read-email user-read-private",
    },
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID || process.env.DISCORD_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET || process.env.DISCORD_SECRET,
    },
    linkedin: {
      clientId: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
      scope: "r_liteprofile r_emailaddress",
    },
  },

  // Session Management
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },

  // User Configuration
  user: {
    modelName: "User",
    fields: {
      displayName: "name",
      photoURL: "image",
      email: "email",
    },
  },

  // Rate Limiting
  rateLimit: {
    enabled: true,
    window: 60, // 1 minute
    max: 10, // 10 requests per window
  },

  // Security
  trustedOrigins: [process.env.NEXTAUTH_URL || "http://localhost:3000"],
  cookies: {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    httpOnly: true,
  },

  // Email Verification
  emailVerification: {
    enabled: true,
    autoSignIn: true,
  },

  // Custom Pages
  pages: {
    signIn: "/authentication",
    error: "/authentication",
  },

  secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-me",
  trustedOrigins: [process.env.NEXTAUTH_URL || "http://localhost:3000"],
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  onError: (error) => {
    console.error("Better Auth error:", error);
  },
});

export default auth;