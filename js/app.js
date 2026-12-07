function initGlobalNavigation() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelector(".nav-links");
  if (navLinks) {
    navLinks.innerHTML =
      '<a href="index.html" class="nav-link' + (currentPage === "index.html" ? " active" : "") + '">Home</a>' +
      '<a href="finder.html" class="nav-link' + (currentPage === "finder.html" ? " active" : "") + '">Find Care</a>' +
      '<a href="compare.html" class="nav-link' + (currentPage === "compare.html" ? " active" : "") + '">Compare</a>' +
      '<a href="medicine-comparison.html" class="nav-link' + (currentPage === "medicine-comparison.html" ? " active" : "") + '">Medicine Comparison</a>';
  }

  const actions = document.querySelector(".header-actions");
  if (actions && !document.getElementById("nav-emergency-btn")) {
    const emgLink = document.createElement("a");
    emgLink.id = "nav-emergency-btn";
    emgLink.href = "emergency.html";
    emgLink.className = "btn-emergency-nav";
    emgLink.setAttribute("aria-label", "Emergency healthcare guidance");
    emgLink.innerHTML =
      '<span class="material-symbols-outlined" style="font-size:16px;" aria-hidden="true">ambulance</span>' +
      '<span>Emergency</span>';
    actions.insertBefore(emgLink, actions.firstChild);
  }

  const drawer = document.getElementById("mobile-nav-drawer");
  if (drawer) {
    const mobLoc = drawer.querySelector("#mobile-location-btn, #mobile-location");
    const mobLang = drawer.querySelector("#mobile-lang-select");
    const linksHtml =
      '<a href="index.html" class="mobile-nav-link' + (currentPage === "index.html" ? " active" : "") + '">Home</a>' +
      '<a href="finder.html" class="mobile-nav-link' + (currentPage === "finder.html" ? " active" : "") + '">Find Care</a>' +
      '<a href="compare.html" class="mobile-nav-link' + (currentPage === "compare.html" ? " active" : "") + '">Compare</a>' +
      '<a href="medicine-comparison.html" class="mobile-nav-link' + (currentPage === "medicine-comparison.html" ? " active" : "") + '">Medicine Comparison</a>' +
      '<a href="emergency.html" class="mobile-nav-link" style="color:#B42318;font-weight:700;">Emergency</a>';
    drawer.innerHTML = linksHtml;
    if (mobLoc) drawer.insertBefore(mobLoc, drawer.firstChild);
    if (mobLang) drawer.appendChild(mobLang);
  }
}

function initMobileMenu() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-nav-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      const isHidden = drawer.classList.contains("hidden");
      drawer.classList.toggle("hidden");
      menuBtn.setAttribute("aria-expanded", isHidden ? "true" : "false");
    });
  }
}

function renderLocationTriggerText(cityObj) {
  return cityObj.name + ", " + cityObj.code;
}

function handleCitySelected(cityObj) {
  const navBtn = document.getElementById("nav-location-btn");
  const mobBtn = document.getElementById("mobile-location-btn");
  if (navBtn) {
    navBtn.querySelector(".loc-label").textContent = renderLocationTriggerText(cityObj);
  }
  if (mobBtn) {
    mobBtn.querySelector(".loc-label").textContent = cityObj.name + ", " + cityObj.state;
  }
  window.dispatchEvent(new CustomEvent("caresphere:citychange", { detail: cityObj }));
}

function initCitySelector() {
  const currentCity = typeof getSavedCityObject === "function"
    ? getSavedCityObject()
    : { name: "Pune", state: "Maharashtra", code: "MH" };

  const navWrap = document.querySelector(".location-wrap");
  if (navWrap) {
    navWrap.innerHTML =
      '<button type="button" id="nav-location-btn" class="location-trigger-btn" aria-label="Select Your Location">' +
        '<span class="material-symbols-outlined" style="position:static;font-size:18px;color:var(--primary);" aria-hidden="true">location_on</span>' +
        '<span class="loc-label">' + renderLocationTriggerText(currentCity) + '</span>' +
        '<span class="material-symbols-outlined" style="position:static;font-size:16px;color:var(--text-muted);" aria-hidden="true">expand_more</span>' +
      '</button>';
    document.getElementById("nav-location-btn").addEventListener("click", function () {
      if (typeof openLocationModal === "function") {
        openLocationModal(handleCitySelected);
      }
    });
  }

  const mobLoc = document.getElementById("mobile-location");
  if (mobLoc) {
    const mobBtn = document.createElement("button");
    mobBtn.type = "button";
    mobBtn.id = "mobile-location-btn";
    mobBtn.className = "location-trigger-btn mb-md";
    mobBtn.style.width = "100%";
    mobBtn.style.justifyContent = "space-between";
    mobBtn.innerHTML =
      '<span class="flex-row" style="gap:6px;">' +
        '<span class="material-symbols-outlined" style="font-size:18px;color:var(--primary);" aria-hidden="true">location_on</span>' +
        '<span class="loc-label">' + currentCity.name + ', ' + currentCity.state + '</span>' +
      '</span>' +
      '<span class="material-symbols-outlined" style="font-size:16px;color:var(--text-muted);" aria-hidden="true">expand_more</span>';
    mobLoc.parentNode.replaceChild(mobBtn, mobLoc);
    mobBtn.addEventListener("click", function () {
      if (typeof openLocationModal === "function") {
        openLocationModal(handleCitySelected);
      }
    });
  }
}

function initDemoAuthHeader() {
  const authLinks = document.getElementById("header-auth-area");
  if (!authLinks || typeof getDemoSession !== "function") return;
  let activeUser = null;
  if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig() && typeof sbGetCurrentUser === "function") {
    const sbUser = sbGetCurrentUser();
    if (sbUser) {
      const metaName = (sbUser.user_metadata && sbUser.user_metadata.full_name) ? sbUser.user_metadata.full_name : (sbUser.email ? sbUser.email.split("@")[0] : "Account");
      activeUser = { name: metaName, email: sbUser.email || "" };
    }
  }
  if (!activeUser) {
    activeUser = getDemoSession();
  }
  if (activeUser && activeUser.name) {
    authLinks.innerHTML =
      '<a href="profile.html" class="btn btn-soft btn-sm">' +
        '<span class="material-symbols-outlined" style="font-size:18px;">person</span>' +
        '<span>' + activeUser.name.split(" ")[0] + '</span>' +
      '</a>' +
      '<button type="button" id="nav-logout-btn" class="btn btn-ghost btn-sm">Log out</button>';
    const logoutBtn = document.getElementById("nav-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        if (typeof sbSignOut === "function") {
          sbSignOut().then(function () {
            if (typeof clearDemoSession === "function") clearDemoSession();
            window.location.href = "index.html";
          });
        } else {
          if (typeof clearDemoSession === "function") clearDemoSession();
          window.location.href = "index.html";
        }
      });
    }
  }
}

function initLanguageSelector() {
  if (typeof getAvailableLanguages !== "function" || typeof getSavedLanguage !== "function") return;
  const langs = getAvailableLanguages();
  const currentCode = getSavedLanguage();
  const currentLang = getLanguageObject(currentCode);

  const actions = document.querySelector(".header-actions");
  if (actions && !document.getElementById("lang-selector-btn")) {
    const wrap = document.createElement("div");
    wrap.className = "lang-wrap";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "lang-selector-btn";
    btn.className = "lang-trigger-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Select language");
    btn.innerHTML =
      '<span class="material-symbols-outlined" style="font-size:16px;color:var(--primary);" aria-hidden="true">language</span>' +
      '<span id="lang-current-label">' + currentLang.nativeName + '</span>';

    const menu = document.createElement("div");
    menu.id = "lang-menu";
    menu.className = "lang-menu hidden";
    menu.setAttribute("role", "listbox");

    for (let i = 0; i < langs.length; i++) {
      const l = langs[i];
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className = "lang-option-btn" + (l.code === currentCode ? " active" : "");
      opt.setAttribute("data-lang", l.code);
      opt.innerHTML = '<span>' + l.nativeName + '</span><span class="label-sm" style="color:var(--text-muted);">' + l.code.toUpperCase() + '</span>';
      opt.addEventListener("click", function () {
        const chosen = this.getAttribute("data-lang");
        saveLanguage(chosen);
        const obj = getLanguageObject(chosen);
        document.getElementById("lang-current-label").textContent = obj.nativeName;
        const allOpts = menu.querySelectorAll(".lang-option-btn");
        for (let j = 0; j < allOpts.length; j++) {
          allOpts[j].classList.toggle("active", allOpts[j].getAttribute("data-lang") === chosen);
        }
        const mobSel = document.getElementById("mobile-lang-select");
        if (mobSel) mobSel.value = chosen;
        menu.classList.add("hidden");
        btn.setAttribute("aria-expanded", "false");
        applyTranslations(document.body);
      });
      menu.appendChild(opt);
    }

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const open = menu.classList.contains("hidden");
      menu.classList.toggle("hidden", !open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", function () {
      if (!menu.classList.contains("hidden")) {
        menu.classList.add("hidden");
        btn.setAttribute("aria-expanded", "false");
      }
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    actions.insertBefore(wrap, actions.firstChild);
  }

  const drawer = document.getElementById("mobile-nav-drawer");
  if (drawer && !document.getElementById("mobile-lang-select")) {
    const mobSel = document.createElement("select");
    mobSel.id = "mobile-lang-select";
    mobSel.className = "select-field mb-md";
    mobSel.setAttribute("aria-label", "Select language");
    for (let i = 0; i < langs.length; i++) {
      const o = document.createElement("option");
      o.value = langs[i].code;
      o.textContent = langs[i].nativeName;
      if (langs[i].code === currentCode) o.selected = true;
      mobSel.appendChild(o);
    }
    mobSel.addEventListener("change", function () {
      saveLanguage(this.value);
      const obj = getLanguageObject(this.value);
      const lbl = document.getElementById("lang-current-label");
      if (lbl) lbl.textContent = obj.nativeName;
      applyTranslations(document.body);
    });
    drawer.appendChild(mobSel);
  }

  if (currentCode !== "en") {
    applyTranslations(document.body);
  }
  if (typeof startI18nObserver === "function") {
    startI18nObserver();
  }
}

function updateFloatingCompareBar() {
  if (typeof getCompareList !== "function") return;
  const list = getCompareList();
  let bar = document.getElementById("floating-compare-bar");
  const currentPage = window.location.pathname.split("/").pop();
  if (currentPage === "compare.html" || currentPage === "finder.html" || currentPage === "index.html" || currentPage === "emergency.html" || currentPage === "login.html" || currentPage === "signup.html" || currentPage === "admin-login.html" || currentPage === "admin-dashboard.html") {
    if (bar) bar.remove();
    return;
  }

  if (list.length === 0) {
    if (bar) bar.remove();
    return;
  }

  if (!bar) {
    bar = document.createElement("div");
    bar.id = "floating-compare-bar";
    bar.className = "compare-bar-float";
    document.body.appendChild(bar);
  }
  bar.innerHTML =
    '<span class="label-md tabular-nums">' + list.length + ' selected to compare</span>' +
    '<a href="compare.html" class="btn btn-soft btn-sm" style="min-height:34px;padding:4px 14px;">Compare Now →</a>';
}

function initDataModeSelector() {
  const actions = document.querySelector(".header-actions");
  if (!actions || typeof getDataMode !== "function") return;
  const mode = getDataMode();
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "data-mode-btn";
  btn.className = "btn btn-outline btn-sm";
  btn.style.minHeight = "36px";
  btn.style.padding = "4px 12px";
  btn.style.fontSize = "12px";
  btn.title = "Switch between live Google Places API and Demonstration Data";
  btn.textContent = mode === "demo" ? "Mode: Demo Data" : "Mode: Live Places";
  btn.addEventListener("click", function () {
    const next = getDataMode() === "demo" ? "real" : "demo";
    setDataMode(next);
    btn.textContent = next === "demo" ? "Mode: Demo Data" : "Mode: Live Places";
    window.dispatchEvent(new CustomEvent("caresphere:modechange", { detail: next }));
  });
  actions.insertBefore(btn, actions.firstChild);
}

document.addEventListener("DOMContentLoaded", function () {
  initMobileMenu();
  initCitySelector();
  initGlobalNavigation();
  initLanguageSelector();
  initDataModeSelector();
  initDemoAuthHeader();
  updateFloatingCompareBar();
});
