import { errors, failure } from "./errors.ts";

export async function book(
  payload: Record<string, unknown>,
  key: string,
  headers: Headers,
) {
  const { name, whatsapp, service_id, starts_at } = payload;
  if (
    Object.keys(payload).length !== 4 || typeof name !== "string" ||
    name.trim().length < 2 || name.length > 100 || /[\r\n\t]/.test(name) ||
    typeof whatsapp !== "string" || !/^\+?[\d ()-]{11,24}$/.test(whatsapp) ||
    typeof service_id !== "string" ||
    !/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(service_id) ||
    typeof starts_at !== "string" ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(
      starts_at,
    ) || !Number.isFinite(Date.parse(starts_at))
  ) return failure("INVALID_INPUT", headers);
  const digits = whatsapp.replace(/\D/g, "");
  const phone = digits.length === 11 ? "55" + digits : digits;
  if (!/^55[1-9]\d9\d{8}$/.test(phone)) {
    return failure("INVALID_INPUT", headers);
  }
  const url = Deno.env.get("SUPABASE_URL");
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !secret) return failure("UNAVAILABLE", headers);
  try {
    const response = await fetch(url + "/rest/v1/rpc/book", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: secret,
        Authorization: "Bearer " + secret,
      },
      body: JSON.stringify({
        request_id: key,
        patient: name.trim(),
        phone,
        service_id,
        starts_at,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await response.json();
    if (!response.ok) {
      if (Object.hasOwn(errors, data.message)) {
        return failure(data.message, headers);
      }
      return failure("UNAVAILABLE", headers);
    }
    return Response.json(data, { status: 201, headers });
  } catch {
    return failure("UNAVAILABLE", headers);
  }
}
