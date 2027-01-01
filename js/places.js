const GOOGLE_SEARCH_CACHE = {};
const GOOGLE_IN_FLIGHT_SEARCHES = {};
const GOOGLE_LOCATION_CACHE = {};
const GOOGLE_LOCATION_IN_FLIGHT = {};
let googlePlacesCooldownUntil = 0;
let googlePlacesCooldownError = null;
let googleMapsLoaded = false;
let googleMapsLoading = false;
const googleMapsCallbacks = [];

function getPlacesCooldownError() {
  const now = Date.now();
  if (googlePlacesCooldownUntil > now && googlePlacesCooldownError) {
    return googlePlacesCooldownError;
  }
  try {
    const raw = sessionStorage.getItem("caresphere_gp_cooldown");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.until > now && parsed.error) {
        googlePlacesCooldownUntil = parsed.until;
        googlePlacesCooldownError = parsed.error;
        return parsed.error;
      }
      sessionStorage.removeItem("caresphere_gp_cooldown");
    }
  } catch (e) {

  }
  return null;
}

function setPlacesCooldown(reason, message, durationMs) {
  const errObj = { ok: false, reason: reason, message: message, providers: [], nextPageToken: null };
  const until = Date.now() + (durationMs || 60000);
  googlePlacesCooldownUntil = until;
  googlePlacesCooldownError = errObj;
  try {
    sessionStorage.setItem("caresphere_gp_cooldown", JSON.stringify({ until: until, error: errObj }));
  } catch (e) {

  }
}

function hasGeoapifyApiKey() {
  return typeof GEOAPIFY_API_KEY !== "undefined" &&
    GEOAPIFY_API_KEY &&
    GEOAPIFY_API_KEY !== "PASTE_YOUR_GEOAPIFY_API_KEY_HERE";
}

function hasRealGoogleKey() {
  return typeof GOOGLE_MAPS_API_KEY !== "undefined" &&
    GOOGLE_MAPS_API_KEY &&
    GOOGLE_MAPS_API_KEY !== "PASTE_YOUR_API_KEY_HERE";
}

function hasGoogleApiKey() {
  return hasGeoapifyApiKey() || hasRealGoogleKey();
}

function buildDirectionsUrl(lat, lng, placeId, name) {
  let url = "https://www.google.com/maps/dir/?api=1";
  if (typeof lat === "number" && typeof lng === "number") {
    url += "&destination=" + encodeURIComponent(lat + "," + lng);
  } else if (name) {
    url += "&destination=" + encodeURIComponent(name);
  }
  if (placeId && placeId.indexOf("ChIJ") === 0) {
    url += "&destination_place_id=" + encodeURIComponent(placeId);
  }
  return url;
}

function getGeoapifyCategories(category) {
  if (category === "hospitals") return "healthcare.hospital";
  if (category === "doctors" || category === "clinics") return "healthcare.clinic_or_praxis,healthcare.dentist";
  if (category === "medical_stores" || category === "pharmacies") return "healthcare.pharmacy,commercial.health_and_beauty.pharmacy";
  if (category === "diagnostics") return "healthcare";
  return "healthcare.hospital,healthcare.clinic_or_praxis,healthcare.dentist";
}

function isDiagnosticGeoapifyFeature(props) {
  const cats = Array.isArray(props.categories) ? props.categories.join(" ").toLowerCase() : "";
  const name = String(props.name || "").toLowerCase();
  const raw = (props.datasource && props.datasource.raw) ? JSON.stringify(props.datasource.raw).toLowerCase() : "";
  if (cats.indexOf("pharmacy") !== -1) return false;
  const hay = name + " " + cats + " " + raw;
  const kws = ["diagnostic", "pathology", "laboratory", "lab", "scan", "imaging", "radiology", "x-ray", "xray", "mri", "ultrasound", "blood", "thyrocare", "lal path", "metropolis", "srl"];
  for (let i = 0; i < kws.length; i++) {
    if (hay.indexOf(kws[i]) !== -1) return true;
  }
  return false;
}

function inferGeoapifyCategory(props, requestedCategory) {
  if (requestedCategory === "diagnostics") return "diagnostics";
  if (requestedCategory === "medical_stores" || requestedCategory === "pharmacies") return "pharmacies";
  const cats = Array.isArray(props.categories) ? props.categories.join(" ").toLowerCase() : "";
  const name = String(props.name || "").toLowerCase();
  if (cats.indexOf("healthcare.hospital") !== -1 || name.indexOf("hospital") !== -1 || name.indexOf("aiims") !== -1) {
    return requestedCategory === "clinics" && name.indexOf("clinic") !== -1 ? "clinics" : "hospitals";
  }
  if (cats.indexOf("healthcare.pharmacy") !== -1) return "pharmacies";
  if (requestedCategory === "clinics") return "clinics";
  if (requestedCategory === "doctors") return "doctors";
  if (name.indexOf("dr.") === 0 || name.indexOf("dr ") === 0) return "doctors";
  return "clinics";
}

function mapGeoapifyFeatureToProvider(feature, requestedCategory, cityObj) {
  const props = (feature && feature.properties) ? feature.properties : (feature || {});
  const raw = (props.datasource && props.datasource.raw) ? props.datasource.raw : {};
  const cat = inferGeoapifyCategory(props, requestedCategory);
  const lat = typeof props.lat === "number" ? props.lat : (feature && feature.geometry && Array.isArray(feature.geometry.coordinates) ? feature.geometry.coordinates[1] : cityObj.lat);
  const lng = typeof props.lon === "number" ? props.lon : (feature && feature.geometry && Array.isArray(feature.geometry.coordinates) ? feature.geometry.coordinates[0] : cityObj.lng);
  const dist = (typeof props.distance === "number")
    ? Math.round((props.distance / 1000) * 10) / 10
    : (typeof calculateStraightLineKm === "function" ? calculateStraightLineKm(cityObj.lat, cityObj.lng, lat, lng) : 0);

  const catLabels = {
    doctors: "Doctor",
    clinics: "Clinic",
    hospitals: "Hospital",
    diagnostics: "Diagnostic Centre / Lab",
    pharmacies: "Medical Store / Pharmacy"
  };

  const nameText = props.name || props.address_line1 || catLabels[cat] || "Healthcare Provider";
  const localityText = props.formatted || [props.address_line1, props.address_line2].filter(Boolean).join(", ") || cityObj.name;
  const phoneVal = raw.phone || raw["contact:phone"] || raw["contact:mobile"] || "Information unavailable";
  const webVal = raw.website || raw["contact:website"] || "Information unavailable";
  const hoursVal = raw.opening_hours || "Information unavailable";
  const pid = String(props.place_id || ("osm-" + lat + "-" + lng));

  return {
    id: pid,
    placeId: pid,
    city: cityObj.name,
    isGooglePlace: false,
    isGeoapifyPlace: true,
    isRealData: true,
    isFictionalDemo: false,
    isOutsideCity: dist > 20,
    category: cat,
    categoryLabel: catLabels[cat] || "Healthcare",
    name: nameText,
    subtitle: (catLabels[cat] || "Healthcare") + " · OpenStreetMap",
    specialization: catLabels[cat] || "Healthcare",
    treatmentTypes: [catLabels[cat] || "Healthcare"],
    locality: localityText,
    areaKey: cityObj.name.toLowerCase(),
    lat: lat,
    lng: lng,
    distanceKm: dist,
    price: null,
    priceLabel: "Information unavailable",
    rating: null,
    reviewCount: 0,
    ratingLabel: "Information unavailable",
    waitMinutes: null,
    waitLabel: "Information unavailable",
    verified: false,
    verificationLabel: "",
    regNumber: "Information unavailable",
    regSource: "OpenStreetMap / Geoapify",
    availableToday: false,
    facilities: [],
    hours: hoursVal,
    phone: phoneVal,
    website: webVal,
    reviews: [],
    detailPage: getDetailPageForCategory(cat, pid) + "&src=geoapify",
    image: getCategoryDefaultImage(cat)
  };
}

function getPlacePhotoUrl(photoName, maxWidth) {
  if (!photoName || !hasGoogleApiKey()) return null;
  const w = maxWidth || 600;
  return "https://places.googleapis.com/v1/" + photoName + "/media?maxWidthPx=" + w + "&key=" + encodeURIComponent(GOOGLE_MAPS_API_KEY);
}

function getCategorySearchPhrase(category) {
  if (category === "hospitals") return "hospitals";
  if (category === "clinics") return "medical clinics";
  if (category === "doctors") return "doctors";
  if (category === "diagnostics") return "diagnostic centres and pathology laboratories";
  if (category === "dental") return "dental clinics";
  return "hospitals clinics doctors";
}

function getStateAbbreviation(stateName) {
  const map = {
    "Andaman and Nicobar Islands": "AN",
    "Andhra Pradesh": "AP",
    "Arunachal Pradesh": "AR",
    "Assam": "AS",
    "Bihar": "BR",
    "Chandigarh": "CH",
    "Chhattisgarh": "CG",
    "Dadra and Nagar Haveli and Daman and Diu": "DD",
    "Delhi": "DL",
    "Goa": "GA",
    "Gujarat": "GJ",
    "Haryana": "HR",
    "Himachal Pradesh": "HP",
    "Jammu and Kashmir": "JK",
    "Jharkhand": "JH",
    "Karnataka": "KA",
    "Kerala": "KL",
    "Ladakh": "LA",
    "Lakshadweep": "LD",
    "Madhya Pradesh": "MP",
    "Maharashtra": "MH",
    "Manipur": "MN",
    "Meghalaya": "ML",
    "Mizoram": "MZ",
    "Nagaland": "NL",
    "Odisha": "OD",
    "Puducherry": "PY",
    "Punjab": "PB",
    "Rajasthan": "RJ",
    "Sikkim": "SK",
    "Tamil Nadu": "TN",
    "Telangana": "TG",
    "Tripura": "TR",
    "Uttar Pradesh": "UP",
    "Uttarakhand": "UK",
    "West Bengal": "WB"
  };
  return map[stateName] || "IN";
}

function classifyPlacesApiError(status, message) {
  const msg = String(message || "").toLowerCase();
  if (status === 429 || msg.indexOf("quota") !== -1 || msg.indexOf("billing") !== -1 || msg.indexOf("resource_exhausted") !== -1) {
    return "billing_or_quota";
  }
  if (status === 401 || status === 403 || msg.indexOf("api key") !== -1 || msg.indexOf("permission") !== -1 || msg.indexOf("denied") !== -1 || msg.indexOf("referer") !== -1) {
    return "permission_denied";
  }
  return "api_error";
}

function searchIndiaLocations(query, callback) {
  if (!hasGoogleApiKey() || !query || !query.trim()) {
    callback({ ok: false, locations: [] });
    return;
  }
  const cleanQuery = query.trim();
  const textQuery = cleanQuery.toLowerCase().indexOf("india") !== -1 ? cleanQuery : (cleanQuery + ", India");
  const locKey = textQuery.toLowerCase();

  if (GOOGLE_LOCATION_CACHE[locKey]) {
    callback(GOOGLE_LOCATION_CACHE[locKey]);
    return;
  }
  try {
    const cachedLocRaw = sessionStorage.getItem("caresphere_loc_" + locKey);
    if (cachedLocRaw) {
      const parsedLoc = JSON.parse(cachedLocRaw);
      if (parsedLoc && Array.isArray(parsedLoc.locations)) {
        GOOGLE_LOCATION_CACHE[locKey] = parsedLoc;
        callback(parsedLoc);
        return;
      }
    }
  } catch (e) {

  }

  const cooldownErr = getPlacesCooldownError();
  if (cooldownErr) {
    callback({ ok: false, error: cooldownErr.message, locations: [] });
    return;
  }

  if (GOOGLE_LOCATION_IN_FLIGHT[locKey]) {
    GOOGLE_LOCATION_IN_FLIGHT[locKey].push(callback);
    return;
  }
  GOOGLE_LOCATION_IN_FLIGHT[locKey] = [callback];

  function finishLocationLookup(resObj) {
    const cbs = GOOGLE_LOCATION_IN_FLIGHT[locKey] || [];
    delete GOOGLE_LOCATION_IN_FLIGHT[locKey];
    for (let k = 0; k < cbs.length; k++) {
      cbs[k](resObj);
    }
  }

  if (hasGeoapifyApiKey()) {
    const geoLocUrl = "https://api.geoapify.com/v1/geocode/search?text=" + encodeURIComponent(textQuery) +
      "&filter=countrycode:in&limit=8&apiKey=" + encodeURIComponent(GEOAPIFY_API_KEY);
    fetch(geoLocUrl)
      .then(function (resp) {
        if (!resp.ok) {
          const err = new Error("Location lookup status " + resp.status);
          err.httpStatus = resp.status;
          throw err;
        }
        return resp.json();
      })
      .then(function (data) {
        const feats = data.features || [];
        const locs = [];
        for (let i = 0; i < feats.length; i++) {
          const p = feats[i].properties || {};
          if (typeof p.lat !== "number" || typeof p.lon !== "number") continue;
          const disp = p.city || p.town || p.village || p.name || p.address_line1 || cleanQuery;
          const stateName = p.state || "";
          locs.push({
            name: disp,
            state: stateName || "India",
            code: getStateAbbreviation(stateName),
            district: p.county || p.state_district || "",
            popular: false,
            hasDemoData: false,
            isDynamicLocation: true,
            formattedAddress: p.formatted || disp,
            localities: [],
            pincodes: [],
            lat: p.lat,
            lng: p.lon
          });
        }
        const locResObj = { ok: true, locations: locs };
        GOOGLE_LOCATION_CACHE[locKey] = locResObj;
        try {
          sessionStorage.setItem("caresphere_loc_" + locKey, JSON.stringify(locResObj));
        } catch (e) {

        }
        finishLocationLookup(locResObj);
      })
      .catch(function (err) {
        if (err && (err.httpStatus === 429 || err.httpStatus === 403 || err.httpStatus === 401)) {
          setPlacesCooldown(classifyPlacesApiError(err.httpStatus, err.message), err.message, 60000);
        }
        finishLocationLookup({ ok: false, error: err.message, locations: [] });
      });
    return;
  }

  fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": GOOGLE_MAPS_API_KEY,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.addressComponents"
    },
    body: JSON.stringify({
      textQuery: textQuery,
      regionCode: "IN",
      maxResultCount: 8
    })
  })
    .then(function (resp) {
      if (!resp.ok) {
        const err = new Error("Location lookup status " + resp.status);
        err.httpStatus = resp.status;
        throw err;
      }
      return resp.json();
    })
    .then(function (data) {
      const raw = data.places || [];
      const locs = [];
      for (let i = 0; i < raw.length; i++) {
        const p = raw[i];
        if (!p.location) continue;
        let stateName = "";
        let districtName = "";
        const comps = p.addressComponents || [];
        for (let j = 0; j < comps.length; j++) {
          const types = comps[j].types || [];
          if (types.indexOf("administrative_area_level_1") !== -1) {
            stateName = comps[j].longText || "";
          }
          if (types.indexOf("administrative_area_level_2") !== -1 || types.indexOf("administrative_area_level_3") !== -1) {
            if (!districtName) districtName = comps[j].longText || "";
          }
        }
        const disp = (p.displayName && p.displayName.text) ? p.displayName.text : cleanQuery;
        locs.push({
          name: disp,
          state: stateName || "India",
          code: getStateAbbreviation(stateName),
          district: districtName || "",
          popular: false,
          hasDemoData: false,
          isDynamicLocation: true,
          formattedAddress: p.formattedAddress || disp,
          localities: [],
          pincodes: [],
          lat: p.location.latitude,
          lng: p.location.longitude
        });
      }
      const locResObj = { ok: true, locations: locs };
      GOOGLE_LOCATION_CACHE[locKey] = locResObj;
      try {
        sessionStorage.setItem("caresphere_loc_" + locKey, JSON.stringify(locResObj));
      } catch (e) {

      }
      finishLocationLookup(locResObj);
    })
    .catch(function (err) {
      if (err && (err.httpStatus === 429 || err.httpStatus === 403)) {
        setPlacesCooldown(classifyPlacesApiError(err.httpStatus, err.message), err.message, 60000);
      }
      finishLocationLookup({ ok: false, error: err.message, locations: [] });
    });
}

function detectHealthcareSearchIntent(queryText) {
  const q = String(queryText || "").trim().toLowerCase();
  if (!q) return "all";
  const hasClinic = /\b(clinic|clinics|polyclinic|polyclinics|dental clinic|dispensary)\b/.test(q);
  const hasHospital = /\b(hospital|hospitals|aiims|medical college|nursing home|trauma centre|trauma center)\b/.test(q);
  const hasDoctor = /\b(doctor|doctors|dr\.|physician|physicians)\b/.test(q);
  if (hasClinic && !hasHospital) return "clinics";
  if (hasHospital && !hasClinic) return "hospitals";
  if (hasDoctor && !hasHospital && !hasClinic) return "doctors";
  return "all";
}

function isNonHealthcareQuery(queryText) {
  const q = String(queryText || "").trim().toLowerCase();
  if (!q) return false;
  const pharmacyWords = [
    "pharmacy", "pharmacies", "medical store", "medical stores", "medical hall",
    "chemist", "chemists", "drugstore", "drugstores", "medstore", "medicos", "aushadhalaya"
  ];
  for (let i = 0; i < pharmacyWords.length; i++) {
    if (q.indexOf(pharmacyWords[i]) !== -1) return true;
  }
  const medicalAllow = [
    "hospital", "doctor", "dr ", "dr.", "clinic", "dentist", "dental", "medical",
    "diagnostic", "pathology", "lab", "laboratory", "scan", "mri", "x-ray", "xray",
    "blood", "cardio", "derma", "ortho", "neuro", "pediatric", "paediatric",
    "gynae", "gynec", "obstetric", "ophthalm", "eye", "ent", "urolog", "nephro",
    "endocrin", "diabet", "oncolog", "pulmon", "psychiatr", "physio", "health",
    "care", "aiims", "apollo", "fortis", "medanta", "manipal", "narayana", "max ",
    "emergency", "ambulance", "icu", "therapy", "nursing"
  ];
  for (let i = 0; i < medicalAllow.length; i++) {
    if (q.indexOf(medicalAllow[i]) !== -1) return false;
  }
  const nonMedical = [
    "restaurant", "cafe", "coffee", "hotel", "motel", "resort", "lodge",
    "shopping mall", "mall", "supermarket", "grocery", "market",
    "school", "college", "university", "park", "garden",
    "railway station", "train station", "metro station", "bus station", "bus stand",
    "airport", "tourist", "museum", "cinema", "movie", "theatre", "theater",
    "petrol", "gas station", "bank", "atm", "salon", "gym", "stadium", "temple"
  ];
  for (let i = 0; i < nonMedical.length; i++) {
    if (q.indexOf(nonMedical[i]) !== -1) return true;
  }
  return false;
}

function isValidHealthcarePlace(place, requestedCategory) {
  if (!place) return false;
  const primaryType = String(place.primaryType || "").toLowerCase();
  const types = (place.types || []).map(function (t) { return String(t).toLowerCase(); });
  const nameLower = ((place.displayName && place.displayName.text) ? place.displayName.text : "").toLowerCase();

  if (primaryType === "pharmacy" || primaryType === "drugstore" || primaryType === "veterinary_care") {
    return false;
  }
  const hardBlocked = ["pharmacy", "drugstore", "veterinary_care"];
  for (let i = 0; i < hardBlocked.length; i++) {
    if (types.indexOf(hardBlocked[i]) !== -1 && primaryType !== "hospital" && types.indexOf("hospital") === -1) {
      return false;
    }
  }
  const storeNameWords = ["medical hall", "medical store", "chemist", "druggist", "pharmacy", "medicos", "medstore", "aushadhalaya"];
  const clinicalNameWords = ["hospital", "clinic", "nursing home", "polyclinic", "institute", "aiims"];
  let hasStoreName = false;
  for (let i = 0; i < storeNameWords.length; i++) {
    if (nameLower.indexOf(storeNameWords[i]) !== -1) {
      hasStoreName = true;
      break;
    }
  }
  if (hasStoreName) {
    let hasClinicalName = false;
    for (let i = 0; i < clinicalNameWords.length; i++) {
      if (nameLower.indexOf(clinicalNameWords[i]) !== -1) {
        hasClinicalName = true;
        break;
      }
    }
    if (!hasClinicalName && primaryType !== "hospital") {
      return false;
    }
  }

  const primaryClinical = [
    "hospital", "doctor", "medical_clinic", "clinic", "dentist", "dental_clinic",
    "physiotherapist", "chiropractor", "optometrist", "psychologist"
  ];
  const diagTypes = ["medical_lab", "diagnostic_center", "laboratory"];
  let hasPrimaryClinical = primaryClinical.indexOf(primaryType) !== -1;
  for (let i = 0; !hasPrimaryClinical && i < primaryClinical.length; i++) {
    if (types.indexOf(primaryClinical[i]) !== -1) {
      hasPrimaryClinical = true;
    }
  }
  let hasDiagType = diagTypes.indexOf(primaryType) !== -1;
  for (let i = 0; !hasDiagType && i < diagTypes.length; i++) {
    if (types.indexOf(diagTypes[i]) !== -1) {
      hasDiagType = true;
    }
  }

  if (requestedCategory === "diagnostics") {
    if (hasDiagType || hasPrimaryClinical) return true;
  } else {
    if (hasDiagType && !hasPrimaryClinical) {
      return false;
    }
    if (hasPrimaryClinical) {
      if (requestedCategory === "hospitals") {
        return primaryType === "hospital" || types.indexOf("hospital") !== -1 || nameLower.indexOf("hospital") !== -1 || nameLower.indexOf("aiims") !== -1 || nameLower.indexOf("medical college") !== -1;
      }
      if (requestedCategory === "clinics") {
        if (primaryType === "hospital" && nameLower.indexOf("clinic") === -1) return false;
        return true;
      }
      if (requestedCategory === "doctors") {
        if (primaryType === "hospital" && nameLower.indexOf("dr") === -1 && nameLower.indexOf("doctor") === -1) return false;
        return true;
      }
      return true;
    }
  }

  const excludedTypes = [
    "restaurant", "cafe", "bar", "bakery", "food", "meal_takeaway", "meal_delivery",
    "lodging", "hotel", "motel", "resort_hotel", "shopping_mall", "department_store",
    "supermarket", "grocery_store", "store", "clothing_store", "electronics_store",
    "school", "primary_school", "secondary_school", "university", "college",
    "park", "amusement_park", "train_station", "transit_station", "subway_station",
    "bus_station", "airport", "tourist_attraction", "museum", "movie_theater",
    "stadium", "gym", "spa", "beauty_salon", "hair_care", "pharmacy", "drugstore",
    "locality", "sublocality", "political", "administrative_area_level_1",
    "administrative_area_level_2", "postal_code", "country", "street_address",
    "route", "real_estate_agency", "bank", "atm", "gas_station", "car_repair", "place_of_worship"
  ];
  for (let i = 0; i < excludedTypes.length; i++) {
    if (types.indexOf(excludedTypes[i]) !== -1) {
      return false;
    }
  }

  if (types.indexOf("health") !== -1) {
    const medWords = ["hospital", "clinic", "doctor", "dr.", "medical", "health", "care", "dental", "diagnostic", "pathology", "lab", "scan", "nursing", "institute", "aiims", "centre", "center"];
    for (let i = 0; i < medWords.length; i++) {
      if (nameLower.indexOf(medWords[i]) !== -1) return true;
    }
  }
  return false;
}

function matchIndianCityByQuery(queryText) {
  const q = String(queryText || "").trim().toLowerCase();
  if (!q || typeof INDIAN_CITIES === "undefined" || !Array.isArray(INDIAN_CITIES)) return null;
  const isPin = /^\d{6}$/.test(q);
  for (let i = 0; i < INDIAN_CITIES.length; i++) {
    const c = INDIAN_CITIES[i];
    if (isPin) {
      if (Array.isArray(c.pincodes) && c.pincodes.indexOf(q) !== -1) return c;
    } else if (c.name && c.name.toLowerCase() === q) {
      return c;
    }
  }
  return null;
}

function isLikelyLocationOnlyQuery(queryText) {
  const q = String(queryText || "").trim().toLowerCase();
  if (!q || isNonHealthcareQuery(q)) return false;
  const medOrIntent = [
    "hospital", "doctor", "dr ", "dr.", "clinic", "dentist", "dental", "medical",
    "diagnostic", "pathology", "lab", "laboratory", "scan", "mri", "x-ray", "xray",
    "blood", "cardio", "derma", "ortho", "neuro", "pediatric", "paediatric",
    "gynae", "gynec", "obstetric", "ophthalm", "eye", "ent", "urolog", "nephro",
    "endocrin", "diabet", "oncolog", "pulmon", "psychiatr", "physio", "health",
    "care", "aiims", "apollo", "fortis", "medanta", "manipal", "narayana", "max ",
    "emergency", "ambulance", "icu", "therapy", "nursing", "near me", "nearby"
  ];
  for (let i = 0; i < medOrIntent.length; i++) {
    if (q.indexOf(medOrIntent[i]) !== -1) return false;
  }
  return true;
}

function extractMentionedCity(queryText) {
  const q = String(queryText || "").trim().toLowerCase();
  if (!q || typeof INDIAN_CITIES === "undefined" || !Array.isArray(INDIAN_CITIES)) return null;
  for (let i = 0; i < INDIAN_CITIES.length; i++) {
    const c = INDIAN_CITIES[i];
    if (!c.name || c.name.length < 3) continue;
    const cn = c.name.toLowerCase();
    const idx = q.indexOf(cn);
    if (idx !== -1) {
      const before = idx === 0 ? " " : q[idx - 1];
      const after = idx + cn.length >= q.length ? " " : q[idx + cn.length];
      if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) {
        return c;
      }
    }
  }
  return null;
}

function extractLandmarkPhrase(queryText) {
  const raw = String(queryText || "").trim();
  const match = raw.match(/\b(?:near|around|close to|opposite|by)\s+(.+)$/i);
  if (!match || !match[1]) return "";
  const candidate = match[1].trim();
  if (/^me$/i.test(candidate)) return "";
  return candidate;
}

function resolveSearchTargetCity(queryText, fallbackCityObj, callback) {
  const raw = String(queryText || "").trim();
  const exactCity = matchIndianCityByQuery(raw);
  if (exactCity) {
    callback({ cityObj: exactCity, isLocationOnly: true });
    return;
  }
  const mentioned = extractMentionedCity(raw);
  const baseCity = mentioned || fallbackCityObj;
  const landmark = extractLandmarkPhrase(raw);
  if (landmark) {
    const cleanLandmark = landmark.replace(/^an?\s+/i, "").trim();
    const lookupStr = (mentioned || cleanLandmark.toLowerCase().indexOf(baseCity.name.toLowerCase()) !== -1)
      ? cleanLandmark
      : (cleanLandmark + " in " + baseCity.name);
    searchIndiaLocations(lookupStr, function (locRes) {
      if (locRes && locRes.ok && locRes.locations && locRes.locations.length > 0) {
        const loc = locRes.locations[0];
        callback({
          cityObj: {
            name: baseCity.name,
            state: loc.state || baseCity.state,
            code: loc.code || baseCity.code,
            lat: loc.lat,
            lng: loc.lng,
            isLandmark: true,
            landmarkName: loc.name
          },
          isLocationOnly: false
        });
      } else {
        callback({ cityObj: baseCity, isLocationOnly: false });
      }
    });
    return;
  }
  if (isLikelyLocationOnlyQuery(raw)) {
    searchIndiaLocations(raw, function (locRes) {
      if (locRes && locRes.ok && locRes.locations && locRes.locations.length > 0) {
        callback({ cityObj: locRes.locations[0], isLocationOnly: true });
      } else {
        callback({ cityObj: fallbackCityObj, isLocationOnly: false });
      }
    });
    return;
  }
  callback({ cityObj: baseCity, isLocationOnly: false });
}

function inferCategoryFromPlaceTypes(place, requestedCategory) {
  if (requestedCategory === "diagnostics") return "diagnostics";
  const pt = String((place && place.primaryType) || "").toLowerCase();
  const t = ((place && place.types) || []).join(" ").toLowerCase();
  const n = ((place && place.displayName && place.displayName.text) ? place.displayName.text : "").toLowerCase();

  if (pt === "hospital") return "hospitals";
  if (pt === "medical_clinic" || pt === "dental_clinic" || pt === "clinic") return "clinics";
  if (pt === "doctor" || pt === "dentist" || pt === "physiotherapist" || pt === "chiropractor" || pt === "optometrist" || pt === "psychologist") return "doctors";

  if (t.indexOf("medical_clinic") !== -1 || t.indexOf("dental_clinic") !== -1 || t.indexOf("clinic") !== -1 || (n.indexOf("clinic") !== -1 && n.indexOf("hospital") === -1)) {
    return "clinics";
  }
  if (t.indexOf("hospital") !== -1 || n.indexOf("hospital") !== -1 || n.indexOf("aiims") !== -1) {
    return "hospitals";
  }
  if (t.indexOf("doctor") !== -1 || t.indexOf("dentist") !== -1 || t.indexOf("physiotherapist") !== -1) {
    return "doctors";
  }
  if (requestedCategory === "hospitals" || requestedCategory === "clinics" || requestedCategory === "doctors") {
    return requestedCategory;
  }
  return "doctors";
}

function mapGooglePlaceToProvider(place, requestedCategory, cityObj) {
  const nameText = (place.displayName && place.displayName.text) ? place.displayName.text : "Healthcare Provider";
  const cat = inferCategoryFromPlaceTypes(place, requestedCategory);
  const lat = place.location ? place.location.latitude : cityObj.lat;
  const lng = place.location ? place.location.longitude : cityObj.lng;
  const dist = typeof calculateStraightLineKm === "function"
    ? calculateStraightLineKm(cityObj.lat, cityObj.lng, lat, lng)
    : 0;

  let photoUrl = getCategoryDefaultImage(cat);
  if (place.photos && place.photos.length > 0 && place.photos[0].name) {
    const u = getPlacePhotoUrl(place.photos[0].name, 600);
    if (u) photoUrl = u;
  }

  const hasRating = typeof place.rating === "number";
  const revCount = typeof place.userRatingCount === "number" ? place.userRatingCount : 0;
  let hoursText = "Information unavailable";
  if (place.regularOpeningHours && place.regularOpeningHours.weekdayDescriptions && place.regularOpeningHours.weekdayDescriptions.length > 0) {
    hoursText = place.regularOpeningHours.weekdayDescriptions[0];
  }

  const catLabels = {
    doctors: "Doctor",
    clinics: "Clinic",
    hospitals: "Hospital",
    diagnostics: "Diagnostic Centre / Lab"
  };

  const rawReviews = place.reviews || [];
  const normalizedReviews = [];
  for (let i = 0; i < rawReviews.length; i++) {
    const rv = rawReviews[i];
    const rvAuthor = (rv.authorAttribution && rv.authorAttribution.displayName) ? rv.authorAttribution.displayName : (rv.author || "Patient");
    const rvText = (rv.text && typeof rv.text === "object") ? (rv.text.text || "") : (rv.text || "");
    const rvTime = rv.relativePublishTimeDescription || rv.time || "";
    normalizedReviews.push({
      author: rvAuthor,
      rating: rv.rating || null,
      time: rvTime,
      text: rvText
    });
  }

  const addrLower = (place.formattedAddress || "").toLowerCase();
  const cityLower = (cityObj.name || "").toLowerCase();
  const isOutsideCity = !!(cityLower && addrLower && addrLower.indexOf(cityLower) === -1 && dist > 15);

  return {
    id: place.id,
    placeId: place.id,
    city: cityObj.name,
    isGooglePlace: true,
    isRealData: true,
    isFictionalDemo: false,
    isOutsideCity: isOutsideCity,
    category: cat,
    categoryLabel: catLabels[cat] || "Healthcare",
    name: nameText,
    subtitle: (catLabels[cat] || "Healthcare") + " · Google Places",
    specialization: catLabels[cat] || "Healthcare",
    treatmentTypes: [catLabels[cat] || "Healthcare"],
    locality: place.formattedAddress || cityObj.name,
    areaKey: cityObj.name.toLowerCase(),
    lat: lat,
    lng: lng,
    distanceKm: dist,
    price: null,
    priceLabel: "Information unavailable",
    rating: hasRating ? place.rating : null,
    reviewCount: revCount,
    ratingLabel: hasRating ? place.rating + " ★ (" + revCount + ")" : "Information unavailable",
    waitMinutes: null,
    waitLabel: "Information unavailable",
    verified: false,
    verificationLabel: "",
    regNumber: "Information unavailable",
    regSource: "Google Places API",
    availableToday: false,
    facilities: [],
    hours: hoursText,
    phone: place.nationalPhoneNumber || "Information unavailable",
    website: place.websiteUri || "Information unavailable",
    reviews: normalizedReviews,
    detailPage: getDetailPageForCategory(cat, place.id) + "&src=google",
    image: photoUrl
  };
}

function searchGooglePlaces(category, queryText, cityObj, optionsOrCallback, maybeCallback) {
  let options = {};
  let callback = optionsOrCallback;
  if (typeof optionsOrCallback === "object" && optionsOrCallback !== null) {
    options = optionsOrCallback;
    callback = maybeCallback;
  }

  if (!hasGoogleApiKey()) {
    callback({ ok: false, reason: "no_key", message: "Google Maps API key is not configured in js/config.js.", providers: [], nextPageToken: null });
    return;
  }

  if (category === "stores") {
    callback({ ok: false, reason: "unsupported_category", message: "Category is not active.", providers: [], nextPageToken: null });
    return;
  }

  if (!cityObj || typeof cityObj.lat !== "number" || typeof cityObj.lng !== "number" || isNaN(cityObj.lat) || isNaN(cityObj.lng)) {
    callback({ ok: false, reason: "invalid_location", message: "Selected location coordinates are invalid.", providers: [], nextPageToken: null });
    return;
  }

  if (isNonHealthcareQuery(queryText)) {
    callback({ ok: true, providers: [], nextPageToken: null, nonHealthcareQuery: true, queryUsed: String(queryText || "") });
    return;
  }

  if (options.resolvedTargetCity) {
    runSinglePlacesSearch(options.resolvedTargetCity, !!options.isLocationOnly);
    return;
  }

  resolveSearchTargetCity(queryText, cityObj, function (resolved) {
    runSinglePlacesSearch(resolved.cityObj, resolved.isLocationOnly);
  });

  function runSinglePlacesSearch(targetCityObj, isLocationOnly) {
    let rawTrimmed = (queryText && queryText.trim()) ? queryText.trim() : "";
    if (rawTrimmed.toLowerCase().indexOf("near me") !== -1) {
      rawTrimmed = rawTrimmed.replace(/near\s+me/gi, "").trim();
    }
    const phrase = (rawTrimmed && !isLocationOnly) ? rawTrimmed : getCategorySearchPhrase(category);
    const localityPart = (!isLocationOnly && options.locality && options.locality !== "all") ? (options.locality.replace(/-/g, " ") + ", ") : "";
    const statePart = (targetCityObj.state && targetCityObj.state !== "India") ? (targetCityObj.state + ", ") : "";
    const fullQuery = phrase + " in " + localityPart + targetCityObj.name + ", " + statePart + "India";
    const radiusKm = (typeof options.radiusKm === "number" && options.radiusKm > 0) ? options.radiusKm : 25;
    const biasRadiusMeters = Math.min(50000, Math.max(1000, radiusKm * 1000));
    const pageToken = options.pageToken || null;
    const langCode = typeof getGoogleLanguageCode === "function" ? getGoogleLanguageCode() : "en";
    const cacheKey = category + "|" + fullQuery.toLowerCase() + "|r" + biasRadiusMeters + "|l" + langCode + (pageToken ? "|p" + pageToken : "");

    if (!pageToken && GOOGLE_SEARCH_CACHE[cacheKey]) {
      callback(GOOGLE_SEARCH_CACHE[cacheKey]);
      return;
    }

    if (!pageToken) {
      try {
        const cachedRaw = sessionStorage.getItem("caresphere_gp5_" + cacheKey);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw);
          if (parsed && Array.isArray(parsed.providers)) {
            GOOGLE_SEARCH_CACHE[cacheKey] = parsed;
            callback(parsed);
            return;
          }
        }
      } catch (e) {

      }
    }

    const cooldownErr = getPlacesCooldownError();
    if (cooldownErr) {
      callback(cooldownErr);
      return;
    }

    if (GOOGLE_IN_FLIGHT_SEARCHES[cacheKey]) {
      GOOGLE_IN_FLIGHT_SEARCHES[cacheKey].push(callback);
      return;
    }
    GOOGLE_IN_FLIGHT_SEARCHES[cacheKey] = [callback];

    function finishSearch(resObj) {
      const cbs = GOOGLE_IN_FLIGHT_SEARCHES[cacheKey] || [];
      delete GOOGLE_IN_FLIGHT_SEARCHES[cacheKey];
      for (let k = 0; k < cbs.length; k++) {
        cbs[k](resObj);
      }
    }

    if (hasGeoapifyApiKey()) {
      const geoCats = getGeoapifyCategories(category);
      const geoOffset = pageToken ? (Number(pageToken) || 0) : 0;
      const geoUrl = "https://api.geoapify.com/v2/places?categories=" + encodeURIComponent(geoCats) +
        "&filter=" + encodeURIComponent("circle:" + targetCityObj.lng + "," + targetCityObj.lat + "," + biasRadiusMeters) +
        "&bias=" + encodeURIComponent("proximity:" + targetCityObj.lng + "," + targetCityObj.lat) +
        "&limit=20&offset=" + geoOffset +
        "&lang=" + encodeURIComponent(langCode || "en") +
        "&apiKey=" + encodeURIComponent(GEOAPIFY_API_KEY);

      fetch(geoUrl)
        .then(function (resp) {
          if (!resp.ok) {
            return resp.json().then(function (errData) {
              const msg = (errData && errData.message) ? errData.message : ("Geoapify status " + resp.status);
              const err = new Error(msg);
              err.httpStatus = resp.status;
              throw err;
            }).catch(function (innerErr) {
              if (innerErr && innerErr.httpStatus) throw innerErr;
              const err = new Error("Geoapify status " + resp.status);
              err.httpStatus = resp.status;
              throw err;
            });
          }
          return resp.json();
        })
        .then(function (data) {
          const features = data.features || [];
          const mapped = [];
          const seen = {};
          const kwLower = (!isLocationOnly && rawTrimmed && ["hospitals", "hospital", "clinics", "clinic", "doctors", "doctor", "medical", "diagnostics", "diagnostic"].indexOf(rawTrimmed.toLowerCase()) === -1)
            ? rawTrimmed.toLowerCase()
            : "";

          for (let i = 0; i < features.length; i++) {
            const props = features[i].properties || {};
            const pid = props.place_id;
            if (!pid || seen[pid]) continue;
            if (category === "diagnostics" && !isDiagnosticGeoapifyFeature(props)) continue;
            if (category !== "medical_stores" && category !== "pharmacies") {
              const cStr = Array.isArray(props.categories) ? props.categories.join(" ").toLowerCase() : "";
              if (cStr.indexOf("pharmacy") !== -1) continue;
            }
            const item = mapGeoapifyFeatureToProvider(features[i], category, targetCityObj);
            if (kwLower && item.name.toLowerCase().indexOf(kwLower) === -1 && item.locality.toLowerCase().indexOf(kwLower) === -1) {
              continue;
            }
            seen[pid] = true;
            mapped.push(item);
          }

          mapped.sort(function (a, b) { return (a.distanceKm || 0) - (b.distanceKm || 0); });
          const nextOffset = features.length >= 20 ? String(geoOffset + 20) : null;
          const resultObj = {
            ok: true,
            providers: mapped,
            nextPageToken: nextOffset,
            queryUsed: fullQuery,
            targetCityObj: targetCityObj
          };
          if (!pageToken) {
            GOOGLE_SEARCH_CACHE[cacheKey] = resultObj;
            try {
              sessionStorage.setItem("caresphere_gp5_" + cacheKey, JSON.stringify(resultObj));
            } catch (e) {

            }
          }
          finishSearch(resultObj);
        })
        .catch(function (err) {
          const reason = err.httpStatus ? classifyPlacesApiError(err.httpStatus, err.message) : "network_error";
          const errResult = { ok: false, reason: reason, message: err.message, providers: [], nextPageToken: null };
          if (err.httpStatus === 429 || err.httpStatus === 403 || err.httpStatus === 401) {
            setPlacesCooldown(reason, err.message, 60000);
          }
          finishSearch(errResult);
        });
      return;
    }

    const reqBody = {
      textQuery: fullQuery,
      regionCode: "IN",
      languageCode: langCode,
      maxResultCount: 20,
      locationBias: {
        circle: {
          center: { latitude: targetCityObj.lat, longitude: targetCityObj.lng },
          radius: biasRadiusMeters
        }
      }
    };
    if (category === "hospitals") {
      reqBody.includedType = "hospital";
    } else if (category === "diagnostics") {
      reqBody.includedType = "medical_lab";
    } else if (category === "doctors" && (!rawTrimmed || isLocationOnly)) {
      reqBody.includedType = "doctor";
    }
    if (pageToken) {
      reqBody.pageToken = pageToken;
    }

    if (hasGeoapifyApiKey()) {
    const geoLocUrl = "https://api.geoapify.com/v1/geocode/search?text=" + encodeURIComponent(textQuery) +
      "&filter=countrycode:in&limit=8&apiKey=" + encodeURIComponent(GEOAPIFY_API_KEY);
    fetch(geoLocUrl)
      .then(function (resp) {
        if (!resp.ok) {
          const err = new Error("Location lookup status " + resp.status);
          err.httpStatus = resp.status;
          throw err;
        }
        return resp.json();
      })
      .then(function (data) {
        const feats = data.features || [];
        const locs = [];
        for (let i = 0; i < feats.length; i++) {
          const p = feats[i].properties || {};
          if (typeof p.lat !== "number" || typeof p.lon !== "number") continue;
          const disp = p.city || p.town || p.village || p.name || p.address_line1 || cleanQuery;
          const stateName = p.state || "";
          locs.push({
            name: disp,
            state: stateName || "India",
            code: getStateAbbreviation(stateName),
            district: p.county || p.state_district || "",
            popular: false,
            hasDemoData: false,
            isDynamicLocation: true,
            formattedAddress: p.formatted || disp,
            localities: [],
            pincodes: [],
            lat: p.lat,
            lng: p.lon
          });
        }
        const locResObj = { ok: true, locations: locs };
        GOOGLE_LOCATION_CACHE[locKey] = locResObj;
        try {
          sessionStorage.setItem("caresphere_loc_" + locKey, JSON.stringify(locResObj));
        } catch (e) {

        }
        finishLocationLookup(locResObj);
      })
      .catch(function (err) {
        if (err && (err.httpStatus === 429 || err.httpStatus === 403 || err.httpStatus === 401)) {
          setPlacesCooldown(classifyPlacesApiError(err.httpStatus, err.message), err.message, 60000);
        }
        finishLocationLookup({ ok: false, error: err.message, locations: [] });
      });
    return;
  }

  fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_MAPS_API_KEY,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.primaryType,places.types,places.photos,nextPageToken"
      },
      body: JSON.stringify(reqBody)
    })
      .then(function (resp) {
        if (!resp.ok) {
          return resp.json().then(function (errData) {
            const msg = (errData && errData.error && errData.error.message) ? errData.error.message : ("Places API status " + resp.status);
            const err = new Error(msg);
            err.httpStatus = resp.status;
            throw err;
          }).catch(function (innerErr) {
            if (innerErr && innerErr.httpStatus) throw innerErr;
            const err = new Error("Places API status " + resp.status);
            err.httpStatus = resp.status;
            throw err;
          });
        }
        return resp.json();
      })
      .then(function (data) {
        const rawPlaces = data.places || [];
        const mapped = [];
        const seen = {};
        for (let i = 0; i < rawPlaces.length; i++) {
          const pid = rawPlaces[i].id;
          if (!pid || seen[pid]) continue;
          if (!isValidHealthcarePlace(rawPlaces[i], category)) continue;
          seen[pid] = true;
          mapped.push(mapGooglePlaceToProvider(rawPlaces[i], category, targetCityObj));
        }
        const resultObj = {
          ok: true,
          providers: mapped,
          nextPageToken: data.nextPageToken || null,
          queryUsed: fullQuery,
          targetCityObj: targetCityObj
        };
        if (!pageToken) {
          GOOGLE_SEARCH_CACHE[cacheKey] = resultObj;
          try {
            sessionStorage.setItem("caresphere_gp5_" + cacheKey, JSON.stringify(resultObj));
          } catch (e) {

          }
        }
        finishSearch(resultObj);
      })
      .catch(function (err) {
        const reason = err.httpStatus ? classifyPlacesApiError(err.httpStatus, err.message) : "network_error";
        const errResult = { ok: false, reason: reason, message: err.message, providers: [], nextPageToken: null };
        if (err.httpStatus === 429 || err.httpStatus === 403) {
          setPlacesCooldown(reason, err.message, 60000);
        }
        finishSearch(errResult);
      });
  }
}

function searchAllHealthcareCategories(queryText, cityObj, options, callback) {
  if (isNonHealthcareQuery(queryText)) {
    callback({ ok: true, providers: [], nextPageToken: null, nonHealthcareQuery: true });
    return;
  }
  resolveSearchTargetCity(queryText, cityObj, function (resolved) {
    const targetCityObj = resolved.cityObj;
    const isLocationOnly = resolved.isLocationOnly;
    const cats = ["hospitals", "clinics", "doctors"];
    const resultsMap = {};
    let doneCount = 0;
    for (let c = 0; c < cats.length; c++) {
      (function (catKey) {
        const opts = {
          radiusKm: options && options.radiusKm ? options.radiusKm : 25,
          locality: options && options.locality ? options.locality : "all",
          resolvedTargetCity: targetCityObj,
          isLocationOnly: isLocationOnly
        };
        searchGooglePlaces(catKey, queryText, targetCityObj, opts, function (res) {
          resultsMap[catKey] = res;
          doneCount++;
          if (doneCount === cats.length) {
            const merged = [];
            const seen = {};
            let anyOk = false;
            let firstErr = null;
            const nextPageTokens = { hospitals: null, clinics: null, doctors: null };
            for (let k = 0; k < cats.length; k++) {
              const cKey = cats[k];
              const r = resultsMap[cKey];
              if (r && r.ok) {
                anyOk = true;
                nextPageTokens[cKey] = r.nextPageToken || null;
                const list = r.providers || [];
                for (let j = 0; j < list.length; j++) {
                  const pid = list[j].placeId || list[j].id;
                  if (!pid || seen[pid]) continue;
                  seen[pid] = true;
                  merged.push(list[j]);
                }
              } else if (r && !firstErr) {
                firstErr = r;
              }
            }
            if (!anyOk && firstErr) {
              callback(firstErr);
              return;
            }
            merged.sort(function (a, b) { return (a.distanceKm || 0) - (b.distanceKm || 0); });
            callback({
              ok: true,
              providers: merged,
              nextPageTokens: nextPageTokens,
              targetCityObj: targetCityObj,
              isLocationOnly: isLocationOnly
            });
          }
        });
      })(cats[c]);
    }
  });
}

function loadMoreAllHealthcareCategories(queryText, targetCityObj, options, tokensMap, callback) {
  const cats = ["hospitals", "clinics", "doctors"].filter(function (c) {
    return tokensMap && tokensMap[c];
  });
  if (cats.length === 0) {
    callback({ ok: true, providers: [], nextPageTokens: { hospitals: null, clinics: null, doctors: null } });
    return;
  }
  const resultsMap = {};
  let doneCount = 0;
  for (let c = 0; c < cats.length; c++) {
    (function (catKey) {
      const opts = {
        radiusKm: options && options.radiusKm ? options.radiusKm : 25,
        locality: options && options.locality ? options.locality : "all",
        pageToken: tokensMap[catKey],
        resolvedTargetCity: targetCityObj,
        isLocationOnly: !!(options && options.isLocationOnly)
      };
      searchGooglePlaces(catKey, queryText, targetCityObj, opts, function (res) {
        resultsMap[catKey] = res;
        doneCount++;
        if (doneCount === cats.length) {
          const merged = [];
          const seen = {};
          const nextTokens = {
            hospitals: null,
            clinics: null,
            doctors: null
          };
          for (let k = 0; k < cats.length; k++) {
            const cKey = cats[k];
            const r = resultsMap[cKey];
            if (r && r.ok) {
              nextTokens[cKey] = r.nextPageToken || null;
              const list = r.providers || [];
              for (let j = 0; j < list.length; j++) {
                const pid = list[j].placeId || list[j].id;
                if (!pid || seen[pid]) continue;
                seen[pid] = true;
                merged.push(list[j]);
              }
            }
          }
          merged.sort(function (a, b) { return (a.distanceKm || 0) - (b.distanceKm || 0); });
          callback({
            ok: true,
            providers: merged,
            nextPageTokens: nextTokens
          });
        }
      });
    })(cats[c]);
  }
}

function fetchGooglePlaceDetails(placeId, category, callback) {
  if (!hasGoogleApiKey() || !placeId) {
    callback(null);
    return;
  }

  try {
    const cached = sessionStorage.getItem("caresphere_gp2_detail_" + placeId);
    if (cached) {
      const parsedDetail = JSON.parse(cached);
      if (parsedDetail && parsedDetail.verificationLabel === "Google Places Listing") {
        parsedDetail.verificationLabel = "";
      }
      callback(parsedDetail);
      return;
    }
  } catch (e) {
    
  }

  if (hasGeoapifyApiKey() && placeId.indexOf("ChIJ") !== 0) {
    const detUrl = "https://api.geoapify.com/v2/place-details?id=" + encodeURIComponent(placeId) +
      "&apiKey=" + encodeURIComponent(GEOAPIFY_API_KEY);
    fetch(detUrl)
      .then(function (resp) {
        if (!resp.ok) throw new Error("Geoapify Place Details status " + resp.status);
        return resp.json();
      })
      .then(function (data) {
        const feat = (data && Array.isArray(data.features) && data.features.length > 0) ? data.features[0] : null;
        if (!feat) {
          callback(null);
          return;
        }
        const cityObj = getActiveCityObject();
        const mapped = mapGeoapifyFeatureToProvider(feat, category, cityObj);
        try {
          sessionStorage.setItem("caresphere_gp2_detail_" + placeId, JSON.stringify(mapped));
        } catch (e) {

        }
        callback(mapped);
      })
      .catch(function () {
        callback(null);
      });
    return;
  }

  fetch("https://places.googleapis.com/v1/places/" + encodeURIComponent(placeId), {
    method: "GET",
    headers: {
      "X-Goog-Api-Key": GOOGLE_MAPS_API_KEY,
      "X-Goog-FieldMask": "id,displayName,formattedAddress,location,nationalPhoneNumber,websiteUri,regularOpeningHours,rating,userRatingCount,reviews,photos,types"
    }
  })
    .then(function (resp) {
      if (!resp.ok) throw new Error("Place Details status " + resp.status);
      return resp.json();
    })
    .then(function (place) {
      const cityObj = getActiveCityObject();
      const mapped = mapGooglePlaceToProvider(place, category, cityObj);
      try {
        sessionStorage.setItem("caresphere_gp2_detail_" + placeId, JSON.stringify(mapped));
      } catch (e) {
        
      }
      callback(mapped);
    })
    .catch(function () {
      callback(null);
    });
}

function loadGoogleMapsScript(callback) {
  if (!hasRealGoogleKey()) {
    callback(false);
    return;
  }
  if (googleMapsLoaded && window.google && window.google.maps) {
    callback(true);
    return;
  }
  googleMapsCallbacks.push(callback);
  if (googleMapsLoading) return;
  googleMapsLoading = true;

  const script = document.createElement("script");
  script.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(GOOGLE_MAPS_API_KEY);
  script.async = true;
  script.onload = function () {
    googleMapsLoaded = true;
    googleMapsLoading = false;
    while (googleMapsCallbacks.length > 0) {
      const cb = googleMapsCallbacks.shift();
      cb(true);
    }
  };
  script.onerror = function () {
    googleMapsLoading = false;
    while (googleMapsCallbacks.length > 0) {
      const cb = googleMapsCallbacks.shift();
      cb(false);
    }
  };
  document.head.appendChild(script);
}

function getCareSphereDarkMapStyles() {
  return [
    { elementType: "geometry", stylers: [{ color: "#15231E" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#101C18" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#B4C4BA" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#F1F5F2" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#A8D5BA" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#1D2D26" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#263831" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#34463D" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#2E4239" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#101C18" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#A8D5BA" }] }
  ];
}

function renderInteractiveMap(containerId, centerLat, centerLng, providersList) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!hasRealGoogleKey()) {
    let cardsHtml = "";
    const count = Math.min((providersList || []).length, 6);
    for (let i = 0; i < count; i++) {
      const p = providersList[i];
      const dUrl = buildDirectionsUrl(p.lat, p.lng, p.placeId || p.id, p.name);
      cardsHtml +=
        '<div class="card" style="padding:12px;text-align:left;">' +
          '<p class="title-sm">' + (p.name || "Healthcare Provider") + '</p>' +
          '<p class="body-sm">' + (p.locality || "") + ' · ' + (p.distanceKm || 0) + ' km (straight-line)</p>' +
          '<div class="flex-row mt-xs" style="gap:10px;">' +
            '<a href="' + p.detailPage + '" class="label-sm" style="color:var(--primary);">View Profile</a>' +
            '<a href="' + dUrl + '" target="_blank" rel="noopener noreferrer" class="label-sm" style="color:var(--primary);">Get Directions</a>' +
          '</div>' +
        '</div>';
    }
    container.innerHTML =
      '<div class="card-cream" style="text-align:center;padding:20px;">' +
        '<p class="title-md">Location Overview</p>' +
        '<p class="body-sm mt-xs">Open any provider in Google Maps for turn-by-turn navigation. Data &copy; OpenStreetMap contributors · Powered by Geoapify.</p>' +
        '<a href="' + buildDirectionsUrl(centerLat, centerLng, "", "") + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm mt-sm">Open Area in Google Maps</a>' +
        (cardsHtml ? '<div class="grid-2 mt-md" style="gap:10px;">' + cardsHtml + '</div>' : '') +
      '</div>';
    return;
  }

  window.gm_authFailure = function () {
    googleMapsLoaded = false;
    container.innerHTML = '<div class="card-cream" style="padding:18px;"><p class="body-sm">Google Maps authentication or billing error. Check Maps JavaScript API enablement, billing, and key restrictions in Google Cloud Console.</p></div>';
  };

  loadGoogleMapsScript(function (ok) {
    if (!ok || !window.google || !window.google.maps) {
      container.innerHTML = '<div class="card-cream" style="padding:18px;"><p class="body-sm">Could not load Google Maps. Check your API key restrictions.</p></div>';
      return;
    }
    container.innerHTML = "";
    container.style.minHeight = "340px";
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const map = new google.maps.Map(container, {
      center: { lat: centerLat, lng: centerLng },
      zoom: 12,
      styles: isDark ? getCareSphereDarkMapStyles() : null
    });
    window.addEventListener("caresphere:themechange", function (e) {
      const nextDark = e.detail && e.detail.theme === "dark";
      map.setOptions({ styles: nextDark ? getCareSphereDarkMapStyles() : null });
    });
    const bounds = new google.maps.LatLngBounds();
    let markerCount = 0;
    const infoWindow = new google.maps.InfoWindow();
    for (let i = 0; i < providersList.length; i++) {
      const p = providersList[i];
      if (typeof p.lat !== "number" || typeof p.lng !== "number") continue;
      const pos = { lat: p.lat, lng: p.lng };
      const marker = new google.maps.Marker({
        position: pos,
        map: map,
        title: p.name
      });
      bounds.extend(pos);
      markerCount++;
      marker.addListener("click", function () {
        const dirUrl = buildDirectionsUrl(p.lat, p.lng, p.placeId || p.id, p.name);
        infoWindow.setContent(
          '<div style="max-width:220px;font-family:Inter,sans-serif;">' +
            '<strong>' + p.name + '</strong><br>' +
            '<span style="font-size:12px;">' + p.locality + '</span><br>' +
            '<span style="font-size:12px;">' + (p.ratingLabel || "Information unavailable") + '</span><br>' +
            '<div style="margin-top:6px;display:flex;gap:8px;">' +
              '<a href="' + p.detailPage + '" style="color:#657166;font-weight:600;font-size:12px;">View Profile</a>' +
              '<a href="' + dirUrl + '" target="_blank" rel="noopener noreferrer" style="color:#657166;font-weight:600;font-size:12px;">Directions</a>' +
            '</div>' +
          '</div>'
        );
        infoWindow.open(map, marker);
      });
    }
    if (markerCount > 1) {
      map.fitBounds(bounds);
    } else if (markerCount === 1) {
      map.setCenter(bounds.getCenter());
      map.setZoom(14);
    }
  });
}
