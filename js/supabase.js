const SB_SESSION_KEY = "caresphere_sb_session";

function hasSupabaseConfig() {
  return typeof SUPABASE_URL !== "undefined" &&
    typeof SUPABASE_ANON_KEY !== "undefined" &&
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL !== "PASTE_YOUR_SUPABASE_URL_HERE" &&
    SUPABASE_ANON_KEY !== "PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE" &&
    SUPABASE_ANON_KEY !== "PASTE_YOUR_SUPABASE_ANON_KEY_HERE";
}

function sbReadSession() {
  try {
    const raw = localStorage.getItem(SB_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function sbDecodeJwtExp(token) {
  try {
    if (!token || token.split(".").length !== 3) return null;
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "===".slice((base64.length + 3) % 4);
    const payload = JSON.parse(atob(padded));
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch (e) {
    return null;
  }
}

function sbIsTokenExpired(session, skewSeconds) {
  if (!session || !session.access_token) return true;
  const skew = typeof skewSeconds === "number" ? skewSeconds : 60;
  const exp = typeof session.expires_at === "number" ? session.expires_at : sbDecodeJwtExp(session.access_token);
  if (!exp) return false;
  return (Math.floor(Date.now() / 1000) + skew) >= exp;
}

function sbSaveSession(session) {
  try {
    if (session) {
      const prev = sbReadSession() || {};
      const merged = Object.assign({}, session);
      if (!merged.user && prev.user) merged.user = prev.user;
      if (!merged.refresh_token && prev.refresh_token) merged.refresh_token = prev.refresh_token;
      if (!merged.expires_at) {
        const jwtExp = sbDecodeJwtExp(merged.access_token);
        if (jwtExp) {
          merged.expires_at = jwtExp;
        } else if (merged.expires_in) {
          merged.expires_at = Math.floor(Date.now() / 1000) + Number(merged.expires_in);
        }
      }
      localStorage.setItem(SB_SESSION_KEY, JSON.stringify(merged));
    } else {
      localStorage.removeItem(SB_SESSION_KEY);
      localStorage.removeItem("caresphere_sb_profile_cache");
    }
  } catch (e) {
    return;
  }
}

function sbHeaders(withAuth) {
  const headers = {
    "apikey": SUPABASE_ANON_KEY,
    "Content-Type": "application/json"
  };
  const session = withAuth ? sbReadSession() : null;
  if (withAuth && session && session.access_token) {
    headers["Authorization"] = "Bearer " + session.access_token;
  } else if (SUPABASE_ANON_KEY.indexOf("eyJ") === 0) {
    headers["Authorization"] = "Bearer " + SUPABASE_ANON_KEY;
  }
  return headers;
}

let sbRefreshInFlight = null;

function sbNotifySessionExpired(reason) {
  try {
    window.dispatchEvent(new CustomEvent("caresphere:sessionexpired", { detail: { reason: reason || "Session expired" } }));
  } catch (e) {
    return;
  }
}

function sbRefreshSession() {
  if (sbRefreshInFlight) return sbRefreshInFlight;
  const session = sbReadSession();
  if (!session || !session.refresh_token) {
    return Promise.resolve({ ok: false, error: "No refresh token available." });
  }
  sbRefreshInFlight = (function () {
    const url = SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/token?grant_type=refresh_token";
    return fetch(url, {
      method: "POST",
      headers: sbHeaders(false),
      body: JSON.stringify({ refresh_token: session.refresh_token })
    })
      .then(function (resp) {
        return resp.json().catch(function () { return {}; }).then(function (data) {
          if (resp.ok && data && data.access_token) {
            sbSaveSession(data);
            return { ok: true, status: resp.status, data: data };
          }
          if (resp.status === 400 || resp.status === 401 || resp.status === 403) {
            sbSaveSession(null);
            sbNotifySessionExpired("Your session has expired. Please log in again.");
          }
          const msg = (data && (data.msg || data.error_description || data.message || data.error)) || "Unable to refresh session.";
          return { ok: false, status: resp.status, error: msg, data: data };
        });
      })
      .catch(function (err) {
        return { ok: false, error: (err && err.message) ? err.message : "Network error" };
      })
      .finally(function () {
        sbRefreshInFlight = null;
      });
  })();
  return sbRefreshInFlight;
}

function sbEnsureFreshSession(forceRefresh) {
  const session = sbReadSession();
  if (!session || !session.access_token) {
    return Promise.resolve({ ok: false, error: "Not logged in." });
  }
  if (!forceRefresh && !sbIsTokenExpired(session, 60)) {
    return Promise.resolve({ ok: true, session: session });
  }
  if (!session.refresh_token) {
    if (sbIsTokenExpired(session, 0)) {
      sbSaveSession(null);
      sbNotifySessionExpired("Your session has expired. Please log in again.");
    }
    return Promise.resolve({ ok: false, error: "Session expired. Please log in again." });
  }
  return sbRefreshSession().then(function (res) {
    if (res && res.ok) {
      return { ok: true, session: sbReadSession() };
    }
    return res;
  });
}

function sbRequest(path, options) {
  if (!hasSupabaseConfig()) {
    return Promise.resolve({ ok: false, error: "Supabase is not configured yet." });
  }
  const opts = options || {};
  const headersObj = opts.headers || {};
  const authHeader = headersObj["Authorization"] || headersObj["authorization"] || "";
  const session = sbReadSession();
  const isUserAuthReq = !!(
    !opts._skipAuthRetry &&
    authHeader &&
    authHeader.indexOf("Bearer ") === 0 &&
    session &&
    session.access_token &&
    authHeader === ("Bearer " + session.access_token)
  );

  function executeFetch(currentHeaders) {
    const url = SUPABASE_URL.replace(/\/$/, "") + path;
    const reqOpts = Object.assign({}, opts, { headers: currentHeaders });
    delete reqOpts._skipAuthRetry;
    return fetch(url, reqOpts)
      .then(function (resp) {
        const contentType = resp.headers.get("content-type") || "";
        const parseBody = contentType.indexOf("application/json") !== -1
          ? resp.json()
          : resp.text().then(function (t) { return t ? { message: t } : {}; });
        return parseBody.then(function (data) {
          if (!resp.ok) {
            let errMsg = (data && (data.msg || data.error_description || data.message || data.error)) || ("Request failed (" + resp.status + ")");
            if (resp.status === 429 || String(errMsg).toLowerCase().indexOf("rate limit") !== -1) {
              errMsg = "Too many authentication emails sent right now. Please wait a few minutes or continue with Google instead.";
            }
            return { ok: false, status: resp.status, error: errMsg, data: data };
          }
          return { ok: true, status: resp.status, data: data };
        });
      })
      .catch(function (err) {
        return { ok: false, error: err.message || "Network error" };
      });
  }

  const preflight = isUserAuthReq && sbIsTokenExpired(session, 60)
    ? sbEnsureFreshSession(false).then(function (fRes) {
      if (!fRes.ok) return { expiredAbort: true, res: fRes };
      const fresh = sbReadSession();
      const nextHeaders = Object.assign({}, headersObj);
      if (fresh && fresh.access_token) {
        nextHeaders["Authorization"] = "Bearer " + fresh.access_token;
      }
      return { expiredAbort: false, headers: nextHeaders };
    })
    : Promise.resolve({ expiredAbort: false, headers: headersObj });

  return preflight.then(function (prep) {
    if (prep.expiredAbort) {
      return { ok: false, status: 401, error: prep.res.error || "Session expired. Please log in again." };
    }
    return executeFetch(prep.headers).then(function (res) {
      const msgLower = String((res && res.error) || "").toLowerCase();
      const isJwtError = res && !res.ok && res.status === 401 && (
        msgLower.indexOf("jwt") !== -1 ||
        msgLower.indexOf("expired") !== -1 ||
        msgLower.indexOf("invalid") !== -1
      );
      if (isUserAuthReq && isJwtError) {
        return sbEnsureFreshSession(true).then(function (refRes) {
          if (!refRes || !refRes.ok) {
            return { ok: false, status: 401, error: (refRes && refRes.error) || "Session expired. Please log in again." };
          }
          const fresh = sbReadSession();
          const retryHeaders = Object.assign({}, prep.headers);
          if (fresh && fresh.access_token) {
            retryHeaders["Authorization"] = "Bearer " + fresh.access_token;
          }
          return executeFetch(retryHeaders);
        });
      }
      return res;
    });
  });
}

function sbSignUp(fullName, email, password) {
  const redirectUrl = new URL("login.html", window.location.href).href;
  return sbRequest("/auth/v1/signup?redirect_to=" + encodeURIComponent(redirectUrl), {
    method: "POST",
    headers: sbHeaders(false),
    body: JSON.stringify({
      email: email,
      password: password,
      data: { full_name: fullName }
    })
  }).then(function (res) {
    if (res.ok && res.data && res.data.access_token) {
      sbSaveSession(res.data);
    }
    return res;
  });
}

function sbSignIn(email, password) {
  return sbRequest("/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: sbHeaders(false),
    body: JSON.stringify({
      email: email,
      password: password
    })
  }).then(function (res) {
    if (res.ok && res.data && res.data.access_token) {
      sbSaveSession(res.data);
    }
    return res;
  });
}

function sbSignInWithGoogle(redirectPath) {
  if (!hasSupabaseConfig()) {
    return { ok: false, error: "Supabase is not configured yet in js/config.js." };
  }
  const targetPath = redirectPath || "index.html";
  const redirectUrl = targetPath.indexOf("http") === 0
    ? targetPath
    : new URL(targetPath.replace(/^\//, ""), window.location.href).href;
  window.location.href = SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(redirectUrl);
  return { ok: true };
}

function sbSignOut() {
  const session = sbReadSession();
  try {
    localStorage.removeItem("caresphere_sb_profile_cache");
    sessionStorage.removeItem("caresphere_temp_city_active");
    sessionStorage.removeItem("caresphere_view_mode");
  } catch (e) { }
  if (!session || !session.access_token || !hasSupabaseConfig()) {
    sbSaveSession(null);
    return Promise.resolve({ ok: true });
  }
  return sbRequest("/auth/v1/logout", {
    method: "POST",
    headers: sbHeaders(true)
  }).then(function () {
    sbSaveSession(null);
    return { ok: true };
  });
}

function sbRecoverPassword(email) {
  const redirectUrl = new URL("login.html", window.location.href).href;
  return sbRequest("/auth/v1/recover?redirect_to=" + encodeURIComponent(redirectUrl), {
    method: "POST",
    headers: sbHeaders(false),
    body: JSON.stringify({ email: email, redirect_to: redirectUrl })
  });
}

function sbGetCurrentUser() {
  const session = sbReadSession();
  if (!session || !session.user) return null;
  return session.user;
}

function sbCacheProfile(profile) {
  try {
    if (!profile) {
      localStorage.removeItem("caresphere_sb_profile_cache");
      return;
    }
    localStorage.setItem("caresphere_sb_profile_cache", JSON.stringify(profile));
  } catch (e) {
    return;
  }
}

function sbGetCachedProfile() {
  try {
    const raw = localStorage.getItem("caresphere_sb_profile_cache");
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function sbGetProfile(userId) {
  return sbRequest("/rest/v1/profiles?id=eq." + encodeURIComponent(userId) + "&select=*", {
    method: "GET",
    headers: sbHeaders(true)
  }).then(function (res) {
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      sbCacheProfile(res.data[0]);
      return { ok: true, profile: res.data[0] };
    }
    return { ok: false, error: res.error || "Profile not found" };
  });
}

function sbEnsureProfile(user) {
  if (!user || !user.id) return Promise.resolve({ ok: false });
  const meta = user.user_metadata || {};
  const metaName = meta.full_name || meta.name || (user.email ? user.email.split("@")[0] : "");
  const metaAvatar = meta.avatar_url || meta.picture || "";
  return sbGetProfile(user.id).then(function (pRes) {
    if (pRes.ok && pRes.profile) {
      const pr = pRes.profile;
      const patch = {};
      if (!pr.avatar_url && metaAvatar) patch.avatar_url = metaAvatar;
      if (!pr.full_name && metaName) patch.full_name = metaName;
      if (Object.keys(patch).length > 0) {
        return sbUpdateProfile(user.id, patch).then(function (uRes) {
          if (uRes && uRes.ok && Array.isArray(uRes.data) && uRes.data.length > 0) {
            return { ok: true, profile: uRes.data[0] };
          }
          return pRes;
        });
      }
      return pRes;
    }
    const headers = sbHeaders(true);
    headers["Prefer"] = "resolution=ignore-duplicates,return=representation";
    return sbRequest("/rest/v1/profiles", {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        id: user.id,
        full_name: metaName,
        email: user.email || "",
        avatar_url: metaAvatar,
        role: "user"
      })
    }).then(function (insRes) {
      if (insRes.ok && Array.isArray(insRes.data) && insRes.data.length > 0) {
        sbCacheProfile(insRes.data[0]);
        return { ok: true, profile: insRes.data[0] };
      }
      return { ok: false, error: insRes.error || "Profile backfill unavailable" };
    });
  });
}

function sbUpdateProfile(userId, fields) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/profiles?id=eq." + encodeURIComponent(userId), {
    method: "PATCH",
    headers: headers,
    body: JSON.stringify(fields)
  }).then(function (res) {
    if (res && res.ok && Array.isArray(res.data) && res.data.length > 0) {
      sbCacheProfile(res.data[0]);
    }
    return res;
  });
}

const sbPublicGetCache = {};
const sbPublicInFlight = {};

function sbCachedPublicGet(cacheKey, ttlMs, fetcher) {
  const now = Date.now();
  const cached = sbPublicGetCache[cacheKey];
  if (cached && (now - cached.ts) < ttlMs) {
    return Promise.resolve(cached.res);
  }
  if (sbPublicInFlight[cacheKey]) {
    return sbPublicInFlight[cacheKey];
  }
  sbPublicInFlight[cacheKey] = fetcher()
    .then(function (res) {
      if (res && res.ok) {
        sbPublicGetCache[cacheKey] = { ts: Date.now(), res: res };
      }
      return res;
    })
    .finally(function () {
      delete sbPublicInFlight[cacheKey];
    });
  return sbPublicInFlight[cacheKey];
}

function sbInvalidatePublicCache(prefix) {
  const keys = Object.keys(sbPublicGetCache);
  for (let i = 0; i < keys.length; i++) {
    if (!prefix || keys[i].indexOf(prefix) === 0) {
      delete sbPublicGetCache[keys[i]];
    }
  }
}

function sbFetchReviews(placeId) {
  return sbCachedPublicGet("rev:" + placeId, 30000, function () {
    return sbRequest("/rest/v1/caresphere_reviews?place_id=eq." + encodeURIComponent(placeId) + "&status=eq.published&order=created_at.desc", {
      method: "GET",
      headers: sbHeaders(false)
    });
  });
}

function sbSubmitReview(reviewRow) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/caresphere_reviews", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(reviewRow)
  }).then(function (res) {
    if (res && res.ok) sbInvalidatePublicCache("rev:");
    return res;
  });
}

function sbFetchSavedProviders(userId) {
  return sbRequest("/rest/v1/saved_providers?user_id=eq." + encodeURIComponent(userId) + "&order=created_at.desc", {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbSaveProvider(row) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/saved_providers", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(row)
  });
}

function sbRemoveSavedProvider(userId, placeId) {
  return sbRequest("/rest/v1/saved_providers?user_id=eq." + encodeURIComponent(userId) + "&place_id=eq." + encodeURIComponent(placeId), {
    method: "DELETE",
    headers: sbHeaders(true)
  });
}

function sbFetchAppointments(userId) {
  return sbRequest("/rest/v1/appointment_requests?user_id=eq." + encodeURIComponent(userId) + "&order=created_at.desc", {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbCreateAppointment(row) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/appointment_requests", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(row)
  });
}

function sbCancelAppointment(appointmentId) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/appointment_requests?id=eq." + encodeURIComponent(appointmentId), {
    method: "PATCH",
    headers: headers,
    body: JSON.stringify({ status: "Cancelled" })
  });
}

function sbSubmitReport(row) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/reported_concerns", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(row)
  });
}

function sbFetchEnrichment(placeId) {
  return sbCachedPublicGet("enr:" + placeId, 30000, function () {
    return sbRequest("/rest/v1/providers_enrichment?place_id=eq." + encodeURIComponent(placeId) + "&select=*", {
      method: "GET",
      headers: sbHeaders(false)
    }).then(function (res) {
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        return { ok: true, enrichment: res.data[0] };
      }
      return { ok: true, enrichment: null };
    });
  });
}

function sbAdminFetchTable(tableName, orderBy) {
  const order = orderBy || "created_at.desc";
  return sbRequest("/rest/v1/" + tableName + "?select=*&order=" + encodeURIComponent(order), {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbAdminUpsertEnrichment(row) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "resolution=merge-duplicates,return=representation";
  return sbRequest("/rest/v1/providers_enrichment", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(row)
  }).then(function (res) {
    if (res && res.ok) sbInvalidatePublicCache("enr:");
    return res;
  });
}

function sbAdminPatchRow(tableName, id, patchObj) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/" + tableName + "?id=eq." + encodeURIComponent(id), {
    method: "PATCH",
    headers: headers,
    body: JSON.stringify(patchObj)
  }).then(function (res) {
    if (res && res.ok && tableName === "caresphere_reviews") sbInvalidatePublicCache("rev:");
    return res;
  });
}

function sbResendConfirmation(email) {
  const redirectUrl = new URL("login.html", window.location.href).href;
  return sbRequest("/auth/v1/resend?redirect_to=" + encodeURIComponent(redirectUrl), {
    method: "POST",
    headers: sbHeaders(false),
    body: JSON.stringify({
      type: "signup",
      email: email
    })
  });
}

function sbUpdatePassword(newPassword) {
  return sbRequest("/auth/v1/user", {
    method: "PUT",
    headers: sbHeaders(true),
    body: JSON.stringify({
      password: newPassword
    })
  });
}

function sbFetchPractitionersByPlace(placeId) {
  return sbRequest("/rest/v1/practitioners?place_id=eq." + encodeURIComponent(placeId) + "&select=*&order=created_at.asc", {
    method: "GET",
    headers: sbHeaders(false)
  });
}

function sbAdminFetchPractitioners() {
  return sbRequest("/rest/v1/practitioners?select=*&order=updated_at.desc", {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbAdminFetchAuditLogs() {
  return sbRequest("/rest/v1/verification_audit_logs?select=*&order=created_at.desc&limit=30", {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbUpdateReview(reviewId, fields) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/caresphere_reviews?id=eq." + encodeURIComponent(reviewId), {
    method: "PATCH",
    headers: headers,
    body: JSON.stringify(fields)
  }).then(function (res) {
    if (res && res.ok) sbInvalidatePublicCache("rev:");
    return res;
  });
}

function sbDeleteReview(reviewId) {
  return sbRequest("/rest/v1/caresphere_reviews?id=eq." + encodeURIComponent(reviewId), {
    method: "DELETE",
    headers: sbHeaders(true)
  }).then(function (res) {
    if (res && res.ok) sbInvalidatePublicCache("rev:");
    return res;
  });
}

function sbFetchUserReviews(userId) {
  return sbRequest("/rest/v1/caresphere_reviews?user_id=eq." + encodeURIComponent(userId) + "&order=created_at.desc", {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbFetchUserReports(userId) {
  return sbRequest("/rest/v1/reported_concerns?user_id=eq." + encodeURIComponent(userId) + "&order=created_at.desc", {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbFetchDiagnosticPrices(placeId) {
  return sbRequest("/rest/v1/diagnostic_test_prices?place_id=eq." + encodeURIComponent(placeId) + "&order=test_name.asc", {
    method: "GET",
    headers: sbHeaders(false)
  });
}

function sbAdminCreatePractitioner(row) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/practitioners", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(row)
  });
}

function sbAdminLogActivity(action, targetTable, targetId, details) {
  return sbRequest("/rest/v1/rpc/admin_log_action", {
    method: "POST",
    headers: sbHeaders(true),
    body: JSON.stringify({
      p_action: action || "",
      p_target_table: targetTable || "",
      p_target_id: targetId || "",
      p_details: details || ""
    })
  }).then(function (rpcRes) {
    if (rpcRes && rpcRes.ok) return rpcRes;
    const user = sbGetCurrentUser();
    return sbRequest("/rest/v1/admin_activity_logs", {
      method: "POST",
      headers: sbHeaders(true),
      body: JSON.stringify({
        admin_id: user ? user.id : null,
        action: action || "",
        target_table: targetTable || "",
        target_id: targetId || "",
        details: details || ""
      })
    });
  });
}

function sbAdminSetUserStatus(userId, status) {
  return sbRequest("/rest/v1/rpc/admin_set_user_status", {
    method: "POST",
    headers: sbHeaders(true),
    body: JSON.stringify({
      p_user_id: userId,
      p_status: status
    })
  });
}

function sbReauthenticate(password) {
  const user = sbGetCurrentUser();
  if (!user || !user.email || !password) {
    return Promise.resolve({ ok: false, error: "Password is required." });
  }
  return sbRequest("/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: sbHeaders(false),
    body: JSON.stringify({ email: user.email, password: password })
  }).then(function (res) {
    if (res.ok && res.data && res.data.access_token) {
      sbSaveSession(res.data);
      return { ok: true };
    }
    return { ok: false, error: (res && res.error) ? res.error : "Reauthentication failed." };
  });
}

function sbAdminFetchActivityLogs() {
  return sbRequest("/rest/v1/admin_activity_logs?select=*&order=created_at.desc&limit=50", {
    method: "GET",
    headers: sbHeaders(true)
  });
}

function sbFetchAuditLogs() {
  return sbAdminFetchAuditLogs();
}

function sbHandleAuthHashRedirect() {
  try {
    const hash = window.location.hash || "";
    if (!hash || hash.indexOf("access_token=") === -1) return null;
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const type = params.get("type") || "";
    const expiresIn = params.get("expires_in");
    if (!accessToken) return null;
    sbSaveSession({
      access_token: accessToken,
      refresh_token: refreshToken || "",
      expires_in: expiresIn ? Number(expiresIn) : 3600,
      token_type: "bearer",
      user: null
    });
    sbRequest("/auth/v1/user", {
      method: "GET",
      headers: sbHeaders(true)
    }).then(function (uRes) {
      if (uRes.ok && uRes.data) {
        const cur = sbReadSession() || {};
        cur.user = uRes.data;
        sbSaveSession(cur);
        sbEnsureProfile(uRes.data);
        if (typeof initProfileDropdown === "function") initProfileDropdown();
      }
    });
    return { type: type, accessToken: accessToken };
  } catch (e) {
    return null;
  }
}

function sbAdminUpdatePractitionerVerification(practitionerId, patchObj, auditObj) {
  const headers = sbHeaders(true);
  headers["Prefer"] = "return=representation";
  return sbRequest("/rest/v1/practitioners?id=eq." + encodeURIComponent(practitionerId), {
    method: "PATCH",
    headers: headers,
    body: JSON.stringify(patchObj)
  }).then(function (res) {
    if (!res.ok || !auditObj) return res;
    return sbRequest("/rest/v1/verification_audit_logs", {
      method: "POST",
      headers: headers,
      body: JSON.stringify(auditObj)
    }).then(function () {
      return res;
    });
  });
}
