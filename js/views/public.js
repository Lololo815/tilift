// Pages publiques : accueil, inscription, connexion, accès coach, pages légales.
import { Auth, Compte, Public, READY, errText, porteId } from "../store.js";
import { S, go, sessHead, exList } from "../core.js";
import { MODELES, modeleProgram } from "../gen.js";
import { EXOS } from "../data/exos.js";
import { esc, LOGO, SUN } from "../ui.js";

const pwField = (name, label, auto, hint) => `<label class="field"><span>${label}</span><div class="pw"><input type="password" name="${name}" autocomplete="${auto}" required minlength="${name === "code" ? 1 : 8}"><button type="button" data-act="pw" aria-label="Afficher le mot de passe">Voir</button></div>${hint ? `<span class="hint">${hint}</span>` : ""}</label>`;
const pwAct = { pw: el => { const i = el.parentElement.querySelector("input"); const show = i.type === "password"; i.type = show ? "text" : "password"; el.textContent = show ? "Cacher" : "Voir"; } };

function footer() {
  return `<footer class="foot"><div class="wrap"><div class="row between"><a class="logo" href="#/">${LOGO}<span>TILIFT</span></a><a class="coach-link" href="#/acces-coach">Accès coach</a></div>
<div class="row mt"><a href="#/mentions">Mentions légales</a><a href="#/confidentialite">Confidentialité</a></div>
<p class="small muted mt">Photos d'exercices : base libre free-exercise-db. Les conseils de Tilift ne remplacent pas un avis médical.</p></div></footer>`;
}

const FAQ = [
  ["C'est vraiment gratuit ?", "Oui. Pas d'abonnement, pas de pub, pas de revente de données."],
  ["Comment le programme est-il créé ?", "Avec des règles de coach tirées des études en musculation : 10 à 20 séries par muscle et par semaine selon ton niveau, chaque muscle 2 fois par semaine quand c'est possible, les gros exercices à 1-2 répétitions de l'échec. Pas d'intelligence artificielle : le même profil donne toujours le même programme."],
  ["Je peux le modifier ?", "Tout : remplacer un exercice (Tilift te propose ceux qui travaillent pareil), changer les séries, les jours, les couleurs, ajouter une séance. Tu peux aussi prendre un modèle prêt ou partir de zéro."],
  ["Je fais du foot (ou un autre sport collectif) : c'est adapté ?", "Oui. Les jambes sont placées loin du match et de l'entraînement du club, avec du travail de vitesse et de prévention des blessures (ischios, adducteurs). Chaque semaine, tu choisis « avec match » ou « sans match » : les jambes et la veille du match s'allègent toutes seules."],
  ["Je débute / je m'entraîne à la maison ?", "Le programme s'adapte au niveau et au matériel : full body pour débuter, haltères à la maison, poids du corps avec ou sans barre de traction."],
  ["J'ai une douleur ou une blessure", "Tilift écarte les exercices les plus à risque pour la zone que tu indiques. Ça ne remplace pas un médecin ou un kiné : en cas de douleur, demande leur avis."],
  ["Où sont mes données ?", "Dans ton compte, chez Google Firebase. Personne d'autre que toi ne voit tes séances, pas même l'administrateur. Tu peux tout exporter ou tout supprimer quand tu veux, depuis ton compte."]
];

export async function home() {
  const m = MODELES.find(x => x.id === "haut-bas4");
  const demo = modeleProgram(m).seances[0];
  // Aperçu : les 5 premiers exercices qui ont des photos.
  const withPics = demo.items.filter(it => EXOS[it.e] && EXOS[it.e].img);
  demo.items = (withPics.length >= 4 ? withPics : demo.items).slice(0, 5);
  const ann = S.annonce && S.annonce.actif && S.annonce.texte ? `<div class="wrap" style="padding-top:18px"><div class="banner ${S.annonce.ton === "info" ? "info" : ""}"><p>${esc(S.annonce.texte)}</p></div></div>` : "";
  const closed = !READY ? `<div class="banner" style="margin-top:18px"><p>Le site ouvre très bientôt : les inscriptions ne sont pas encore ouvertes.</p></div>` : "";
  const html = `<header class="top"><div class="wrap"><a class="logo" href="#/">${LOGO}<span>TILIFT</span></a><div class="act"><a class="btn ghost sm" href="#/connexion">Se connecter</a></div></div></header>
<section class="hero"><div class="stripes"></div>${SUN}<div class="wrap">
<span class="tag80">Gratuit · Sans pub</span>
<h1>Ton programme de muscu, <em>taillé pour toi.</em></h1>
<p class="lead">Réponds à 12 questions : Tilift te propose un programme complet, avec les bons exercices, les séries, les repos et les échauffements. Pendant la séance, tu notes tes charges et tu vois tes progrès.</p>
${closed}
<div class="ctas"><a class="btn alt big" href="#/inscription">Créer mon programme</a><a class="btn ghost" href="#/connexion">J'ai déjà un compte</a></div>
</div></section>
${ann}
<section class="section"><div class="wrap"><div class="eyebrow">Aperçu</div><h2>Une séance, sur ton téléphone</h2>
<div class="phone"><div class="notch"></div><div class="screen"><div style="padding:12px"><div class="sess mini">${sessHead(demo, { dayLabel: "Lundi" })}<div class="body">${exList(demo, "libre", null)}</div></div></div></div></div>
</div></section>
<section class="section"><div class="wrap"><div class="eyebrow">Comment ça marche</div><h2>En 3 étapes</h2>
<div class="steps"><div class="step"><div><h3>Crée ton compte</h3><p>Un email et un mot de passe, rien d'autre.</p></div></div>
<div class="step"><div><h3>Réponds aux questions</h3><p>Objectif, niveau, jours libres, matériel, sport, blessures : 2 minutes.</p></div></div>
<div class="step"><div><h3>Entraîne-toi et progresse</h3><p>Note tes charges pendant la séance. Tilift garde ton historique, tes records et tes courbes.</p></div></div></div>
</div></section>
<section class="section"><div class="wrap"><div class="eyebrow">Ce que tu as</div><h2>Tout pour progresser</h2>
<div class="feats">
<div class="feat"><b>Pensé pour les sportifs</b><span>Foot, rugby, basket, hand : jambes loin du match, semaines avec ou sans match.</span></div>
<div class="feat"><b>Photos et consignes</b><span>Chaque exercice avec ses photos, la consigne clé et une vidéo.</span></div>
<div class="feat"><b>100 % modifiable</b><span>Change un exercice, les séries, les jours, les couleurs. Ou pars de zéro.</span></div>
<div class="feat"><b>Basé sur les études</b><span>Volume, proximité de l'échec, repos : des règles issues de la recherche.</span></div>
<div class="feat"><b>Ton suivi</b><span>Historique, records, courbes de force, poids et mensurations.</span></div>
<div class="feat"><b>Conseils</b><span>Nutrition et récupération adaptées à ton objectif.</span></div>
</div></div></section>
<section class="section"><div class="wrap"><div class="eyebrow">Questions</div><h2>FAQ</h2>
${FAQ.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><div><p>${esc(a)}</p></div></details>`).join("")}
<div class="center mt2"><a class="btn alt big" href="#/inscription">Créer mon programme</a></div>
</div></section>
${footer()}`;
  return { bare: true, html, title: "Ton programme de muscu" };
}

export async function signup() {
  const html = `<h1>Créer mon compte</h1><p class="muted">Ensuite, 12 questions pour construire ton programme.</p>
${!READY ? `<div class="banner"><p>Les inscriptions ouvrent très bientôt.</p></div>` : ""}
<form class="card" data-form="go" novalidate>
<label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" inputmode="email" required></label>
${pwField("pw", "Mot de passe", "new-password", "8 caractères minimum.")}
<label class="check"><input type="checkbox" name="age"> <span>J'ai 15 ans ou plus.</span></label>
<label class="check"><input type="checkbox" name="rgpd"> <span>J'ai lu la <a href="#/confidentialite" target="_blank" rel="noopener">politique de confidentialité</a>.</span></label>
<p class="err" id="err"${S.authMsg ? "" : " hidden"}>${esc(S.authMsg || "")}</p>
<button class="btn alt block big mt" ${READY ? "" : "disabled"}>Créer mon compte</button>
</form>
<p class="center">Déjà un compte ? <a href="#/connexion">Se connecter</a></p>`;
  return {
    html, title: "Créer mon compte", back: "#/", tab: false, mount() { S.authMsg = ""; },
    actions: Object.assign({}, pwAct, {
      async go(f) {
        const err = f.querySelector("#err"), b = f.querySelector("button.btn");
        const email = f.email.value.trim(), pw = f.pw.value;
        const fail = t => { err.textContent = t; err.hidden = false; b.disabled = false; };
        if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Entre une adresse email valide.");
        if (pw.length < 8) return fail("Mot de passe trop court : 8 caractères minimum.");
        if (!f.age.checked) return fail("Tilift est réservé aux 15 ans et plus.");
        if (!f.rgpd.checked) return fail("Coche la case de la politique de confidentialité pour continuer.");
        b.disabled = true; err.hidden = true;
        S.hold = true; // pas de redirection automatique pendant l'inscription
        try {
          await Auth.signUp(email, pw);
          try { await Compte.create({}); } catch (e) {
            // Email exclu par l'administrateur : on retire le compte qui vient d'être créé.
            if (e && e.code === "permission-denied") {
              S.authMsg = "Cette adresse email ne peut plus créer de compte sur Tilift.";
              try { await Auth.deleteAccount(); } catch (x) { await Auth.signOut().catch(() => {}); }
              S.hold = false;
              return fail(S.authMsg);
            }
          }
          S.hold = false;
          S.flash = "Compte créé. Un email de confirmation t'a été envoyé.";
          go("#/questionnaire");
        } catch (e) { S.hold = false; fail(errText(e)); }
      }
    })
  };
}

export async function login(r) {
  const html = `<h1>Se connecter</h1>
<form class="card" data-form="go" novalidate>
<label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" inputmode="email" required></label>
${pwField("pw", "Mot de passe", "current-password")}
<p class="err" id="err" hidden></p>
<button class="btn block big" ${READY ? "" : "disabled"}>Se connecter</button>
<p class="center mt"><a href="#/mot-de-passe">Mot de passe oublié ?</a></p>
</form>
<p class="center">Pas encore de compte ? <a href="#/inscription">Créer mon programme</a></p>`;
  return {
    html, title: "Se connecter", back: "#/", tab: false,
    actions: Object.assign({}, pwAct, {
      async go(f) {
        const err = f.querySelector("#err"), b = f.querySelector("button.btn");
        b.disabled = true; err.hidden = true;
        S.hold = true;
        try {
          await Auth.signIn(f.email.value.trim(), f.pw.value);
          S.hold = false;
          const suite = r.q.suite && /^[a-z/-]+$/i.test(r.q.suite) ? "#/" + r.q.suite : "#/aujourdhui";
          go(suite);
        } catch (e) { S.hold = false; err.textContent = errText(e); err.hidden = false; b.disabled = false; }
      }
    })
  };
}

export async function reset() {
  const html = `<h1>Mot de passe oublié</h1><p class="muted">Entre ton email : tu vas recevoir un lien pour choisir un nouveau mot de passe.</p>
<form class="card" data-form="go" novalidate>
<label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" inputmode="email" required value="${esc(S.user ? S.user.email : "")}"></label>
<p class="err" id="err" hidden></p><p class="ok" id="ok" hidden></p>
<button class="btn block" ${READY ? "" : "disabled"}>Envoyer le lien</button></form>`;
  return {
    html, title: "Mot de passe oublié", back: S.user ? "#/compte" : "#/connexion", tab: false,
    actions: {
      async go(f) {
        const err = f.querySelector("#err"), ok = f.querySelector("#ok"), b = f.querySelector("button");
        const email = f.email.value.trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = "Entre une adresse email valide."; err.hidden = false; return; }
        b.disabled = true; err.hidden = true;
        try { await Auth.reset(email); } catch (e) { if (e && e.code !== "auth/user-not-found") { err.textContent = errText(e); err.hidden = false; b.disabled = false; return; } }
        ok.textContent = "C'est envoyé. Si un compte existe avec cet email, le lien arrive dans quelques minutes (regarde aussi dans les spams).";
        ok.hidden = false;
      }
    }
  };
}

let coachFails = 0;
export async function coachAccess() {
  if (S.admin) { go("#/coach"); return null; }
  const html = `<h1>Accès coach</h1>
<form class="card" data-form="go" novalidate autocomplete="off">
${pwField("code", "Code", "current-password")}
<p class="err" id="err" hidden></p>
<button class="btn block" ${READY ? "" : "disabled"}>Entrer</button></form>`;
  return {
    html, title: "Accès coach", back: "#/", tab: false,
    actions: Object.assign({}, pwAct, {
      async go(f) {
        const err = f.querySelector("#err"), b = f.querySelector("button.btn");
        const code = f.code.value;
        if (!code) return;
        b.disabled = true; err.hidden = true; b.textContent = "Vérification…";
        const fail = async () => {
          coachFails++;
          await new Promise(r => setTimeout(r, Math.min(15000, 1200 * coachFails)));
          err.textContent = "Code incorrect."; err.hidden = false; b.disabled = false; b.textContent = "Entrer";
        };
        try {
          const id = await porteId(code);
          const p = await Public.porte(id);
          if (!p || !p.e) return fail();
          if (S.user && S.user.email !== p.e) await Auth.signOut();
          await Auth.signIn(p.e, code);
          coachFails = 0;
          S.flash = "Bienvenue coach.";
          setTimeout(() => go("#/coach"), 300);
        } catch (e) {
          if (e && e.code === "auth/too-many-requests") { err.textContent = errText(e); err.hidden = false; b.disabled = false; b.textContent = "Entrer"; return; }
          return fail();
        }
      }
    })
  };
}

export async function notFound() {
  return { html: `<div class="card"><h2>Page introuvable</h2><p>Ce lien ne mène nulle part.</p><a class="btn" href="#/">Retour à l'accueil</a></div>`, title: "Page introuvable" };
}

export async function privacy() {
  const html = `<div class="legal"><h1>Confidentialité</h1><p class="muted">Dernière mise à jour : 9 décembre 2026.</p>
<p>Tilift est un site personnel et gratuit d'aide à l'entraînement. Cette page explique quelles données sont utilisées, pourquoi, et comment garder la main dessus.</p>
<h2>Ce qui est enregistré</h2>
<ul>
<li><b>Ton compte</b> : ton email et ton mot de passe. Le mot de passe est géré par Google Firebase Authentication : personne ne peut le lire, pas même l'administrateur.</li>
<li><b>Tes réponses au questionnaire</b> : pseudo, âge, sexe, taille, poids, objectif, niveau, jours disponibles, durée des séances, matériel, sport pratiqué, muscles prioritaires.</li>
<li><b>Tes blessures ou douleurs</b>, seulement si tu en indiques et si tu acceptes qu'elles soient enregistrées. Ce sont des données de santé : elles servent uniquement à écarter des exercices déconseillés.</li>
<li><b>Ton entraînement</b> : tes programmes, tes séances (charges, répétitions, notes), tes mesures (poids, tours de taille, de bras…).</li>
<li><b>Tes messages</b> envoyés depuis la boîte à idées.</li>
</ul>
<h2>Pourquoi</h2>
<p>Uniquement pour faire fonctionner Tilift : créer ton programme, garder ton historique et te montrer tes progrès. Pas de publicité, pas de revente, pas de pistage. Les données de santé reposent sur ton consentement, que tu peux retirer en effaçant tes blessures dans ton compte. Le reste est nécessaire au service que tu demandes en créant ton compte.</p>
<h2>Qui y a accès</h2>
<ul>
<li><b>Toi seul</b> pour ton programme, tes séances, tes mesures et tes réponses au questionnaire.</li>
<li><b>L'administrateur du site</b> voit seulement la liste des comptes : pseudo, email, date d'inscription, date de dernière activité, objectif, niveau et sport. Il peut bloquer ou supprimer un compte. Il ne voit ni tes séances, ni tes mesures, ni tes blessures. Il lit les messages de la boîte à idées.</li>
<li><b>Les statistiques</b> du site sont des compteurs anonymes (nombre de séances enregistrées, exercices les plus utilisés).</li>
</ul>
<h2>Où</h2>
<p>Les données sont enregistrées dans Google Firebase (Google Ireland Limited). Le site est hébergé par Vercel Inc., qui reçoit l'adresse IP des visiteurs pour afficher les pages. Ces deux prestataires peuvent traiter des données aux États-Unis, dans le cadre du Data Privacy Framework UE-États-Unis et des clauses contractuelles types de la Commission européenne.</p>
<h2>Combien de temps</h2>
<p>Tant que ton compte existe. Quand tu supprimes ton compte, tout est effacé immédiatement (programmes, séances, mesures, messages). Si l'administrateur supprime ton compte (par exemple en cas d'abus), tu ne peux plus rien enregistrer et tes données sont effacées à ta prochaine connexion, après t'avoir proposé de les télécharger. Ton adresse email est alors gardée dans une liste d'exclusion, seulement pour empêcher une nouvelle inscription avec cette adresse.</p>
<h2>Tes droits</h2>
<p>Depuis ton compte, tu peux à tout moment : corriger tes réponses, <b>télécharger toutes tes données</b> (fichier JSON), et <b>supprimer ton compte</b> avec toutes tes données. Pour toute autre demande, écris depuis la boîte à idées de ton compte. Tu peux aussi saisir la CNIL (cnil.fr).</p>
<h2>Cookies</h2>
<p>Aucun cookie de publicité ni de mesure d'audience. Le navigateur garde seulement ce qui sert à rester connecté et à utiliser l'appli hors ligne : c'est indispensable au service, donc sans bandeau de consentement.</p>
<h2>Âge</h2>
<p>Tilift est réservé aux personnes de 15 ans et plus.</p></div>`;
  return { html, title: "Confidentialité", back: S.user ? "#/compte" : "#/", tab: false };
}

export async function legal() {
  const html = `<div class="legal"><h1>Mentions légales</h1>
<h2>Éditeur</h2><p>Tilift est un site personnel, gratuit et non professionnel. Conformément à l'article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique, son éditeur a choisi de rester anonyme : ses coordonnées ont été communiquées à l'hébergeur. Contact : boîte à idées de l'application.</p>
<h2>Hébergement du site</h2><p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. vercel.com</p>
<h2>Hébergement des données</h2><p>Google Firebase, Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlande.</p>
<h2>Contenus</h2><p>Photos d'exercices : base libre <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">free-exercise-db</a> (domaine public, licence Unlicense). Polices Alfa Slab One et Barlow : licence SIL Open Font License.</p>
<h2>Santé</h2><p>Les programmes et conseils de Tilift sont des informations générales d'entraînement. Ils ne remplacent pas l'avis d'un médecin, d'un kiné ou d'un diététicien. En cas de douleur, de blessure ou de problème de santé, demande l'avis d'un professionnel avant de t'entraîner.</p></div>`;
  return { html, title: "Mentions légales", back: S.user ? "#/compte" : "#/", tab: false };
}
