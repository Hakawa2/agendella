import { digest, invoke, uuid } from "./links.ts";
import { failure } from "./errors.ts";

export async function changes(action: string, p: Record<string, unknown>, key: string, headers: Headers) {
  const fingerprint = await digest(p.token);
  if (!fingerprint) return failure("LINK_UNAVAILABLE", headers);
  const valid = action === "cancel" ? p.confirmed === true
    : action === "withdraw_change" ? typeof p.change_id === "string" && uuid.test(p.change_id)
    : action === "request_change" && typeof p.new_start === "string" &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(p.new_start) &&
      Number.isFinite(Date.parse(p.new_start));
  if (!valid || Object.keys(p).length !== 3 || typeof p.version !== "number" ||
      !Number.isSafeInteger(p.version) || p.version < 1) {
    return failure("INVALID_INPUT", headers);
  }
  const payload = { action, version: p.version, confirmed: p.confirmed,
    new_start: p.new_start, change_id: p.change_id };
  return invoke("patient_action", { fingerprint, payload, request_id: key }, headers);
}
