// Bibliothèque d'exercices de Tilift.
// n nom · m muscles · g groupe (couverture) · t type · eq matériel nécessaire · c consigne essentielle
// img photo (base libre free-exercise-db, Unlicense) · q recherche vidéo · inj contre-indications
// lvl niveau minimum · uni côté par côté · bw poids du corps (charge notée = lest) · k mesure (reps | temps | bloc)

export const MATERIEL = {
  salle: ["barre", "halteres", "banc", "machine", "poulie", "smith", "traction", "dips", "velo", "box", "roulette"],
  halteres: ["halteres", "banc"],
  pdc_barre: ["traction"],
  pdc: []
};

export const GROUPES = {
  pecs: "Pectoraux", dos: "Dos", lombaires: "Lombaires", trapezes: "Trapèzes", epaules: "Épaules",
  biceps: "Biceps", triceps: "Triceps", avantbras: "Brachial, avant-bras", abdos: "Abdos", obliques: "Obliques",
  quadriceps: "Quadriceps", ischios: "Ischios", fessiers: "Fessiers", adducteurs: "Adducteurs", mollets: "Mollets",
  explo: "Vitesse, explosivité", skill: "Callisthénie (figures)", cardio: "Cardio"
};

export const BLESSURES = {
  genou: "Genou", epaule: "Épaule", dos: "Bas du dos", coude: "Coude", poignet: "Poignet", cheville: "Cheville", hanche: "Hanche"
};

export const EXOS = {
  // ---------- Pectoraux ----------
  dcb: { n: "Développé couché barre", m: "Pecs, triceps, épaules avant", g: "pecs", t: "poly", eq: ["barre", "banc"], img: "Barbell_Bench_Press_-_Medium_Grip", q: "barbell bench press technique", inj: ["epaule"],
    c: "Omoplates serrées et basses, pieds ancrés au sol, la barre touche le bas des pecs, coudes à environ 45-70° du corps." },
  dch: { n: "Développé couché haltères", m: "Pecs, triceps, épaules avant", g: "pecs", t: "poly", eq: ["halteres", "banc"], img: "Dumbbell_Bench_Press", q: "dumbbell bench press technique",
    c: "Omoplates serrées, descends jusqu'à sentir l'étirement des pecs, poignets au-dessus des coudes." },
  dcm: { n: "Développé couché machine", m: "Pecs, triceps", g: "pecs", t: "poly", eq: ["machine"], img: "Machine_Bench_Press", q: "chest press machine technique",
    c: "Dos plaqué au dossier, poignées à hauteur du bas des pecs, amplitude complète sans décoller les épaules." },
  pomp: { n: "Pompes", m: "Pecs, triceps, gainage", g: "pecs", t: "poly", eq: [], img: "Pushups", q: "push up proper form", bw: 1, inj: ["poignet"],
    c: "Corps gainé comme une planche, mains un peu plus larges que les épaules, la poitrine descend jusqu'à frôler le sol." },
  dih: { n: "Développé incliné haltères (30°)", m: "Pecs (surtout le haut), épaules avant, triceps", g: "pecs", t: "poly", eq: ["halteres", "banc"], img: "Incline_Dumbbell_Press", q: "incline dumbbell press technique",
    c: "Banc à 30°, omoplates serrées et basses, descends jusqu'à l'étirement des pecs, coudes à environ 45°." },
  dib: { n: "Développé incliné barre", m: "Pecs (surtout le haut), épaules avant, triceps", g: "pecs", t: "poly", eq: ["barre", "banc"], img: "Barbell_Incline_Bench_Press_-_Medium_Grip", q: "incline barbell bench press technique", inj: ["epaule"],
    c: "Banc à 30°, la barre descend vers le haut des pecs, omoplates serrées, coudes sous la barre." },
  dim: { n: "Développé incliné machine", m: "Pecs (haut), épaules avant", g: "pecs", t: "poly", eq: ["machine"], img: "Leverage_Incline_Chest_Press", q: "incline chest press machine",
    c: "Siège réglé pour que les poignées partent au niveau du haut des pecs, poitrine sortie, descente lente." },
  pompi: { n: "Pompes pieds surélevés", m: "Pecs (haut), épaules avant, triceps", g: "pecs", t: "poly", eq: [], img: "Push-Ups_With_Feet_Elevated", q: "decline push up feet elevated", bw: 1, inj: ["poignet"],
    c: "Pieds sur un banc ou une chaise, corps gainé, descends la poitrine entre les mains." },
  ecp: { n: "Écarté à la poulie (vis-à-vis)", m: "Pecs", g: "pecs", t: "iso", eq: ["poulie"], img: "Cable_Crossover", q: "cable crossover chest fly technique",
    c: "Coudes légèrement fléchis et fixes, ouvre jusqu'à l'étirement, ramène les mains devant la poitrine." },
  pdk: { n: "Pec deck (butterfly)", m: "Pecs", g: "pecs", t: "iso", eq: ["machine"], img: "Butterfly", q: "pec deck machine technique",
    c: "Dos collé, coudes à hauteur des épaules, rapproche les bras sans hausser les épaules, retour lent." },
  ech: { n: "Écarté haltères", m: "Pecs", g: "pecs", t: "iso", eq: ["halteres", "banc"], img: "Dumbbell_Flyes", q: "dumbbell fly technique", inj: ["epaule"],
    c: "Coudes légèrement fléchis, descends lentement jusqu'à l'étirement sans dépasser la ligne des épaules." },
  dips: { n: "Dips (lestés quand c'est facile)", m: "Pecs (bas), triceps", g: "pecs", t: "poly", eq: ["dips"], img: "Dips_-_Chest_Version", q: "weighted dips technique", bw: 1, lvl: "inter", inj: ["epaule"],
    c: "Buste légèrement penché, descends jusqu'à l'étirement sans douleur à l'épaule, remonte sans à-coup." },

  // ---------- Dos ----------
  trac: { n: "Tractions lestées", m: "Grand dorsal, biceps", g: "dos", t: "poly", eq: ["traction"], img: "Weighted_Pull_Ups", q: "weighted pull ups technique", bw: 1, lvl: "conf",
    c: "Départ bras tendus, poitrine vers la barre, descente contrôlée en 2 s." },
  tracp: { n: "Tractions", m: "Grand dorsal, biceps", g: "dos", t: "poly", eq: ["traction"], img: "Pullups", q: "pull up proper form", bw: 1, lvl: "inter",
    c: "Prise un peu plus large que les épaules, départ bras tendus, monte le menton au-dessus de la barre sans élan." },
  traca: { n: "Tractions assistées (machine ou élastique)", m: "Grand dorsal, biceps", g: "dos", t: "poly", eq: ["traction"], img: "Band_Assisted_Pull-Up", q: "band assisted pull up", bw: 1,
    c: "Machine d'assistance ou genou dans un élastique, même mouvement qu'une traction. Réduis l'aide dès que 10 répétitions passent." },
  chin: { n: "Tractions supination (chin-up)", m: "Grand dorsal, biceps", g: "dos", t: "poly", eq: ["traction"], img: "Chin-Up", q: "chin up technique", bw: 1, lvl: "inter",
    c: "Paumes vers toi, mains largeur d'épaules, monte la poitrine vers la barre, descente complète." },
  tv: { n: "Tirage vertical", m: "Grand dorsal, biceps", g: "dos", t: "poly", eq: ["poulie"], img: "Wide-Grip_Lat_Pulldown", q: "lat pulldown technique",
    c: "Poitrine sortie, tire la barre vers le haut des pecs en abaissant les coudes, remonte bras tendus en contrôlant." },
  tvu: { n: "Tirage vertical à un bras", m: "Grand dorsal", g: "dos", t: "poly", eq: ["poulie"], img: "One_Arm_Lat_Pulldown", q: "single arm lat pulldown", uni: "bras",
    c: "Tire le coude vers la hanche, étirement complet en haut, le buste ne tourne pas." },
  pov: { n: "Pull-over à la poulie (bras tendus)", m: "Grand dorsal", g: "dos", t: "iso", eq: ["poulie"], img: "Straight-Arm_Pulldown", q: "straight arm cable pulldown",
    c: "Bras presque tendus, buste penché, ramène la barre vers les cuisses avec le dos, sans plier les coudes." },
  rb: { n: "Rowing barre", m: "Dos (épaisseur), lombaires", g: "dos", t: "poly", eq: ["barre"], img: "Bent_Over_Barbell_Row", q: "barbell row technique", inj: ["dos"],
    c: "Buste penché à 30-45°, dos neutre, tire vers le nombril. Sangles autorisées." },
  rpp: { n: "Rowing poitrine appuyée (machine)", m: "Dos (épaisseur)", g: "dos", t: "poly", eq: ["machine"], img: "Leverage_Iso_Row", q: "chest supported row machine technique",
    c: "Poitrine contre l'appui, tire les coudes loin derrière toi, descente lente jusqu'à l'étirement." },
  seal: { n: "Rowing haltères poitrine appuyée (banc incliné)", m: "Dos (épaisseur), trapèzes moyens", g: "dos", t: "poly", eq: ["halteres", "banc"], img: "Incline_Bench_Pull", q: "chest supported dumbbell row incline bench",
    c: "Poitrine collée au banc, étirement complet en bas, coudes vers l'arrière, pause 1 s en haut." },
  rh: { n: "Rowing haltère à un bras", m: "Dos (épaisseur), grand dorsal", g: "dos", t: "poly", eq: ["halteres", "banc"], img: "One-Arm_Dumbbell_Row", q: "one arm dumbbell row technique", uni: "bras",
    c: "Main et genou sur le banc, dos plat, tire l'haltère vers la hanche, sans tourner le buste." },
  rpa: { n: "Rowing poulie assis", m: "Dos (épaisseur)", g: "dos", t: "poly", eq: ["poulie"], img: "Seated_Cable_Rows", q: "seated cable row technique",
    c: "Buste droit et immobile, tire la poignée vers le ventre en serrant les omoplates, laisse les bras s'allonger au retour." },
  rinv: { n: "Rowing inversé", m: "Dos, arrière d'épaule, biceps", g: "dos", t: "poly", eq: [], img: "Inverted_Row", q: "inverted row technique", bw: 1,
    c: "Sous une barre basse (ou une table très solide), corps gainé, tire la poitrine vers la barre. Pieds plus en avant = plus dur." },
  sup: { n: "Superman", m: "Lombaires, fessiers", g: "lombaires", t: "iso", eq: [], img: "Superman", q: "superman exercise lower back",
    c: "À plat ventre, lève bras et jambes de quelques centimètres en serrant les fessiers, tiens 2 à 3 s." },
  ext45: { n: "Extension au banc à lombaires (45°)", m: "Lombaires, fessiers, ischios", g: "lombaires", t: "poly", eq: ["machine"], img: "Hyperextensions_Back_Extensions", q: "45 degree back extension",
    c: "Bassin calé sous le bord du coussin, dos droit et gainé. Descends en pliant les hanches, remonte jusqu'à l'alignement sans te cambrer." },
  shr: { n: "Shrugs haltères", m: "Trapèzes (haut)", g: "trapezes", t: "iso", eq: ["halteres"], img: "Dumbbell_Shrug", q: "dumbbell shrug technique",
    c: "Monte les épaules vers les oreilles, pause 1 s en haut, sans rouler les épaules." },

  // ---------- Épaules ----------
  dmh: { n: "Développé militaire haltères (assis)", m: "Épaules avant, triceps", g: "epaules", t: "poly", eq: ["halteres", "banc"], img: "Dumbbell_Shoulder_Press", q: "seated dumbbell shoulder press", inj: ["epaule"],
    c: "Dossier presque droit, haltères à hauteur des oreilles au départ, pousse vers le haut sans cambrer le bas du dos." },
  dmb: { n: "Développé militaire barre (debout)", m: "Épaules avant, triceps, gainage", g: "epaules", t: "poly", eq: ["barre"], img: "Standing_Military_Press", q: "overhead press barbell technique", inj: ["epaule", "dos"],
    c: "Fessiers et abdos serrés, la barre part du haut de la poitrine et passe près du visage, tête qui avance sous la barre en haut." },
  dmm: { n: "Développé épaules machine", m: "Épaules avant, triceps", g: "epaules", t: "poly", eq: ["machine"], img: "Machine_Shoulder_Military_Press", q: "shoulder press machine",
    c: "Poignées à hauteur des épaules au départ, dos collé, pousse sans verrouiller brutalement les coudes." },
  pike: { n: "Pompes piquées (pike push-up)", m: "Épaules, triceps", g: "epaules", t: "poly", eq: [], img: null, q: "pike push up tutorial", bw: 1, inj: ["epaule", "poignet"],
    c: "Bassin haut en V inversé, descends le haut de la tête vers le sol entre les mains, coudes vers l'arrière." },
  hspu: { n: "Pompes en équilibre (handstand push-up)", m: "Épaules, triceps", g: "epaules", t: "poly", eq: [], img: "Handstand_Push-Ups", q: "wall handstand push up progression", bw: 1, lvl: "conf", inj: ["epaule", "poignet"],
    c: "En appui renversé contre le mur, descends la tête jusqu'à un coussin, remonte bras tendus, corps gainé." },
  elh: { n: "Élévations latérales haltères", m: "Épaules (faisceau latéral)", g: "epaules", t: "iso", eq: ["halteres"], img: "Side_Lateral_Raise", q: "dumbbell lateral raise technique",
    c: "Coudes légèrement fléchis, monte jusqu'à l'horizontale en menant avec les coudes, descente lente." },
  el: { n: "Élévations latérales à la poulie", m: "Épaules (faisceau latéral)", g: "epaules", t: "iso", eq: ["poulie"], img: null, q: "cable lateral raise behind the back", uni: "bras",
    c: "Un bras à la fois, poulie basse derrière toi, monte jusqu'à l'horizontale, descente lente." },
  fp: { n: "Face pull (corde)", m: "Arrière d'épaule, trapèzes moyens, coiffe des rotateurs", g: "epaules", t: "iso", eq: ["poulie"], img: "Face_Pull", q: "face pull technique",
    c: "Poulie à hauteur du visage, tire la corde vers le front en écartant les mains, coudes hauts, pouces vers l'arrière à la fin." },
  rpd: { n: "Oiseau à la machine (reverse pec deck)", m: "Arrière d'épaule", g: "epaules", t: "iso", eq: ["machine"], img: "Reverse_Machine_Flyes", q: "reverse pec deck rear delt",
    c: "Poitrine contre le dossier, bras presque tendus, ouvre vers l'arrière sans serrer les omoplates au maximum." },
  oiseau: { n: "Oiseau haltères (buste penché)", m: "Arrière d'épaule", g: "epaules", t: "iso", eq: ["halteres"], img: "Seated_Bent-Over_Rear_Delt_Raise", q: "bent over rear delt raise dumbbell",
    c: "Buste penché presque à l'horizontale, coudes légèrement fléchis, écarte les bras sur les côtés sans élan." },

  // ---------- Biceps ----------
  cbay: { n: "Curl bayesian (poulie)", m: "Biceps", g: "biceps", t: "iso", eq: ["poulie"], img: null, q: "bayesian cable curl technique", uni: "bras",
    c: "Dos à la poulie, bras derrière le corps, seul l'avant-bras bouge." },
  cinc: { n: "Curl incliné haltères", m: "Biceps", g: "biceps", t: "iso", eq: ["halteres", "banc"], img: "Incline_Dumbbell_Curl", q: "incline dumbbell curl technique",
    c: "Banc à 45-60°, bras tendus derrière le corps, coudes fixes, monte sans avancer les épaules." },
  cez: { n: "Curl barre EZ", m: "Biceps", g: "biceps", t: "iso", eq: ["barre"], img: "EZ-Bar_Curl", q: "ez bar curl technique",
    c: "Coudes collés au corps, monte sans balancer le buste, descends jusqu'aux bras presque tendus." },
  cpup: { n: "Curl pupitre", m: "Biceps, brachial", g: "biceps", t: "iso", eq: ["machine"], img: "Preacher_Curl", q: "preacher curl technique",
    c: "Descends jusqu'au bras presque tendu, 2 à 3 s à la descente, sans rebond." },
  cpou: { n: "Curl à la poulie basse", m: "Biceps", g: "biceps", t: "iso", eq: ["poulie"], img: "Standing_Biceps_Cable_Curl", q: "cable bicep curl technique",
    c: "Coudes fixes le long du corps, monte en contractant, redescends lentement." },
  cmar: { n: "Curl marteau haltères", m: "Brachial, avant-bras", g: "avantbras", t: "iso", eq: ["halteres"], img: "Hammer_Curls", q: "hammer curl technique",
    c: "Prise neutre (pouces en haut), coudes fixes, sans élan." },

  // ---------- Triceps ----------
  ext: { n: "Extension triceps au-dessus de la tête (corde)", m: "Triceps (surtout la longue portion)", g: "triceps", t: "iso", eq: ["poulie"], img: "Cable_Rope_Overhead_Triceps_Extension", q: "overhead cable triceps extension rope",
    c: "Dos à la poulie, coudes près de la tête, descends loin derrière la tête, tends complètement." },
  exth: { n: "Extension triceps au-dessus de la tête (haltère)", m: "Triceps (surtout la longue portion)", g: "triceps", t: "iso", eq: ["halteres"], img: "Standing_Dumbbell_Triceps_Extension", q: "overhead dumbbell triceps extension", inj: ["coude"],
    c: "Haltère tenu à deux mains, coudes pointés vers le plafond, descends derrière la tête puis tends les bras." },
  bf: { n: "Barre au front EZ", m: "Triceps", g: "triceps", t: "iso", eq: ["barre", "banc"], img: "EZ-Bar_Skullcrusher", q: "ez bar skull crusher technique", inj: ["coude"],
    c: "Coudes fixes et serrés, descends la barre vers le front ou juste derrière la tête, remonte sans bouger les épaules." },
  pd: { n: "Pushdown barre en V", m: "Triceps", g: "triceps", t: "iso", eq: ["poulie"], img: "Triceps_Pushdown_-_V-Bar_Attachment", q: "v bar triceps pushdown",
    c: "Coudes collés au corps, extension complète, remontée contrôlée." },
  pdco: { n: "Pushdown à la corde", m: "Triceps", g: "triceps", t: "iso", eq: ["poulie"], img: "Triceps_Pushdown_-_Rope_Attachment", q: "rope triceps pushdown",
    c: "Coudes fixes, écarte la corde en bas en tendant complètement les bras." },
  pdia: { n: "Pompes serrées", m: "Triceps, pecs", g: "triceps", t: "poly", eq: [], img: "Push-Ups_-_Close_Triceps_Position", q: "close grip push up triceps", bw: 1, inj: ["poignet"],
    c: "Mains sous les épaules, coudes qui frôlent le corps, corps gainé." },
  dipb: { n: "Dips sur banc", m: "Triceps", g: "triceps", t: "poly", eq: [], img: "Bench_Dips", q: "bench dips technique", bw: 1, inj: ["epaule"],
    c: "Mains sur un banc ou une chaise derrière toi, descends jusqu'aux coudes à 90°, épaules basses." },

  // ---------- Quadriceps ----------
  sqb: { n: "Squat barre", m: "Quadriceps, fessiers, adducteurs", g: "quadriceps", t: "poly", eq: ["barre"], img: "Barbell_Squat", q: "barbell back squat technique", inj: ["dos"],
    c: "Barre sur les trapèzes, gainage avant de descendre, genoux dans l'axe des pieds, descends au moins à la parallèle." },
  sqs: { n: "Squat à la Smith", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: ["smith"], img: "Smith_Machine_Squat", q: "smith machine squat technique",
    c: "Pieds légèrement devant la barre, descends sous contrôle jusqu'à la parallèle, pousse sur tout le pied." },
  hack: { n: "Hack squat", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: ["machine"], img: "Hack_Squat", q: "hack squat technique",
    c: "Descends au moins à la parallèle, plus bas si le genou va bien. Genoux dans l'axe des pieds, pousse sur tout le pied." },
  pres: { n: "Presse à cuisses", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: ["machine"], img: "Leg_Press", q: "leg press technique",
    c: "Bas du dos collé au dossier, descends tant que le bassin ne décolle pas, ne verrouille pas les genoux en haut." },
  gob: { n: "Goblet squat", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: ["halteres"], img: "Goblet_Squat", q: "goblet squat technique",
    c: "Haltère contre la poitrine, coudes entre les genoux en bas, buste droit, descends le plus bas possible sans arrondir le dos." },
  sqpdc: { n: "Squat au poids du corps", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: [], img: "Bodyweight_Squat", q: "bodyweight squat proper form", bw: 1,
    c: "Pieds largeur d'épaules, bras devant toi, descends les fesses en arrière et en bas, talons au sol." },
  bulg: { n: "Fentes bulgares (haltères)", m: "Quadriceps, fessiers, adducteurs", g: "quadriceps", t: "poly", eq: ["halteres", "banc"], img: "Split_Squat_with_Dumbbells", q: "bulgarian split squat technique", uni: "jambe", inj: ["genou"],
    c: "Pied arrière sur le banc, genou avant dans l'axe, buste légèrement penché vers l'avant." },
  bulgp: { n: "Fentes bulgares au poids du corps", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: [], img: "Split_Squat_with_Dumbbells", q: "bodyweight bulgarian split squat", uni: "jambe", bw: 1, inj: ["genou"],
    c: "Pied arrière sur une chaise ou un banc, descends le genou arrière vers le sol, genou avant dans l'axe." },
  fen: { n: "Fentes marchées (haltères)", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: ["halteres"], img: "Dumbbell_Lunges", q: "dumbbell walking lunges", uni: "jambe", inj: ["genou"],
    c: "Grand pas, le genou arrière frôle le sol, buste droit, pousse sur le talon avant pour avancer." },
  step: { n: "Step-up (haltères)", m: "Quadriceps, fessiers", g: "quadriceps", t: "poly", eq: ["halteres", "banc"], img: "Dumbbell_Step_Ups", q: "dumbbell step up technique", uni: "jambe",
    c: "Tout le pied sur le banc, monte en poussant avec la jambe du haut sans t'aider de celle du bas, descente lente." },
  pist: { n: "Pistol squat (assisté si besoin)", m: "Quadriceps, fessiers, équilibre", g: "quadriceps", t: "poly", eq: [], img: "Kettlebell_Pistol_Squat", q: "pistol squat progression", uni: "jambe", bw: 1, lvl: "inter", inj: ["genou"],
    c: "Sur une jambe, l'autre tendue devant, descends le plus bas possible en tenant un support ou un poids devant toi pour l'équilibre." },
  lext: { n: "Leg extension", m: "Quadriceps (droit fémoral)", g: "quadriceps", t: "iso", eq: ["machine"], img: "Leg_Extensions", q: "leg extension technique",
    c: "Dossier incliné vers l'arrière si possible, pause 1 s en haut, descente lente." },

  // ---------- Ischios, fessiers, hanches ----------
  rdl: { n: "Soulevé de terre roumain (barre)", m: "Ischios, fessiers, lombaires", g: "ischios", t: "poly", eq: ["barre"], img: "Romanian_Deadlift", q: "romanian deadlift technique", inj: ["dos"],
    c: "Genoux légèrement fléchis, dos neutre, pousse les fesses en arrière en gardant la barre contre les cuisses, descends jusqu'à l'étirement des ischios." },
  rdlh: { n: "Soulevé de terre roumain (haltères)", m: "Ischios, fessiers, lombaires", g: "ischios", t: "poly", eq: ["halteres"], img: "Stiff-Legged_Dumbbell_Deadlift", q: "dumbbell romanian deadlift", inj: ["dos"],
    c: "Haltères le long des cuisses, dos neutre, fesses en arrière jusqu'à l'étirement des ischios, remonte en serrant les fessiers." },
  rdlu: { n: "Soulevé de terre roumain sur une jambe", m: "Ischios, fessiers, équilibre", g: "ischios", t: "poly", eq: [], img: "Kettlebell_One-Legged_Deadlift", q: "single leg romanian deadlift", uni: "jambe", bw: 1,
    c: "Sur une jambe, genou légèrement fléchi, bascule le buste en tendant l'autre jambe derrière, bassin bien horizontal. Un poids à la main quand c'est facile." },
  sdt: { n: "Soulevé de terre", m: "Ischios, fessiers, dos, lombaires", g: "ischios", t: "poly", eq: ["barre"], img: "Barbell_Deadlift", q: "conventional deadlift technique", lvl: "inter", inj: ["dos"],
    c: "Barre au-dessus du milieu du pied, dos neutre, poitrine sortie, pousse le sol avec les jambes puis termine avec les hanches." },
  hth: { n: "Hip thrust (barre)", m: "Fessiers, ischios", g: "fessiers", t: "poly", eq: ["barre", "banc"], img: "Barbell_Hip_Thrust", q: "barbell hip thrust technique",
    c: "Haut du dos sur le banc, menton rentré, monte le bassin jusqu'à l'alignement et serre les fessiers 1 s." },
  pont: { n: "Pont fessier sur une jambe", m: "Fessiers, ischios", g: "fessiers", t: "iso", eq: [], img: "Single_Leg_Glute_Bridge", q: "single leg glute bridge", uni: "jambe", bw: 1,
    c: "Dos au sol, un pied à plat, monte le bassin en poussant sur le talon, bassin horizontal, pause 1 s en haut." },
  abd: { n: "Machine abducteurs", m: "Moyen fessier", g: "fessiers", t: "iso", eq: ["machine"], img: "Thigh_Abductor", q: "hip abductor machine glutes",
    c: "Buste légèrement penché en avant, écarte les jambes en contrôlant, pause 1 s." },
  lcu: { n: "Leg curl assis", m: "Ischios", g: "ischios", t: "iso", eq: ["machine"], img: "Seated_Leg_Curl", q: "seated leg curl technique",
    c: "Buste penché en avant, descente lente en 3 s, amplitude complète." },
  lcl: { n: "Leg curl allongé", m: "Ischios", g: "ischios", t: "iso", eq: ["machine"], img: "Lying_Leg_Curls", q: "lying leg curl technique",
    c: "Bassin plaqué sur le banc, monte les talons vers les fesses, descente lente." },
  nord: { n: "Nordic curl", m: "Ischios (prévention)", g: "ischios", t: "prev", eq: [], img: "Natural_Glute_Ham_Raise", q: "nordic hamstring curl setup", bw: 1,
    c: "Genoux sur un coussin, pieds bloqués (machine, partenaire ou canapé). Corps gainé, freine la descente le plus longtemps possible, puis repousse-toi avec les mains." },
  cph: { n: "Copenhagen (levier court)", m: "Adducteurs (prévention)", g: "adducteurs", t: "prev", eq: [], img: null, q: "copenhagen adduction short lever", uni: "côté", bw: 1,
    c: "Allongé sur le côté, genou du dessus posé sur un banc ou une chaise, monte le bassin, corps aligné." },
  add: { n: "Machine adducteurs", m: "Adducteurs", g: "adducteurs", t: "iso", eq: ["machine"], img: "Thigh_Adductor", q: "hip adductor machine",
    c: "Ouvre en grand amplitude au départ, serre les jambes en contrôlant, retour lent." },

  // ---------- Mollets ----------
  molm: { n: "Mollets debout (machine)", m: "Mollets", g: "mollets", t: "iso", eq: ["machine"], img: "Standing_Calf_Raises", q: "standing calf raise machine",
    c: "Jambes tendues, pause 2 s en bas en étirement, monte le plus haut possible." },
  mol: { n: "Mollets debout sur une marche", m: "Mollets", g: "mollets", t: "iso", eq: [], img: "Standing_Dumbbell_Calf_Raise", q: "single leg calf raise on step",
    c: "Avant du pied sur une marche, jambe tendue, pause 2 s en bas, monte le plus haut possible. Une jambe à la fois ou un haltère quand c'est facile." },
  mola: { n: "Mollets assis", m: "Mollets (soléaire)", g: "mollets", t: "iso", eq: ["machine"], img: "Seated_Calf_Raise", q: "seated calf raise machine",
    c: "Genoux sous l'appui, descends le talon au maximum, pause 1 s, monte haut." },

  // ---------- Abdos ----------
  crp: { n: "Crunch à la poulie", m: "Abdos", g: "abdos", t: "iso", eq: ["poulie"], img: "Cable_Crunch", q: "cable crunch technique",
    c: "À genoux, corde derrière la tête, enroule la colonne vers le bassin, les hanches ne bougent pas." },
  rlj: { n: "Relevés de jambes suspendu", m: "Abdos, fléchisseurs de hanche", g: "abdos", t: "iso", eq: ["traction"], img: "Hanging_Leg_Raise", q: "hanging leg raise technique",
    c: "Enroule le bassin vers le haut, sans balancier. Genoux pliés pour commencer, jambes tendues ensuite." },
  roul: { n: "Roulette abdominale", m: "Abdos, gainage", g: "abdos", t: "iso", eq: ["roulette"], img: "Ab_Roller", q: "ab wheel rollout technique", inj: ["dos"],
    c: "À genoux, dos rond et bassin rentré, avance aussi loin que tu peux sans creuser le bas du dos, reviens avec les abdos." },
  crunch: { n: "Crunch au sol", m: "Abdos", g: "abdos", t: "iso", eq: [], img: "Crunches", q: "crunch proper form",
    c: "Pieds au sol, enroule le haut du dos en rapprochant les côtes du bassin, sans tirer sur la nuque." },
  dbug: { n: "Dead bug", m: "Abdos profonds, gainage", g: "abdos", t: "iso", eq: [], img: "Dead_Bug", q: "dead bug exercise",
    c: "Dos plaqué au sol, tends un bras et la jambe opposée sans que le bas du dos décolle, alterne lentement." },
  planche: { n: "Gainage planche", m: "Abdos, gainage", g: "abdos", t: "iso", eq: [], img: "Plank", q: "plank proper form", k: "temps",
    c: "Sur les avant-bras, corps aligné des épaules aux talons, serre fessiers et abdos." },
  gl: { n: "Gainage latéral", m: "Obliques, moyen fessier", g: "obliques", t: "iso", eq: [], img: "Side_Bridge", q: "side plank proper form", uni: "côté", k: "temps",
    c: "Sur un avant-bras, corps aligné, bassin haut, sans laisser tomber la hanche." },
  obl: { n: "Rotation du buste à la poulie (woodchop)", m: "Obliques", g: "obliques", t: "iso", eq: ["poulie"], img: "Standing_Cable_Wood_Chop", q: "cable woodchopper technique", uni: "côté",
    c: "Bras tendus, tourne le buste en pivotant sur le pied arrière, bassin gainé." },
  pall: { n: "Pallof press", m: "Obliques, anti-rotation", g: "obliques", t: "iso", eq: ["poulie"], img: "Pallof_Press", q: "pallof press technique", uni: "côté",
    c: "De profil à la poulie, pousse la poignée droit devant la poitrine et tiens 2 s sans laisser le buste tourner." },

  // ---------- Vitesse, explosivité ----------
  vit: { n: "Sprints et sauts", m: "Vitesse, explosivité", g: "explo", t: "explo", eq: [], img: null, q: "pogo jumps acceleration drills", k: "bloc", inj: ["cheville"],
    c: "Pogos 2 × 15, sauts verticaux 3 × 3, puis 4 accélérations de 15-20 m en ligne droite. Récupère complètement (60-90 s) entre chaque effort." },
  sqe: { n: "Squat Smith explosif", m: "Quadriceps, fessiers (puissance)", g: "explo", t: "explo", eq: ["smith"], img: "Smith_Machine_Squat", q: "smith machine speed squat",
    c: "Charge légère (40-60 % du max). Descente contrôlée, montée la plus rapide possible, arrête la série dès que la vitesse baisse." },
  sqj: { n: "Squat sauté", m: "Quadriceps, fessiers (puissance)", g: "explo", t: "explo", eq: [], img: "Freehand_Jump_Squat", q: "jump squat technique", bw: 1, inj: ["genou", "cheville"],
    c: "Descends à mi-hauteur, saute le plus haut possible, réception souple et silencieuse, genoux dans l'axe." },
  boxj: { n: "Box jump", m: "Quadriceps, fessiers (puissance)", g: "explo", t: "explo", eq: ["box"], img: "Front_Box_Jump", q: "box jump technique", bw: 1, inj: ["cheville"],
    c: "Saute sur la box avec un élan de bras, réception les deux pieds à plat, redescends en marchant, pas en sautant." },

  // ---------- Callisthénie ----------
  hs: { n: "Handstand", m: "Équilibre, épaules, gainage", g: "skill", t: "skill", eq: [], img: "Handstand_Push-Ups", imgN: 1, q: "handstand chest to wall drills", k: "bloc", inj: ["poignet", "epaule"],
    c: "Au mur, ventre face au mur : 3 à 4 × 20-40 s, puis 5 à 8 essais en libre. Arrête avant la fatigue." },
  mu: { n: "Muscle-up", m: "Dos, pecs, triceps", g: "skill", t: "skill", eq: ["traction"], img: null, q: "strict bar muscle up technique", bw: 1, lvl: "conf", inj: ["epaule"],
    c: "Répétitions nettes, transition fluide, sans kipping. Garde toujours 2 répétitions en réserve." },
  lsit: { n: "L-sit", m: "Abdos, fléchisseurs de hanche, triceps", g: "skill", t: "skill", eq: [], img: null, q: "l sit progression tutorial", k: "temps", inj: ["poignet"],
    c: "Sur deux chaises, des parallettes ou les barres de dips, bras tendus, lève les jambes à l'horizontale. Genoux pliés pour commencer." },

  // ---------- Cardio ----------
  hiit: { n: "HIIT vélo", m: "Cardio", g: "cardio", t: "cardio", eq: ["velo"], img: "Bicycling_Stationary", q: "4x4 interval training bike", k: "bloc",
    c: "3 min d'échauffement, puis 3 × (4 min à 85-90 % de ta FC max, effort 8/10, + 3 min facile)." },
  hiitc: { n: "Fractionné course", m: "Cardio", g: "cardio", t: "cardio", eq: [], img: null, q: "interval running 30 30", k: "bloc", inj: ["cheville", "genou"],
    c: "5 min de footing facile, puis 2 × 8 × (30 s vite, 30 s lent), 3 min de marche entre les deux blocs." }
};

// Exercices de l'ancien carnet (v3) : mêmes identifiants, rien à convertir.
export function exo(id, overrides) {
  const base = EXOS[id];
  const o = overrides && overrides[id];
  if (!base && !o) return { n: "Exercice supprimé", m: "", g: "", t: "iso", eq: [], c: "", img: null, q: "" };
  return Object.assign({}, base || { m: "", g: o.g || "", t: o.t || "iso", eq: [], img: null }, o || {});
}

export function photos(e) {
  if (!e || !e.img) return [];
  const n = e.imgN || 2, out = [];
  for (let i = 0; i < n; i++) out.push("img/ex/" + e.img + "-" + i + ".jpg");
  return out;
}

export function video(e) {
  return "https://www.youtube.com/results?search_query=" + encodeURIComponent((e && (e.q || e.n)) || "");
}
