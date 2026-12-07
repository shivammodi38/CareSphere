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
  const session = getDemoSession();
  if (session && session.name) {
    authLinks.innerHTML =
      '<a href="profile.html" class="btn btn-soft btn-sm">' +
        '<span class="material-symbols-outlined" style="font-size:18px;">person</span>' +
        '<span>' + session.name.split(" ")[0] + '</span>' +
      '</a>';
  }
}

function updateFloatingCompareBar() {
  if (typeof getCompareList !== "function") return;
  const list = getCompareList();
  let bar = document.getElementById("floating-compare-bar");
  const currentPage = window.location.pathname.split("/").pop();
  if (currentPage === "compare.html" || currentPage === "login.html" || currentPage === "signup.html" || currentPage === "admin-login.html" || currentPage === "admin-dashboard.html") {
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
  initDataModeSelector();
  initDemoAuthHeader();
  updateFloatingCompareBar();
});
