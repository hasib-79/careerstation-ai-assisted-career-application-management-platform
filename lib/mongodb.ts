import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in your .env.local file");
}

type MongoDBCache = {
  client: MongoClient | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongoClient: MongoDBCache | undefined;
}

// Reuse the client during development to avoid creating new connections
// whenever Next.js reloads server modules.
const cached = global.mongoClient ?? {
  client: null,
};

global.mongoClient = cached;

export const client =
  cached.client ?? new MongoClient(MONGODB_URI);

if (!cached.client) {
  cached.client = client;
}

export const db = client.db();