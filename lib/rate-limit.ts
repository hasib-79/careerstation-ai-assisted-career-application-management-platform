import { db } from "@/lib/mongodb";

type RateLimitRecord = {
  count: number;
  resetAt: Date;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

const collection = db.collection<RateLimitRecord & { _id: string }>(
  "apiRateLimits"
);

// Cache index creation within each running server instance.
let indexPromise: Promise<string> | null = null;

async function ensureRateLimitIndex() {
  if (!indexPromise) {
    // MongoDB automatically removes expired rate-limit records,
    // preventing this collection from growing indefinitely.
    indexPromise = collection.createIndex(
      { resetAt: 1 },
      { expireAfterSeconds: 0 }
    );
  }

  try {
    await indexPromise;
  } catch (error) {
    // Allow a later request to retry index creation if it initially fails.
    indexPromise = null;
    throw error;
  }
}

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  await ensureRateLimitIndex();

  // MongoDB update pipelines make counter increments atomic.
  // Each key maintains its own counter and expiration window.
  const updatePipeline = [
    {
      $set: {
        count: {
          $cond: [
            { $gt: ["$resetAt", "$$NOW"] },
            { $add: [{ $ifNull: ["$count", 0] }, 1] },
            1,
          ],
        },
        resetAt: {
          $cond: [
            { $gt: ["$resetAt", "$$NOW"] },
            "$resetAt",
            {
              $dateAdd: {
                startDate: "$$NOW",
                unit: "millisecond",
                amount: windowMs,
              },
            },
          ],
        },
      },
    },
  ];

  let record: RateLimitRecord | null;

  try {
    record = await collection.findOneAndUpdate(
      { _id: key },
      updatePipeline,
      {
        upsert: true,
        returnDocument: "after",
        includeResultMetadata: false,
      }
    );
  } catch (error) {
    // Handle simultaneous first requests that race to create the same record.
    // The retry updates the record created by the competing request.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      record = await collection.findOneAndUpdate(
        { _id: key },
        updatePipeline,
        {
          returnDocument: "after",
          includeResultMetadata: false,
        }
      );
    } else {
      throw error;
    }
  }

  if (!record) {
    throw new Error("Unable to update rate limit.");
  }

  const remaining = Math.max(0, limit - record.count);

  return {
    // The request that reaches the configured limit is allowed;
    // subsequent requests are rejected until the window resets.
    allowed: record.count <= limit,
    remaining,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((record.resetAt.getTime() - Date.now()) / 1000)
    ),
  };
}