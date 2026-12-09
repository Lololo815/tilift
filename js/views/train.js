// Aujourd'hui, programme de la semaine, et carnet de séance.
import { Data, Compte, stat } from "../store.js";
import { S, go, E, thumb, rxText, colorOf, sessByKey, weekType, sessHead, exList, ensureHist, lastFor, records, bestOf, setsText, topReps, weekDays, doneThisWeek, mondayOf, today as todayIso } from "../core.js";
import { presc, phaseOf, JOURS, JC, dayIndex, alternatives } from "../gen.js";
import { EXOS, photos, video } from "../data/exos.js";
import { esc, ICON, toast, sheet, confirmSheet, zoom, fmtD, fmtLong, fmtNum, num, debounce } from "../ui.js";
import { coverageHtml } from "./onboard.js";

const WT_TXT = {
  libre: "Sans match : dosage complet.",
  match: "Avec match : jambes allégées et jamais à l'échec, veille de match courte, pas de cardio en plus."
};
const draftKey = key => "tilift-draft-" + (S.user ? S.user.uid : "x") + "-" + (S.prog ? S.prog.id : "x") + "-" + key;
const loadDraft = key => { try { return JSON.parse(localStorage.getItem(draftKey(key)) || "null"); } catch (e) { return null; } };
const storeDraft = (key, d) => { try { localStorage.setItem(draftKey(key), JSON.stringify(d)); } catch (e) { /* stockage plein */ } };
const dropDraft = key => { try { localStorage.removeItem(draftKey(key)); } catch (e) { /* rien */ } };

function weekSeg(mon) {
  if (!S.prog.sport) return "";
  const wt = weekType(mon);
  return `<div class="card"><div class="row between"><h3 style="margin:0">Cette semaine</h3><span class="small muted">${fmtD(mon)} → ${fmtD(weekDays(mon)[6])}</span></div>
<div class="seg mt" role="group" aria-label="Type de semaine"><button data-act="wt" data-v="libre" data-mon="${mon}" aria-pressed="${wt === "libre"}">Sans match</button><button data-act="wt" data-v="match" data-mon="${mon}" aria-pressed="${wt === "match"}">Avec match</button></div>
<p class="small muted" style="margin:10px 0 0">${esc(WT_TXT[wt])}</p></div>`;
}
const wtAction = (el) => {
  const sem = Object.assign({}, S.profil.semaines || {}, { [el.dataset.mon]: el.dataset.v });
  S.profil.semaines = sem;
  Data.setProfil({ semaines: sem });
  toast(el.dataset.v === "match" ? "Semaine avec match." : "Semaine sans match.");
  window.dispatchEvent(new Event("tilift:render"));
};

function phaseBanner(day) {
  const ph = phaseOf(S.prog, day);
  if (!ph) return "";
  return `<div class="banner info"><p><b>Phase : ${esc(ph.nom)}.</b> ${esc(ph.regle || "")}</p></div>`;
}

export async function today() {
  await ensureHist();
  const t = todayIso(), mon = mondayOf(t), idx = dayIndex(t), wt = weekType(mon), ph = phaseOf(S.prog, t), mod = ph ? ph.mod : null;
  const done = doneThisWeek(mon);
  const ses = S.prog.seances || [];
  const todays = ses.filter(s => s.jour === idx);
  const drafts = ses.filter(s => loadDraft(s.key));
  let h = `<div class="eyebrow">${esc(fmtLong(t))}</div><h1>Salut ${esc((S.profil && S.profil.pseudo) || "")}</h1>`;
  if (S.user && !S.user.emailVerified && (S.profil && S.profil.creeLe) && Date.now() - Date.parse(S.profil.creeLe) > 86400000) h += `<div class="banner info"><p>Pense à confirmer ton email (lien reçu à l'inscription) : c'est ce qui permet de récupérer ton compte si tu oublies ton mot de passe. <a href="#/compte">Renvoyer l'email</a></p></div>`;
  for (const s of drafts) h += `<div class="banner"><p>Séance en cours : <b>${esc(s.nom)}</b>. <a href="#/seance/${esc(s.key)}">Reprendre</a></p></div>`;
  h += phaseBanner(t);
  h += weekSeg(mon);
  if (todays.length) {
    for (const s of todays) {
      const fait = done.find(x => x.key === s.key && x.date === t);
      h += `<div class="sess">${sessHead(s, { wt, mod, dayLabel: "Aujourd'hui · " + JOURS[idx] })}<div class="body">
${wt === "match" && s.mtNote ? `<p class="small"><b>${esc(s.mtNote)}</b></p>` : ""}
<p class="small muted">${(s.items || []).filter(it => !presc(it, wt, mod).hide).map(it => esc(E(it.e, it).n)).join(" · ")}</p>
${fait ? `<p class="ok">Faite aujourd'hui. Bravo.</p><div class="row"><a class="btn ghost" href="#/progres/seance/${esc(fait.id)}">Voir</a><a class="btn" href="#/seance/${esc(s.key)}">Refaire</a></div>` : `<a class="btn alt block big" href="#/seance/${esc(s.key)}">${ICON.play} Commencer</a>`}
</div></div>`;
    }
  } else {
    const nextS = ses.filter(s => s.jour != null).map(s => ({ s, d: (s.jour - idx + 7) % 7 || 7 })).sort((a, b) => a.d - b.d)[0];
    h += `<div class="card"><h2>Repos aujourd'hui</h2><p>${nextS ? `Prochaine séance : <b>${esc(nextS.s.nom)}</b>, ${nextS.d === 1 ? "demain" : JOURS[nextS.s.jour].toLowerCase()}.` : "Aucune séance n'a de jour fixe : choisis-en une ci-dessous."}</p>
<p class="small muted" style="margin:0">La récupération fait partie de l'entraînement : c'est là que le muscle se construit.</p></div>`;
  }
  // Semaine
  h += `<h3 class="mt2">Ma semaine</h3><div class="week">${weekDays(mon).map((d, i) => {
    const list = ses.filter(s => s.jour === i);
    const ok = done.filter(x => x.date === d);
    const sp = S.prog.sport;
    const extra = sp && sp.match === i ? "Match" : sp && (sp.jours || []).includes(i) ? "Club" : "";
    return `<div class="d${d === t ? " now" : ""}"><b>${JC[i]}</b>${list.map(s => `<i style="--c:${esc(colorOf(s))}">${esc(s.nom)}</i>`).join("")}${ok.length ? `<span class="done" title="Séance faite">${ICON.check}</span>` : ""}${extra ? `<small>${extra}</small>` : ""}</div>`;
  }).join("")}</div>`;
  // Toutes les séances
  h += `<h3 class="mt2">Faire une autre séance</h3><div class="grid2">${ses.map(s => `<a class="btn ghost" href="#/seance/${esc(s.key)}" style="border-left:10px solid ${esc(colorOf(s))}">${esc(s.nom)}</a>`).join("")}</div>`;
  return { html: h, title: "Aujourd'hui", actions: { wt: wtAction } };
}

/* ---------- Fiche d'un exercice ---------- */
export function exInfo(it, wt, mod) {
  const e = E(it.e, it);
  const p = presc(it, wt || "libre", mod);
  const ph = photos(e);
  const html = `<h2>${esc(e.n)}</h2>
${ph.length ? `<div class="excard" style="margin:8px 0 12px"><div class="pics${ph.length === 1 ? " one" : ""}">${ph.map(src => `<img src="${esc(src)}" alt="${esc(e.n)}" data-zoom>`).join("")}</div></div>` : ""}
<p class="rxl num" style="font:700 18px var(--cond)">${rxText(e, p)}</p>
${e.m ? `<p><b>Muscles :</b> ${esc(e.m)}</p>` : ""}
${e.c ? `<p><b>Consigne :</b> ${esc(e.c)}</p>` : ""}
${it.y ? `<p class="muted">${esc(it.y)}</p>` : ""}
${it.ref ? `<p class="small"><b>Repère :</b> ${esc(it.ref)}</p>` : ""}
${p.note ? `<p class="small"><b>Note :</b> ${esc(p.note)}</p>` : ""}
<div class="grid2 mt"><a class="btn ghost" href="${esc(video(e))}" target="_blank" rel="noopener">${ICON.video} Vidéo</a><button class="btn" data-close>Fermer</button></div>`;
  sheet(html, sh => sh.querySelectorAll("[data-zoom]").forEach(img => img.addEventListener("click", () => zoom(img.src, img.alt))));
}

/* ---------- Programme ---------- */
export async function program(r) {
  const t = todayIso(), mon = mondayOf(t), wt = r.q.sem || weekType(mon), mod = (phaseOf(S.prog, t) || {}).mod || null;
  const P = S.prog;
  const ses = (P.seances || []).slice().sort((a, b) => (a.jour ?? 9) - (b.jour ?? 9));
  let h = `<div class="eyebrow">Mon programme</div><h1>${esc(P.nom)}</h1>
<div class="row mb"><a class="btn sm" href="#/programme/modifier">${ICON.edit} Modifier</a><a class="btn ghost sm" href="#/programmes">Mes programmes</a></div>`;
  if (P.note) h += `<p class="muted">${esc(P.note)}</p>`;
  if (P.sport) h += `<div class="seg mb" role="group" aria-label="Afficher la semaine"><button data-act="show" data-v="libre" aria-pressed="${wt === "libre"}">Sans match</button><button data-act="show" data-v="match" aria-pressed="${wt === "match"}">Avec match</button></div>`;
  h += phaseBanner(t);
  if (ses.some(s => (s.items || []).some(it => it.ss))) h += `<p class="small muted">A1 / A2 = superset : enchaîne A1 puis A2, puis repos.</p>`;
  for (const s of ses) {
    const warm = s.warm || [];
    h += `<div class="sess" data-key="${esc(s.key)}">${sessHead(s, { wt, mod })}<div class="body">
${wt === "match" && s.mtNote ? `<p class="small"><b>${esc(s.mtNote)}</b></p>` : ""}${s.note ? `<p class="small">${esc(s.note)}</p>` : ""}
${warm.length ? `<details class="faq" style="margin:10px 0 4px"><summary>Échauffement · ${warm.length} étapes</summary><div><ul class="warmlist">${warm.map(w => `<li>${esc(w)}</li>`).join("")}</ul></div></details>` : ""}
${exList(s, wt, mod, { act: "info", notes: true })}
<a class="btn block mt" href="#/seance/${esc(s.key)}">${ICON.play} Commencer cette séance</a></div></div>`;
  }
  if (P.regles && P.regles.length) h += `<div class="card"><h3>Règles</h3><ul>${P.regles.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  if (P.phases && P.phases.length) {
    const cur = phaseOf(P, t);
    h += `<div class="card"><h3>Phases</h3><ul class="list">${P.phases.map(ph => `<li${cur && cur.id === ph.id ? ' style="font-weight:700"' : ""}>${esc(ph.nom)}${cur && cur.id === ph.id ? " (en cours)" : ""}<div class="small muted">${ph.du === "premierMatch" ? "Dès le 1er match" : ph.du ? "Du " + fmtD(ph.du) : ""}${ph.au && ph.au !== "premierMatch" ? " au " + fmtD(ph.au) : ph.au === "premierMatch" ? " au 1er match" : ""}. ${esc(ph.regle || "")}</div></li>`).join("")}</ul>
${P.premierMatch ? `<label class="field mt"><span>Date du 1er match de la saison</span><input type="date" value="${esc(P.premierMatch)}" data-on="pm"></label>` : ""}</div>`;
  }
  h += `<div class="card"><h3>Volume par muscle</h3>${coverageHtml(Object.assign({}, P, { sport: wt === "match" ? P.sport : null }))}</div>`;
  return {
    html: h, title: "Programme",
    actions: {
      show(el) { go("#/programme?sem=" + el.dataset.v); },
      info(el) { const s = sessByKey(el.closest("[data-key]").dataset.key); const it = s && s.items[+el.dataset.i]; if (it) exInfo(it, wt, mod); },
      pm(el) { if (!/^\d{4}-\d{2}-\d{2}$/.test(el.value)) return; P.premierMatch = el.value; Data.saveProgramme(P); toast("Date du 1er match enregistrée."); }
    }
  };
}

/* ---------- Carnet de séance ---------- */
export async function workout(r) {
  const key = r.params.key;
  const s = sessByKey(key);
  if (!s) return { html: `<div class="card"><p>Séance introuvable dans ton programme.</p><a class="btn" href="#/aujourdhui">Retour</a></div>`, back: "#/aujourdhui" };
  await ensureHist();
  let d = loadDraft(key);
  if (!d) d = { date: todayIso(), start: Date.now(), w: {}, v: {}, x: {}, done: {}, nt: {}, sub: {}, rpe: "", dur: "", note: "" };
  d.sub = d.sub || {};
  const mon = mondayOf(d.date), wt = weekType(mon), ph = phaseOf(S.prog, d.date), mod = ph ? ph.mod : null;
  const save = debounce(() => storeDraft(key, d), 250);
  const items = s.items || [];
  const visible = items.map((it, i) => ({ it, i, p: presc(it, wt, mod) })).filter(x => !x.p.hide);
  const nSets = (x) => Math.max(1, x.p.s + (d.x[x.i] || 0));

  const card = x => {
    const { it, i, p } = x;
    const eid = d.sub[i] || it.e;
    const e = d.sub[i] ? E(eid) : E(it.e, it);
    const ph = photos(e);
    const last = lastFor(eid);
    const isTime = e.k === "temps";
    let h = `<div class="excard" id="ex-${i}">`;
    if (ph.length) h += `<div class="pics${ph.length === 1 ? " one" : ""}">${ph.map(src => `<img src="${esc(src)}" alt="${esc(e.n)}" loading="lazy" data-act="zoom">`).join("")}</div>`;
    h += `<div class="in">${it.blk ? `<div class="eyebrow">${esc(it.blk)}</div>` : ""}<h3>${it.ss ? `<span class="ss">${esc(it.ss)}</span>` : ""}${esc(e.n)}</h3>
<div class="rxl num">${rxText(e, p)}</div>`;
    if (d.sub[i]) h += `<p class="small">Remplace « ${esc(E(it.e, it).n)} » pour aujourd'hui. <button class="linkbtn" data-act="unsub" data-i="${i}">Annuler</button></p>`;
    if (e.c) h += `<p class="cue">${esc(e.c)}</p>`;
    if (it.y && !d.sub[i]) h += `<details><summary class="small" style="cursor:pointer;font-weight:600">Pourquoi cet exercice</summary><p class="why">${esc(it.y)}</p></details>`;
    if (p.note) h += `<p class="small"><b>${esc(p.note)}</b></p>`;
    if (!p.s) {
      h += `<label class="donebox"><input type="checkbox" data-on="done" data-i="${i}" ${d.done[i] ? "checked" : ""}> Fait</label>
<label class="field mt"><span>Note (facultatif)</span><input type="text" data-on="nt" data-i="${i}" value="${esc(d.nt[i] || "")}" placeholder="Ex. 4 sprints, bonnes sensations"></label>`;
    } else {
      if (last) h += `<p class="last">Dernière fois (${esc(fmtD(last.date))}) : <b class="num">${esc(setsText(last.sets))}</b></p>`;
      const top = topReps(p.r);
      if (last && top && !isTime && last.sets.length >= p.s && last.sets.slice(0, p.s).every(st => (st.reps || 0) >= top))
        h += `<p class="hintup">Toutes tes séries ont atteint ${top} répétitions la dernière fois : ${e.bw ? "ajoute un peu de lest" : "ajoute la plus petite charge possible"}.</p>`;
      if (it.ref && !last) h += `<p class="small muted">Repère : ${esc(it.ref)}</p>`;
      h += `<div class="sets"><span class="h">Série</span><span class="h">${e.bw ? "Lest (kg)" : "Charge (kg)"}</span><span class="h">${isTime ? "Secondes" : "Répétitions"}</span>`;
      for (let j = 0; j < nSets(x); j++) {
        const v = d.v[i + "-" + j] || {};
        const ls = last && last.sets[j];
        h += `<span class="n">${j + 1}</span><input type="text" inputmode="decimal" aria-label="Série ${j + 1}, charge" data-on="set" data-k="${i}-${j}" data-f="kg" value="${esc(v.kg ?? "")}" placeholder="${ls ? esc(fmtNum(ls.kg) || (e.bw ? "0" : "")) : ""}">
<input type="text" inputmode="numeric" aria-label="Série ${j + 1}, ${isTime ? "secondes" : "répétitions"}" data-on="set" data-k="${i}-${j}" data-f="reps" value="${esc(v.reps ?? "")}" placeholder="${ls ? esc(ls.reps) : ""}">`;
      }
      h += `</div><div class="tools"><button class="btn ghost sm" data-act="addset" data-i="${i}">${ICON.plus} Série</button>${nSets(x) > 1 ? `<button class="btn ghost sm" data-act="rmset" data-i="${i}">${ICON.minus} Série</button>` : ""}${last ? `<button class="btn ghost sm" data-act="same" data-i="${i}">Reprendre</button>` : ""}<button class="btn ghost sm" data-act="swap" data-i="${i}">${ICON.swap} Remplacer</button><a class="btn ghost sm" href="${esc(video(e))}" target="_blank" rel="noopener">${ICON.video} Vidéo</a></div>`;
    }
    return h + `</div></div>`;
  };

  const warm = s.warm || [];
  const head = `<div class="sess" style="margin-bottom:14px">${sessHead(s, { wt, mod, dayLabel: fmtLong(d.date) })}<div class="body">
${wt === "match" && s.mtNote ? `<p class="small"><b>${esc(s.mtNote)}</b></p>` : ""}${s.note ? `<p class="small">${esc(s.note)}</p>` : ""}
${ph ? `<p class="small"><b>Phase ${esc(ph.nom)} :</b> ${esc(ph.regle || "")}</p>` : ""}
${S.prog.sport ? `<p class="small muted">Semaine ${wt === "match" ? "avec" : "sans"} match. <a href="#/aujourdhui">Changer</a></p>` : ""}
${visible.some(x => x.it.ss) ? `<p class="small muted">A1 / A2 = superset : enchaîne A1 puis A2, puis repos.</p>` : ""}
${warm.length ? `<details class="faq" open style="margin:10px 0 0"><summary>Échauffement</summary><div><ul class="warmlist">${warm.map((w, i) => `<li><label><input type="checkbox" data-on="warm" data-i="${i}" ${d.w[i] ? "checked" : ""}><span>${esc(w)}</span></label></li>`).join("")}</ul></div></details>` : ""}
</div></div>`;
  const elapsed = Math.max(1, Math.round((Date.now() - (d.start || Date.now())) / 60000));
  const end = `<div class="card"><h3>Fin de séance</h3>
<div class="label">Ressenti global (1 = très facile, 10 = maximal)</div><div class="chips">${[5, 6, 7, 8, 9, 10].map(v => `<button type="button" class="chip" data-act="rpe" data-v="${v}" aria-pressed="${String(d.rpe) === String(v)}">${v}</button>`).join("")}</div>
<div class="grid2 mt"><label class="field"><span>Durée (min)</span><input type="text" inputmode="numeric" data-on="dur" value="${esc(d.dur || "")}" placeholder="${elapsed > 300 ? "" : elapsed}"></label><label class="field"><span>Date</span><input type="date" data-on="date" value="${esc(d.date)}"></label></div>
<label class="field"><span>Note</span><textarea data-on="note" placeholder="Sensations, douleur, machine prise…">${esc(d.note || "")}</textarea></label>
<button class="btn alt block big" data-act="save">Enregistrer la séance</button>
<button class="btn ghost block mt" data-act="drop">Abandonner</button></div>`;

  const html = head + visible.map(card).join("") + end;
  return {
    html, title: s.nom, back: "#/aujourdhui", backLabel: "Quitter", keepScroll: false,
    actions: {
      zoom(el) { zoom(el.src, el.alt); },
      warm(el) { d.w[el.dataset.i] = el.checked; save(); },
      set(el) { const k = el.dataset.k; d.v[k] = Object.assign({}, d.v[k], { [el.dataset.f]: el.value.trim() }); save(); },
      done(el) { d.done[el.dataset.i] = el.checked; save(); },
      nt(el) { d.nt[el.dataset.i] = el.value; save(); },
      dur(el) { d.dur = el.value; save(); },
      note(el) { d.note = el.value; save(); },
      date(el) { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { d.date = el.value; storeDraft(key, d); } },
      rpe(el) { d.rpe = el.dataset.v; storeDraft(key, d); el.parentElement.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c === el))); },
      addset(el) { const i = +el.dataset.i; d.x[i] = (d.x[i] || 0) + 1; storeDraft(key, d); redraw(i); },
      rmset(el) { const i = +el.dataset.i; const x = visible.find(v => v.i === i); if (nSets(x) <= 1) return; d.x[i] = (d.x[i] || 0) - 1; delete d.v[i + "-" + (nSets(x))]; storeDraft(key, d); redraw(i); },
      same(el) {
        const i = +el.dataset.i; const x = visible.find(v => v.i === i); const last = lastFor(d.sub[i] || x.it.e); if (!last) return;
        const n = Math.max(nSets(x), last.sets.length); d.x[i] = n - x.p.s;
        last.sets.forEach((st, j) => { d.v[i + "-" + j] = { kg: fmtNum(st.kg), reps: String(st.reps ?? "") }; });
        storeDraft(key, d); redraw(i);
      },
      swap(el) {
        const i = +el.dataset.i; const x = visible.find(v => v.i === i);
        const alts = alternatives(x.it.e, S.profil).filter(id => EXOS[id] && !EXOS[id].masque);
        sheet(`<h2>Remplacer pour aujourd'hui</h2><p class="small muted">Machine prise ou matériel absent : choisis un exercice qui travaille pareil. Ton programme ne change pas.</p>
<div class="lib">${alts.map(id => `<button class="libitem" data-pick="${esc(id)}">${thumb(E(id))}<span>${esc(E(id).n)}<small>${esc(E(id).m || "")}</small></span></button>`).join("") || `<p class="empty">Pas d'alternative pour cet exercice.</p>`}</div>
<button class="btn ghost block mt" data-close>Fermer</button>`, (sh, close) => {
          sh.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => { d.sub[i] = b.dataset.pick; storeDraft(key, d); close(); redraw(i); }));
        });
      },
      unsub(el) { delete d.sub[+el.dataset.i]; storeDraft(key, d); redraw(+el.dataset.i); },
      async drop() {
        if (!(await confirmSheet("Abandonner la séance ?", "Ce que tu as noté sera effacé.", "Abandonner", true))) return;
        dropDraft(key); go("#/aujourdhui");
      },
      async save(el) { await saveWorkout(s, d, visible, wt, ph, el); }
    },
    mount(root) {
      // Retour à la dernière position après un rechargement.
      const y = +sessionStorage.getItem("tilift-y-" + key);
      if (y) setTimeout(() => window.scrollTo(0, y), 30);
      const onScroll = debounce(() => { if (document.getElementById("ex-" + (visible[0] || {}).i)) sessionStorage.setItem("tilift-y-" + key, String(window.scrollY)); }, 300);
      window.addEventListener("scroll", onScroll, { passive: true });
      const off = () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("hashchange", off); };
      window.addEventListener("hashchange", off);
      void root;
    }
  };
  function redraw(i) {
    const x = visible.find(v => v.i === i);
    const el = document.getElementById("ex-" + i);
    if (!x || !el) return;
    el.outerHTML = card(x);
  }
}

async function saveWorkout(s, d, visible, wt, ph, btn) {
  const items = [];
  for (const { it, i, p } of visible) {
    const eid = d.sub[i] || it.e;
    const n = (d.sub[i] ? E(eid) : E(it.e, it)).n;
    if (!p.s) {
      const note = String(d.nt[i] || "").trim();
      if (d.done[i] || note) items.push({ e: eid, n, fait: !!d.done[i], note });
      continue;
    }
    const sets = [];
    const count = Math.max(1, p.s + (d.x[i] || 0));
    for (let j = 0; j < count; j++) {
      const v = d.v[i + "-" + j] || {};
      const kg = num(v.kg), reps = num(v.reps);
      if (kg != null || reps != null) sets.push({ kg: kg == null ? 0 : kg, reps: reps == null ? 0 : Math.round(reps) });
    }
    if (sets.length) items.push({ e: eid, n, sets });
  }
  if (!items.length) { toast("Note au moins une série (ou coche un bloc) avant d'enregistrer."); return; }
  btn.disabled = true;
  const before = records();
  const warmN = (s.warm || []).length;
  const doc = {
    date: d.date, key: s.key, nom: s.nom, couleur: colorOf(s), prog: S.prog.id, sem: S.prog.sport ? wt : null, phase: ph ? ph.id : null,
    ts: Date.now(), items, echauffement: warmN ? Object.values(d.w).filter(Boolean).length >= warmN : null,
    rpe: num(d.rpe), duree: num(d.dur) || Math.min(300, Math.max(1, Math.round((Date.now() - (d.start || Date.now())) / 60000))), note: String(d.note || "").trim()
  };
  const id = Data.addSeance(doc);
  S.hist = [Object.assign({ id }, doc)].concat(S.hist || []).sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.ts || 0) - (a.ts || 0));
  stat("seances"); stat("sem_" + mondayOf(d.date));
  for (const it of items) stat("ex_" + it.e);
  if (S.compte && !S.compte.bloque && (S.compte.actif || "").slice(0, 10) !== todayIso()) { Compte.touch(); S.compte.actif = new Date().toISOString(); }
  try { localStorage.removeItem(draftKey(s.key)); sessionStorage.removeItem("tilift-y-" + s.key); } catch (e) { /* rien */ }
  // Records battus
  const news = [];
  for (const it of items) {
    if (!it.sets) continue;
    const e = EXOS[it.e] || {};
    const b = bestOf(it.sets, e.bw), old = before[it.e];
    if (b && old && b.score > old.score) news.push(`${esc(it.n)} : <b class="num">${fmtNum(b.kg)} kg × ${b.reps}</b>${b.rm && !e.bw ? ` <span class="muted">(1RM estimé ${fmtNum(Math.round(b.rm * 2) / 2)} kg)</span>` : ""}`);
  }
  const off = !navigator.onLine ? `<p class="small muted">Pas de réseau : la séance est gardée sur ton téléphone et partira toute seule dès que la connexion revient.</p>` : "";
  sheet(`<h2>Séance enregistrée</h2>${off}${news.length ? `<h3 class="mt">Nouveaux records</h3><ul>${news.map(n => `<li>${n}</li>`).join("")}</ul>` : `<p>Bien joué. Prochaine étape : récupérer (sommeil, protéines).</p>`}
<div class="grid2 mt"><a class="btn ghost" href="#/progres" data-close>Mes progrès</a><a class="btn" href="#/aujourdhui" data-close>OK</a></div>`, null, () => { if (location.hash.startsWith("#/seance/")) go("#/aujourdhui"); });
}

