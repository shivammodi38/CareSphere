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

function openReviewModal(providerName, providerSub) {
  const name = providerName || "Healthcare Provider";
  const sub = providerSub || "Pune, Maharashtra";
  const overlay = createModalShell("reusable-review-modal", "review-modal-title");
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
            '<span class="form-label">Overall rating</span>' +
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
            '<div class="grid-2" style="gap:10px;">' +
              '<label class="flex-between body-sm"><span>Cleanliness</span><select class="select-field" style="width:auto;min-height:36px;padding:4px 10px;"><option>5 / 5</option><option selected>4 / 5</option><option>3 / 5</option></select></label>' +
              '<label class="flex-between body-sm"><span>Staff behaviour</span><select class="select-field" style="width:auto;min-height:36px;padding:4px 10px;"><option>5 / 5</option><option selected>4 / 5</option><option>3 / 5</option></select></label>' +
              '<label class="flex-between body-sm"><span>Waiting time</span><select class="select-field" style="width:auto;min-height:36px;padding:4px 10px;"><option>5 / 5</option><option>4 / 5</option><option selected>3 / 5</option></select></label>' +
              '<label class="flex-between body-sm"><span>Billing clarity</span><select class="select-field" style="width:auto;min-height:36px;padding:4px 10px;"><option>5 / 5</option><option selected>4 / 5</option><option>3 / 5</option></select></label>' +
            '</div>' +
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

    if (typeof addDemoReview === "function") {
      addDemoReview({
        providerName: name,
        rating: rating + ".0 ★",
        text: textarea.value.trim(),
        date: "Today",
        link: window.location.pathname.split("/").pop() || "index.html"
      });
    }
    overlay.querySelector("#rev-form-wrap").classList.add("hidden");
    overlay.querySelector("#rev-success-wrap").classList.remove("hidden");
  });
}

function openAppointmentModal(providerName, providerSub, feeLabel) {
  const name = providerName || "Dr. Ananya Deshmukh";
  const sub = providerSub || "General Physician · Kothrud, Pune";
  const fee = feeLabel || "₹600";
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
          '<span class="badge badge-success mb-md">Verified · Demo</span>' +
          '<h3 class="title-lg">' + name + '</h3>' +
          '<p class="body-sm">' + sub + '</p>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="card-cream" style="padding:14px;"><span class="label-sm">Fee / Base</span><p class="title-lg tabular-nums">' + fee + '</p></div>' +
          '<div class="card-mint" style="padding:14px;"><span class="label-sm">Demo Hours</span><p class="title-lg">10:00 AM – 7:00 PM</p></div>' +
        '</div>' +
        '<p class="body-sm">This step-by-step form prepares a simulated appointment request for demonstration purposes.</p>' +
      '</div>' +
      '<div id="appt-step-2" class="modal-body hidden">' +
        '<label class="form-group"><span class="form-label">Preferred date</span><input id="appt-date" type="date" value="2025-12-12" class="input-field"></label>' +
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
      if (typeof addDemoAppointment === "function") {
        addDemoAppointment({
          ref: refNum,
          providerName: name,
          location: sub,
          dateSlot: overlay.querySelector("#appt-date").value + " · " + selectedSlot,
          status: "Pending (Simulated)",
          link: window.location.pathname.split("/").pop() || "index.html"
        });
      }
    }

    if (step < 5) {
      step++;
      renderStep();
    }
  });
}

function openReportModal(providerName) {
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

    if (typeof addDemoReport === "function") {
      addDemoReport({
        ref: refCode,
        title: name + " — " + cat,
        date: "Today",
        status: "Submitted"
      });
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
          '<div id="forgot-ok-msg" class="alert-banner alert-success hidden" style="margin-bottom:0;">Demonstration confirmation: A simulated reset link has been prepared. No real email was sent.</div>' +
          '<button type="submit" class="btn btn-primary btn-rect btn-full">Send Reset Link</button>' +
        '</form>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);

  const emailInput = overlay.querySelector("#forgot-email-input");
  emailInput.focus();

  overlay.querySelector("#close-forgot-modal").addEventListener("click", function () { overlay.remove(); });
  overlay.querySelector("#reusable-forgot-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const val = emailInput.value.trim();
    const err = overlay.querySelector("#forgot-email-err");
    const ok = overlay.querySelector("#forgot-ok-msg");
    if (!val || val.indexOf("@") === -1) {
      err.classList.remove("hidden");
      ok.classList.add("hidden");
    } else {
      err.classList.add("hidden");
      ok.classList.remove("hidden");
    }
  });
}

function openLocationModal(onSelectCallback) {
  if (typeof INDIAN_CITIES === "undefined" || typeof INDIAN_STATES_AND_UTS === "undefined") {
    return;
  }
  const currentCity = getSavedCityObject();
  const overlay = createModalShell("reusable-location-modal", "location-modal-title");
  overlay.innerHTML =
    '<div class="modal-box">' +
      '<div class="modal-header">' +
        '<div class="flex-row">' +
          '<span class="icon-circle" style="width:40px;height:40px;background:var(--soft-mint);color:var(--primary);"><span class="material-symbols-outlined">location_on</span></span>' +
          '<div>' +
            '<h2 id="location-modal-title" class="headline-sm">Select Your Location</h2>' +
            '<p class="body-sm">Search any Indian city, state, locality, or PIN code</p>' +
          '</div>' +
        '</div>' +
        '<button type="button" id="close-loc-modal" class="close-circle" aria-label="Close location modal"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<button type="button" id="use-current-loc-btn" class="btn btn-soft btn-rect btn-full">' +
          '<span class="material-symbols-outlined" style="font-size:18px;">my_location</span>' +
          '<span>Use My Current Location</span>' +
        '</button>' +
        '<div id="geo-status-msg" class="alert-banner alert-info hidden" style="margin-bottom:0;" role="status"></div>' +
        '<div class="grid-2" style="gap:10px;">' +
          '<div class="input-icon-wrap">' +
            '<span class="material-symbols-outlined input-icon-left" aria-hidden="true">search</span>' +
            '<input id="loc-search-input" type="search" placeholder="City, state, locality or PIN..." class="input-field input-with-left">' +
          '</div>' +
          '<select id="loc-state-filter" aria-label="Filter by state or union territory" class="select-field">' +
            '<option value="all">All States &amp; UTs (36)</option>' +
          '</select>' +
        '</div>' +
        '<div id="loc-popular-wrap" class="flex-col" style="gap:8px;">' +
          '<span class="label-sm" style="color:var(--text-muted);">Popular Cities</span>' +
          '<div id="loc-popular-chips" class="chip-row"></div>' +
        '</div>' +
        '<div class="flex-col" style="gap:8px;">' +
          '<div class="flex-between">' +
            '<span id="loc-list-heading" class="label-sm" style="color:var(--text-muted);">All Cities &amp; Towns</span>' +
            '<span id="loc-list-count" class="label-sm tabular-nums" style="color:var(--text-muted);"></span>' +
          '</div>' +
          '<div id="loc-city-list" class="location-city-list"></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  attachEscapeClose(overlay);

  const searchInput = overlay.querySelector("#loc-search-input");
  const stateSelect = overlay.querySelector("#loc-state-filter");
  const popularWrap = overlay.querySelector("#loc-popular-wrap");
  const popularChips = overlay.querySelector("#loc-popular-chips");
  const cityListEl = overlay.querySelector("#loc-city-list");
  const listCountEl = overlay.querySelector("#loc-list-count");
  const geoBtn = overlay.querySelector("#use-current-loc-btn");
  const geoStatus = overlay.querySelector("#geo-status-msg");

  for (let i = 0; i < INDIAN_STATES_AND_UTS.length; i++) {
    const opt = document.createElement("option");
    opt.value = INDIAN_STATES_AND_UTS[i];
    opt.textContent = INDIAN_STATES_AND_UTS[i];
    stateSelect.appendChild(opt);
  }

  function selectCity(cityObj) {
    saveCityObject(cityObj);
    overlay.remove();
    if (typeof onSelectCallback === "function") {
      onSelectCallback(cityObj);
    }
  }

  for (let i = 0; i < INDIAN_CITIES.length; i++) {
    const c = INDIAN_CITIES[i];
    if (!c.popular) continue;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (c.name === currentCity.name ? " active" : "");
    chip.textContent = c.name;
    chip.addEventListener("click", function () {
      selectCity(c);
    });
    popularChips.appendChild(chip);
  }

  let visibleLimit = 30;

  function appendCityBatch(matches, startIdx, endIdx) {
    for (let i = startIdx; i < endIdx && i < matches.length; i++) {
      const c = matches[i];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "location-city-item" + (c.name === currentCity.name ? " selected" : "");
      const pinPreview = c.pincodes.length > 0 ? "PIN " + c.pincodes[0] : "";
      const locPreview = c.localities.slice(0, 2).join(", ");
      const distText = c.district ? " · " + c.district + " Dist." : "";
      btn.innerHTML =
        '<div>' +
          '<p class="title-md">' + c.name + ', ' + c.code + '</p>' +
          '<p class="body-sm">' + c.state + distText + (locPreview ? ' · ' + locPreview : '') + (pinPreview ? ' · ' + pinPreview : '') + '</p>' +
        '</div>' +
        (c.hasDemoData
          ? '<span class="badge badge-success">Demo Listings</span>'
          : '<span class="badge badge-neutral">Select</span>');
      btn.addEventListener("click", function () {
        selectCity(c);
      });
      cityListEl.appendChild(btn);
    }
  }

  function renderDynamicSearchButton(q) {
    if (!q || q.length < 2 || typeof searchIndiaLocations !== "function" || typeof hasGoogleApiKey !== "function" || !hasGoogleApiKey()) {
      return;
    }
    const dynWrap = document.createElement("div");
    dynWrap.className = "mt-sm";
    dynWrap.style.borderTop = "1px solid var(--border-light)";
    dynWrap.style.paddingTop = "10px";
    const dynBtn = document.createElement("button");
    dynBtn.type = "button";
    dynBtn.id = "loc-dynamic-search-btn";
    dynBtn.className = "btn btn-soft btn-sm btn-full";
    dynBtn.textContent = 'Search anywhere in India for "' + q + '"';
    const dynResults = document.createElement("div");
    dynResults.id = "loc-dynamic-results";
    dynResults.className = "flex-col mt-sm";
    dynResults.style.gap = "6px";

    dynBtn.addEventListener("click", function () {
      dynBtn.disabled = true;
      dynBtn.textContent = "Searching India locations...";
      searchIndiaLocations(q, function (res) {
        dynBtn.disabled = false;
        dynBtn.textContent = 'Search anywhere in India for "' + q + '"';
        dynResults.innerHTML = "";
        if (!res.ok || !res.locations || res.locations.length === 0) {
          dynResults.innerHTML = '<p class="body-sm" style="color:var(--text-muted);text-align:center;">No matching Indian location found for "' + q + '".</p>';
          return;
        }
        for (let i = 0; i < res.locations.length; i++) {
          const loc = res.locations[i];
          const item = document.createElement("button");
          item.type = "button";
          item.className = "location-city-item";
          item.innerHTML =
            '<div>' +
              '<p class="title-md">' + loc.name + (loc.code ? ', ' + loc.code : '') + '</p>' +
              '<p class="body-sm">' + (loc.formattedAddress || loc.state) + '</p>' +
            '</div>' +
            '<span class="badge badge-info">India Search</span>';
          item.addEventListener("click", function () {
            selectCity(loc);
          });
          dynResults.appendChild(item);
        }
      });
    });

    dynWrap.appendChild(dynBtn);
    dynWrap.appendChild(dynResults);
    cityListEl.appendChild(dynWrap);
  }

  function renderCityList(resetLimit) {
    if (resetLimit !== false) {
      visibleLimit = 30;
    }
    const q = searchInput.value.trim();
    const st = stateSelect.value;
    popularWrap.classList.toggle("hidden", q.length > 0 || st !== "all");

    const matches = searchIndianCities(q, st);
    listCountEl.textContent = matches.length + " found";
    cityListEl.innerHTML = "";

    if (matches.length === 0) {
      cityListEl.innerHTML = '<div class="card-cream" style="text-align:center;padding:18px;"><p class="body-sm">No matching city in the built-in 310-city list. Search anywhere in India below or try another term.</p></div>';
      renderDynamicSearchButton(q);
      return;
    }

    appendCityBatch(matches, 0, visibleLimit);

    if (matches.length > visibleLimit) {
      const moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.className = "btn btn-outline btn-sm btn-full mt-sm";
      moreBtn.textContent = "Show More Cities (" + (matches.length - visibleLimit) + " remaining)";
      moreBtn.addEventListener("click", function () {
        const prev = visibleLimit;
        visibleLimit += 40;
        moreBtn.remove();
        appendCityBatch(matches, prev, visibleLimit);
        if (matches.length > visibleLimit) {
          moreBtn.textContent = "Show More Cities (" + (matches.length - visibleLimit) + " remaining)";
          cityListEl.appendChild(moreBtn);
        }
        renderDynamicSearchButton(q);
      });
      cityListEl.appendChild(moreBtn);
    }

    renderDynamicSearchButton(q);
  }

  searchInput.addEventListener("input", function () { renderCityList(true); });
  stateSelect.addEventListener("change", function () { renderCityList(true); });
  overlay.querySelector("#close-loc-modal").addEventListener("click", function () {
    overlay.remove();
  });

  geoBtn.addEventListener("click", function () {
    if (!navigator.geolocation) {
      geoStatus.className = "alert-banner alert-warning";
      geoStatus.textContent = "Geolocation is not supported by your browser. Please search or select your city manually below.";
      return;
    }
    geoStatus.className = "alert-banner alert-info";
    geoStatus.textContent = "Detecting your current location...";
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        const nearest = findNearestIndianCity(pos.coords.latitude, pos.coords.longitude);
        geoStatus.className = "alert-banner alert-success";
        geoStatus.textContent = "Detected nearest city: " + nearest.name + ", " + nearest.state + ".";
        setTimeout(function () {
          selectCity(nearest);
        }, 500);
      },
      function () {
        geoStatus.className = "alert-banner alert-warning";
        geoStatus.textContent = "Could not detect your location (permission denied or unavailable). Please select your city manually below.";
      },
      { timeout: 8000 }
    );
  });

  renderCityList();
  searchInput.focus();
}
