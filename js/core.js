// État partagé de l'appli et rendus communs (séances, exercices, historique).
import { EXOS, photos } from "./data/exos.js";
import { KINDS, JOURS, presc, sessionMinutes, defaultWeek, phaseOf, mondayOf, today, isoD, parseD } from "./gen.js";
import { esc, ICON, fmtD, fmtNum } from "./ui.js";
import { Data } from "./store.js";

export const S = {
  user: null, profil: null, compte: null, admin: false, adminUid: undefined,
  prog: null, progs: null, hist: null, mesures: null, annonce: null, modeles: null,
  booted: false, flash: ""
};

export const go = h => { if (location.hash === h) window.dispatchEvent(new Event("hashchange")); else location.hash = h; };
export const rerender = () => window.dispatchEvent(new Event("tilift:render"));

/* ---------- Exercices ---------- */
const GONE = { n: "Exercice supprimé", m: "", g: "", t: "iso", eq: [], img: null, c: "", q: "" };
export function E(id, it) {
  const base = EXOS[id] || GONE;
  if (!it || (!it.n && !it.c)) return base;
  return Object.assign({}, base, it.n ? { n: it.n } : {}, it.c ? { c: it.c } : {});
}
export function thumb(e, cls = "th") {
  const ph = photos(e);
  return ph.length ? `<img class="${cls}" src="${esc(ph[ph.length > 1 ? 1 : 0])}" alt="" loading="lazy" decoding="async">` : `<span class="${cls} thumb">${ICON.dumbbell}</span>`;
}
const UNI = { bras: "bras", jambe: "jambe", "côté": "côté" };
export function rxText(e, p, short) {
  if (!p.s) return esc(p.r || "");
  let t = p.s + " × " + esc(p.r) + (e.uni ? " / " + UNI[e.uni] : "");
  if (!short && p.rest) t += " · repos " + esc(p.rest);
  if (p.rir && p.rir !== "-") t += " · RIR " + esc(p.rir);
  return t;
}

/* ---------- Séances du programme ---------- */
export const colorOf = s => (s && s.couleur) || (KINDS[s && s.kind] || {}).c || "#4d5a28";
// Texte blanc ou foncé selon la couleur de fond (contraste lisible).
export function inkOn(hex) {
  const m = String(hex || "").match(/^#?([0-9a-f]{6})$/i); if (!m) return "#fff";
  const n = parseInt(m[1], 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  const L = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  return (1.05 / (L + 0.05)) >= 4.5 ? "#fff" : "#231b13";
}
export const sessByKey = key => ((S.prog && S.prog.seances) || []).find(s => s.key === key);

export function weekType(monday) {
  if (!S.prog || !S.prog.sport) return "libre";
  const w = (S.profil && S.profil.semaines) || {};
  return w[monday] || defaultWeek(S.prog, monday);
}
export function modOf(day) { const ph = phaseOf(S.prog, day || today()); return ph ? ph.mod : null; }

export function sessHead(s, opts = {}) {
  const wt = opts.wt || "libre", mod = opts.mod || null;
  const min = sessionMinutes(s, wt, mod);
  const day = s.jour != null ? JOURS[s.jour] : "Jour libre";
  const c = colorOf(s);
  return `<div class="head" style="--c:${esc(c)};color:${inkOn(c)}"><div class="grow"><div class="day">${esc(opts.dayLabel || day)}</div><h3>${esc(s.nom)}</h3></div><div class="meta num">≈ ${min} min${opts.extra || ""}</div></div>`;
}

// Liste d'exercices d'une séance, regroupés par bloc.
export function exList(s, wt, mod, opts = {}) {
  let h = "";
  for (const [i, it] of (s.items || []).entries()) {
    const p = presc(it, wt, mod);
    if (p.hide && !opts.showHidden) continue;
    const e = E(it.e, it);
    if (it.blk) h += `<div class="blk">${esc(it.blk)}</div>`;
    const ss = it.ss ? `<span class="ss">${esc(it.ss)}</span>` : "";
    const act = opts.act ? ` data-act="${opts.act}" data-i="${i}" role="button" tabindex="0"` : "";
    h += `<div class="ex${p.hide ? " hid" : ""}"${act}>${thumb(e)}<div class="grow"><div class="nm">${ss}${esc(e.n)}</div><div class="rx">${rxText(e, p)}${p.hide ? " · pas cette semaine" : ""}</div>${p.note && opts.notes ? `<div class="small muted">${esc(p.note)}</div>` : ""}</div>${opts.right ? opts.right(it, i) : ""}</div>`;
  }
  return h || `<p class="empty">Aucun exercice pour l'instant.</p>`;
}

/* ---------- Historique ---------- */
export async function ensureHist(force) {
  if (!S.hist || force) {
    const list = await Data.seances();
    S.hist = list.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.ts || 0) - (a.ts || 0));
  }
  return S.hist;
}
export async function ensureMesures(force) {
  if (!S.mesures || force) S.mesures = await Data.mesures();
  return S.mesures;
}

export function lastFor(eId, skipId) {
  for (const s of S.hist || []) {
    if (s.id === skipId) continue;
    const it = (s.items || []).find(x => x.e === eId && x.sets && x.sets.length);
    if (it) return { date: s.date, sets: it.sets, id: s.id };
  }
  return null;
}

// 1RM estimé (Epley), utile seulement jusqu'à 12 répétitions environ.
export const e1rm = (kg, reps) => (kg > 0 && reps > 0 && reps <= 15 ? kg * (1 + reps / 30) : 0);
export function bestOf(sets, bw) {
  let b = null;
  for (const st of sets || []) {
    const kg = Number(st.kg) || 0, reps = Number(st.reps) || 0;
    if (!reps) continue;
    const score = bw ? kg * 1000 + reps : e1rm(kg, reps);
    if (!b || score > b.score) b = { kg, reps, score, rm: e1rm(kg, reps) };
  }
  return b;
}
export function records() {
  const out = {};
  for (const s of (S.hist || []).slice().reverse()) {
    for (const it of s.items || []) {
      if (!it.sets || !it.sets.length) continue;
      const e = EXOS[it.e] || {};
      const b = bestOf(it.sets, e.bw);
      if (!b) continue;
      const cur = out[it.e];
      if (!cur || b.score > cur.score) out[it.e] = Object.assign({ date: s.date, n: it.n || e.n }, b);
    }
  }
  return out;
}
export const setsText = sets => (sets || []).map(x => (x.kg ? fmtNum(x.kg) + " kg" : "PDC") + " × " + (x.reps || 0)).join(" · ");
export const topReps = r => { const m = String(r || "").match(/(\d+)\s*$/); return m ? Number(m[1]) : 0; };

/* ---------- Semaine ---------- */
export function weekDays(monday) {
  const d0 = parseD(monday), out = [];
  for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); out.push(isoD(d)); }
  return out;
}
export function doneThisWeek(monday) {
  const end = weekDays(monday)[6];
  return (S.hist || []).filter(s => s.date >= monday && s.date <= end);
}
export { mondayOf, today, fmtD };
