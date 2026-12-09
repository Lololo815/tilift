// Progrès : historique, records, courbes, corps (poids et mensurations).
import { Data } from "../store.js";
import { S, go, E, ensureHist, ensureMesures, records, bestOf, setsText, mondayOf, today } from "../core.js";
import { EXOS } from "../data/exos.js";
import { isoD, parseD } from "../gen.js";
import { esc, ICON, toast, confirmSheet, fmtD, fmtShort, fmtLong, fmtNum, num } from "../ui.js";
import { lineChart, colChart, mountCharts } from "../chart.js";

const TABS = [["historique", "Historique"], ["records", "Records"], ["courbes", "Courbes"], ["corps", "Corps"]];
const MES = [["poids", "Poids", "kg"], ["taille", "Tour de taille", "cm"], ["bras", "Tour de bras", "cm"], ["poitrine", "Tour de poitrine", "cm"], ["cuisse", "Tour de cuisse", "cm"], ["sommeil", "Sommeil moyen", "h"]];
const MES_X = [["courb", "Courbatures (sur 10)", ""], ["genou", "Douleur genou (sur 10)", ""]];

export async function progress(r) {
  const v = TABS.some(t => t[0] === r.q.v) ? r.q.v : "historique";
  await ensureHist();
  let h = `<h1>Progrès</h1><div class="tabs2" role="tablist">${TABS.map(([k, l]) => `<a class="chip" role="tab" href="#/progres?v=${k}" aria-pressed="${k === v}" aria-selected="${k === v}" style="text-decoration:none;display:inline-flex;align-items:center">${l}</a>`).join("")}</div>`;
  let actions = {};
  if (v === "historique") h += hist();
  if (v === "records") h += recs();
  if (v === "courbes") { const c = curves(r.q.e); h += c.html; actions = c.actions; }
  if (v === "corps") { const c = await body(); h += c.html; actions = c.actions; }
  return { html: h, title: "Progrès", actions, mount: root => mountCharts(root) };
}

function hist() {
  const H = S.hist || [];
  if (!H.length) return `<div class="card"><p>Aucune séance enregistrée pour l'instant.</p><a class="btn" href="#/aujourdhui">Faire ma première séance</a></div>`;
  const t = today(), mon = mondayOf(t);
  const d30 = new Date(); d30.setDate(d30.getDate() - 29);
  const last30 = H.filter(s => s.date >= isoD(d30)).length;
  let out = `<div class="grid3 mb"><div class="stat"><b>${H.length}</b><span>Séances</span></div><div class="stat"><b>${H.filter(s => s.date >= mon).length}</b><span>Cette semaine</span></div><div class="stat"><b>${last30}</b><span>30 derniers jours</span></div></div>`;
  // Régularité : séances par semaine sur 12 semaines.
  const weeks = [];
  for (let i = 11; i >= 0; i--) { const d = parseD(mon); d.setDate(d.getDate() - 7 * i); weeks.push(isoD(d)); }
  const cols = weeks.map(w => { const e = parseD(w); e.setDate(e.getDate() + 6); const end = isoD(e); return { x: fmtShort(w).replace(/\s.*$/, "") + "/" + (parseD(w).getMonth() + 1), d: w, y: H.filter(s => s.date >= w && s.date <= end).length, long: "Semaine du " + fmtShort(w) }; });
  out += `<div class="card"><h3>Séances par semaine</h3>${colChart(cols, { label: "Séances", xLabel: "Semaine", aria: "Séances par semaine sur 12 semaines" })}</div>`;
  out += `<ul class="list card">${H.slice(0, 200).map(s => {
    const n = (s.items || []).length, sets = (s.items || []).reduce((t, it) => t + ((it.sets || []).length), 0);
    return `<li><a href="#/progres/seance/${esc(s.id)}" style="display:flex;gap:12px;align-items:center;text-decoration:none"><span class="dotc" style="--c:${esc(s.couleur || "#888")}"></span><span class="grow"><b>${esc(s.nom || s.name || "Séance")}</b><span class="small muted" style="display:block">${esc(fmtD(s.date))} · ${n} exercice${n > 1 ? "s" : ""} · ${sets} série${sets > 1 ? "s" : ""}${s.duree ? " · " + s.duree + " min" : ""}</span></span><span aria-hidden="true">›</span></a></li>`;
  }).join("")}</ul>`;
  return out;
}

export async function sessionDetail(r) {
  await ensureHist();
  const s = (S.hist || []).find(x => x.id === r.params.id);
  if (!s) return { html: `<p class="empty">Séance introuvable.</p>`, back: "#/progres" };
  const SEM = { libre: "Semaine sans match", match: "Semaine avec match" };
  const html = `<div class="eyebrow">${esc(fmtLong(s.date))}</div><h1>${esc(s.nom || s.name || "Séance")}</h1>
<div class="card"><dl class="kv">${s.sem ? `<dt>Semaine</dt><dd>${esc(SEM[s.sem] || s.sem)}</dd>` : ""}${s.duree ? `<dt>Durée</dt><dd>${esc(s.duree)} min</dd>` : ""}${s.rpe ? `<dt>Ressenti</dt><dd>${esc(s.rpe)}/10</dd>` : ""}${s.echauffement != null ? `<dt>Échauffement</dt><dd>${s.echauffement ? "Fait" : "Partiel ou non"}</dd>` : ""}</dl>${s.note ? `<p class="mt">${esc(s.note)}</p>` : ""}</div>
<div class="card"><ul class="list">${(s.items || []).map(it => `<li><b>${esc(it.n || E(it.e).n)}</b><div class="num" style="font:600 16px var(--cond)">${it.sets ? esc(setsText(it.sets)) : it.fait ? "Fait" : ""}${it.note ? " · " + esc(it.note) : ""}</div></li>`).join("")}</ul></div>
<button class="btn ghost block" data-act="del">${ICON.trash} Supprimer cette séance</button>`;
  return {
    html, title: "Séance", back: "#/progres",
    actions: {
      async del() {
        if (!(await confirmSheet("Supprimer cette séance ?", "Elle disparaîtra de ton historique et de tes records.", "Supprimer", true))) return;
        Data.removeSeance(s.id); S.hist = S.hist.filter(x => x.id !== s.id); S.flash = "Séance supprimée."; go("#/progres");
      }
    }
  };
}

function recs() {
  const R = records();
  const ids = Object.keys(R);
  if (!ids.length) return `<p class="empty">Tes records apparaîtront après tes premières séances.</p>`;
  const rows = ids.map(id => ({ id, r: R[id], e: EXOS[id] || {} })).sort((a, b) => (b.r.date || "").localeCompare(a.r.date || ""));
  return `<p class="small muted">Ta meilleure série sur chaque exercice. Le 1RM estimé (formule d'Epley) donne une idée de ta force max sans avoir à la tester.</p>
<ul class="list card">${rows.map(({ id, r, e }) => `<li><a href="#/progres?v=courbes&e=${esc(id)}" class="rec" style="text-decoration:none"><span><b>${esc(r.n || e.n || id)}</b><span class="small muted" style="display:block">${esc(fmtD(r.date))}${r.rm && !e.bw && r.reps <= 12 ? " · 1RM estimé " + fmtNum(Math.round(r.rm * 2) / 2) + " kg" : ""}</span></span><span class="v num">${r.kg ? fmtNum(r.kg) + " kg" : e.bw ? "PDC" : "0 kg"} × ${r.reps}</span></a></li>`).join("")}</ul>`;
}

function curves(sel) {
  const H = (S.hist || []).slice().reverse();
  const count = {};
  for (const s of H) for (const it of s.items || []) if (it.sets && it.sets.some(x => x.reps)) count[it.e] = (count[it.e] || 0) + 1;
  const ids = Object.keys(count).sort((a, b) => count[b] - count[a]);
  if (!ids.length) return { html: `<p class="empty">Les courbes apparaîtront après quelques séances.</p>`, actions: {} };
  const id = ids.includes(sel) ? sel : ids[0];
  const e = EXOS[id] || {};
  const pts = [];
  for (const s of H) {
    const it = (s.items || []).find(x => x.e === id && x.sets && x.sets.length);
    if (!it) continue;
    const b = bestOf(it.sets, e.bw); if (!b) continue;
    let y;
    if (e.bw) y = b.kg > 0 ? b.kg : b.reps; else y = b.rm ? Math.round(b.rm * 2) / 2 : b.kg;
    pts.push({ x: s.date, y, t: setsText([b]) });
  }
  const bw = !!e.bw, lest = bw && pts.some(p => p.y && H.length);
  const what = bw ? (pts.some(p => /kg/.test(p.t)) ? "Meilleure série (lest en kg, ou répétitions sans lest)" : "Répétitions sur la meilleure série") : "1RM estimé (kg)";
  void lest;
  const html = `<label class="field"><span>Exercice</span><select data-on="pick">${ids.map(x => `<option value="${esc(x)}"${x === id ? " selected" : ""}>${esc((EXOS[x] || {}).n || x)} (${count[x]})</option>`).join("")}</select></label>
<div class="card"><h3>${esc(e.n || id)}</h3><p class="small muted">${esc(what)}, une valeur par séance.</p>${lineChart(pts, { unit: bw ? "" : "kg", label: bw ? "Valeur" : "1RM estimé", aria: (e.n || id) + ", " + what })}</div>
<p class="small muted">Une courbe qui monte doucement, c'est le signe que la surcharge progressive marche. Si elle stagne 3 séances de suite, vérifie d'abord ton sommeil et ta fatigue, puis change de fourchette de répétitions ou de variante.</p>`;
  return { html, actions: { pick(el) { go("#/progres?v=courbes&e=" + encodeURIComponent(el.value)); } } };
}

async function body() {
  const M = (await ensureMesures()).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const asc = M.slice().reverse();
  const chart = (k, label, unit) => {
    const pts = asc.filter(m => m[k] != null && m[k] !== "").map(m => ({ x: m.date, y: Number(m[k]) }));
    return pts.length ? `<div class="card"><h3>${esc(label)}</h3>${lineChart(pts, { unit, label, aria: label })}</div>` : "";
  };
  let html = `<form class="card" data-form="add"><h3>Nouvelle mesure</h3>
<div class="grid2"><label class="field"><span>Date</span><input type="date" name="date" value="${today()}"></label>${MES.map(([k, l, u]) => `<label class="field"><span>${l}${u ? " (" + u + ")" : ""}</span><input type="text" inputmode="decimal" name="${k}" placeholder="${k === "poids" && S.profil && S.profil.poids ? esc(fmtNum(S.profil.poids)) : ""}"></label>`).join("")}</div>
<label class="field"><span>Note</span><input type="text" name="note" maxlength="140"></label>
<p class="small muted">Conseil : pèse-toi 3 matins par semaine, à jeun, et regarde la moyenne. Le tour de taille dit si tu prends du gras ou du muscle.</p>
<button class="btn block">Enregistrer</button></form>`;
  html += chart("poids", "Poids", "kg") + chart("taille", "Tour de taille", "cm") + chart("bras", "Tour de bras", "cm");
  if (M.length) {
    const ALL = MES.concat(MES_X);
    html += `<div class="card"><h3>Mes mesures</h3><ul class="list">${M.map(m => `<li class="row between"><span class="grow"><b>${esc(fmtD(m.date))}</b><span class="small" style="display:block">${ALL.filter(([k]) => m[k] != null && m[k] !== "").map(([k, l, u]) => esc(l) + " " + fmtNum(m[k]) + (u ? " " + u : "")).join(" · ")}${m.note ? " · " + esc(m.note) : ""}</span></span><button class="iconbtn sm" data-act="delm" data-d="${esc(m.date)}" aria-label="Supprimer la mesure du ${esc(fmtD(m.date))}">${ICON.trash}</button></li>`).join("")}</ul></div>`;
  }
  return {
    html,
    actions: {
      add(f) {
        const date = /^\d{4}-\d{2}-\d{2}$/.test(f.date.value) ? f.date.value : today();
        const m = { date };
        let any = false;
        for (const [k] of MES) { const v = num(f[k].value); if (v != null) { m[k] = v; any = true; } }
        const note = f.note.value.trim(); if (note) { m.note = note; any = true; }
        if (!any) { toast("Remplis au moins une mesure."); return; }
        const old = (S.mesures || []).find(x => x.date === date);
        const merged = Object.assign({}, old || {}, m); delete merged.id;
        Data.setMesure(date, merged);
        S.mesures = (S.mesures || []).filter(x => x.date !== date).concat([Object.assign({ id: date }, merged)]);
        if (m.poids && date >= today()) { S.profil.poids = m.poids; Data.setProfil({ poids: m.poids }); }
        S.flash = "Mesure enregistrée."; go("#/progres?v=corps&t=" + Date.now());
      },
      async delm(el) {
        if (!(await confirmSheet("Supprimer cette mesure ?", "", "Supprimer", true))) return;
        Data.removeMesure(el.dataset.d); S.mesures = (S.mesures || []).filter(x => x.date !== el.dataset.d); go("#/progres?v=corps&t=" + Date.now());
      }
    }
  };
}

