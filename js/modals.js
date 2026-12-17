function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getModalPlaceId() {
  try {
    const p = new URLSearchParams(window.location.search);
    return p.get("id") || window.location.pathname.split("/").pop() || "general";
  } catch (e) {
    return "general";
  }
}

function createModalShell(id, labelId) {
  let existing = document.getElementById(id);
  if (existing) {
    existing.remove();
  }
  const overlay = document.createElement("div");
  overlay.id = id;
  overlay.className = "modal-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", labelId);
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) {
      overlay.remove();
    }
  });
  return overlay;
}

function attachEscapeClose(overlay) {
  function onKeyDown(e) {
    if (e.key === "Escape") {
      overlay.remove();
      document.removeEventListener("keydown", onKeyDown);
    }
  }
  document.addEventListener("keydown", onKeyDown);
}

function isAuthenticatedUser() {
  return typeof hasSupabaseConfig === "function" &&
    hasSupabaseConfig() &&
    typeof sbGetCurrentUser === "function" &&
    !!sbGetCurrentUser();
}

function isSuspendedAccount() {
  if (typeof sbGetCachedProfile !== "function") return false;
  const pr = sbGetCachedProfile();
  return !!(pr && pr.status === "suspended");
}

function getSafeLoginRedirect(targetUrl) {
  const raw = String(targetUrl || "").trim();
  const fallback = (window.location.pathname.split("/").pop() || "index.html") + window.location.search;
  const candidate = raw || fallback;
  if (!candidate || candidate.indexOf("://") !== -1 || candidate.indexOf("//") === 0 || /^javascript:/i.test(candidate) || /^data:/i.test(candidate)) {
    return "index.html";
  }
  const clean = candidate.replace(/^\/+/, "");
  if (!/^[a-zA-Z0-9_-]+\.html([?#].*)?$/.test(clean) || clean.indexOf("login.html") === 0 || clean.indexOf("signup.html") === 0) {
    return "index.html";
  }
  return clean;
}

function showLoginRequiredModal(featureName, options) {
  const opts = options || {};
  const label = featureName || "this feature";
  const redirectTarget = getSafeLoginRedirect(opts.redirectUrl);
  const loginHref = "login.html?redirect=" + encodeURIComponent(redirectTarget);
  const backUrl = opts.backUrl ? getSafeLoginRedirect(opts.backUrl) : "index.html";
  const isBlocking = !!opts.blocking;

  const existing = document.getElementById("login-required-modal");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "login-required-modal";
  overlay.className = "modal-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "login-required-title");

  overlay.innerHTML =
    '<div class="modal-box" style="max-width:440px;">' +
      '<div class="modal-header">' +
        '<div class="flex-row" style="gap:10px;">' +
          '<span class="icon-circle" style="width:38px;height:38px;background:var(--soft-mint);color:var(--primary);"><span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">lock</span></span>' +
          '<div>' +
            '<h2 id="login-required-title" class="headline-sm">Login Required</h2>' +
            '<p class="body-sm">Sign in to your CareSphere account to continue.</p>' +
          '</div>' +
        '</div>' +
        (isBlocking ? '' : '<button type="button" id="close-login-req-modal" class="close-circle" aria-label="Close login required modal"><span class="material-symbols-outlined">close</span></button>') +
      '</div>' +
      '<div class="modal-body" style="gap:14px;">' +
        '<p class="body-md">You are browsing as a guest. Please log in or create a free account to access <strong>' + escapeHtmlText(label) + '</strong>.</p>' +
        '<div class="alert-banner alert-info" style="margin-bottom:0;">Emergency care guidance and emergency hospital directions remain available without signing in.</div>' +
      '</div>' +
      '<div class="modal-footer" style="padding:14px 20px 18px;border-top:1px solid var(--border-light);display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;">' +
        (isBlocking
          ? '<a href="' + escapeHtmlText(backUrl) + '" class="btn btn-outline">Back</a>'
          : '<button type="button" id="cancel-login-req-modal" class="btn btn-outline">Continue Browsing</button>') +
        '<a href="signup.html" class="btn btn-soft">Create Account</a>' +
        '<a href="' + escapeHtmlText(loginHref) + '" class="btn btn-primary">Log in</a>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  if (!isBlocking) {
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) overlay.remove();
    });
    const closeBtn = document.getElementById("close-login-req-modal");
    const cancelBtn = document.getElementById("cancel-login-req-modal");
    if (closeBtn) closeBtn.addEventListener("click", function () { overlay.remove(); });
    if (cancelBtn) cancelBtn.addEventListener("click", function () { overlay.remove(); });
    attachEscapeClose(overlay);
  }
}

function showAccountSuspendedModal(actionName) {
  const existing = document.getElementById("account-suspended-modal");
  if (existing) existing.remove();

  const overlay = createModalShell("account-suspended-modal", "suspended-modal-title");
  overlay.innerHTML =
    '<div class="modal-box" style="max-width:440px;">' +
      '<div class="modal-header">' +
        '<div class="flex-row" style="gap:10px;">' +
          '<span class="icon-circle" style="width:38px;height:38px;background:rgba(198,40,40,0.12);color:var(--error);"><span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">block</span></span>' +
          '<div>' +
            '<h2 id="suspended-modal-title" class="headline-sm">Account Restricted</h2>' +
            '<p class="body-sm">Your CareSphere account is currently suspended.</p>' +
          '</div>' +
        '</div>' +
        '<button type="button" id="close-suspended-modal" class="close-circle" aria-label="Close restriction modal"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div class="modal-body" style="gap:12px;">' +
        '<p class="body-md">Protected actions including <strong>' + escapeHtmlText(actionName || "this feature") + '</strong> are disabled while your account is suspended. Please contact CareSphere support if you believe this is an error.</p>' +
      '</div>' +
      '<div class="modal-footer" style="padding:14px 20px 18px;border-top:1px solid var(--border-light);display:flex;gap:10px;justify-content:flex-end;">' +
        '<button type="button" id="suspended-signout-btn" class="btn btn-outline">Log out</button>' +
        '<button type="button" id="suspended-ok-btn" class="btn btn-primary">Understood</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);
  document.getElementById("close-suspended-modal").addEventListener("click", function () { overlay.remove(); });
  document.getElementById("suspended-ok-btn").addEventListener("click", function () { overlay.remove(); });
  document.getElementById("suspended-signout-btn").addEventListener("click", function () {
    if (typeof sbSignOut === "function") {
      sbSignOut().then(function () { window.location.href = "index.html"; });
    } else {
      window.location.href = "index.html";
    }
  });
}

function requireAuthenticatedUser(featureName, options) {
  if (!isAuthenticatedUser()) {
    showLoginRequiredModal(featureName, options);
    return false;
  }
  if (isSuspendedAccount()) {
    showAccountSuspendedModal(featureName);
    return false;
  }
  return true;
}

function openReviewModal(providerName, providerSub, optionsOrCb) {
  if (!requireAuthenticatedUser("review submissions")) return;
  const name = providerName || "Healthcare Provider";
  const sub = providerSub || "Healthcare Provider";
  const opts = (typeof optionsOrCb === "object" && optionsOrCb !== null) ? optionsOrCb : {};
  const onDoneCb = typeof optionsOrCb === "function" ? optionsOrCb : (opts.onSubmitted || null);
  const placeId = opts.placeId || getModalPlaceId();
  const providerCategory = opts.category || "doctors";
  const currentUser = (typeof sbGetCurrentUser === "function") ? sbGetCurrentUser() : null;
  const overlay = createModalShell("reusable-review-modal", "review-modal-title");
  const isHosp = providerCategory === "hospitals";
  const subRatingFields = isHosp
    ? [
        { id: "rev-staff", label: "Staff behaviour" },
        { id: "rev-clean", label: "Cleanliness" },
        { id: "rev-fac", label: "Facilities" },
        { id: "rev-wait", label: "Waiting time" },
        { id: "rev-price", label: "Affordability" }
      ]
    : [
        { id: "rev-staff", label: "Behaviour" },
        { id: "rev-clean", label: "Communication" },
        { id: "rev-fac", label: "Consultation experience" },
        { id: "rev-wait", label: "Waiting time" },
        { id: "rev-price", label: "Value for money" }
      ];
  const subRatingHtml = subRatingFields.map(function (f) {
    return '<label class="flex-between body-sm"><span>' + f.label + '</span><select id="' + f.id + '" class="select-field" style="width:auto;min-height:36px;padding:4px 10px;"><option value="5">5 / 5</option><option value="4" selected>4 / 5</option><option value="3">3 / 5</option><option value="2">2 / 5</option><option value="1">1 / 5</option></select></label>';
  }).join("");

  overlay.innerHTML =
    '<div class="modal-box">' +
      '<div class="modal-header">' +
        '<div>' +
          '<h2 id="review-modal-title" class="headline-sm">Write a Review</h2>' +
          '<p class="body-sm">Share your experience to help other patients make informed choices.</p>' +
        '</div>' +
        '<button type="button" id="close-rev-modal" class="close-circle" aria-label="Close review modal"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div id="rev-form-wrap" class="modal-body">' +
        '<div class="card-mint" style="padding:14px;">' +
          '<p class="title-md">' + name + '</p>' +
          '<p class="body-sm">' + sub + '</p>' +
        '</div>' +
        '<form id="reusable-review-form" class="form-stack" novalidate>' +
          '<div class="form-group">' +
            '<span class="form-label">Overall satisfaction</span>' +
            '<div class="flex-row">' +
              '<button type="button" data-star="1" class="star-btn" aria-label="1 star"><span class="material-symbols-outlined">star</span></button>' +
              '<button type="button" data-star="2" class="star-btn" aria-label="2 stars"><span class="material-symbols-outlined">star</span></button>' +
              '<button type="button" data-star="3" class="star-btn" aria-label="3 stars"><span class="material-symbols-outlined">star</span></button>' +
              '<button type="button" data-star="4" class="star-btn" aria-label="4 stars"><span class="material-symbols-outlined">star</span></button>' +
              '<button type="button" data-star="5" class="star-btn" aria-label="5 stars"><span class="material-symbols-outlined">star</span></button>' +
              '<span id="rev-star-label" class="label-md" style="color:var(--text-muted);">Select a rating</span>' +
            '</div>' +
            '<span id="rev-star-err" class="field-error hidden">Please select an overall star rating.</span>' +
          '</div>' +
          '<div class="card" style="padding:14px;box-shadow:none;">' +
            '<p class="label-md mb-md">Category ratings (optional)</p>' +
            '<div class="grid-2" style="gap:10px;">' + subRatingHtml + '</div>' +
            '<label class="form-group mt-md"><span class="form-label">' + (isHosp ? 'Patient-reported treatment / visit cost in ₹ (optional, not official price)' : 'Patient-reported consultation fee in ₹ (optional, not official fee)') + '</span><input id="rev-reported-fee" type="number" min="0" max="500000" placeholder="e.g. 500" class="input-field"></label>' +
          '</div>' +
          '<div class="form-group">' +
            '<div class="flex-between">' +
              '<label for="rev-textarea" class="form-label">Your feedback</label>' +
              '<span id="rev-char-count" class="label-sm tabular-nums" style="color:var(--text-muted);">0 / 500</span>' +
            '</div>' +
            '<textarea id="rev-textarea" maxlength="500" class="textarea-field" placeholder="Describe cleanliness, waiting time, communication, or billing clarity..."></textarea>' +
            '<span id="rev-text-err" class="field-error hidden">Please write at least 15 characters about your visit.</span>' +
          '</div>' +
          '<div class="alert-banner alert-warning" style="margin-bottom:0;">Please do not include sensitive personal or medical information (phone numbers, Aadhaar, or diagnoses).</div>' +
          '<div class="modal-footer" style="padding:14px 0 0;border-top:1px solid var(--border-light);">' +
            '<button type="button" id="cancel-rev-modal" class="btn btn-outline">Cancel</button>' +
            '<button type="submit" class="btn btn-primary">Submit Review</button>' +
          '</div>' +
        '</form>' +
      '</div>' +
      '<div id="rev-success-wrap" class="modal-body hidden" style="text-align:center;align-items:center;padding:32px 24px;">' +
        '<span class="icon-circle" style="background:var(--soft-mint);color:var(--success);"><span class="material-symbols-outlined">check_circle</span></span>' +
        '<h3 class="headline-sm">Thank you for sharing your review</h3>' +
        '<p class="body-md">Your simulated review has been recorded for demonstration. No sensitive data was stored externally.</p>' +
        '<div class="flex-row" style="justify-content:center;">' +
          '<a href="profile.html#reviews" class="btn btn-primary">View in My Reviews</a>' +
          '<button type="button" id="done-rev-modal" class="btn btn-outline">Done</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);

  let rating = 0;
  const labels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
  const starBtns = overlay.querySelectorAll(".star-btn");
  const starLabel = overlay.querySelector("#rev-star-label");

  for (let i = 0; i < starBtns.length; i++) {
    starBtns[i].addEventListener("click", function () {
      rating = Number(this.getAttribute("data-star"));
      for (let j = 0; j < starBtns.length; j++) {
        const val = Number(starBtns[j].getAttribute("data-star"));
        if (val <= rating) {
          starBtns[j].classList.add("active");
        } else {
          starBtns[j].classList.remove("active");
        }
      }
      starLabel.textContent = labels[rating] + " (" + rating + "/5)";
      overlay.querySelector("#rev-star-err").classList.add("hidden");
    });
  }

  const textarea = overlay.querySelector("#rev-textarea");
  const counter = overlay.querySelector("#rev-char-count");
  textarea.addEventListener("input", function () {
    counter.textContent = textarea.value.length + " / 500";
  });

  overlay.querySelector("#close-rev-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#cancel-rev-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#done-rev-modal").addEventListener("click", function () { overlay.remove(); });

  overlay.querySelector("#reusable-review-form").addEventListener("submit", function (e) {
    e.preventDefault();
    let valid = true;
    if (rating === 0) {
      overlay.querySelector("#rev-star-err").classList.remove("hidden");
      valid = false;
    }
    if (textarea.value.trim().length < 15) {
      overlay.querySelector("#rev-text-err").classList.remove("hidden");
      valid = false;
    } else {
      overlay.querySelector("#rev-text-err").classList.add("hidden");
    }
    if (!valid) return;

    if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig()) {
      if (!currentUser || typeof sbSubmitReview !== "function") {
        const errEl = overlay.querySelector("#rev-text-err");
        errEl.innerHTML = 'Please <a href="login.html?redirect=' + encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search) + '" style="color:var(--primary);text-decoration:underline;">log in</a> to submit a review.';
        errEl.classList.remove("hidden");
        return;
      }
      const submitBtn = overlay.querySelector('#reusable-review-form button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";
      }
      const authorName = (currentUser.user_metadata && currentUser.user_metadata.full_name)
        ? currentUser.user_metadata.full_name
        : (currentUser.email ? currentUser.email.split("@")[0] : "CareSphere User");
      const repFeeEl = overlay.querySelector("#rev-reported-fee");
      const repFeeVal = (repFeeEl && repFeeEl.value.trim()) ? Number(repFeeEl.value.trim()) : null;
      const reviewBody = repFeeVal && repFeeVal > 0
        ? textarea.value.trim() + " [Patient-reported cost: ₹" + repFeeVal + "]"
        : textarea.value.trim();
      sbSubmitReview({
        place_id: placeId,
        provider_name: name,
        provider_category: providerCategory,
        user_id: currentUser.id,
        author_name: authorName,
        overall_rating: rating,
        cleanliness_rating: Number((overlay.querySelector("#rev-clean") || {}).value || 4),
        staff_rating: Number((overlay.querySelector("#rev-staff") || {}).value || 4),
        wait_time_rating: Number((overlay.querySelector("#rev-wait") || {}).value || 3),
        pricing_rating: Number((overlay.querySelector("#rev-price") || {}).value || 4),
        review_text: reviewBody,
        status: "pending"
      }).then(function (res) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Submit Review";
        }
        if (!res.ok) {
          const errEl = overlay.querySelector("#rev-text-err");
          errEl.textContent = res.error || "Could not submit review.";
          errEl.classList.remove("hidden");
          return;
        }
        const msgEl = overlay.querySelector("#rev-success-wrap p.body-md");
        if (msgEl) {
          msgEl.textContent = "Your review has been submitted for moderation and will appear publicly once approved.";
        }
        overlay.querySelector("#rev-form-wrap").classList.add("hidden");
        overlay.querySelector("#rev-success-wrap").classList.remove("hidden");
        if (onDoneCb) onDoneCb(res.data);
      });
      return;
    }

    overlay.querySelector("#rev-form-wrap").classList.add("hidden");
    overlay.querySelector("#rev-success-wrap").classList.remove("hidden");
  });
}

function openEditReviewModal(reviewObj, onUpdated) {
  if (!requireAuthenticatedUser("editing your review")) return;
  if (!reviewObj || !reviewObj.id) return;
  const overlay = createModalShell("reusable-edit-review-modal", "edit-review-modal-title");
  let rating = Number(reviewObj.overall_rating || 5);
  overlay.innerHTML =
    '<div class="modal-box">' +
      '<div class="modal-header">' +
        '<div><h2 id="edit-review-modal-title" class="headline-sm">Edit Your Review</h2><p class="body-sm">' + escapeHtmlText(reviewObj.provider_name || "Healthcare Provider") + '</p></div>' +
        '<button type="button" id="close-edit-rev-modal" class="close-circle" aria-label="Close edit review modal"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<form id="edit-review-form" class="modal-body" novalidate>' +
        '<div class="form-group">' +
          '<span class="form-label">Rating</span>' +
          '<div class="flex-row" style="gap:6px;">' +
            [1, 2, 3, 4, 5].map(function (n) {
              return '<button type="button" data-star="' + n + '" class="star-btn' + (n <= rating ? ' active' : '') + '" aria-label="Rate ' + n + ' stars"><span class="material-symbols-outlined">star</span></button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<label class="form-group">' +
          '<span class="form-label">Review text</span>' +
          '<textarea id="edit-rev-textarea" class="textarea-field" maxlength="500">' + escapeHtmlText(reviewObj.review_text || "") + '</textarea>' +
          '<span id="edit-rev-err" class="field-error hidden">Please enter at least 15 characters.</span>' +
        '</label>' +
        '<div class="modal-footer" style="padding:14px 0 0;border-top:1px solid var(--border-light);">' +
          '<button type="button" id="cancel-edit-rev-modal" class="btn btn-outline">Cancel</button>' +
          '<button type="submit" class="btn btn-primary">Save Changes</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  document.body.appendChild(overlay);
  attachEscapeClose(overlay);
  overlay.querySelector("#close-edit-rev-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#cancel-edit-rev-modal").addEventListener("click", function () { overlay.remove(); });
  const stars = overlay.querySelectorAll(".star-btn");
  for (let i = 0; i < stars.length; i++) {
    stars[i].addEventListener("click", function () {
      rating = Number(this.getAttribute("data-star"));
      for (let j = 0; j < stars.length; j++) {
        stars[j].classList.toggle("active", Number(stars[j].getAttribute("data-star")) <= rating);
      }
    });
  }
  overlay.querySelector("#edit-review-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const txt = overlay.querySelector("#edit-rev-textarea").value.trim();
    const errEl = overlay.querySelector("#edit-rev-err");
    if (txt.length < 15) {
      errEl.classList.remove("hidden");
      return;
    }
    errEl.classList.add("hidden");
    if (typeof sbUpdateReview === "function") {
      sbUpdateReview(reviewObj.id, { overall_rating: rating, review_text: txt }).then(function (res) {
        if (!res.ok) {
          errEl.textContent = res.error || "Could not update review.";
          errEl.classList.remove("hidden");
          return;
        }
        overlay.remove();
        if (onUpdated) onUpdated();
      });
    }
  });
}

function openAppointmentModal(providerName, providerSub, feeLabel, opts) {
  if (!requireAuthenticatedUser("appointment requests")) return;
  const name = providerName || "CareSphere Provider";
  const sub = providerSub || "Healthcare Consultation";
  const fee = feeLabel || "Information unavailable";
  const providerPlaceId = (opts && opts.placeId) ? opts.placeId : getModalPlaceId();
  const providerCategory = (opts && opts.category) ? opts.category : "healthcare";
  const now = new Date();
  const todayStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  const tmr = new Date(now.getTime() + 86400000);
  const tmrStr = tmr.getFullYear() + "-" + String(tmr.getMonth() + 1).padStart(2, "0") + "-" + String(tmr.getDate()).padStart(2, "0");
  const overlay = createModalShell("reusable-appt-modal", "appt-modal-title");
  overlay.innerHTML =
    '<div class="modal-box">' +
      '<div class="modal-header" style="flex-direction:column;align-items:stretch;">' +
        '<div class="flex-between">' +
          '<div>' +
            '<h2 id="appt-modal-title" class="headline-sm">Request Appointment</h2>' +
            '<p id="appt-step-caption" class="label-sm" style="color:var(--text-muted);">Step 1 of 5 · Provider information</p>' +
          '</div>' +
          '<button type="button" id="close-appt-modal" class="close-circle" aria-label="Close appointment dialog"><span class="material-symbols-outlined">close</span></button>' +
        '</div>' +
        '<div class="step-progress">' +
          '<div class="step-bar active"></div><div class="step-bar"></div><div class="step-bar"></div><div class="step-bar"></div><div class="step-bar"></div>' +
        '</div>' +
      '</div>' +
      '<div id="appt-step-1" class="modal-body">' +
        '<div class="card" style="padding:14px;box-shadow:none;">' +
          '<h3 class="title-lg">' + name + '</h3>' +
          '<p class="body-sm">' + sub + '</p>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="card-cream" style="padding:14px;"><span class="label-sm">Fee / Base</span><p class="title-lg tabular-nums">' + fee + '</p></div>' +
          '<div class="card-mint" style="padding:14px;"><span class="label-sm">Hours</span><p class="title-lg">10:00 AM – 7:00 PM</p></div>' +
        '</div>' +
        '<p class="body-sm">Submit an appointment request. Status remains Requested until confirmed by the provider.</p>' +
      '</div>' +
      '<div id="appt-step-2" class="modal-body hidden">' +
        '<label class="form-group"><span class="form-label">Preferred date</span><input id="appt-date" type="date" min="' + todayStr + '" value="' + tmrStr + '" class="input-field"></label>' +
        '<span id="appt-date-err" class="body-sm hidden" style="color:var(--error);">Please select today or a future date.</span>' +
        '<div class="form-group">' +
          '<span class="form-label">Available demonstration slots</span>' +
          '<div class="grid-2">' +
            '<button type="button" data-slot="10:30 AM" class="btn btn-soft btn-rect appt-slot-btn">10:30 AM</button>' +
            '<button type="button" data-slot="11:45 AM" class="btn btn-outline btn-rect appt-slot-btn">11:45 AM</button>' +
            '<button type="button" data-slot="4:30 PM" class="btn btn-outline btn-rect appt-slot-btn">4:30 PM</button>' +
            '<button type="button" data-slot="5:15 PM" class="btn btn-outline btn-rect appt-slot-btn">5:15 PM</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="appt-step-3" class="modal-body hidden">' +
        '<label class="form-group"><span class="form-label">Display name (for demo request)</span><input id="appt-name" type="text" placeholder="e.g. Aarav Kulkarni" class="input-field"><span id="appt-name-err" class="field-error hidden">Please enter a name for the demonstration request.</span></label>' +
        '<label class="form-group"><span class="form-label">Phone number (10 digits, not stored)</span><input id="appt-phone" type="tel" maxlength="10" placeholder="e.g. 9800000000" class="input-field"><span id="appt-phone-err" class="field-error hidden">Please enter a valid 10-digit number.</span></label>' +
        '<label class="form-group"><span class="form-label">Visit type (optional, avoid sensitive details)</span><input id="appt-reason" type="text" placeholder="e.g. General check-up" class="input-field"></label>' +
      '</div>' +
      '<div id="appt-step-4" class="modal-body hidden">' +
        '<div class="card" style="box-shadow:none;">' +
          '<div class="flex-between body-sm"><span>Provider</span><strong id="appt-rev-prov">' + name + '</strong></div>' +
          '<div class="flex-between body-sm mt-sm"><span>Date &amp; Slot</span><strong id="appt-rev-dt">2025-12-12 · 10:30 AM</strong></div>' +
          '<div class="flex-between body-sm mt-sm"><span>Visitor</span><strong id="appt-rev-name">—</strong></div>' +
        '</div>' +
        '<div class="alert-banner alert-warning" style="margin-bottom:0;">Submitting creates a simulated request only. No real clinic booking or SMS is triggered.</div>' +
      '</div>' +
      '<div id="appt-step-5" class="modal-body hidden" style="text-align:center;align-items:center;padding:32px 24px;">' +
        '<span class="icon-circle" style="background:var(--soft-mint);color:var(--success);"><span class="material-symbols-outlined">event_available</span></span>' +
        '<h3 class="headline-sm">Simulated Request Prepared</h3>' +
        '<p id="appt-ref-out" class="label-md tabular-nums" style="color:var(--primary);">Reference: #CS-APT-419</p>' +
        '<p class="body-md">This is a simulated appointment request, not a confirmed medical booking. Please contact the clinic directly for real consultations.</p>' +
        '<div class="flex-row" style="justify-content:center;">' +
          '<a href="profile.html#appointments" class="btn btn-primary">View in My Appointments</a>' +
          '<button type="button" id="done-appt-modal" class="btn btn-outline">Close</button>' +
        '</div>' +
      '</div>' +
      '<div id="appt-modal-footer" class="modal-footer">' +
        '<button type="button" id="appt-back-btn" class="btn btn-outline hidden">Back</button>' +
        '<button type="button" id="appt-next-btn" class="btn btn-primary" style="margin-left:auto;">Continue</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);

  let step = 1;
  let selectedSlot = "10:30 AM";
  const captions = [
    "",
    "Step 1 of 5 · Provider information",
    "Step 2 of 5 · Select date and time slot",
    "Step 3 of 5 · Demonstration contact details",
    "Step 4 of 5 · Review and submit request",
    "Step 5 of 5 · Request confirmation"
  ];

  const slotBtns = overlay.querySelectorAll(".appt-slot-btn");
  for (let i = 0; i < slotBtns.length; i++) {
    slotBtns[i].addEventListener("click", function () {
      selectedSlot = this.getAttribute("data-slot");
      for (let j = 0; j < slotBtns.length; j++) {
        slotBtns[j].className = slotBtns[j] === this
          ? "btn btn-soft btn-rect appt-slot-btn"
          : "btn btn-outline btn-rect appt-slot-btn";
      }
    });
  }

  function renderStep() {
    for (let s = 1; s <= 5; s++) {
      overlay.querySelector("#appt-step-" + s).classList.toggle("hidden", s !== step);
    }
    overlay.querySelector("#appt-step-caption").textContent = captions[step];
    const bars = overlay.querySelectorAll(".step-bar");
    for (let b = 0; b < bars.length; b++) {
      bars[b].classList.toggle("active", b < step);
    }
    overlay.querySelector("#appt-back-btn").classList.toggle("hidden", step === 1 || step === 5);
    overlay.querySelector("#appt-modal-footer").classList.toggle("hidden", step === 5);
    overlay.querySelector("#appt-next-btn").textContent = step === 4 ? "Submit Request" : "Continue";
  }

  overlay.querySelector("#close-appt-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#done-appt-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#appt-back-btn").addEventListener("click", function () {
    if (step > 1) {
      step--;
      renderStep();
    }
  });

  overlay.querySelector("#appt-next-btn").addEventListener("click", function () {
    if (step === 2) {
      const dateInputVal = (overlay.querySelector("#appt-date").value || "").trim();
      const dateErrEl = overlay.querySelector("#appt-date-err");
      if (!dateInputVal || dateInputVal < todayStr) {
        if (dateErrEl) dateErrEl.classList.remove("hidden");
        return;
      }
      if (dateErrEl) dateErrEl.classList.add("hidden");
    }
    if (step === 3) {
      const visitorName = overlay.querySelector("#appt-name").value.trim();
      const phone = overlay.querySelector("#appt-phone").value.replace(/\D/g, "");
      let ok = true;
      if (!visitorName) {
        overlay.querySelector("#appt-name-err").classList.remove("hidden");
        ok = false;
      } else {
        overlay.querySelector("#appt-name-err").classList.add("hidden");
      }
      if (phone.length < 10) {
        overlay.querySelector("#appt-phone-err").classList.remove("hidden");
        ok = false;
      } else {
        overlay.querySelector("#appt-phone-err").classList.add("hidden");
      }
      if (!ok) return;

      const dateVal = overlay.querySelector("#appt-date").value;
      overlay.querySelector("#appt-rev-dt").textContent = dateVal + " · " + selectedSlot;
      overlay.querySelector("#appt-rev-name").textContent = visitorName;
    }

    if (step === 4) {
      const refNum = "#CS-APT-" + Math.floor(100 + Math.random() * 899);
      overlay.querySelector("#appt-ref-out").textContent = "Reference: " + refNum;
      const curUser = (typeof sbGetCurrentUser === "function") ? sbGetCurrentUser() : null;
      if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig() && typeof sbCreateAppointment === "function") {
        if (!curUser) {
          const warnEl = overlay.querySelector("#appt-step-4 .alert-banner");
          if (warnEl) {
            warnEl.className = "alert-banner alert-error";
            warnEl.innerHTML = 'Please <a href="login.html?redirect=' + encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search) + '" style="text-decoration:underline;">log in</a> to submit an appointment request.';
          }
          return;
        }
        const nextBtn = overlay.querySelector("#appt-next-btn");
        if (nextBtn) {
          nextBtn.disabled = true;
          nextBtn.textContent = "Submitting...";
        }
        sbCreateAppointment({
          user_id: curUser.id,
          place_id: providerPlaceId,
          provider_name: name,
          provider_category: providerCategory,
          patient_name: overlay.querySelector("#appt-name").value.trim(),
          patient_phone: overlay.querySelector("#appt-phone").value.replace(/\D/g, ""),
          preferred_date: overlay.querySelector("#appt-date").value,
          preferred_slot: selectedSlot,
          notes: overlay.querySelector("#appt-reason").value.trim(),
          status: "Requested"
        }).then(function (res) {
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.textContent = "Submit Request";
          }
          if (!res.ok) {
            const warnEl = overlay.querySelector("#appt-step-4 .alert-banner");
            if (warnEl) {
              warnEl.className = "alert-banner alert-error";
              warnEl.textContent = res.error || "Could not submit appointment request.";
            }
            return;
          }
          step = 5;
          renderStep();
        });
        return;
      }
    }

    if (step < 5) {
      step++;
      renderStep();
    }
  });
}

function openReportModal(providerName) {
  if (!requireAuthenticatedUser("reporting a concern")) return;
  const name = providerName || "Healthcare Listing";
  const overlay = createModalShell("reusable-report-modal", "report-modal-title");
  overlay.innerHTML =
    '<div class="modal-box">' +
      '<div class="modal-header">' +
        '<div>' +
          '<h2 id="report-modal-title" class="headline-sm">Report a Concern</h2>' +
          '<p class="body-sm">Help keep CareSphere listings accurate and respectful.</p>' +
        '</div>' +
        '<button type="button" id="close-rep-modal" class="close-circle" aria-label="Close report dialog"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div id="rep-form-wrap" class="modal-body">' +
        '<div class="card flex-between" style="padding:14px;box-shadow:none;">' +
          '<div><span class="label-sm" style="color:var(--text-muted);">Reporting listing</span><p class="title-md">' + name + '</p></div>' +
          '<span class="material-symbols-outlined" style="color:var(--text-muted);">flag</span>' +
        '</div>' +
        '<form id="reusable-report-form" class="form-stack" novalidate>' +
          '<label class="form-group">' +
            '<span class="form-label">Report category</span>' +
            '<select id="rep-cat" class="select-field">' +
              '<option>Incorrect listing information</option>' +
              '<option>Qualification or registration concern</option>' +
              '<option>Inappropriate review</option>' +
              '<option>Incorrect pricing or availability</option>' +
              '<option>Other concern</option>' +
            '</select>' +
          '</label>' +
          '<label class="form-group">' +
            '<span class="form-label">Description</span>' +
            '<textarea id="rep-desc" class="textarea-field" placeholder="Share what needs to be checked or corrected..."></textarea>' +
            '<span id="rep-desc-err" class="field-error hidden">Please describe the concern (at least 10 characters).</span>' +
          '</label>' +
          '<div class="alert-banner alert-info" style="margin-bottom:0;">All submitted reports are reviewed by moderators before any administrative action is taken.</div>' +
          '<div class="modal-footer" style="padding:14px 0 0;border-top:1px solid var(--border-light);">' +
            '<button type="button" id="cancel-rep-modal" class="btn btn-outline">Cancel</button>' +
            '<button type="submit" class="btn btn-primary">Submit Report</button>' +
          '</div>' +
        '</form>' +
      '</div>' +
      '<div id="rep-success-wrap" class="modal-body hidden" style="text-align:center;align-items:center;padding:32px 24px;">' +
        '<span class="icon-circle" style="background:var(--soft-mint);color:var(--success);"><span class="material-symbols-outlined">task_alt</span></span>' +
        '<h3 class="headline-sm">Report Submitted for Review</h3>' +
        '<p id="rep-ref-out" class="label-md tabular-nums" style="color:var(--primary);">Reference: #RP-2025-118</p>' +
        '<p class="body-md">Thank you. Our moderation team reviews every concern carefully before updating any listing.</p>' +
        '<div class="flex-row" style="justify-content:center;">' +
          '<a href="profile.html#reports" class="btn btn-primary">View in My Reports</a>' +
          '<button type="button" id="done-rep-modal" class="btn btn-outline">Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);

  overlay.querySelector("#close-rep-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#cancel-rep-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#done-rep-modal").addEventListener("click", function () { overlay.remove(); });

  overlay.querySelector("#reusable-report-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const desc = overlay.querySelector("#rep-desc").value.trim();
    const cat = overlay.querySelector("#rep-cat").value;
    if (desc.length < 10) {
      overlay.querySelector("#rep-desc-err").classList.remove("hidden");
      return;
    }
    overlay.querySelector("#rep-desc-err").classList.add("hidden");
    const refCode = "#RP-2025-" + Math.floor(1000 + Math.random() * 8999);
    overlay.querySelector("#rep-ref-out").textContent = "Reference: " + refCode;
    const curUser = (typeof sbGetCurrentUser === "function") ? sbGetCurrentUser() : null;

    if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig() && typeof sbSubmitReport === "function") {
      if (!curUser) {
        const errEl = overlay.querySelector("#rep-desc-err");
        errEl.innerHTML = 'Please <a href="login.html?redirect=' + encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search) + '" style="color:var(--primary);text-decoration:underline;">log in</a> to submit a report.';
        errEl.classList.remove("hidden");
        return;
      }
      const repSubmitBtn = overlay.querySelector('#reusable-report-form button[type="submit"]');
      if (repSubmitBtn) {
        repSubmitBtn.disabled = true;
        repSubmitBtn.textContent = "Submitting...";
      }
      sbSubmitReport({
        user_id: curUser.id,
        place_id: getModalPlaceId(),
        provider_name: name,
        issue_type: cat,
        details: desc,
        status: "Open"
      }).then(function (res) {
        if (repSubmitBtn) {
          repSubmitBtn.disabled = false;
          repSubmitBtn.textContent = "Submit Report";
        }
        if (!res.ok) {
          const errEl = overlay.querySelector("#rep-desc-err");
          errEl.textContent = res.error || "Could not submit report.";
          errEl.classList.remove("hidden");
          return;
        }
        overlay.querySelector("#rep-form-wrap").classList.add("hidden");
        overlay.querySelector("#rep-success-wrap").classList.remove("hidden");
      });
      return;
    }

    overlay.querySelector("#rep-form-wrap").classList.add("hidden");
    overlay.querySelector("#rep-success-wrap").classList.remove("hidden");
  });
}

function openForgotModal() {
  const overlay = createModalShell("reusable-forgot-modal", "forgot-modal-title");
  overlay.innerHTML =
    '<div class="modal-box" style="max-width:440px;">' +
      '<div class="modal-header">' +
        '<div class="flex-row">' +
          '<span class="icon-circle" style="width:40px;height:40px;background:var(--soft-mint);color:var(--primary);"><span class="material-symbols-outlined">lock_reset</span></span>' +
          '<div>' +
            '<h2 id="forgot-modal-title" class="headline-sm">Reset your password</h2>' +
            '<p class="body-sm">Simulated reset link preview</p>' +
          '</div>' +
        '</div>' +
        '<button type="button" id="close-forgot-modal" class="close-circle" aria-label="Close password recovery dialog"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<p class="body-sm">Enter the email address linked to your CareSphere account and we will prepare a demonstration reset link.</p>' +
        '<form id="reusable-forgot-form" class="form-stack" novalidate>' +
          '<label class="form-group">' +
            '<span class="form-label">Email address</span>' +
            '<input id="forgot-email-input" type="email" placeholder="you@example.in" class="input-field">' +
            '<span id="forgot-email-err" class="field-error hidden">Please enter a valid email address.</span>' +
          '</label>' +
          '<div id="forgot-ok-msg" class="alert-banner alert-success hidden" style="margin-bottom:0;"></div>' +
          '<button type="submit" id="forgot-submit-btn" class="btn btn-primary btn-rect btn-full">Send Reset Link</button>' +
        '</form>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);

  const emailInput = overlay.querySelector("#forgot-email-input");
  const submitBtn = overlay.querySelector("#forgot-submit-btn");
  emailInput.focus();

  overlay.querySelector("#close-forgot-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#reusable-forgot-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const val = emailInput.value.trim();
    const err = overlay.querySelector("#forgot-email-err");
    const ok = overlay.querySelector("#forgot-ok-msg");
    if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      err.classList.remove("hidden");
      ok.classList.add("hidden");
      return;
    }
    err.classList.add("hidden");
    if (typeof hasSupabaseConfig === "function" && hasSupabaseConfig() && typeof sbRecoverPassword === "function") {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      sbRecoverPassword(val).then(function (res) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Reset Link";
        if (!res.ok) {
          ok.className = "alert-banner alert-error";
          ok.textContent = res.error || "Could not send password reset email.";
          ok.classList.remove("hidden");
          return;
        }
        ok.className = "alert-banner alert-success";
        ok.textContent = "Password reset email sent to " + val + ". Check your inbox.";
        ok.classList.remove("hidden");
      });
    } else {
      ok.className = "alert-banner alert-error";
      ok.textContent = "Supabase is not configured yet in js/config.js. Add your Supabase URL and publishable key to enable password recovery.";
      ok.classList.remove("hidden");
    }
  });
}

function showLocationConfirmationToast(cityObj) {
  const existing = document.getElementById("caresphere-loc-toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.id = "caresphere-loc-toast";
  toast.className = "caresphere-toast";
  toast.setAttribute("role", "status");
  toast.textContent = "Location updated to " + cityObj.name + (cityObj.state ? ", " + cityObj.state : "");
  document.body.appendChild(toast);
  setTimeout(function () {
    if (toast && toast.parentNode) toast.remove();
  }, 2400);
}

function openLocationModal(onSelectCallback, options) {
  if (typeof INDIAN_CITIES === "undefined" || typeof INDIAN_STATES_AND_UTS === "undefined") {
    return;
  }
  const currentCity = getSavedCityObject();
  const overlay = createModalShell("reusable-location-modal", "location-modal-title");
  overlay.classList.add("location-sheet-overlay");
  overlay.innerHTML =
    '<div class="modal-box location-modal-card">' +
      '<div class="modal-header">' +
        '<div class="flex-row" style="gap:10px;">' +
          '<span class="icon-circle" style="width:36px;height:36px;background:var(--soft-mint);color:var(--primary);"><span class="material-symbols-outlined" style="font-size:20px;">location_on</span></span>' +
          '<h2 id="location-modal-title" class="headline-sm" data-i18n="loc_modal_title">Select your location</h2>' +
        '</div>' +
        '<button type="button" id="close-loc-modal" class="close-circle" aria-label="Close location modal"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div class="modal-body" style="gap:14px;">' +
        '<div class="input-icon-wrap">' +
          '<span class="material-symbols-outlined input-icon-left" aria-hidden="true">search</span>' +
          '<input id="loc-search-input" type="search" autocomplete="off" placeholder="Search city, locality or PIN code" class="input-field input-with-left" aria-label="Search city, locality or PIN code">' +
        '</div>' +
        '<div id="loc-search-results-wrap" class="flex-col hidden" style="gap:8px;">' +
          '<div class="flex-between">' +
            '<span class="label-sm" style="color:var(--text-muted);">Matching Locations</span>' +
            '<span id="loc-search-count" class="label-sm tabular-nums" style="color:var(--text-muted);"></span>' +
          '</div>' +
          '<div id="loc-search-list" class="location-city-list"></div>' +
          '<div id="loc-dynamic-results" class="flex-col" style="gap:6px;"></div>' +
        '</div>' +
        '<button type="button" id="use-current-loc-btn" class="btn btn-soft btn-rect btn-full">' +
          '<span class="material-symbols-outlined" style="font-size:18px;">my_location</span>' +
          '<span data-i18n="loc_use_current">Use My Current Location</span>' +
        '</button>' +
        '<div id="geo-status-msg" class="alert-banner alert-info hidden" style="margin-bottom:0;" role="status"></div>' +
        '<div id="loc-recent-wrap" class="flex-col hidden" style="gap:6px;">' +
          '<span class="label-sm" style="color:var(--text-muted);">Recently Selected</span>' +
          '<div id="loc-recent-chips" class="chip-row"></div>' +
        '</div>' +
        '<div id="loc-popular-wrap" class="flex-col" style="gap:8px;">' +
          '<span class="label-sm" style="color:var(--text-muted);" data-i18n="loc_popular">Popular Cities</span>' +
          '<div id="loc-popular-chips" class="popular-cities-grid"></div>' +
        '</div>' +
        '<div id="loc-browse-toggle-wrap" style="border-top:1px solid var(--border-light);padding-top:10px;">' +
          '<button type="button" id="loc-browse-all-btn" class="btn btn-outline btn-sm btn-full">' +
            '<span class="material-symbols-outlined" style="font-size:18px;">public</span>' +
            '<span data-i18n="loc_browse_all">Browse All Cities (310+ across 36 States &amp; UTs)</span>' +
          '</button>' +
        '</div>' +
        '<div id="loc-browse-panel" class="flex-col hidden" style="gap:10px;border-top:1px solid var(--border-light);padding-top:12px;">' +
          '<div class="flex-between" style="gap:8px;">' +
            '<select id="loc-state-filter" aria-label="Filter by state or union territory" class="select-field">' +
              '<option value="all">All States &amp; UTs (36)</option>' +
            '</select>' +
            '<span id="loc-list-count" class="label-sm tabular-nums" style="color:var(--text-muted);white-space:nowrap;"></span>' +
          '</div>' +
          '<div id="loc-city-list" class="location-city-list"></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);
  if (typeof applyTranslations === "function") {
    applyTranslations(overlay);
  }

  const searchInput = overlay.querySelector("#loc-search-input");
  const searchResultsWrap = overlay.querySelector("#loc-search-results-wrap");
  const searchListEl = overlay.querySelector("#loc-search-list");
  const searchCountEl = overlay.querySelector("#loc-search-count");
  const dynamicResultsEl = overlay.querySelector("#loc-dynamic-results");
  const recentWrap = overlay.querySelector("#loc-recent-wrap");
  const recentChips = overlay.querySelector("#loc-recent-chips");
  const popularWrap = overlay.querySelector("#loc-popular-wrap");
  const popularChips = overlay.querySelector("#loc-popular-chips");
  const browseToggleBtn = overlay.querySelector("#loc-browse-all-btn");
  const browsePanel = overlay.querySelector("#loc-browse-panel");
  const stateSelect = overlay.querySelector("#loc-state-filter");
  const cityListEl = overlay.querySelector("#loc-city-list");
  const listCountEl = overlay.querySelector("#loc-list-count");
  const geoBtn = overlay.querySelector("#use-current-loc-btn");
  const geoStatus = overlay.querySelector("#geo-status-msg");

  const POPULAR_NAMES = ["Patna", "Delhi", "Mumbai", "Pune", "Bengaluru", "Kolkata", "Hyderabad", "Chennai", "Lucknow"];

  for (let i = 0; i < INDIAN_STATES_AND_UTS.length; i++) {
    const opt = document.createElement("option");
    opt.value = INDIAN_STATES_AND_UTS[i];
    opt.textContent = INDIAN_STATES_AND_UTS[i];
    stateSelect.appendChild(opt);
  }

  function selectCity(cityObj) {
    if (!(options && options.skipGlobalSave)) {
      saveCityObject(cityObj);
      showLocationConfirmationToast(cityObj);
    }
    overlay.remove();
    if (typeof onSelectCallback === "function") {
      onSelectCallback(cityObj);
    }
  }

  function createLocationButton(c, isDynamic) {
    const btn = document.createElement("button");
    btn.type = "button";
    const isSel = c.name === currentCity.name && c.state === currentCity.state;
    btn.className = "location-city-item" + (isSel ? " selected" : "");
    const pinPreview = (c.pincodes && c.pincodes.length > 0) ? " · PIN " + c.pincodes[0] : "";
    const subText = isDynamic
      ? (c.formattedAddress || c.state)
      : (c.state + (c.district ? " · " + c.district : "") + pinPreview);
    btn.innerHTML =
      '<div class="flex-row" style="gap:10px;min-width:0;flex:1;">' +
        '<span class="material-symbols-outlined" style="font-size:18px;color:var(--primary);flex-shrink:0;" aria-hidden="true">location_on</span>' +
        '<div style="min-width:0;">' +
          '<p class="title-md" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + c.name + (c.code ? ', ' + c.code : '') + '</p>' +
          '<p class="body-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + subText + '</p>' +
        '</div>' +
      '</div>' +
      '<span class="badge ' + (isDynamic ? 'badge-info' : 'badge-neutral') + '">' + (isDynamic ? 'India Search' : 'City') + '</span>';
    btn.addEventListener("click", function () {
      selectCity(c);
    });
    return btn;
  }

  const recentList = typeof getRecentCities === "function" ? getRecentCities() : [];
  if (recentList.length > 0) {
    recentWrap.classList.remove("hidden");
    for (let i = 0; i < recentList.length; i++) {
      const rc = recentList[i];
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (rc.name === currentCity.name ? " active" : "");
      chip.textContent = rc.name;
      chip.addEventListener("click", function () {
        selectCity(rc);
      });
      recentChips.appendChild(chip);
    }
  }

  for (let i = 0; i < POPULAR_NAMES.length; i++) {
    const pName = POPULAR_NAMES[i];
    let foundPop = null;
    for (let j = 0; j < INDIAN_CITIES.length; j++) {
      if (INDIAN_CITIES[j].name === pName) {
        foundPop = INDIAN_CITIES[j];
        break;
      }
    }
    if (!foundPop) continue;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (foundPop.name === currentCity.name ? " active" : "");
    chip.style.justifyContent = "center";
    chip.textContent = foundPop.name;
    chip.addEventListener("click", (function (cityItem) {
      return function () { selectCity(cityItem); };
    })(foundPop));
    popularChips.appendChild(chip);
  }

  let browseVisibleLimit = 40;
  let browseOpen = false;

  function renderBrowseList(resetLimit) {
    if (resetLimit !== false) browseVisibleLimit = 40;
    const st = stateSelect.value;
    const matches = searchIndianCities("", st);
    listCountEl.textContent = matches.length + " cities";
    cityListEl.innerHTML = "";

    let lastState = "";
    const end = Math.min(matches.length, browseVisibleLimit);
    const slice = st === "all"
      ? matches.slice().sort(function (a, b) {
          const sCmp = a.state.localeCompare(b.state);
          return sCmp !== 0 ? sCmp : a.name.localeCompare(b.name);
        })
      : matches;

    for (let i = 0; i < end && i < slice.length; i++) {
      const c = slice[i];
      if (c.state !== lastState) {
        lastState = c.state;
        const hdr = document.createElement("div");
        hdr.className = "loc-state-group-title";
        hdr.textContent = c.state;
        cityListEl.appendChild(hdr);
      }
      cityListEl.appendChild(createLocationButton(c, false));
    }

    if (slice.length > browseVisibleLimit) {
      const moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.className = "btn btn-outline btn-sm btn-full mt-sm";
      moreBtn.textContent = "Load More Cities (" + (slice.length - browseVisibleLimit) + " remaining)";
      moreBtn.addEventListener("click", function () {
        browseVisibleLimit += 50;
        renderBrowseList(false);
      });
      cityListEl.appendChild(moreBtn);
    }
  }

  browseToggleBtn.addEventListener("click", function () {
    browseOpen = !browseOpen;
    browsePanel.classList.toggle("hidden", !browseOpen);
    if (browseOpen) renderBrowseList(true);
  });

  stateSelect.addEventListener("change", function () { renderBrowseList(true); });

  let locDebounceTimer = null;
  let locSearchSeq = 0;

  function handleLiveLocationSearch() {
    const q = searchInput.value.trim();
    const seq = ++locSearchSeq;
    if (locDebounceTimer) clearTimeout(locDebounceTimer);

    if (!q) {
      searchResultsWrap.classList.add("hidden");
      popularWrap.classList.remove("hidden");
      if (recentList.length > 0) recentWrap.classList.remove("hidden");
      searchListEl.innerHTML = "";
      dynamicResultsEl.innerHTML = "";
      return;
    }

    searchResultsWrap.classList.remove("hidden");
    popularWrap.classList.add("hidden");
    recentWrap.classList.add("hidden");

    const localMatches = searchIndianCities(q, "all");
    searchCountEl.textContent = localMatches.length + " local";
    searchListEl.innerHTML = "";
    dynamicResultsEl.innerHTML = "";

    const localCap = Math.min(localMatches.length, 25);
    for (let i = 0; i < localCap; i++) {
      searchListEl.appendChild(createLocationButton(localMatches[i], false));
    }

    if (q.length >= 3 && typeof searchIndiaLocations === "function" && typeof hasGoogleApiKey === "function" && hasGoogleApiKey()) {
      dynamicResultsEl.innerHTML = '<p class="body-sm" style="color:var(--text-muted);padding:4px 6px;">Searching across India...</p>';
      locDebounceTimer = setTimeout(function () {
        searchIndiaLocations(q, function (res) {
          if (seq !== locSearchSeq) return;
          dynamicResultsEl.innerHTML = "";
          if (!res.ok || !res.locations || res.locations.length === 0) {
            if (localMatches.length === 0) {
              dynamicResultsEl.innerHTML = '<div class="card-cream" style="padding:12px;text-align:center;"><p class="body-sm">No matching Indian city, locality, or PIN code found.</p></div>';
            }
            return;
          }
          const seen = {};
          for (let i = 0; i < localCap; i++) {
            seen[localMatches[i].name.toLowerCase() + "|" + localMatches[i].state.toLowerCase()] = true;
          }
          for (let i = 0; i < res.locations.length; i++) {
            const dl = res.locations[i];
            const k = dl.name.toLowerCase() + "|" + dl.state.toLowerCase();
            if (seen[k]) continue;
            seen[k] = true;
            dynamicResultsEl.appendChild(createLocationButton(dl, true));
          }
        });
      }, 350);
    } else if (localMatches.length === 0) {
      dynamicResultsEl.innerHTML = '<div class="card-cream" style="padding:12px;text-align:center;"><p class="body-sm">No local match. Type at least 3 characters to search anywhere in India.</p></div>';
    }
  }

  searchInput.addEventListener("input", handleLiveLocationSearch);
  overlay.querySelector("#close-loc-modal").addEventListener("click", function () {
    overlay.remove();
  });

  geoBtn.addEventListener("click", function () {
    if (!navigator.geolocation) {
      geoStatus.className = "alert-banner alert-warning";
      geoStatus.textContent = "Geolocation is not supported by your browser. Please search or select your city manually.";
      return;
    }
    geoBtn.disabled = true;
    geoStatus.className = "alert-banner alert-info";
    geoStatus.textContent = "Detecting your current location...";
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        geoBtn.disabled = false;
        const nearest = findNearestIndianCity(pos.coords.latitude, pos.coords.longitude);
        geoStatus.className = "alert-banner alert-success";
        geoStatus.textContent = "Detected nearest city: " + nearest.name + ", " + nearest.state + ".";
        setTimeout(function () {
          selectCity(nearest);
        }, 400);
      },
      function () {
        geoBtn.disabled = false;
        geoStatus.className = "alert-banner alert-warning";
        geoStatus.textContent = "Location permission denied or unavailable. Please search or select your city manually below.";
      },
      { timeout: 8000 }
    );
  });

  searchInput.focus();
}


function openSettingsModal() {
  const overlay = createModalShell("reusable-settings-modal", "settings-modal-title");
  const currentLang = typeof getSavedLanguage === "function" ? getSavedLanguage() : "en";
  const currentTheme = localStorage.getItem("caresphere_theme") || "light";
  const currentDist = localStorage.getItem("caresphere_default_distance") || "all";
  const currentTextSize = localStorage.getItem("caresphere_text_size") || "normal";
  const currentReducedMotion = localStorage.getItem("caresphere_reduced_motion") === "true";
  const langs = typeof getAvailableLanguages === "function" ? getAvailableLanguages() : [{ code: "en", nativeName: "English" }];

  let langOpts = "";
  for (let i = 0; i < langs.length; i++) {
    langOpts += '<option value="' + langs[i].code + '"' + (langs[i].code === currentLang ? " selected" : "") + '>' + langs[i].nativeName + '</option>';
  }

  overlay.innerHTML =
    '<div class="modal-box" style="max-width:540px;max-height:88vh;overflow-y:auto;">' +
      '<div class="modal-header">' +
        '<div class="flex-row" style="gap:10px;">' +
          '<span class="icon-circle" style="width:36px;height:36px;background:var(--soft-mint);color:var(--primary);"><span class="material-symbols-outlined" style="font-size:20px;">settings</span></span>' +
          '<h2 id="settings-modal-title" class="headline-sm">Settings</h2>' +
        '</div>' +
        '<button type="button" id="close-settings-modal" class="close-circle" aria-label="Close settings"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div class="modal-body" style="gap:14px;">' +
        '<div id="settings-status-banner" class="alert-banner alert-success hidden" style="margin-bottom:0;" role="status"></div>' +

        '<section class="settings-section">' +
          '<h3 class="title-md">General Preferences</h3>' +
          '<label class="form-group"><span class="form-label">Language</span><select id="set-lang-select" class="select-field">' + langOpts + '</select></label>' +
          '<label class="form-group"><span class="form-label">Appearance</span><select id="set-theme-select" class="select-field">' +
            '<option value="light"' + (currentTheme === "light" ? " selected" : "") + '>Light</option>' +
            '<option value="dark"' + (currentTheme === "dark" ? " selected" : "") + '>Dark</option>' +
            '<option value="system"' + (currentTheme === "system" ? " selected" : "") + '>System</option>' +
          '</select></label>' +
          '<label class="form-group"><span class="form-label">Default Healthcare Search Distance</span><select id="set-dist-select" class="select-field">' +
            '<option value="all"' + (currentDist === "all" ? " selected" : "") + '>Any distance</option>' +
            '<option value="5"' + (currentDist === "5" ? " selected" : "") + '>Within 5 km</option>' +
            '<option value="10"' + (currentDist === "10" ? " selected" : "") + '>Within 10 km</option>' +
            '<option value="25"' + (currentDist === "25" ? " selected" : "") + '>Within 25 km</option>' +
            '<option value="50"' + (currentDist === "50" ? " selected" : "") + '>Within 50 km</option>' +
          '</select></label>' +
        '</section>' +

        '<section class="settings-section">' +
          '<h3 class="title-md">Accessibility</h3>' +
          '<label class="form-group"><span class="form-label">Text Size</span><select id="set-text-size" class="select-field">' +
            '<option value="normal"' + (currentTextSize === "normal" ? " selected" : "") + '>Normal</option>' +
            '<option value="large"' + (currentTextSize === "large" ? " selected" : "") + '>Large</option>' +
            '<option value="xlarge"' + (currentTextSize === "xlarge" ? " selected" : "") + '>Extra Large</option>' +
          '</select></label>' +
          '<label class="check-row"><input id="set-reduced-motion" type="checkbox"' + (currentReducedMotion ? " checked" : "") + '><span>Reduced motion</span></label>' +
        '</section>' +

        '<section class="settings-section">' +
          '<h3 class="title-md">Privacy and Permissions</h3>' +
          '<div class="flex-between" style="gap:8px;flex-wrap:wrap;">' +
            '<span id="set-geo-perm-status" class="body-sm">Location permission: Checking...</span>' +
            '<button type="button" id="set-geo-perm-btn" class="btn btn-outline btn-sm">Check Location Access</button>' +
          '</div>' +
          '<div class="flex-row" style="gap:8px;flex-wrap:wrap;">' +
            '<button type="button" id="set-clear-recent-btn" class="btn btn-outline btn-sm">Clear Recent Locations</button>' +
            '<button type="button" id="set-clear-history-btn" class="btn btn-outline btn-sm">Clear Search History</button>' +
            '<button type="button" id="set-privacy-toggle" class="btn btn-ghost btn-sm" style="color:var(--primary);">Privacy Policy</button>' +
          '</div>' +
          '<div id="set-privacy-box" class="card-cream hidden" style="padding:12px;"><p class="body-sm">CareSphere stores only non-sensitive UI preferences (selected city, language, theme, and accessibility options) in your browser LocalStorage. Passwords and medical records are never stored in LocalStorage.</p></div>' +
        '</section>' +

        '<div class="flex-between" style="padding-top:4px;">' +
          '<button type="button" id="set-reset-prefs-btn" class="btn btn-outline btn-sm">Reset Preferences</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);
  if (typeof applyTranslations === "function") applyTranslations(overlay);

  const banner = overlay.querySelector("#settings-status-banner");
  function showSettingsNote(msg) {
    banner.textContent = msg;
    banner.classList.remove("hidden");
  }

  overlay.querySelector("#close-settings-modal").addEventListener("click", function () { overlay.remove(); });

  overlay.querySelector("#set-lang-select").addEventListener("change", function () {
    if (typeof saveLanguage === "function") saveLanguage(this.value);
    if (typeof applyTranslations === "function") {
      applyTranslations(document.body);
      applyTranslations(overlay);
    }
    showSettingsNote("Language updated.");
  });

  overlay.querySelector("#set-theme-select").addEventListener("change", function () {
    localStorage.setItem("caresphere_theme", this.value);
    if (typeof applyUserPreferences === "function") applyUserPreferences();
    showSettingsNote("Appearance updated.");
  });

  overlay.querySelector("#set-dist-select").addEventListener("change", function () {
    localStorage.setItem("caresphere_default_distance", this.value);
    window.dispatchEvent(new CustomEvent("caresphere:prefschange"));
    showSettingsNote("Default search distance saved.");
  });

  overlay.querySelector("#set-text-size").addEventListener("change", function () {
    localStorage.setItem("caresphere_text_size", this.value);
    if (typeof applyUserPreferences === "function") applyUserPreferences();
    showSettingsNote("Text size updated.");
  });

  overlay.querySelector("#set-reduced-motion").addEventListener("change", function () {
    localStorage.setItem("caresphere_reduced_motion", this.checked ? "true" : "false");
    if (typeof applyUserPreferences === "function") applyUserPreferences();
    showSettingsNote("Motion preference updated.");
  });

  const permStatus = overlay.querySelector("#set-geo-perm-status");
  if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: "geolocation" }).then(function (res) {
      permStatus.textContent = "Location permission: " + res.state;
    }).catch(function () {
      permStatus.textContent = "Location permission: Managed by browser";
    });
  } else {
    permStatus.textContent = "Location permission: Managed by browser";
  }

  overlay.querySelector("#set-geo-perm-btn").addEventListener("click", function () {
    if (!navigator.geolocation) {
      permStatus.textContent = "Location permission: Not supported";
      return;
    }
    navigator.geolocation.getCurrentPosition(
      function () { permStatus.textContent = "Location permission: granted"; },
      function () { permStatus.textContent = "Location permission: denied"; },
      { timeout: 6000 }
    );
  });

  overlay.querySelector("#set-clear-recent-btn").addEventListener("click", function () {
    localStorage.removeItem("caresphere_recent_cities");
    showSettingsNote("Recent locations cleared.");
  });

  overlay.querySelector("#set-clear-history-btn").addEventListener("click", function () {
    localStorage.removeItem("caresphere_search_history");
    try {
      const keys = Object.keys(sessionStorage);
      for (let i = 0; i < keys.length; i++) {
        if (keys[i].indexOf("caresphere_gp") === 0) sessionStorage.removeItem(keys[i]);
      }
    } catch (e) {

    }
    showSettingsNote("Search history cleared.");
  });

  overlay.querySelector("#set-privacy-toggle").addEventListener("click", function () {
    overlay.querySelector("#set-privacy-box").classList.toggle("hidden");
  });

  overlay.querySelector("#set-reset-prefs-btn").addEventListener("click", function () {
    localStorage.removeItem("caresphere_theme");
    localStorage.removeItem("caresphere_text_size");
    localStorage.removeItem("caresphere_reduced_motion");
    localStorage.removeItem("caresphere_default_distance");
    if (typeof saveLanguage === "function") saveLanguage("en");
    if (typeof setDataMode === "function") setDataMode("real");
    if (typeof applyUserPreferences === "function") applyUserPreferences();
    if (typeof applyTranslations === "function") applyTranslations(document.body);
    window.dispatchEvent(new CustomEvent("caresphere:modechange", { detail: "real" }));
    overlay.remove();
    openSettingsModal();
  });
}

function openHelpSupportModal() {
  const overlay = createModalShell("reusable-help-modal", "help-modal-title");
  overlay.innerHTML =
    '<div class="modal-box" style="max-width:460px;">' +
      '<div class="modal-header">' +
        '<div class="flex-row" style="gap:10px;">' +
          '<span class="icon-circle" style="width:36px;height:36px;background:var(--soft-mint);color:var(--primary);"><span class="material-symbols-outlined" style="font-size:20px;">help</span></span>' +
          '<h2 id="help-modal-title" class="headline-sm">Help &amp; Support</h2>' +
        '</div>' +
        '<button type="button" id="close-help-modal" class="close-circle" aria-label="Close help"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div class="modal-body" style="gap:12px;">' +
        '<p class="body-sm">Need immediate medical assistance? Call India Emergency Services on <strong>112</strong> or visit the Emergency page.</p>' +
        '<div class="flex-col" style="gap:8px;">' +
          '<a href="emergency.html" class="btn btn-outline btn-sm">Open Emergency Care Guidance (112)</a>' +
          '<a href="index.html#faq" class="btn btn-outline btn-sm">Frequently Asked Questions</a>' +
          '<button type="button" id="help-report-btn" class="btn btn-soft btn-sm">Report a Concern</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);
  if (typeof applyTranslations === "function") applyTranslations(overlay);
  overlay.querySelector("#close-help-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#help-report-btn").addEventListener("click", function () {
    overlay.remove();
    if (typeof openReportModal === "function") openReportModal("CareSphere Platform");
  });
}
