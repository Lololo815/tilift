// Compte : profil, données, idées, mot de passe, suppression.
import { Auth, Data, Admin, sendIdee, errText } from "../store.js";
import { S, go } from "../core.js";
import { OBJECTIFS, NIVEAUX, SPORTS, MATS, PRIOS, JC } from "../gen.js";
import { BLESSURES } from "../data/exos.js";
import { esc, ICON, toast, sheet, confirmSheet, download } from "../ui.js";

const pwInput = (name, label, auto) => `<label class="field"><span>${label}</span><input type="password" name="${name}" autocomplete="${auto}" required></label>`;

export async function account() {
  const u = S.user, p = S.profil || {};
  const lc = t => (t || "").charAt(0).toLowerCase() + (t || "").slice(1);
  const rows = p.onboarded ? [
    ["Objectif", (OBJECTIFS[p.objectif] || "").split(" (")[0]],
    ["Niveau", (NIVEAUX[p.niveau] || "").split(" (")[0]],
    ["Jours", (p.jours || []).map(d => JC[d]).join(", ")],
    ["Séances", (p.duree || "") + " min max"],
    ["Matériel", MATS[p.materiel] || ""],
    ["Sport", p.sport && p.sport !== "aucun" ? SPORTS[p.sport] + (p.match != null ? " · match le " + lc(["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"][p.match]) : "") : "Aucun"],
    ["Priorités", (p.priorites || []).map(x => PRIOS[x]).join(", ") || "Aucune"],
    ["Blessures", (p.blessures || []).map(x => BLESSURES[x]).join(", ") || "Aucune"]
  ] : [];
  let h = `<div class="eyebrow">Mon compte</div><h1>${esc(p.pseudo || "Mon compte")}</h1>
<p class="muted">${esc(u.email)}${u.emailVerified ? " · email confirmé" : ""}</p>
${!u.emailVerified ? `<div class="banner info"><p>Ton email n'est pas encore confirmé. Le lien est dans l'email reçu à l'inscription (regarde dans les spams). <button class="linkbtn" data-act="verify">Renvoyer l'email</button> · <button class="linkbtn" data-act="reload">J'ai confirmé</button></p></div>` : ""}
${S.admin ? `<a class="btn mus block mb" href="#/coach">${ICON.coach} Espace coach</a>` : ""}
${S.adminUid === null ? `<div class="card tint"><h3>Administrateur du site</h3><p class="small">Personne ne gère encore Tilift. Le premier compte qui clique devient administrateur, pour toujours : à faire par le créateur du site, juste après la mise en ligne.</p><button class="btn mus block" data-act="claim">${ICON.coach} Devenir administrateur</button></div>` : ""}`;
  if (rows.length) h += `<div class="card"><h3>Mon profil</h3><dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
<div class="row mt"><a class="btn sm" href="#/questionnaire">Modifier mes réponses</a><a class="btn ghost sm" href="#/programmes">Mes programmes</a></div>
${(p.blessures || []).length ? `<p class="small mt"><button class="linkbtn" data-act="sante">Effacer mes informations de santé</button></p>` : ""}</div>`;
  h += `<form class="card" data-form="idee"><h3>Boîte à idées</h3><p class="small muted">Une idée, un bug, une question : ton message arrive directement à l'administrateur.</p>
<div class="seg mb" role="group" aria-label="Type de message"><button type="button" data-act="itype" data-v="idee" aria-pressed="true">Idée</button><button type="button" data-act="itype" data-v="bug" aria-pressed="false">Problème</button><button type="button" data-act="itype" data-v="question" aria-pressed="false">Question</button></div>
<label class="field"><span>Message</span><textarea name="texte" maxlength="2000" required></textarea></label><button class="btn block">Envoyer</button></form>
<div class="card"><h3>Mes données</h3><p class="small">Tout ce que Tilift garde sur toi, dans un fichier : profil, programmes, séances, mesures.</p><button class="btn ghost block" data-act="export">${ICON.download} Télécharger mes données</button></div>
<form class="card" data-form="pw"><h3>Mot de passe</h3>${pwInput("old", "Mot de passe actuel", "current-password")}${pwInput("nw", "Nouveau mot de passe", "new-password")}<p class="err" id="pwerr" hidden></p><button class="btn ghost block">Changer le mot de passe</button>${S.admin ? `<p class="small muted mt">Attention coach : ton code d'accès coach est ton mot de passe. Après un changement ici, refais ton code dans l'espace coach.</p>` : ""}</form>
<button class="btn block mb" data-act="out">Se déconnecter</button>
<div class="card flat"><h3>Supprimer mon compte</h3><p class="small">Efface ton compte et toutes tes données, définitivement.</p><button class="btn danger block" data-act="del">${ICON.trash} Supprimer mon compte</button></div>
<p class="center small"><a href="#/confidentialite">Confidentialité</a> · <a href="#/mentions">Mentions légales</a></p>`;
  let itype = "idee";
  return {
    html: h, title: "Compte",
    actions: {
      async claim(el) {
        if (!(await confirmSheet("Devenir administrateur ?", "Ce compte gérera Tilift (comptes, modèles, annonce). Ce choix est définitif.", "Oui, c'est moi"))) return;
        el.disabled = true;
        try { await Admin.claim(); S.adminUid = S.user.uid; S.admin = true; S.flash = "Tu es l'administrateur de Tilift."; go("#/coach?v=acces"); }
        catch (e) { toast(errText(e)); el.disabled = false; }
      },
      async verify() { try { await Auth.resendVerification(); toast("Email envoyé."); } catch (e) { toast(errText(e)); } },
      async reload() { try { await Auth.reload(); S.user = Auth.current(); window.dispatchEvent(new Event("tilift:render")); toast(S.user.emailVerified ? "Email confirmé, merci." : "Pas encore confirmé."); } catch (e) { toast(errText(e)); } },
      async sante() {
        if (!(await confirmSheet("Effacer tes informations de santé ?", "Tes blessures seront effacées. Ton programme actuel ne change pas : pense à vérifier les exercices concernés.", "Effacer"))) return;
        S.profil.blessures = []; S.profil.consentSante = null; Data.setProfil({ blessures: [], consentSante: null }); toast("Informations de santé effacées."); go("#/compte");
      },
      itype(el) { itype = el.dataset.v; el.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); },
      async idee(f) {
        const t = f.texte.value.trim(); if (t.length < 3) { toast("Écris quelques mots."); return; }
        const b = f.querySelector("button.btn"); b.disabled = true;
        try { await sendIdee(itype, t.slice(0, 2000), p.pseudo, location.hash); f.reset(); toast("Merci, message envoyé."); } catch (e) { toast(errText(e)); }
        b.disabled = false;
      },
      async export(el) {
        el.disabled = true;
        try { download("tilift-" + new Date().toISOString().slice(0, 10) + ".json", await Data.exportAll()); toast("Fichier téléchargé."); } catch (e) { toast(errText(e)); }
        el.disabled = false;
      },
      async pw(f) {
        const err = f.querySelector("#pwerr"), b = f.querySelector("button.btn");
        if (f.nw.value.length < 8) { err.textContent = "Nouveau mot de passe : 8 caractères minimum."; err.hidden = false; return; }
        b.disabled = true; err.hidden = true;
        try { await Auth.changePassword(f.old.value, f.nw.value); f.reset(); toast("Mot de passe changé."); } catch (e) { err.textContent = errText(e); err.hidden = false; }
        b.disabled = false;
      },
      async out() { await Auth.signOut(); S.flash = "Tu es déconnecté."; go("#/"); },
      del() {
        sheet(`<h2>Supprimer mon compte</h2><p>Ton compte, tes programmes, tes séances et tes mesures seront effacés <b>définitivement</b>. Pense à télécharger tes données avant si tu veux les garder.</p>
<form id="delf">${pwInput("pw", "Mot de passe", "current-password")}<p class="err" hidden></p><div class="grid2"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn danger">Supprimer</button></div></form>`, (sh, close) => {
          const f = sh.querySelector("#delf");
          f.addEventListener("submit", async e => {
            e.preventDefault();
            const err = f.querySelector(".err"), b = f.querySelector(".btn.danger");
            b.disabled = true; err.hidden = true;
            try { await Auth.deleteAccount(f.pw.value); close(); S.flash = "Ton compte a été supprimé."; go("#/"); }
            catch (x) { err.textContent = errText(x); err.hidden = false; b.disabled = false; }
          });
        });
      }
    }
  };
}

// Compte supprimé par l'administrateur : on propose l'export, puis on efface tout.
export async function deletedView() {
  const html = `<h1>Compte supprimé</h1><div class="card"><p>L'administrateur de Tilift a supprimé ton compte. Tu peux encore télécharger tes données, puis elles seront effacées.</p>
<button class="btn ghost block" data-act="export">${ICON.download} Télécharger mes données</button>
<button class="btn danger block mt" data-act="wipe">Effacer mes données et me déconnecter</button></div>`;
  return {
    html, title: "Compte supprimé", tab: false, noAnn: true,
    actions: {
      async export() { try { download("tilift-" + new Date().toISOString().slice(0, 10) + ".json", await Data.exportAll()); } catch (e) { toast(errText(e)); } },
      async wipe(el) {
        el.disabled = true;
        try { await Data.wipe(); } catch (e) { /* déjà effacé */ }
        try { await Auth.deleteAccount(); } catch (e) { /* connexion trop ancienne : le compte reste bloqué et vide */ }
        try { await Auth.signOut(); } catch (e) { /* rien */ }
        S.deleted = false; S.flash = "Données effacées."; go("#/");
      }
    }
  };
}
