const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string, limitPerMin = 30): boolean {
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
  if (!checkRateLimit(clientIp, 30)) {
    return jsonResponse({ ok: false, error: "Rate limit exceeded. Please wait a moment and try again." }, 429);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  const action = String(body.action || "");

  if (action === "search_dailymed") {
    const drugName = String(body.drugName || "").trim();
    const page = Math.max(1, Number(body.page || 1));
    const pageSize = Math.min(20, Math.max(1, Number(body.pageSize || 10)));
    if (!drugName || drugName.length > 120) {
      return jsonResponse({ ok: false, error: "Valid medicine name is required." }, 400);
    }
    const targetUrl = `https://dailymed.nlm.nih.gov/dailymed/services/v2/spls.json?drug_name=${encodeURIComponent(drugName)}&pagesize=${pageSize}&page=${page}`;
    const resp = await fetch(targetUrl);
    if (!resp.ok) {
      return jsonResponse({ ok: false, error: `DailyMed search returned status ${resp.status}` }, resp.status);
    }
    const data = await resp.json();
    return jsonResponse({ ok: true, metadata: data.metadata || null, data: data.data || [] });
  }

  if (action === "fetch_dailymed_xml") {
    const setId = String(body.setId || "").trim();
    if (!/^[a-f0-9\-]{8,64}$/i.test(setId)) {
      return jsonResponse({ ok: false, error: "Valid DailyMed setid is required." }, 400);
    }
    const targetUrl = `https://dailymed.nlm.nih.gov/dailymed/services/v2/spls/${encodeURIComponent(setId)}.xml`;
    const resp = await fetch(targetUrl);
    if (!resp.ok) {
      return jsonResponse({ ok: false, error: `DailyMed label returned status ${resp.status}` }, resp.status);
    }
    const xml = await resp.text();
    return jsonResponse({ ok: true, setId, xml });
  }

  return jsonResponse({ ok: false, error: "Unknown action" }, 400);
});
