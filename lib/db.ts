import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error("Please define MONGODB_URI in your .env.local file");
}

// Reuse the connection during Next.js development to avoid opening
// unnecessary database connections after module reloads.
type MongooseCache = {
    // Holds the established connection for subsequent requests.
    conn: typeof mongoose | null;

    // Shares an in-progress connection attempt across concurrent requests.
    promise: Promise<typeof mongoose> | null;
};

declare global {
    // eslint-disable-next-line no-var
    var mongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongoose ?? {
    conn: null,
    promise: null,
};

global.mongoose = cached;

export async function connectDB(): Promise<typeof mongoose> {
    // Return the existing connection instead of reconnecting.
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        // Create one connection promise so concurrent requests can
        // share the same connection attempt.
        cached.promise = mongoose.connect(MONGODB_URI!).then((instance) => instance);
    }

    try {
        cached.conn = await cached.promise;
    } catch (error) {
        // Clear the rejected promise so a later request can retry.
        cached.promise = null;
        throw error;
    }

    return cached.conn;
}