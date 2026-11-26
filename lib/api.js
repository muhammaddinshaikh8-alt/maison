import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "@/lib/auth";

export const ok = (data = {}, status = 200) => NextResponse.json({ success: true, ...data }, { status });

export const fail = (message, status = 400, extra = {}) =>
  NextResponse.json({ success: false, error: message, ...extra }, { status });

export class ApiError extends Error {
  constructor(message, status = 400, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

// Wrap a route handler so every error becomes a consistent JSON response
// without leaking internals to the client.
export function handler(fn) {
  return async (request, ctx) => {
    try {
      return await fn(request, ctx);
    } catch (err) {
      if (err instanceof ZodError) {
        const fields = {};
        for (const issue of err.issues) fields[issue.path.join(".") || "_"] = issue.message;
        return fail(err.issues[0]?.message || "Invalid input.", 422, { fields });
      }
      if (err instanceof AuthError || err instanceof ApiError) {
        return fail(err.message, err.status, err.extra || {});
      }
      if (err?.code === 11000) {
        const key = Object.keys(err.keyPattern || {})[0] || "value";
        return fail(`That ${key} is already in use.`, 409);
      }
      if (err?.name === "ValidationError") {
        const first = Object.values(err.errors || {})[0]?.message;
        return fail(first || "Validation failed.", 422);
      }
      if (err?.name === "CastError") return fail("Invalid identifier.", 400);
      console.error("[api]", request.method, request.url, err);
      return fail("Something went wrong. Please try again.", 500);
    }
  };
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError("Invalid request body.", 400);
  }
}
