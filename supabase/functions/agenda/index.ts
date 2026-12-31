import { media } from "./media.ts";
import { links } from "./links.ts";
import { changes } from "./changes.ts";
import { book } from "./book.ts";
import { failure } from "./errors.ts";

const origins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ??
    "http://localhost:5173,http://localhost:4173").split(",").map((s) =>
      s.trim()
    )
    .filter(Boolean),
);
origins.add("https://hakawa2.github.io");
const publicActions = new Set([
  "book",
  "manage",
  "cancel",
  "request_change",
  "withdraw_change",
]);

async function parse(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0, text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 16384) {
      await reader.cancel();
      return "oversize";
    }
    text += decoder.decode(value, { stream: true });
  }
  return { body: JSON.parse(text + decoder.decode()) };
}

export async function handle(req: Request) {
  const headers = new Headers({ "Cache-Control": "no-store", Vary: "Origin" });
  const origin = req.headers.get("Origin");
  if (origin && !origins.has(origin)) return failure("FORBIDDEN", headers);
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  headers.set(
    "Access-Control-Allow-Headers",
    "authorization, apikey, content-type, idempotency-key, x-client-info",
  );
  if (req.method === "OPTIONS") {
    return new Response(null, { headers, status: 204 });
  }
  if (req.method === "GET") {
    return media(
      new URL(req.url).pathname.match(/\/media\/([^/]+)$/)?.[1] ?? "",
      headers,
    );
  }
  if (req.method !== "POST") return failure("METHOD_NOT_ALLOWED", headers);
  if (
    req.headers.get("content-type")?.split(";")[0].trim() !== "application/json"
  ) return failure("INVALID_INPUT", headers);
  const parsed = await parse(req).catch(() => null);
  if (parsed === "oversize") return failure("TOO_LARGE", headers);
  const body = parsed?.body;
  if (
    !body || typeof body !== "object" ||
    Object.keys(body).some((key) => !["action", "payload"].includes(key)) ||
    !body.payload || typeof body.payload !== "object" ||
    Array.isArray(body.payload)
  ) return failure("INVALID_INPUT", headers);

  if (body.action === "issue_link") {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.match(/^Bearer \S+$/)) {
      return failure("AUTH_REQUIRED", headers);
    }
    const url = Deno.env.get("SUPABASE_URL");
    const apikey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || !apikey) return failure("UNAVAILABLE", headers);
    try {
      // PostgREST validates the caller JWT before the authenticated-only RPC.
      const response = await fetch(url + "/rest/v1/rpc/is_owner", {
        method: "POST",
        headers: { apikey, authorization },
        signal: AbortSignal.timeout(5000),
      });
      if (response.status === 401) return failure("AUTH_REQUIRED", headers);
      if (response.status === 403) return failure("FORBIDDEN", headers);
      if (!response.ok) return failure("UNAVAILABLE", headers);
      if (await response.json() !== true) return failure("FORBIDDEN", headers);
    } catch {
      return failure("UNAVAILABLE", headers);
    }
  } else if (!publicActions.has(body.action)) {
    return failure("INVALID_INPUT", headers);
  }

  if (
    body.action !== "manage" &&
    !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(
      req.headers.get("Idempotency-Key") ?? "",
    )
  ) {
    return failure("INVALID_INPUT", headers);
  }
  if (body.action === "book") {
    return book(body.payload, req.headers.get("Idempotency-Key")!, headers);
  }
  const key = req.headers.get("Idempotency-Key");
  if (body.action === "manage" || body.action === "issue_link") {
    return links(body.action === "issue_link", body.payload, key, headers);
  }
  return changes(body.action, body.payload, key!, headers);
}

if (import.meta.main) Deno.serve(handle);
