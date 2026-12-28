export async function media(id: string, headers: Headers) {
  const absent = () => new Response(null, { status: 404, headers });
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) return absent();
  const base = Deno.env.get("SUPABASE_URL"),
    key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !key) return absent();
  const auth = { apikey: key, authorization: "Bearer " + key };
  try {
    const check = await fetch(base + "/rest/v1/rpc/media_allowed", {
      method: "POST",
      headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify({ asset: id }),
      signal: AbortSignal.timeout(5000),
    });
    if (!check.ok || await check.json() !== true) return absent();
    const image = await fetch(
      base + "/storage/v1/object/authenticated/agendella-web/" + id,
      { headers: auth, signal: AbortSignal.timeout(8000) },
    );
    const type = image.headers.get("content-type")?.split(";")[0];
    if (
      !image.ok || !type ||
      !["image/webp", "image/png", "image/jpeg"].includes(type)
    ) return absent();
    headers.set("Content-Type", type);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Cache-Control", "private, no-store, max-age=0");
    return new Response(image.body, { headers });
  } catch {
    return absent();
  }
}
