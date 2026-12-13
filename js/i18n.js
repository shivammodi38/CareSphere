const CARESPHERE_LANG_KEY = "caresphere_lang";

const CARESPHERE_LANGUAGES = [
  { code: "en", nativeName: "English", dir: "ltr", locale: "en-IN", googleCode: "en", complete: true },
  { code: "hi", nativeName: "हिन्दी", dir: "ltr", locale: "hi-IN", googleCode: "hi", complete: true },
  { code: "bho", nativeName: "भोजपुरी", dir: "ltr", locale: "hi-IN", googleCode: "hi", complete: true },
  { code: "mai", nativeName: "मैथिली", dir: "ltr", locale: "hi-IN", googleCode: "hi", complete: true },
  { code: "mag", nativeName: "मगही", dir: "ltr", locale: "hi-IN", googleCode: "hi", complete: true },
  { code: "bn", nativeName: "বাংলা", dir: "ltr", locale: "bn-IN", googleCode: "bn", complete: true },
  { code: "mr", nativeName: "मराठी", dir: "ltr", locale: "mr-IN", googleCode: "mr", complete: true },
  { code: "ta", nativeName: "தமிழ்", dir: "ltr", locale: "ta-IN", googleCode: "ta", complete: true },
  { code: "te", nativeName: "తెలుగు", dir: "ltr", locale: "te-IN", googleCode: "te", complete: true },
  { code: "gu", nativeName: "ગુજરાતી", dir: "ltr", locale: "gu-IN", googleCode: "gu", complete: true },
  { code: "kn", nativeName: "ಕನ್ನಡ", dir: "ltr", locale: "kn-IN", googleCode: "kn", complete: true },
  { code: "ml", nativeName: "മലയാളം", dir: "ltr", locale: "ml-IN", googleCode: "ml", complete: true },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", dir: "ltr", locale: "pa-IN", googleCode: "pa", complete: true },
  { code: "or", nativeName: "ଓଡ଼ିଆ", dir: "ltr", locale: "or-IN", googleCode: "en", complete: true },
  { code: "as", nativeName: "অসমীয়া", dir: "ltr", locale: "as-IN", googleCode: "en", complete: true },
  { code: "ur", nativeName: "اردو", dir: "rtl", locale: "ur-IN", googleCode: "ur", complete: true }
];

const CARESPHERE_LOADED_DICTS = {};
const CS_ORIG_TEXT = new WeakMap();

function isLanguageComplete(langCode) {
  for (let i = 0; i < CARESPHERE_LANGUAGES.length; i++) {
    if (CARESPHERE_LANGUAGES[i].code === langCode) {
      return !!CARESPHERE_LANGUAGES[i].complete;
    }
  }
  return false;
}

function getAvailableLanguages() {
  const list = [];
  for (let i = 0; i < CARESPHERE_LANGUAGES.length; i++) {
    if (CARESPHERE_LANGUAGES[i].complete) {
      list.push(CARESPHERE_LANGUAGES[i]);
    }
  }
  return list;
}

function getSavedLanguage() {
  try {
    const code = localStorage.getItem(CARESPHERE_LANG_KEY) || "en";
    return isLanguageComplete(code) ? code : "en";
  } catch (e) {
    return "en";
  }
}

function saveLanguage(code) {
  if (!isLanguageComplete(code)) return;
  try {
    localStorage.setItem(CARESPHERE_LANG_KEY, code);
  } catch (e) {
    return;
  }
}

function getLanguageObject(code) {
  for (let i = 0; i < CARESPHERE_LANGUAGES.length; i++) {
    if (CARESPHERE_LANGUAGES[i].code === code) return CARESPHERE_LANGUAGES[i];
  }
  return CARESPHERE_LANGUAGES[0];
}

function getGoogleLanguageCode() {
  const obj = getLanguageObject(getSavedLanguage());
  return obj.googleCode || "en";
}

function loadLanguageDictionary(code, callback) {
  if (!isLanguageComplete(code) || code === "en") {
    if (typeof callback === "function") callback({});
    return;
  }
  if (CARESPHERE_LOADED_DICTS[code]) {
    if (typeof callback === "function") callback(CARESPHERE_LOADED_DICTS[code]);
    return;
  }
  try {
    const cached = sessionStorage.getItem("caresphere_dict_" + code);
    if (cached) {
      CARESPHERE_LOADED_DICTS[code] = JSON.parse(cached);
      if (typeof callback === "function") callback(CARESPHERE_LOADED_DICTS[code]);
      return;
    }
  } catch (e) {

  }
  fetch("translations/" + encodeURIComponent(code) + ".json")
    .then(function (resp) {
      if (!resp.ok) return {};
      return resp.json();
    })
    .then(function (dict) {
      CARESPHERE_LOADED_DICTS[code] = dict || {};
      try {
        sessionStorage.setItem("caresphere_dict_" + code, JSON.stringify(CARESPHERE_LOADED_DICTS[code]));
      } catch (e) {

      }
      if (typeof callback === "function") callback(CARESPHERE_LOADED_DICTS[code]);
    })
    .catch(function () {
      if (typeof callback === "function") callback({});
    });
}

function t(englishText) {
  const lang = getSavedLanguage();
  const dict = CARESPHERE_LOADED_DICTS[lang];
  if (dict && dict[englishText]) return dict[englishText];
  return englishText;
}

function formatCurrencyINR(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return t("Information unavailable");
  const langObj = getLanguageObject(getSavedLanguage());
  try {
    return new Intl.NumberFormat(langObj.locale || "en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  } catch (e) {
    return "₹" + amount;
  }
}

function formatDistanceKm(km) {
  if (km === null || km === undefined || isNaN(km)) return t("Information unavailable");
  const langObj = getLanguageObject(getSavedLanguage());
  try {
    return new Intl.NumberFormat(langObj.locale || "en-IN", { maximumFractionDigits: 1 }).format(km) + " km";
  } catch (e) {
    return km + " km";
  }
}

function formatLocalDate(dateInput) {
  const langObj = getLanguageObject(getSavedLanguage());
  try {
    return new Date(dateInput).toLocaleDateString(langObj.locale || "en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  } catch (e) {
    return String(dateInput || "");
  }
}

function applyTranslations(rootNode) {
  const root = rootNode || document.body;
  if (!root) return;
  const lang = getSavedLanguage();
  const langObj = getLanguageObject(lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = langObj.dir || "ltr";

  if (lang !== "en" && !CARESPHERE_LOADED_DICTS[lang]) {
    loadLanguageDictionary(lang, function () {
      applyTranslationsNow(root, lang);
    });
    return;
  }
  applyTranslationsNow(root, lang);
}

function applyTranslationsNow(root, lang) {
  const dict = (lang === "en") ? {} : (CARESPHERE_LOADED_DICTS[lang] || {});
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent) continue;
    const tag = parent.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "TEXTAREA") continue;
    if (parent.classList && parent.classList.contains("material-symbols-outlined")) continue;
    if (parent.closest && (parent.closest("#lang-menu") || parent.closest("[data-no-translate=\"true\"]"))) continue;

    let orig = CS_ORIG_TEXT.get(node);
    if (orig === undefined) {
      orig = node.nodeValue;
      CS_ORIG_TEXT.set(node, orig);
    }
    const trimmed = orig.trim();
    if (!trimmed) continue;
    if (dict[trimmed]) {
      const leading = orig.match(/^\s*/)[0];
      const trailing = orig.match(/\s*$/)[0];
      node.nodeValue = leading + dict[trimmed] + trailing;
    } else if (lang === "en" && node.nodeValue !== orig) {
      node.nodeValue = orig;
    }
  }

  const inputs = root.querySelectorAll("input[placeholder], textarea[placeholder]");
  for (let i = 0; i < inputs.length; i++) {
    const el = inputs[i];
    if (!el.dataset.origPlaceholder) {
      el.dataset.origPlaceholder = el.getAttribute("placeholder") || "";
    }
    const origPh = el.dataset.origPlaceholder;
    if (dict[origPh]) {
      el.setAttribute("placeholder", dict[origPh]);
    } else if (lang === "en") {
      el.setAttribute("placeholder", origPh);
    }
  }
}

let csI18nObserverStarted = false;
let csI18nTimer = null;

function startI18nObserver() {
  if (csI18nObserverStarted || !document.body || typeof MutationObserver === "undefined") return;
  csI18nObserverStarted = true;
  const obs = new MutationObserver(function () {
    if (getSavedLanguage() === "en") return;
    if (csI18nTimer) clearTimeout(csI18nTimer);
    csI18nTimer = setTimeout(function () {
      applyTranslations(document.body);
    }, 60);
  });
  obs.observe(document.body, { childList: true, subtree: true });
}

document.addEventListener("DOMContentLoaded", function () {
  if (getSavedLanguage() !== "en") {
    applyTranslations(document.body);
  }
  startI18nObserver();
});
