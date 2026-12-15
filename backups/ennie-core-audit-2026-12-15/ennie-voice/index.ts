import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const URL = Deno.env.get("SUPABASE_URL") || "";
const PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

async function authenticated(req: Request) {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || !URL || !PUBLIC_KEY) return false;
  const r = await fetch(URL + "/auth/v1/user", {
    headers: { apikey: PUBLIC_KEY, Authorization: "Bearer " + token },
  });
  return r.ok;
}
function error(message: string, status: number) {
  return new Response(JSON.stringify({ success: false, error: message }), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return error("METHOD_NOT_ALLOWED", 405);
  try {
    if (!await authenticated(req)) return error("UNAUTHORIZED", 401);
    const apiKey = Deno.env.get("FISH_AUDIO_API_KEY") || Deno.env.get("FISH_API_KEY") || Deno.env.get("ENNIE_VOICE_API_KEY");
    const voiceId = Deno.env.get("ENNIE_VOICE_ID") || Deno.env.get("FISH_AUDIO_REFERENCE_ID");
    const model = Deno.env.get("ENNIE_VOICE_MODEL") || "s2.1-pro-free";
    if (!apiKey || !voiceId) {
      return error("VOICE_PROVIDER_NOT_CONFIGURED: требуется серверный ключ Fish Audio и ID голоса ENNIE.", 503);
    }
    const body = await req.json().catch(() => ({}));
    const text = String(body.text || "").trim();
    const latency = body.latency === "low" && text.length <= 180 ? "low" : "normal";
    if (!text) return error("EMPTY_TEXT", 400);
    if (text.length > 5000) return error("TEXT_TOO_LONG", 413);

    const upstream = await fetch("https://api.fish.audio/v1/tts", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
        "model": model,
      },
      body: JSON.stringify({
        text,
        reference_id: voiceId,
        format: "mp3",
        sample_rate: 44100,
        mp3_bitrate: 128,
        temperature: 0.72,
        top_p: 0.72,
        prosody: { speed: 1, volume: 0, normalize_loudness: true },
        latency,
      }),
    });
    if (!upstream.ok) {
      const details = await upstream.text();
      console.error("ENNIE FISH AUDIO:", upstream.status, details.slice(0, 700));
      return error("VOICE_PROVIDER_ERROR: " + upstream.status, 502);
    }
    const audio = await upstream.arrayBuffer();
    if (!audio.byteLength) return error("EMPTY_AUDIO", 502);
    return new Response(audio, {
      status: 200,
      headers: {
        ...CORS,
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audio.byteLength),
        "Cache-Control": "no-store",
        "Content-Disposition": "inline; filename=ennie.mp3",
      },
    });
  } catch (e) {
    console.error("ENNIE VOICE ERROR:", e);
    return error(e instanceof Error ? e.message : "VOICE_ERROR", 500);
  }
});