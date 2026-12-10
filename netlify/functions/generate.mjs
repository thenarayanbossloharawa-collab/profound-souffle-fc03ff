// Netlify Function: creates a video task through Agnes API.
// Secret is read only from Netlify environment variables.
export default async (request) => {
  if (request.method !== "POST") {
    return Response.json({ error: "METHOD_NOT_ALLOWED", message: "Use POST." }, { status: 405 });
  }
  const apiKey = Netlify.env.get("AGNES_API_KEY");
  if (!apiKey) {
    return Response.json({ error: "MISSING_API_KEY", message: "Set AGNES_API_KEY in Netlify Environment Variables." }, { status: 503 });
  }
  let input;
  try { input = await request.json(); }
  catch { return Response.json({ error: "INVALID_JSON" }, { status: 400 }); }

  const prompt = typeof input.prompt === "string" ? input.prompt.trim() : "";
  const mode = input.mode;
  const seconds = Number(input.seconds || 5);
  const ratio = input.aspect_ratio || "9:16";
  if (!prompt) return Response.json({ error: "PROMPT_REQUIRED" }, { status: 400 });
  if (!["text-to-video", "image-to-video"].includes(mode)) return Response.json({ error: "INVALID_MODE" }, { status: 400 });
  if (![4,5,6,7,8,9,10,11,12].includes(seconds)) return Response.json({ error: "INVALID_DURATION", message: "Duration must be 4–12 seconds." }, { status: 400 });
  if (!["9:16","16:9","1:1","4:3","3:4","21:9"].includes(ratio)) return Response.json({ error: "INVALID_ASPECT_RATIO" }, { status: 400 });

  const payload = {
    model: "agnes-video-2.5-flash",
    prompt: prompt + (input.style ? ", " + String(input.style) + " style" : ""),
    mode: mode === "image-to-video" ? "img2video" : "text",
    seconds,
    size: "720P",
    aspect_ratio: ratio
  };
  if (mode === "image-to-video") {
    if (typeof input.image !== "string" || !input.image.startsWith("data:image/")) {
      return Response.json({ error: "IMAGE_REQUIRED", message: "Upload a supported image." }, { status: 400 });
    }
    if (input.image.length > 11_000_000) return Response.json({ error: "IMAGE_TOO_LARGE" }, { status: 413 });
    payload.first_frame = input.image;
  }

  try {
    const upstream = await fetch("https://apihub.agnes-ai.com/v1/videos", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return Response.json({
        error: "AGNES_API_ERROR",
        message: data.message || data.error || `Agnes API returned HTTP ${upstream.status}`,
        providerStatus: upstream.status
      }, { status: upstream.status >= 500 ? 502 : upstream.status });
    }
    const video_id = data.video_id || data.id;
    if (!video_id) return Response.json({ error: "NO_VIDEO_ID", message: "Provider response did not include video_id." }, { status: 502 });
    return Response.json({ accepted: true, video_id, status: data.status || "queued", model: "agnes-video-2.5-flash" }, { status: 202 });
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE", message: "Could not reach Agnes API." }, { status: 502 });
  }
};
