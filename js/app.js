// Tilift : routeur, mise en page et démarrage.
import { Auth, Data, Compte, Public, Admin, READY, EMU, setErrorHandler, errText } from "./store.js";
import { EXOS } from "./data/exos.js";
import { S, go, today } from "./core.js";
import { esc, ICON, LOGO, toast } from "./ui.js";
import * as pub from "./views/public.js";
import * as onb from "./views/onboard.js";
import * as train from "./views/train.js";
import * as edit from "./views/editor.js";
import * as prog from "./views/progress.js";
import * as adv from "./views/conseils.js";
import * as acc from "./views/account.js";
import * as coach from "./views/coach.js";

// auth : compte requis · onb : questionnaire fait · prog : programme actif · admin : coach seulement
const ROUTES = [
  ["", pub.home, {}],
  ["inscription", pub.signup, { guest: true }],
  ["connexion", pub.login, { guest: true }],
  ["mot-de-passe", pub.reset, {}],
  ["acces-coach", pub.coachAccess, {}],
  ["confidentialite", pub.privacy, {}],
  ["mentions", pub.legal, {}],
  ["questionnaire", onb.quiz, { auth: true }],
  ["proposition", onb.proposal, { auth: true, onb: true }],
  ["modeles", onb.templates, { auth: true, onb: true }],
  ["modele/:id", onb.template, { auth: true, onb: true }],
  ["programmes", onb.myPrograms, { auth: true, onb: true }],
  ["aujourdhui", train.today, { auth: true, onb: true, prog: true }],
  ["programme", train.program, { auth: true, onb: true, prog: true }],
  ["programme/modifier", edit.editor, { auth: true, onb: true, prog: true }],
  ["seance/:key", train.workout, { auth: true, onb: true, prog: true }],
  ["progres", prog.progress, { auth: true, onb: true }],
  ["progres/seance/:id", prog.sessionDetail, { auth: true, onb: true }],
  ["conseils", adv.conseils, { auth: true, onb: true }],
  ["compte", acc.account, { auth: true }],
  ["coach", coach.coach, { auth: true, admin: true }]
];

const TABS = [
  ["aujourdhui", "Aujourd'hui", ICON.today],
  ["programme", "Programme", ICON.prog],
  ["progres", "Progrès", ICON.stats],
  ["conseils", "Conseils", ICON.leaf],
  ["compte", "Compte", ICON.user]
];

function parse() {
  const raw = decodeURIComponent((location.hash || "").replace(/^#\/?/, ""));
  const [path, qs] = raw.split("?");
  const q = Object.fromEntries(new URLSearchParams(qs || ""));
  const segs = path.split("/").filter(Boolean);
  for (const [pat, view, meta] of ROUTES) {
    const ps = pat.split("/").filter(Boolean);
    if (ps.length !== segs.length) continue;
    const params = {};
    if (ps.every((p, i) => (p.startsWith(":") ? ((params[p.slice(1)] = segs[i]), true) : p === segs[i]))) return { view, meta, params, q, path };
  }
  return { view: pub.notFound, meta: {}, params: {}, q, path };
}

let current = { actions: {} };
let renderSeq = 0;

async function render() {
  const seq = ++renderSeq;
  const app = document.getElementById("app");
  if (!S.booted) { app.innerHTML = `<div class="spin" role="status" aria-label="Chargement"></div>`; return; }
  // Pendant le chargement du compte (connexion, inscription), on garde la page : les redirections dépendent du profil.
  // S.hold : une action de connexion est en cours, elle décidera elle-même de la page suivante.
  if (S.loading || S.hold) return;
  const r = parse();
  const m = r.meta;
  const deleted = !!(S.deleted && S.user); // compte supprimé : une seule page possible
  // Redirections selon l'état du compte.
  if (!deleted) {
    if (m.auth && !S.user) return go("#/connexion?suite=" + encodeURIComponent(r.path));
    if (m.guest && S.user) return go(S.profil && S.profil.onboarded ? "#/aujourdhui" : "#/questionnaire");
    if (r.path === "" && S.user) return go(S.profil && S.profil.onboarded ? "#/aujourdhui" : "#/questionnaire");
    if (m.onb && !(S.profil && S.profil.onboarded)) return go("#/questionnaire");
    if (m.prog && !S.prog) return go("#/proposition");
    if (m.admin && !S.admin) return go("#/compte");
  }
  let v;
  const view = deleted ? acc.deletedView : r.view;
  try { v = await view(r); } catch (e) { console.error(e); v = { html: `<div class="card"><h2>Oups</h2><p>Cette page n'a pas pu s'afficher. ${esc(errText(e))}</p><a class="btn" href="#/">Retour</a></div>` }; }
  if (seq !== renderSeq || !v) return;
  current = v;
  app.innerHTML = layout(v, r);
  document.title = (v.title ? v.title + " · " : "") + "Tilift";
  if (!v.keepScroll) window.scrollTo(0, 0);
  if (v.mount) { try { v.mount(app); } catch (e) { console.error(e); } }
  if (S.flash) { toast(S.flash); S.flash = ""; }
}

function layout(v, r) {
  if (v.bare) return v.html;
  const tabsOn = S.user && S.profil && S.profil.onboarded && v.tab !== false;
  const left = v.back
    ? `<a class="back" href="${esc(v.back)}">${ICON.back}<span>${esc(v.backLabel || "Retour")}</span></a>`
    : `<a class="logo" href="#/">${LOGO}<span>TILIFT</span></a>`;
  const ann = S.annonce && S.annonce.actif && S.annonce.texte && S.user && v.tab !== false
    ? `<div class="banner ${S.annonce.ton === "info" ? "info" : ""}"><p>${esc(S.annonce.texte)}</p></div>` : "";
  const blocked = S.compte && S.compte.bloque && !S.compte.supprime
    ? `<div class="banner danger"><p>Ton compte est bloqué par l'administrateur : tu peux consulter tes données, mais plus rien n'est enregistré.</p></div>` : "";
  const tabs = tabsOn ? `<nav class="tabbar" aria-label="Navigation"><div class="in">${TABS.map(([k, label, ic]) => `<a href="#/${k}"${(r.path.split("/")[0] === k) ? ' aria-current="page"' : ""}>${ic}<span>${label}</span></a>`).join("")}</div></nav>` : "";
  return `<header class="top"><div class="wrap">${left}${v.head ? `<div class="grow"></div>` : ""}<div class="act">${v.actionsHtml || ""}</div></div></header><div class="stripes thin"></div>
<main class="page${tabsOn ? "" : " nofoot"}" id="main"><div class="wrap">${blocked}${v.noAnn ? "" : ann}${v.html}</div></main>${tabs}`;
}

/* ---------- Évènements délégués ---------- */
function bind() {
  const app = document.getElementById("app");
  app.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (!el || !app.contains(el)) return;
    const fn = current.actions && current.actions[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  app.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const el = e.target.closest("[data-act][role=button]");
    if (!el) return;
    const fn = current.actions && current.actions[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  app.addEventListener("submit", e => {
    const f = e.target.closest("form[data-form]");
    if (!f) return;
    e.preventDefault();
    const fn = current.actions && current.actions[f.dataset.form];
    if (fn) fn(f, e);
  });
  const onField = e => {
    const el = e.target.closest("[data-on]");
    if (!el) return;
    const fn = current.actions && current.actions[el.dataset.on];
    if (fn) fn(el, e);
  };
  app.addEventListener("input", onField);
  app.addEventListener("change", e => { if (e.target.matches("select, input[type=checkbox], input[type=radio], input[type=date], input[type=color], input[type=file]")) onField(e); });
}

/* ---------- Chargement du membre ---------- */
let overridesDone = false;
export async function loadUser(user, current = () => true) {
  S.user = user;
  S.profil = S.compte = S.prog = S.progs = S.hist = S.mesures = null;
  S.admin = false; S.deleted = false;
  if (!user) return;
  const [profil, compte, adminUid] = await Promise.all([
    Data.profil().catch(() => null), Compte.get().catch(() => undefined), Admin.adminUid()
  ]);
  if (!current()) return;
  S.profil = profil; S.compte = compte || null; S.adminUid = adminUid; S.admin = !!adminUid && adminUid === user.uid;
  S.deleted = !!(compte && compte.supprime);
  if (S.deleted) return;
  // Fiche compte absente (création ratée à l'inscription) : on la recrée. Refus = email exclu par l'administrateur.
  if (compte === null && profil && profil.pseudo) {
    try {
      await Promise.race([Compte.create(profil), new Promise((_, no) => setTimeout(() => no(new Error("délai")), 6000))]);
      S.compte = await Compte.get();
    } catch (e) { if (e && e.code === "permission-denied") { S.deleted = true; return; } }
  }
  if (profil && profil.programmeActif) {
    const prog = await Data.programme(profil.programmeActif).catch(() => null);
    if (!current()) return;
    S.prog = prog;
  }
  if (S.prog) S.prog.id = profil.programmeActif;
  if (S.compte && (S.compte.actif || "").slice(0, 10) !== today() && !S.compte.bloque) { Compte.touch(); S.compte.actif = new Date().toISOString(); }
}

async function loadPublic() {
  if (!READY) return;
  const [ann, exos] = await Promise.all([Public.annonce(), overridesDone ? Promise.resolve(null) : Public.exos()]);
  S.annonce = ann;
  if (exos) {
    overridesDone = true;
    for (const o of exos) {
      const id = o.id; const body = Object.assign({}, o); delete body.id;
      EXOS[id] = Object.assign({}, EXOS[id] || { m: "", g: body.g || "", t: body.t || "iso", eq: body.eq || [], img: null }, body);
    }
  }
}

async function boot() {
  bind();
  window.addEventListener("hashchange", render);
  window.addEventListener("tilift:render", render);
  setErrorHandler(e => {
    console.warn(e);
    toast(e && e.code === "permission-denied" ? (S.compte && S.compte.bloque ? "Compte bloqué : rien n'a été enregistré." : "Enregistrement refusé.") : "Enregistrement en attente : " + errText(e));
  });
  // Hors connexion : actif en ligne (https) ; ?sw=1 pour l'essayer en local.
  if ("serviceWorker" in navigator && ((location.protocol === "https:" && !EMU) || new URLSearchParams(location.search).has("sw"))) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  render();
  const pubP = loadPublic().catch(() => {});
  let authSeq = 0;
  Auth.onChange(async user => {
    const my = ++authSeq;
    S.loading = true;
    try { await loadUser(user, () => my === authSeq); } catch (e) { console.error(e); }
    await pubP;
    if (my !== authSeq) return; // un autre changement de compte est en cours
    S.loading = false;
    S.booted = true;
    render();
  });
}

boot();
