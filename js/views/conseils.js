// Conseils de nutrition et de récupération, adaptés au profil (sans calculateur de calories).
import { S } from "../core.js";
import { esc, fmtNum } from "../ui.js";

const SRC = [
  ["Morton 2018", "protéines et prise de muscle (méta-analyse, 49 études)", "https://doi.org/10.1136/bjsports-2017-097608"],
  ["Helms 2014", "protéines et rythme de perte de poids en sèche", "https://doi.org/10.1186/1550-2783-11-20"],
  ["Iraki 2019", "rythme de prise de poids en prise de masse", "https://doi.org/10.3390/sports7070154"],
  ["Schoenfeld et Aragon 2018", "protéines par repas", "https://doi.org/10.1186/s12970-018-0215-1"],
  ["Schoenfeld 2013", "le total de la journée compte plus que le timing", "https://doi.org/10.1186/1550-2783-10-53"],
  ["Thomas 2016", "position ACSM : glucides, hydratation, repas avant l'effort", "https://doi.org/10.1249/MSS.0000000000000852"],
  ["Kreider 2017", "position ISSN sur la créatine", "https://doi.org/10.1186/s12970-017-0173-z"],
  ["Guest 2021", "position ISSN sur la caféine", "https://doi.org/10.1186/s12970-020-00383-4"],
  ["Watson 2015", "durée de sommeil recommandée chez l'adulte", "https://doi.org/10.5665/sleep.4716"]
];

export async function conseils() {
  const p = S.profil || {};
  const kg = Number(p.poids) || 0;
  const obj = p.objectif || "muscle";
  const team = p.sport && p.sport !== "aucun";
  const minor = Number(p.age) > 0 && Number(p.age) < 18;
  const [pl, ph] = obj === "seche" ? [1.8, 2.4] : obj === "forme" ? [1.4, 2.0] : [1.6, 2.2];
  const prot = kg ? `${Math.round(kg * pl / 5) * 5} à ${Math.round(kg * ph / 5) * 5} g` : `${fmtNum(pl)} à ${fmtNum(ph)} g/kg`;
  let rythme = "", rythmeTxt = "";
  if (obj === "seche") { rythme = kg ? `−${fmtNum(Math.round(kg * 0.005 * 10) / 10)} à −${fmtNum(Math.round(kg * 0.01 * 10) / 10)} kg` : "−0,5 à −1 %"; rythmeTxt = "par semaine, soit 0,5 à 1 % de ton poids. Plus vite, tu perds du muscle."; }
  else if (obj === "muscle" || obj === "force" || obj === "cali") {
    const hi = p.niveau === "deb" ? 0.0075 : p.niveau === "conf" ? 0.004 : 0.005;
    rythme = kg ? `+${fmtNum(Math.round(kg * 0.0025 * 10) / 10)} à +${fmtNum(Math.round(kg * hi * 10) / 10)} kg` : "+0,25 à +0,5 %";
    rythmeTxt = "par semaine. Au-delà, le surplus part surtout en gras" + (p.niveau === "deb" ? " (un débutant peut viser le haut de la fourchette)." : ".");
  } else { rythme = "Stable"; rythmeTxt = "Garde un poids stable et mange à ta faim, avec des protéines à chaque repas."; }

  const card = (t, body) => `<div class="card"><h3>${t}</h3>${body}</div>`;
  let h = `<div class="eyebrow">Nutrition et récupération</div><h1>Conseils</h1>
<div class="grid3 mb"><div class="stat"><b style="font-size:21px">${esc(prot)}</b><span>Protéines par jour</span></div><div class="stat"><b style="font-size:21px">${esc(rythme)}</b><span>Poids / semaine</span></div><div class="stat"><b style="font-size:21px">7 à 9 h</b><span>Sommeil</span></div></div>`;
  h += card("Protéines", `<p>Vise <b>${esc(prot)} par jour</b>${kg ? ` (${fmtNum(pl)} à ${fmtNum(ph)} g par kg de poids)` : ""}. Au-delà de 1,6 g/kg, le gain supplémentaire est faible chez la plupart des gens ; le haut de la fourchette sert surtout en sèche, pour protéger le muscle.</p>
<p>Répartis-les sur 3 à 5 repas d'environ ${kg ? Math.round(kg * 0.4) + " g" : "0,4 g/kg"}. Repères : 200 g de blanc de poulet cru ≈ 45 g · 4 œufs ≈ 25 g · 250 g de fromage blanc ≈ 20 g · 150 g de lentilles cuites ≈ 13 g.</p>
<p class="small muted">La whey n'est qu'un aliment pratique : utile seulement si tu n'atteins pas ton total avec tes repas.</p>`);
  if (obj === "seche") h += card("Sèche", `<p>Perds <b>${esc(rythme)} ${esc(rythmeTxt)}</b> Pèse-toi 3 matins par semaine et compare les moyennes d'une semaine à l'autre, pas les pesées isolées.</p><p>Garde les charges lourdes à l'entraînement : c'est le signal qui dit au corps de garder son muscle. Si tout stagne 2 à 3 semaines, retire environ 200 kcal par jour (une petite portion de féculents ou de matières grasses).</p>`);
  else if (obj === "muscle" || obj === "force" || obj === "cali") h += card("Prise de masse", `<p>Prends <b>${esc(rythme)} ${esc(rythmeTxt)}</b></p><p>Pèse-toi 3 matins par semaine, à jeun, et compare les moyennes. Si le poids ne bouge pas en 2 à 3 semaines, ajoute environ 200 à 300 kcal par jour (une collation : fromage blanc, flocons d'avoine, banane, beurre de cacahuète). Si le tour de taille monte vite, ralentis.</p>`);
  else h += card("Équilibre", `<p>${esc(rythmeTxt)} Des légumes à chaque repas, des féculents autour des séances, de l'eau plutôt que des boissons sucrées.</p>`);
  h += card("Autour de la séance", `<p>Un repas avec des glucides et des protéines <b>1 à 3 h avant</b> (ou une collation légère, comme une banane, 30 à 60 min avant). Après, un repas riche en protéines dans les heures qui suivent : le total de la journée compte bien plus que la minute exacte.</p>
<p>Les glucides sont le carburant des séances lourdes : 3 à 5 g par kg et par jour pour la muscu, davantage les jours très actifs.</p>`);
  if (team) h += card("Jour de match", `<p><b>Repas 3 à 4 h avant</b>, riche en glucides (1 à 4 g par kg), pauvre en gras et en fibres : pâtes, riz ou pain, un peu de protéines, peu de sauce. Puis une collation glucidique 1 h avant si tu as faim (banane, compote, barre de céréales).</p>
<p>Bois 5 à 7 ml d'eau par kg 2 à 4 h avant${kg ? ` (environ ${Math.round(kg * 5 / 50) * 50} à ${Math.round(kg * 7 / 50) * 50} ml)` : ""}, puis par petites gorgées. Après le match : glucides et protéines dans l'heure qui suit pour recharger, surtout si tu t'entraînes de nouveau dans les 48 h.</p>
<p class="small muted">Les veilles de match, les pâtes ou le riz au dîner aident à arriver avec les réserves pleines.</p>`);
  h += card("Créatine", minor
    ? `<p>Tu as moins de 18 ans : mise sur l'alimentation, sans complément. C'est largement suffisant pour progresser.</p>`
    : `<p>Le complément le plus étudié et le plus efficace pour la force et le muscle : <b>3 à 5 g de créatine monohydrate par jour</b>, tous les jours, au moment que tu veux (avec un repas, c'est plus simple). Pas besoin de phase de charge ni de pause.</p><p class="small muted">Tu peux prendre 1 à 2 kg dans les premières semaines : c'est de l'eau stockée dans les muscles, pas du gras.</p>`);
  h += card("Sommeil et récupération", `<p><b>7 à 9 h par nuit</b>, à heures régulières. Le manque de sommeil fait baisser la force et la vitesse, et freine la prise de muscle. Écrans coupés et chambre fraîche aident à s'endormir.</p>
<p>Les courbatures ne mesurent pas l'efficacité d'une séance. Si tes charges baissent plusieurs séances de suite, ou si tu te sens usé, fais une semaine à moitié des séries avant de repartir.</p>
${team ? `<p>Lendemain de match : 10 à 20 min de vélo ou de marche facile valent mieux que le repos complet pour délier les jambes.</p>` : ""}`);
  h += card("Ce qui ne sert à rien", `<p>Brûleurs de graisse, boosters de testostérone, BCAA quand tu manges assez de protéines, détox : aucun effet démontré, parfois des risques. La caféine (un café 30 à 60 min avant) peut aider ponctuellement à la performance${minor ? ", mais pas avant 18 ans" : ""}.</p>`);
  h += `<div class="card flat"><h3>Sources</h3><ul class="small">${SRC.map(([a, b, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}</a> : ${esc(b)}</li>`).join("")}</ul>
<p class="small muted">Conseils généraux pour des personnes en bonne santé. Ils ne remplacent pas l'avis d'un médecin ou d'un diététicien, surtout en cas de maladie, de traitement ou de trouble alimentaire.</p></div>`;
  return { html: h, title: "Conseils" };
}
