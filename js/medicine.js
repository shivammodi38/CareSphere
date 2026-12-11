const MEDICINE_INN_ALIASES = {
  paracetamol: "acetaminophen",
  salbutamol: "albuterol",
  adrenaline: "epinephrine",
  noradrenaline: "norepinephrine",
  lignocaine: "lidocaine",
  frusemide: "furosemide",
  amoxycillin: "amoxicillin",
  glibenclamide: "glyburide",
  pethidine: "meperidine"
};

function escapeMedicineHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatFdaDate(raw) {
  const s = String(raw || "").trim();
  if (/^\d{8}$/.test(s)) {
    return s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8);
  }
  return s || "Information unavailable";
}

function firstText(val, maxLen) {
  if (!val) return "Information unavailable";
  let txt = Array.isArray(val) ? val.join(" ") : String(val);
  txt = txt.replace(/\s+/g, " ").trim();
  if (!txt) return "Information unavailable";
  const limit = maxLen || 650;
  if (txt.length > limit) {
    return txt.slice(0, limit).trim() + "...";
  }
  return txt;
}

function extractStrengthFromLabel(item) {
  const ai = firstText(item.active_ingredient, 240);
  const m = ai.match(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)(?:\s*\/\s*\d*(?:\.\d+)?\s*(?:ml|g|mg))?\b/i);
  if (m) return m[0];
  const da = firstText(item.dosage_and_administration, 240);
  const m2 = da.match(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)\b/i);
  if (m2) return m2[0];
  return "Information unavailable";
}

function normalizeOpenFdaLabel(item) {
  const fda = item.openfda || {};
  const brand = (fda.brand_name && fda.brand_name[0]) ? fda.brand_name[0] : "Information unavailable";
  const generic = (fda.generic_name && fda.generic_name[0]) ? fda.generic_name[0] : "Information unavailable";
  const substances = (fda.substance_name && fda.substance_name.length > 0) ? fda.substance_name.join(", ") : "";
  const activeIng = item.active_ingredient ? firstText(item.active_ingredient, 320) : (substances || "Information unavailable");
  const manufacturer = (fda.manufacturer_name && fda.manufacturer_name[0]) ? fda.manufacturer_name[0] : "Information unavailable";
  const dosageParts = [];
  if (fda.dosage_form && fda.dosage_form[0]) dosageParts.push(fda.dosage_form[0]);
  if (fda.route && fda.route[0]) dosageParts.push(fda.route[0]);
  const dosageForm = dosageParts.length > 0 ? dosageParts.join(" · ") : "Information unavailable";

  const productTypeRaw = (fda.product_type && fda.product_type[0]) ? fda.product_type[0] : "";
  let rxStatus = "Information unavailable";
  if (productTypeRaw.toUpperCase().indexOf("PRESCRIPTION") !== -1) {
    rxStatus = "Prescription Required (Rx — US FDA Classification)";
  } else if (productTypeRaw.toUpperCase().indexOf("OTC") !== -1) {
    rxStatus = "Over-the-Counter (OTC — US FDA Classification)";
  }

  const seriousList = [];
  if (item.boxed_warning) seriousList.push("Boxed Warning: " + firstText(item.boxed_warning, 400));
  if (item.warnings) seriousList.push(firstText(item.warnings, 450));

  const pregList = [];
  if (item.pregnancy) pregList.push("Pregnancy: " + firstText(item.pregnancy, 320));
  if (item.nursing_mothers) pregList.push("Breastfeeding: " + firstText(item.nursing_mothers, 320));
  if (item.pregnancy_or_breast_feeding) pregList.push(firstText(item.pregnancy_or_breast_feeding, 360));

  const precautionsList = [];
  if (item.warnings_and_cautions) precautionsList.push(firstText(item.warnings_and_cautions, 350));
  if (item.precautions) precautionsList.push(firstText(item.precautions, 350));
  if (item.ask_doctor_or_pharmacist) precautionsList.push(firstText(item.ask_doctor_or_pharmacist, 280));
  if (item.ask_doctor) precautionsList.push(firstText(item.ask_doctor, 280));

  const setId = (fda.spl_set_id && fda.spl_set_id[0]) ? fda.spl_set_id[0] : (item.set_id || "");
  const sourceUrl = setId
    ? "https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=" + encodeURIComponent(setId)
    : "https://open.fda.gov/apis/drug/label/";

  return {
    id: item.id || setId || (brand + "-" + generic),
    brandName: brand,
    genericName: generic,
    activeIngredients: activeIng,
    strength: extractStrengthFromLabel(item),
    manufacturer: manufacturer,
    dosageForm: dosageForm,
    approvedUses: item.indications_and_usage ? firstText(item.indications_and_usage, 500) : firstText(item.purpose, 500),
    commonSideEffects: firstText(item.adverse_reactions, 500),
    seriousSideEffects: seriousList.length > 0 ? seriousList.join(" ") : "Information unavailable",
    contraindications: firstText(item.contraindications, 450),
    safetyPrecautions: precautionsList.length > 0 ? precautionsList.join(" ") : "Information unavailable",
    drugInteractions: firstText(item.drug_interactions, 450),
    pregnancyBreastfeeding: pregList.length > 0 ? pregList.join(" ") : "Information unavailable",
    storageInstructions: item.storage_and_handling ? firstText(item.storage_and_handling, 320) : firstText(item.keep_out_of_reach_of_children, 260),
    prescriptionRequirement: rxStatus,
    sourceName: "openFDA (US FDA Drug Label — US Jurisdiction)",
    sourceUrl: sourceUrl,
    effectiveDate: formatFdaDate(item.effective_time)
  };
}

function buildOpenFdaSearchUrl(rawQuery, prefixFallback) {
  const cleaned = String(rawQuery || "").replace(/[^\w\s.+/-]/g, " ").trim();
  const tokens = cleaned.toLowerCase().split(/\s+/).filter(Boolean);
  const mappedTokens = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^\d+(?:mg|mcg|g|ml)?$/.test(t) || t === "mg" || t === "mcg" || t === "tablet" || t === "tablets" || t === "capsule" || t === "syrup") {
      continue;
    }
    mappedTokens.push(MEDICINE_INN_ALIASES[t] || t);
  }
  const activeTokens = mappedTokens.length > 0 ? mappedTokens : tokens;
  if (activeTokens.length === 0) return null;

  const clauses = [];
  for (let i = 0; i < activeTokens.length; i++) {
    const tok = activeTokens[i].replace(/[^a-z0-9]/gi, "");
    if (!tok) continue;
    const term = (prefixFallback && tok.length >= 5) ? (tok.slice(0, tok.length - 2) + "*") : tok;
    clauses.push('(openfda.brand_name:' + term + '+OR+openfda.generic_name:' + term + '+OR+openfda.substance_name:' + term + ')');
  }
  if (clauses.length === 0) return null;
  return "https://api.fda.gov/drug/label.json?search=" + clauses.join("+AND+") + "&limit=8";
}

function fetchOpenFdaMedicines(query) {
  const url = buildOpenFdaSearchUrl(query, false);
  if (!url) {
    return Promise.resolve({ ok: false, error: "Please enter a valid medicine brand or generic name." });
  }
  return fetch(url)
    .then(function (resp) {
      if (resp.status === 404) {
        const fuzzyUrl = buildOpenFdaSearchUrl(query, true);
        if (!fuzzyUrl) return { results: [] };
        return fetch(fuzzyUrl).then(function (r2) {
          if (r2.status === 404 || r2.status === 400) return { results: [] };
          if (!r2.ok) throw new Error("openFDA status " + r2.status);
          return r2.json();
        });
      }
      if (resp.status === 400) {
        return { results: [] };
      }
      if (resp.status === 429) {
        throw new Error("Rate limit reached on openFDA API. Please wait a moment and try again.");
      }
      if (!resp.ok) {
        throw new Error("openFDA API returned status " + resp.status);
      }
      return resp.json();
    })
    .then(function (data) {
      const raw = (data && Array.isArray(data.results)) ? data.results : [];
      const list = [];
      const seen = {};
      for (let i = 0; i < raw.length; i++) {
        const norm = normalizeOpenFdaLabel(raw[i]);
        const dedupKey = (norm.brandName + "|" + norm.genericName + "|" + norm.strength + "|" + norm.manufacturer).toLowerCase();
        if (seen[dedupKey]) continue;
        seen[dedupKey] = true;
        list.push(norm);
      }
      return { ok: true, source: "openFDA", results: list };
    })
    .catch(function (err) {
      return { ok: false, error: err.message || "Unable to reach openFDA drug label service." };
    });
}

function checkAbdmRegistryStatus() {
  if (typeof hasSupabaseConfig !== "function" || !hasSupabaseConfig()) {
    return Promise.resolve({ ok: false, reason: "abdm_credentials_missing", message: "ABDM Drug Registry requires authorized NHA partner credentials (sandbox/production client ID and secret)." });
  }
  const url = SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/medicine-lens";
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": "Bearer " + SUPABASE_ANON_KEY
    },
    body: JSON.stringify({ action: "search_abdm", query: "ping" })
  })
    .then(function (r) { return r.json(); })
    .catch(function () {
      return { ok: false, reason: "abdm_unavailable", message: "ABDM Drug Registry requires authorized partner onboarding." };
    });
}

function parseMedicinePackagingText(rawText) {
  const txt = String(rawText || "").replace(/\r/g, "\n");
  const clean = txt.replace(/\s+/g, " ").trim();
  const lines = txt.split("\n").map(function (l) { return l.trim(); }).filter(function (l) { return l.length >= 2; });

  const strengthMatch = clean.match(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)(?:\s*\/\s*\d*(?:\.\d+)?\s*(?:ml|g|mg))?\b/i);
  const dosageMatch = clean.match(/\b(tablets?|tabs?|capsules?|caps?|syrup|suspension|injection|drops|ointment|cream|gel|inhaler|powder)\b/i);
  const expiryMatch = clean.match(/\b(?:exp(?:iry)?\.?\s*(?:date)?[:\-\s]*)?((?:0?[1-9]|1[0-2])[\/\-](?:20)?\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-\/]*(?:20)?\d{2})\b/i);

  let isExpired = false;
  let expiryLabel = "Not clearly readable";
  if (expiryMatch && expiryMatch[1]) {
    expiryLabel = expiryMatch[1].toUpperCase();
    const numExp = expiryLabel.match(/^(0?[1-9]|1[0-2])[\/\-]((?:20)?\d{2})$/);
    if (numExp) {
      const m = Number(numExp[1]);
      let y = Number(numExp[2]);
      if (y < 100) y += 2000;
      const now = new Date();
      if (y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth() + 1)) {
        isExpired = true;
      }
    }
  }

  let manufacturer = "Not clearly readable";
  const mfgMatch = txt.match(/(?:mfg\.?\s*by|manufactured\s*by|marketed\s*by)[:\-\s]+([^\n]{3,45})/i);
  if (mfgMatch && mfgMatch[1]) {
    manufacturer = mfgMatch[1].trim();
  }

  const candidateTerms = [];
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (/^(exp|mfg|batch|lot|mrp|rs\.|keep|store|schedule|warning)/i.test(ln)) continue;
    if (ln.replace(/[^a-zA-Z]/g, "").length >= 4) {
      candidateTerms.push(ln);
    }
  }

  const primaryGuess = candidateTerms.length > 0 ? candidateTerms[0].replace(/[^a-zA-Z0-9\s\-]/g, " ").trim() : "";
  const looseDescriptor = /\b(pill|round|oval|white|blue|pink|yellow|loose|unidentified)\b/i.test(clean) && !strengthMatch && !dosageMatch && !expiryMatch;
  const isUnclear = clean.replace(/[^a-zA-Z0-9]/g, "").length < 5 || !primaryGuess || looseDescriptor;

  return {
    rawText: clean,
    brandName: primaryGuess || "Unreadable",
    genericIngredients: candidateTerms.length > 1 ? candidateTerms[1] : "Not clearly readable",
    strength: strengthMatch ? strengthMatch[0] : "Not clearly readable",
    dosageForm: dosageMatch ? dosageMatch[1] : "Not clearly readable",
    manufacturer: manufacturer,
    expiryDate: expiryLabel,
    isExpired: isExpired,
    isUnclear: isUnclear,
    suggestedQuery: primaryGuess.split(/\s+/).slice(0, 3).join(" ")
  };
}

function runLocalTesseractOcr(imageDataUrl, onProgress) {
  if (typeof Tesseract === "undefined") {
    return Promise.reject(new Error("OCR engine is still loading or blocked offline."));
  }
  return Tesseract.recognize(imageDataUrl, "eng", {
    logger: function (m) {
      if (onProgress && m && m.status) {
        onProgress(m.status, m.progress || 0);
      }
    }
  }).then(function (res) {
    return (res && res.data && res.data.text) ? res.data.text : "";
  });
}

function runConsentedEdgeOcr(base64Data, mimeType) {
  if (typeof hasSupabaseConfig !== "function" || !hasSupabaseConfig()) {
    return Promise.resolve({ ok: false, error: "Supabase Edge Function endpoint is not configured." });
  }
  const url = SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/medicine-lens";
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": "Bearer " + SUPABASE_ANON_KEY
    },
    body: JSON.stringify({
      action: "extract_ocr",
      consent: true,
      mimeType: mimeType,
      imageBase64: base64Data
    })
  })
    .then(function (r) { return r.json(); })
    .catch(function (err) {
      return { ok: false, error: err.message || "External OCR request failed." };
    });
}
