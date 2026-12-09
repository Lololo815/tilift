// Générateur de programmes de Tilift : des règles de coach, sans IA.
// Principes : 2 séances par muscle et par semaine quand c'est possible, 10 à 20 séries par muscle selon le niveau,
// gros exercices à RIR 1-2, isolation à RIR 0-1, jambes loin du match pour les sports collectifs.
import { EXOS, MATERIEL, GROUPES } from "./data/exos.js";

export const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
export const JC = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export const KINDS = {
  push: { n: "Push", c: "#b5452b" },
  pull: { n: "Pull", c: "#3d6584" },
  jambes: { n: "Jambes", c: "#55772f" },
  haut: { n: "Haut du corps", c: "#7a4d77" },
  bas: { n: "Bas du corps", c: "#9a6410" },
  full: { n: "Full body", c: "#8c5a3c" },
  cali: { n: "Callisthénie", c: "#2f6f64" },
  bras: { n: "Bras et épaules", c: "#a24a5c" },
  cardio: { n: "Cardio", c: "#7a6a3a" }
};

export const OBJECTIFS = {
  muscle: "Prendre du muscle", force: "Gagner en force", seche: "Sécher (perdre du gras)",
  perf: "Performance sportive", forme: "Remise en forme", cali: "Callisthénie (figures, poids du corps)"
};
export const NIVEAUX = { deb: "Débutant (moins de 6 mois)", inter: "Intermédiaire (6 mois à 2 ans)", conf: "Confirmé (plus de 2 ans)" };
export const SPORTS = { aucun: "Aucun", foot: "Football", rugby: "Rugby", basket: "Basket", hand: "Handball", autre: "Autre sport" };
export const MATS = { salle: "Salle de sport complète", halteres: "Haltères et banc à la maison", pdc_barre: "Poids du corps avec barre de traction", pdc: "Poids du corps sans matériel" };
export const PRIOS = { pecs: "Pectoraux", dos: "Dos", epaules: "Épaules", bras: "Bras", jambes: "Jambes", fessiers: "Fessiers", abdos: "Abdos" };

const LVL = { deb: 0, inter: 1, conf: 2 };
const LOW_VALUE = ["abdos", "obliques", "mollets", "trapezes", "avantbras", "adducteurs"];
const LOWER = ["quadriceps", "ischios", "fessiers", "adducteurs", "mollets", "lombaires"];
const PRIO_GROUPS = { pecs: ["pecs"], dos: ["dos"], epaules: ["epaules"], bras: ["biceps", "triceps", "avantbras"], jambes: ["quadriceps", "ischios"], fessiers: ["fessiers"], abdos: ["abdos", "obliques"] };

// Mouvements : exercices classés du meilleur au moins bon, par niveau.
// Avant "|" : les exercices entre lesquels on varie d'une séance à l'autre. Après : solutions de secours (matériel, blessure).
const PAT = {
  pec_h: { deb: ["dcm", "dch", "dcb", "|", "pomp"], def: ["dcb", "dch", "dcm", "|", "pomp"] },
  pec_inc: { def: ["dih", "dib", "dim", "|", "pompi"] },
  pec_iso: { def: ["ecp", "pdk", "ech"] },
  dips: { deb: ["pomp", "dcm", "dch"], def: ["dips", "|", "pompi", "dch"] },
  dos_v: { deb: ["tv", "traca", "tvu", "|", "rinv"], inter: ["tracp", "tv", "chin", "tvu", "|", "traca", "rinv"], conf: ["trac", "tracp", "tv", "chin", "tvu", "|", "rinv"] },
  dos_h: { deb: ["rpp", "rpa", "rh", "seal", "|", "rinv"], def: ["rb", "rpp", "seal", "rh", "rpa", "|", "rinv"] },
  dos_iso: { def: ["pov"] },
  epaule_v: { def: ["dmh", "dmm", "dmb", "|", "pike"], conf: ["dmh", "dmm", "dmb", "|", "hspu", "pike"] },
  epaule_lat: { def: ["el", "elh"] },
  epaule_arr: { def: ["fp", "rpd", "oiseau"] },
  trap: { def: ["shr"] },
  biceps: { def: ["cbay", "cinc", "cpup", "cez", "cpou", "chin"] },
  biceps_m: { def: ["cmar", "cez", "chin"] },
  triceps_long: { def: ["ext", "bf", "exth", "|", "pdia"] },
  triceps: { def: ["pd", "pdco", "|", "pdia", "dipb"] },
  quad: { deb: ["pres", "hack", "gob", "|", "sqpdc"], def: ["hack", "sqb", "pres", "sqs", "|", "gob", "bulgp", "sqpdc"] },
  quad_uni: { deb: ["step", "bulg", "fen", "|", "bulgp"], def: ["bulg", "fen", "step", "|", "pist", "bulgp"] },
  quad_iso: { def: ["lext"] },
  hinge: { deb: ["rdlh", "rdl", "|", "ext45", "pont", "rdlu"], def: ["rdl", "rdlh", "|", "ext45", "rdlu", "pont"], force: ["sdt", "rdl", "rdlh", "|", "ext45", "rdlu"] },
  fessiers: { def: ["hth", "pont", "abd"] },
  ischio_curl: { def: ["lcu", "lcl", "nord"] },
  nordic: { def: ["nord"] },
  copenhagen: { def: ["cph", "add"] },
  adducteurs: { def: ["add", "cph"] },
  lombaires: { def: ["ext45", "sup"] },
  mollets: { def: ["molm", "mola", "mol"] },
  abdos: { def: ["crp", "rlj", "roul", "dbug", "crunch"] },
  gainage: { def: ["planche", "gl", "dbug"] },
  rotation: { def: ["obl", "pall", "gl"] },
  explo: { def: ["vit"] },
  explo2: { def: ["sqe", "sqj", "boxj"] },
  skill_hs: { def: ["hs"] },
  skill_mu: { conf: ["mu", "lsit"], def: ["lsit"] },
  cardio: { def: ["hiit", "hiitc"] }
};
// Quand le matériel manque : mouvement de remplacement.
const FALLBACK = { dos_v: "dos_h", pec_iso: null, dos_iso: null, epaule_lat: null, epaule_arr: null, trap: null, quad_iso: null, ischio_curl: "nordic", adducteurs: "copenhagen" };

// Séances types : [mouvement, rôle, variante]
const ARCH = {
  FB_A: { nom: "Full body A", kind: "full", warm: "full", slots: [["quad", "main"], ["pec_h", "main"], ["dos_v", "sec"], ["hinge", "sec", 1], ["epaule_lat", "acc"], ["biceps", "acc"], ["abdos", "acc"]] },
  FB_B: { nom: "Full body B", kind: "full", warm: "full", slots: [["hinge", "main"], ["pec_inc", "main"], ["dos_h", "sec"], ["quad_uni", "sec"], ["triceps_long", "acc"], ["epaule_arr", "acc"], ["mollets", "acc"]] },
  FB_C: { nom: "Full body C", kind: "full", warm: "full", slots: [["quad", "main", 1], ["dos_v", "main", 1], ["pec_h", "sec", 1], ["ischio_curl", "acc"], ["epaule_lat", "acc"], ["triceps", "acc"], ["gainage", "acc"]] },
  HAUT_A: { nom: "Haut du corps A", kind: "haut", warm: "haut", slots: [["pec_h", "main"], ["dos_v", "main"], ["pec_inc", "sec"], ["dos_h", "sec"], ["epaule_lat", "acc"], ["triceps_long", "acc"], ["biceps", "acc"]] },
  HAUT_B: { nom: "Haut du corps B", kind: "haut", warm: "haut", slots: [["pec_inc", "main", 1], ["dos_h", "main", 1], ["epaule_v", "sec"], ["dos_v", "sec", 1], ["epaule_arr", "acc"], ["biceps", "acc", 1], ["triceps", "acc"], ["abdos", "acc"]] },
  BAS_A: { nom: "Bas du corps A", kind: "bas", warm: "bas", slots: [["quad", "main"], ["hinge", "sec"], ["quad_uni", "sec"], ["ischio_curl", "acc"], ["quad_iso", "acc"], ["mollets", "acc"], ["abdos", "acc"]] },
  BAS_B: { nom: "Bas du corps B", kind: "bas", warm: "bas", slots: [["hinge", "main"], ["quad", "sec", 1], ["fessiers", "sec"], ["ischio_curl", "acc", 1], ["adducteurs", "acc"], ["mollets", "acc", 1], ["gainage", "acc"]] },
  PUSH: { nom: "Push", kind: "push", warm: "haut", slots: [["pec_inc", "main"], ["dips", "sec"], ["epaule_v", "sec"], ["epaule_lat", "acc"], ["triceps_long", "acc"], ["triceps", "acc"], ["abdos", "acc"]] },
  PUSH_B: { nom: "Push B", kind: "push", warm: "haut", slots: [["pec_h", "main"], ["epaule_v", "sec", 1], ["pec_iso", "sec"], ["epaule_lat", "acc", 1], ["triceps_long", "acc", 1], ["triceps", "acc", 1], ["rotation", "acc"]] },
  PULL: { nom: "Pull", kind: "pull", warm: "haut", slots: [["dos_v", "main"], ["dos_h", "main"], ["dos_h", "sec", 1], ["epaule_arr", "acc"], ["biceps", "acc"], ["biceps_m", "acc"], ["trap", "acc"]] },
  PULL_B: { nom: "Pull B", kind: "pull", warm: "haut", slots: [["dos_h", "main", 2], ["dos_v", "main", 1], ["dos_iso", "sec"], ["epaule_arr", "acc", 1], ["biceps", "acc", 1], ["biceps_m", "acc"], ["abdos", "acc"]] },
  JAMBES: { nom: "Jambes", kind: "jambes", warm: "bas", slots: [["quad", "main"], ["hinge", "main"], ["quad_uni", "sec"], ["ischio_curl", "acc"], ["quad_iso", "acc"], ["mollets", "acc"], ["abdos", "acc"]] },
  JAMBES_B: { nom: "Jambes B", kind: "jambes", warm: "bas", slots: [["hinge", "main", 1], ["quad", "main", 1], ["fessiers", "sec"], ["ischio_curl", "acc", 1], ["adducteurs", "acc"], ["mollets", "acc", 1], ["gainage", "acc"]] },
  JAMBES_SPORT: { nom: "Jambes", kind: "jambes", warm: "bas_sport", slots: [["explo", "block"], ["explo2", "explo"], ["nordic", "prev"], ["copenhagen", "prev"], ["quad", "main"], ["quad_uni", "sec"], ["lombaires", "sec"], ["ischio_curl", "acc"], ["quad_iso", "acc"], ["mollets", "acc"]] },
  HAUT_SPORT: { nom: "Haut du corps", kind: "haut", warm: "haut", slots: [["pec_h", "main", 1], ["dos_h", "main", 2], ["epaule_lat", "acc"], ["trap", "acc"], ["triceps_long", "acc", 1], ["biceps", "acc", 1], ["abdos", "acc", 1]] },
  BRAS: { nom: "Bras et épaules", kind: "bras", warm: "haut", slots: [["triceps_long", "sec"], ["biceps", "sec"], ["epaule_lat", "acc"], ["triceps", "acc"], ["biceps_m", "acc"], ["epaule_arr", "acc"], ["rotation", "acc"]] },
  FB_SPORT_A: { nom: "Full body athlétique A", kind: "full", warm: "bas_sport", slots: [["explo", "block"], ["quad", "main"], ["pec_h", "main"], ["dos_v", "sec"], ["nordic", "prev"], ["abdos", "acc"]] },
  FB_SPORT_B: { nom: "Full body athlétique B", kind: "full", warm: "full", slots: [["hinge", "main"], ["dos_h", "main"], ["pec_inc", "sec"], ["copenhagen", "prev"], ["epaule_lat", "acc"], ["triceps_long", "acc"], ["biceps", "acc"]] },
  CALI_PUSH: { nom: "Callisthénie push", kind: "cali", warm: "cali", slots: [["skill_hs", "skill"], ["dips", "main"], ["epaule_v", "sec"], ["pec_inc", "sec"], ["triceps", "acc"], ["gainage", "acc"]] },
  CALI_PULL: { nom: "Callisthénie pull", kind: "cali", warm: "cali", slots: [["skill_mu", "skill"], ["dos_v", "main"], ["dos_h", "main"], ["biceps", "acc"], ["abdos", "acc"]] },
  CALI_JAMBES: { nom: "Jambes", kind: "jambes", warm: "bas", slots: [["quad", "main"], ["quad_uni", "sec"], ["hinge", "sec"], ["nordic", "acc"], ["mollets", "acc"], ["gainage", "acc"]] },
  CALI_FB: { nom: "Callisthénie full body", kind: "cali", warm: "cali", slots: [["skill_hs", "skill"], ["dos_v", "main", 1], ["pec_h", "main", 1], ["quad_uni", "sec"], ["dos_h", "sec", 1], ["abdos", "acc"]] }
};

const RX = {
  muscle: { main: [3, "6-10", "2-3 min", "1-2"], sec: [3, "8-12", "2 min", "1-2"], acc: [3, "10-15", "60-90 s", "0-1"] },
  force: { main: [4, "3-6", "3 min", "1-2"], sec: [3, "6-8", "2-3 min", "1-2"], acc: [2, "8-12", "90 s", "1"] },
  seche: { main: [3, "6-10", "2-3 min", "1-2"], sec: [3, "8-12", "2 min", "1-2"], acc: [2, "10-15", "60 s", "0-1"] },
  perf: { main: [3, "4-6", "2-3 min", "2"], sec: [3, "6-10", "2 min", "1-2"], acc: [2, "10-15", "60-90 s", "1"] },
  forme: { main: [3, "8-12", "90 s", "2-3"], sec: [2, "10-12", "90 s", "2"], acc: [2, "12-15", "60 s", "1-2"] },
  cali: { main: [4, "5-8", "2-3 min", "1-2"], sec: [3, "8-12", "2 min", "1-2"], acc: [2, "10-15", "60-90 s", "1"] }
};

const SHORT = {
  hiit: "Version courte : 3 min d'échauffement, puis 2 × (4 min fort + 3 min facile).",
  hiitc: "Version courte : 5 min de footing, puis 8 × (30 s vite, 30 s lent)."
};

const BLK = { block: "Vitesse et puissance", explo: "Vitesse et puissance", prev: "Prévention des blessures", skill: "Callisthénie", main: "Exercices principaux", sec: "Exercices secondaires", acc: "Finition", fin: "Cardio" };

const WARM = {
  haut: ["{cardio} : 4 min, facile à modéré", "Dislocations d'épaules à l'élastique ou au bâton : 1 × 10", "Écartés à l'élastique : 2 × 15", "Rotation externe à l'élastique ou à la poulie, coude collé au corps : 2 × 12 par bras, léger", "Pompes scapulaires : 1 × 10"],
  bas: ["{cardio} : 4 min", "Balanciers de jambe avant-arrière et sur le côté : 10 par jambe", "Fentes marchées avec rotation du buste : 6 par jambe", "Pont fessier : 1 × 12", "Squat lent au poids du corps : 1 × 10"],
  bas_sport: ["Vélo ou footing léger : 4 min", "Corde à sauter : 2 × 30 s (ou petits sauts sur place)", "Balanciers de jambe avant-arrière et sur le côté : 10 par jambe", "Fentes marchées avec rotation du buste : 6 par jambe", "Pont fessier : 1 × 12, puis marche latérale avec mini-élastique : 2 × 10 pas par côté", "Équilibre sur une jambe : 2 × 30 s par jambe, puis saut sur une jambe avec réception stable : 2 × 5 par jambe"],
  full: ["{cardio} : 5 min", "Dislocations d'épaules à l'élastique ou au bâton : 1 × 10", "Fentes marchées avec rotation du buste : 6 par jambe", "Pont fessier : 1 × 12", "Pompes scapulaires : 1 × 10"],
  cali: ["Corde à sauter ou jumping jacks : 3 min", "Poignets : cercles 10 par sens, bascules paumes au sol 2 × 10", "Dislocations d'épaules à l'élastique ou au bâton : 1 × 10", "Pompes scapulaires 1 × 10, puis tractions scapulaires 1 × 8 (si barre)", "Hollow body (creux, bas du dos au sol) : 2 × 20 s"]
};

const lvlOk = (e, niveau) => LVL[e.lvl || "deb"] <= LVL[niveau || "inter"];
const eqOk = (e, mat) => (e.eq || []).every(x => (MATERIEL[mat] || MATERIEL.salle).includes(x));
const injOk = (e, bl) => !(e.inj || []).some(x => (bl || []).includes(x));

export function available(id, p) {
  const e = EXOS[id];
  return !!e && !e.masque && eqOk(e, p.materiel) && injOk(e, p.blessures) && lvlOk(e, p.niveau);
}

const CALI_BW = new Set(["pec_h", "pec_inc", "dips", "dos_v", "dos_h", "epaule_v", "triceps", "triceps_long"]);

// Classement des exercices possibles pour un mouvement : { pool, rest }.
function ranking(pat, p) {
  const P = PAT[pat]; if (!P) return { pool: [], rest: [] };
  const list = (p.objectif === "force" && P.force) || P[p.niveau] || P.def || P.inter || [];
  const cut = list.indexOf("|");
  let pool = (cut < 0 ? list : list.slice(0, cut)).filter(id => available(id, p));
  let rest = (cut < 0 ? [] : list.slice(cut + 1)).filter(id => available(id, p));
  if (p.objectif === "cali" && CALI_BW.has(pat)) {
    // Callisthénie : poids du corps d'abord pour le haut du corps.
    const all = pool.concat(rest);
    pool = all.filter(id => EXOS[id].bw); rest = all.filter(id => !EXOS[id].bw);
    if (!pool.length) { pool = rest; rest = []; }
  }
  return { pool, rest };
}

// Choix d'un exercice : variante dans le groupe principal, sinon le meilleur secours. Jamais deux fois dans la même séance.
function pick(pat, p, variant, used) {
  let r = ranking(pat, p);
  if (!r.pool.length && FALLBACK[pat]) { const f = ranking(FALLBACK[pat], p); if (f.pool.length || !r.rest.length) r = f; }
  if (r.pool.length) {
    const v = variant || 0;
    for (let i = 0; i < r.pool.length; i++) { const id = r.pool[(v + i) % r.pool.length]; if (!used.has(id)) return id; }
  }
  return r.rest.find(id => !used.has(id)) || null;
}

// Toutes les alternatives d'un exercice : mêmes mouvements, matériel et blessures du profil.
export function alternatives(id, p) {
  const out = new Set();
  for (const P of Object.values(PAT)) {
    const all = new Set([].concat(P.def || [], P.deb || [], P.inter || [], P.conf || [], P.force || []));
    if (!all.has(id)) continue;
    for (const x of all) if (x !== "|" && x !== id && (!p || available(x, p))) out.add(x);
  }
  return [...out];
}

const bump = r => (/\d/.test(r || "") ? String(r).replace(/\d+/g, d => String(Math.min(4, Number(d) + 1))) : r);

function rx(role, e, p) {
  const k = e.k || "reps";
  if (k === "bloc") return { s: 0, r: e.g === "cardio" ? "24 min" : "10 min", rest: "", rir: "" };
  if (e.t === "explo") return { s: 3, r: "3-5", rest: "2 min", rir: "-", note: "Vitesse maximale : arrête la série dès que ça ralentit." };
  if (e.t === "prev") return EXOS.nord === e ? { s: p.niveau === "deb" ? 2 : 3, r: p.niveau === "deb" ? "3-5" : "4-6", rest: "2 min", rir: "-" } : { s: 2, r: "6-10", rest: "60 s", rir: "-" };
  if (k === "temps") return e.t === "skill" ? { s: 4, r: "10-20 s", rest: "90 s", rir: "-" } : { s: 3, r: "30-45 s", rest: "60 s", rir: "-" };
  if (e.t === "skill") return { s: 4, r: "1-3", rest: "2 min", rir: "2" };
  const R = RX[p.objectif] || RX.muscle;
  const base = R[role === "main" || role === "sec" || role === "acc" ? role : "acc"];
  let [s, r, rest, rir] = base;
  if (e.t === "iso" && role !== "acc") { r = R.acc[1]; rest = "90 s"; rir = R.acc[3]; }
  if (p.niveau === "deb") { s = Math.min(s, role === "acc" ? 2 : 3); rir = bump(rir); if (role === "main" && p.objectif === "force") r = "5-8"; }
  if (p.niveau === "conf" && role === "main" && s < 4) s += 1;
  if (e.bw && /^(pomp|pompi|pdia|sqpdc|bulgp|pont|rinv|dipb)$/.test(Object.keys(EXOS).find(x => EXOS[x] === e) || "")) r = role === "main" ? "8-15" : "10-20";
  return { s, r, rest, rir };
}

const restMid = rest => { const m = String(rest || "").match(/(\d+)(?:-(\d+))?\s*(min|s)/); if (!m) return 90; const a = +m[1], b = m[2] ? +m[2] : a; return m[3] === "min" ? (a + b) * 30 : (a + b) / 2; };
const blocMin = r => { const m = String(r || "").match(/(\d+)\s*min/); return m ? +m[1] : 8; };

// Durée estimée d'un exercice : installation + séries (45 s d'effort) + repos. Côté par côté = 1,6 fois plus long.
// Deuxième exercice d'un superset (A2) : pas de repos à lui, il se fait pendant celui de A1.
export function itemMinutes(it) {
  const e = EXOS[it.e] || {};
  if (!it.s) return blocMin(it.r);
  const u = e.uni ? 1.6 : 1;
  if (it.ss && /2$/.test(it.ss)) return 0.5 + it.s * 0.75 * u;
  return 1 + it.s * (0.75 * u + restMid(it.rest) / 60);
}
export function sessionMinutes(s, wt, mod) {
  let t = 10;
  for (const it of s.items || []) { const p = presc(it, wt, mod); if (!p.hide) t += itemMinutes(Object.assign({}, it, p)); }
  return Math.round(t / 5) * 5;
}

// Prescription selon le type de semaine (libre = sans match, match) et la phase (transition, decharge ou rien).
export function presc(it, wt, mod) {
  const o = { s: it.s || 0, r: it.r || "", rest: it.rest || "", rir: it.rir || "", note: it.note || "", hide: false };
  if (it.only && it.only !== wt) o.hide = true;
  if (it.nodl && mod === "decharge") o.hide = true;
  if (wt === "match" && it.mt) Object.assign(o, it.mt);
  if (!o.s) return o;
  if (mod === "transition") {
    if (it.p1) Object.assign(o, it.p1);
    else { if (o.s >= 3) o.s -= 1; if (/\d/.test(o.rir)) o.rir = o.rir.replace(/\d+/g, d => String(Number(d) + 1)); }
  } else if (mod === "decharge") {
    o.s = Math.max(1, Math.ceil(o.s / 2));
    if (/\d/.test(o.rir)) o.rir = "3-4";
  }
  return o;
}

// Dates au format AAAA-MM-JJ, en heure locale.
const pad2 = n => String(n).padStart(2, "0");
export const isoD = d => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
export const parseD = s => { const p = String(s).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
export const today = () => isoD(new Date());
export const mondayOf = s => { const d = parseD(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoD(d); };
export const dayIndex = s => (parseD(s).getDay() + 6) % 7; // lundi = 0

// Phase du programme à une date (programmes avec phases seulement).
export function phaseOf(prog, day) {
  const ph = prog && prog.phases; if (!ph || !ph.length) return null;
  const pm = prog.premierMatch || "9999-12-31";
  const v = x => (x === "premierMatch" ? pm : x);
  let cur = null;
  for (const p of ph) {
    if (p.du && day < v(p.du)) continue;
    if (p.au && day > v(p.au)) continue;
    cur = p;
  }
  if (!cur && day < v(ph[0].du)) return null;
  return cur || ph[ph.length - 1];
}

// Type de semaine par défaut : celui de la phase, sinon « avec match » si un jour de match est déclaré.
export function defaultWeek(prog, monday) {
  const end = parseD(monday); end.setDate(end.getDate() + 6);
  const ph = phaseOf(prog, isoD(end));
  if (ph && ph.def) return ph.def;
  return prog && prog.sport && prog.sport.match != null ? "match" : "libre";
}

function daysUntil(from, to) { return ((to - from) % 7 + 7) % 7; }

function schedule(keys, p) {
  const days = (p.jours || []).slice().sort((a, b) => a - b);
  const out = new Array(keys.length).fill(null);
  const team = p.sport && p.sport !== "aucun";
  if (team && p.match != null) {
    const li = keys.findIndex(k => /JAMBES_SPORT|FB_SPORT_A|CALI_JAMBES/.test(k));
    if (li >= 0) {
      const score = d => {
        const u = daysUntil(d, p.match);
        let s = u >= 4 && u <= 5 ? 3 : u >= 3 && u <= 6 ? 1 : 0;
        if ((p.sportJours || []).includes((d + 1) % 7)) s -= 2;
        if (daysUntil(p.match, d) === 1) s -= 2;
        if (u === 0) s -= 5;
        return s;
      };
      let best = days[0], bs = -99;
      for (const d of days) { const s = score(d); if (s > bs) { bs = s; best = d; } }
      out[li] = best;
    }
  }
  const free = days.filter(d => !out.includes(d));
  keys.forEach((k, i) => { if (out[i] == null) out[i] = free.shift(); });
  return out;
}

function splitFor(p) {
  const n = Math.max(2, Math.min(p.jours.length, 6));
  const team = p.sport && p.sport !== "aucun";
  // Sans aucun matériel, impossible de bien travailler le dos et les bras en séance séparée : full body, 4 jours maximum.
  if (p.materiel === "pdc") {
    if (team) return ["FB_SPORT_A", "FB_SPORT_B", "FB_C", "CALI_FB"].slice(0, n);
    return (p.objectif === "cali" ? ["CALI_FB", "FB_B", "CALI_PUSH", "FB_C"] : ["FB_A", "FB_B", "FB_C", "CALI_FB"]).slice(0, n);
  }
  if (p.objectif === "cali") {
    const base = { 2: ["CALI_FB", "CALI_PULL"], 3: ["CALI_PUSH", "CALI_PULL", "CALI_JAMBES"], 4: ["CALI_PUSH", "CALI_JAMBES", "CALI_PULL", "CALI_FB"], 5: ["CALI_PUSH", "CALI_JAMBES", "CALI_PULL", "CALI_FB", "BRAS"], 6: ["CALI_PUSH", "CALI_JAMBES", "CALI_PULL", "CALI_FB", "BRAS", "PULL_B"] }[n];
    return team ? base.map(k => (k === "CALI_JAMBES" ? "JAMBES_SPORT" : k)) : base;
  }
  if (team) return { 2: ["FB_SPORT_A", "FB_SPORT_B"], 3: ["HAUT_A", "JAMBES_SPORT", "HAUT_B"], 4: ["PUSH", "JAMBES_SPORT", "PULL", "HAUT_SPORT"], 5: ["PUSH", "JAMBES_SPORT", "PULL", "HAUT_SPORT", "BRAS"], 6: ["PUSH", "JAMBES_SPORT", "PULL", "HAUT_SPORT", "BRAS"] }[n];
  return {
    2: ["FB_A", "FB_B"],
    3: p.niveau === "deb" ? ["FB_A", "FB_B", "FB_C"] : ["HAUT_A", "BAS_A", "FB_C"],
    4: ["HAUT_A", "BAS_A", "HAUT_B", "BAS_B"],
    5: ["HAUT_A", "BAS_A", "PUSH", "PULL", "JAMBES"],
    6: ["PUSH", "PULL", "JAMBES", "PUSH_B", "PULL_B", "JAMBES_B"]
  }[n];
}

const PRIO_SLOT = {
  pecs: [["pec_iso", "acc"], ["push", "haut", "full", "cali"]],
  dos: [["dos_iso", "acc"], ["pull", "haut", "full", "cali"]],
  epaules: [["epaule_lat", "acc"], ["push", "haut", "full", "bras", "cali"]],
  bras: [["triceps_long", "acc"], ["push", "haut", "full", "cali", "bras"], ["biceps", "acc"], ["pull", "haut", "full", "cali", "bras"]],
  jambes: [["quad_iso", "acc"], ["jambes", "bas", "full"]],
  fessiers: [["fessiers", "sec"], ["jambes", "bas", "full"]],
  abdos: [["abdos", "acc"], ["push", "pull", "haut", "jambes", "bas", "full", "cali", "bras"]]
};

export function normalize(p) {
  const q = Object.assign({ objectif: "muscle", niveau: "inter", jours: [0, 2, 4], duree: 75, materiel: "salle", sport: "aucun", sportJours: [], match: null, priorites: [], blessures: [] }, p || {});
  q.jours = [...new Set((q.jours || []).map(Number).filter(d => d >= 0 && d <= 6))].sort((a, b) => a - b);
  if (q.jours.length < 2) q.jours = [0, 3];
  if (q.sport !== "aucun" && q.jours.length > 5) q.jours = q.jours.slice(0, 5);
  if (q.materiel === "pdc" && q.jours.length > 4) q.jours = q.jours.slice(0, 4);
  q.duree = Math.max(45, Number(q.duree) || 75);
  q.match = q.match === "" || q.match == null ? null : Number(q.match);
  return q;
}

export function generate(input, opts) {
  const p = normalize(input);
  const team = p.sport !== "aucun";
  const keys = splitFor(p);
  const days = schedule(keys, p);
  const kindCount = {};
  const seances = keys.map((k, i) => {
    const A = ARCH[k];
    const slots = A.slots.map(s => ({ pat: s[0], role: s[1], v: s[2] || 0, prot: s[1] === "prev" || s[1] === "block" || s[1] === "skill" }));
    // Objectif performance sans sport déclaré : un exercice explosif en tête des séances de jambes.
    if (p.objectif === "perf" && !team && /^(BAS_A|JAMBES|FB_A)$/.test(k)) slots.unshift({ pat: "explo2", role: "explo", v: 0, prot: true });
    for (const g of p.priorites || []) {
      const def = PRIO_SLOT[g]; if (!def) continue;
      for (let j = 0; j < def.length; j += 2) {
        const [slot, kinds] = [def[j], def[j + 1]];
        if (kinds.includes(A.kind) && !slots.some(s => s.pat === slot[0])) slots.push({ pat: slot[0], role: slot[1], v: 1, prot: true, prio: true });
      }
    }
    const used = new Set(), items = [];
    for (const s of slots) {
      const id = pick(s.pat, p, s.v, used);
      if (!id) continue;
      used.add(id);
      const e = EXOS[id];
      const it = Object.assign({ e: id, role: s.role, prot: !!s.prot }, rx(s.role, e, p));
      if (s.prio || (p.priorites || []).some(g => (PRIO_GROUPS[g] || []).includes(e.g))) { if (it.s) { it.s += 1; it.prio = true; } it.prot = true; }
      items.push(it);
    }
    // Ordre : vitesse, figures, prévention, principaux, secondaires, finition (abdos en dernier), cardio.
    const W = { block: 0, explo: 1, skill: 2, prev: 3, main: 4, sec: 5, acc: 6, fin: 8 };
    const w = it => (W[it.role] ?? 6) + (it.role === "acc" && ["abdos", "obliques"].includes(EXOS[it.e].g) ? 1 : 0);
    items.sort((a, b) => w(a) - w(b));
    // Matériel et blessures très limitants : on complète avec ce qui reste possible.
    let note = "";
    if (items.length < 4) {
      const upper = ["push", "pull", "haut", "bras", "cali"].includes(A.kind);
      const fill = upper ? ["dos_h", "dos_v", "epaule_arr", "epaule_lat", "biceps", "triceps", "gainage", "rotation", "abdos"] : ["quad_uni", "hinge", "fessiers", "mollets", "gainage", "abdos"];
      for (const pat of fill) {
        if (items.length >= 5) break;
        const id = pick(pat, p, 0, used); if (!id) continue;
        used.add(id); items.push(Object.assign({ e: id, role: "acc", prot: true }, rx("acc", EXOS[id], p)));
      }
      note = "Peu d'exercices possibles avec ton matériel et tes blessures. Un élastique ou une paire d'haltères ouvrirait beaucoup plus de choix.";
    }
    kindCount[A.kind] = (kindCount[A.kind] || 0) + 1;
    return { k, A, items, jour: days[i], note };
  });
  // Cardio : sèche = 2 séances avec cardio ; sport collectif = 1 HIIT hors semaines de match.
  const cardioId = pick("cardio", p, 0, new Set());
  if (cardioId) {
    const want = p.objectif === "seche" ? 2 : team ? 1 : 0;
    const targets = want ? seances.filter(s => !/JAMBES|BAS|SPORT_A/.test(s.k)).slice(-want) : [];
    for (const s of targets) s.items.push(Object.assign({ e: cardioId, role: "fin", prot: p.objectif === "seche" }, rx("fin", EXOS[cardioId], p), team ? { only: "libre", note: "Semaines sans match seulement." } : {}));
  }
  // Priorités : au plus 20 séries directes par semaine pour un muscle (14 pour un débutant), au-delà le gain est minime.
  const cap = p.niveau === "deb" ? 14 : 20;
  const weekly = {};
  for (const s of seances) for (const it of s.items) { const g = EXOS[it.e].g; weekly[g] = (weekly[g] || 0) + (it.s || 0); }
  for (const g of Object.keys(weekly)) {
    for (let pass = 0; pass < 3 && weekly[g] > cap; pass++)
      for (const s of seances.slice().reverse()) for (const it of s.items.slice().reverse())
        if (weekly[g] > cap && EXOS[it.e].g === g && it.prio && it.s > 2) { it.s -= 1; it.prio = false; weekly[g] -= 1; }
  }
  // Durée : d'abord des supersets sur la finition, puis on retire l'isolation des muscles déjà les plus travaillés,
  // puis on réduit les séries. La prévention, l'explosivité et les figures ne bougent pas.
  const mins = s => 10 + s.items.reduce((t, it) => t + (it.only === "match" ? 0 : itemMinutes(it)), 0);
  for (const s of seances) {
    if (mins(s) > p.duree + 3) superset(s);
    let guard = 0;
    while (mins(s) > p.duree + 3 && guard++ < 40) {
      const cands = [...s.items.keys()].filter(i => (s.items[i].role === "acc" || s.items[i].role === "fin") && !s.items[i].prot);
      if (cands.length && s.items.length > 3) {
        // On retire d'abord les petits groupes (abdos, mollets, trapèzes...), puis le muscle le plus travaillé de la semaine.
        const score = i => { const g = EXOS[s.items[i].e].g; return (LOW_VALUE.includes(g) ? 100 : 0) + (weekly[g] || 0); };
        const idx = cands.reduce((b, i) => (score(i) >= score(b) ? i : b), cands[0]);
        weekly[EXOS[s.items[idx].e].g] -= s.items[idx].s || 0;
        removeItem(s, idx); superset(s); continue;
      }
      const acc = s.items.find(it => it.role === "acc" && it.s > 2); if (acc) { acc.s -= 1; continue; }
      const card = s.items.find(it => it.role === "fin" && it.r === "24 min");
      if (card) { card.r = "15 min"; card.note = SHORT[card.e] || ""; continue; }
      const sec = s.items.find(it => it.role === "sec" && it.s > 2); if (sec) { sec.s -= 1; continue; }
      const blk = s.items.findIndex(it => it.role === "block");
      if (blk >= 0) { s.items.splice(blk, 1); s.note = (s.note ? s.note + " " : "") + "Séance courte : garde les sprints et les sauts pour l'entraînement du club."; continue; }
      const prot = [...s.items.keys()].reverse().find(i => s.items[i].role === "acc"); if (prot != null && s.items.length > 4) { removeItem(s, prot); continue; }
      const sec2 = [...s.items.keys()].reverse().find(i => s.items[i].role === "sec"); if (sec2 != null && s.items.length > 4) { removeItem(s, sec2); continue; }
      const main = s.items.find(it => it.role === "main" && it.s > 3); if (main) { main.s -= 1; continue; }
      break;
    }
  }
  // Semaine avec match : jambes allégées, veille et jour de match sans jambes, veille limitée à 60 min.
  if (team) for (const s of seances) {
    const u = p.match != null && s.jour != null ? daysUntil(s.jour, p.match) : -1;
    const veille = u === 1, jourMatch = u === 0;
    const lendemain = p.match != null && s.jour != null && daysUntil(p.match, s.jour) === 1;
    for (const it of s.items) {
      const e = EXOS[it.e];
      const low = LOWER.includes(e.g);
      if ((veille || jourMatch) && (low || e.g === "explo" || e.t === "prev" || e.g === "cardio")) { it.mt = { hide: true }; continue; }
      if (e.t === "prev") { if (it.s > 2) it.mt = { s: 2 }; continue; }
      if (low && it.s) it.mt = { s: Math.max(1, it.s - 1), rir: bump(it.rir) };
      else if ((veille || jourMatch) && it.s && /\d/.test(it.rir)) it.mt = { rir: bump(it.rir) };
    }
    if (veille || jourMatch) {
      const max = 60;
      const mins = () => 10 + s.items.reduce((t, it) => { const q = presc(it, "match"); return q.hide ? t : t + itemMinutes(Object.assign({}, it, q)); }, 0);
      let guard = 0;
      while (mins() > max + 2 && guard++ < 40) {
        const vis = s.items.filter(it => !presc(it, "match").hide);
        const fin = vis.filter(it => it.role === "acc" || it.role === "fin");
        const acc = fin.filter(it => !it.prot).pop() || fin.pop();
        if (acc && vis.length > 3) { acc.mt = Object.assign({}, acc.mt, { hide: true }); continue; }
        const sec = vis.find(it => it.role === "sec" && presc(it, "match").s > 2) || vis.find(it => it.role === "main" && presc(it, "match").s > 3);
        if (sec) { sec.mt = Object.assign({}, sec.mt, { s: presc(sec, "match").s - 1 }); continue; }
        break;
      }
    }
    s.mtNote = veille ? "Veille de match : 60 min maximum, rien pour les jambes, 1 répétition de plus en réserve."
      : jourMatch ? "Jour de match : haut du corps seulement, après le match, ou repos si tu es fatigué."
      : lendemain ? "Lendemain de match : commence par 8 à 10 min de vélo facile pour délier les jambes."
      : /JAMBES|SPORT_A|BAS/.test(s.k) ? "Jamais à l'échec sur les jambes : tes jambes doivent être fraîches pour le terrain." : "";
  }
  const usedNames = {};
  const out = seances.map((s, i) => {
    let nom = s.A.nom;
    usedNames[nom] = (usedNames[nom] || 0) + 1;
    const first = s.items.find(it => it.s && (it.role === "main" || it.role === "sec") && EXOS[it.e].t !== "explo");
    const mat = p.materiel === "salle" ? "Rameur ou vélo" : "Corde à sauter ou jumping jacks";
    const warm = WARM[s.A.warm].map(w => w.replace("{cardio}", mat));
    if (first && !EXOS[first.e].bw) warm.push("Montée en charge au " + lcFirst(EXOS[first.e].n) + " : 10 répétitions à 50 %, 5 à 70 %, 2 à 85 % de ta charge de travail");
    let blk = "";
    const items = s.items.map(it => {
      const o = { e: it.e, s: it.s, r: it.r, rest: it.rest, rir: it.rir };
      const b = BLK[it.role] || "";
      if (b && b !== blk) { o.blk = b; blk = b; }
      if (it.ss) o.ss = it.ss;
      if (it.note) o.note = it.note;
      if (it.only) o.only = it.only;
      if (it.mt) o.mt = it.mt;
      return o;
    });
    let note = s.note || "";
    if (team && (p.sportJours || []).includes(s.jour)) note = (note ? note + " " : "") + "Même jour que l'entraînement du club : fais la muscu après le terrain, ou au moins 6 h avant.";
    if ((p.blessures || []).length) note = (note ? note + " " : "") + "Douleur : 2/10 maximum pendant l'effort et rien de pire le lendemain. Sinon, réduis l'amplitude ou remplace l'exercice.";
    return { key: "s" + (i + 1), nom, kind: s.A.kind, jour: s.jour, warm, mtNote: s.mtNote || "", note, items };
  }).sort((a, b) => (a.jour == null ? 9 : a.jour) - (b.jour == null ? 9 : b.jour)); // dans l'ordre de la semaine
  return {
    nom: (opts && opts.nom) || "Mon programme",
    source: (opts && opts.source) || "auto",
    profil: p,
    sport: team ? { type: p.sport, jours: p.sportJours || [], match: p.match } : null,
    note: summary(out, p),
    seances: out
  };
}

// Supersets de finition : deux exercices de muscles différents enchaînés, repos après la paire.
// Même volume en moins de temps (Iversen 2021). A1 / A2, puis B1 / B2.
function superset(s) {
  const ok = it => it.role === "acc" && it.s && !it.ss && !it.only && EXOS[it.e].t !== "prev";
  const order = [];
  const pool = s.items.filter(ok);
  const rest = s.items.filter(it => !ok(it));
  const pairs = [];
  while (pool.length > 1) {
    const a = pool.shift();
    const j = pool.findIndex(b => EXOS[b.e].g !== EXOS[a.e].g);
    if (j < 0) { order.push(a); continue; }
    const b = pool.splice(j, 1)[0];
    pairs.push([a, b]);
  }
  order.push(...pool);
  const L = "ABCDEF";
  pairs.forEach(([a, b], i) => { a.ss = L[i] + "1"; b.ss = L[i] + "2"; b.s = a.s = Math.max(a.s, b.s); b.rest = ""; });
  // On garde l'ordre : principal, secondaire, puis les paires, puis le reste de la finition.
  const fin = rest.filter(it => it.role === "fin");
  s.items = rest.filter(it => it.role !== "fin").concat(pairs.flat(), order, fin);
}

function removeItem(s, idx) {
  const it = s.items[idx];
  if (it.ss) {
    const mate = s.items.find(x => x !== it && x.ss && x.ss[0] === it.ss[0]);
    if (mate) { delete mate.ss; if (!mate.rest) mate.rest = it.rest || "60-90 s"; }
  }
  s.items.splice(idx, 1);
}

function lcFirst(t) { return t.charAt(0).toLowerCase() + t.slice(1); }

function summary(seances, p) {
  const team = p.sport !== "aucun";
  const parts = [seances.length + " séances par semaine (" + seances.map(s => (s.jour != null ? JC[s.jour] + " " : "") + s.nom).join(", ") + ")."];
  parts.push("Objectif : " + lcFirst(OBJECTIFS[p.objectif] || "") + ", niveau " + lcFirst((NIVEAUX[p.niveau] || "").split(" (")[0]) + ".");
  if (team && p.match != null) {
    const leg = seances.find(s => s.kind === "jambes" || s.kind === "full");
    if (leg && leg.jour != null) parts.push("Jambes le " + JOURS[leg.jour].toLowerCase() + ", " + daysUntil(leg.jour, p.match) + " jours avant le match du " + JOURS[p.match].toLowerCase() + ".");
  }
  parts.push("Progression : quand toutes tes séries atteignent le haut de la fourchette au RIR visé, ajoute la plus petite charge possible.");
  return parts.join(" ");
}

// Séries directes par semaine pour chaque groupe musculaire.
export function coverage(prog, wt) {
  const out = {};
  for (const s of prog.seances || []) for (const it of s.items || []) {
    const e = EXOS[it.e]; if (!e) continue;
    const p = presc(it, wt); if (p.hide || !p.s) continue;
    out[e.g] = (out[e.g] || 0) + p.s;
  }
  return Object.entries(out).map(([g, n]) => ({ g, nom: GROUPES[g] || g, n })).sort((a, b) => b.n - a.n);
}

export const MODELES = [
  { id: "debutant-fb3", nom: "Débutant · full body 3 jours", desc: "Le meilleur départ : tout le corps 3 fois par semaine, mouvements simples.", input: { objectif: "muscle", niveau: "deb", jours: [0, 2, 4], duree: 60, materiel: "salle" } },
  { id: "haut-bas4", nom: "Haut / bas · 4 jours", desc: "Chaque muscle 2 fois par semaine, un classique pour prendre du muscle.", input: { objectif: "muscle", niveau: "inter", jours: [0, 1, 3, 4], duree: 75, materiel: "salle" } },
  { id: "ppl6", nom: "Push / Pull / Jambes · 6 jours", desc: "Beaucoup de volume pour les confirmés qui récupèrent bien.", input: { objectif: "muscle", niveau: "conf", jours: [0, 1, 2, 3, 4, 5], duree: 75, materiel: "salle" } },
  { id: "foot4", nom: "Footballeur · 4 jours", desc: "Push, jambes explosives loin du match, pull, haut du corps. Prévention ischios et adducteurs.", input: { objectif: "perf", niveau: "inter", jours: [0, 1, 2, 5], duree: 90, materiel: "salle", sport: "foot", sportJours: [4], match: 6 } },
  { id: "force3", nom: "Force · 3 jours", desc: "Haut, bas, full body avec des séries lourdes de 3 à 6 répétitions.", input: { objectif: "force", niveau: "inter", jours: [0, 2, 4], duree: 90, materiel: "salle" } },
  { id: "cali3", nom: "Callisthénie · 3 jours", desc: "Poids du corps avec une barre de traction : push, pull, jambes et figures.", input: { objectif: "cali", niveau: "inter", jours: [0, 2, 4], duree: 60, materiel: "pdc_barre" } },
  { id: "maison3", nom: "Maison haltères · 3 jours", desc: "Haltères et banc à la maison, tout le corps.", input: { objectif: "muscle", niveau: "inter", jours: [0, 2, 4], duree: 60, materiel: "halteres" } },
  { id: "forme2", nom: "Remise en forme · 2 jours", desc: "Deux séances courtes pour reprendre sans se blesser.", input: { objectif: "forme", niveau: "deb", jours: [1, 3], duree: 45, materiel: "salle" } }
];

export function modeleProgram(m) {
  const prog = generate(m.input, { nom: m.nom, source: "modele" });
  prog.modele = m.id;
  return prog;
}

// Exercices du programme à surveiller avec les blessures du profil.
export function flagged(prog, blessures) {
  const out = new Set();
  for (const s of prog.seances || []) for (const it of s.items || []) { const e = EXOS[it.e]; if (e && !injOk(e, blessures)) out.add(it.e); }
  return out;
}
