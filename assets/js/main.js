/* =========================================================
   Coach Mada Sangaré — interactions
   Vanilla JS, no dependency
   ========================================================= */

/* ---- Site configuration : edit here ---- */
const CMS_CONFIG = {
  whatsapp: "2250708082496",          // international format, no "+"
  email: "cabinetmatrimonialspecialise@gmail.com",
  // Leave empty until the official URLs are confirmed — links appear automatically once filled
  social: {
    facebook: "",
    instagram: "",
    tiktok: "",
    youtube: ""
  },
  eventDate: "2026-12-12T13:00:00Z"   // Abidjan = UTC+0
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

const waLink = (msg) => `https://wa.me/${CMS_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

/* ---------- Loader ---------- */
(function loader() {
  const el = $(".loader");
  const finish = () => {
    document.documentElement.classList.add("loaded");
    if (el) el.classList.add("done");
    setTimeout(() => el && el.remove(), 1300);
  };
  const seen = sessionStorageSafe("get", "cms-loaded");
  if (!el) return finish();
  if (seen) { el.style.transition = "none"; finish(); return; }
  window.addEventListener("load", () => setTimeout(finish, 900));
  setTimeout(finish, 3200); // safety
  sessionStorageSafe("set", "cms-loaded", "1");
})();

function sessionStorageSafe(op, k, v) {
  try { return op === "get" ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); }
  catch (e) { return null; }
}

/* ---------- Page transitions ---------- */
(function transitions() {
  const curtain = $(".curtain");
  if (!curtain || reduceMotion) return;
  $$("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto") ||
        href.startsWith("tel") || a.target === "_blank" || a.hasAttribute("download")) return;
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(href, location.href);
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      curtain.classList.add("in");
      setTimeout(() => (location.href = href), 650);
    });
  });
  window.addEventListener("pageshow", (e) => { if (e.persisted) curtain.classList.remove("in"); });
})();

/* ---------- Header ---------- */
(function header() {
  const h = $(".header");
  const prog = $(".scroll-progress");
  const wa = $(".wa-float");
  let last = 0;
  const onScroll = () => {
    const y = window.scrollY;
    h && h.classList.toggle("scrolled", y > 40);
    if (h && !document.body.classList.contains("menu-open")) h.classList.toggle("hide", y > last && y > 400);
    last = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (prog) prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (wa) wa.classList.toggle("show", y > 300);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $(".burger");
  burger && burger.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open);
    $(".menu").setAttribute("aria-hidden", !open);
  });
  $$(".menu a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("menu-open"); });
})();

/* ---------- Split words ---------- */
$$(".split-words").forEach((el) => {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "w";
          const i = document.createElement("span"); i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("w")) walk(n);
    });
  };
  walk(el);
  $$(".w > span", el).forEach((s, i) => (s.style.transitionDelay = `${i * 0.045}s`));
});

/* ---------- Reveal on scroll ---------- */
(function reveal() {
  const targets = $$("[data-reveal], .img-reveal, .split-words, .triangle, [data-count]");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    targets.forEach((t) => t.classList.add("in"));
    $$("[data-count]").forEach((c) => (c.textContent = c.dataset.count + (c.dataset.suffix || "")));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const d = el.dataset.delay;
      if (d) el.style.transitionDelay = d + "s";
      el.classList.add("in");
      if (el.dataset.count) countUp(el);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  targets.forEach((t) => io.observe(t));
})();

function countUp(el) {
  const end = parseFloat(el.dataset.count);
  const dec = (el.dataset.count.split(".")[1] || "").length;
  const suf = el.dataset.suffix || "";
  const dur = 1800; const t0 = performance.now();
  const step = (t) => {
    const p = Math.min((t - t0) / dur, 1);
    const e = 1 - Math.pow(1 - p, 4);
    el.textContent = (end * e).toFixed(dec).replace(".", ",") + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Parallax ---------- */
(function parallax() {
  const els = $$("[data-speed]");
  if (!els.length || reduceMotion) return;
  let ticking = false;
  const update = () => {
    els.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const center = r.top + r.height / 2 - innerHeight / 2;
      el.style.transform = `translate3d(0, ${center * -parseFloat(el.dataset.speed)}px, 0)`;
    });
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
})();

/* ---------- Custom cursor & magnetic ---------- */
(function cursor() {
  if (!finePointer || reduceMotion) return;
  const c = document.createElement("div"); c.className = "cursor"; c.innerHTML = "<span>Voir</span>";
  const d = document.createElement("div"); d.className = "cursor-dot";
  document.body.append(c, d);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  window.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; d.style.transform = `translate(${x}px,${y}px)`; });
  const loop = () => { cx += (x - cx) * 0.16; cy += (y - cy) * 0.16; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
  loop();
  document.addEventListener("mouseover", (e) => {
    const v = e.target.closest("[data-cursor='view']");
    const l = e.target.closest("a, button, input, select, textarea, label");
    c.classList.toggle("view", !!v);
    c.classList.toggle("hover", !v && !!l);
    const label = v && v.dataset.cursorLabel;
    c.querySelector("span").textContent = label || "Voir";
  });

  $$(".btn, .play-btn, .magnetic").forEach((b) => {
    b.addEventListener("mousemove", (e) => {
      const r = b.getBoundingClientRect();
      const mx = e.clientX - r.left - r.width / 2, my = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${mx * 0.18}px, ${my * 0.25}px)`;
    });
    b.addEventListener("mouseleave", () => (b.style.transform = ""));
  });
})();

/* ---------- Hero videos ---------- */
(function heroVideo() {
  const win = $(".hero-window video");
  if (win && window.matchMedia("(min-width:1024px)").matches && win.dataset.src) {
    win.src = win.dataset.src; win.play().catch(() => {});
  }
  // Pause background videos when off screen
  const vids = $$("video[data-autopause]");
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    const v = en.target;
    if (en.isIntersecting) { if (v.src || v.querySelector("source")) v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: 0.05 });
  vids.forEach((v) => io.observe(v));
  if (reduceMotion) vids.forEach((v) => { v.removeAttribute("autoplay"); v.pause(); });
})();

/* ---------- Modal (video + lightbox) ---------- */
const Modal = (() => {
  const m = document.createElement("div");
  m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
  m.innerHTML = `<button class="modal-nav prev" aria-label="Précédent" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 18l-6-6 6-6"/></svg></button>
  <div class="modal-box"><button class="modal-close" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg></button><div class="modal-content"></div><p class="modal-caption"></p></div>
  <button class="modal-nav next" aria-label="Suivant" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 18l6-6-6-6"/></svg></button>`;
  document.body.appendChild(m);
  const content = $(".modal-content", m), cap = $(".modal-caption", m);
  let list = [], idx = 0, lastFocus = null;
  const render = () => {
    const it = list[idx];
    m.classList.toggle("wide", it.type === "image");
    content.innerHTML = it.type === "video"
      ? `<video src="${it.src}" controls autoplay playsinline poster="${it.poster || ""}"></video>`
      : `<img src="${it.src}" alt="${it.caption || ""}">`;
    cap.textContent = it.caption || "";
    $$(".modal-nav", m).forEach((b) => (b.hidden = list.length < 2));
  };
  const open = (items, i = 0) => {
    list = items; idx = i; lastFocus = document.activeElement; render();
    m.classList.add("open"); document.body.style.overflow = "hidden";
    $(".modal-close", m).focus();
  };
  const close = () => {
    m.classList.remove("open"); document.body.style.overflow = "";
    setTimeout(() => (content.innerHTML = ""), 400);
    lastFocus && lastFocus.focus();
  };
  const go = (d) => { idx = (idx + d + list.length) % list.length; render(); };
  $(".modal-close", m).addEventListener("click", close);
  $(".prev", m).addEventListener("click", () => go(-1));
  $(".next", m).addEventListener("click", () => go(1));
  m.addEventListener("click", (e) => { if (e.target === m) close(); });
  document.addEventListener("keydown", (e) => {
    if (!m.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight" && list.length > 1) go(1);
    if (e.key === "ArrowLeft" && list.length > 1) go(-1);
  });
  return { open };
})();

$$("[data-video]").forEach((b) => b.addEventListener("click", (e) => {
  e.preventDefault();
  Modal.open([{ type: "video", src: b.dataset.video, poster: b.dataset.poster, caption: b.dataset.caption }]);
}));

/* ---------- Gallery: filters + lightbox ---------- */
(function gallery() {
  const items = $$(".m-item");
  if (!items.length) return;
  const empty = $(".empty-cat");
  const visible = () => items.filter((i) => !i.classList.contains("hidden"));
  items.forEach((it) => it.addEventListener("click", () => {
    const vis = visible();
    const data = vis.map((v) => ({ type: v.dataset.type || "image", src: v.dataset.full || $("img", v).src, caption: v.dataset.caption, poster: v.dataset.poster }));
    Modal.open(data, vis.indexOf(it));
  }));
  items.forEach((it) => it.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); it.click(); } }));
  $$(".filters button").forEach((btn) => btn.addEventListener("click", () => {
    $$(".filters button").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
    btn.classList.add("active"); btn.setAttribute("aria-pressed", "true");
    const f = btn.dataset.filter;
    let n = 0;
    items.forEach((it) => {
      const show = f === "all" || it.dataset.cat.split(" ").includes(f);
      it.classList.toggle("hidden", !show); if (show) n++;
    });
    if (empty) {
      empty.classList.toggle("show", n === 0);
      const t = $("[data-cat-name]", empty); if (t) t.textContent = btn.dataset.label || btn.textContent.trim();
    }
  }));
})();

/* ---------- Horizontal drag gallery ---------- */
(function hGallery() {
  $$(".h-gallery").forEach((g) => {
    const track = $(".h-track", g);
    const bar = g.parentElement.querySelector(".h-progress span");
    let pos = 0, target = 0, down = false, sx = 0, start = 0, moved = false;
    const max = () => Math.max(0, track.scrollWidth - g.clientWidth);
    const clamp = (v) => Math.min(0, Math.max(-max(), v));
    g.addEventListener("pointerdown", (e) => { down = true; moved = false; sx = e.clientX; start = target; g.classList.add("drag"); });
    window.addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; target = clamp(start + dx * 1.3); });
    window.addEventListener("pointerup", () => { down = false; g.classList.remove("drag"); });
    g.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    g.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); target = clamp(target - e.deltaX); }
    }, { passive: false });
    $$("[data-hnav]", g.parentElement).forEach((b) => b.addEventListener("click", () => {
      target = clamp(target - parseInt(b.dataset.hnav, 10) * g.clientWidth * 0.6);
    }));
    const loop = () => {
      pos += (target - pos) * 0.09;
      track.style.transform = `translate3d(${pos}px,0,0)`;
      if (bar) { const m = max(); bar.style.transform = `scaleX(${0.15 + 0.85 * (m ? -pos / m : 0)})`; }
      requestAnimationFrame(loop);
    };
    loop();
    // lightbox from h-gallery
    const figs = $$(".h-item", g);
    figs.forEach((f, i) => f.addEventListener("click", () => {
      if (moved) return;
      Modal.open(figs.map((x) => ({ type: "image", src: $("img", x).src, caption: x.dataset.caption })), i);
    }));
  });
})();

/* ---------- Countdown ---------- */
(function countdown() {
  const boxes = $$("[data-countdown]");
  if (!boxes.length) return;
  const target = new Date(boxes[0].dataset.countdown || CMS_CONFIG.eventDate).getTime();
  const tick = () => {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    boxes.forEach((b) => {
      const set = (k, v) => { const el = $(`[data-cd="${k}"]`, b); if (el) el.textContent = String(v).padStart(2, "0"); };
      set("d", d); set("h", h); set("m", m); set("s", s);
    });
  };
  tick(); setInterval(tick, 1000);
})();

/* ---------- Social links (only when URLs are set) ---------- */
(function social() {
  const icons = {
    facebook: '<path d="M14 9h3V5h-3c-2.2 0-4 1.8-4 4v2H8v4h2v8h4v-8h3l1-4h-4V9.5c0-.3.2-.5.5-.5z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.4 4.5 5 5"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>'
  };
  const labels = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" };
  $$("[data-social-links]").forEach((wrap) => {
    const entries = Object.entries(CMS_CONFIG.social).filter(([, url]) => url);
    if (!entries.length) { const fb = wrap.dataset.fallback; if (fb === "hide") wrap.hidden = true; return; }
    wrap.innerHTML = entries.map(([k, url]) =>
      `<a class="btn btn-outline" href="${url}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${icons[k]}</svg>${labels[k]}</a>`).join("");
  });
})();

/* ---------- Forms ---------- */
const validators = {
  required: (v) => v.trim().length > 0,
  name: (v) => v.trim().length >= 2,
  phone: (v) => v.replace(/[\s.\-()]/g, "").replace(/^\+/, "").match(/^\d{8,15}$/),
  email: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  emailRequired: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  checked: (v, el) => el.checked
};

function validateForm(form) {
  let ok = true, first = null;
  $$("[data-validate]", form).forEach((el) => {
    const field = el.closest(".field") || el.closest(".consent");
    const rules = el.dataset.validate.split(" ");
    const valid = rules.every((r) => validators[r] ? validators[r](el.value || "", el) : true);
    if (field) field.classList.toggle("invalid", !valid);
    el.setAttribute("aria-invalid", !valid);
    if (!valid) { ok = false; first = first || el; }
  });
  if (first) first.focus();
  return ok;
}
// live re-validation once a field has been flagged
document.addEventListener("input", (e) => {
  const el = e.target;
  if (!el.matches || !el.matches("[data-validate]")) return;
  const field = el.closest(".field"); if (!field || !field.classList.contains("invalid")) return;
  const valid = el.dataset.validate.split(" ").every((r) => validators[r] ? validators[r](el.value || "", el) : true);
  field.classList.toggle("invalid", !valid);
});

const val = (form, name) => { const el = form.elements[name]; if (!el) return ""; if (el instanceof RadioNodeList) return el.value; return (el.value || "").trim(); };
const fmt = (n) => n.toLocaleString("fr-FR").replace(/ | /g, " ") + " FCFA";

/* Contact form */
$$("form[data-form='contact']").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;
    const via = e.submitter && e.submitter.dataset.via || "whatsapp";
    const lines = [
      "Bonjour Coach Mada Sangaré,",
      "",
      `Objet : ${val(form, "subject")}`,
      `Nom : ${val(form, "name")}`,
      `Téléphone : ${val(form, "phone")}`,
      val(form, "email") ? `Email : ${val(form, "email")}` : null,
      val(form, "service") ? `Accompagnement : ${form.elements["service"].selectedOptions[0].textContent.trim()}` : null,
      "",
      val(form, "message")
    ].filter((l) => l !== null);
    const text = lines.join("\n");
    if (via === "email") {
      location.href = `mailto:${CMS_CONFIG.email}?subject=${encodeURIComponent("Site web — " + val(form, "subject"))}&body=${encodeURIComponent(text)}`;
    } else {
      window.open(waLink(text), "_blank", "noopener");
    }
    const ok = $(".form-success", form); if (ok) ok.classList.add("show");
  });
});

/* Event registration form */
$$("form[data-form='event']").forEach((form) => {
  const prices = { individuel: 25000, duo: 40000 };
  const eventSel = form.elements["event"];
  const totalEl = $("[data-total]", form);
  const qty = form.elements["qty"];
  const update = () => {
    const ev = eventSel.selectedOptions[0];
    const duoOk = ev && ev.dataset.duo === "1";
    const duo = $("#f-duo", form);
    if (duo) { duo.disabled = !duoOk; if (!duoOk && duo.checked) $("#f-ind", form).checked = true; }
    const formula = val(form, "formula") || "individuel";
    const n = Math.max(1, parseInt(qty.value, 10) || 1);
    totalEl.textContent = fmt(prices[formula] * n);
    const qlabel = $("[data-qty-label]", form);
    if (qlabel) qlabel.textContent = formula === "duo" ? "Nombre de packs duo" : "Nombre de places";
  };
  form.addEventListener("change", update);
  $$("[data-qty]", form).forEach((b) => b.addEventListener("click", () => {
    qty.value = Math.min(20, Math.max(1, (parseInt(qty.value, 10) || 1) + parseInt(b.dataset.qty, 10))); update();
  }));
  qty.addEventListener("input", update);
  // preselect from URL ?event=
  const p = new URLSearchParams(location.search).get("event");
  if (p && eventSel.querySelector(`option[value="${p}"]`)) eventSel.value = p;
  $$("[data-pick-event]").forEach((b) => b.addEventListener("click", () => {
    eventSel.value = b.dataset.pickEvent;
    if (b.dataset.pickFormula) { const r = $(`input[name="formula"][value="${b.dataset.pickFormula}"]`, form); if (r) r.checked = true; }
    update();
  }));
  update();
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;
    const formula = val(form, "formula");
    const n = Math.max(1, parseInt(qty.value, 10) || 1);
    const text = [
      "Bonjour Coach Mada Sangaré,",
      "Je souhaite m'inscrire à l'événement suivant :",
      "",
      `Événement : ${eventSel.selectedOptions[0].textContent.trim()}`,
      `Formule : ${formula === "duo" ? "Pack Duo (40 000 FCFA)" : "Ticket individuel (25 000 FCFA)"}`,
      `Quantité : ${n}`,
      `Total estimé : ${fmt(prices[formula] * n)}`,
      "",
      `Nom : ${val(form, "name")}`,
      `Téléphone / WhatsApp : ${val(form, "phone")}`,
      val(form, "email") ? `Email : ${val(form, "email")}` : null,
      val(form, "partner") ? `Participant(e) duo : ${val(form, "partner")}` : null,
      val(form, "message") ? `\nMessage : ${val(form, "message")}` : null,
      "",
      "Merci de me confirmer les modalités de paiement."
    ].filter((l) => l !== null).join("\n");
    window.open(waLink(text), "_blank", "noopener");
    const ok = $(".form-success", form); if (ok) ok.classList.add("show");
  });
});

/* Book order buttons */
$$("[data-order]").forEach((b) => b.addEventListener("click", (e) => {
  e.preventDefault();
  window.open(waLink(`Bonjour Coach Mada Sangaré, je souhaite commander : ${b.dataset.order}. Merci de me communiquer les modalités de paiement et de livraison.`), "_blank", "noopener");
}));

/* Generic WhatsApp links with preset message */
$$("[data-wa]").forEach((a) => {
  a.href = waLink(a.dataset.wa || "Bonjour Coach Mada Sangaré, je souhaite avoir des informations.");
  a.target = "_blank"; a.rel = "noopener";
});

/* Year */
$$("[data-year]").forEach((y) => (y.textContent = new Date().getFullYear()));

/* Zoomable images (posters, books) */
$$("[data-zoom]").forEach((el) => el.addEventListener("click", () =>
  Modal.open([{ type: "image", src: el.dataset.zoom, caption: el.dataset.caption }])));
