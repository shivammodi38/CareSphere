function getActiveNavKey(overrideKey) {
  if (overrideKey) return overrideKey;
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const params = new URLSearchParams(window.location.search);
  const typeParam = (params.get("type") || "").toLowerCase();

  if (currentPage === "" || currentPage === "index.html") return "home";
  if (currentPage === "doctor.html") return "doctors";
  if (currentPage === "hospital.html") return "hospitals";
  if (currentPage === "diagnostic.html") return "diagnostics";
  if (currentPage === "finder.html") return "finder";
  if (currentPage === "compare.html") return "compare";
  if (currentPage === "medicine.html") return "medicine";
  if (currentPage === "emergency.html") return "emergency";
  if (currentPage === "search.html") {
    if (typeParam === "hospitals") return "hospitals";
    if (typeParam === "diagnostics") return "diagnostics";
    return "doctors";
  }
  return "";
}

function updateActiveNavLinks(overrideKey) {
  const activeKey = getActiveNavKey(overrideKey);
  const allNavItems = document.querySelectorAll("[data-nav-key]");
  for (let i = 0; i < allNavItems.length; i++) {
    const el = allNavItems[i];
    const isMatch = el.getAttribute("data-nav-key") === activeKey;
    el.classList.toggle("active", isMatch);
    if (isMatch) {
      el.setAttribute("aria-current", "page");
    } else {
      el.removeAttribute("aria-current");
    }
  }
}

function initGlobalNavigation() {
  const navLinks = document.querySelector(".nav-links");
  if (navLinks) {
    navLinks.innerHTML =
      '<a href="index.html" data-nav-key="home" class="nav-link">Home</a>' +
      '<a href="search.html?type=doctors" data-nav-key="doctors" class="nav-link">Find Doctors</a>' +
      '<a href="search.html?type=hospitals" data-nav-key="hospitals" class="nav-link">Hospitals</a>' +
      '<a href="finder.html" data-nav-key="finder" class="nav-link">Find Care</a>' +
      '<a href="compare.html" data-nav-key="compare" class="nav-link">Compare</a>' +
      '<a href="medicine.html" data-nav-key="medicine" class="nav-link">Medicine Lens</a>';
  }

  const actions = document.querySelector(".header-actions");
  if (actions && !document.getElementById("nav-emergency-btn")) {
    const emgLink = document.createElement("a");
    emgLink.id = "nav-emergency-btn";
    emgLink.href = "emergency.html";
    emgLink.setAttribute("data-nav-key", "emergency");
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
    const linksHtml =
      '<a href="index.html" data-nav-key="home" class="mobile-nav-link">Home</a>' +
      '<a href="search.html?type=doctors" data-nav-key="doctors" class="mobile-nav-link">Find Doctors</a>' +
      '<a href="search.html?type=hospitals" data-nav-key="hospitals" class="mobile-nav-link">Hospitals</a>' +
      '<a href="finder.html" data-nav-key="finder" class="mobile-nav-link">Find Care</a>' +
      '<a href="compare.html" data-nav-key="compare" class="mobile-nav-link">Compare</a>' +
      '<a href="medicine.html" data-nav-key="medicine" class="mobile-nav-link">Medicine Lens</a>' +
      '<a href="emergency.html" data-nav-key="emergency" class="mobile-nav-link" style="color:#B42318;font-weight:700;">Emergency</a>';
    drawer.innerHTML = linksHtml;
    if (mobLoc) drawer.insertBefore(mobLoc, drawer.firstChild);
  }

  updateActiveNavLinks();
}

window.addEventListener("popstate", function () { updateActiveNavLinks(); });
window.addEventListener("storage", function (e) {
  if (e.key === "caresphere_sb_session" || e.key === "caresphere_sb_profile_cache") {
    if (typeof initProfileDropdown === "function") initProfileDropdown();
  }
});
window.addEventListener("caresphere:sessionexpired", function () {
  if (typeof initProfileDropdown === "function") initProfileDropdown();
  if (document.getElementById("cs-session-expired-banner")) return;
  const banner = document.createElement("div");
  banner.id = "cs-session-expired-banner";
  banner.className = "alert-banner alert-warning";
  banner.style.position = "fixed";
  banner.style.bottom = "16px";
  banner.style.right = "16px";
  banner.style.zIndex = "9999";
  banner.style.maxWidth = "380px";
  banner.style.marginBottom = "0";
  banner.style.boxShadow = "var(--shadow-md)";
  const redir = encodeURIComponent((window.location.pathname.split("/").pop() || "index.html") + window.location.search);
  banner.innerHTML =
    '<div class="flex-between" style="gap:10px;">' +
      '<span class="body-sm">Your session expired. Please <a href="login.html?redirect=' + redir + '" style="color:var(--primary);text-decoration:underline;font-weight:600;">log in again</a>.</span>' +
      '<button type="button" aria-label="Dismiss" class="btn btn-ghost btn-sm" style="padding:2px 6px;" onclick="this.closest(\'#cs-session-expired-banner\').remove()">✕</button>' +
    '</div>';
  document.body.appendChild(banner);
});
document.addEventListener("click", function (e) {
  const btn = e.target && e.target.closest ? e.target.closest("[data-save-id], .save-btn") : null;
  if (btn) {
    btn.classList.remove("cs-bookmark-pulse");
    void btn.offsetWidth;
    btn.classList.add("cs-bookmark-pulse");
  }
});
window.addEventListener("caresphere:navchange", function (e) { updateActiveNavLinks(e.detail && e.detail.navKey); });
window.addEventListener("caresphere:citychange", function () { updateActiveNavLinks(); });
window.addEventListener("caresphere:modechange", function () { updateActiveNavLinks(); });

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
  try { sessionStorage.setItem("caresphere_temp_city_active", "1"); } catch (e) { }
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

function applyPreferredCityIfActive(profile) {
  if (!profile || !profile.city || typeof saveCityObject !== "function") return;
  try {
    if (sessionStorage.getItem("caresphere_temp_city_active") === "1") return;
  } catch (e) { }
  const prefCity = {
    name: profile.city,
    state: profile.city_state || "",
    code: profile.city_code || (profile.city_state ? profile.city_state.slice(0, 2).toUpperCase() : "IN"),
    lat: profile.city_lat || null,
    lng: profile.city_lng || null
  };
  if ((!prefCity.lat || !prefCity.lng) && typeof INDIAN_CITIES !== "undefined") {
    for (let i = 0; i < INDIAN_CITIES.length; i++) {
      if (INDIAN_CITIES[i].name.toLowerCase() === prefCity.name.toLowerCase()) {
        prefCity.lat = INDIAN_CITIES[i].lat;
        prefCity.lng = INDIAN_CITIES[i].lng;
        if (!prefCity.state) prefCity.state = INDIAN_CITIES[i].state;
        if (!prefCity.code) prefCity.code = INDIAN_CITIES[i].code;
        break;
      }
    }
  }
  saveCityObject(prefCity);
  const navBtn = document.getElementById("nav-location-btn");
  const mobBtn = document.getElementById("mobile-location-btn");
  if (navBtn) navBtn.querySelector(".loc-label").textContent = renderLocationTriggerText(prefCity);
  if (mobBtn) mobBtn.querySelector(".loc-label").textContent = prefCity.name + (prefCity.state ? ", " + prefCity.state : "");
  window.dispatchEvent(new CustomEvent("caresphere:citychange", { detail: prefCity }));
}

function initCitySelector() {
  const hasSaved = typeof hasUserSelectedCity === "function" ? hasUserSelectedCity() : false;
  const currentCity = hasSaved && typeof getSavedCityObject === "function"
    ? getSavedCityObject()
    : null;
  const navLabel = currentCity ? renderLocationTriggerText(currentCity) : "Select Your Location";
  const mobLabel = currentCity ? (currentCity.name + ", " + currentCity.state) : "Select Your Location";

  const navWrap = document.querySelector(".location-wrap");
  if (navWrap) {
    navWrap.innerHTML =
      '<button type="button" id="nav-location-btn" class="location-trigger-btn" aria-label="Select Your Location">' +
        '<span class="material-symbols-outlined" style="position:static;font-size:18px;color:var(--primary);" aria-hidden="true">location_on</span>' +
        '<span class="loc-label">' + navLabel + '</span>' +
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
        '<span class="loc-label">' + mobLabel + '</span>' +
      '</span>' +
      '<span class="material-symbols-outlined" style="font-size:16px;color:var(--text-muted);" aria-hidden="true">expand_more</span>';
    mobLoc.parentNode.replaceChild(mobBtn, mobLoc);
    mobBtn.addEventListener("click", function () {
      if (typeof openLocationModal === "function") {
        openLocationModal(handleCitySelected);
      }
    });
  }

  if (!hasSaved && navigator.permissions && navigator.geolocation) {
    navigator.permissions.query({ name: "geolocation" }).then(function (perm) {
      if (perm && perm.state === "granted") {
        navigator.geolocation.getCurrentPosition(function (pos) {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          if (typeof reverseGeocodeCityWithGoogle === "function" && typeof hasGoogleApiKey === "function" && hasGoogleApiKey()) {
            reverseGeocodeCityWithGoogle(lat, lng, function (revCity) {
              const detected = revCity || (typeof findNearestSupportedCity === "function" ? findNearestSupportedCity(lat, lng) : null);
              if (detected && typeof saveCityObject === "function") {
                saveCityObject(detected);
                handleCitySelected(detected);
              }
            });
          } else if (typeof findNearestSupportedCity === "function") {
            const detected = findNearestSupportedCity(lat, lng);
            if (detected && typeof saveCityObject === "function") {
              saveCityObject(detected);
              handleCitySelected(detected);
            }
          }
        });
      }
    }).catch(function () { return; });
  }
}

function applyUserPreferences() {
  try {
    const theme = localStorage.getItem("caresphere_theme") || "light";
    let resolved = "light";
    if (theme === "system") {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      resolved = prefersDark ? "dark" : "light";
    } else {
      resolved = theme === "dark" ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", resolved);
    const textSize = localStorage.getItem("caresphere_text_size") || "normal";
    document.documentElement.setAttribute("data-text-size", textSize);
    const reduced = localStorage.getItem("caresphere_reduced_motion") === "true";
    document.documentElement.setAttribute("data-reduced-motion", reduced ? "true" : "false");
    window.dispatchEvent(new CustomEvent("caresphere:themechange", { detail: { theme: resolved } }));
  } catch (e) {
    return;
  }
}

if (window.matchMedia) {
  const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  if (systemThemeQuery && typeof systemThemeQuery.addEventListener === "function") {
    systemThemeQuery.addEventListener("change", function () {
      if ((localStorage.getItem("caresphere_theme") || "light") === "system") {
        applyUserPreferences();
      }
    });
  }
  if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig() && typeof sbGetCurrentUser === "function") {
    const sbUser = sbGetCurrentUser();
    if (sbUser) {
      const cachedPr = typeof sbGetCachedProfile === "function" ? sbGetCachedProfile() : null;
      if (cachedPr && cachedPr.city) applyPreferredCityIfActive(cachedPr);
      if (typeof sbEnsureProfile === "function") {
        sbEnsureProfile(sbUser).then(function (pRes) {
          if (pRes && pRes.ok && pRes.profile) {
            if (pRes.profile.city) applyPreferredCityIfActive(pRes.profile);
            if (typeof initProfileDropdown === "function") initProfileDropdown();
          }
        });
      }
    }
  }
}

function getAuthenticatedDisplayUser() {
  if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig() && typeof sbGetCurrentUser === "function") {
    const sbUser = sbGetCurrentUser();
    if (sbUser) {
      const cachedPr = typeof sbGetCachedProfile === "function" ? sbGetCachedProfile() : null;
      const meta = sbUser.user_metadata || {};
      const metaName = (cachedPr && cachedPr.full_name) || meta.full_name || meta.name || (sbUser.email ? sbUser.email.split("@")[0] : "Account");
      const avatarUrl = (cachedPr && cachedPr.avatar_url) || meta.avatar_url || meta.picture || "";
      const role = (cachedPr && cachedPr.role) ? cachedPr.role : "user";
      const status = (cachedPr && cachedPr.status) ? cachedPr.status : "active";
      return { name: metaName, email: (cachedPr && cachedPr.email) || sbUser.email || "", avatarUrl: avatarUrl, role: role, status: status };
    }
  }
  return null;
}

function escapeHtmlSafe(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeAvatarUrl(url) {
  const s = String(url || "").trim();
  if (/^https?:\/\//i.test(s) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) {
    return escapeHtmlSafe(s);
  }
  return "";
}

function getUserInitials(name) {
  const parts = String(name || "").trim().split(/\s+/);
  if (!parts[0]) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAdminViewMode() {
  try {
    return sessionStorage.getItem("caresphere_view_mode") || "admin";
  } catch (e) {
    return "admin";
  }
}

function setAdminViewMode(mode) {
  try {
    sessionStorage.setItem("caresphere_view_mode", mode);
  } catch (e) {
    return;
  }
}

function initProfileDropdown() {
  const authArea = document.getElementById("header-auth-area");
  if (!authArea) return;
  const activeUser = getAuthenticatedDisplayUser();
  const isLoggedIn = !!(activeUser && activeUser.name);
  const isSuspended = !!(isLoggedIn && activeUser.status === "suspended");
  const isAdmin = !!(isLoggedIn && !isSuspended && activeUser.role === "admin");
  const viewMode = isAdmin ? getAdminViewMode() : "user";
  const initials = isLoggedIn ? escapeHtmlSafe(getUserInitials(activeUser.name)) : "";
  const safeName = isLoggedIn ? escapeHtmlSafe(activeUser.name) : "";
  const safeEmail = isLoggedIn ? escapeHtmlSafe(activeUser.email || "") : "";
  const safeAvatar = isLoggedIn ? sanitizeAvatarUrl(activeUser.avatarUrl) : "";

  const avatarImgHtml = (isLoggedIn && safeAvatar)
    ? '<img src="' + safeAvatar + '" alt="' + safeName + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline\';"><span style="display:none;">' + initials + '</span>'
    : '<span>' + initials + '</span>';

  const btnContent = isLoggedIn
    ? avatarImgHtml
    : '<span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">person</span>';

  let menuHtml = "";
  if (isLoggedIn) {
    const adminBadgeHtml = isSuspended
      ? '<span class="badge badge-error" style="font-size:11px;padding:2px 8px;margin-top:4px;display:inline-flex;align-items:center;gap:4px;"><span class="material-symbols-outlined" style="font-size:13px;" aria-hidden="true">block</span><span>Suspended</span></span>'
      : (isAdmin
        ? '<span class="badge badge-success" style="font-size:11px;padding:2px 8px;margin-top:4px;display:inline-flex;align-items:center;gap:4px;"><span class="material-symbols-outlined" style="font-size:13px;" aria-hidden="true">shield</span><span>' + (viewMode === "user" ? "Admin (User View)" : "Administrator") + '</span></span>'
        : '');
    const adminMenuHtml = isAdmin
      ? '<a href="admin-dashboard.html" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;color:var(--primary);" aria-hidden="true">admin_panel_settings</span><span>Admin Dashboard</span></a>' +
        '<button type="button" id="menu-toggle-user-mode" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">swap_horiz</span><span>' + (viewMode === "user" ? "Switch to Admin Mode" : "Switch to User Mode") + '</span></button>' +
        '<div class="profile-dropdown-divider"></div>'
      : '';

    menuHtml =
      '<div class="profile-dropdown-header">' +
        '<span class="profile-avatar-circle" style="overflow:hidden;">' + avatarImgHtml + '</span>' +
        '<div style="min-width:0;">' +
          '<p class="title-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + safeName + '</p>' +
          '<p class="label-sm" style="color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + safeEmail + '</p>' +
          adminBadgeHtml +
        '</div>' +
      '</div>' +
      adminMenuHtml +
      '<a href="profile.html#profile" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">person</span><span>My Profile</span></a>' +
      '<a href="profile.html#saved" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">bookmark</span><span>Saved Providers</span></a>' +
      '<a href="profile.html#appointments" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">calendar_today</span><span>My Appointments</span></a>' +
      '<a href="profile.html#reviews" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">rate_review</span><span>My Reviews</span></a>' +
      '<div class="profile-dropdown-divider"></div>' +
      '<button type="button" id="menu-open-settings" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">settings</span><span>Settings</span></button>' +
      '<button type="button" id="menu-open-help" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">help</span><span>Help &amp; Support</span></button>' +
      '<div class="profile-dropdown-divider"></div>' +
      '<button type="button" id="nav-logout-btn" role="menuitem" class="profile-dropdown-item" style="color:var(--error);"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">logout</span><span>Log out</span></button>';
  } else {
    menuHtml =
      '<a href="login.html" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">login</span><span>Log in</span></a>' +
      '<a href="signup.html" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">person_add</span><span>Create Account</span></a>' +
      '<div class="profile-dropdown-divider"></div>' +
      '<button type="button" id="menu-open-settings" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">settings</span><span>Settings</span></button>' +
      '<button type="button" id="menu-open-help" role="menuitem" class="profile-dropdown-item"><span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">help</span><span>Help &amp; Support</span></button>';
  }

  authArea.innerHTML =
    '<div class="profile-menu-wrap">' +
      '<button type="button" id="profile-menu-btn" class="profile-icon-btn' + (isAdmin ? ' admin-profile-btn' : '') + '" aria-haspopup="menu" aria-expanded="false" aria-label="Account menu" style="' + (isAdmin ? 'border:2px solid var(--primary);' : '') + '">' +
        btnContent +
      '</button>' +
      '<div id="profile-dropdown" class="profile-dropdown hidden" role="menu" aria-label="Account options">' +
        menuHtml +
      '</div>' +
    '</div>';

  const trigger = document.getElementById("profile-menu-btn");
  const menu = document.getElementById("profile-dropdown");

  function closeMenu() {
    if (!menu.classList.contains("hidden")) {
      menu.classList.add("hidden");
      trigger.setAttribute("aria-expanded", "false");
    }
  }

  trigger.addEventListener("click", function (e) {
    e.stopPropagation();
    const isOpening = menu.classList.contains("hidden");
    menu.classList.toggle("hidden", !isOpening);
    trigger.setAttribute("aria-expanded", isOpening ? "true" : "false");
    if (isOpening) {
      const firstItem = menu.querySelector('[role="menuitem"]');
      if (firstItem) firstItem.focus();
    }
  });

  menu.addEventListener("click", function (e) {
    e.stopPropagation();
  });

  menu.addEventListener("keydown", function (e) {
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
    const idx = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      closeMenu();
      trigger.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = items[(idx + 1) % items.length];
      if (next) next.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = items[(idx - 1 + items.length) % items.length];
      if (prev) prev.focus();
    }
  });

  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  const toggleUserModeBtn = document.getElementById("menu-toggle-user-mode");
  if (toggleUserModeBtn) {
    toggleUserModeBtn.addEventListener("click", function () {
      const next = getAdminViewMode() === "user" ? "admin" : "user";
      setAdminViewMode(next);
      closeMenu();
      initProfileDropdown();
    });
  }

  const settingsBtn = document.getElementById("menu-open-settings");
  if (settingsBtn) {
    settingsBtn.addEventListener("click", function () {
      closeMenu();
      if (typeof openSettingsModal === "function") openSettingsModal();
    });
  }

  const helpBtn = document.getElementById("menu-open-help");
  if (helpBtn) {
    helpBtn.addEventListener("click", function () {
      closeMenu();
      if (typeof openHelpSupportModal === "function") openHelpSupportModal();
    });
  }

  const logoutBtn = document.getElementById("nav-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      closeMenu();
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

function initSavedLanguageOnLoad() {
  if (typeof getSavedLanguage !== "function") return;
  const currentCode = getSavedLanguage();
  if (currentCode !== "en" && typeof applyTranslations === "function") {
    applyTranslations(document.body);
  }
  if (typeof startI18nObserver === "function") {
    startI18nObserver();
  }
}

function updateFloatingCompareBar() {
  const bar = document.getElementById("floating-compare-bar");
  if (bar) bar.remove();
}

function toggleProviderBookmark(providerObj, callback) {
  const pid = (providerObj && (providerObj.placeId || providerObj.id)) || "";
  if (!pid) return;
  if (typeof requireAuthenticatedUser === "function" && !requireAuthenticatedUser("saved providers")) {
    return;
  }
  if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig()) {
    const sbUser = typeof sbGetCurrentUser === "function" ? sbGetCurrentUser() : null;
    if (!sbUser) {
      if (typeof showLoginRequiredModal === "function") {
        showLoginRequiredModal("saved providers");
      }
      return;
    }
    const list = typeof getSavedProviders === "function" ? getSavedProviders() : [];
    const isSaved = list.indexOf(pid) !== -1;
    const req = isSaved && typeof sbRemoveSavedProvider === "function"
      ? sbRemoveSavedProvider(sbUser.id, pid)
      : (typeof sbSaveProvider === "function"
        ? sbSaveProvider({
            user_id: sbUser.id,
            place_id: pid,
            provider_name: (providerObj && providerObj.name) || "Healthcare Provider",
            provider_category: (providerObj && providerObj.category) || "doctors",
            city: (providerObj && providerObj.city) || (typeof getActiveCityName === "function" ? getActiveCityName() : ""),
            locality: (providerObj && providerObj.locality) || ""
          })
        : Promise.resolve({ ok: false }));
    req.then(function (res) {
      if (res && res.ok && typeof toggleSavedProvider === "function") {
        toggleSavedProvider(pid);
      }
      if (typeof callback === "function") callback(res && res.ok);
    });
    return;
  }
  if (typeof toggleSavedProvider === "function") {
    toggleSavedProvider(pid);
    if (typeof callback === "function") callback(true);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  if (typeof sbHandleAuthHashRedirect === "function") {
    sbHandleAuthHashRedirect();
  }
  applyUserPreferences();
  initMobileMenu();
  initCitySelector();
  initGlobalNavigation();
  initProfileDropdown();
  initSavedLanguageOnLoad();
  updateFloatingCompareBar();
  document.addEventListener("click", function (e) {
    const anchor = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!anchor) return;
    const href = anchor.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#") return;
    const onEmergencyPage = window.location.pathname.indexOf("emergency.html") !== -1;
    if (!onEmergencyPage && (href.indexOf("google.com/maps/dir") !== -1 || href.indexOf("maps.google.com") !== -1)) {
      if (typeof requireAuthenticatedUser === "function" && !requireAuthenticatedUser("directions to this provider")) {
        e.preventDefault();
        return;
      }
    }
    const cleanHref = href.split("?")[0].split("#")[0].replace(/^\.\//, "");
    let gatedLabel = "";
    if (cleanHref === "finder.html") gatedLabel = "Find Care";
    else if (cleanHref === "doctor.html" || cleanHref === "hospital.html" || cleanHref === "diagnostic.html") gatedLabel = "complete provider details";
    else if (cleanHref === "profile.html") gatedLabel = "My Profile";
    else if (cleanHref === "admin-dashboard.html") gatedLabel = "administrator features";
    if (gatedLabel && typeof requireAuthenticatedUser === "function" && !requireAuthenticatedUser(gatedLabel, { redirectUrl: href })) {
      e.preventDefault();
    }
  });
  if (typeof IntersectionObserver !== "undefined" && window.location.pathname.indexOf("emergency.html") === -1) {
    const sections = document.querySelectorAll("main > section:not(:first-child)");
    if (sections.length > 0) {
      const obs = new IntersectionObserver(function (entries) {
        for (let i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add("cs-in-view");
            obs.unobserve(entries[i].target);
          }
        }
      }, { threshold: 0.06, rootMargin: "0px 0px -20px 0px" });
      for (let i = 0; i < sections.length; i++) {
        sections[i].classList.add("cs-reveal");
        obs.observe(sections[i]);
      }
    }
  }
  function polishImages(root) {
    const imgs = (root || document).querySelectorAll(".provider-card-img, .hospital-card-img");
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      if (img.dataset.csPolished) continue;
      img.dataset.csPolished = "1";
      if (!img.getAttribute("loading")) img.setAttribute("loading", "lazy");
      if (!img.getAttribute("decoding")) img.setAttribute("decoding", "async");
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add("cs-img-loaded");
      } else {
        img.classList.add("cs-img-fade");
        img.addEventListener("load", function () {
          this.classList.add("cs-img-loaded");
        }, { once: true });
        img.addEventListener("error", function () {
          this.classList.add("cs-img-loaded");
        }, { once: true });
      }
    }
  }
  polishImages(document);
  if (typeof MutationObserver !== "undefined" && document.body) {
    let imgTimer = null;
    new MutationObserver(function () {
      if (imgTimer) return;
      imgTimer = setTimeout(function () {
        imgTimer = null;
        polishImages(document);
      }, 80);
    }).observe(document.body, { childList: true, subtree: true });
  }
});
