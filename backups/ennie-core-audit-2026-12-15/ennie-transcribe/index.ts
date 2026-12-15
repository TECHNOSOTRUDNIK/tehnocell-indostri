import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};
function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS });
}
async function authenticated(req: Request) {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\\s+/i, "");
  if (!token || !SUPABASE_URL || !PUBLIC_KEY) return false;
  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: PUBLIC_KEY, Authorization: "Bearer " + token },
  });
  return response.ok;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ success: false, error: "METHOD_NOT_ALLOWED" }, 405);
  try {
    if (!await authenticated(req)) return reply({ success: false, error: "UNAUTHORIZED", message: "Войдите в TEHNOCELL ID." }, 401);
    const apiKey = Deno.env.get("OPENAI_API_KEY") || "";
    if (!apiKey || apiKey.startsWith("sk-or-")) {
      return reply({ success: false, error: "TRANSCRIPTION_PROVIDER_NOT_CONFIGURED", message: "Для распознавания речи нужен действительный ключ OpenAI в Secrets с именем OPENAI_API_KEY. Ключ OpenRouter здесь не подходит." }, 503);
    }
    const form = await req.formData();
    const incoming = form.get("file");
    if (!(incoming instanceof File)) return reply({ success: false, error: "FILE_REQUIRED", message: "Видеокружок не получен." }, 400);
    if (!incoming.size || incoming.size > 25 * 1024 * 1024) return reply({ success: false, error: "FILE_SIZE_LIMIT", message: "Файл пустой или превышает 25 МБ." }, 413);
    const allowed = ["video/webm", "video/mp4", "audio/webm", "audio/mp4", "audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg", "audio/m4a"];
    if (incoming.type && !allowed.includes(incoming.type.toLowerCase())) {
      return reply({ success: false, error: "UNSUPPORTED_MEDIA", message: "Формат видеокружка не поддерживается для распознавания." }, 415);
    }
    const ext = incoming.name.toLowerCase().endsWith(".mp4") ? "mp4" : "webm";
    const upload = new FormData();
    upload.append("file", new File([incoming], "circle." + ext, { type: ext === "mp4" ? "audio/mp4" : "audio/webm" }));
    upload.append("model", "whisper-1");
    upload.append("language", "ru");
    upload.append("response_format", "json");
    const upstream = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey },
      body: upload,
      signal: AbortSignal.timeout(90000),
    });
    if (!upstream.ok) {
      const details = await upstream.text();
      console.error("ENNIE TRANSCRIBE PROVIDER:", upstream.status, details.slice(0, 500));
      if (upstream.status === 401) return reply({ success: false, error: "OPENAI_KEY_INVALID", message: "Ключ OPENAI_API_KEY не принят провайдером. Проверьте его в Supabase Secrets." }, 502);
      return reply({ success: false, error: "TRANSCRIPTION_PROVIDER_ERROR", message: "Сервис распознавания речи временно не ответил (" + upstream.status + ")." }, 502);
    }
    const result = await upstream.json();
    const text = String(result?.text || "").trim();
    if (!text) return reply({ success: false, error: "EMPTY_TRANSCRIPT", message: "В кружочке не удалось распознать речь." }, 422);
    return reply({ success: true, text: text.slice(0, 16000), language: "ru" });
  } catch (error) {
    console.error("ENNIE TRANSCRIBE ERROR:", error);
    return reply({ success: false, error: "TRANSCRIPTION_ERROR", message: error instanceof Error ? error.message : "Не удалось распознать речь." }, 500);
  }
});