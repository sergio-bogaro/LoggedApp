import { describe, expect, it } from "vitest";

import { ApiError, parseApiError } from "@/lib/apiError";

function jsonResponse(body: unknown, status = 400): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("parseApiError", () => {
  it("uses a string detail as the message", async () => {
    const error = await parseApiError(jsonResponse({ detail: "Media not found" }, 404));

    expect(error).toBeInstanceOf(ApiError);
    expect(error.name).toBe("ApiError");
    expect(error.status).toBe(404);
    expect(error.message).toBe("Media not found");
    expect(error.detail).toBe("Media not found");
  });

  it("formats Pydantic validation arrays and drops the body prefix", async () => {
    const error = await parseApiError(
      jsonResponse(
        {
          detail: [
            { loc: ["body", "username"], msg: "Field required" },
            { loc: ["body", "rating"], msg: "Input should be a valid number" },
            { loc: [], msg: "Invalid payload" },
          ],
        },
        422
      )
    );

    expect(error.message).toBe(
      "username: Field required; rating: Input should be a valid number; Invalid payload"
    );
    expect(error.status).toBe(422);
  });

  it("unwraps a nested detail object", async () => {
    const error = await parseApiError(
      jsonResponse({ detail: { detail: "Nested failure" } })
    );

    expect(error.message).toBe("Nested failure");
  });

  it("falls back to HTTP status for plain text bodies", async () => {
    const error = await parseApiError(
      new Response("Bad request", { status: 400 })
    );

    expect(error.message).toBe("Bad request");
    expect(error.detail).toBe("Bad request");
  });

  it("uses malformed JSON text as the message and keeps the status", async () => {
    const malformed = await parseApiError(
      new Response("{not json", { status: 502 })
    );

    expect(malformed.message).toBe("{not json");
    expect(malformed.detail).toBe("{not json");
  });

  it("falls back to HTTP status for empty bodies", async () => {
    const empty = await parseApiError(new Response("", { status: 500 }));

    expect(empty.message).toBe("HTTP 500");
    expect(empty.detail).toBeNull();
  });

  it("keeps the status when the detail is not a string", async () => {
    const error = await parseApiError(jsonResponse({ detail: 42 }, 409));

    expect(error.status).toBe(409);
    expect(error.message).toBe("HTTP 409");
    expect(error.detail).toBe(42);
  });
});
