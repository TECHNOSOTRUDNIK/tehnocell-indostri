import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("ENNIE_SERVICE_ROLE_KEY") || "";
const BUCKET = "ennie-attachments";
const MODELS = [
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "google/gemma-4-31b-it:free",
];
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
async function getUser(req: Request) {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || !SB_URL || !ANON) return null;
  const response = await fetch(SB_URL + "/auth/v1/user", {
    headers: { apikey: ANON, Authorization: "Bearer " + token },
  });
  if (!response.ok) return null;
  const user = await response.json();
  return user?.id ? user : null;
}
function toBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunk, bytes.length)));
  }
  return btoa(binary);
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ success: false, error: "METHOD_NOT_ALLOWED" }, 405);
  try {
    const user = await getUser(req);
    if (!user) return reply({ success: false, error: "UNAUTHORIZED" }, 401);
    if (!SERVICE || !SB_URL) return reply({ success: false, error: "SERVER_CONFIGURATION" }, 503);

    const body = await req.json().catch(() => ({}));
    const paths = Array.isArray(body.paths) ? body.paths : (body.path ? [body.path] : []);
    if (!paths.length || paths.length > 2) {
      return reply({ success: false, error: "INVALID_IMAGE_PATHS", message: "Для одного прохода анализа передай один или два контактных листа." }, 400);
    }

    const imageParts: Array<{ type: string; image_url: { url: string; detail: string } }> = [];
    let totalBytes = 0;
    for (let i = 0; i < paths.length; i++) {
      const path = String(paths[i] || "");
      if (!path.startsWith(user.id + "/") || path.includes("..") || path.includes("\\") || path.length > 500) {
        return reply({ success: false, error: "INVALID_IMAGE_PATH" }, 400);
      }
      const encodedPath = path.split("/").map(encodeURIComponent).join("/");
      const imageResponse = await fetch(SB_URL + "/storage/v1/object/authenticated/" + BUCKET + "/" + encodedPath, {
        headers: { apikey: SERVICE, Authorization: "Bearer " + SERVICE },
      });
      if (!imageResponse.ok) {
        console.error("ENNIE AUTOEDIT STORAGE:", imageResponse.status);
        return reply({ success: false, error: "IMAGE_DOWNLOAD_FAILED", message: "Не удалось загрузить контактный лист из защищённого хранилища." }, 422);
      }
      const mime = (imageResponse.headers.get("content-type") || "image/jpeg").split(";")[0].trim().toLowerCase();
      if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
        return reply({ success: false, error: "UNSUPPORTED_IMAGE_TYPE" }, 415);
      }
      const bytes = new Uint8Array(await imageResponse.arrayBuffer());
      totalBytes += bytes.length;
      if (!bytes.length || bytes.length > 7 * 1024 * 1024 || totalBytes > 10 * 1024 * 1024) {
        return reply({ success: false, error: "IMAGE_SIZE_LIMIT", message: "Контактный лист превышает безопасный лимит размера." }, 413);
      }
      const dataUrl = "data:" + mime + ";base64," + toBase64(bytes);
      imageParts.push({ type: "image_url", image_url: { url: dataUrl, detail: "high" } });
    }

    const key = Deno.env.get("OPENROUTER_API_KEY");
    if (!key) return reply({ success: false, error: "OPENROUTER_KEY_MISSING" }, 503);
    const prompt = String(body.caption || "").slice(0, 12000);
    if (prompt.length < 40) return reply({ success: false, error: "PROMPT_REQUIRED" }, 400);

    let lastStatus = 502;
    for (const model of MODELS) {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(55000),
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://tehnocell-indostri.github.io",
          "X-Title": "ENNIE AutoEdit - TEHNOCELL",
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: 3400,
          messages: [
            {
              role: "system",
              content: "Ты — визуальный режиссёр и монтажный аналитик ENNIE. Анализируй только видимое на переданных контактных листах и данные о файлах. Не утверждай, что слышишь аудио, видишь промежуточные кадры или знаешь содержимое не показанных фрагментов. Не выдумывай персонажей, события, исходники и имена файлов. Пиши содержательно и возвращай только формат, который запросил пользователь.",
            },
            {
              role: "user",
              content: [{ type: "text", text: prompt }, ...imageParts],
            },
          ],
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        const analysis = data?.choices?.[0]?.message?.content;
        if (typeof analysis === "string" && analysis.trim()) {
          return reply({ success: true, analysis: analysis.trim(), model, images_analyzed: paths.length });
        }
        lastStatus = 502;
        console.error("ENNIE AUTOEDIT EMPTY:", model, JSON.stringify(data).slice(0, 500));
        continue;
      }
      lastStatus = response.status;
      console.error("ENNIE AUTOEDIT PROVIDER:", model, response.status, JSON.stringify(data).slice(0, 500));
      const limitSource = data?.error?.metadata?.limit_source;
      if (response.status === 429 && limitSource === "openrouter_free_tier_daily") {
        const resetMs = Number(data?.error?.metadata?.headers?.["X-RateLimit-Reset"] || 0);
        const resetText = resetMs
          ? new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", dateStyle: "short", timeStyle: "short" }).format(new Date(resetMs))
          : "после суточного сброса";
        return reply({
          success: false,
          error: "AUTOEDIT_DAILY_LIMIT",
          message: "Дневной лимит бесплатных запросов AI исчерпан. Он обновится " + resetText + " по московскому времени.",
          provider_status: 429,
          retry_at: resetMs ? new Date(resetMs).toISOString() : null,
        }, 200);
      }
      if (![408, 429, 500, 502, 503, 504].includes(response.status)) break;
    }
    return reply({
      success: false,
      error: lastStatus === 429 ? "AUTOEDIT_RATE_LIMITED" : "AUTOEDIT_PROVIDER_ERROR",
      message: "Сейчас бесплатные модели ENNIE AutoEdit перегружены. Попробуй немного позже.",
      provider_status: lastStatus,
    }, 503);
  } catch (error) {
    console.error("ENNIE AUTOEDIT ERROR:", error);
    return reply({ success: false, error: "AUTOEDIT_INTERNAL_ERROR", message: error instanceof Error ? error.message : "Не удалось подготовить монтажный план." }, 500);
  }
});
