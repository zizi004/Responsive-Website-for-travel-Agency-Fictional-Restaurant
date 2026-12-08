/* ============================================================
   Pawtrail Voyages — landing.js
   Hero search · destination cards + continent pills ·
   tours accordion + details modal · contact select/form
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const money = window.PawFmtUSD;

  /* ---------- Hero glass search → country page ---------- */
  const dl = $("#countryList");
  if (dl) dl.innerHTML = window.COUNTRIES.map((c) => `<option value="${c.name}">`).join("");
  $("#heroSearchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#heroSearch").value.trim().toLowerCase().replace(/\s+/g, "-");
    const hit = window.COUNTRIES.find((c) => c.slug === q || c.name.toLowerCase() === $("#heroSearch").value.trim().toLowerCase() || c.capital.toLowerCase().includes(q));
    if (hit) location.href = "country.html?c=" + hit.slug;
    else { window.PawToast("Country not found", "Try Namibia, Japan or Greece — or tap “Find your next country”."); }
  });

  /* ---------- Destinations grid + continent filter pills ---------- */
  const grid = $("#destGrid"), pills = $("#destPills");
  let continent = "All";
  function drawPills() {
    if (!pills) return;
    const all = ["All"].concat(window.CONTINENTS);
    pills.innerHTML = all.map((ct) => `<li class="nav-item"><button type="button" class="nav-link filter-pill ${ct === continent ? "active" : ""}" data-continent="${ct}" aria-pressed="${ct === continent}">${ct}</button></li>`).join("");
    $$("[data-continent]").forEach((b) => b.addEventListener("click", () => { continent = b.dataset.continent; drawPills(); drawGrid(); }));
  }
  function drawGrid() {
    if (!grid) return;
    const list = window.COUNTRIES.filter((c) => continent === "All" || c.continent === continent).slice(0, continent === "All" ? 6 : 12);
    grid.innerHTML = list.map((c) => {
      const saved = window.PawStore.isCountrySaved(c.slug);
      return `<div class="col reveal visible"><article class="card dest-card">
        <div class="position-relative">
          <img class="card-img-top" src="${c.heroImage}" alt="Landscape in ${c.name}" loading="lazy" onerror="this.style.opacity=.3">
          <span class="badge rounded-pill position-absolute top-0 start-0 m-3" style="background:var(--terra)">${c.continent}</span>
          <button type="button" class="save-btn position-absolute top-0 end-0 m-2 ${saved ? "active" : ""}" data-save-country="${c.slug}" aria-pressed="${saved}" aria-label="Save ${c.name} destination"><i class="bi ${saved ? "bi-heart-fill" : "bi-heart"}" aria-hidden="true"></i></button>
        </div>
        <div class="card-body d-flex flex-column">
          <h3 class="card-title fw-bold"><span aria-hidden="true" class="me-2">${c.flagEmoji}</span>${c.name}</h3>
          <p class="card-text text-muted flex-grow-1">${c.intro}</p>
          <a href="country.html?c=${c.slug}" class="btn btn-terra align-self-start mt-2">Learn More <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
        </div></article></div>`;
    }).join("");
    if (window.PawPaintSaveBtns) window.PawPaintSaveBtns();
  }
  drawPills(); drawGrid();
  window.PawOnSavedChange = drawGrid;

  /* ---------- Tours accordion ---------- */
  const acc = $("#toursAccordion");
  if (acc) {
    acc.innerHTML = window.TOURS.map((t, i) => `
      <div class="accordion-item">
        <h3 class="accordion-header"><button class="accordion-button ${i ? "collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#tour${i}" aria-expanded="${!i}" aria-controls="tour${i}">
          <span class="me-2">${t.title}</span>
          <span class="badge rounded-pill text-bg-dark ms-auto me-2">${t.days} days</span>
          <span class="badge rounded-pill" style="background:var(--terra)">${money(t.priceUSD)}</span>
        </button></h3>
        <div id="tour${i}" class="accordion-collapse collapse ${i ? "" : "show"}" data-bs-parent="#toursAccordion">
          <div class="accordion-body">
            <p class="text-muted">${t.description}</p>
            <ul class="mb-3">${t.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-terra" data-tour-details="${t.id}">View Details</button>
              <a class="btn btn-outline-secondary rounded-pill" href="country.html?c=${t.countrySlug}">Open the ${t.countryName} window</a>
            </div>
          </div>
        </div>
      </div>`).join("");
  }
  let modalTour = null;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tour-details]"); if (!b) return;
    modalTour = window.TOURS.find((t) => t.id === b.dataset.tourDetails); if (!modalTour) return;
    $("#tourModalTitle").textContent = modalTour.title;
    $("#tourModalDesc").textContent = modalTour.description;
    const img = $("#tourModalImg"); img.src = modalTour.image; img.alt = "Scenic view on the " + modalTour.title + " tour"; img.style.display = "";
    $("#tourModalDays").innerHTML = modalTour.itinerary.map((d) => `<li class="list-group-item bg-transparent"><strong>Day ${d.day} · ${d.title}</strong><br><span class="text-muted">${d.desc}</span></li>`).join("");
    $("#tourModalPrice").textContent = money(modalTour.priceUSD) + " per traveller";
    bootstrap.Modal.getOrCreateInstance($("#tourModal")).show();
  });
  $("#tourModalBook")?.addEventListener("click", () => {
    if (!modalTour) return;
    bootstrap.Modal.getInstance($("#tourModal"))?.hide();
    setTimeout(() => window.PawOpenBooking(modalTour.id), 350);
  });

  /* ---------- Contact: grouped select + validated submit ---------- */
  const sel = $("#ctDestination");
  if (sel) {
    sel.innerHTML = `<option value="" selected disabled>Choose a destination…</option>` + window.CONTINENTS.map((ct) =>
      `<optgroup label="${ct}">` + window.COUNTRIES.filter((c) => c.continent === ct).map((c) => `<option value="${c.slug}">${c.flagEmoji} ${c.name}</option>`).join("") + `</optgroup>`).join("");
  }
  $("#contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault(); e.stopPropagation();
    const form = e.target, msg = $("#ctMessage");
    if (msg && msg.value.trim().length < 10) msg.setCustomValidity("too short"); else if (msg) msg.setCustomValidity("");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    const name = $("#ctName").value.trim().split(" ")[0];
    const c = window.countryBySlug(sel.value);
    window.PawToast("Message sent 💌", `Thanks ${name || "traveller"} — a human will reply about ${c ? c.name : "your trip"} within one working day.`);
    form.reset(); form.classList.remove("was-validated");
  });
})();
