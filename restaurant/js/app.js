/* ============================================================
   Zi’s Kitchen — app.js
   Menu render · filters · favourites · dish modal · cart ·
   contact validation · toasts · reveal animations
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
  const fmt = (n) => money.format(n);

  /* ---------- Safe storage (localStorage + in-memory fallback) ---------- */
  const mem = {};
  const store = {
    get(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return k in mem ? mem[k] : fb; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* in-memory only */ } }
  };
  let favourites = new Set(store.get("zis-kitchen_favs", []));
  let cart = store.get("zis-kitchen_cart", []); // [{key,name,option,price,qty,image,alt}]

  const leafSVG = '<svg class="plate-deco" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4c10 14 16 24 16 34a16 16 0 1 1-32 0c0-10 6-20 16-34z" fill="#7DBE8A"/><path d="M32 14v42" stroke="#2E7D32" stroke-width="3"/></svg>';
  const badgeClass = { "Spicy": "badge-spicy", "Vegetarian": "badge-veg", "Chef's special": "badge-chef", "Best seller": "badge-best", "New": "badge-new" };
  const badgeHTML = (b) => `<span class="badge ${badgeClass[b] || "bg-dark"}">${b === "Spicy" ? "Spicy 🌶️" : b}</span>`;

  /* ---------- Toast helper ---------- */
  function showToast(title, msg) {
    const box = $("#toastBox"); if (!box) return;
    const el = document.createElement("div");
    el.className = "toast align-items-center text-bg-dark border-0"; el.setAttribute("role", "status");
    el.innerHTML = `<div class="d-flex"><div class="toast-body"><strong>${title}</strong><br>${msg}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Dismiss notification"></button></div>`;
    box.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 3400 }); t.show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  }

  /* ---------- Render: filter chips ---------- */
  const chipsBox = $("#filterChips");
  (window.MENU_CATEGORIES || []).forEach((c, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "filter-chip"; b.dataset.filter = c.id;
    b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.innerHTML = `<span class="tile"><i class="bi ${c.icon}" aria-hidden="true"></i></span><span>${c.label}</span>`;
    b.addEventListener("click", () => setFilter(c.id));
    chipsBox.appendChild(b);
  });
  let activeFilter = "all";
  function setFilter(id) {
    activeFilter = id;
    $$(".filter-chip").forEach((ch) => ch.setAttribute("aria-pressed", ch.dataset.filter === id ? "true" : "false"));
    const grid = $("#menuGrid");
    if (reduced) { renderMenu(); return; }
    grid.classList.add("switching");
    setTimeout(() => { renderMenu(); grid.classList.remove("switching"); }, 240);
  }

  /* ---------- Render: specials strip ---------- */
  function renderSpecials() {
    const row = $("#specialsRow"); if (!row) return;
    row.innerHTML = window.MENU_ITEMS.filter((i) => i.special).slice(0, 3).map((i) => `
      <div class="col"><article class="card special-card">
        <img src="${i.image}" alt="${i.alt}" loading="lazy" onerror="this.style.opacity=.3">
        <div class="card-body"><p class="fw-bold mb-1">${i.name}</p><p class="small text-muted mb-2">${i.subtitle}</p>
        <span class="fw-bold" style="color:var(--wine)">${fmt(i.price)}</span></div>
      </article></div>`).join("");
  }

  /* ---------- Render: menu grid (glass cards) ---------- */
  function cardHTML(i) {
    const fav = favourites.has(i.id);
    return `<div class="col">
      <article class="dish-card" tabindex="0" role="button" data-id="${i.id}" aria-label="View details for ${i.name}">
        <div class="card-badges">${i.badges.map(badgeHTML).join("")}</div>
        <div class="plate-wrap">
          <img class="plate" src="${i.image}" alt="${i.alt}" loading="lazy" onerror="this.classList.remove('plate');this.classList.add('img-fallback');this.removeAttribute('src')">
          ${leafSVG}
        </div>
        <h3 class="dish-title">${i.name}</h3>
        <p class="dish-sub">${i.subtitle}</p>
        <p class="dish-time mb-0"><i class="bi bi-clock me-1" aria-hidden="true"></i>${i.prepMins} Mins</p>
        <p class="dish-desc">${i.description}</p>
        <div class="dish-foot">
          <span class="dish-price">${fmt(i.price)}</span>
          <button type="button" class="heart-btn ${fav ? "active" : ""}" data-fav="${i.id}" aria-pressed="${fav}" aria-label="${fav ? "Remove" : "Save"} ${i.name} ${fav ? "from" : "to"} favourites" data-bs-toggle="tooltip" title="Save to favourites"><i class="bi ${fav ? "bi-heart-fill" : "bi-heart"}" aria-hidden="true"></i></button>
          <button type="button" class="add-pill" data-add="${i.id}" aria-label="Add ${i.name} to cart">Add <span class="plus" aria-hidden="true">+</span></button>
        </div>
      </article></div>`;
  }
  function renderMenu() {
    const grid = $("#menuGrid"); if (!grid) return;
    const items = window.MENU_ITEMS.filter((i) => activeFilter === "all" || i.category === activeFilter);
    grid.innerHTML = items.map(cardHTML).join("");
    $("#menuEmpty").classList.toggle("d-none", items.length > 0);
    bindCards();
    initTooltips();
  }
  function bindCards() {
    $$(".dish-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-fav],[data-add]")) return;
        openDish(card.dataset.id);
      });
      card.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.target.closest("button")) { e.preventDefault(); openDish(card.dataset.id); }
      });
    });
    $$("[data-fav]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); toggleFav(b.dataset.fav); }));
    $$("[data-add]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); addToCart(b.dataset.add, null, 1); }));
  }

  /* ---------- Favourites ---------- */
  function toggleFav(id) {
    const item = window.MENU_ITEMS.find((i) => i.id === id);
    if (favourites.has(id)) { favourites.delete(id); showToast("Removed from favourites", item ? item.name + " was removed." : ""); }
    else { favourites.add(id); showToast("Saved to favourites ❤️", item ? item.name + " is in your favourites." : ""); }
    store.set("zis-kitchen_favs", Array.from(favourites));
    $$(`[data-fav="${id}"]`).forEach((b) => {
      const on = favourites.has(id);
      b.classList.toggle("active", on); b.setAttribute("aria-pressed", on);
      b.innerHTML = `<i class="bi ${on ? "bi-heart-fill" : "bi-heart"}" aria-hidden="true"></i>`;
    });
    syncModalHeart();
  }

  /* ---------- Cart ---------- */
  function cartCount() { return cart.reduce((s, l) => s + l.qty, 0); }
  function cartTotal() { return cart.reduce((s, l) => s + l.qty * l.price, 0); }
  function syncCartBadges() { $$(".cart-count-badge").forEach((el) => el.textContent = cartCount()); }
  function addToCart(id, optionLabel, qty) {
    const item = window.MENU_ITEMS.find((i) => i.id === id); if (!item) return;
    const opt = optionLabel ? item.options.find((o) => o.label === optionLabel) : (item.options ? item.options[0] : null);
    const key = id + "|" + (opt ? opt.label : "");
    const line = cart.find((l) => l.key === key);
    if (line) line.qty += qty;
    else cart.push({ key, name: item.name, option: opt ? opt.label : "", price: item.price + (opt ? opt.delta : 0), qty, image: item.image, alt: item.alt });
    store.set("zis-kitchen_cart", cart); renderCart(); syncCartBadges();
    showToast("Added to cart ✺", `${item.name}${opt ? " — " + opt.label : ""} × ${qty}`);
  }
  function renderCart() {
    const box = $("#cartItems"); if (!box) return;
    if (!cart.length) {
      box.innerHTML = `<div class="text-center text-muted py-5"><i class="bi bi-cart3 display-4 d-block mb-3" aria-hidden="true"></i><p class="fw-bold">Your cart is empty</p><p class="small">Add something delicious from the menu.</p></div>`;
    } else {
      box.innerHTML = cart.map((l, idx) => `
        <div class="d-flex align-items-center gap-2 py-2 border-bottom">
          <img class="cart-thumb" src="${l.image}" alt="${l.alt}" loading="lazy" onerror="this.style.opacity=.3">
          <div class="flex-grow-1 min-width-0"><p class="fw-bold mb-0 small">${l.name}</p><p class="small text-muted mb-0">${l.option || "House serving"} · ${fmt(l.price)}</p></div>
          <div class="d-flex align-items-center gap-1">
            <button type="button" class="mini-qty" data-cart-minus="${idx}" aria-label="Decrease quantity of ${l.name}">−</button>
            <span class="fw-bold px-1" aria-label="Quantity">${l.qty}</span>
            <button type="button" class="mini-qty" data-cart-plus="${idx}" aria-label="Increase quantity of ${l.name}">+</button>
          </div>
          <button type="button" class="btn btn-link text-danger p-2" data-cart-remove="${idx}" aria-label="Remove ${l.name} from cart"><i class="bi bi-trash" aria-hidden="true"></i></button>
        </div>`).join("");
      $$("[data-cart-plus]").forEach((b) => b.addEventListener("click", () => { cart[+b.dataset.cartPlus].qty++; store.set("zis-kitchen_cart", cart); renderCart(); syncCartBadges(); }));
      $$("[data-cart-minus]").forEach((b) => b.addEventListener("click", () => { const l = cart[+b.dataset.cartMinus]; l.qty--; if (l.qty <= 0) cart.splice(+b.dataset.cartMinus, 1); store.set("zis-kitchen_cart", cart); renderCart(); syncCartBadges(); }));
      $$("[data-cart-remove]").forEach((b) => b.addEventListener("click", () => { cart.splice(+b.dataset.cartRemove, 1); store.set("zis-kitchen_cart", cart); renderCart(); syncCartBadges(); }));
    }
    $("#cartSubtotal").textContent = fmt(cartTotal());
    const co = $("#checkoutBtn"); if (co) co.disabled = !cart.length;
  }
  $("#checkoutBtn")?.addEventListener("click", () => {
    if (!cart.length) return;
    const total = fmt(cartTotal()); const n = cartCount();
    cart = []; store.set("zis-kitchen_cart", cart); renderCart(); syncCartBadges();
    const oc = document.getElementById("cartOffcanvas");
    bootstrap.Offcanvas.getInstance(oc)?.hide();
    showToast("Order confirmed 🎉", `${n} item(s) · ${total}. We'll call you shortly to confirm.`);
  });

  /* ---------- Dish modal ---------- */
  let current = null, modalQty = 1, modalOption = null;
  const modalEl = $("#dishModal");
  const dishModal = modalEl ? new bootstrap.Modal(modalEl) : null;
  function unitPrice() { if (!current) return 0; const o = modalOption ? current.options.find((x) => x.label === modalOption) : null; return current.price + (o ? o.delta : 0); }
  function refreshModalTotal() { $("#dishModalTotal").textContent = fmt(unitPrice() * modalQty); $("#dishQty").textContent = modalQty; }
  function syncModalHeart() {
    const b = $("#dishModalHeart"); if (!b || !current) return;
    const on = favourites.has(current.id);
    b.classList.toggle("active", on); b.setAttribute("aria-pressed", on);
    b.innerHTML = `<i class="bi ${on ? "bi-heart-fill" : "bi-heart"}" aria-hidden="true"></i>`;
  }
  function openDish(id) {
    current = window.MENU_ITEMS.find((i) => i.id === id); if (!current) return;
    modalQty = 1; modalOption = current.options ? current.options[0].label : null;
    const img = $("#dishModalImg");
    img.src = current.image; img.alt = current.alt;
    img.onerror = () => { img.removeAttribute("src"); };
    $("#dishModalTitle").textContent = current.name;
    $("#dishModalTime").textContent = current.prepMins + " Mins";
    $("#dishModalDesc").textContent = current.description;
    $("#dishModalBadges").innerHTML = current.badges.map(badgeHTML).join("");
    const wrap = $("#dishOptionsWrap"), opts = $("#dishOptions");
    if (current.options) {
      wrap.classList.remove("d-none");
      $("#dishOptionsLabel").textContent = current.category === "soups" ? "Pick your swallow" : "Add protein / choose";
      opts.innerHTML = current.options.map((o, i) => `
        <label class="opt-pill position-relative"><input type="radio" name="dishOption" value="${o.label}" ${i === 0 ? "checked" : ""}><span>${o.label}${o.delta ? " (+" + fmt(o.delta) + ")" : ""}</span></label>`).join("");
      $$("input[name='dishOption']").forEach((r) => r.addEventListener("change", () => { modalOption = r.value; refreshModalTotal(); }));
    } else wrap.classList.add("d-none");
    syncModalHeart(); refreshModalTotal();
    dishModal?.show();
  }
  $("#dishQtyPlus")?.addEventListener("click", () => { modalQty = Math.min(20, modalQty + 1); refreshModalTotal(); });
  $("#dishQtyMinus")?.addEventListener("click", () => { modalQty = Math.max(1, modalQty - 1); refreshModalTotal(); });
  $("#dishModalHeart")?.addEventListener("click", () => { if (current) toggleFav(current.id); });
  $("#dishAddToCart")?.addEventListener("click", () => { if (!current) return; addToCart(current.id, modalOption, modalQty); dishModal?.hide(); const oc = document.getElementById("cartOffcanvas"); new bootstrap.Offcanvas(oc).show(); });
  $("#dishKebab")?.addEventListener("click", () => showToast("Chef's note", current ? `${current.name} is made fresh to order (${current.prepMins} mins).` : ""));

  /* ---------- Contact form (Bootstrap validation) ---------- */
  const form = $("#contactForm");
  form?.addEventListener("submit", (e) => {
    e.preventDefault(); e.stopPropagation();
    const msg = $("#contactMessage");
    if (msg && msg.value.trim().length < 10) msg.setCustomValidity("too short"); else if (msg) msg.setCustomValidity("");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    const name = $("#contactName").value.trim().split(" ")[0];
    showToast("Message sent 💌", `Thank you, ${name || "friend"} — we'll reply within one working day.`);
    form.reset(); form.classList.remove("was-validated");
  });

  /* ---------- Navbar shadow + Scrollspy active handled by Bootstrap ---------- */
  const nav = $("#siteNav");
  window.addEventListener("scroll", () => nav?.classList.toggle("scrolled", window.scrollY > 10), { passive: true });

  /* ---------- Reveal on scroll ---------- */
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } }), { threshold: 0.12 });
    $$(".reveal").forEach((el) => io.observe(el));
  } else $$(".reveal").forEach((el) => el.classList.add("visible"));

  /* ---------- Tooltips ---------- */
  function initTooltips() { $$('[data-bs-toggle="tooltip"]').forEach((el) => { if (!el._tip) { el._tip = new bootstrap.Tooltip(el); } }); }

  /* ---------- Init ---------- */
  $("#year").textContent = new Date().getFullYear();
  renderSpecials(); renderMenu(); renderCart(); syncCartBadges(); initTooltips();
})();
