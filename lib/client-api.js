"use client";

// Small fetch wrapper: returns parsed JSON and throws Error(message) on failure.
export async function api(url, { method = "GET", body, formData } = {}) {
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: formData || (body ? JSON.stringify(body) : undefined),
  });
  let data;
  try { data = await res.json(); } catch { throw new Error("Unexpected server response."); }
  if (!data.success) {
    const err = new Error(data.error || "Request failed.");
    err.fields = data.fields;
    err.status = res.status;
    throw err;
  }
  return data;
}
