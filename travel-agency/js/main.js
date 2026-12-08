/* ============================================================
   Pawtrail Voyages — main.js (shared UI for every page)
   Navbar shadow · offcanvas main menu counts/greeting ·
   Countries directory (search + continent pills) · support
   modal + FAQ accordion · booking modal · toasts · reveal
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const moneyUSD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  window.PawFmtUSD = (n) => moneyUSD.format(n);

  /* ---------- Toasts ---------- */
  window.PawToast = function (title, msg) {
    const box = $("#toastBox"); if (!box) return;
    const el = document.createElement("div");
    el.className = "toast align-items-center text-bg-dark border-0"; el.setAttribute("role", "status");
    el.innerHTML = `<div class="d-flex"><div class="toast-body"><strong>${title}</strong><br>${msg}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Dismiss notification"></button></div>`;
    box.appendChild(el);
    new bootstrap.Toast(el, { delay: 4000 }).show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  };

  /* ---------- Greeting + live counts ---------- */
  function refreshChrome() {
    const store = window.PawStore; if (!store) return;
    const p = store.getProfile();
    $$("[data-greeting]").forEach((el) => el.textContent = "Hello, " + (p.name || "Explorer") + " 👋");
    const c = store.counts();
    $$("[data-count-saved]").forEach((el) => el.textContent = c.countries + " saved");
    $$("[data-count-itinerary]").forEach((el) => el.textContent = c.itinerary + " planned");
    $$("[data-count-bookings]").forEach((el) => el.textContent = c.bookings + " booking" + (c.bookings === 1 ? "" : "s"));
    const av = $("[data-avatar-initial]");
    if (av) av.textContent = (p.name || "E").trim().charAt(0).toUpperCase();
  }
  window.PawRefreshChrome = refreshChrome;

  /* ---------- Save-country heart (any [data-save-country]) ---------- */
  function paintSaveBtns() {
    $$("[data-save-country]").forEach((b) => {
      const on = window.PawStore.isCountrySaved(b.dataset.saveCountry);
      b.classList.toggle("active", on); b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", (on ? "Remove " : "Save ") + b.dataset.saveCountry + " destination");
      const i = b.querySelector("i"); if (i) i.className = "bi " + (on ? "bi-heart-fill" : "bi-heart");
    });
  }
  window.PawPaintSaveBtns = paintSaveBtns;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-save-country]"); if (!b) return;
    e.preventDefault();
    const slug = b.dataset.saveCountry;
    const on = window.PawStore.toggleCountry(slug);
    paintSaveBtns(); refreshChrome();
    const c = window.countryBySlug ? window.countryBySlug(slug) : null;
    window.PawToast(on ? "Destination saved ❤️" : "Removed from saved", (c ? c.name : slug) + (on ? " is in your Saved destinations." : " was removed from Saved."));
    if (window.PawOnSavedChange) window.PawOnSavedChange();
  });

  /* ---------- Countries directory (offcanvas + countries.html) ---------- */
  function tileHTML(c) {
    const saved = window.PawStore.isCountrySaved(c.slug);
    return `<div class="col">
      <div class="dir-tile h-100 d-flex flex-column" role="group" aria-label="${c.name}">
        <div class="position-relative">
          <img src="${c.heroImage}" alt="Landscape in ${c.name}" loading="lazy" onerror="this.style.opacity=.3">
          <button type="button" class="save-btn position-absolute top-0 end-0 m-2 ${saved ? "active" : ""}" data-save-country="${c.slug}" aria-pressed="${saved}" aria-label="Save ${c.slug}"><i class="bi ${saved ? "bi-heart-fill" : "bi-heart"}" aria-hidden="true"></i></button>
        </div>
        <a class="text-decoration-none text-dark p-3 d-block flex-grow-1" href="country.html?c=${c.slug}" aria-label="Open the ${c.name} window">
          <p class="mb-1"><span class="fs-4 me-2" aria-hidden="true">${c.flagEmoji}</span><strong>${c.name}</strong></p>
          <p class="small text-muted mb-0">${c.tagline}</p>
        </a></div></div>`;
  }
  function renderDirectory(root) {
    if (!root) return;
    const grid = root.querySelector("[data-dir-grid]");
    const search = root.querySelector("[data-dir-search]");
    const pills = root.querySelector("[data-dir-pills]");
    let continent = "All";
    function drawPills() {
      const all = ["All"].concat(window.CONTINENTS);
      pills.innerHTML = all.map((ct) => {
        const n = ct === "All" ? window.COUNTRIES.length : window.COUNTRIES.filter((c) => c.continent === ct).length;
        return `<li class="nav-item"><button type="button" class="nav-link filter-pill ${ct === continent ? "active" : ""}" data-dir-continent="${ct}" aria-pressed="${ct === continent}">${ct} <span class="badge rounded-pill ${ct === continent ? "bg-light text-dark" : "bg-secondary"}">${n}</span></button></li>`;
      }).join("");
      $$("[data-dir-continent]", pills).forEach((b) => b.addEventListener("click", () => { continent = b.dataset.dirContinent; drawPills(); drawGrid(); }));
    }
    function drawGrid() {
      const q = (search.value || "").trim().toLowerCase();
      const list = window.COUNTRIES.filter((c) =>
        (continent === "All" || c.continent === continent) &&
        (!q || c.name.toLowerCase().includes(q) || c.capital.toLowerCase().includes(q) || c.tagline.toLowerCase().includes(q)));
      grid.innerHTML = list.length ? list.map(tileHTML).join("") :
        `<div class="col-12 text-center py-5"><i class="bi bi-search display-5 d-block mb-2 text-muted" aria-hidden="true"></i><p class="fw-bold">No countries match “${search.value}”</p><p class="text-muted small">Try a capital like “Tokyo” or a tagline keyword.</p></div>`;
    }
    search.addEventListener("input", drawGrid);
    drawPills(); drawGrid();
  }
  $$("[data-directory]").forEach(renderDirectory);

  /* Open-directory buttons (navbar “Countries” + bottom bar centre) */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-directory]"); if (!t) return;
    e.preventDefault();
    const el = $("#directoryOffcanvas");
    if (el) bootstrap.Offcanvas.getOrCreateInstance(el).show();
  });

  /* ---------- Support modal content (FAQ accordion) ---------- */
  const supportBody = $("#supportContent");
  if (supportBody) {
    supportBody.innerHTML = `
      <p class="text-muted">Real humans, 7 days a week, 8:00–22:00. Email <a href="mailto:support@pawtrail.travel">support@pawtrail.travel</a> or call +234 201 000 1111.</p>
      <div class="accordion" id="faqAccordion">
        ${[["Can I change my tour dates?","Yes — open My Trips → Bookings and cancel, then rebook the new date. For date changes within 7 days of departure, email us and we will move you free of charge."],
           ["What is included in a tour price?","Stays, guiding, listed activities and transfers between listed stops. International flights and travel insurance are not included."],
           ["How do saved destinations work?","Tap the heart on any country or experience. Everything is saved in your browser (localStorage) and appears under My Trips → Saved."],
           ["Is my itinerary saved if I close the tab?","Yes. Itinerary, bookings and profile persist in localStorage on this device."]]
          .map((f, i) => `<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ${i ? "collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#faq${i}" aria-expanded="${!i}" aria-controls="faq${i}">${f[0]}</button></h3><div id="faq${i}" class="accordion-collapse collapse ${i ? "" : "show"}" data-bs-parent="#faqAccordion"><div class="accordion-body">${f[1]}</div></div></div>`).join("")}
      </div>`;
  }

  /* ---------- Booking modal (tour → booking) ---------- */
  let bookingTour = null, bookingTravellers = 2;
  const bModalEl = $("#bookingModal");
  const bDate = $("#bkDate"), bName = $("#bkName"), bEmail = $("#bkEmail");
  function setTravellers(n) {
    bookingTravellers = Math.max(1, Math.min(20, n));
    const t = $("#bkTravellers"); if (t) t.textContent = bookingTravellers;
    const total = $("#bkTotal");
    if (total && bookingTour) total.textContent = window.PawFmtUSD(bookingTour.priceUSD * bookingTravellers);
  }
  window.PawOpenBooking = function (tourId) {
    const tour = window.TOURS ? window.TOURS.find((t) => t.id === tourId) : null;
    if (!tour) return;
    bookingTour = tour;
    $("#bkTourTitle").textContent = tour.title;
    $("#bkTourMeta").textContent = `${tour.countryName} · ${tour.days} days · ${window.PawFmtUSD(tour.priceUSD)} per traveller`;
    const p = window.PawStore.getProfile();
    if (bName && !bName.value) bName.value = p.name && p.name !== "Explorer" ? p.name : "";
    if (bEmail && !bEmail.value) bEmail.value = p.email || "";
    if (bDate) { const d = new Date(); d.setDate(d.getDate() + 7); bDate.min = new Date().toISOString().split("T")[0]; if (!bDate.value) bDate.value = d.toISOString().split("T")[0]; }
    setTravellers(2);
    const form = $("#bookingForm"); form?.classList.remove("was-validated");
    bootstrap.Modal.getOrCreateInstance(bModalEl).show();
  };
  $("#bkMinus")?.addEventListener("click", () => setTravellers(bookingTravellers - 1));
  $("#bkPlus")?.addEventListener("click", () => setTravellers(bookingTravellers + 1));
  $("#bookingForm")?.addEventListener("submit", (e) => {
    e.preventDefault(); e.stopPropagation();
    const form = e.target; form.classList.add("was-validated");
    if (!form.checkValidity() || !bookingTour) return;
    const ref = "PAW-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    const booking = { ref, tourId: bookingTour.id, tourTitle: bookingTour.title, countryName: bookingTour.countryName, countrySlug: bookingTour.countrySlug, date: bDate.value, travellers: bookingTravellers, totalUSD: bookingTour.priceUSD * bookingTravellers, name: bName.value.trim(), status: "Confirmed", createdAt: new Date().toISOString() };
    window.PawStore.addBooking(booking); refreshChrome();
    bootstrap.Modal.getInstance(bModalEl)?.hide();
    window.PawToast("Booking confirmed 🎉", `${booking.tourTitle} · ${window.PawFmtUSD(booking.totalUSD)} · Ref ${ref}. <a class="text-white fw-bold" href="my-trips.html#bookings">View My Bookings</a>`);
    form.reset();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-book-tour]"); if (!b) return;
    e.preventDefault(); window.PawOpenBooking(b.dataset.bookTour);
  });

  /* ---------- Navbar shadow, active bottom tab, year, reveal ---------- */
  const nav = $("#siteNav");
  window.addEventListener("scroll", () => nav?.classList.toggle("scrolled", window.scrollY > 10), { passive: true });
  const page = location.pathname.split("/").pop() || "index.html";
  $$(".bottom-bar [data-tab]").forEach((a) => a.classList.toggle("active", a.dataset.tab === page));
  $$(".site-nav .nav-link").forEach((a) => { if (a.getAttribute("href") === "#" + (a.dataset.navTarget || "") && a.dataset.navTarget) a.classList.add("active"); });
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } }), { threshold: 0.12 });
    $$(".reveal").forEach((el) => io.observe(el));
  } else $$(".reveal").forEach((el) => el.classList.add("visible"));
  $$('[data-bs-toggle="tooltip"]').forEach((el) => { if (!el._tip) el._tip = new bootstrap.Tooltip(el); });
  refreshChrome(); paintSaveBtns();
})();
