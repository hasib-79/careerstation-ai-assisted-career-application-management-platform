import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Adapts Better Auth's handlers to the request and response format expected by Next.js.
export const { GET, POST } = toNextJsHandler(auth);