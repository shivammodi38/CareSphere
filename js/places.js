const GOOGLE_SEARCH_CACHE = {};
let googleMapsLoaded = false;
let googleMapsLoading = false;
const googleMapsCallbacks = [];

function hasGoogleApiKey() {
  return typeof GOOGLE_MAPS_API_KEY !== "undefined" &&
    GOOGLE_MAPS_API_KEY &&
    GOOGLE_MAPS_API_KEY !== "PASTE_YOUR_API_KEY_HERE";
}

function buildDirectionsUrl(lat, lng, placeId, name) {
  let url = "https://www.google.com/maps/dir/?api=1";
  if (typeof lat === "number" && typeof lng === "number") {
    url += "&destination=" + encodeURIComponent(lat + "," + lng);
  } else if (name) {
    url += "&destination=" + encodeURIComponent(name);
  }
  if (placeId && placeId.indexOf("osm-") !== 0 && placeId.indexOf("-") !== 4) {
    url += "&destination_place_id=" + encodeURIComponent(placeId);
  }
  return url;
}

function getPlacePhotoUrl(photoName, maxWidth) {
  if (!photoName || !hasGoogleApiKey()) return null;
  const w = maxWidth || 600;
  return "https://places.googleapis.com/v1/" + photoName + "/media?maxWidthPx=" + w + "&key=" + encodeURIComponent(GOOGLE_MAPS_API_KEY);
}

function getCategorySearchPhrase(category) {
  if (category === "hospitals") return "hospitals";
  if (category === "doctors") return "doctors clinics";
  if (category === "stores") return "pharmacy medical store";
  if (category === "diagnostics") return "diagnostic centre pathology laboratory";
  if (category === "dental") return "dental clinic";
  return "hospital clinic pharmacy diagnostic";
}

function inferCategoryFromPlaceTypes(types, requestedCategory) {
  if (requestedCategory && requestedCategory !== "all") return requestedCategory;
  const t = (types || []).join(" ").toLowerCase();
  if (t.indexOf("pharmacy") !== -1 || t.indexOf("drugstore") !== -1) return "stores";
  if (t.indexOf("hospital") !== -1) return "hospitals";
  if (t.indexOf("doctor") !== -1 || t.indexOf("dentist") !== -1 || t.indexOf("clinic") !== -1) return "doctors";
  return "diagnostics";
}

function mapGooglePlaceToProvider(place, requestedCategory, cityObj) {
  const cat = inferCategoryFromPlaceTypes(place.types, requestedCategory);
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
    doctors: "Doctor / Clinic",
    hospitals: "Hospital",
    stores: "Medical Store / Pharmacy",
    diagnostics: "Diagnostic Centre / Lab"
  };

  const nameText = (place.displayName && place.displayName.text) ? place.displayName.text : "Healthcare Provider";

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

  return {
    id: place.id,
    placeId: place.id,
    city: cityObj.name,
    isGooglePlace: true,
    isRealData: true,
    isFictionalDemo: false,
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
    verificationLabel: "Google Places Listing",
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

function searchGooglePlaces(category, queryText, cityObj, callback) {
  if (!hasGoogleApiKey()) {
    callback({ ok: false, reason: "no_key", providers: [] });
    return;
  }

  const phrase = (queryText && queryText.trim()) ? queryText.trim() : getCategorySearchPhrase(category);
  const fullQuery = phrase + " in " + cityObj.name + ", " + cityObj.state + ", India";
  const cacheKey = category + "|" + fullQuery.toLowerCase();

  if (GOOGLE_SEARCH_CACHE[cacheKey]) {
    callback({ ok: true, providers: GOOGLE_SEARCH_CACHE[cacheKey] });
    return;
  }

  try {
    const cachedRaw = sessionStorage.getItem("caresphere_gp_" + cacheKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw);
      GOOGLE_SEARCH_CACHE[cacheKey] = parsed;
      callback({ ok: true, providers: parsed });
      return;
    }
  } catch (e) {
    
  }

  fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": GOOGLE_MAPS_API_KEY,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.types,places.photos"
    },
    body: JSON.stringify({
      textQuery: fullQuery,
      maxResultCount: 15,
      locationBias: {
        circle: {
          center: { latitude: cityObj.lat, longitude: cityObj.lng },
          radius: 15000.0
        }
      }
    })
  })
    .then(function (resp) {
      if (!resp.ok) {
        return resp.json().then(function (errData) {
          const msg = (errData && errData.error && errData.error.message) ? errData.error.message : ("Places API status " + resp.status);
          throw new Error(msg);
        }).catch(function (innerErr) {
          if (innerErr && innerErr.message && innerErr.message !== "Unexpected end of JSON input") {
            throw innerErr;
          }
          throw new Error("Places API status " + resp.status);
        });
      }
      return resp.json();
    })
    .then(function (data) {
      const rawPlaces = data.places || [];
      const mapped = [];
      for (let i = 0; i < rawPlaces.length; i++) {
        mapped.push(mapGooglePlaceToProvider(rawPlaces[i], category, cityObj));
      }
      GOOGLE_SEARCH_CACHE[cacheKey] = mapped;
      try {
        sessionStorage.setItem("caresphere_gp_" + cacheKey, JSON.stringify(mapped));
      } catch (e) {
        
      }
      callback({ ok: true, providers: mapped });
    })
    .catch(function (err) {
      callback({ ok: false, reason: "error", message: err.message, providers: [] });
    });
}

function fetchGooglePlaceDetails(placeId, category, callback) {
  if (!hasGoogleApiKey() || !placeId) {
    callback(null);
    return;
  }

  try {
    const cached = sessionStorage.getItem("caresphere_gp_detail_" + placeId);
    if (cached) {
      callback(JSON.parse(cached));
      return;
    }
  } catch (e) {
    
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
        sessionStorage.setItem("caresphere_gp_detail_" + placeId, JSON.stringify(mapped));
      } catch (e) {
        
      }
      callback(mapped);
    })
    .catch(function () {
      callback(null);
    });
}

function loadGoogleMapsScript(callback) {
  if (!hasGoogleApiKey()) {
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

function renderInteractiveMap(containerId, centerLat, centerLng, providersList) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!hasGoogleApiKey()) {
    container.innerHTML =
      '<div class="card-cream" style="text-align:center;padding:24px;">' +
        '<p class="title-md">Interactive Google Map Preview</p>' +
        '<p class="body-sm mt-sm">Paste your restricted Google Maps API key in <code>js/config.js</code> to display interactive Google Maps markers here.</p>' +
        '<a href="' + buildDirectionsUrl(centerLat, centerLng, "", "") + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm mt-md">Open in Google Maps</a>' +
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
    const map = new google.maps.Map(container, {
      center: { lat: centerLat, lng: centerLng },
      zoom: 12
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
