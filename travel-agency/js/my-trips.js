/* ============================================================
   Pawtrail Voyages — my-trips.js
   Tabs (hash deep-link) · itinerary reorder/drag/days ·
   saved cards · booking tickets + cancel · profile + stats
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const store = window.PawStore;

  /* ---------- Deep-link tabs via #hash ---------- */
  const TABS = ["itinerary", "saved", "bookings", "profile"];
  function activateHash() {
    const h = (location.hash || "#itinerary").slice(1);
    const id = TABS.includes(h) ? h : "itinerary";
    const btn = $("#tab-" + id + "-btn");
    if (btn) bootstrap.Tab.getOrCreateInstance(btn).show();
    $$(".bottom-bar [data-mt-tab]").forEach((a) => a.classList.toggle("active", a.dataset.mtTab === id));
  }
  window.addEventListener("hashchange", activateHash);
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-mt-tab]"); if (!t) return;
    e.preventDefault(); location.hash = t.dataset.mtTab; activateHash();
    bootstrap.Offcanvas.getInstance($("#mainMenu"))?.hide();
  });

  /* ---------- Confirm modal helper ---------- */
  let confirmFn = null;
  function askConfirm(title, body, fn) {
    $("#confirmTitle").textContent = title; $("#confirmBody").textContent = body; confirmFn = fn;
    bootstrap.Modal.getOrCreateInstance($("#confirmModal")).show();
  }
  $("#confirmAction")?.addEventListener("click", () => {
    bootstrap.Modal.getInstance($("#confirmModal"))?.hide();
    if (confirmFn) confirmFn();
  });

  /* ---------- Stats ---------- */
  function renderStats() {
    const p = store.getProfile();
    $("#statCountries").textContent = store.savedCountries().length;
    $("#statPlanned").textContent = store.itinerary().length;
    $("#statBookings").textContent = store.bookings().length;
    const av = $("[data-avatar-initial]"); if (av) av.textContent = (p.name || "E").trim().charAt(0).toUpperCase();
    if (window.PawRefreshChrome) window.PawRefreshChrome();
  }

  /* ---------- Itinerary: grouped, reorderable, day numbers ---------- */
  let dragIdx = null;
  function renderItinerary() {
    let items = store.itinerary().map((it, i) => Object.assign({ day: it.day || (i + 1), _i: i }, it));
    const box = $("#itineraryList");
    const total = items.reduce((s, x) => s + (+x.durationHrs || 0), 0);
    $("#itinTotalHours").textContent = items.length + " stops · ~" + total + " hrs";
    if (!items.length) {
      box.innerHTML = `<div class="clay p-5 text-center"><span class="fs-1" aria-hidden="true">🗺️</span><p class="fw-bold mt-2">Your itinerary is empty</p><p class="text-muted">Open a country, tap a pin, and press “Add to itinerary”.</p><a class="btn btn-terra" href="countries.html">Find a country</a></div>`;
      return;
    }
    const groups = {};
    items.forEach((it) => { (groups[it.countryName] = groups[it.countryName] || []).push(it); });
    box.innerHTML = Object.keys(groups).map((cn) => {
      const c = window.COUNTRIES.find((x) => x.name === cn);
      return `<h3 class="h6 fw-bold mt-4 mb-2">${c ? c.flagEmoji + " " : ""}${cn}</h3>` + groups[cn].map((it) => `
        <div class="itin-item d-flex align-items-center gap-2 gap-md-3 p-2 p-md-3 mb-2" draggable="true" data-idx="${it._i}" aria-label="${it.name}">
          <img src="${it.image || ""}" alt="" class="rounded-4" style="width:58px;height:58px;object-fit:cover" loading="lazy" onerror="this.style.opacity=.3">
          <div class="flex-grow-1 min-width-0">
            <p class="fw-bold mb-0">${it.name}</p>
            <p class="small text-muted mb-0">${it.kind === "pass" ? "Country pass" : "Experience"} · ~${it.durationHrs} hrs</p>
          </div>
          <label class="d-flex align-items-center gap-1 small fw-bold">Day
            <input type="number" class="form-control form-control-sm text-center" style="width:64px;min-height:44px" min="1" max="60" value="${it.day}" data-day="${it._i}" aria-label="Day number for ${it.name}">
          </label>
          <span class="day-badge d-none d-sm-inline">Day ${it.day}</span>
          <button type="button" class="btn btn-light rounded-circle" data-up="${it._i}" aria-label="Move ${it.name} up" style="width:44px;height:44px">↑</button>
          <button type="button" class="btn btn-light rounded-circle" data-down="${it._i}" aria-label="Move ${it.name} down" style="width:44px;height:44px">↓</button>
          <button type="button" class="btn btn-link text-danger p-2" data-remove="${it._i}" aria-label="Remove ${it.name} from itinerary"><i class="bi bi-trash" aria-hidden="true"></i></button>
        </div>`).join("");
    }).join("");

    const save = () => { store.setItinerary(items.map(({ _i, ...rest }) => rest)); renderStats(); };
    $$("[data-up]").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.up; if (i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; save(); renderItinerary(); } }));
    $$("[data-down]").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.down; if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; save(); renderItinerary(); } }));
    $$("[data-remove]").forEach((b) => b.addEventListener("click", () => { items.splice(+b.dataset.remove, 1); save(); renderItinerary(); window.PawToast("Removed", "That stop left your itinerary."); }));
    $$("[data-day]").forEach((inp) => inp.addEventListener("change", () => { const it = items.find((x) => x._i === +inp.dataset.day); if (it) it.day = Math.max(1, parseInt(inp.value, 10) || 1); save(); renderItinerary(); }));
    /* HTML5 drag & drop (keyboard fallback = arrow buttons above) */
    $$(".itin-item").forEach((el) => {
      el.addEventListener("dragstart", (e) => { dragIdx = +el.dataset.idx; el.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; });
      el.addEventListener("dragend", () => { el.classList.remove("dragging"); renderItinerary(); });
      el.addEventListener("dragover", (e) => e.preventDefault());
      el.addEventListener("drop", (e) => {
        e.preventDefault(); const target = +el.dataset.idx; if (dragIdx === null || dragIdx === target) return;
        const [moved] = items.splice(dragIdx, 1); items.splice(target, 0, moved); dragIdx = null; save(); renderItinerary();
      });
    });
  }
  $("#clearItineraryBtn")?.addEventListener("click", () => {
    if (!store.itinerary().length) { window.PawToast("Already empty", "Nothing to clear."); return; }
    askConfirm("Clear your itinerary?", "Every planned stop will be removed. Saved destinations and bookings stay untouched.", () => { store.setItinerary([]); renderItinerary(); renderStats(); window.PawToast("Itinerary cleared", "A fresh map awaits."); });
  });

  /* ---------- Saved destinations & experiences ---------- */
  function renderSaved() {
    const countries = store.savedCountries().map(window.countryBySlug).filter(Boolean);
    const exps = store.savedExperiences();
    const box = $("#savedList");
    const html = [];
    countries.forEach((c) => html.push(`<div class="col"><article class="card dest-card">
      <img class="card-img-top" src="${c.heroImage}" alt="Landscape in ${c.name}" loading="lazy" onerror="this.style.opacity=.3">
      <div class="card-body"><h3 class="h6 fw-bold"><span aria-hidden="true">${c.flagEmoji}</span> ${c.name}</h3><p class="small text-muted">${c.tagline}</p>
      <div class="d-flex gap-2 flex-wrap"><a class="btn btn-terra btn-sm" href="country.html?c=${c.slug}">Open window</a>
      <button type="button" class="btn btn-outline-danger rounded-pill btn-sm fw-bold" data-unsave-country="${c.slug}">Unsave</button></div></div></article></div>`));
    exps.forEach((e) => {
      const c = window.countryBySlug(e.countrySlug);
      const a = c ? c.attractions.find((x) => x.name === e.name) : null;
      html.push(`<div class="col"><article class="card dest-card">
        <img class="card-img-top" src="${a ? a.image : (c ? c.heroImage : "")}" alt="${e.name} in ${c ? c.name : ""}" loading="lazy" onerror="this.style.opacity=.3">
        <div class="card-body"><span class="badge rounded-pill mb-2" style="background:var(--terra)">Experience</span>
        <h3 class="h6 fw-bold">${e.name}</h3><p class="small text-muted">${c ? c.name : e.countrySlug}${a ? " · ~" + a.durationHrs + " hrs" : ""}</p>
        <div class="d-flex gap-2 flex-wrap"><a class="btn btn-terra btn-sm" href="country.html?c=${e.countrySlug}">View in ${c ? c.name : "country"}</a>
        <button type="button" class="btn btn-outline-danger rounded-pill btn-sm fw-bold" data-unsave-exp="${e.countrySlug}|${e.name}">Unsave</button></div></div></article></div>`);
    });
    box.innerHTML = html.join("");
    $("#savedEmpty").classList.toggle("d-none", html.length > 0);
    $$("[data-unsave-country]").forEach((b) => b.addEventListener("click", () => { store.toggleCountry(b.dataset.unsaveCountry); renderSaved(); renderStats(); if (window.PawPaintSaveBtns) window.PawPaintSaveBtns(); }));
    $$("[data-unsave-exp]").forEach((b) => b.addEventListener("click", () => { const [s, n] = b.dataset.unsaveExp.split("|"); store.toggleExperience(s, n); renderSaved(); renderStats(); }));
  }

  /* ---------- Bookings as ticket cards ---------- */
  function renderBookings() {
    const list = store.bookings();
    const box = $("#bookingsList");
    const fmtDate = (d) => { try { return new Date(d + "T12:00:00").toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; } };
    box.innerHTML = list.map((b, i) => `
      <div class="col-12"><article class="ticket-card p-4">
        <div class="row align-items-center g-3">
          <div class="col-md-7">
            <p class="mb-1"><span class="badge ${b.status === "Confirmed" ? "text-bg-success" : "text-bg-warning"} rounded-pill">${b.status}</span>
            <span class="fw-bold ms-1">${b.ref}</span></p>
            <h3 class="h5 fw-bold mb-1">${b.tourTitle}</h3>
            <p class="text-muted small mb-0"><i class="bi bi-calendar-event me-1" aria-hidden="true"></i>${fmtDate(b.date)} · <i class="bi bi-people me-1" aria-hidden="true"></i>${b.travellers} traveller(s) · booked for ${b.name || "you"}</p>
          </div>
          <div class="col-md-3"><p class="small text-muted mb-0">Total</p><p class="h4 fw-bold mb-0">${window.PawFmtUSD(b.totalUSD)}</p></div>
          <div class="col-md-2 text-md-end">
            <a class="btn btn-outline-dark rounded-pill fw-bold px-3 mb-2 d-block" href="country.html?c=${b.countrySlug}" style="min-height:44px">View country</a>
            <button type="button" class="btn btn-outline-danger rounded-pill fw-bold px-3 w-100" data-cancel="${i}" style="min-height:44px">Cancel booking</button>
          </div>
        </div></article></div>`).join("");
    $("#bookingsEmpty").classList.toggle("d-none", list.length > 0);
    $$("[data-cancel]").forEach((btn) => btn.addEventListener("click", () => {
      const b = store.bookings()[+btn.dataset.cancel]; if (!b) return;
      askConfirm("Cancel this booking?", `${b.tourTitle} (Ref ${b.ref}) will be cancelled. This can't be undone — but the country window will still be here.`, () => {
        const arr = store.bookings(); arr.splice(+btn.dataset.cancel, 1); store.setBookings(arr);
        renderBookings(); renderStats(); window.PawToast("Booking cancelled", b.ref + " was cancelled. No charge was taken.");
      });
    }));
  }

  /* ---------- Profile form + home-country select ---------- */
  const homeSel = $("#pfHome");
  if (homeSel) homeSel.innerHTML = `<option value="">Select your home country…</option>` + window.COUNTRIES.map((c) => `<option value="${c.slug}">${c.flagEmoji} ${c.name}</option>`).join("");
  const profile = store.getProfile();
  $("#pfName").value = profile.name && profile.name !== "Explorer" ? profile.name : "";
  $("#pfEmail").value = profile.email || "";
  if (homeSel) homeSel.value = profile.homeCountry || "";
  (profile.styles || []).forEach((s) => { const cb = $(`#styleChips input[value="${s}"]`); if (cb) cb.checked = true; });
  /* Style chips visual state */
  function paintChips() { $$("#styleChips input").forEach((cb) => { const sp = cb.nextElementSibling; if (sp) { sp.style.background = cb.checked ? "var(--terra)" : "#fff"; sp.style.color = cb.checked ? "#fff" : "var(--ink)"; sp.style.borderColor = cb.checked ? "var(--terra)" : "#e5d8c8"; } }); }
  $$("#styleChips input").forEach((cb) => cb.addEventListener("change", paintChips)); paintChips();
  $("#profileForm")?.addEventListener("submit", (e) => {
    e.preventDefault(); e.stopPropagation();
    const form = e.target; form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    store.setProfile({ name: $("#pfName").value.trim(), email: $("#pfEmail").value.trim(), homeCountry: homeSel.value, styles: $$("#styleChips input:checked").map((c) => c.value) });
    renderStats();
    window.PawToast("Profile saved 💌", "Hello, " + $("#pfName").value.trim().split(" ")[0] + " — every greeting on the site now uses your name.");
    form.classList.remove("was-validated");
  });

  /* ---------- Init ---------- */
  renderItinerary(); renderSaved(); renderBookings(); renderStats(); activateHash();
})();
