export const errors = {
  INVALID_INPUT: 400,
  AUTH_REQUIRED: 401,
  FORBIDDEN: 403,
  LINK_UNAVAILABLE: 404,
  METHOD_NOT_ALLOWED: 405,
  SLOT_TAKEN: 409,
  STALE_VERSION: 409,
  KEY_REUSED: 409,
  TOO_LARGE: 413,
  DEADLINE_PASSED: 422,
  UNAVAILABLE: 503,
};

export function failure(code: keyof typeof errors, headers: Headers) {
  return Response.json({ error: code }, { status: errors[code], headers });
}
