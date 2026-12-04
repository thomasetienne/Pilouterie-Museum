# Modifier Pilouterie Skate

Les chemins de fichiers et les commandes ci-dessous partent de la racine du dépôt.

## Structure du projet

| Chemin | Rôle |
| --- | --- |
| [index.html](../index.html) | Page du solo, servie sur `/` et `/skate` |
| [src/app/main.js](../src/app/main.js) | Point d’entrée JavaScript |
| [src/app/preload.js](../src/app/preload.js) | Ressources à précharger pour le skatepark et Atlantis |
| [src/styles/](../src/styles/) | Styles de la page, du jeu et du rendu |
| [src/data/](../src/data/) | Données locales et repères des effets sonores |
| [assets/](../assets/) | Modèles, textures, sons, données de scène, polices et images |
| [server/](../server/) | Serveur HTTP local et ouverture du navigateur sur Mac |
| [Lancer Pilouterie Skate.command](<../Lancer Pilouterie Skate.command>) | Lanceur depuis le Finder ou le Terminal |

Les URL sous `/src/` et `/assets/` suivent les chemins du dépôt. Le navigateur lit directement les fichiers enregistrés sur disque.

## Modifier le JavaScript

Modifie un fichier dans `src/`, enregistre-le et recharge la page. Le serveur lit ces fichiers à chaque requête. Les noms de fichiers sont utilisés dans les imports.

### Où modifier le jeu

| Sujet | Fichier ou dossier |
| --- | --- |
| Démarrage, navigation et chargement | [app/main.js](../src/app/main.js) |
| Thème clair ou sombre | [app/theme.js](../src/app/theme.js) |
| Contrôles et état du skateur | [rider-input.js](../src/game/rider-input.js) et [rider-state.js](../src/game/rider-state.js) |
| Ralenti, vitesse et transitions temporelles | [simulation-clock.js](../src/game/simulation-clock.js) |
| Figures, clips, vitesses et fondus | [trick-animations.js](../src/game/animation/trick-animations.js) |
| Caméra libre | [free-camera.js](../src/game/free-camera.js) |
| Objets déverrouillés déjà consultés et progression des dialogues | [local-progress.js](../src/game/progress/local-progress.js) |
| Monde, intégration de la physique et niveau Atlantis | [skate-world.js](../src/game/skate-world.js) et [atlantis-level.js](../src/game/atlantis-level.js) |
| Parcours du musée et fiches | [museum/](../src/game/museum/) |
| Rendu de la scène, lecture des atlas et métriques des caractères | [rendering/](../src/rendering/) |
| Animation de chargement, compilation GPU et calcul des champs de distance | [workers/](../src/workers/) |
| Bibliothèques embarquées et décodeurs | [vendor/](../src/vendor/) |

Les noms décrivent les responsabilités observées dans la version navigateur. Certaines implémentations regroupées dans `skate-world.js`, `game-view.js` et les bibliothèques conservent leurs identifiants de compilation.


## Navigation du musée

La flèche part du skateur et rejoint un point praticable à trois unités au plus du socle. Le journal de progression détermine la première année encore à découvrir. Un calcul de Dijkstra compare les trajets vers tous les objets restants de cette année. Les pentes comptent dans la distance et les obstacles du skatepark ainsi que les socles ferment les passages. Depuis une zone sans chemin connu, la flèche reprend dès que le skateur retrouve une surface reliée.

Les hauteurs du terrain sont dans `assets/models/museum/beach-navigation.bin` (centimètres, entier signé 16 bits par case). Les collisions entre cases sont dans `beach-obstacles.bin` (un bit par direction). Après une modification du décor de plage, mettre à jour les hauteurs si le relief change, puis ouvrir le skatepark et lancer dans la console du navigateur pour rééchantillonner ses collisions :

```js
const { bakeMuseumObstacles } = await import('/src/game/museum/bake-obstacles.js');
const mask = await bakeMuseumObstacles();
const link = document.createElement('a');
link.href = URL.createObjectURL(new Blob([mask]));
link.download = 'beach-obstacles.bin';
link.click();
```

Remplacer le fichier de collisions du musée par le téléchargement. La commande `node --test tests/museum-navigation.test.mjs` vérifie les détours et l’accès aux 51 socles.

## Modifier les ressources

Ouvre [le dossier des décors](<../assets/models/levels>) pour éditer le skatepark principal (`beach.glb`) ou Atlantis. Les deux GLB référencent leurs images par des chemins relatifs dans [les textures des décors](<../assets/textures/levels>). Conserve ces chemins lors d’un export. Les images extraites des modules JavaScript sont également chargées depuis des fichiers séparés.

Remplace le fichier utilisé par le jeu, conserve son nom et son format, puis recharge la page. La géométrie, les textures et l’audio sont relus sur disque. La plupart des matériaux utilisent aussi des shaders dans les scripts.

### Modifier le pack de textures

Les seize textures auparavant distribuées en KTX2 sont chargées directement depuis leurs PNG dans [assets/textures/](../assets/textures/). Ouvre le PNG, peins, enregistre au même emplacement et recharge le jeu avec **⌘R**. Conserve les dimensions et la transparence des atlas. Le [grain du béton](../assets/textures/surfaces/concrete_base.png) et [les autocollants du skatepark](../assets/textures/levels/beach/05-level-decals_atlas.png) sont deux points de départ.

Chacun de ces seize PNG contient l’image en pleine résolution et, dans un bloc PNG facultatif `skMP`, les petites résolutions utilisées au loin. Après une retouche, le GPU recalcule ces dernières à partir de tes pixels. Un éditeur peut supprimer le bloc en enregistrant le PNG.

Les 160 niveaux ont été extraits des textures décodées par le GPU du Mac. Sur la grille de comparaison WebGPU, huit textures ont donné des valeurs filtrées identiques. Pour les huit autres, l’écart maximal mesuré était de 3 sur 255 par canal. Les PNG utilisent davantage de mémoire graphique que les textures compressées.

Le bois et le béton utilisent le niveau de gris. Dans [stains.png](../assets/textures/surfaces/stains.png), le rouge et le vert stockent deux masques indépendants. Les normales de l’eau codent une direction dans les couleurs RVB. Sur un atlas, conserve la position des motifs.

Les textures raster du skatepark, des plantes, des vêtements et de l’interface se trouvent dans [assets/textures/](../assets/textures/). Les modèles des niveaux référencent leurs PNG par des chemins relatifs. Par exemple, [02-SKATEPARK_hedge_puffs.png](../assets/textures/levels/beach/02-SKATEPARK_hedge_puffs.png) dessine le feuillage des haies. [flags-ui.png](../assets/textures/surfaces/flags-ui.png) sert aux drapeaux de l’interface. Les fichiers suffixés `-fallback.png` sont les images de secours du globe et des vêtements. Pour modifier leur apparence habituelle, édite le PNG du même matériau sans ce suffixe.

### Autres formats dans assets

| Format | Utilisation et édition |
| --- | --- |
| GLB | Scènes, personnages et objets 3D. Import et export glTF Binary dans Blender. Les [51 modèles du musée](../assets/models/museum/) sont installés dans le skatepark avec leur manifeste et leurs crédits. |
| PNG | Images matricielles du jeu. Enregistre le PNG au même emplacement et recharge la page. |
| SVG, ICO | Illustrations vectorielles et favicon. Les SVG se modifient dans un éditeur vectoriel ou en texte. |
| WebM, M4A | Musiques et effets sonores. Certaines banques ont les deux encodages. Conserve leurs durées pour que les repères de découpe restent valides. |
| WOFF2 | Polices du jeu. |
| BIN | Données de scène, dont le lierre et l’éclairage. Le moteur lit leur structure binaire. |
| JSON, Markdown | Inventaire et crédits du musée, lisibles en texte. |

### Atlas PNG

Enregistre tes modifications dans [le dossier Atlas](<../assets/textures/atlases>) et recharge la page avec **⌘R**. Conserve les dimensions et la disposition des motifs ou glyphes dans chaque image.

| Fichier | Dimensions | Utilisation |
| --- | --- | --- |
| `chargement.png` | 1024 × 1888 | Robot Pilouterie, lettres de PILOUTERIE, chiffres et signe % du chargement |
| `police-ecrans.png` | 1024 × 1024 | Forme des caractères sur les écrans du skatepark |
| `motifs-rgba.png` | 256 × 512 | Quatre motifs de matériaux, un par canal R, V, B et alpha |

Les deux premiers atlas utilisent le niveau de gris, ou le canal rouge pour une image couleur. Pour le troisième, conserve les quatre canaux indépendants, y compris les couleurs des pixels transparents. Le module `src/rendering/atlas-png.js` lit les pixels sans correction de couleur ni prémultiplication. Le rendu utilise directement ces trois PNG.

## Décor du casino

Les jetons partagés sont définis une seule fois dans [jetons.js](../src/defis/shared/jetons.js). Le décor et ses collisions sont dans [monde.js](../src/defis/casino/monde.js), et l'interface dans [index.js](../src/defis/casino/index.js).

Le croupier et son portrait sont générés depuis `assets/source/casino/casino.py` :

```sh
blender -b -P assets/source/casino/casino.py -- assets/models/casino assets/ui/casino/pilou-croupier.png croupier
```

Les murs, les collisions de la salle, la moquette et la signalétique sont définis dans [architecture.js](../src/defis/casino/architecture.js). La roue du décor partage son cadran et le résultat du tirage avec le panneau de jeu. Le solde est réglé au lancement du tirage, ce qui conserve le résultat si le joueur ferme le panneau pendant l’animation.

## Identité Pilouterie

Les logos du jeu sont remplacés par l’identité Pilouterie, dans [assets/ui/pilouterie/](../assets/ui/pilouterie/) :

| Fichier | Usage |
| --- | --- |
| `pilouterie-icone.svg`, `pilouterie-icone-512.png` | Icône complète sur tuile arrondie, source de `assets/ui/favicon.ico` |
| `pilouterie-symbole.svg`, `pilouterie-symbole-512.png` | Robot détouré sur fond transparent, yeux évidés |
| `pilouterie-symbole-sombre.svg` | Même symbole en vert sombre pour les fonds clairs |
| `pilouterie-logotype-blanc.svg`, `pilouterie-logotype-noir.svg` | Symbole et mot PILOUTERIE, écran de chargement et menus |

Le mot PILOUTERIE est vectorisé depuis Noto Sans Bold (SIL Open Font License). Les trois planches de l’exposition sur les ondes portent ce logotype. Le robot signe aussi les distributeurs, les pochoirs et le chargement. L’étiquette du Bureau des retours indique « 2046 → 2026 ». Le mot à collectionner en jeu est **PILO**.

Les affiches du skatepark diffusent les brèves fictives de 2046. Leurs titres, leurs textes et leurs lieux se modifient dans [museum-news.js](../src/data/museum-news.js). Les objets, les relais et leurs signaux se modifient dans [museum-broadcast.js](../src/data/museum-broadcast.js). Les six gardiens racontent leurs souvenirs dans [museum-stories.js](../src/data/museum-stories.js).
