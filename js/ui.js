// Petits outils d'interface : échappement, icônes, toasts, feuilles du bas, dates.

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const P = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  today: P('<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M8.5 14.5l2.3 2.3 4.7-4.6"/>'),
  prog: P('<path d="M2.5 12h2M19.5 12h2M6.5 8v8M17.5 8v8"/><rect x="4.5" y="9" width="2" height="6" rx="1"/><rect x="17.5" y="9" width="2" height="6" rx="1"/><path d="M6.5 12h11"/>'),
  stats: P('<path d="M3.5 20.5h17"/><path d="M5 16l4.5-5 3.5 3 6-7"/><path d="M15 7h4v4"/>'),
  leaf: P('<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l7-7"/>'),
  user: P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.2-6 8-6s6.8 2 8 6"/>'),
  back: P('<path d="M15 5l-7 7 7 7"/>'),
  edit: P('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
  swap: P('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
  trash: P('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  up: P('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  down: P('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  plus: P('<path d="M12 5v14M5 12h14"/>'),
  minus: P('<path d="M5 12h14"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  play: P('<path d="M7 5l12 7-12 7z"/>'),
  video: P('<rect x="2.5" y="5.5" width="14" height="13" rx="2.5"/><path d="M16.5 10.5l5-3v9l-5-3"/>'),
  info: P('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  more: P('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'),
  dumbbell: P('<path d="M3 12h18M6 8v8M18 8v8M3.5 10v4M20.5 10v4"/>'),
  coach: P('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  download: P('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  upload: P('<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>')
};

export const LOGO = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="#2a2017" stroke="currentColor" stroke-width="2"/><path d="M2 21h28v3H2z" fill="#b0501e"/><path d="M2 24h28v3H2z" fill="#d9a21b"/><path d="M2 27h28v.5a3.5 3.5 0 0 1-3.5 3.5h-21A3.5 3.5 0 0 1 2 27.5z" fill="#4d5a28"/><path d="M8.5 6.5h15v4h-2.2l-.6-1.6h-2.6v9.6l1.8.6v1.4h-7.8v-1.4l1.8-.6V8.9h-2.6l-.6 1.6H8.5z" fill="#f6eedd"/></svg>`;

export const SUN = `<svg class="rays" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="sung" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7b744"/><stop offset=".55" stop-color="#d9733c"/><stop offset="1" stop-color="#b0501e"/></linearGradient><clipPath id="sunc"><circle cx="100" cy="100" r="90"/></clipPath></defs><g clip-path="url(#sunc)"><rect width="200" height="200" fill="url(#sung)"/><g fill="#2a2017"><rect y="110" width="200" height="5"/><rect y="126" width="200" height="7"/><rect y="144" width="200" height="9"/><rect y="164" width="200" height="12"/><rect y="186" width="200" height="14"/></g></g></svg>`;

let toastTimer = null;
export function toast(msg, ms = 2800) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), ms);
}

// Feuille qui monte du bas de l'écran. Renvoie une fonction pour la fermer.
export function sheet(html, mount, onClose) {
  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  const prev = document.activeElement;
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    bg.remove(); document.removeEventListener("keydown", onKey);
    if (prev && prev.focus && document.body.contains(prev)) prev.focus();
    if (onClose) onClose();
  };
  const onKey = e => { if (e.key === "Escape") close(); };
  bg.addEventListener("click", e => { if (e.target === bg || e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(bg);
  const sh = bg.querySelector(".sheet");
  const f = sh.querySelector("input:not([type=checkbox]), select, textarea");
  if (f && !("ontouchstart" in window)) f.focus();
  if (mount) mount(sh, close);
  return close;
}

export function confirmSheet(title, text, okLabel, danger) {
  return new Promise(res => {
    let ok = false;
    sheet(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="grid2 mt"><button class="btn ghost" data-close>Annuler</button><button class="btn ${danger ? "danger" : ""}" data-ok>${esc(okLabel || "Confirmer")}</button></div>`,
      (sh, c) => { sh.querySelector("[data-ok]").addEventListener("click", () => { ok = true; c(); }); },
      () => res(ok));
  });
}

export function zoom(src, alt) {
  const z = document.createElement("div");
  z.className = "zoom";
  z.innerHTML = `<div><img src="${esc(src)}" alt="${esc(alt || "")}"><div class="row"><button class="btn ghost sm">Fermer</button></div></div>`;
  z.addEventListener("click", () => z.remove());
  document.body.appendChild(z);
}

const JOURS_C = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const pd = s => { const p = String(s).slice(0, 10).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
export const fmtD = s => { if (!s) return ""; const d = pd(s); return JOURS_C[d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()]; };
export const fmtShort = s => { if (!s) return ""; const d = pd(s); return d.getDate() + " " + MOIS[d.getMonth()]; };
export const fmtLong = s => { if (!s) return ""; const d = pd(s); return d.getDate() + " " + MOIS_L[d.getMonth()] + " " + d.getFullYear(); };
export const fmtNum = v => (v == null || v === "" || isNaN(v) ? "" : String(Math.round(Number(v) * 100) / 100).replace(".", ","));
export const num = v => { if (v == null) return null; const s = String(v).trim().replace(",", "."); if (s === "") return null; const n = Number(s); return isFinite(n) ? n : null; };

export function download(name, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
