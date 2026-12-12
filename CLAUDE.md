# CLAUDE.md : passation du projet Bivaska

Ce fichier est lu automatiquement par Claude Code à l'ouverture du dépôt. Il contient tout ce qu'il faut pour reprendre le travail exactement là où il s'est arrêté, comme si c'était la même session. Lis-le en entier avant de toucher au code.

---

## 1. Avec qui tu travailles et comment

- **Tim**, francophone, porteur du projet. Le contexte personnel (métier, planning des sorties) n'est volontairement pas écrit ici : demande-le-lui si besoin.
- **Langue :** tout en français, tutoiement. Réponses courtes et directes : ce qui a changé, ce qu'il doit faire, puis une question s'il y a un vrai choix. Pas de récapitulatif des étapes techniques.
- **Il teste sur Android (Oppo Find X10 Pro, Chrome, appli installée) depuis décembre 2026** et sur PC ; avant, sur iPhone. L'appli doit rester correcte sur les deux : textes propres au téléphone via `IOS` (app.js) et les classes `only-ios` / `only-android`. Il envoie souvent des captures d'écran sans texte : déduis la demande de l'image (bug à corriger, image à intégrer, idée à ajouter).
- **Images :** il génère les gravures lui-même avec ChatGPT à partir des prompts de l'atelier (`docs/atelier-images.html`), puis te les envoie. Identifie chaque image à son contenu et range-la sur la bonne fiche.
- **Publication :** le dépôt est configuré pour que chaque modification soit commitée et poussée tout de suite. Annonce toujours la version publiée (« v0.9.xx ») et dis-lui de fermer puis rouvrir l'appli.
- **Toujours vérifier que GitHub Pages a bien publié** après un push (voir §6). Une publication a déjà échoué silencieusement : Tim ne voyait pas la nouvelle version.
- Il préfère qu'on agisse plutôt qu'on demande. Mais quand une idée est risquée (sécurité, droits, coûts), dis-le franchement, propose une meilleure version, puis fais ce qu'il décide.
- Il apprécie qu'on corrige les erreurs de sécurité dans ce qu'il envoie (recettes, astuces vues sur les réseaux), en lui disant lesquelles et pourquoi.

## 2. Le projet

**Bivaska** est une application web progressive (PWA) de bivouac et de survie, en JavaScript pur, sans framework ni étape de build.

- En ligne : https://bivaska.eu/ (GitHub Pages, branche `main`, racine du dépôt ; domaine réglé par le fichier `CNAME`, l'ancienne adresse timhurr.github.io/Sylva redirige).
- Dépôt : `Timhurr/Sylva`, compte GitHub **personnel** de Tim.
- **Objectif central :** aider quelqu'un qui est **seul, sans secours joignables**, en Belgique (Ardenne) et en Europe de l'Ouest. Tout doit marcher **hors ligne**.

### Ce que fait l'appli (onglets)
- **Aujourd'hui :** prochaine sortie, météo locale, alertes météo et alertes de saison (« En ce moment »), espèces de saison, bouton **SOS** (112, coordonnées GPS, SMS).
- **Carte :** Leaflet. Fonds IGN Belgique, plus MapTiler Outdoor et Satellite si une clé MapTiler est enregistrée. Styles (Naturel, Terminal vert rétro en vectoriel OpenFreeMap, Parchemin, Nuit rouge). Couches aires de bivouac et points d'eau (OSM/Overpass), Services (magasins, santé…), **Chasse** (SPW Wallonie), Mes spots. Toucher la carte pour placer un point ou « Y aller ». Guidage GPS intégré (à pied, vélo, voiture ; OSRM en ligne, flèche-boussole hors ligne). Trajet du journal en rouge.
- **En crise (bouton central) :** appeler le 112, blessé étape par étape, signaler sa présence, « Où je suis » (coordonnées, SMS, QR), « Que faire maintenant ? » (situations → fiches). Fonctionne sans réseau.
- **Identifier** (Apprendre > Reconnaître) : clé hors ligne par questions (plantes : port, feuilles, couleur ; champignons : dessous, couleur, anneau, volve, support). Caractères dans `identifier.js` (`SYLVA_TRAITS`). Pl@ntNet a été retiré (v0.9.93) : pas hors ligne, licence commerciale, clé à créer, risque d'erreur.
- **Apprendre :** fiches (Savoir-faire, 15 catégories), espèces (plantes, champignons, animaux, poissons), Guide de survie (17 chapitres). **Outils de terrain :** Prendre le pouls (minuteur et caméra expérimentale), Niveau et relief (pente, cuvette ou crête), Valeur R (isolation du sol). **S'entraîner :** Quiz (3 niveaux), Défis et badges.
- **Bivouac :** prochaine sortie (lieu par recherche, spot ou position, avec sa météo et sa vérification de chasse), « Au programme » (recettes et fiches ajoutées, qui remplissent le sac), **Journal de bord** (trajet GPS, notes, photos), Sac à dos (checklist modifiable avec photos), Anciens bivouacs (note sur 5, commentaire, journal), Carnet de spots.
- Thème jour, nuit ou automatique. Mode « Seul, sans secours » ou « Secours joignables » sur les fiches de premiers secours.

## 3. Architecture

Pas de build : les fichiers sont servis tels quels. **L'ordre de chargement compte** (voir `index.html`, fin du fichier) :

```
vendor/leaflet → data.js → especes_plus.js → especes_champignons.js → especes_regions.js → techniques_plus.js
→ illus.js → images.js → guide.js → secours_isole.js → noeuds_plus.js → classiques.js → abris_plus.js
→ poissons.js → astuces.js → cuisine_jeux.js → rvalue.js → materiel.js → vendor/qrcode.js → pret72.js → crise_plus.js → crise_vie.js → fabriquer.js → identifier.js → risques.js → app.js
```

| Fichier | Rôle |
|---|---|
| `index.html` | Toute l'interface (vues, panneaux, fenêtres modales). |
| `styles.css` | Thème clair et nuit (`html[data-theme="nuit"]`), composants. Couleurs en variables CSS (`--accent`, `--surface`, `--muted`, `--line`…). |
| `app.js` | Toute la logique (~2 700 lignes, une seule IIFE). |
| `sw.js` | Service worker : cache de l'appli, des images, des tuiles de carte. |
| `data.js` | Base : `SYLVA_ESPECES`, `SYLVA_TECHNIQUES`, `SYLVA_CATEGORIES`. |
| `especes_*.js` | Espèces supplémentaires (plantes, champignons, régions). |
| `techniques_plus.js`, `classiques.js`, `abris_plus.js`, `noeuds_plus.js`, `secours_isole.js`, `poissons.js`, `astuces.js`, `cuisine_jeux.js`, `rvalue.js` | Fiches, chapitres et compléments ajoutés par thème. Chaque fichier pousse dans les tableaux globaux et relie ses fiches aux chapitres. |
| `crise_vie.js` | Fiches Crises « vivre une crise qui dure » : hygiène, réhydratation, fièvre, traitements, personnes fragiles, animaux, moral, électricité. |
| `config.js`, `cloud.js` | Serveur Supabase (vide = appli sans compte). Compte par e-mail + mot de passe (création confirmée par code, mot de passe oublié par code, connexion par code toujours possible), accord nouvelles `profiles.news_optin`, synchronisation (`SYNC_KEYS`, jamais `sylva_ice`, garrot, clés, caches), signalements, idées, carte communautaire. Chargés avant `app.js` ; passerelle `window.SYLVA_APP`, crochets `SYLVA_MAP_HOOKS`. |
| `supabase/schema.sql`, `moderation.html`, `docs/SUPABASE.md` | Tables et règles RLS (testées sur un Postgres local), page de modération pour Tim, guide de mise en route. |
| `fabriquer.js` | Catégorie « Fabriquer » : charbon, colle de résine, eau de cendres, savon, saponaire, bougie de suif. |
| `pret72.js`, `crise_plus.js` | Prêt 72 h (kit, pays) et fiches de crise (catégorie « Crises », chapitre `crises`). |
| `risques.js` | Sites nucléaires (`SYLVA_RISQUES`, positions approximatives) et liens officiels Seveso par pays. |
| `vendor/qrcode.js` | Générateur de QR (MIT, Kazuhiko Arase), pour partager sans réseau. |
| `guide.js` | `SYLVA_GUIDE` : les chapitres du guide. |
| `illus.js` | Illustrations SVG de secours (`SYLVA_ILLUS`), utilisées quand une fiche n'a pas de gravure. |
| `images.js` | `SYLVA_IMAGES` : liste des fichiers `img/*.webp`. **Généré** par `tools/add_images.py`. |
| `img/` | Gravures WebP (840 px max, qualité 58). |
| `docs/atelier-images.html` | L'atelier d'images : prompts ChatGPT par fiche, style imposé. |
| `docs/SOURCES.md` | Sources et licences des contenus. |
| `tools/` | Tests, ajout d'images, changement de version. |

### Modèles de données

**Fiche** (`SYLVA_TECHNIQUES`) :
```js
{ id, cat /* une des SYLVA_CATEGORIES */, titre, illus /* clé SVG de secours */, intro, etapes: [..],
  attention: [..], source, priorite?: true,
  isole?: [..] /* étapes « Seul, sans secours » */, alerte?: [..] /* signes qui doivent faire sortir */,
  recette?: { jeu, cuisson?, effet?, tags?: [], ingredients: [], niveau, niv } }
```

**Espèce** (`SYLVA_ESPECES`) : `{ cat, id, nom, latin, niveau: "ok"|"caution"|"danger"|"info", statut, saison, mois, zones, resume, identification, sosies: [{nom, niveau, diff}], usages, notes: {BE} }`. `cat` vaut plante, champignon, animal ou poisson.

**Chapitre** (`SYLVA_GUIDE`) : `{ id, titre, sections: [{ titre, p?: [], liste?: [], etapes?: [], encadre?: {type, titre, texte} }], fiches: [ids], especes?: [ids] }`.

Catégories actuelles : Priorités, Crises, Eau, Équipement, Feu, Abri, Nœuds, Orientation, Déplacement, Secours, Premiers secours, Nourriture, Pêche, Recettes du feu, Faune et traces, Éthique. Une nouvelle catégorie demande aussi un raccourci dans `index.html` (`.skill-grid`, `data-learn-fiches="<catégorie>"`).

### Utilitaires de `app.js`
`$`, `$all`, `esc` (échappement HTML, à utiliser **partout**), `norm` (minuscules sans accents), `uid`, `load(clé, défaut)` / `save(clé, valeur)` (localStorage JSON, protégés par try/catch), `toast`, `openModal` / `closeModal`, `showView`, `learnShow`, `openTechnique(id)`, `openEspece(id)`, `idbDo` (IndexedDB pour les photos), `resizeImage`, `spotPhotoUrl`, `distKm`, `fmtKm`, `refPoint`, `getTrip`, `getPlan`, `getChecklist`, `getSpots`, `getHist`, `TECHS`, `ESPECES`, `IMGS`, `me` (position `[lat, lon, précision]` ou `null`), `map`, `layers`.

Langues : français (source), anglais et néerlandais (voir §10, v0.9.103 à v0.9.107).

Toutes les données utilisateur sont **sur le téléphone**, clés `sylva_*` dans localStorage (par exemple `sylva_trip`, `sylva_spots`, `sylva_checklist`, `sylva_plan`, `sylva_hist`, `sylva_journal`, `sylva_mtkey` pour MapTiler) et photos dans IndexedDB. Il n'y a **aucun serveur à nous**.

## 4. Images et atelier

- Nommage dans `img/` :
  - `<id>.webp` : image principale d'une fiche ;
  - `esp_<id>.webp` : gravure d'une espèce (planche de guide naturaliste, sans personne ; prompts dans l'atelier, groupes « Espèces ») ;
  - `<id>_<n>.webp` : étape n ;
  - `<id>_seul_<n>.webp` : étape n du mode « Seul, sans secours » ;
  - `chap_<id>.webp` : couverture de chapitre.
- Ajouter des images : `python3 tools/add_images.py chemin/a.png rj_pemmican chemin/b.png ps_tique` (convertit, puis régénère `images.js`).
- **Remplacer une gravure existante :** le service worker garde les images d'une version à l'autre (cache d'abord). Après `add_images.py`, incrémente son numéro dans `IMG_REV` (`app.js`, juste avant `var IMGS`), par exemple `{ pluie: 2 }`, sinon l'iPhone garde l'ancienne.
- **Style imposé** (dans tous les prompts) : gravure à la plume, hachures fines, lavis aquarelle sourd, papier parchemin vieilli, tons sépia chauds ; **une seule personne**, aucun compagnon ; **aucun texte**, lettre ni chiffre ; format paysage 4:3.
- **Nœuds :** les IA inventent les croisements. Méthode retenue : Tim fait le nœud avec une vraie corde, le photographie à chaque étape, et ChatGPT redessine la photo dans le style. Le prompt est dans la section « Nœuds : phase 2 » de l'atelier. Ne jamais générer de schéma de nœud en SVG ou en 3D : ça a été essayé et jugé faux.
- Après un ajout de fiche, ajoute son prompt dans `docs/atelier-images.html` (tableau `ITEMS` : `[fichier, groupe, titre, sujet en anglais, prioritaire 0/1, à vérifier 0/1]`). L'atelier est aussi publié comme artefact claude.ai dans le compte de Tim. Si tu n'y as pas accès, la copie du dépôt fait foi.
- Vérifie chaque image reçue : une image qui contredit la fiche (par exemple des champignons sauvages sur une recette « champignons du commerce ») doit être signalée à Tim.

## 5. Ajouter du contenu

- **Fiches ou recettes :** dans un fichier de thème existant (ou un nouveau fichier, à ajouter **à la fois** dans `index.html` avant `app.js` et dans la liste `LOCAL` de `sw.js`). Pousse dans `SYLVA_TECHNIQUES` en évitant les doublons d'`id`, puis relie aux chapitres (`fiches` d'un chapitre de `SYLVA_GUIDE`).
- **Recettes du feu** (`cuisine_jeux.js`) : inspirées de jeux vidéo, le jeu est cité avec la mention « Non officiel : Bivaska n'est affiliée à aucun éditeur… ». Les textes sont réécrits, rien n'est copié. Chaque recette a un niveau 1 Novice, 2 Apprenti ou 3 Maître trappeur (tableau `NIV`).
- **Relis toujours la sécurité** de ce que Tim envoie et corrige-la en le lui disant. Points déjà rencontrés :
  - champignons : du commerce uniquement ;
  - volaille et porc cuits à cœur ;
  - ne jamais chauffer une boîte de conserve fermée ;
  - pas de pierre de rivière dans le feu ;
  - jerky et pemmican maison : se conservent quelques jours ou semaines, pas indéfiniment ;
  - pas d'eau bouillante dans les sachets plastique ;
  - if, muguet, colchique : sosies mortels ;
  - méthodes de pêche interdites (nasse, ligne à ressort) : réservées à une vraie détresse ;
  - un filtre à mèche ne purifie pas l'eau.

## 6. Version, tests, publication

1. **Changer la version à chaque publication** : `sh tools/bump.sh 0.9.54`. Ça met à jour `VERSION` dans `app.js` et le nom de cache dans `sw.js`. Sans ça, les iPhones gardent l'ancienne version. La version actuelle est dans `app.js`, ligne `var VERSION`.
2. **Tests** (Node et Playwright, Chromium déjà installé dans l'environnement Claude Code distant) :
   - `node tools/tests/fulltest.js` : 27 vérifications (navigation, fiches, scan simulé, météo simulée, thème nuit…). Tout doit être `OK`. La seule alerte tolérée est « Fiches sans illustration gravée », tant que Tim n'a pas envoyé l'image.
   - `node tools/tests/offline.js` : mode avion avec service worker. Toutes les images doivent être en cache (`imgs: N/N`).
   - Pour une nouvelle fonction, écris un petit test Playwright du même modèle (serveur local sur le port 8766, Leaflet simulé, services externes simulés avec `page.route`). L'environnement ne joint pas les services externes (MapTiler, SPW, OpenFreeMap…) : simule-les et dis à Tim ce qui reste à vérifier sur son iPhone.
3. **Commit** en français : `V0.9.xx : description courte`, avec les lignes d'attribution demandées par l'environnement.
4. **Push** sur `main`. GitHub répond parfois en erreur 500 : réessaie en boucle (jusqu'à 8 fois, 20 s d'écart).
5. **Mets à jour le journal de développement (§10)** à la fin de la session.
6. **Vérifie la publication** :
   ```sh
   gh api repos/Timhurr/Sylva/actions/runs --jq '.workflow_runs[0]|.head_sha[0:7]+" "+.status+" "+(.conclusion//"")'
   ```
   Attends `completed success` pour ton commit. En cas d'échec, pousse un commit vide pour relancer.

## 7. Règles non négociables

- **Aucune clé ni secret dans le dépôt** : il est public. Les clés Pl@ntNet et MapTiler sont saisies par l'utilisateur dans Réglages et gardées dans le localStorage du téléphone. Si Tim colle une clé dans la conversation, ne la mets pas dans le code : rappelle-lui de la coller dans Réglages. Aucune donnée personnelle de Tim (adresse e-mail, employeur) dans le dépôt.
- **Droits d'auteur :**
  - pas de copie de livres (par exemple *Bushcraft 101*, les guides de nœuds DK), de PDF protégés ni d'images trouvées sur TikTok ou les réseaux ;
  - on réécrit le savoir-faire avec nos mots, ou on s'appuie sur le domaine public (Nessmuk, Kephart, Beard…) ;
  - pas d'imitation de visuels de jeux : ni logos, ni personnages, ni interfaces. Par exemple, pas de Pip-Boy : à la place, le style original « Terminal ».
  - pas de photo de personnalité publique.
- **Sécurité médicale :** l'appli aide quelqu'un de seul, mais ne remplace pas les secours. Pas de diagnostic présenté comme sûr. Les mesures (pouls par caméra, relief) sont marquées « repère » ou « expérimental ». Toujours garder la voie vers le 112.
- **Pas d'IA qui invente des réponses** sur les urgences : un module « Demande à Bivaska » a été fait puis retiré à la demande de Tim. Ne pas proposer de modèle de langage local pour les conseils médicaux.
- **Hors ligne d'abord :** toute nouvelle fonction doit avoir un comportement sans réseau (cache, message clair).
- **Accessibilité et iPhone :** zones tactiles larges, `aria-label` sur les boutons-icônes, pas de `alert()` bloquant hors confirmation, `inputmode="decimal"` en `type="text"` pour les nombres à virgule.

## 8. Services externes et licences

| Service | Usage | Remarque |
|---|---|---|
| IGN Belgique CartoWeb | Fond de carte par défaut | Données ouvertes, usage commercial possible. Zoom natif 17. |
| MapTiler (Outdoor, Satellite) | Fonds de carte avec la clé de l'utilisateur | Clé restreinte au domaine `bivaska.eu` (et `?` pour les requêtes sans origine). Formule gratuite = usage personnel ; pour la version payante : formule Flex (30 $/mois, 25 000 sessions, puis 2,50 $ / 1 000) et clé intégrée à l'appli. **Téléchargement en masse interdit** (art. 6.3) : pas de préchargement MapTiler, packs hors ligne seulement avec un contrat Custom. |
| OpenFreeMap + MapLibre GL (`vendor/maplibre/`) | Fond mondial « OpenFreeMap » (style liberty) et style vectoriel « Terminal » | Gratuit, usage commercial autorisé. |
| Overpass (OpenStreetMap) | Bivouacs, points d'eau, services | Usage léger ; données ODbL à attribuer. Serveurs essayés dans l'ordre : overpass-api.de, overpass.private.coffee, overpass.kumi.systems. |
| Nominatim | Recherche de lieu | 1 requête par seconde maximum. |
| Open-Meteo | Météo, altitude (relief) | Gratuit pour un usage non commercial : licence payante à prévoir. |
| OSRM (routing.openstreetmap.de, FOSSGIS) | Itinéraires à pied, vélo, voiture | Serveur de démonstration : prévoir un service payant pour une version commerciale. |
| SPW Wallonie `APP_DNFEXT/CHASSE_DATEFERM` (couche 1, territoires) | Chasses annoncées et fermetures de chemins | Wallonie seulement. Le format exact des dates n'a pas pu être vérifié depuis l'environnement de test : `parseDates` accepte `JJ/MM/AAAA` et `AAAA-MM-JJ`. Carte officielle : https://portalarcgis.spw.wallonie.be/portail/apps/experiencebuilder/experience/?id=ef94a8903433442f8082f3cdf5c7d3bd |

Les fonds retirés à la demande de Tim sont OpenStreetMap standard, OpenTopoMap, Plan IGN France et le satellite Esri : ne pas les remettre sans qu'il le demande. L'idée d'utiliser Google Maps ou Google Places a été écartée : clé payante, conditions incompatibles avec le hors ligne.

## 9. Ce qui reste à faire

**Après le premier test terrain :**
- Confirmer avec Tim, sur son iPhone : l'alerte chasse sur le lieu (rouge, orange, verte ou message d'erreur), le niveau à bulle, le pouls par caméra, le guidage GPS en marche réelle, le journal de bord.
- Si l'alerte chasse ne correspond pas à la carte officielle, inspecter le format réel des champs `LISTOFDATE*` du service SPW et corriger `parseDates` / `chasseDates` dans `app.js`.
- Idées proposées et pas encore faites :
  - « Préparer la sortie » : télécharger d'un coup la carte, les services, la météo et la chasse d'une zone ;
  - annonces vocales du guidage ;
  - « Retour à la voiture » ;
  - message de sécurité à un proche (lieu, heure de retour prévue) ;
  - mode économie de batterie.

**Contenu :**
- Étapes illustrées des nœuds restants (voir « Nœuds : phase 2 » dans l'atelier), à partir des photos de Tim.
- Encadrés « Conseil de terrain » dans les fiches, d'après les retours du test.

**Avant de vendre Bivaska :**
- Licences des services listés au §8 avant tout usage commercial.
- Conditions d'utilisation et avertissement médical.

### Accès gratuit / compte / abonnement
Règle : **ce qui peut sauver une vie reste gratuit et sans compte** (mode crise, premiers secours, plantes toxiques, Prêt 72 h, carte en ligne, météo, alertes). Le compte gratuit ajoute la sauvegarde. La version payante (abonnement ou achat à vie) débloque le reste. Les prix et l'analyse de marché ne sont **pas** dans ce dépôt public : ils sont dans le projet claude.ai « Perso » de Tim (`claude/sylva-modele-economique.md`).

### Feuille de route « Crise & résilience » (validée avec Tim le 16/11/2026)
Phase 1, faisable dans la PWA actuelle :
1. Tableau d'autonomie (eau, nourriture, énergie en jours, depuis le stock Prêt 72 h et le foyer).
2. Rester chez soi (bug-in) : eau cachée dans le logement (ballon d'eau chaude après coupure, réservoir de la chasse d'eau à traiter ; **jamais l'eau des radiateurs**, chargée d'additifs), couper gaz, eau, électricité, calfeutrer une pièce.
3. Premiers secours en arbre de décision (hémorragie massive, garrot avec minuteur de l'heure de pose, voies aériennes, respiration, choc, hypothermie) : gros caractères, **relecture obligatoire par un professionnel avant la sortie publique**, renvoi vers une formation.
4. Radio : guide des canaux (PMR446, CB), écoute des radios publiques, calcul de portée théorique (horizon radio d ≈ 3,57 × (√h1 + √h2) km). Rappels : aucun canal PMR n'est surveillé par les secours ; la VHF marine canal 16 demande une licence sauf détresse ; les grandes ondes RTBF et France Inter n'émettent plus.
5. Sites à risque : centrales nucléaires et sites Seveso sur la carte, zones de planification d'urgence officielles, vent prévu affiché à titre indicatif. **Pas de cône de dispersion calculé ni d'itinéraire d'évacuation généré** : la consigne officielle est de se mettre à l'abri et d'évacuer seulement sur ordre ; un faux panache pourrait faire sortir les gens au mauvais moment. Conseil générique gardé : dehors, s'éloigner en travers du vent.
6. Troc et rationnement : valeurs d'échange, rationner sans danger (repères officiels d'apport énergétique), discrétion à la maison.
7. Communiquer et s'orienter sans réseau : échange par QR, morse lu par la caméra, nord par le soleil et les étoiles, navigation à l'estime.
8. Rétention : exercices de 2 minutes, exercice familial mensuel.
Phase 2, appli native (Capacitor) : radios Meshtastic en Bluetooth, notifications locales de péremption (tous les 6 mois), packs pays hors ligne (Protomaps), Wikipédia hors ligne (licence CC BY-SA, usage commercial permis avec attribution ; WikiHow est non commercial, donc exclu).

## 10. Journal de développement

À mettre à jour **à la fin de chaque session de travail** (le plus récent en haut, quelques lignes) : ce qui a été fait, ce qui est en cours, ce que Tim doit vérifier sur son iPhone. C'est ce qui permet à une autre session de reprendre au milieu d'un chantier.

### 2026-11-10 · v0.9.56
- Ajouté dans Outils de terrain : Clarté de l'eau (photo d'une bouteille devant un trait noir, contraste et teinte → préfiltrage conseillé ; dit toujours de traiter l'eau), Ciel et soleil (photo vers le ciel, seuil d'Otsu sur le canal bleu → % de ciel ; course du soleil calculée pour le lieu et la date de la sortie), Télémètre (clinomètre : angles de visée du sommet et de la base via `deviceorientation`, caméra en fond ; distance d'un objet de hauteur connue, ou hauteur d'un arbre à distance connue avec rayon de chute). Réglages : export GPX et KML (spots, bivouac, voiture, trajet) pour ATAK, iTAK, Garmin, OsmAnd.
- Écartés à dessein (ne pas refaire sans en reparler avec Tim) : écoute acoustique de nuit (Safari coupe le micro écran verrouillé, et une fausse alerte ou une alerte manquée est dangereuse), diffusion CoT en UDP vers ATAK (impossible depuis un navigateur : l'export KML/GPX le remplace), détecteur magnétique de métaux ou de câbles (iPhone n'expose pas le magnétomètre au web, et promettre de détecter des munitions enfouies serait dangereux).
- À vérifier par Tim sur iPhone : autorisation caméra et capteurs du télémètre, résultats des photos d'eau et de ciel en conditions réelles, ouverture des fichiers GPX/KML.

### 2026-11-10 · v0.9.55
- Révision complète : 366 fiches, espèces et chapitres ouverts sans erreur ; tous les écrans en jour, nuit et économie, sur iPhone SE et 13 ; aucune erreur console ; mode avion OK (243/243 gravures). Zones tactiles des liens et puces agrandies (44 px utiles). « Préparer la sortie » vérifie aussi les gravures hors ligne, demande le stockage persistant et affiche la place occupée.
- Ajouté dans la fenêtre SOS : signal lumineux SOS en morse (blanc ou rouge, écran maintenu allumé), sifflet de détresse (3 coups à 3,15 kHz puis pause, Web Audio), « Mes infos d'urgence » (groupe sanguin, allergies, traitements, contact ; uniquement sur le téléphone, et conseil de remplir la fiche médicale iPhone).
- À vérifier par Tim sur iPhone : volume du sifflet (le bouton silencieux de l'iPhone coupe le son web), signal lumineux à luminosité maximale.

### 2026-11-10 · v0.9.54
- Fait : onglet Bivouac, « Préparer la sortie » (télécharge cartes IGN + MapTiler Outdoor sur 2,5 km aux zooms 11 à 16, météo, chasse, services, relief) ; « Prévenir un proche » (SMS avec lieu, coordonnées, retour prévu, alerte 2 h après) et « Je suis rentré » ; « Ma voiture est garée ici » et « Retour à la voiture » (guidage, marche hors ligne) ; économie de batterie (thème nuit forcé, GPS économe hors guidage, alerte 20 % là où l'API batterie existe, donc pas sur iPhone) ; annonces vocales du guidage (bouton 🔊 dans le panneau).
- À vérifier par Tim sur iPhone : envoi du SMS (format `sms:` iOS), voix en français pendant le guidage, durée et poids de « Préparer la sortie ».

### 2026-11-10 · v0.9.53
- Fait : calculateur de valeur R et fiche « Isolation du sol » (avec sa gravure) ; retrait de « Demande à Bivaska » ; fonds de carte réduits à IGN Belgique, MapTiler Outdoor et MapTiler Satellite ; passation (ce fichier, `tools/`, `docs/BASCULE.md`, copie de l'atelier).
- En cours : rien.
- À vérifier par Tim sur iPhone : alerte chasse sur son lieu de bivouac (couleur et dates cohérentes avec la carte officielle SPW), niveau à bulle, pouls par caméra, guidage GPS en marchant, journal de bord pendant une sortie.

### 2026-11-09 · v0.9.34 à v0.9.52
- Raccourcis Savoir-faire, programme du bivouac qui remplit le sac, lieu et météo de la sortie, anciens bivouacs, guidage GPS (pied, vélo, voiture), services autour, recettes du feu (42 recettes et niveaux), journal de bord, quiz, badges, alertes de saison, chasse SPW, pouls, niveau et relief, MapTiler.

- **v0.9.57** : « Mon matériel » (onglet Bivouac). Catalogue `materiel.js` (26 produits, valeurs fabricant ou test avec lien source), recherche marque/modèle, bouton « Chercher en ligne », saisie manuelle (`sylva_gear`). Le matériel coché forme le groupe « Mon matériel » du sac à dos (poids total, 3 objets les plus lourds). Le calculateur de valeur R propose ses matelas (★) et ses sacs ; « Préparer la sortie » compare matelas et sac à la nuit prévue (`gearNightCheck`). Test : `tools/tests/geartest.js`.

- **v0.9.58** : bouton « ± » devant chaque champ de température (le pavé numérique de l'iPhone n'a pas de « - ») : calculateur de valeur R et sacs dans « Mon matériel ». La fenêtre « Ajouter du matériel » affiche le catalogue par catégorie (puces) avant toute recherche ; la recherche montre tous les résultats, toutes catégories.

- **v0.9.59** : nouvelle gravure « Récupérer l'eau de pluie » (mains corrigées). Ajout de `IMG_REV` pour forcer le rechargement d'une gravure remplacée. Connecteur Adobe essayé : il ne peut pas redessiner une partie d'image (pas de remplissage génératif) et refuse les URL github.io ; les mains se corrigent dans ChatGPT (prompt complet avec bloc HANDS).

- **v0.9.60** : nouvelle gravure « Filtre improvisé » (mains corrigées), `IMG_REV` filtre: 2.

- **v0.9.61** : carte : parkings publics dans la couche Services (OSM `amenity=parking`, privés exclus ; type, places, gratuit/payant), police passe en 👮. Outil « Mesurer » (bouton règle) : points posés au toucher, distance cumulée, temps à pied à 4 km/h, « Depuis moi », retour, effacer (`meas`, test `tools/tests/measuretest.js`). `fulltest.js` : date de sortie relative à aujourd'hui.

- **v0.9.63** : retrait de `camionneur_1` et `tourmort_4` (même dessin, nœud faux d'après Tim). Les deux étapes sont ajoutées en tête de « Nœuds : phase 2 » dans l'atelier, à refaire à partir d'une photo.

- **v0.9.64** : `prusik_1` = copie de `pecheur_4` (double nœud de pêcheur qui ferme l'anneau), en attendant une photo de Tim de l'anneau fermé.

- **v0.9.65** : carte, bouton « Mes spots » (épingle, en haut de la colonne) : liste des spots triée par distance (position GPS, sinon centre de la carte), recherche par note ou type, filtres par type ; toucher un spot centre la carte dessus et ouvre sa fiche (GPS, Modifier, Supprimer). Colonne de boutons resserrée sur petits écrans. Test : `tools/tests/spotstest.js`.

- **v0.9.66** : Tim voyait « OpenStreetMap indisponible ». Requêtes Overpass passées par `overpass()` : une seule à la fois (le bouton ↻ en lançait deux en même temps, et overpass-api.de refuse au-delà de 2 par appareil), délai de 30 s, puis serveurs de secours overpass.private.coffee et overpass.kumi.systems. Test : `tools/tests/overpasstest.js`.

- **v0.9.67** : le bouton ↻ de la carte charge toujours la **zone affichée à l'écran** (avant : la position GPS, donc la maison de Tim au lieu de son spot). `sylva_osm` et `sylva_poi` gardent jusqu'à 6 zones (`zoneGet`, `zonePut`, `zoneEls`, `zoneFresh`), pour qu'une zone n'écrase plus l'autre. « Préparer la sortie » garde aussi les bivouacs et l'eau du lieu.

- **v0.9.68** : Overpass surchargé répond parfois HTTP 200 avec une liste vide et une `remark` d'erreur (« Query timed out ») : c'est maintenant traité comme un échec (serveur suivant, rien d'enregistré). Délai serveur 40 s, client 50 s. Le bouton ↻ annonce le résultat des services (nombre de lieux, aucun, ou serveurs saturés). À vérifier par Tim : services autour de son spot de Nisramont.

- **v0.9.69** : le bandeau « Bivouac le plus proche » part de l'endroit regardé (centre de la carte ; la position GPS seulement si la carte est centrée sur toi à moins de 1,5 km, `mapRefPoint`) et se met à jour quand la carte bouge. Une zone pas encore chargée se charge seule quand la carte s'arrête dessus (zoom ≥ 11, en ligne ; `loadOsm(force, at)`). Test : `tools/tests/cardtest.js`.

### 2026-11-15 · retour du premier test terrain (Engreux, 13-14 novembre)
- Tim a campé près d'Engreux (pas Nisramont), sous tarp. Recette « ragoût de bœuf » : réussie. Télémètre : apprécié. Il a ignoré le conseil de pente (niveau et relief) et a glissé un peu dans la nuit.
- Problèmes : guidage GPS « pas trop ça » (détails à demander) ; parkings chargés seulement une fois sur place.
- **v0.9.70** : `preloadTripZone()` garde services, parkings, bivouacs et eau autour du lieu de la sortie dès qu'il est enregistré (et au démarrage, en ligne), sans ouvrir la carte.

- **v0.9.71** : carte lente à charger. (1) Le service worker listait tout le cache de tuiles (jusqu'à 4 000) après **chaque** nouvelle tuile pour le limiter : 20 tuiles = 20 listes en parallèle, ~0,6 s sur Chromium PC, bien plus sur iPhone. Maintenant une fois toutes les 150 tuiles. (2) La carte démarrait sur la vue d'ensemble puis sautait au GPS au zoom 14 (deux chargements complets) : elle repart de la dernière vue (`sylva_mapview`) ou du lieu de la sortie, et ne recentre au premier point GPS que s'il est hors de l'écran. (3) `keepBuffer: 3`. Le serveur IGN reste plus lent que MapTiler (CDN).

### 2026-11-15 · v0.9.72 : virage « Prêt 72 h » (grand public, préparation aux crises)
- Décision de Tim : ne pas se limiter au bivouac en Belgique, viser L'application de survie grand public, en profitant des campagnes officielles (lignes directrices UE du 3 novembre 2026 : 72 h d'autonomie par foyer ; guide du Centre de crise belge d'octobre 2026 ; Journée européenne de la préparation chaque 23 octobre à partir de 2027). Ordre prévu : Europe d'abord (base commune 72 h), puis le monde ; langues EN, NL, DE, ES ; app native sur les stores.
- Fait : `pret72.js` (kit `SYLVA_KIT72` calculé selon le foyer, pays `SYLVA_PAYS72` — attention, `SYLVA_PAYS` existe déjà pour les régions d'espèces —, 8 fiches catégorie « Crises » et chapitre `crises`). Vue `view-pret` (Kit, Stock avec péremptions, Plan familial partageable, Pays, Crises), carte « Prêt pour 72 heures ? » sur Aujourd'hui (anneau de progression, alerte si périmé). Données : `sylva_pret`. Raccourci Crises dans Savoir-faire. Prompts des 9 gravures dans l'atelier (groupe « Crises »). Test : `tools/tests/prettest.js`.
- Correctif au passage : « Coucher du soleil NaN h NaN » quand la météo n'a pas d'heure de coucher.
- Suite proposée : traduction anglaise, puis app native (Capacitor) ; relecture des fiches Crises par un secouriste / la protection civile.

- **v0.9.73** : Réglages > Pays et Langue. `sylva_country` (détecté à la 1re ouverture depuis la langue du téléphone, sinon BE) ; `applyCountry(c)` adapte les espèces (`sylva_region`), Prêt 72 h (numéros, alertes ; Allemagne ajoutée : NINA, BBK) et la carte (hors Belgique, passe sur MapTiler Outdoor si une clé existe, car IGN BE ne couvre que la Belgique). Langue : seul le français existe, EN/NL/DE/ES affichés « bientôt ». À faire pour l'international : fond de carte mondial sans clé (style naturel OpenFreeMap), puis traduction (interface d'abord, fiches ensuite).

- **v0.9.74** : « Préparer la sortie » ne télécharge plus les tuiles MapTiler (conditions MapTiler Cloud art. 6.3 : téléchargement en masse interdit sans accord écrit ; seul le cache personnel des tuiles affichées est permis, art. 5.7). Seules les cartes IGN sont préchargées. MapTiler : Free = non commercial ; Flex 30 $/mois pour 25 000 sessions puis 2,50 $ / 1 000 ; hors ligne en masse = contrat Custom à négocier.

- **v0.9.75** : fond **OpenFreeMap** (`ofm`, style vectoriel « liberty » via MapLibre GL + maplibre-gl-leaflet, déjà chargés pour Terminal) : monde entier, gratuit, sans clé, usage commercial autorisé. `defaultBasemap()` : IGN en Belgique, OpenFreeMap ailleurs ; `applyCountry` bascule hors Belgique sur MapTiler Outdoor si clé, sinon OpenFreeMap. Rendu réel non testable ici (unpkg et OpenFreeMap injoignables) : à vérifier par Tim. Pas d'ombrage du relief ni de courbes de niveau dans ce style.

### 2026-11-16 · v0.9.76 : phase 1 « Crise & résilience »
- **Tableau d'autonomie** (Prêt 72 h > Kit, et carte Aujourd'hui) : réserves `d.res` (eau L, repas, charges de batterie, cartouches) → jours par ressource et minimum (`autonomie`, `fmtJ`). Articles de saison dans le kit (hiver / été).
- **Blessé : étape par étape** (bouton rouge dans la fenêtre SOS, `modalBlesse`, arbre `BL`) : danger, hémorragie (garrot ou compression), conscience, respiration (PLS ou réanimation), respiration difficile, choc, tête et colonne, froid. **Minuteur de garrot** (`sylva_garrot`), visible dans SOS et l'arbre. **À faire relire par un professionnel avant la sortie publique.**
- Nouvelles fiches (`crise_plus.js`) : eau cachée du logement (jamais les radiateurs), couper gaz/eau/électricité, calfeutrer une pièce, troc et rationnement, radio, trouver le nord avec le soleil, **réanimation cardio-pulmonaire `ps_rcp`** (manquait).
- Outils de terrain : **Trouver le nord** (`sunAzAlt`, cadran, sans GPS : position GPS, sinon lieu de sortie, sinon centre du pays), **Portée radio** (horizon radio 4,12 × (√h1 + √h2) km), **Lire le morse** (caméra, luminosité au centre, seuil adaptatif, expérimental).
- Carte : couche **Risques** (centrales et sites nucléaires BE, NL, FR, CH, cercle ~20 km indicatif, vent actuel indicatif Open-Meteo dans la bulle, consignes « se mettre à l'abri », liens Seveso officiels). Pas de panache calculé (voir feuille de route).
- **QR codes** sans réseau : plan familial (Prêt 72 h > Plan) et position (SOS). **Exercice du jour** de 2 minutes sur Aujourd'hui avec série de jours (`sylva_drill`).
- Prompts des 7 nouvelles gravures dans l'atelier. Tests : `tools/tests/crisetest.js`.
- Reste de la phase 1 : sites Seveso en données (aujourd'hui : liens officiels).

- **v0.9.77** : outil **Revenir sans GPS** (navigation à l'estime : pas détectés par l'accéléromètre, cap par la boussole, longueur de pas réglable, flèche et cap du retour ; `est`, `sylva_estime` ; écran allumé obligatoire sur iPhone). **Exercice en famille** proposé une fois par mois, le samedi, dans l'exercice du jour (`sylva_famdrill`). À vérifier par Tim : comptage des pas en marchant, flèche du retour.

- **v0.9.78** : identité visuelle **Feu de camp** (choisie par Tim parmi 3 maquettes) : nuit chaude `#0E1310`, lumière des braises `--accent:#F0A848` / `--glow`, cartes en verre fumé, hero avec la gravure `chap_campement` et lueur du feu, bouton scan et boutons principaux en braise. Polices locales `fonts/` (Fraunces pour les titres et chiffres, Instrument Sans pour le texte, sous-ensembles woff, licence OFL) ; Manrope retirée. Thème nuit par défaut (`themePref`), jour retravaillé dans le même esprit. Bug : `function hm(m)` du ciel écrasait `hm(iso)` (« Coucher du soleil NaN ») → renommée `hmMin`.

- **v0.9.79** : **icônes refaites** (choix de Tim : tente sous la lune + médaillon). Icône d'appli : tente sous la lune (`icons/`, plus `icon-maskable-512.png`). Jeu d'icônes maison dans `tools/icons.py` (≈ 70 tracés, trait 1,7, forme pleine en « ombre de braise ») : `python3 tools/icons.py` réécrit le sprite entre `<!--ICONS-->` et `<!--/ICONS-->` dans `index.html`. Dans le code : `ic("feu")` (icône seule) et `med("feu", "c-amber")` (médaillon éclairé). Emojis remplacés (outils, badges, services de la carte, SOS, voiture, son). Sur iPhone, la nouvelle icône d'accueil n'apparaît qu'en supprimant puis réinstallant l'appli.

- **v0.9.80** : espèces au style des gravures. Partout (listes, de saison, scan, comparaison des sosies), une espèce montre sa gravure `img/esp_<id>.webp`, sinon un médaillon de sa catégorie : plus de mélange photos / lettres. Les vraies photos Wikimedia restent dans la fiche, section « En photo » (l'espèce et ses sosies, crédits), car une gravure seule ne suffit pas pour identifier sans danger. Atelier : 139 prompts « Espèces » (toxiques et comestibles prioritaires), chaque gravure à comparer à une vraie photo avant intégration.

- **Génération automatique des gravures** : workflow GitHub « Générer des gravures » (`.github/workflows/gravures.yml`, lancé à la main par Tim dans l'onglet Actions) → `tools/gen_images.js` lit les prompts de l'atelier, appelle l'API OpenAI (`images/edits`, modèle `gpt-image-2` par défaut, image de style `img/ps_pls.webp`) avec le secret `OPENAI_API_KEY`, et pousse les PNG dans `gravures/` sur la **branche `gravures`** (jamais sur `main`). Vérifier chaque image (exactitude botanique pour les espèces), puis l'intégrer avec `tools/add_images.py` sur `main`. Coût ≈ 4 à 6 centimes par image en qualité medium.

- Prompts des espèces : description botanique précise en anglais pour chacune des 139 espèces dans `tools/esp_desc.py` (quoi dessiner, critères, erreurs à éviter), injectée dans l'atelier par `python3 tools/esp_inject.py` (`ESP_DESC`). Corriger une description là, puis réinjecter. Lot 1 : if et œnanthe refusés (feuilles fausses), digitale, muguet, douce-amère intégrés.

- **v0.9.82 à v0.9.87** : les 139 espèces ont leur gravure (générées par l'API, chacune vérifiée ; refaites : if, œnanthe, oseille, cortinaire). Claude lance lui-même le workflow : `gh api -X POST repos/Timhurr/Sylva/actions/workflows/gravures.yml/dispatches -f ref=main -f 'inputs[groupe]=…'` (ou `inputs[ids]`), puis récupère `origin/gravures`. Tim n'a qu'à garder du crédit OpenAI.

- **v0.9.88 à v0.9.90** : gravures crises et RCP ; fiches « Un stock qui dure des années » (USDA, université d'Utah) et « Une lampe à huile de cuisine » (`crise_plus.js`). Écartés après relecture (à ne pas ajouter) : chauffage à la bougie de graisse (puissance fausse, risque CO), viande séchée à l'air sans cuisson, œufs à la chaux, frigo en pots, salaisons maison. Livre *Le Médecin des pauvres* (Beauvillard, 1911, Gallica) : texte du domaine public mais scans BnF payants en usage commercial, et remèdes souvent dangereux ; rien repris pour l'instant.

- **v0.9.91** : catégorie **Fabriquer** (`fabriquer.js`, raccourci Savoir-faire, fiches aussi dans le chapitre « couteau ») : charbon de bois (le charbon « dentifrice » est déconseillé, le charbon maison n'est pas du charbon activé médical), colle de résine, eau de cendres, savon à la cendre (caustique), saponaire, bougie de suif. Gravures générées et vérifiées.

- **v0.9.92** : `crise_vie.js`, 8 fiches Crises (toilettes et hygiène, réhydratation OMS, fièvre, traitements quotidiens, personnes fragiles, animaux, moral avec 107 / 3114, panne longue : groupe électrogène et congélateur USDA). **À faire relire par un professionnel de santé** : réhydratation, fièvre, traitements, moral. Crédit OpenAI presque épuisé.

- **v0.9.93** : Pl@ntNet retiré (vue scan, clé dans Réglages, test). Le bouton central ouvre le **mode crise** (`view-crise`, `renderCrise`, `CRISE_SIT`). Nouvel écran **Identifier** (`view-identifier`, `ID_Q`, `renderIdentifier`, données `identifier.js`) ; résultats triés danger d'abord, toujours renvoyer vers la fiche. Tests fulltest mis à jour.

- **v0.9.94** : bouton SOS flottant (`#btnSos`) retiré : le mode crise du bouton central le remplace (« Signaler ma présence » ouvre `modalSos`). Marges réservées au SOS supprimées (`.page-head`, `.panel-head`, `.map-search`).

- **v0.9.96** : comptes et communauté prêts, **inactifs tant que `config.js` est vide**. Connexion par code à 6 chiffres (pas de lien : sur iPhone il s'ouvrirait dans Safari et pas dans l'appli installée). Synchro « le plus récent gagne » par clé. Signaler une erreur (fiches, espèces, spots, avis ; sans compte), Idées avec votes, couche « Communauté » (statut légal obligatoire : aire officielle, terrain privé avec accord, camping, zone tolérée ; filtre téléphone/e-mail/liens/insultes ; 3 premiers spots relus puis membre de confiance ; photos toujours relues ; spot masqué après 3 signalements), `moderation.html`. Brouillons `docs/confidentialite.html` et `docs/conditions.html` à faire valider par un juriste. Test : `tools/tests/cloudtest.js` (Supabase simulé). **En attente de Tim** : créer le projet Supabase (voir `docs/SUPABASE.md`) et donner l'URL + clé anon.

- **Nom de l'appli : Bivaska** (19/11/2026, choisi par Tim : mot inventé à partir de bivouac / bivak / biwak, protégeable comme marque). « Sylva » est abandonné (trop proche de la marque de boussoles Silva). Seuls les textes visibles ont changé : le dépôt, l'URL GitHub Pages, les variables `SYLVA_*`, `SylvaCloud` et les clés `sylva_*` du téléphone gardent l'ancien nom exprès (changer les clés effacerait les données des utilisateurs). Domaines : `bivaska.eu` (+ `bivaka.eu`, faute de frappe, à rediriger).

- **v0.9.98 / v0.9.99** : comptes **activés** (projet Supabase `zzlewwrakyowuilgqpoj`, région Frankfurt, clé `sb_publishable_…` dans `config.js` ; `cloud.js` n'envoie plus la clé en `Authorization` si ce n'est pas un JWT). E-mails par Brevo SMTP depuis `noreply@bivaska.eu` (domaine authentifié DKIM + DMARC). Pièges rencontrés : Brevo bloque par défaut le SMTP depuis des IP inconnues (Sécurité → IP autorisées → désactivé pour les clés SMTP) ; le modèle « Confirm signup » doit aussi contenir `{{ .Token }}` sinon un lien est envoyé. Connexion testée par Tim sur iPhone : OK.

- **v0.9.100 : audit de sécurité.** Domaine `bivaska.eu` (fichier `CNAME`). Bibliothèques de carte hébergées dans `vendor/` (Leaflet 1.9.4, MapLibre 4.7.1, maplibre-gl-leaflet 0.1.1 : plus de CDN unpkg) et police VT323 locale (plus de Google Fonts, qui transmettait l'IP des utilisateurs). Politique de sécurité du contenu (CSP) en `<meta>` dans `index.html` et `moderation.html` (script de modération déplacé dans `moderation.js`, refus d'être affichée dans un cadre). `safeUrl()` pour les liens venus d'OSM. `supabase/securite.sql` (à lancer après `schema.sql`) : champs sensibles des profils cachés (`rpc/my_profile`), pseudos uniques et noms réservés, spot masqué seulement après 3 membres connectés différents, limites de débit et quotas, avis masqués protégés, chemin des photos contrôlé, 3 Mo et images seulement, suppression de compte réparée. Testé sur un Postgres local.

- **v0.9.102** : écran d'accueil du premier lancement (`#onboard`, `openOnboard`, `obSteps`) : présentation, trois repères (bouton du milieu, Apprendre, Bivouac), choix du pays, autorisation de la position (plus demandée au démarrage avant l'accueil), conseil d'installation sur iPhone, rappel « ne remplace pas les secours ». Affiché seulement si aucune donnée `sylva_*` n'existe (`FIRST_RUN`, drapeau `sylva_onboard`) ; « Revoir la présentation » dans Réglages. Tests : `onboardtest.js` ; les autres tests posent `sylva_onboard`.

- **v0.9.103 : anglais, phase 1 (interface).** `i18n.js` (chargé en premier) choisit la langue : `sylva_lang`, sinon langue du téléphone (fr-* → français, sinon anglais) ; en anglais il charge `i18n/en_ui.js` et `i18n/en_content.js`, puis traduit l'écran à la volée (MutationObserver sur les textes et `placeholder`/`aria-label`/`title`/`alt`), avec modèles « # » (nombres) et « % » (mois, jours). `window.T()` et `tr()` (app.js) pour les textes hors écran : SMS, partage, plan familial, voix du guidage (`navEn`). Dates via `window.SYLVA_LOCALE`. `data-no-i18n` pour ne pas traduire un bloc. Contenu (fiches, espèces, guide) : `i18n_apply.js` fusionne `SYLVA_EN.content.{techs,especes,guide}[id]` avant app.js. **Outils** : `node tools/i18n/harvest.js` récolte les textes d'interface (`ui_keep.json`), traductions par lot dans `tools/i18n/tr/*.json` (index → anglais) et `extra.json` (texte → anglais), puis `python3 tools/i18n/build.py` génère `i18n/en_ui.js`. Langue dans Réglages et sur le 1er écran d'accueil. Tests : `i18ntest.js` ; les autres tests forcent `sylva_lang` = fr. **Reste** : phase 2 contenu vital (fiches Crises, premiers secours, espèces toxiques), phase 3 reste du contenu ; espèces et chapitres du guide restent en français d'ici là.

- **v0.9.104 / v0.9.105 : anglais, tout le contenu.** Guide (18 chapitres), 241 fiches et 139 espèces traduits : `tools/i18n/content_en/{guide_*,techs_*,especes_*}.json` → `python3 tools/i18n/build_content.py` → `i18n/en_content.js` (affiche les comptes, doit dire 139/139, 241/241, 18/18). Les espèces gardent `latin` et `zones` français (clés logiques). Textes composés passés par `tr()` (« Étape # sur # », « Catégorie · # étapes », source, badge). Vérification : ouvrir toutes les fiches, espèces et chapitres en anglais et lister `SYLVA_T_MISS` (`SYLVA_APP.openTechnique/openEspece/openChapitre` exposés pour ça). Nouvelle fiche ou espèce = ajouter sa traduction, sinon elle reste en français en anglais.

- **v0.9.106 : informations légales.** `legal.js` = source unique des conditions, de la confidentialité et des mentions légales (FR + EN), affichées dans l'appli (Réglages > Informations légales, fenêtre `#modalLegal`) et par `docs/conditions.html`, `docs/confidentialite.html`, `docs/mentions.html`. Accord obligatoire à la dernière étape de l'accueil (case au-dessus de « Commencer », « Passer » mène à cette étape) ; utilisateurs existants : fenêtre `#modalLegalMaj` (lien 112 toujours présent). Accord gardé dans `sylva_cgu` (`{v, t}`) : **changer `SYLVA_LEGAL.version` redemande l'accord** (et mettre la même valeur dans l'`addInitScript` des tests). **À compléter par Tim** : identité de l'éditeur (`EDITEUR` dans `legal.js` : nom, adresse ou numéro d'entreprise), puis relecture par un juriste.

- **v0.9.107 : néerlandais, tout.** Langues `fr`, `en`, `nl` (`i18n.js` : `LANGS`, téléphone nl-* → néerlandais via `NL_AUTO`, locale nl-BE ; la langue active remplit toujours `window.SYLVA_EN`, nom historique). Interface : `tools/i18n/tr_nl/*.json` (mêmes index que `tr/`) + `extra_nl.json` ; contenu : `tools/i18n/content_nl/` ; sources des fiches traduites automatiquement depuis l'anglais par `tools/i18n/nl_sources.py`. `python3 tools/i18n/build.py` et `build_content.py` construisent toutes les langues (ou `… nl`). Textes légaux NL dans `legal.js`. Guidage vocal : `NAV_NL`, voix nl-BE. Fiche moral : Tele-Onthaal 106 / Zelfmoordlijn 1813 en NL. **Toute nouvelle fiche, espèce ou texte d'interface demande maintenant deux traductions (EN et NL).** Vérification : ouvrir toutes les fiches/espèces/chapitres en NL et lister `SYLVA_T_MISS` (faux positifs : mots néerlandais avec ë, é).
- **v0.9.108 : e-mail + mot de passe, nouvelles par e-mail avec accord.** `cloud.js` : `login`, `signup(email,pw,news)`, `verifySignup`, `resendSignup`, `recover`, `verifyRecovery`, `setPassword` ; écrans connexion / création / code / oubli / code seul / nouveau mot de passe (8 caractères min.). Case « nouvelles » jamais pré-cochée, modifiable dans Réglages ; `supabase/compte_mdp.sql` (colonnes `news_optin`, `news_optin_at`, requête d'export pour Brevo en commentaire). Supabase : modèle « Reset Password » avec `{{ .Token }}`. Politique de confidentialité mise à jour (version `2026-11-20b`, tout le monde revoit l'écran une fois). Test : `tools/tests/accounttest.js`.
- **v0.9.109** : création de compte avec une adresse déjà inscrite : Supabase répond OK avec `identities: []` sans envoyer de code ; l'appli le dit maintenant (connecte-toi ou Mot de passe oublié).
- **v0.9.110 : Android.** Tim est passé sur Android (Oppo, Chrome). Bouton « Installer l'appli » (événement `beforeinstallprompt`, `installEvt`, `[data-install]`) à l'accueil et dans Réglages (`#installRow`) ; textes iPhone rendus génériques ou doublés (infos d'urgence du téléphone, sifflet, navigation à l'estime, refus de localisation ou de caméra). Classe `ios`/`android` sur `<html>`. Test : `tools/tests/androidtest.js`. À vérifier par Tim : boussole et estime (capteurs Android), sifflet, guidage, et désactiver l'optimisation de batterie de Chrome (ColorOS coupe le GPS en arrière-plan).
- **v0.9.111** : « Failed to fetch » sur le compte remplacé par un message clair (pas de réseau, ou serveur des comptes injoignable). Cause probable chez Tim : projet Supabase gratuit mis en pause après une semaine sans activité (à relancer dans le tableau de bord Supabase).
- **APK Android de test (Capacitor).** Dossier `native/` (`package.json` Capacitor 7, `capacitor.config.json` appId `eu.bivaska.app`, `copy-web.js` copie l'appli web dans `www/` sans outils ni docs internes, `patch-android.js` ajoute position, caméra, vibration, notifications et l'icône). Workflow `.github/workflows/apk.yml` lancé à la main (`gh workflow run apk.yml -R Timhurr/Sylva --ref main`) : compile un APK de débogage et le publie dans la release `apk-test` (remplacée à chaque fois). Pas encore de plugin natif : prochaine étape, notifications locales programmées (`@capacitor/local-notifications`) pour la montre de Tim (Oppo Watch 5, ColorOS Watch, pas Wear OS : elle reçoit seulement les notifications du téléphone). Les données de l'APK sont séparées de celles de Chrome.

## 11. Basculer sur un autre compte

Voir `docs/BASCULE.md`.

## 12. Démarrer une nouvelle session

Message d'amorce que Tim peut envoyer à une nouvelle session Claude Code reliée à ce dépôt :

> Tu reprends le projet Bivaska. Lis `CLAUDE.md` en entier (surtout le journal de développement), lance `node tools/tests/fulltest.js` pour vérifier que tout passe, puis dis-moi en trois lignes où on en est et ce que tu proposes en premier.

Ensuite, travaille comme décrit au §1 : en français, en tutoyant, réponses courtes, et toujours vérifier la publication.
