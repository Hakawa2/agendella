import { errors, failure } from "./errors.ts";

export const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
type Payload = Record<string, unknown>;

function hex(bytes: Uint8Array) {
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

export async function digest(token: unknown) {
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return null;
  const input = new TextEncoder().encode(token);
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", input)));
}

export async function invoke(
  name: "issue_link" | "manage" | "patient_action",
  body: Payload,
  headers: Headers,
  token?: string,
) {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return failure("UNAVAILABLE", headers);
  try {
    const res = await fetch(url + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { apikey: key, authorization: "Bearer " + key, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json();
    if (!res.ok) return failure(Object.hasOwn(errors, data.message) ? data.message : "UNAVAILABLE", headers);
    if (token && data !== true) return failure("KEY_REUSED", headers);
    return Response.json(token ? { token } : data, { headers });
  } catch {
    return failure("UNAVAILABLE", headers);
  }
}

export async function links(issue: boolean, p: Payload, key: string | null, headers: Headers) {
  if (!issue) {
    const fingerprint = await digest(p.token);
    if (!fingerprint || Object.keys(p).length !== 1) return failure("LINK_UNAVAILABLE", headers);
    return invoke("manage", { fingerprint }, headers);
  }
  // index.ts has verified the bearer through the authenticated is_owner RPC.
  if (Object.keys(p).length !== 1 || typeof p.appointment_id !== "string" || !uuid.test(p.appointment_id)) {
    return failure("INVALID_INPUT", headers);
  }
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  return invoke("issue_link", {
    target: p.appointment_id, fingerprint: await digest(token), request_id: key,
  }, headers, token);
}
