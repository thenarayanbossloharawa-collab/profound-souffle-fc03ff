// Netlify Function: checks Agnes video task status using the returned video_id.
export default async (request) => {
  const apiKey = Netlify.env.get("AGNES_API_KEY");
  if (!apiKey) return Response.json({ error: "MISSING_API_KEY" }, { status: 503 });
  const url = new URL(request.url);
  const videoId = url.searchParams.get("video_id");
  if (!videoId) return Response.json({ error: "VIDEO_ID_REQUIRED" }, { status: 400 });
  try {
    const upstreamUrl = new URL("https://apihub.agnes-ai.com/agnesapi");
    upstreamUrl.searchParams.set("video_id", videoId);
    upstreamUrl.searchParams.set("model_name", "agnes-video-2.5-flash");
    const upstream = await fetch(upstreamUrl, {
      headers: { "Authorization": `Bearer ${apiKey}` }
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return Response.json({
      error: "AGNES_STATUS_ERROR",
      message: data.message || `Agnes API returned HTTP ${upstream.status}`
    }, { status: upstream.status >= 500 ? 502 : upstream.status });
    return Response.json({
      status: data.status || "processing",
      url: data.url || null,
      message: data.message || null
    });
  } catch {
    return Response.json({ error: "STATUS_CHECK_FAILED", message: "Could not check video status." }, { status: 502 });
  }
};
