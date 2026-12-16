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

// Store the client on the global object so it survives server-module
// reloads during development instead of opening new connections.
const cached = global.mongoClient ?? {
  client: null,
};

global.mongoClient = cached;

export const client =
  cached.client ?? new MongoClient(MONGODB_URI);

if (!cached.client) {
  cached.client = client;
}

// Export the default database associated with the configured connection URI.
export const db = client.db();