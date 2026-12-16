import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { client, db } from "@/lib/mongodb";

export const auth = betterAuth({
  // Connect Better Auth to MongoDB using the shared database client.
  // Authentication records such as users, sessions, and accounts
  // are persisted in the configured database.
  database: mongodbAdapter(db, {
    client,
  }),

  // Enables email-and-password registration and sign-in.
  emailAndPassword: {
    enabled: true,
  },

  // Keep authentication secrets and deployment URLs in environment variables.
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
});