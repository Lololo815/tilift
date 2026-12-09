// Espace coach (administrateur) : tableau de bord, comptes, modèles, exercices, annonce, idées, accès, mon programme.
import { Auth, Data, Admin, errText, porteId } from "../store.js";
import { S, go, E, thumb } from "../core.js";
import { MODELES, OBJECTIFS, NIVEAUX, SPORTS, isoD, parseD } from "../gen.js";
import { EXOS, GROUPES, MATERIEL } from "../data/exos.js";
import { esc, ICON, toast, sheet, confirmSheet, fmtD, fmtShort } from "../ui.js";
import { colChart, mountCharts } from "../chart.js";
import { activate, allModeles } from "./onboard.js";

const TABS = [["tableau", "Tableau de bord"], ["comptes", "Comptes"], ["modeles", "Modèles"], ["exos", "Exercices"], ["annonce", "Annonce"], ["idees", "Idées"], ["acces", "Code coach"], ["moi", "Mon programme"]];

export async function coach(r) {
  const v = TABS.some(t => t[0] === r.q.v) ? r.q.v : "tableau";
  const head = `<div class="eyebrow">Espace coach</div><h1>${esc(TABS.find(t => t[0] === v)[1])}</h1>
<div class="tabs2">${TABS.map(([k, l]) => `<a class="chip" href="#/coach?v=${k}" aria-pressed="${k === v}" style="text-decoration:none;display:inline-flex;align-items:center;white-space:nowrap">${l}</a>`).join("")}</div>`;
  const F = { tableau: dash, comptes: accounts, modeles: templatesAdmin, exos: exosAdmin, annonce: announce, idees: ideas, acces: access, moi: mine }[v];
  let res;
  try { res = await F(r); } catch (e) { console.error(e); res = { html: `<div class="banner danger"><p>${esc(errText(e))}</p></div>` }; }
  return { html: head + res.html, title: "Coach", back: "#/compte", backLabel: "Compte", actions: res.actions || {}, mount: root => { mountCharts(root); if (res.mount) res.mount(root); } };
}

const bars = (rows, total) => {
  const max = Math.max(1, ...rows.map(x => x[1]));
  return `<div class="bars">${rows.map(([l, n]) => `<div class="bar"><span>${esc(l)}</span><span class="t"><i style="width:${Math.round((n / max) * 100)}%"></i></span><b>${n}</b></div>`).join("")}</div>${total ? `<p class="small muted mt">Sur ${total} compte${total > 1 ? "s" : ""}.</p>` : ""}`;
};
const weeksBack = n => {
  const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const out = []; for (let i = n - 1; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - 7 * i); out.push(isoD(x)); }
  return out;
};
const wLabel = w => { const d = parseD(w); return d.getDate() + "/" + (d.getMonth() + 1); };

async function dash() {
  const [comptes, stats] = await Promise.all([Admin.comptes(), Admin.stats()]);
  const st = Object.fromEntries(stats.map(x => [x.id, x.n || 0]));
  const now = Date.now();
  const actifs7 = comptes.filter(c => c.actif && now - Date.parse(c.actif) < 7 * 864e5).length;
  const weeks = weeksBack(12);
  const ins = weeks.map(w => { const e = parseD(w); e.setDate(e.getDate() + 7); const end = isoD(e); return { x: wLabel(w), y: comptes.filter(c => (c.date || "").slice(0, 10) >= w && (c.date || "").slice(0, 10) < end).length, long: "Semaine du " + fmtShort(w) }; });
  const ses = weeks.map(w => ({ x: wLabel(w), y: st["sem_" + w] || 0, long: "Semaine du " + fmtShort(w) }));
  const count = (k, M) => Object.entries(comptes.reduce((a, c) => { const key = c[k] || ""; if (key) a[key] = (a[key] || 0) + 1; return a; }, {})).map(([key, n]) => [(M[key] || key).split(" (")[0], n]).sort((a, b) => b[1] - a[1]);
  const top = stats.filter(x => x.id.startsWith("ex_")).map(x => [(EXOS[x.id.slice(3)] || {}).n || x.id.slice(3), x.n || 0]).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const progs = [["Proposé par Tilift", st.prog_auto || 0], ["Créé de zéro", st.prog_zero || 0]].concat(MODELES.map(m => ["Modèle · " + m.nom.split(" · ")[0], st["modele_" + m.id] || 0])).filter(x => x[1] > 0);
  const html = `<div class="grid3 mb"><div class="stat"><b>${comptes.length}</b><span>Inscrits</span></div><div class="stat"><b>${actifs7}</b><span>Actifs 7 jours</span></div><div class="stat"><b>${st.seances || 0}</b><span>Séances notées</span></div></div>
<div class="card"><h3>Inscriptions par semaine</h3>${colChart(ins, { label: "Inscriptions", xLabel: "Semaine", aria: "Inscriptions par semaine sur 12 semaines" })}</div>
<div class="card"><h3>Séances notées par semaine</h3>${colChart(ses, { label: "Séances", xLabel: "Semaine", aria: "Séances notées par semaine sur 12 semaines" })}</div>
<div class="card"><h3>Objectifs</h3>${bars(count("objectif", OBJECTIFS), comptes.length)}</div>
<div class="card"><h3>Niveaux</h3>${bars(count("niveau", NIVEAUX))}</div>
<div class="card"><h3>Sports</h3>${bars(count("sport", SPORTS))}</div>
${progs.length ? `<div class="card"><h3>Programmes choisis</h3>${bars(progs)}</div>` : ""}
${top.length ? `<div class="card"><h3>Exercices les plus notés</h3>${bars(top)}</div>` : ""}
<p class="small muted">Les séances des membres restent privées : ces chiffres viennent de compteurs anonymes.</p>`;
  return { html };
}

async function accounts() {
  const list = (await Admin.comptes()).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const row = c => {
    const me = S.user && c.id === S.user.uid;
    const st = c.supprime ? `<span class="badge rust">Supprimé</span>` : c.bloque ? `<span class="badge mus">Bloqué</span>` : "";
    return `<li data-q="${esc(((c.pseudo || "") + " " + (c.email || "")).toLowerCase())}"><div class="row between"><b>${esc(c.pseudo || "(sans pseudo)")}</b>${st}${me ? `<span class="badge olive">Toi</span>` : ""}</div>
<div class="small muted">${esc(c.email || "")}</div>
<div class="small">Inscrit le ${esc(fmtD(c.date))}${c.actif ? " · actif le " + esc(fmtD(c.actif)) : ""}${c.objectif ? " · " + esc((OBJECTIFS[c.objectif] || "").split(" (")[0]) : ""}${c.sport && c.sport !== "aucun" ? " · " + esc(SPORTS[c.sport] || c.sport) : ""}</div>
${me ? "" : `<div class="row mt">${c.supprime ? "" : `<button class="btn ghost sm" data-act="block" data-id="${esc(c.id)}" data-v="${c.bloque ? 0 : 1}">${c.bloque ? "Débloquer" : "Bloquer"}</button><button class="btn ghost sm" data-act="del" data-id="${esc(c.id)}">${ICON.trash} Supprimer</button>`}</div>`}</li>`;
  };
  const html = `<input type="search" placeholder="Rechercher un pseudo ou un email" aria-label="Rechercher un compte" data-on="q" class="mb">
<p class="small muted">${list.length} comptes. Bloquer : le membre ne peut plus rien enregistrer (réversible). Supprimer : il ne peut plus rien enregistrer ni se réinscrire avec cet email, et ses données sont effacées à sa prochaine connexion.</p>
<ul class="list card" id="cl">${list.map(row).join("") || `<li class="empty">Aucun compte.</li>`}</ul>`;
  return {
    html,
    actions: {
      q(el) { const q = el.value.trim().toLowerCase(); document.querySelectorAll("#cl > li[data-q]").forEach(li => { li.hidden = q && !li.dataset.q.includes(q); }); },
      async block(el) {
        const v = el.dataset.v === "1";
        if (v && !(await confirmSheet("Bloquer ce compte ?", "Le membre pourra encore voir ses données, mais plus rien enregistrer.", "Bloquer", true))) return;
        try { await Admin.setCompte(el.dataset.id, { bloque: v }); toast(v ? "Compte bloqué." : "Compte débloqué."); go("#/coach?v=comptes&t=" + Date.now()); } catch (e) { toast(errText(e)); }
      },
      async del(el) {
        if (!(await confirmSheet("Supprimer ce compte ?", "Le membre est bloqué tout de suite et son email ne pourra plus servir à s'inscrire. À sa prochaine connexion, il pourra télécharger ses données, puis tout sera effacé. Action définitive.", "Supprimer", true))) return;
        const c = list.find(x => x.id === el.dataset.id);
        try {
          await Admin.setCompte(el.dataset.id, { bloque: true, supprime: true });
          if (c && c.email) await Admin.ban(c.email);
          toast("Compte supprimé."); go("#/coach?v=comptes&t=" + Date.now());
        } catch (e) { toast(errText(e)); }
      }
    }
  };
}

async function templatesAdmin() {
  S.modeles = null;
  const all = await allModeles();
  if (!S.progs) S.progs = await Data.programmes();
  const html = `<p class="small muted">Les modèles apparaissent pour tous les membres dans « Voir les modèles ». Les modèles intégrés sont calculés par le générateur ; tu peux les renommer ou les masquer.</p>
${all.map(m => `<div class="card${m.masque ? " flat" : ""}"><div class="row between"><h3 style="margin:0">${esc(m.nom)}</h3>${m.masque ? `<span class="badge">Masqué</span>` : m.builtin ? `<span class="badge">Intégré</span>` : `<span class="badge olive">Le tien</span>`}</div>
<p class="small" style="margin:6px 0 10px">${esc(m.desc || "")}</p><div class="row"><a class="btn ghost sm" href="#/modele/${esc(m.id)}">Voir</a><button class="btn ghost sm" data-act="edit" data-id="${esc(m.id)}">${ICON.edit} Modifier</button>${m.builtin ? `<button class="btn ghost sm" data-act="hide" data-id="${esc(m.id)}" data-v="${m.masque ? 0 : 1}">${m.masque ? "Afficher" : "Masquer"}</button>` : `<button class="btn ghost sm" data-act="rm" data-id="${esc(m.id)}">${ICON.trash} Retirer</button>`}</div></div>`).join("")}
<div class="card tint"><h3>Publier un de mes programmes</h3><p class="small">Crée ou modifie un programme dans ton compte (Programme > Modifier), puis publie-le ici comme modèle.</p>
<label class="field"><span>Programme</span><select id="pubp">${S.progs.map(p => `<option value="${esc(p.id)}">${esc(p.nom)}</option>`).join("")}</select></label>
<button class="btn block" data-act="pub" ${S.progs.length ? "" : "disabled"}>Publier comme modèle</button></div>`;
  const save = async (id, body) => { await Admin.saveModele(id, body); S.modeles = null; go("#/coach?v=modeles&t=" + Date.now()); };
  const form = (m, onSave) => sheet(`<h2>Modèle</h2><form id="mf"><label class="field"><span>Nom</span><input name="nom" maxlength="60" required value="${esc(m.nom || "")}"></label>
<label class="field"><span>Description</span><textarea name="desc" maxlength="300">${esc(m.desc || "")}</textarea></label><div class="grid2"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn">Enregistrer</button></div></form>`, (sh, close) => {
    sh.querySelector("#mf").addEventListener("submit", async e => { e.preventDefault(); const f = e.target; try { await onSave(f.nom.value.trim(), f.desc.value.trim()); close(); toast("Modèle enregistré."); } catch (x) { toast(errText(x)); } });
  });
  return {
    html,
    actions: {
      edit(el) {
        const m = all.find(x => x.id === el.dataset.id); if (!m) return;
        form(m, (nom, desc) => save(m.id, m.builtin ? { nom, desc, masque: !!m.masque } : { nom, desc, prog: m.prog, masque: !!m.masque }));
      },
      async hide(el) { const m = all.find(x => x.id === el.dataset.id); try { await save(m.id, { nom: m.nom, desc: m.desc, masque: el.dataset.v === "1" }); } catch (e) { toast(errText(e)); } },
      async rm(el) { if (!(await confirmSheet("Retirer ce modèle ?", "Les membres qui l'utilisent gardent leur copie.", "Retirer", true))) return; try { await Admin.removeModele(el.dataset.id); S.modeles = null; go("#/coach?v=modeles&t=" + Date.now()); } catch (e) { toast(errText(e)); } },
      pub() {
        const p = S.progs.find(x => x.id === document.getElementById("pubp").value); if (!p) return;
        form({ nom: p.nom, desc: "" }, (nom, desc) => {
          const prog = JSON.parse(JSON.stringify(p)); delete prog.id; delete prog.maj; delete prog.profil; prog.source = "modele";
          return save("m" + Date.now().toString(36), { nom, desc, prog });
        });
      }
    }
  };
}

async function exosAdmin() {
  const ids = Object.keys(EXOS).sort((a, b) => EXOS[a].n.localeCompare(EXOS[b].n, "fr"));
  const html = `<input type="search" placeholder="Rechercher un exercice" aria-label="Rechercher un exercice" data-on="q" class="mb">
<button class="btn alt block mb" data-act="add">${ICON.plus} Nouvel exercice</button>
<div class="card"><div class="lib" id="xl">${ids.map(id => { const e = E(id); return `<button class="libitem" data-act="edit" data-id="${esc(id)}" data-q="${esc(e.n.toLowerCase())}">${thumb(e)}<span>${esc(e.n)}${e.masque ? " · masqué" : ""}<small>${esc(GROUPES[e.g] || e.g || "")}${e.custom ? " · ajouté par toi" : ""}</small></span></button>`; }).join("")}</div></div>`;
  const types = { poly: "Polyarticulaire", iso: "Isolation", prev: "Prévention", explo: "Explosivité", skill: "Figure", cardio: "Cardio" };
  const editForm = (id, isNew) => {
    const e = isNew ? { n: "", m: "", g: "pecs", t: "poly", eq: [], c: "", q: "" } : E(id);
    sheet(`<h2>${isNew ? "Nouvel exercice" : esc(e.n)}</h2><form id="xf">
<label class="field"><span>Nom</span><input name="n" maxlength="80" required value="${esc(e.n)}"></label>
<label class="field"><span>Consigne essentielle</span><textarea name="c" maxlength="400">${esc(e.c || "")}</textarea></label>
<label class="field"><span>Recherche vidéo (YouTube)</span><input name="q" maxlength="80" value="${esc(e.q || "")}" placeholder="ex. incline dumbbell press technique"></label>
${isNew ? `<label class="field"><span>Muscles</span><input name="m" maxlength="80" placeholder="ex. Pecs, triceps"></label>
<div class="grid2"><label class="field"><span>Groupe</span><select name="g">${Object.entries(GROUPES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></label>
<label class="field"><span>Type</span><select name="t">${Object.entries(types).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label></div>
<div class="label">Matériel nécessaire</div><div class="chips mb">${MATERIEL.salle.map(x => `<label class="chip" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" name="eq" value="${x}" style="width:18px;height:18px">${x}</label>`).join("")}</div>
<label class="check"><input type="checkbox" name="bw"> <span>Au poids du corps (la charge notée = le lest)</span></label>
<label class="check"><input type="checkbox" name="uni"> <span>Un côté après l'autre</span></label>` : `<label class="check"><input type="checkbox" name="masque" ${e.masque ? "checked" : ""}> <span>Masquer : il ne sera plus proposé (programmes déjà faits inchangés)</span></label>`}
<div class="grid2 mt"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn">Enregistrer</button></div>
${!isNew ? `<button type="button" class="linkbtn mt" data-reset>${e.custom ? "Supprimer cet exercice" : "Rétablir l'original"}</button>` : ""}</form>`, (sh, close) => {
      const f = sh.querySelector("#xf");
      f.addEventListener("submit", async ev => {
        ev.preventDefault();
        const body = { n: f.n.value.trim(), c: f.c.value.trim(), q: f.q.value.trim() };
        if (!body.n) return;
        let xid = id;
        if (isNew) {
          xid = "x" + Date.now().toString(36);
          Object.assign(body, { m: f.m.value.trim(), g: f.g.value, t: f.t.value, eq: [...f.querySelectorAll("[name=eq]:checked")].map(x => x.value), img: null, custom: true });
          if (f.bw.checked) body.bw = 1;
          if (f.uni.checked) body.uni = "bras";
          if (body.t === "cardio") body.k = "bloc";
        } else body.masque = f.masque.checked;
        try { await Admin.saveExo(xid, body); EXOS[xid] = Object.assign({}, EXOS[xid] || {}, body); close(); toast("Exercice enregistré."); go("#/coach?v=exos&t=" + Date.now()); } catch (x) { toast(errText(x)); }
      });
      const rs = sh.querySelector("[data-reset]");
      if (rs) rs.addEventListener("click", async () => {
        try { await Admin.removeExo(id); close(); toast(e.custom ? "Exercice supprimé." : "Original rétabli au prochain chargement de la page."); if (e.custom) delete EXOS[id]; go("#/coach?v=exos&t=" + Date.now()); } catch (x) { toast(errText(x)); }
      });
    });
  };
  return {
    html,
    actions: {
      q(el) { const q = el.value.trim().toLowerCase(); document.querySelectorAll("#xl > [data-q]").forEach(b => { b.hidden = q && !b.dataset.q.includes(q); }); },
      edit(el) { editForm(el.dataset.id, false); },
      add() { editForm(null, true); }
    }
  };
}

async function announce() {
  const { Public } = await import("../store.js");
  const a = (await Public.annonce()) || {};
  const html = `<form class="card" data-form="save"><p class="small muted">Message affiché en haut de l'accueil et de l'appli, pour tous.</p>
<label class="field"><span>Message</span><textarea name="texte" maxlength="280">${esc(a.texte || "")}</textarea></label>
<div class="label">Style</div><div class="seg mb" role="group"><button type="button" data-act="ton" data-v="alerte" aria-pressed="${a.ton !== "info"}">Moutarde</button><button type="button" data-act="ton" data-v="info" aria-pressed="${a.ton === "info"}">Discret</button></div>
<label class="check"><input type="checkbox" name="actif" ${a.actif ? "checked" : ""}> <span>Afficher l'annonce</span></label>
<button class="btn block mt">Enregistrer</button></form>`;
  let ton = a.ton === "info" ? "info" : "alerte";
  return {
    html,
    actions: {
      ton(el) { ton = el.dataset.v; el.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); },
      async save(f) {
        const body = { texte: f.texte.value.trim(), actif: f.actif.checked && !!f.texte.value.trim(), ton };
        try { await Admin.setAnnonce(body); S.annonce = body; toast(body.actif ? "Annonce en ligne." : "Annonce enregistrée (masquée)."); } catch (e) { toast(errText(e)); }
      }
    }
  };
}

async function ideas() {
  const list = await Admin.idees();
  const T = { idee: "Idée", bug: "Problème", question: "Question" };
  const html = list.length ? `<ul class="list card">${list.map(i => `<li><div class="row between"><b>${esc(i.pseudo || "Anonyme")}</b><span class="badge">${esc(T[i.type] || i.type || "")}</span></div><div class="small muted">${esc(fmtD(i.date))}</div><p style="margin:6px 0;white-space:pre-wrap">${esc(i.texte || "")}</p><button class="btn ghost sm" data-act="done" data-id="${esc(i.id)}">${ICON.check} Traité</button></li>`).join("")}</ul>` : `<p class="empty">Aucun message pour l'instant.</p>`;
  return {
    html,
    actions: { async done(el) { try { await Admin.removeIdee(el.dataset.id); el.closest("li").remove(); toast("Message retiré."); } catch (e) { toast(errText(e)); } } }
  };
}

async function access() {
  const portes = await Admin.portes().catch(() => []);
  const html = `<div class="card"><p>Ton <b>code coach</b> te connecte directement depuis le bouton « Accès coach » en bas de l'accueil. Ce code devient aussi <b>le mot de passe de ton compte</b>, et il n'est écrit nulle part dans le site.</p>
<p class="small">${portes.length ? "Code actif depuis le " + esc(fmtD(portes.sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0].date)) + "." : "Aucun code pour l'instant."}</p></div>
<form class="card" data-form="set" autocomplete="off"><h3>${portes.length ? "Changer de code" : "Créer mon code"}</h3>
<label class="field"><span>Mot de passe actuel</span><input type="password" name="old" autocomplete="current-password" required></label>
<label class="field"><span>Nouveau code</span><input type="password" name="code" autocomplete="new-password" required><span class="hint">10 caractères minimum, avec des lettres et des chiffres. Évite ta date de naissance ou ton prénom.</span></label>
<label class="field"><span>Confirme le code</span><input type="password" name="code2" autocomplete="new-password" required></label>
<p class="err" id="err" hidden></p><button class="btn block">Enregistrer le code</button></form>
<p class="small muted">Si tu changes ton mot de passe ailleurs (« Mot de passe oublié » ou page Compte), reviens ici refaire ton code.</p>`;
  return {
    html,
    actions: {
      async set(f) {
        const err = f.querySelector("#err"), b = f.querySelector("button.btn");
        const code = f.code.value;
        const fail = t => { err.textContent = t; err.hidden = false; b.disabled = false; b.textContent = "Enregistrer le code"; };
        if (code.length < 10 || !/[a-z]/i.test(code) || !/\d/.test(code)) return fail("Le code doit faire 10 caractères minimum, avec des lettres et des chiffres.");
        if (code !== f.code2.value) return fail("Les deux codes ne sont pas identiques.");
        b.disabled = true; err.hidden = true; b.textContent = "Enregistrement…";
        try {
          await Auth.changePassword(f.old.value, code);
          const id = await porteId(code);
          await Admin.setPorte(id, S.user.email);
          const old = await Admin.portes();
          for (const p of old) if (p.id !== id) await Admin.removePorte(p.id);
          f.reset(); b.disabled = false; b.textContent = "Enregistrer le code";
          toast("Code coach enregistré. C'est aussi ton nouveau mot de passe.");
          go("#/coach?v=acces&t=" + Date.now());
        } catch (e) { fail(errText(e)); }
      }
    }
  };
}

async function mine() {
  if (!S.progs) S.progs = await Data.programmes();
  const html = `<div class="card"><h3>Installer mon programme</h3><p class="small">Choisis le fichier de ton programme personnel (.json). Il reste privé : il n'existe que dans ton compte, personne d'autre ne le voit. Si tu le réinstalles, ta date de 1er match est gardée.</p>
<label class="btn block" style="cursor:pointer">${ICON.upload} Choisir le fichier du programme<input type="file" accept="application/json,.json" data-on="pfile" hidden></label><p id="pres" class="small"></p></div>
<div class="card"><h3>Importer l'ancien carnet</h3><p class="small">Le fichier de sauvegarde téléchargé depuis l'ancien carnet (onglet Historique) : séances, suivi du poids et types de semaine. Tu peux le réimporter sans créer de doublons.</p>
<label class="btn ghost block" style="cursor:pointer">${ICON.upload} Choisir le fichier<input type="file" accept="application/json,.json" data-on="file" hidden></label><p id="impres" class="small"></p></div>`;
  return {
    html,
    actions: {
      pfile(el) {
        const file = el.files && el.files[0]; if (!file) return;
        const out = document.getElementById("pres");
        const rd = new FileReader();
        rd.onload = async () => {
          let d; try { d = JSON.parse(rd.result); } catch (e) { out.textContent = "Fichier illisible."; return; }
          const prog = d && d.app === "tilift-programme" && d.programme;
          if (!prog || !Array.isArray(prog.seances) || !prog.seances.length || !prog.seances.every(s => s && Array.isArray(s.items))) { out.textContent = "Ce fichier n'est pas un programme Tilift."; return; }
          const id = /^[a-z0-9-]{2,40}$/i.test(prog.id || "") ? prog.id : "p" + Date.now().toString(36);
          const old = S.progs.find(p => p.id === id);
          if (old && old.premierMatch) prog.premierMatch = old.premierMatch;
          prog.id = id;
          await activate(prog, null);
          S.flash = "Ton programme est installé et actif."; go("#/programme");
        };
        rd.readAsText(file);
      },
      file(el) {
        const file = el.files && el.files[0]; if (!file) return;
        const out = document.getElementById("impres");
        const rd = new FileReader();
        rd.onload = async () => {
          let d; try { d = JSON.parse(rd.result); } catch (e) { out.textContent = "Fichier illisible."; return; }
          if (!d || d.app !== "carnet-muscu") { out.textContent = "Ce fichier n'est pas une sauvegarde de l'ancien carnet."; return; }
          const KC = { PUSH: "#b5452b", JAMBES: "#55772f", PULL: "#3d6584", HAUT: "#7a4d77" };
          const ses = (Array.isArray(d.seances) ? d.seances : []).filter(s => s && /^\d{4}-\d{2}-\d{2}$/.test(s.date || "")).map(s => ({
            id: "imp_" + s.date + "_" + (s.key || "x") + "_" + String(s.ts || s.id || "").replace(/[^a-z0-9]/gi, "").slice(-8),
            body: { date: s.date, key: s.key || "", nom: s.name || s.key || "Séance", couleur: KC[s.key] || "#4d5a28", prog: "tilou-v3", sem: s.sem || null, phase: s.phase || null, ts: s.ts || Date.parse(s.date), items: (s.items || []).map(it => Object.assign({ e: it.e, n: it.n || "" }, it.sets ? { sets: it.sets.map(x => ({ kg: Number(x.kg) || 0, reps: Number(x.reps) || 0 })) } : { fait: !!it.fait, note: it.note || "" })), echauffement: s.echauffement == null ? null : !!s.echauffement, rpe: s.rpe ?? null, duree: s.duree ?? null, note: s.note || "", importe: true }
          }));
          const mes = (Array.isArray(d.suivi) ? d.suivi : []).filter(m => m && /^\d{4}-\d{2}-\d{2}$/.test(m.date || "")).map(m => {
            const o = { date: m.date };
            for (const k of ["poids", "taille", "courb", "genou", "sommeil"]) if (m[k] != null && m[k] !== "") o[k] = Number(m[k]);
            if (m.note) o.note = String(m.note);
            return o;
          });
          out.textContent = "Import en cours…";
          try {
            const n = await Data.importBatch(ses, mes, (k, tot) => { out.textContent = `Import en cours… ${k} / ${tot}`; });
            if (d.cfg && d.cfg.weeks && typeof d.cfg.weeks === "object") {
              const sem = Object.assign({}, d.cfg.weeks, (S.profil && S.profil.semaines) || {});
              S.profil = Object.assign({}, S.profil || {}, { semaines: sem }); Data.setProfil({ semaines: sem });
            }
            if (d.cfg && /^\d{4}-\d{2}-\d{2}$/.test(d.cfg.premierMatch || "") && S.prog && S.prog.id === "tilou-v3") { S.prog.premierMatch = d.cfg.premierMatch; Data.saveProgramme(S.prog); }
            S.hist = null; S.mesures = null;
            out.textContent = `Import terminé : ${ses.length} séance(s) et ${mes.length} mesure(s) (${n} éléments).`;
          } catch (e) { out.textContent = errText(e); }
        };
        rd.readAsText(file);
      }
    }
  };
}
