import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("ENNIE_SERVICE_ROLE_KEY") || "";
const BUCKET = "ennie-attachments";
const VERSION = "ENNIE VISION 7 — multimodal free-router fallback";
const MODELS = [
  "nvidia/nemotron-3.5-super-vl:free",
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "meta/muse-ember-1.1:free",
  // Dynamic router selects only free models that accept image input.
  "openrouter/free",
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
  const r = await fetch(SB_URL + "/auth/v1/user", {
    headers: { apikey: ANON, Authorization: "Bearer " + token },
  });
  if (!r.ok) return null;
  const user = await r.json();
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
    const path = String(body.path || "");
    if (!path.startsWith(user.id + "/") || path.includes("..") || path.includes("\\") || path.includes("\0") || path.split("/").length !== 2) {
      return reply({ success: false, error: "INVALID_IMAGE_PATH" }, 400);
    }
    const encodedPath = path.split("/").map(encodeURIComponent).join("/");
    const imageResponse = await fetch(SB_URL + "/storage/v1/object/authenticated/" + BUCKET + "/" + encodedPath, {
      headers: { apikey: SERVICE, Authorization: "Bearer " + SERVICE },
    });
    if (!imageResponse.ok) {
      console.error("ENNIE VISION STORAGE:", imageResponse.status);
      return reply({ success: false, error: "IMAGE_DOWNLOAD_FAILED", message: "Не удалось загрузить фото из защищённого хранилища." }, 422);
    }
    const mime = (imageResponse.headers.get("content-type") || "image/jpeg").split(";")[0].trim().toLowerCase();
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mime)) {
      return reply({ success: false, error: "UNSUPPORTED_IMAGE_TYPE" }, 415);
    }
    const bytes = new Uint8Array(await imageResponse.arrayBuffer());
    if (!bytes.length || bytes.length > 12 * 1024 * 1024) {
      return reply({ success: false, error: "IMAGE_SIZE_LIMIT", message: "Фото пустое или превышает лимит 12 МБ." }, 413);
    }
    const key = Deno.env.get("OPENROUTER_API_KEY");
    if (!key) return reply({ success: false, error: "OPENROUTER_KEY_MISSING" }, 503);
    const dataUrl = "data:" + mime + ";base64," + toBase64(bytes);
    const userPrompt = String(body.caption || "Подробно опиши, что изображено на фотографии.").slice(0, 2000);
    let lastStatus = 502;
    let lastProviderMessage = "Все бесплатные модели временно недоступны.";
    let sawRateLimit = false;
    for (const model of MODELS) {
      let response: Response;
      let data: any = {};
      try {
        response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          signal: AbortSignal.timeout(12000),
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://tehnocell-indostri.github.io",
            "X-Title": "ENNIE Vision - TEHNOCELL",
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: 1200,
            provider: { allow_fallbacks: true, sort: "throughput" },
            messages: [
              { role: "system", content: "Ты — модуль визуального анализа ENNIE. Твоя задача — точно описать изображение для другой AI-помощницы. Пиши по-русски. Отмечай конкретные объекты, людей без попытки установить личность, действия, окружение, цвета, расположение и читаемый текст. Если это скриншот интерфейса — объясни элементы и видимые ошибки. Если это документ — перепиши доступный текст и структуру. Не додумывай невидимые детали; явно укажи неопределённость. Не обращайся к пользователю и не имитируй характер ENNIE — верни только фактический визуальный разбор." },
              { role: "user", content: [
                { type: "text", text: userPrompt },
                { type: "image_url", image_url: { url: dataUrl, detail: "high" } },
              ] },
            ],
          }),
        });
        data = await response.json().catch(() => ({}));
      } catch (error) {
        lastStatus = 504;
        lastProviderMessage = error instanceof Error && error.name === "TimeoutError"
          ? "Истекло время ожидания ответа модели."
          : "Не удалось связаться с провайдером модели.";
        console.warn("ENNIE VISION MODEL TRANSPORT:", model, lastProviderMessage);
        continue;
      }

      if (response.ok) {
        const rawAnalysis = data?.choices?.[0]?.message?.content;
        const analysis = typeof rawAnalysis === "string"
          ? rawAnalysis.trim()
          : Array.isArray(rawAnalysis)
            ? rawAnalysis.map((part: any) => typeof part === "string" ? part : String(part?.text || "")).join("\n").trim()
            : "";
        if (analysis) {
          return reply({ success: true, analysis, model: String(data?.model || model), version: VERSION });
        }
        lastStatus = 502;
        lastProviderMessage = "Модель вернула пустой ответ.";
        console.warn("ENNIE VISION EMPTY:", model, JSON.stringify(data).slice(0, 350));
        continue;
      }

      lastStatus = response.status;
      lastProviderMessage = String(data?.error?.message || data?.message || "Провайдер временно недоступен.").slice(0, 300);
      console.warn("ENNIE VISION PROVIDER:", model, response.status, JSON.stringify(data).slice(0, 350));

      if (response.status === 429) sawRateLimit = true;
      // A bad route or a model-specific rejection must not prevent trying the next vision model.
      // Authentication and billing errors are shared by all models, so stop on those.
      if (response.status === 401 || response.status === 403 || response.status === 402) break;
    }

    const allRateLimited = sawRateLimit && (lastStatus === 429 || lastStatus === 503);
    return reply({
      success: false,
      error: allRateLimited ? "VISION_RATE_LIMITED" : "VISION_PROVIDER_ERROR",
      message: allRateLimited
        ? "Бесплатные модели анализа фотографий сейчас достигли лимита. Попробуй ещё раз позже."
        : "Не удалось получить анализ фотографии. ENNIE VISION проверила доступные модели, но они не ответили.",
      provider_status: lastStatus,
      provider_message: lastProviderMessage,
      version: VERSION,
    }, 503);
  } catch (error) {
    console.error("ENNIE VISION ERROR:", error);
    return reply({ success: false, error: "VISION_INTERNAL_ERROR", message: error instanceof Error ? error.message : "Не удалось проанализировать фото." }, 500);
  }
});