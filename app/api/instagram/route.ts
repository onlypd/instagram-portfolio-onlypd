export const dynamic = "force-dynamic";
const reply = (data: unknown) =>
  Response.json(data, { headers: { "Cache-Control": "no-store" } });
// Share one short-lived lookup across visitors to limit Meta API traffic.
let pending: Promise<Response> | undefined;
let expires = 0;
export async function GET() {
  if (!pending || Date.now() >= expires) {
    expires = Date.now() + 30000;
    pending = lookup();
  }
  return (await pending).clone();
}
async function lookup() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return reply({});
  const headers = { Authorization: "Bearer " + token };
  const url =
    "https://graph.instagram.com/" +
    (process.env.INSTAGRAM_API_VERSION || "v23.0") +
    "/me";
  try {
    const res = await fetch(url + "?fields=username,followers_count", {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return reply({});
    const { username, followers_count } = await res.json();
    if (
      username !== "onlypd__" ||
      !Number.isSafeInteger(followers_count) ||
      followers_count < 0
    )
      return reply({});
    const media: Record<string, string> = {};
    try {
      const r = await fetch(
        url + "/media?fields=permalink,media_url,media_type&limit=75",
        {
          headers,
          next: { revalidate: 600 },
          signal: AbortSignal.timeout(3500),
        },
      );
      if (r.ok)
        for (const m of (await r.json()).data) {
          const id = m.permalink?.match(/\/reel\/([\w-]+)/)?.[1];
          if (
            id &&
            m.media_type === "VIDEO" &&
            m.media_url?.startsWith("https://")
          )
            media[id] = m.media_url;
        }
    } catch {}
    return reply({ followers: followers_count, media });
  } catch {
    return reply({});
  }
}
