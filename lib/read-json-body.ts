
type ReadJsonBodyResult =
  | { success: true; data: unknown }
  | {
      success: false;
      status: 400 | 413;
      message: string;
    };

export async function readJsonBody(
  request: Request,
  maxBytes: number
): Promise<ReadJsonBodyResult> {
  // Reject oversized requests early when Content-Length is available.
  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    const declaredSize = Number(contentLength);

    if (!Number.isFinite(declaredSize) || declaredSize < 0) {
      return {
        success: false,
        status: 400,
        message: "Invalid request body.",
      };
    }

    if (declaredSize > maxBytes) {
      return {
        success: false,
        status: 413,
        message: "Request body is too large.",
      };
    }
  }

  // Read the body as text so we can check its actual byte size.
  const text = await request.text();

  const actualSize = new TextEncoder().encode(text).byteLength;

  if (actualSize > maxBytes) {
    return {
      success: false,
      status: 413,
      message: "Request body is too large.",
    };
  }

  try {
    return {
      success: true,
      data: JSON.parse(text),
    };
  } catch {
    return {
      success: false,
      status: 400,
      message: "Invalid request body.",
    };
  }
}
