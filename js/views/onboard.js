// Questionnaire, proposition de programme, modèles prêts, liste de mes programmes.
import { Data, Compte, stat } from "../store.js";
import { S, go, sessHead, exList, colorOf, inkOn } from "../core.js";
import { generate, MODELES, coverage, OBJECTIFS, NIVEAUX, SPORTS, MATS, PRIOS, JOURS, JC } from "../gen.js";
import { BLESSURES } from "../data/exos.js";
import { esc, toast, confirmSheet, fmtD } from "../ui.js";

const OBJ_D = {
  muscle: "Plus de muscle, un physique esthétique.", force: "Soulever plus lourd sur les gros exercices.",
  seche: "Perdre du gras en gardant ton muscle.", perf: "Plus rapide, plus explosif, moins de blessures.",
  forme: "Reprendre en douceur, être en meilleure santé.", cali: "Figures et force au poids du corps."
};
const MAT_D = { salle: "Barres, haltères, machines, poulies.", halteres: "Une paire d'haltères réglables et un banc.", pdc_barre: "Une barre de traction, le reste au poids du corps.", pdc: "Juste toi et un peu de place." };
const SEXES = { homme: "Homme", femme: "Femme", autre: "Je préfère ne pas le dire" };
const DUREES = [45, 60, 75, 90, 120];

let D = null; // réponses en cours
const KEY = "tilift-quiz";
function startDraft() {
  if (D) return;
  try { D = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) { D = null; }
  if (!D) {
    const p = S.profil || {};
    D = {
      step: 0, pseudo: p.pseudo || "", age: p.age || "", sexe: p.sexe || "", taille: p.taille || "", poids: p.poids || "",
      objectif: p.objectif || "", niveau: p.niveau || "", jours: p.jours || [], duree: p.duree || 75, materiel: p.materiel || "",
      sport: p.sport || "", sportJours: p.sportJours || [], match: p.match == null ? "" : p.match, priorites: p.priorites || [],
      blessures: p.blessures || [], sante: !!p.consentSante
    };
  }
}
const saveDraft = () => { try { sessionStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* stockage plein */ } };

const opt = (k, v, label, small, multi) => {
  const on = multi ? (D[k] || []).includes(v) : String(D[k]) === String(v);
  return `<button type="button" class="opt${multi ? " multi" : ""}" data-act="${multi ? "tog" : "pick"}" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}"><span class="dot"></span><span>${esc(label)}${small ? `<small>${esc(small)}</small>` : ""}</span></button>`;
};
const dayChips = k => `<div class="days">${JC.map((d, i) => `<button type="button" class="chip" data-act="day" data-k="${k}" data-v="${i}" aria-pressed="${(D[k] || []).includes(i)}" aria-label="${JOURS[i]}">${d}</button>`).join("")}</div>`;

const STEPS = [
  { t: "Comment on t'appelle ?", h: () => `<label class="field"><span>Pseudo</span><input type="text" name="pseudo" maxlength="20" autocomplete="nickname" value="${esc(D.pseudo)}" data-on="txt" data-k="pseudo"><span class="hint">Visible seulement par toi et l'administrateur du site.</span></label>`,
    ok: () => (D.pseudo.trim().length >= 2 ? "" : "Choisis un pseudo d'au moins 2 caractères.") },
  { t: "Quel âge as-tu ?", h: () => `<label class="field"><span>Âge</span><input type="number" name="age" min="15" max="99" inputmode="numeric" value="${esc(D.age)}" data-on="txt" data-k="age"></label>`,
    ok: () => (+D.age >= 15 && +D.age <= 99 ? "" : "Tilift est réservé aux 15 ans et plus. Entre un âge entre 15 et 99 ans.") },
  { t: "Tu es…", sub: "Sert seulement aux conseils de nutrition.", h: () => `<div class="opts">${Object.entries(SEXES).map(([k, v]) => opt("sexe", k, v)).join("")}</div>`, ok: () => (D.sexe ? "" : "Choisis une réponse.") },
  { t: "Ta taille et ton poids", sub: "Pour les conseils de nutrition et le suivi de ton poids.", h: () => `<div class="grid2"><label class="field"><span>Taille (cm)</span><input type="number" min="120" max="230" inputmode="numeric" value="${esc(D.taille)}" data-on="txt" data-k="taille"></label><label class="field"><span>Poids (kg)</span><input type="text" inputmode="decimal" autocomplete="off" value="${esc(D.poids)}" data-on="txt" data-k="poids"></label></div>`,
    ok: () => (+D.taille >= 120 && +D.taille <= 230 && +String(D.poids).replace(",", ".") >= 30 && +String(D.poids).replace(",", ".") <= 250 ? "" : "Vérifie ta taille (en cm) et ton poids (en kg).") },
  { t: "Ton objectif principal", h: () => `<div class="opts">${Object.entries(OBJECTIFS).map(([k, v]) => opt("objectif", k, v.split(" (")[0], OBJ_D[k])).join("")}</div>`, ok: () => (D.objectif ? "" : "Choisis un objectif.") },
  { t: "Ton niveau en musculation", h: () => `<div class="opts">${Object.entries(NIVEAUX).map(([k, v]) => opt("niveau", k, v.split(" (")[0], "(" + v.split(" (")[1])).join("")}</div>`, ok: () => (D.niveau ? "" : "Choisis ton niveau.") },
  { t: "Quels jours peux-tu t'entraîner ?", sub: "3 ou 4 jours, c'est idéal pour la plupart des gens. 2 au minimum, 6 au maximum.", h: () => dayChips("jours"),
    ok: () => (D.jours.length >= 2 && D.jours.length <= 6 ? "" : "Choisis entre 2 et 6 jours.") },
  { t: "Combien de temps par séance, au maximum ?", sub: "Échauffement compris.", h: () => `<div class="opts">${DUREES.map(m => opt("duree", m, m === 120 ? "2 h" : m + " min")).join("")}</div>`, ok: () => "" },
  { t: "Ton matériel", h: () => `<div class="opts">${Object.entries(MATS).map(([k, v]) => opt("materiel", k, v, MAT_D[k])).join("")}</div>`, ok: () => (D.materiel ? "" : "Choisis ton matériel.") },
  { t: "Tu pratiques un sport à côté ?", sub: "Pour placer les jambes loin de tes matchs et entraînements.", h: () => {
      let h = `<div class="opts">${Object.entries(SPORTS).map(([k, v]) => opt("sport", k, k === "aucun" ? "Non, que la muscu" : v)).join("")}</div>`;
      if (D.sport && D.sport !== "aucun") {
        h += `<div class="card flat mt"><div class="label">Jours d'entraînement du club</div>${dayChips("sportJours")}
<div class="label mt">Jour du match</div><div class="chips">${JC.map((d, i) => `<button type="button" class="chip" data-act="pick" data-k="match" data-v="${i}" aria-pressed="${String(D.match) === String(i)}">${d}</button>`).join("")}<button type="button" class="chip" data-act="pick" data-k="match" data-v="none" aria-pressed="${D.match === "none"}">Pas de match</button></div></div>`;
      }
      return h;
    }, ok: () => (!D.sport ? "Choisis une réponse." : D.sport !== "aucun" && D.match === "" ? "Indique le jour du match (ou « Pas de match »)." : "") },
  { t: "Des muscles à développer en priorité ?", sub: "3 au maximum. Ils auront un peu plus de travail.", h: () => `<div class="chips">${Object.entries(PRIOS).map(([k, v]) => `<button type="button" class="chip" data-act="prio" data-v="${k}" aria-pressed="${D.priorites.includes(k)}">${esc(v)}</button>`).join("")}</div><p class="small muted mt">Rien de coché = tout le corps de façon équilibrée.</p>`, ok: () => "" },
  { t: "Une douleur ou une blessure ?", sub: "Tilift écarte les exercices les plus à risque pour ces zones.", h: () => {
      let h = `<div class="chips">${Object.entries(BLESSURES).map(([k, v]) => `<button type="button" class="chip" data-act="bles" data-v="${k}" aria-pressed="${D.blessures.includes(k)}">${esc(v)}</button>`).join("")}</div>`;
      if (D.blessures.length) h += `<label class="check mt"><input type="checkbox" data-on="sante" ${D.sante ? "checked" : ""}> <span>J'accepte que Tilift enregistre ces informations de santé pour adapter mon programme. Je peux les effacer à tout moment depuis mon compte.</span></label><p class="small muted">Ça ne remplace pas l'avis d'un médecin ou d'un kiné.</p>`;
      else h += `<p class="small muted mt">Rien de coché = aucune douleur.</p>`;
      return h;
    }, ok: () => (D.blessures.length && !D.sante ? "Coche la case pour enregistrer tes blessures, ou décoche-les." : "") }
];

export async function quiz() {
  startDraft();
  const draw = root => {
    const st = STEPS[D.step];
    root.querySelector("#q").innerHTML = `<div class="eyebrow">Question ${D.step + 1} sur ${STEPS.length}</div>
<div class="progress" aria-hidden="true"><i style="width:${((D.step + 1) / STEPS.length) * 100}%"></i></div>
<h1 style="font-size:clamp(28px,7.5vw,38px)">${esc(st.t)}</h1>${st.sub ? `<p class="muted">${esc(st.sub)}</p>` : ""}
<div class="mt">${st.h()}</div><p class="err" id="qerr" hidden></p>
<div class="grid2 mt2">${D.step > 0 ? `<button type="button" class="btn ghost" data-act="prev">Retour</button>` : "<span></span>"}<button type="button" class="btn alt" data-act="next">${D.step === STEPS.length - 1 ? "Voir mon programme" : "Suivant"}</button></div>`;
  };
  let rootEl = null;
  const redraw = () => { saveDraft(); draw(rootEl); };
  const html = `<div id="q"></div>`;
  return {
    html, title: "Questionnaire", tab: false, back: S.profil && S.profil.onboarded ? "#/compte" : undefined, backLabel: "Annuler",
    mount(root) { rootEl = root; draw(root); },
    actions: {
      txt(el) { D[el.dataset.k] = el.value; saveDraft(); },
      sante(el) { D.sante = el.checked; saveDraft(); },
      pick(el) { const k = el.dataset.k; let v = el.dataset.v; if (k === "duree") v = +v; if (k === "match" && v !== "none") v = +v; D[k] = v; if (k === "sport" && v === "aucun") { D.sportJours = []; D.match = ""; } redraw(); },
      day(el) { const k = el.dataset.k, v = +el.dataset.v; const a = new Set(D[k]); a.has(v) ? a.delete(v) : a.add(v); D[k] = [...a].sort((x, y) => x - y); redraw(); },
      prio(el) { const v = el.dataset.v; const a = D.priorites.filter(x => x !== v); if (a.length === D.priorites.length) { if (a.length >= 3) { toast("3 priorités au maximum."); return; } a.push(v); } D.priorites = a; redraw(); },
      bles(el) { const v = el.dataset.v; D.blessures = D.blessures.includes(v) ? D.blessures.filter(x => x !== v) : D.blessures.concat(v); redraw(); },
      prev() { D.step = Math.max(0, D.step - 1); redraw(); window.scrollTo(0, 0); },
      async next(el) {
        const msg = STEPS[D.step].ok();
        const err = rootEl.querySelector("#qerr");
        if (msg) { err.textContent = msg; err.hidden = false; return; }
        if (D.step < STEPS.length - 1) { D.step++; redraw(); window.scrollTo(0, 0); return; }
        el.disabled = true;
        await finishQuiz();
      }
    }
  };
}

async function finishQuiz() {
  const teamMatch = D.sport && D.sport !== "aucun" && D.match !== "none" && D.match !== "" ? +D.match : null;
  const p = {
    pseudo: D.pseudo.trim().slice(0, 20), age: +D.age, sexe: D.sexe, taille: +D.taille, poids: +String(D.poids).replace(",", "."),
    objectif: D.objectif, niveau: D.niveau, jours: D.jours, duree: +D.duree, materiel: D.materiel,
    sport: D.sport || "aucun", sportJours: D.sport && D.sport !== "aucun" ? D.sportJours : [], match: teamMatch,
    priorites: D.priorites, blessures: D.sante ? D.blessures : [], consentSante: D.sante && D.blessures.length ? new Date().toISOString() : null,
    onboarded: true
  };
  if (!S.profil || !S.profil.creeLe) p.creeLe = new Date().toISOString();
  S.profil = Object.assign({}, S.profil || {}, p);
  // La fiche compte doit exister avant le profil : les règles de la base refusent sinon l'enregistrement.
  const info = { pseudo: p.pseudo, objectif: p.objectif, niveau: p.niveau, sport: p.sport };
  let c = S.compte;
  try { c = await Compte.get(); } catch (e) { /* hors ligne : on garde ce qu'on sait */ }
  if (c) Compte.update(info);
  else Compte.create(info).catch(e => { if (e && e.code === "permission-denied") { S.deleted = true; go("#/"); } });
  S.compte = Object.assign({}, c || {}, info);
  Data.setProfil(p);
  D = null; try { sessionStorage.removeItem(KEY); } catch (e) { /* rien */ }
  go("#/proposition");
}

/* ---------- Affichage d'un programme (proposition, modèles) ---------- */
export function coverageHtml(prog) {
  const main = ["pecs", "dos", "epaules", "biceps", "triceps", "quadriceps", "ischios", "fessiers"];
  const cov = coverage(prog, prog.sport && prog.sport.match != null ? "match" : "libre").filter(c => !["explo", "skill", "cardio"].includes(c.g));
  if (!cov.length) return "";
  const max = Math.max(20, ...cov.map(c => c.n));
  return `<div class="bars">${cov.map(c => {
    const cls = main.includes(c.g) ? (c.n < 6 ? "low" : c.n > 20 ? "high" : "") : "";
    return `<div class="bar"><span>${esc(c.nom)}</span><span class="t"><i class="${cls}" style="width:${Math.round((c.n / max) * 100)}%"></i></span><b class="num">${c.n}</b></div>`;
  }).join("")}</div><p class="small muted mt">Séries par semaine qui visent directement chaque muscle${prog.sport && prog.sport.match != null ? ", en semaine avec match" : ""}. Les gros exercices travaillent aussi d'autres muscles.</p>`;
}

export function programHtml(prog) {
  const days = (prog.seances || []).slice().sort((a, b) => (a.jour ?? 9) - (b.jour ?? 9));
  return days.map(s => `<div class="sess">${sessHead(s)}<div class="body">${exList(s, "libre", null)}</div></div>`).join("");
}

function emptyProgram() {
  const p = S.profil || {};
  const days = (p.jours && p.jours.length ? p.jours : [0, 2, 4]).slice(0, 6);
  return {
    nom: "Mon programme", source: "zero", sport: p.sport && p.sport !== "aucun" ? { type: p.sport, jours: p.sportJours || [], match: p.match } : null,
    note: "Programme créé de zéro.",
    seances: days.map((d, i) => ({ key: "s" + (i + 1), nom: "Séance " + (i + 1), kind: ["push", "pull", "jambes", "haut", "bas", "full"][i % 6], jour: d, warm: [], mtNote: "", note: "", items: [] }))
  };
}

export async function activate(prog, label) {
  const id = Data.saveProgramme(prog);
  prog.id = id;
  S.prog = prog; S.progs = null;
  S.profil = Object.assign({}, S.profil, { programmeActif: id });
  Data.setProfil({ programmeActif: id });
  if (label) stat(label);
  return id;
}

export async function proposal() {
  const prog = generate(S.profil, { nom: "Mon programme", source: "auto" });
  const html = `<div class="eyebrow">Proposition</div><h1>Ton programme</h1>
${S.prog ? `<div class="banner info"><p>Ton programme actuel restera disponible dans « Mes programmes ».</p></div>` : ""}
<p>${esc(prog.note)}</p>
<div class="grid2 mb"><button class="btn alt big" data-act="ok" style="grid-column:1/-1">C'est parti</button><a class="btn ghost" href="#/modeles">Voir les modèles</a><button class="btn ghost" data-act="zero">Partir de zéro</button>${S.prog ? `<a class="btn ghost" href="#/programme" style="grid-column:1/-1">Garder mon programme actuel</a>` : ""}</div>
${programHtml(prog)}
<div class="card"><h3>Volume par muscle</h3>${coverageHtml(prog)}</div>
<div class="card flat"><p class="small">Tu pourras tout modifier ensuite : remplacer un exercice, changer les séries, les jours ou les couleurs.</p><a href="#/questionnaire" data-act="redo">Modifier mes réponses</a></div>
<button class="btn alt block big" data-act="ok">C'est parti</button>`;
  return {
    html, title: "Ton programme", tab: !!S.prog, back: S.prog ? "#/programme" : undefined,
    actions: {
      async ok() { await activate(prog, "prog_auto"); S.flash = "Programme enregistré. Bonne séance !"; go("#/aujourdhui"); },
      async zero() { await activate(emptyProgram(), "prog_zero"); S.flash = "Ajoute tes exercices séance par séance."; go("#/programme/modifier"); },
      redo() { D = null; try { sessionStorage.removeItem(KEY); } catch (e) { /* rien */ } go("#/questionnaire"); }
    }
  };
}

/* ---------- Modèles ---------- */
export async function allModeles() {
  if (!S.modeles) {
    const { Public } = await import("../store.js");
    S.modeles = await Public.modeles();
  }
  const over = Object.fromEntries(S.modeles.map(m => [m.id, m]));
  const out = MODELES.map(m => Object.assign({ builtin: true }, m, over[m.id] ? { nom: over[m.id].nom || m.nom, desc: over[m.id].desc || m.desc, masque: !!over[m.id].masque } : {}));
  for (const m of S.modeles) if (!MODELES.some(x => x.id === m.id)) out.push(m);
  return out;
}
export function modeleProg(m, withInjuries) {
  if (m.prog) return JSON.parse(JSON.stringify(Object.assign({}, m.prog, { nom: m.nom, source: "modele", modele: m.id })));
  const input = Object.assign({}, m.input, withInjuries ? { blessures: (S.profil && S.profil.blessures) || [] } : {});
  const p = generate(input, { nom: m.nom, source: "modele" });
  p.modele = m.id;
  return p;
}
const modeleMeta = m => {
  const i = m.input || {}, pr = m.prog;
  const n = pr ? pr.seances.length : (i.jours || []).length;
  const bits = [n + " jours"];
  if (i.duree) bits.push(i.duree + " min");
  if (i.materiel) bits.push((MATS[i.materiel] || "").split(" ")[0].toLowerCase() === "salle" ? "salle" : (MATS[i.materiel] || "").toLowerCase());
  return bits.join(" · ");
};

export async function templates() {
  const list = (await allModeles()).filter(m => !m.masque);
  const html = `<div class="eyebrow">Modèles prêts</div><h1>Choisis un modèle</h1><p class="muted">Des programmes classiques, prêts à l'emploi. Tu pourras les modifier ensuite.</p>
${list.map(m => `<a class="card" href="#/modele/${esc(m.id)}" style="display:block;text-decoration:none"><h3>${esc(m.nom)}</h3><p class="muted small" style="margin:0 0 6px">${esc(modeleMeta(m))}</p><p style="margin:0">${esc(m.desc || "")}</p></a>`).join("")}`;
  return { html, title: "Modèles", back: "#/proposition", tab: !!S.prog };
}

export async function template(r) {
  const m = (await allModeles()).find(x => x.id === r.params.id);
  if (!m) return { html: `<p class="empty">Modèle introuvable.</p>`, back: "#/modeles" };
  const prog = modeleProg(m, true);
  const html = `<div class="eyebrow">Modèle</div><h1>${esc(m.nom)}</h1><p>${esc(m.desc || "")}</p>
${(S.profil && S.profil.blessures || []).length ? `<p class="small muted">Adapté à tes blessures déclarées.</p>` : ""}
${m.input && m.input.materiel && S.profil && S.profil.materiel && m.input.materiel !== S.profil.materiel ? `<div class="banner info"><p>Ce modèle est prévu pour : <b>${esc(MATS[m.input.materiel] || "")}</b>. Toi, tu as indiqué : <b>${esc(MATS[S.profil.materiel] || "")}</b>. Si tu le choisis, remplace les exercices impossibles dans Programme > Modifier.</p></div>` : ""}
<button class="btn alt block big mb" data-act="use">Utiliser ce modèle</button>
${programHtml(prog)}<div class="card"><h3>Volume par muscle</h3>${coverageHtml(prog)}</div>
<button class="btn alt block big" data-act="use">Utiliser ce modèle</button>`;
  return {
    html, title: m.nom, back: "#/modeles",
    actions: { async use() { await activate(prog, "modele_" + m.id); S.flash = "Modèle enregistré. Tu peux changer les jours dans Programme > Modifier."; go("#/programme"); } }
  };
}

/* ---------- Mes programmes ---------- */
export async function myPrograms() {
  if (!S.progs) S.progs = await Data.programmes();
  const SRC = { auto: "Proposé par Tilift", modele: "Modèle", zero: "Créé de zéro", tilou: "Programme du coach", perso: "Personnalisé" };
  const list = S.progs.slice().sort((a, b) => (b.maj || "").localeCompare(a.maj || ""));
  const html = `<h1>Mes programmes</h1>
<a class="btn alt block mb" href="#/proposition">Nouveau programme</a>
${list.map(p => {
    const on = S.prog && S.prog.id === p.id;
    return `<div class="card${on ? " tint" : ""}"><div class="row between"><h3 style="margin:0">${esc(p.nom)}</h3>${on ? `<span class="badge olive">Actif</span>` : ""}</div>
<p class="small muted" style="margin:6px 0 10px">${esc(SRC[p.source] || "")} · ${(p.seances || []).length} séances${p.maj ? " · modifié le " + fmtD(p.maj) : ""}</p>
<div class="chips" style="margin-bottom:12px">${(p.seances || []).map(s => `<span class="badge" style="background:${esc(colorOf(s))};color:${inkOn(colorOf(s))}">${s.jour != null ? JC[s.jour] + " · " : ""}${esc(s.nom)}</span>`).join("")}</div>
${on ? "" : `<div class="row"><button class="btn sm" data-act="use" data-id="${esc(p.id)}">Activer</button><button class="btn ghost sm" data-act="del" data-id="${esc(p.id)}">Supprimer</button></div>`}</div>`;
  }).join("") || `<p class="empty">Aucun programme.</p>`}`;
  return {
    html, title: "Mes programmes", back: "#/programme",
    actions: {
      use(el) { const p = S.progs.find(x => x.id === el.dataset.id); if (!p) return; S.prog = p; S.profil.programmeActif = p.id; Data.setProfil({ programmeActif: p.id }); S.flash = "Programme activé."; go("#/programme"); },
      async del(el) {
        if (!(await confirmSheet("Supprimer ce programme ?", "Tes séances déjà enregistrées restent dans ton historique.", "Supprimer", true))) return;
        Data.removeProgramme(el.dataset.id); S.progs = S.progs.filter(x => x.id !== el.dataset.id); go("#/programmes");
      }
    }
  };
}

