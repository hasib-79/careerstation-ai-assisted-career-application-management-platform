import { GoogleGenAI } from "@google/genai";

export function getGeminiClient() {
  // Read the key when creating the client so configuration is checked
  // at runtime rather than when this module is initially imported.
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  // Keep Gemini client creation centralized for consistent API access.
  return new GoogleGenAI({ apiKey });
}