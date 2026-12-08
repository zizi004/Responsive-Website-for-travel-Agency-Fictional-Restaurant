/* ============================================================
   Pawtrail Voyages — country.js ("window into a country")
   Pass flip · 3D diorama (drag/parallax/keys/tilt) · Open-Meteo
   weather · live clock · REST Countries facts · converter ·
   Leaflet map · synced experiences · phrases · tours
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slug = new URLSearchParams(location.search).get("c");
  const country = slug ? window.countryBySlug(slug) : null;

  if (!country) {
    document.title = "Country not found — Pawtrail Voyages";
    $("#countryContent")?.classList.add("d-none");
    $("#notFound")?.classList.remove("d-none");
    return;
  }
  document.documentElement.style.setProperty("--accent", country.accent);
  document.title = country.flagEmoji + " " + country.name + " — " + country.tagline + " | Pawtrail Voyages";
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", country.intro);

  /* ---------- Header + intro ---------- */
  $("#countryFlag").textContent = country.flagEmoji;
  $("#countryName").textContent = country.name;
  $("#countryTagline").textContent = country.tagline + " · " + country.continent;
  $("#countryIntro").textContent = country.intro;
  const saveBtn = $("#saveCountryBtn");
  saveBtn.dataset.saveCountry = country.slug;
  saveBtn.setAttribute("aria-label", "Save " + country.name + " destination");
  if (window.PawPaintSaveBtns) window.PawPaintSaveBtns();
  if (window.PawRefreshChrome) window.PawRefreshChrome();

  /* ---------- Pass card ---------- */
  $("#passEyebrow").textContent = country.continent === "Africa" ? "Safari Pass" : country.name + " Pass";
  $("#passName").textContent = country.name;
  $("#passTagline").textContent = country.tagline;
  $("#passBackCountry").textContent = country.name;
  $("#passPerks").innerHTML = country.passPerks.map((p) => `<span class="text-center"><i class="bi ${p.icon} fs-5 d-block" style="color:var(--terra)" aria-hidden="true"></i><strong class="d-block small">${p.title}</strong><span class="small text-muted">${p.sub}</span></span>`).join("");
  const passNum = "PAW-" + country.isoCode + "-" + Math.floor(1000 + Math.random() * 9000);
  $("#passNumber").textContent = passNum;
  let passIssued = false;
  function flipPass() {
    const inner = $("#passInner");
    inner.classList.toggle("flipped");
    const back = inner.querySelector(".pass-back"); if (back) back.setAttribute("aria-hidden", inner.classList.contains("flipped") ? "false" : "true");
    if (!passIssued) { passIssued = true; window.PawToast("Pass issued 🎫", country.name + " pass " + passNum + " is ready."); }
  }
  $("#passStub")?.addEventListener("click", flipPass);
  $("#passAddItinerary")?.addEventListener("click", () => {
    window.PawStore.addToItinerary({ countrySlug: country.slug, countryName: country.name, name: country.name + " Pass (" + passNum + ")", durationHrs: country.attractions.reduce((s, a) => s + a.durationHrs, 0), image: country.heroImage, kind: "pass" });
    if (window.PawRefreshChrome) window.PawRefreshChrome();
    window.PawToast("Added to your itinerary 🗺️", country.name + " Pass was added. <a class=\"text-white fw-bold\" href=\"my-trips.html#itinerary\">View itinerary</a>");
  });

  /* ---------- Timed fetch helper ---------- */
  async function fetchJSON(url, ms) {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms || 8000);
    try { const r = await fetch(url, { signal: ctrl.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
    finally { clearTimeout(t); }
  }

  /* ---------- Live weather (Open-Meteo, no key) ---------- */
  const WX = { 0: ["bi-sun-fill", "Clear sky"], 1: ["bi-sun-fill", "Mainly clear"], 2: ["bi-cloud-sun-fill", "Partly cloudy"], 3: ["bi-cloud-fill", "Overcast"], 45: ["bi-cloud-fog2-fill", "Fog"], 48: ["bi-cloud-fog2-fill", "Fog"], 51: ["bi-cloud-drizzle-fill", "Light drizzle"], 53: ["bi-cloud-drizzle-fill", "Drizzle"], 55: ["bi-cloud-drizzle-fill", "Drizzle"], 61: ["bi-cloud-rain-fill", "Rain"], 63: ["bi-cloud-rain-fill", "Rain"], 65: ["bi-cloud-rain-heavy-fill", "Heavy rain"], 71: ["bi-snow2", "Snow"], 73: ["bi-snow2", "Snow"], 75: ["bi-snow2", "Heavy snow"], 80: ["bi-cloud-rain-fill", "Showers"], 81: ["bi-cloud-rain-fill", "Showers"], 82: ["bi-cloud-rain-heavy-fill", "Downpour"], 95: ["bi-cloud-lightning-rain-fill", "Thunderstorm"] };
  function wxFor(code, isDay) {
    const base = WX[code] || ["bi-cloud-sun-fill", "Partly cloudy"];
    if (isDay === 0 && (code === 0 || code === 1)) return ["bi-moon-stars-fill", "Clear night"];
    if (isDay === 0 && code === 2) return ["bi-cloud-moon-fill", "Partly cloudy"];
    return base;
  }
  async function loadWeather() {
    $("#wxPlace").textContent = country.capital;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${country.lat}&longitude=${country.lng}&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&timezone=auto&forecast_days=2`;
    try {
      const d = await fetchJSON(url, 9000);
      const cur = d.current || {};
      const [icon, label] = wxFor(cur.weather_code ?? 2, cur.is_day ?? 1);
      $("#wxNowIcon").innerHTML = `<i class="bi ${icon}"></i>`;
      $("#wxNowTemp").textContent = Math.round(cur.temperature_2m ?? 0) + "°";
      $("#wxNowLabel").textContent = label + " in " + country.capital;
      $("#wxSkeleton")?.remove();
      const times = d.hourly?.time || [], temps = d.hourly?.temperature_2m || [], codes = d.hourly?.weather_code || [], days = d.hourly?.is_day || [];
      const nowIdx = Math.max(0, times.findIndex((t) => new Date(t) >= new Date(Date.now() - 30 * 60000)));
      const picks = [nowIdx, nowIdx + 3, nowIdx + 6, nowIdx + 9, nowIdx + 12].filter((i) => times[i]);
      $("#wxHours").innerHTML = picks.map((i, k) => {
        const [ic] = wxFor(codes[i] ?? 2, days[i] ?? 1);
        const when = k === 0 ? "Now" : new Date(times[i]).toLocaleTimeString([], { hour: "numeric" });
        return `<div class="wx-hour"><p class="small mb-1" style="color:#d8cfc6">${when}</p><i class="bi ${ic}" aria-hidden="true"></i><p class="fw-bold mb-0">${Math.round(temps[i])}°</p></div>`;
      }).join("");
      $("#wxUpdated").textContent = "Live · " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      $("#wxSkeleton")?.remove(); $("#wxFallback").hidden = false;
      $("#wxNowLabel").textContent = "Weather unavailable offline"; $("#wxUpdated").textContent = "Offline fallback";
    }
  }
  loadWeather();

  /* ---------- Live clock + facts + converter ---------- */
  function tickClock() {
    try {
      const now = new Date();
      $("#localClock").textContent = new Intl.DateTimeFormat([], { timeZone: country.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
      $("#localDate").textContent = new Intl.DateTimeFormat([], { timeZone: country.timezone, weekday: "long", day: "numeric", month: "long" }).format(now) + " · " + country.timezone.replace("_", " ");
    } catch (e) { $("#localClock").textContent = new Date().toLocaleTimeString(); }
  }
  tickClock(); setInterval(tickClock, 1000);
  $("#factCapital").textContent = country.capital;
  $("#factCurrency").textContent = country.currencyCode + " — " + country.currencyName;
  $("#factLanguages").textContent = country.languages.join(", ");
  $("#factPopulation").textContent = country.population;
  $("#fxCode").textContent = country.currencyCode;
  function convert() {
    const usd = parseFloat($("#fxUsd").value) || 0;
    const local = usd * country.currencyRate;
    $("#fxResult").textContent = "$" + usd.toLocaleString() + " ≈ " + local.toLocaleString(undefined, { maximumFractionDigits: 0 }) + " " + country.currencyCode;
  }
  $("#fxUsd")?.addEventListener("input", convert); convert();
  (async () => { // REST Countries (fallback keeps data-file values)
    try {
      const d = await fetchJSON("https://restcountries.com/v3.1/alpha/" + country.isoCode, 8000);
      const c0 = Array.isArray(d) ? d[0] : d; if (!c0) return;
      if (c0.capital?.[0]) $("#factCapital").textContent = c0.capital[0];
      if (c0.population) $("#factPopulation").textContent = c0.population.toLocaleString() + " people";
      const cur = c0.currencies ? Object.keys(c0.currencies)[0] : null;
      if (cur) $("#factCurrency").textContent = cur + " — " + (c0.currencies[cur].name || country.currencyName);
      if (c0.languages) $("#factLanguages").textContent = Object.values(c0.languages).join(", ");
    } catch (e) { /* data-file fallback remains visible */ }
  })();

  /* ---------- 3D diorama ---------- */
  const scene = $("#dioramaScene"), slab = $("#dioramaSlab");
  $("#dioTopImg").src = country.landscapeImage;
  $("#dioTopImg").alt = "Landscape of " + country.name + " on the 3D diorama tile";
  $("#dioSign").innerHTML = country.name + "<br><span style=\"font-size:.6rem;letter-spacing:.14em\">" + country.tagline + "</span>";
  $$(".dio-side").forEach((s) => s.style.background = "linear-gradient(180deg," + country.accent + ",#5e2a12)");
  let rotX = 55, rotZ = -35, scale = 1, dragging = false, lastX = 0, lastY = 0;
  const BASE = { x: 55, z: -35 };
  function applySlab() { if (!reduced) slab.style.transform = `rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${scale})`; }
  country.attractions.forEach((a, i) => {
    const pin = document.createElement("button");
    pin.type = "button"; pin.className = "dio-pin"; pin.dataset.attraction = a.name;
    pin.style.left = a.x + "%"; pin.style.top = a.y + "%"; pin.style.animationDelay = (i * 0.35) + "s";
    pin.style.transform = reduced ? "none" : "rotateZ(35deg) rotateX(-55deg) translateZ(18px)";
    pin.innerHTML = `<i class="bi ${a.icon}" aria-hidden="true"></i>`;
    pin.setAttribute("aria-label", a.name + " — " + a.durationHrs + " hours. Show details.");
    pin.addEventListener("click", () => selectAttraction(a.name, true));
    pin.addEventListener("focus", () => selectAttraction(a.name, false));
    slab.appendChild(pin);
  });
  if (reduced) { scene.classList.add("dio-static"); slab.style.transform = "rotateX(18deg) rotateZ(-8deg)"; }
  else {
    scene.addEventListener("pointerdown", (e) => { if (e.target.closest(".dio-pin,button")) return; dragging = true; lastX = e.clientX; lastY = e.clientY; scene.setPointerCapture(e.pointerId); });
    scene.addEventListener("pointermove", (e) => {
      if (dragging) {
        rotZ = Math.max(-75, Math.min(15, rotZ + (e.clientX - lastX) * 0.35));
        rotX = Math.max(32, Math.min(72, rotX - (e.clientY - lastY) * 0.25));
        lastX = e.clientX; lastY = e.clientY; applySlab();
      } else if (e.pointerType === "mouse") { /* gentle parallax */
        const r = scene.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width - 0.5) * 6, py = ((e.clientY - r.top) / r.height - 0.5) * 4;
        slab.dataset.px = px; slab.dataset.py = py;
        slab.style.transform = `rotateX(${rotX + py}deg) rotateZ(${rotZ + px}deg) scale(${scale})`;
      }
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => scene.addEventListener(ev, () => { dragging = false; applySlab(); }));
    scene.addEventListener("keydown", (e) => {
      const step = 6; let used = true;
      if (e.key === "ArrowLeft") rotZ -= step; else if (e.key === "ArrowRight") rotZ += step;
      else if (e.key === "ArrowUp") rotX = Math.min(72, rotX + step); else if (e.key === "ArrowDown") rotX = Math.max(32, rotX - step);
      else used = false;
      if (used) { e.preventDefault(); applySlab(); }
    });
    $("#dioTilt")?.addEventListener("click", async () => {
      try {
        if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") { const p = await DeviceOrientationEvent.requestPermission(); if (p !== "granted") throw 0; }
        window.addEventListener("deviceorientation", (ev) => { if (ev.gamma == null) return; rotZ = Math.max(-75, Math.min(15, BASE.z + ev.gamma * 0.6)); rotX = Math.max(32, Math.min(72, BASE.x - (ev.beta - 45) * 0.2)); applySlab(); });
        window.PawToast("Device tilt on", "Tilt your phone to spin the diorama.");
      } catch (e) { window.PawToast("Tilt unavailable", "Drag the diorama or use arrow keys instead."); }
    });
  }
  $("#dioReset")?.addEventListener("click", () => { rotX = BASE.x; rotZ = BASE.z; scale = 1; applySlab(); });
  $("#dioZoomIn")?.addEventListener("click", () => { scale = Math.min(1.5, scale + 0.12); applySlab(); });
  $("#dioZoomOut")?.addEventListener("click", () => { scale = Math.max(0.7, scale - 0.12); applySlab(); });
  applySlab();

  /* ---------- Leaflet map ---------- */
  let map = null; const markers = {};
  function initMap(el) {
    if (typeof L === "undefined") { el.innerHTML = `<div class="clay p-4 text-center"><p class="fw-bold">Map tiles couldn't load</p><p class="text-muted small">You're offline — the 3D diorama and experiences still work.</p></div>`; return null; }
    const m = L.map(el, { scrollWheelZoom: false }).setView([country.lat, country.lng], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 18 }).addTo(m);
    const pts = country.attractions.map((a) => [a.lat, a.lng]);
    L.polyline(pts, { color: "#C0582E", weight: 3, dashArray: "6 8", opacity: 0.9 }).addTo(m);
    country.attractions.forEach((a) => {
      const icon = L.divIcon({ className: "", html: `<span class="round-marker"><i class="bi ${a.icon}"></i></span>`, iconSize: [38, 38], iconAnchor: [19, 19] });
      markers[a.name] = L.marker([a.lat, a.lng], { icon }).addTo(m).bindPopup(`<strong>${a.name}</strong><br>${a.durationHrs} hrs`);
      markers[a.name].on("click", () => selectAttraction(a.name, false));
    });
    m.fitBounds(pts, { padding: [36, 36] });
    setTimeout(() => m.invalidateSize(), 250);
    return m;
  }
  map = initMap($("#map"));
  $("#mapTitle").textContent = country.capital + " & beyond — " + country.name;
  $("#exploreMapBtn")?.addEventListener("click", () => {
    const modal = new bootstrap.Modal($("#mapModal"));
    const slot = $("#mapModalSlot"), mapEl = $("#map");
    slot.appendChild(mapEl); mapEl.style.height = "100%";
    modal.show();
    setTimeout(() => map && map.invalidateSize(), 300);
    $("#mapModal").addEventListener("hidden.bs.modal", () => { $("#mapSection .clay").insertBefore(mapEl, $("#mapSection .clay").querySelector("p")); mapEl.style.height = "320px"; setTimeout(() => map && map.invalidateSize(), 250); }, { once: true });
  });

  /* ---------- Top Experiences (synced list) ---------- */
  let showAll = false, selected = null;
  function renderExperiences() {
    const list = showAll ? country.attractions : country.attractions.slice(0, 3);
    $("#expList").innerHTML = list.map((a) => {
      const saved = window.PawStore.isExperienceSaved(country.slug, a.name);
      return `<div class="d-flex align-items-center gap-1 border-bottom">
        <button type="button" class="exp-row flex-grow-1 ${selected === a.name ? "highlighted" : ""}" data-exp="${a.name}" aria-label="Show ${a.name} on diorama and map">
          <img src="${a.image}" alt="" loading="lazy" onerror="this.style.opacity=.3">
          <span class="flex-grow-1"><strong class="d-block">${a.name}</strong><span class="small text-muted">${a.durationHrs}–${a.durationHrs + 2} hrs · ${country.name}</span></span>
        </button>
        <button type="button" class="bookmark-btn ${saved ? "active" : ""}" data-bookmark="${a.name}" aria-pressed="${saved}" aria-label="${saved ? "Remove" : "Save"} ${a.name} experience" data-bs-toggle="tooltip" title="Save experience"><i class="bi ${saved ? "bi-bookmark-fill" : "bi-bookmark"}" aria-hidden="true"></i></button>
      </div>`;
    }).join("");
    $("#viewAllExp").textContent = showAll ? "Show less" : "View all";
    $$("#expList [data-exp]").forEach((b) => b.addEventListener("click", () => selectAttraction(b.dataset.exp, true)));
    $$("#expList [data-bookmark]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); toggleExpSaved(b.dataset.bookmark); }));
    $$("#expList [data-bs-toggle='tooltip']").forEach((el) => { if (!el._tip) el._tip = new bootstrap.Tooltip(el); });
  }
  function toggleExpSaved(name) {
    const on = window.PawStore.toggleExperience(country.slug, name);
    renderExperiences(); syncPanelSave();
    if (window.PawRefreshChrome) window.PawRefreshChrome();
    window.PawToast(on ? "Experience saved 🔖" : "Removed from saved", name + (on ? " is in My Trips → Saved." : " was removed."));
  }
  $("#viewAllExp")?.addEventListener("click", () => { showAll = !showAll; $("#viewAllExp").setAttribute("aria-expanded", showAll); renderExperiences(); });
  renderExperiences();

  /* ---------- Spotlight sync: pin ↔ panel ↔ map ↔ list ---------- */
  function syncPanelSave() {
    const b = $("#panelSave"); if (!selected) return;
    const on = window.PawStore.isExperienceSaved(country.slug, selected);
    b.innerHTML = `<i class="bi ${on ? "bi-bookmark-fill" : "bi-bookmark"}" aria-hidden="true"></i> ${on ? "Saved" : "Save"}`;
    b.setAttribute("aria-pressed", on);
  }
  function selectAttraction(name, fly) {
    const a = country.attractions.find((x) => x.name === name); if (!a) return;
    selected = name;
    $$(".dio-pin").forEach((p) => p.classList.toggle("selected", p.dataset.attraction === name));
    $("#panelImg").src = a.image; $("#panelImg").alt = a.name + " in " + country.name;
    $("#panelName").textContent = a.name;
    $("#panelDuration").textContent = a.durationHrs + "–" + (a.durationHrs + 2) + " hours";
    $("#panelDesc").textContent = a.description;
    syncPanelSave(); renderExperiences();
    if (fly && map && markers[name]) { map.flyTo([a.lat, a.lng], Math.max(map.getZoom(), 7), { duration: reduced ? 0 : 1.1 }); markers[name].openPopup(); }
  }
  $("#panelSave")?.addEventListener("click", () => { if (selected) toggleExpSaved(selected); });
  $("#panelAdd")?.addEventListener("click", () => {
    if (!selected) { window.PawToast("Pick a pin first", "Tap an attraction pin on the 3D land to add it."); return; }
    const a = country.attractions.find((x) => x.name === selected);
    window.PawStore.addToItinerary({ countrySlug: country.slug, countryName: country.name, name: a.name, durationHrs: a.durationHrs, image: a.image, kind: "experience" });
    if (window.PawRefreshChrome) window.PawRefreshChrome();
    window.PawToast("Added to your itinerary 🗺️", a.name + " · " + a.durationHrs + " hrs. <a class=\"text-white fw-bold\" href=\"my-trips.html#itinerary\">View itinerary</a>");
  });
  if (country.attractions[0]) selectAttraction(country.attractions[0].name, false);

  /* ---------- Phrases flip cards + fun facts ---------- */
  $("#phraseGrid").innerHTML = country.phrases.map((p) => `
    <div class="col"><button type="button" class="flip-card" aria-label="Flip card for phrase ${p.text}">
      <span class="flip-inner d-block">
        <span class="flip-face flip-front"><span class="small fw-bold mb-1" style="color:var(--terra)">SAY THIS</span><span class="h5 fw-bold d-block">${p.text}</span><span class="small text-muted">Tap to flip ↻</span></span>
        <span class="flip-face flip-back"><span class="small fw-bold mb-1 d-block" style="color:#F9DCC4">MEANS</span><span class="fw-bold d-block mb-1">${p.meaning}</span><span class="small d-block">Say: ${p.pronunciation}</span></span>
      </span></button></div>`).join("");
  $$(".flip-card").forEach((c) => c.addEventListener("click", () => c.classList.toggle("flipped")));
  $("#funFacts").innerHTML = country.funFacts.map((f) => `<li class="list-group-item bg-transparent"><i class="bi bi-lightbulb-fill me-2" style="color:var(--terra)" aria-hidden="true"></i>${f}</li>`).join("");

  /* ---------- Best time strip ---------- */
  $("#bestLabel").textContent = country.bestTime.label;
  $("#bestReason").textContent = country.bestTime.reason;
  const MN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  $("#monthBar").innerHTML = MN.map((m, i) => `<span class="${country.bestTime.months.includes(i + 1) ? "on" : ""}" aria-label="${m}${country.bestTime.months.includes(i + 1) ? " (ideal)" : ""}">${m[0]}</span>`).join("");

  /* ---------- Related tours ---------- */
  const tours = (country.tourIds || []).map(window.tourById).filter(Boolean);
  $$(".related-country-name").forEach((el) => el.textContent = country.name);
  $("#relatedTours").innerHTML = tours.length ? tours.map((t, i) => `
    <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ${i ? "collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#rt${i}" aria-expanded="${!i}" aria-controls="rt${i}"><span class="me-2">${t.title}</span><span class="badge rounded-pill text-bg-dark ms-auto me-2">${t.days} days</span><span class="badge rounded-pill" style="background:var(--terra)">${window.PawFmtUSD(t.priceUSD)}</span></button></h3>
    <div id="rt${i}" class="accordion-collapse collapse ${i ? "" : "show"}" data-bs-parent="#relatedTours"><div class="accordion-body"><p class="text-muted">${t.description}</p><ul>${t.highlights.map((h) => `<li>${h}</li>`).join("")}</ul><button type="button" class="btn btn-terra" data-book-tour="${t.id}">Book now</button></div></div></div>`).join("")
    : `<p class="text-muted">No packaged tours for ${country.name} yet — build your own window below with the experiences.</p>`;

  /* ---------- Prev / next country ---------- */
  const idx = window.COUNTRIES.findIndex((c) => c.slug === country.slug);
  const prev = window.COUNTRIES[(idx - 1 + window.COUNTRIES.length) % window.COUNTRIES.length];
  const next = window.COUNTRIES[(idx + 1) % window.COUNTRIES.length];
  $("#prevName").textContent = prev.flagEmoji + " " + prev.name; $("#prevCountry").href = "country.html?c=" + prev.slug;
  $("#nextName").textContent = next.name + " " + next.flagEmoji; $("#nextCountry").href = "country.html?c=" + next.slug;
})();
