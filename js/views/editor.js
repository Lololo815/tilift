// Éditeur de programme : séances, jours, couleurs, exercices (remplacer, ajouter, séries).
import { Data } from "../store.js";
import { S, go, E, thumb, rxText, colorOf, inkOn } from "../core.js";
import { presc, alternatives, JOURS } from "../gen.js";
import { EXOS, GROUPES, MATERIEL } from "../data/exos.js";
import { esc, ICON, toast, sheet, confirmSheet } from "../ui.js";

let P = null, srcId = null, dirty = false;
const SWATCHES = ["#b5452b", "#a24a5c", "#7a4d77", "#3d6584", "#2f6f64", "#55772f", "#4d5a28", "#7a6a3a", "#9a6410", "#8c5a3c", "#5a3d26", "#231b13"];
const RESTS = ["", "45 s", "60 s", "60-90 s", "90 s", "2 min", "2-3 min", "3 min", "3-5 min"];
const RIRS = ["", "-", "0", "0-1", "1", "1-2", "2", "2-3", "3", "3+"];
const SSS = ["", "A1", "A2", "B1", "B2", "C1", "C2"];

export function defaultRx(e) {
  if (e.k === "bloc") return { s: 0, r: e.g === "cardio" ? "24 min" : "10 min", rest: "", rir: "" };
  if (e.t === "explo") return { s: 3, r: "3-5", rest: "2 min", rir: "-" };
  if (e.t === "prev") return e === EXOS.nord ? { s: 3, r: "4-6", rest: "2 min", rir: "-" } : { s: 2, r: "6-10", rest: "60 s", rir: "-" };
  if (e.k === "temps") return { s: 3, r: e.t === "skill" ? "10-20 s" : "30-45 s", rest: "60 s", rir: "-" };
  if (e.t === "skill") return { s: 4, r: "1-3", rest: "2 min", rir: "2" };
  if (e.t === "iso") return { s: 3, r: "10-15", rest: "60-90 s", rir: "0-1" };
  return { s: 3, r: e.bw ? "8-15" : "8-12", rest: "2 min", rir: "1-2" };
}

// Bibliothèque : recherche + filtre par groupe. onPick(id).
export function library(title, onPick, first) {
  const ids = Object.keys(EXOS).filter(id => !EXOS[id].masque);
  const mat = (S.profil && S.profil.materiel) || "salle";
  const okMat = id => (EXOS[id].eq || []).every(x => (MATERIEL[mat] || MATERIEL.salle).includes(x));
  let g = "", q = "";
  const row = id => { const e = E(id); return `<button class="libitem" data-pick="${esc(id)}">${thumb(e)}<span>${esc(e.n)}<small>${esc(e.m || "")}${okMat(id) ? "" : " · matériel : " + esc((e.eq || []).join(", "))}</small></span></button>`; };
  const listHtml = () => {
    const nq = q.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const res = ids.filter(id => (!g || EXOS[id].g === g) && (!nq || (EXOS[id].n + " " + (EXOS[id].m || "")).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().includes(nq)))
      .sort((a, b) => (okMat(b) - okMat(a)) || EXOS[a].n.localeCompare(EXOS[b].n, "fr"));
    return res.map(row).join("") || `<p class="empty">Aucun exercice trouvé.</p>`;
  };
  const groups = [...new Set(ids.map(id => EXOS[id].g))].filter(Boolean);
  sheet(`<h2>${esc(title)}</h2>
${first && first.length ? `<div class="label">Mêmes mouvements</div><div class="lib mb">${first.map(row).join("")}</div><div class="label">Toute la bibliothèque</div>` : ""}
<input type="search" placeholder="Rechercher (ex. curl, squat…)" aria-label="Rechercher un exercice" id="libq">
<div class="tabs2 mt"><button class="chip" data-g="" aria-pressed="true">Tous</button>${groups.map(x => `<button class="chip" data-g="${esc(x)}" aria-pressed="false">${esc(GROUPES[x] || x)}</button>`).join("")}</div>
<div class="lib" id="libl">${listHtml()}</div><button class="btn ghost block mt" data-close>Fermer</button>`, (sh, close) => {
    const l = sh.querySelector("#libl");
    sh.querySelector("#libq").addEventListener("input", e => { q = e.target.value; l.innerHTML = listHtml(); });
    sh.querySelectorAll("[data-g]").forEach(b => b.addEventListener("click", () => { g = b.dataset.g; sh.querySelectorAll("[data-g]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); l.innerHTML = listHtml(); }));
    sh.addEventListener("click", e => { const b = e.target.closest("[data-pick]"); if (b) { close(); onPick(b.dataset.pick); } });
  });
}

export async function editor(r) {
  if (!P || srcId !== S.prog.id || r.q.reset) { P = JSON.parse(JSON.stringify(S.prog)); srcId = S.prog.id; dirty = false; }
  const draw = () => {
    const root = document.getElementById("ed"); if (!root) return;
    root.innerHTML = body();
  };
  const body = () => `<label class="field"><span>Nom du programme</span><input type="text" maxlength="60" value="${esc(P.nom)}" data-on="pname"></label>
${P.seances.map((s, si) => {
    const c = colorOf(s);
    return `<div class="sess" data-si="${si}"><div class="head" style="--c:${esc(c)};color:${inkOn(c)}"><div class="grow"><div class="day">${s.jour != null ? JOURS[s.jour] : "Jour libre"}</div><h3>${esc(s.nom || "Sans nom")}</h3></div>
<button class="iconbtn sm" data-act="color" data-si="${si}" aria-label="Couleur de la séance" style="background:${esc(c)};border-color:currentColor;color:inherit">${ICON.edit}</button></div><div class="body">
<div class="grid2 mt"><label class="field"><span>Nom</span><input type="text" maxlength="40" value="${esc(s.nom)}" data-on="sname" data-si="${si}"></label>
<label class="field"><span>Jour</span><select data-on="sday" data-si="${si}"><option value="">Libre</option>${JOURS.map((j, i) => `<option value="${i}"${s.jour === i ? " selected" : ""}>${j}</option>`).join("")}</select></label></div>
<details class="faq" style="margin:0 0 6px"><summary>Échauffement · ${(s.warm || []).length}</summary><div><label class="field"><span>Une étape par ligne</span><textarea data-on="warm" data-si="${si}" rows="5">${esc((s.warm || []).join("\n"))}</textarea></label></div></details>
${(s.items || []).map((it, ii) => { const e = E(it.e, it); const p = presc(it, "libre", null); return `<div class="ex" data-act="item" data-si="${si}" data-ii="${ii}" role="button" tabindex="0">${thumb(e)}<div class="grow"><div class="nm">${it.ss ? `<span class="ss">${esc(it.ss)}</span>` : ""}${esc(e.n)}</div><div class="rx">${rxText(e, p)}${it.only ? " · semaines sans match" : ""}</div></div><span class="iconbtn sm flat" aria-hidden="true">${ICON.edit}</span></div>`; }).join("") || `<p class="empty">Aucun exercice.</p>`}
<button class="btn ghost block mt" data-act="add" data-si="${si}">${ICON.plus} Ajouter un exercice</button>
<div class="row mt"><button class="btn ghost sm" data-act="smove" data-si="${si}" data-d="-1" ${si === 0 ? "disabled" : ""}>${ICON.up} Monter</button><button class="btn ghost sm" data-act="smove" data-si="${si}" data-d="1" ${si === P.seances.length - 1 ? "disabled" : ""}>${ICON.down} Descendre</button><button class="btn ghost sm" data-act="sdel" data-si="${si}">${ICON.trash} Supprimer</button></div>
</div></div>`;
  }).join("")}
<button class="btn ghost block" data-act="sadd">${ICON.plus} Ajouter une séance</button>
<div class="grid2 mt2"><button class="btn ghost" data-act="cancel">Annuler</button><button class="btn alt" data-act="save">Enregistrer</button></div>`;

  const touch = () => { dirty = true; };
  const itemSheet = (si, ii) => {
    const s = P.seances[si], it = s.items[ii], e = E(it.e, it);
    sheet(`<h2>${esc(e.n)}</h2>
<div class="grid2"><label class="field"><span>Séries</span><input type="number" min="0" max="12" inputmode="numeric" value="${it.s || 0}" name="s"></label>
<label class="field"><span>${it.s ? "Répétitions" : "Durée"}</span><input type="text" maxlength="12" value="${esc(it.r || "")}" name="r"></label>
<label class="field"><span>Repos</span><select name="rest">${RESTS.concat(RESTS.includes(it.rest || "") ? [] : [it.rest]).map(v => `<option value="${esc(v)}"${(it.rest || "") === v ? " selected" : ""}>${v || "—"}</option>`).join("")}</select></label>
<label class="field"><span>RIR</span><select name="rir">${RIRS.concat(RIRS.includes(it.rir || "") ? [] : [it.rir]).map(v => `<option value="${esc(v)}"${(it.rir || "") === v ? " selected" : ""}>${v === "" ? "—" : v === "-" ? "Sans objet" : v}</option>`).join("")}</select></label>
<label class="field"><span>Superset</span><select name="ss">${SSS.map(v => `<option value="${v}"${(it.ss || "") === v ? " selected" : ""}>${v || "Non"}</option>`).join("")}</select></label>
<label class="field"><span>Titre de bloc</span><input type="text" maxlength="30" value="${esc(it.blk || "")}" name="blk" placeholder="Ex. Pecs"></label></div>
<label class="field"><span>Note</span><input type="text" maxlength="140" value="${esc(it.note || "")}" name="note"></label>
<p class="small muted">RIR = répétitions en réserve à la fin de la série (0 = échec).</p>
<div class="grid2"><button class="btn ghost" data-x="swap">${ICON.swap} Remplacer</button><button class="btn ghost" data-x="del">${ICON.trash} Retirer</button>
<button class="btn ghost" data-x="up" ${ii === 0 ? "disabled" : ""}>${ICON.up} Monter</button><button class="btn ghost" data-x="down" ${ii === s.items.length - 1 ? "disabled" : ""}>${ICON.down} Descendre</button></div>
<button class="btn block mt" data-close>OK</button>`, (sh, close) => {
      sh.querySelectorAll("[name]").forEach(f => f.addEventListener(f.tagName === "SELECT" ? "change" : "input", () => {
        const v = f.value;
        if (f.name === "s") it.s = Math.max(0, Math.min(12, parseInt(v, 10) || 0));
        else if (v) it[f.name] = f.name === "note" || f.name === "blk" ? v.slice(0, 140) : v; else delete it[f.name];
        if (it.mt && (f.name === "s" || f.name === "r")) delete it.mt;
        touch();
      }));
      sh.querySelector("[data-x=swap]").addEventListener("click", () => { close(); library("Remplacer « " + e.n + " »", id => { const keep = { s: it.s, r: it.r, rest: it.rest, rir: it.rir, blk: it.blk, ss: it.ss, only: it.only, mt: it.mt, note: it.note }; s.items[ii] = Object.assign({ e: id }, JSON.parse(JSON.stringify(keep))); touch(); draw(); }, alternatives(it.e, S.profil).filter(id => EXOS[id] && !EXOS[id].masque)); });
      sh.querySelector("[data-x=del]").addEventListener("click", () => { s.items.splice(ii, 1); touch(); close(); });
      sh.querySelector("[data-x=up]").addEventListener("click", () => { if (ii > 0) { [s.items[ii - 1], s.items[ii]] = [s.items[ii], s.items[ii - 1]]; touch(); close(); } });
      sh.querySelector("[data-x=down]").addEventListener("click", () => { if (ii < s.items.length - 1) { [s.items[ii + 1], s.items[ii]] = [s.items[ii], s.items[ii + 1]]; touch(); close(); } });
    }, draw);
  };

  return {
    html: `<div class="eyebrow">Modifier</div><h1>Mon programme</h1><div id="ed">${body()}</div>`, title: "Modifier le programme", back: "#/programme", backLabel: "Programme",
    actions: {
      pname(el) { P.nom = el.value; touch(); },
      sname(el) { P.seances[+el.dataset.si].nom = el.value; touch(); const h = el.closest(".sess").querySelector(".head h3"); if (h) h.textContent = el.value || "Sans nom"; },
      sday(el) { const s = P.seances[+el.dataset.si]; s.jour = el.value === "" ? null : +el.value; touch(); draw(); },
      warm(el) { P.seances[+el.dataset.si].warm = el.value.split("\n").map(x => x.trim()).filter(Boolean); touch(); },
      item(el) { itemSheet(+el.dataset.si, +el.dataset.ii); },
      add(el) {
        const s = P.seances[+el.dataset.si];
        library("Ajouter un exercice", id => { s.items = s.items || []; s.items.push(Object.assign({ e: id }, defaultRx(EXOS[id]))); touch(); draw(); toast("Exercice ajouté à la fin de la séance."); });
      },
      color(el) {
        const s = P.seances[+el.dataset.si];
        sheet(`<h2>Couleur de « ${esc(s.nom)} »</h2><div class="swatches">${SWATCHES.map(c => `<button class="swatch" style="background:${c}" data-c="${c}" aria-label="Couleur ${c}" aria-pressed="${colorOf(s) === c}"></button>`).join("")}</div>
<label class="field mt"><span>Autre couleur</span><input type="color" value="${esc(colorOf(s))}" style="height:48px;padding:4px"></label>
<div class="grid2 mt"><button class="btn ghost" data-def>Par défaut</button><button class="btn" data-close>OK</button></div>`, (sh, close) => {
          sh.querySelectorAll("[data-c]").forEach(b => b.addEventListener("click", () => { s.couleur = b.dataset.c; touch(); close(); }));
          sh.querySelector("input[type=color]").addEventListener("change", e => { s.couleur = e.target.value; touch(); });
          sh.querySelector("[data-def]").addEventListener("click", () => { delete s.couleur; touch(); close(); });
        }, draw);
      },
      smove(el) { const si = +el.dataset.si, d = +el.dataset.d, j = si + d; if (j < 0 || j >= P.seances.length) return; [P.seances[si], P.seances[j]] = [P.seances[j], P.seances[si]]; touch(); draw(); },
      async sdel(el) {
        const si = +el.dataset.si;
        if (P.seances.length <= 1) { toast("Il faut au moins une séance."); return; }
        if (!(await confirmSheet("Supprimer « " + P.seances[si].nom + " » ?", "La séance et ses exercices seront retirés du programme. Ton historique ne change pas.", "Supprimer", true))) return;
        P.seances.splice(si, 1); touch(); draw();
      },
      sadd() {
        const used = new Set(P.seances.map(s => s.key));
        let k = "s" + (P.seances.length + 1); while (used.has(k)) k += "b";
        const free = [0, 1, 2, 3, 4, 5, 6].find(d => !P.seances.some(s => s.jour === d));
        P.seances.push({ key: k, nom: "Séance " + (P.seances.length + 1), kind: "full", jour: free == null ? null : free, warm: [], mtNote: "", note: "", items: [] });
        touch(); draw();
        setTimeout(() => { const all = document.querySelectorAll(".sess"); const last = all[all.length - 1]; if (last) last.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
      },
      async cancel() {
        if (dirty && !(await confirmSheet("Annuler les modifications ?", "Ce que tu as changé ne sera pas enregistré.", "Oui, annuler", true))) return;
        P = null; go("#/programme");
      },
      save() {
        if (!P.nom.trim()) { toast("Donne un nom au programme."); return; }
        if (P.seances.some(s => !String(s.nom || "").trim())) { toast("Chaque séance a besoin d'un nom."); return; }
        P.nom = P.nom.trim();
        if (P.source === "auto" || P.source === "modele") P.modifie = true;
        Data.saveProgramme(P);
        S.prog = P; S.progs = null; P = null; dirty = false;
        S.flash = "Programme enregistré."; go("#/programme");
      }
    }
  };
}

