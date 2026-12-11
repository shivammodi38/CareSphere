const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string, limitPerMin = 20): boolean {
  const now = Date.now();
  const entry = rateBucket.get(clientKey);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(clientKey, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (entry.count >= limitPerMin) return false;
  entry.count += 1;
  return true;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  const clientIp = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(clientIp, 20)) {
    return jsonResponse({ ok: false, error: "Rate limit exceeded. Please wait a minute and try again." }, 429);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  const action = String(body.action || "");

  if (action === "extract_ocr") {
    if (body.consent !== true) {
      return jsonResponse({ ok: false, error: "Explicit user consent is required before external packaging text extraction." }, 400);
    }
    const imageBase64 = String(body.imageBase64 || "");
    const mimeType = String(body.mimeType || "image/jpeg");
    if (!imageBase64 || imageBase64.length > 5500000) {
      return jsonResponse({ ok: false, error: "Image is missing or exceeds the 4 MB limit." }, 400);
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(mimeType)) {
      return jsonResponse({ ok: false, error: "Unsupported image format." }, 400);
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiKey) {
      return jsonResponse({ ok: false, reason: "missing_gemini_key", error: "Server GEMINI_API_KEY secret is not configured." }, 503);
    }

    const prompt = [
      "Read only clearly visible printed text on this medicine strip or packaging.",
      "Do NOT guess unreadable names or strengths. Do NOT identify loose tablets by colour, shape, or size.",
      "Return strict JSON with keys: brandName, genericIngredients, strength, manufacturer, dosageForm, expiryDate, isLooseOrUnreadable (boolean), rawText."
    ].join(" ");

    const gemResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: imageBase64 } }
              ]
            }
          ],
          generationConfig: { responseMimeType: "application/json", temperature: 0.1 }
        })
      }
    );

    if (!gemResp.ok) {
      return jsonResponse({ ok: false, error: `OCR service returned status ${gemResp.status}` }, 502);
    }
    const gemData = await gemResp.json();
    const textOut = gemData?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    try {
      const parsed = JSON.parse(textOut);
      return jsonResponse({ ok: true, extracted: parsed });
    } catch {
      return jsonResponse({ ok: true, extracted: { rawText: textOut, isLooseOrUnreadable: true } });
    }
  }

  if (action === "search_abdm") {
    const abdmClientId = Deno.env.get("ABDM_CLIENT_ID");
    const abdmClientSecret = Deno.env.get("ABDM_CLIENT_SECRET");
    if (!abdmClientId || !abdmClientSecret) {
      return jsonResponse({
        ok: false,
        reason: "abdm_credentials_missing",
        error: "ABDM Drug Registry requires authorized partner credentials (ABDM_CLIENT_ID and ABDM_CLIENT_SECRET)."
      }, 503);
    }
    return jsonResponse({ ok: false, reason: "abdm_not_implemented", error: "ABDM Drug Registry endpoint schema requires partner onboarding." }, 501);
  }

  return jsonResponse({ ok: false, error: "Unknown action" }, 400);
});
