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

const MEDICINE_SEARCH_SUGGESTIONS = [
  "Paracetamol (Acetaminophen)",
  "Cetirizine",
  "Metformin",
  "Metformin Extended Release",
  "Azithromycin",
  "Ibuprofen",
  "Pantoprazole",
  "Amoxicillin",
  "Amoxicillin and Clavulanate",
  "Atorvastatin",
  "Omeprazole",
  "Salbutamol (Albuterol)"
];

function escapeMedicineHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatSplDate(raw) {
  const s = String(raw || "").trim();
  if (/^\d{8}$/.test(s)) {
    return s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8);
  }
  return s || "Information unavailable";
}

function normalizeDailyMedQuery(rawQuery) {
  const cleaned = String(rawQuery || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^\w\s.+/-]/g, " ")
    .trim();
  const tokens = cleaned.toLowerCase().split(/\s+/).filter(Boolean);
  const out = [];
  let innMappedFrom = "";
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^\d+(?:mg|mcg|g|ml|iu|%)?$/.test(t) || t === "mg" || t === "mcg" || t === "tablet" || t === "tablets" || t === "capsule" || t === "capsules" || t === "syrup") {
      continue;
    }
    if (MEDICINE_INN_ALIASES[t]) {
      innMappedFrom = t;
      out.push(MEDICINE_INN_ALIASES[t]);
    } else {
      out.push(t);
    }
  }
  const finalQuery = (out.length > 0 ? out.join(" ") : cleaned).trim();
  return {
    query: finalQuery,
    innMappedFrom: innMappedFrom
  };
}

function callDailyMedProxy(payload, signal) {
  if (typeof hasSupabaseConfig !== "function" || !hasSupabaseConfig()) {
    return Promise.resolve({ ok: false, reason: "no_proxy", error: "Supabase Edge Function proxy is not configured." });
  }
  const url = SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/medicine-lens";
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": "Bearer " + SUPABASE_ANON_KEY
    },
    body: JSON.stringify(payload),
    signal: signal
  }).then(function (resp) {
    return resp.json().then(function (data) {
      if (!resp.ok || !data || data.ok === false) {
        return {
          ok: false,
          status: resp.status,
          error: (data && data.error) ? data.error : ("Proxy returned status " + resp.status)
        };
      }
      return data;
    });
  });
}

function isCombinationQuery(rawQuery) {
  const q = String(rawQuery || "").toLowerCase();
  if (/\b(and|plus|with)\b|[+\/,]/.test(q)) return true;
  const norm = normalizeDailyMedQuery(rawQuery);
  const toks = norm.query.split(/\s+/).filter(function (w) {
    return w.length >= 4 && !/^(extended|delayed|release|tablet|capsule|oral|sodium|hydrochloride|hcl|er|xr|sr)$/i.test(w);
  });
  return toks.length >= 2;
}

function isCombinationLabelTitle(title) {
  const t = String(title || "").toUpperCase().replace(/\[[^\]]*\]/g, "");
  return /\b[A-Z]{3,}\s+(AND|WITH)\s+[A-Z]{3,}\b/.test(t) || /[A-Z]{3,}\s*\/\s*[A-Z]{3,}/.test(t);
}

function filterAndRankDailyMedResults(items, rawQuery, queryUsed, innMappedFrom) {
  let list = Array.isArray(items) ? items : [];
  if (list.length === 0) return [];

  const rawLower = String(rawQuery || "").trim().toLowerCase();
  const indianBrandOnly = /\b(dolo|crocin|calpol|combiflam|azithral|pantocid|glycomet|ecosprin|telma|stamlo|montair)\b/i;
  if (indianBrandOnly.test(rawLower)) {
    return [];
  }

  const qNorm = normalizeDailyMedQuery(rawQuery).query;
  const primaryWord = qNorm.split(/\s+/)[0] || "";
  if (primaryWord.length >= 3 && !innMappedFrom) {
    const wordRe = new RegExp("\\b" + primaryWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    const exactWordMatches = list.filter(function (it) {
      return wordRe.test(String(it.title || ""));
    });
    if (exactWordMatches.length === 0) {
      return [];
    }
    list = exactWordMatches;
  }

  const wantsCombo = isCombinationQuery(rawQuery);
  const annotated = list.map(function (it) {
    const copy = Object.assign({}, it);
    copy.isCombination = isCombinationLabelTitle(it.title);
    return copy;
  });

  if (!wantsCombo) {
    const singles = annotated.filter(function (it) { return !it.isCombination; });
    if (singles.length > 0) return singles;
    return annotated;
  }

  const combos = annotated.filter(function (it) { return it.isCombination; });
  return combos.length > 0 ? combos : annotated;
}

function searchDailyMedMedicines(rawQuery, page, pageSize, signal) {
  const norm = normalizeDailyMedQuery(rawQuery);
  if (!norm.query) {
    return Promise.resolve({ ok: false, error: "Please enter a medicine brand or generic name." });
  }
  const pg = Math.max(1, Number(page || 1));
  const sz = Math.min(20, Math.max(1, Number(pageSize || 10)));

  return callDailyMedProxy({
    action: "search_dailymed",
    drugName: norm.query,
    page: pg,
    pageSize: sz
  }, signal)
    .then(function (res) {
      if (res && res.ok) {
        const filtered = filterAndRankDailyMedResults(res.data || [], rawQuery, norm.query, norm.innMappedFrom);
        return {
          ok: true,
          queryUsed: norm.query,
          innMappedFrom: norm.innMappedFrom,
          metadata: res.metadata || {},
          results: filtered
        };
      }
      if (res && res.status === 404) {
        const directUrl = "https://dailymed.nlm.nih.gov/dailymed/services/v2/spls.json?drug_name=" + encodeURIComponent(norm.query) + "&pagesize=" + sz + "&page=" + pg;
        return fetch(directUrl, { signal: signal })
          .then(function (r2) {
            if (!r2.ok) throw new Error("DailyMed returned status " + r2.status);
            return r2.json();
          })
          .then(function (j2) {
            return {
              ok: true,
              queryUsed: norm.query,
              innMappedFrom: norm.innMappedFrom,
              metadata: j2.metadata || {},
              results: j2.data || []
            };
          })
          .catch(function () {
            return {
              ok: false,
              error: "DailyMed API blocks direct browser CORS requests. Deploy the included Supabase Edge Function (supabase functions deploy medicine-lens) to enable live DailyMed queries."
            };
          });
      }
      return { ok: false, error: (res && res.error) ? res.error : "Unable to search DailyMed." };
    })
    .catch(function (err) {
      if (err && err.name === "AbortError") {
        return { ok: false, aborted: true };
      }
      return { ok: false, error: err.message || "Network error contacting DailyMed." };
    });
}

function fetchDailyMedLabelXml(setId, signal) {
  return callDailyMedProxy({
    action: "fetch_dailymed_xml",
    setId: setId
  }, signal)
    .then(function (res) {
      if (res && res.ok && res.xml) {
        return { ok: true, xml: res.xml };
      }
      if (res && res.status === 404) {
        const directUrl = "https://dailymed.nlm.nih.gov/dailymed/services/v2/spls/" + encodeURIComponent(setId) + ".xml";
        return fetch(directUrl, { signal: signal })
          .then(function (r2) {
            if (!r2.ok) throw new Error("DailyMed XML returned status " + r2.status);
            return r2.text();
          })
          .then(function (xml) {
            return { ok: true, xml: xml };
          })
          .catch(function () {
            return {
              ok: false,
              error: "DailyMed XML requires the Supabase Edge Function proxy (supabase functions deploy medicine-lens)."
            };
          });
      }
      return { ok: false, error: (res && res.error) ? res.error : "Unable to load DailyMed label XML." };
    })
    .catch(function (err) {
      if (err && err.name === "AbortError") {
        return { ok: false, aborted: true };
      }
      return { ok: false, error: err.message || "Unable to fetch DailyMed label." };
    });
}

function cleanXmlText(node, maxLen) {
  if (!node) return "";
  let txt = (node.textContent || "").replace(/\s+/g, " ").trim();
  const limit = maxLen || 900;
  if (txt.length > limit) {
    txt = txt.slice(0, limit).trim() + "...";
  }
  return txt;
}

function parseDailyMedSplXml(xmlText, fallbackTitle, fallbackDate, setId) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "text/xml");
  if (doc.querySelector("parsererror")) {
    return null;
  }

  const mfgProd = doc.querySelector("manufacturedProduct manufacturedProduct, manufacturedProduct");
  let medicineName = fallbackTitle || "Information unavailable";
  if (mfgProd) {
    const directName = Array.prototype.slice.call(mfgProd.children || []).filter(function (c) { return c.localName === "name"; })[0];
    if (directName && directName.textContent.trim()) {
      medicineName = directName.textContent.replace(/\s+/g, " ").trim();
    }
  }

  const genericEl = doc.querySelector("genericMedicine name");
  const genericName = (genericEl && genericEl.textContent.trim()) ? genericEl.textContent.replace(/\s+/g, " ").trim() : "Information unavailable";

  const formEl = doc.querySelector("manufacturedProduct formCode");
  const dosageForm = (formEl && formEl.getAttribute("displayName")) ? formEl.getAttribute("displayName") : "Information unavailable";

  const orgEls = doc.querySelectorAll("representedOrganization name");
  let manufacturer = "Information unavailable";
  for (let i = 0; i < orgEls.length; i++) {
    const val = (orgEls[i].textContent || "").trim();
    if (val) {
      manufacturer = val;
      break;
    }
  }
  if (manufacturer === "Information unavailable" && fallbackTitle) {
    const br = fallbackTitle.match(/\[([^\]]+)\]/);
    if (br && br[1]) manufacturer = br[1].trim();
  }

  const ingNodes = doc.querySelectorAll("ingredient");
  const activeList = [];
  const strengthList = [];
  for (let i = 0; i < ingNodes.length; i++) {
    const ing = ingNodes[i];
    const cls = ing.getAttribute("classCode") || "";
    if (cls && cls.indexOf("ACT") !== 0) continue;
    const ingNameEl = ing.querySelector("ingredientSubstance name");
    const ingName = ingNameEl ? ingNameEl.textContent.replace(/\s+/g, " ").trim() : "";
    const numEl = ing.querySelector("quantity numerator");
    const denEl = ing.querySelector("quantity denominator");
    let strText = "";
    if (numEl && numEl.getAttribute("value")) {
      strText = numEl.getAttribute("value") + " " + (numEl.getAttribute("unit") || "");
      if (denEl && denEl.getAttribute("value") && denEl.getAttribute("value") !== "1") {
        strText += " / " + denEl.getAttribute("value") + " " + (denEl.getAttribute("unit") || "");
      } else if (denEl && denEl.getAttribute("unit") && denEl.getAttribute("unit") !== "1") {
        strText += " / " + denEl.getAttribute("unit");
      }
      strText = strText.trim();
    }
    if (ingName && activeList.indexOf(ingName) === -1) activeList.push(ingName);
    if (strText && strengthList.indexOf(strText) === -1) strengthList.push(strText);
  }

  const effEl = doc.querySelector("ClinicalDocument > effectiveTime, effectiveTime");
  const labelUpdateDate = effEl && effEl.getAttribute("value")
    ? formatSplDate(effEl.getAttribute("value"))
    : (fallbackDate || "Information unavailable");

  const sectionMap = {};
  const sections = doc.querySelectorAll("section");
  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i];
    const codeEl = Array.prototype.slice.call(sec.children || []).filter(function (c) { return c.localName === "code"; })[0];
    const textEl = Array.prototype.slice.call(sec.children || []).filter(function (c) { return c.localName === "text"; })[0];
    if (!codeEl || !textEl) continue;
    const code = codeEl.getAttribute("code") || "";
    const cleaned = cleanXmlText(textEl, 1000);
    if (code && cleaned) {
      sectionMap[code] = sectionMap[code] ? (sectionMap[code] + " " + cleaned) : cleaned;
    }
  }

  function pickSections(codes, fallback) {
    const parts = [];
    for (let i = 0; i < codes.length; i++) {
      if (sectionMap[codes[i]]) parts.push(sectionMap[codes[i]]);
    }
    if (parts.length > 0) return parts.join(" ");
    return fallback || "Information unavailable";
  }

  const activeIngredients = activeList.length > 0
    ? activeList.join(", ")
    : pickSections(["55106-9"], "Information unavailable");
  const strength = strengthList.length > 0 ? strengthList.join(", ") : "Information unavailable";

  return {
    setId: setId,
    medicineName: medicineName,
    genericName: genericName,
    activeIngredients: activeIngredients,
    strength: strength,
    manufacturer: manufacturer,
    dosageForm: dosageForm,
    usesIndications: pickSections(["34067-9", "55105-1"]),
    commonSideEffects: pickSections(["34084-4"]),
    seriousSideEffects: pickSections(["34066-1", "34071-1"]),
    contraindications: pickSections(["34070-3", "50570-1"]),
    precautions: pickSections(["42232-9", "34072-9", "50569-3", "50568-5", "50567-7", "50566-9"]),
    drugInteractions: pickSections(["34073-7"]),
    pregnancyBreastfeeding: pickSections(["42228-7", "34077-8", "34080-2", "53414-9"]),
    storageInstructions: pickSections(["44425-7", "50565-1"]),
    labelUpdateDate: labelUpdateDate,
    sourceUrl: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=" + encodeURIComponent(setId)
  };
}

function parseMedicinePackagingText(rawText) {
  const txt = String(rawText || "").replace(/\r/g, "\n");
  const clean = txt.replace(/\s+/g, " ").trim();
  const lines = txt.split("\n").map(function (l) { return l.trim(); }).filter(function (l) { return l.length >= 2; });

  const strengthMatch = clean.match(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)(?:\s*\/\s*\d*(?:\.\d+)?\s*(?:ml|g|mg))?\b/i);
  const dosageMatch = clean.match(/\b(tablets?|tabs?|capsules?|caps?|syrup|suspension|injection|drops|ointment|cream|gel|inhaler|powder|extended[\s-]release|sustained[\s-]release)\b/i);
  const expiryMatch = clean.match(/\b(?:exp(?:iry)?\.?\s*(?:date)?[:\-\s]*)?((?:0?[1-9]|1[0-2])[\/\-](?:20)?\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-\/]*(?:20)?\d{2})\b/i);

  let isExpired = false;
  let expiryLabel = "";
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

  let manufacturer = "";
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
    brandName: isUnclear ? "" : primaryGuess,
    genericName: (!isUnclear && candidateTerms.length > 1) ? candidateTerms[1] : "",
    activeIngredients: (!isUnclear && candidateTerms.length > 1) ? candidateTerms[1] : "",
    strength: strengthMatch ? strengthMatch[0] : "",
    dosageForm: dosageMatch ? dosageMatch[1] : "",
    manufacturer: manufacturer,
    expiryDate: expiryLabel,
    isExpired: isExpired,
    isUnclear: isUnclear
  };
}

function loadTesseractOnDemand() {
  if (typeof Tesseract !== "undefined") {
    return Promise.resolve();
  }
  return new Promise(function (resolve, reject) {
    const existing = document.getElementById("cs-tesseract-cdn");
    if (existing) {
      existing.addEventListener("load", resolve);
      existing.addEventListener("error", function () { reject(new Error("Could not load Tesseract.js OCR engine.")); });
      return;
    }
    const sc = document.createElement("script");
    sc.id = "cs-tesseract-cdn";
    sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    sc.async = true;
    sc.onload = function () { resolve(); };
    sc.onerror = function () { reject(new Error("Could not load Tesseract.js OCR engine.")); };
    document.head.appendChild(sc);
  });
}

function runLocalTesseractOcr(imageDataUrl, onProgress) {
  return loadTesseractOnDemand().then(function () {
    if (typeof Tesseract === "undefined") {
      throw new Error("OCR engine unavailable.");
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
  });
}
