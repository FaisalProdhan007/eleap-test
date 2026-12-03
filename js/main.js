(() => {
  "use strict";

  const CFG = window.ELEAP_CONFIG || {};
  const PRODUCTS = Array.isArray(CFG.products) ? CFG.products : [];
  const AREAS = Array.isArray(CFG.delivery) ? CFG.delivery : [];
  const MAX_QTY = CFG.maxQty || 10;
  const AGE_KEY = "eleap-age-ok";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- helpers ---------- */
  const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  const bn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);
  const taka = (n) => (n == null ? "শীঘ্রই" : "৳" + bn(n));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Accept Bangla digits too, and strip spaces/dashes/+88
  const normalizePhone = (v) =>
    v.replace(/[০-৯]/g, (d) => BN_DIGITS.indexOf(d)).replace(/[\s-]/g, "").replace(/^\+?88/, "");

  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };

  /* ---------- state ---------- */
  const state = {
    sel: PRODUCTS[0] ? PRODUCTS[0].id : null,
    qty: 1,
    area: AREAS[0] ? AREAS[0].id : null
  };
  const selected = () => PRODUCTS.find((p) => p.id === state.sel);
  const selectedArea = () => AREAS.find((a) => a.id === state.area);

  /* ---------- age gate ---------- */
  function initAgeGate() {
    const gate = $("#age-gate");
    if (storage.get(AGE_KEY) === "1") return;
    gate.hidden = false;
    document.body.classList.add("no-scroll");
    $("#age-yes").focus();
    $("#age-yes").addEventListener("click", () => {
      storage.set(AGE_KEY, "1");
      gate.hidden = true;
      document.body.classList.remove("no-scroll");
    });
    $("#age-no").addEventListener("click", () => {
      $("#age-denied").hidden = false;
    });
    // keep focus inside the dialog
    gate.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const f = $$("button", gate);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    const btn = $(".nav-toggle");
    const nav = $("#site-nav");
    const close = () => { btn.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); };
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());
  }

  /* ---------- products ---------- */
  const picture = (p, cls = "") => `
    <picture>
      <source srcset="${esc(p.img)}.webp" type="image/webp">
      <img class="${cls}" src="${esc(p.img)}.jpg" alt="E-LEAP ${esc(p.name)} — ${esc(p.strength)}"
           width="960" height="1200" loading="lazy" decoding="async">
    </picture>`;

  function renderProducts() {
    const grid = $("#product-grid");
    grid.innerHTML = PRODUCTS.map((p) => `
      <article class="product reveal">
        <div class="product-media">
          ${picture(p)}
          ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
        </div>
        <div class="product-body">
          <div class="product-top">
            <h3>${esc(p.name)}</h3>
            <span class="price">${taka(p.price)}</span>
          </div>
          <p class="product-meta">${esc(p.strength)} · ${esc(p.pack)}</p>
          ${p.desc ? `<p class="product-desc">${esc(p.desc)}</p>` : ""}
          <a href="#order" class="btn btn-gold btn-block" data-pick="${esc(p.id)}">Order Now</a>
        </div>
      </article>`).join("");

    grid.addEventListener("click", (e) => {
      const a = e.target.closest("[data-pick]");
      if (!a) return;
      state.sel = a.dataset.pick;
      renderOrder();
    });
  }

  /* ---------- order form ---------- */
  function renderOrder() {
    $("#product-options").innerHTML = PRODUCTS.map((p) => `
      <button type="button" role="radio" class="opt" aria-checked="${p.id === state.sel}" data-id="${esc(p.id)}">
        <span><strong>${esc(p.name)}</strong> <small>${esc(p.strength)}</small></span>
        <span class="price">${taka(p.price)}</span>
      </button>`).join("");

    $("#area-options").innerHTML = AREAS.map((a) => `
      <button type="button" role="radio" class="pill" aria-checked="${a.id === state.area}" data-id="${esc(a.id)}">
        ${esc(a.label)} · ${taka(a.fee)}
      </button>`).join("");

    $("#qty").textContent = bn(state.qty);
    renderSummary();
  }

  function totals() {
    const p = selected(), a = selectedArea();
    const sub = p && p.price != null ? p.price * state.qty : null;
    const fee = a ? a.fee : 0;
    return { sub, fee, total: sub == null ? null : sub + fee };
  }

  function renderSummary() {
    const p = selected(), a = selectedArea();
    if (!p) return;
    const t = totals();
    $("#order-summary").innerHTML = `
      <div class="sum-row"><span>${esc(p.name)} (${esc(p.strength)}) × ${bn(state.qty)}</span><span>${t.sub == null ? "—" : taka(t.sub)}</span></div>
      <div class="sum-row"><span>ডেলিভারি${a ? " · " + esc(a.label) : ""}</span><span>${taka(t.fee)}</span></div>
      <div class="sum-row sum-total"><span>মোট</span><span>${t.total == null ? "কলে জানানো হবে" : taka(t.total)}</span></div>
      <p class="sum-note">Cash on Delivery — পণ্য হাতে পেয়ে টাকা পরিশোধ করুন।</p>`;
  }

  function showError(msg) {
    const el = $("#order-error");
    el.textContent = msg;
    el.hidden = !msg;
  }

  function buildMessage(o) {
    return [
      "E-LEAP অর্ডার",
      `পণ্য: ${o.product} (${o.strength}) × ${o.qty}`,
      `এলাকা: ${o.area}`,
      `মোট: ${o.total}`,
      `নাম: ${o.name}`,
      `ফোন: ${o.phone}`,
      `ঠিকানা: ${o.address}`
    ].join("\n");
  }

  async function sendOrder(order) {
    const url = (CFG.orderEndpoint || "").trim();
    if (!url) return false;
    if (CFG.orderEndpointType === "formspree") {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(order)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
    } else {
      // Google Apps Script: no-cors, form-encoded (the response can't be read, but the row is saved)
      await fetch(url, { method: "POST", mode: "no-cors", body: new URLSearchParams(order) });
    }
    return true;
  }

  function initOrder() {
    const form = $("#order-form");

    $("#product-options").addEventListener("click", (e) => {
      const b = e.target.closest("[data-id]");
      if (b) { state.sel = b.dataset.id; renderOrder(); }
    });
    $("#area-options").addEventListener("click", (e) => {
      const b = e.target.closest("[data-id]");
      if (b) { state.area = b.dataset.id; renderOrder(); }
    });
    $$("[data-qty]", form).forEach((b) =>
      b.addEventListener("click", () => {
        state.qty = Math.min(MAX_QTY, Math.max(1, state.qty + Number(b.dataset.qty)));
        renderOrder();
      })
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const phone = normalizePhone(String(fd.get("phone") || ""));
      const address = String(fd.get("address") || "").trim();

      if (!name || !phone || !address) return showError("নাম, মোবাইল নম্বর ও ঠিকানা — তিনটিই দিন।");
      if (!/^01[3-9]\d{8}$/.test(phone)) return showError("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01XXXXXXXXX)।");
      if (!fd.get("age")) return showError("অর্ডার করতে বয়স ১৮+ নিশ্চিত করুন।");

      const hasEndpoint = !!(CFG.orderEndpoint || "").trim();
      const wa = (CFG.whatsappNumber || "").replace(/\D/g, "");
      if (!hasEndpoint && !wa) {
        return showError("অনলাইন অর্ডার এখনো চালু হয়নি। অনুগ্রহ করে ফোন বা Facebook-এ যোগাযোগ করুন।");
      }

      const p = selected(), a = selectedArea(), t = totals();
      const order = {
        time: new Date().toISOString(),
        product: p.name,
        strength: p.strength,
        qty: String(state.qty),
        area: a ? a.label : "",
        deliveryFee: String(t.fee),
        total: t.total == null ? "TBD" : String(t.total),
        name, phone, address
      };

      // Open WhatsApp synchronously (before any await) so pop-up blockers allow it.
      const waWin = wa ? window.open("about:blank", "_blank") : null;

      const btn = $("#submit-btn");
      btn.disabled = true;
      btn.textContent = "পাঠানো হচ্ছে…";
      showError("");

      try {
        await sendOrder(order);
      } catch (err) {
        console.error("Order submit failed:", err);
        if (!wa) {
          btn.disabled = false;
          btn.textContent = "Confirm Order";
          return showError("অর্ডার পাঠানো যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
        }
      }

      if (waWin) {
        waWin.location.href = `https://wa.me/${wa}?text=${encodeURIComponent(buildMessage(order))}`;
      }

      btn.disabled = false;
      btn.textContent = "Confirm Order";
      $("#success-title").textContent = `ধন্যবাদ, ${name}!`;
      $("#success-text").innerHTML =
        `আপনার অর্ডার পেয়েছি — ${esc(p.name)} · Qty ${bn(state.qty)}।<br>শীঘ্রই ${esc(bn(phone))} নম্বরে কল করে কনফার্ম করা হবে।`;
      form.hidden = true;
      const ok = $("#order-success");
      ok.hidden = false;
      ok.focus();
    });

    $("#order-again").addEventListener("click", () => {
      form.reset();
      state.qty = 1;
      renderOrder();
      $("#order-success").hidden = true;
      form.hidden = false;
    });
  }

  /* ---------- contact / footer ---------- */
  function initContact() {
    const bits = ["Premium Pouches"];
    if (CFG.phone) bits.push(`<a href="tel:${esc(CFG.phone)}">${esc(CFG.phone)}</a>`);
    if (CFG.email) bits.push(`<a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>`);
    $("#footer-contact").innerHTML = bits.join(" · ");
    if (CFG.facebookUrl) {
      ["#footer-fb", "#fb-order-link"].forEach((s) => {
        const a = $(s);
        a.href = CFG.facebookUrl;
        a.hidden = false;
      });
    }
    $("#year").textContent = new Date().getFullYear();
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -60px 0px" });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- boot ---------- */
  initAgeGate();
  initNav();
  renderProducts();
  renderOrder();
  initOrder();
  initContact();
  initReveal();
})();
