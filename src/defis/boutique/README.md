# Boutique du musée : la description produit caméléon

Chez le Robot des planches, « Atelier Caméléon » ouvre l’essayage. Les flèches du mannequin changent la pièce et sa fiche ensemble. L’accord de Pilou classe les hauts ou les chaussures disponibles par proximité des deux couleurs du modèle. Essayer modifie la tenue provisoire, Valider l’équipe. « Voir les planches » présente le plateau ou la traînée en cours, avec les conditions de déblocage du jeu.

« Rayon sport · Decathlon » ouvre les fiches officielles des chaussettes et du gravel. Le bouton de taille déplie le guide du produit et place le curseur dans le premier champ.

## Provenance des données

- Source : <https://github.com/Weamix/nuit_info_2026_decathlon_smart_description>, commit `c3f9b652a23d4e0906944e910de85cfc92f139a4` (2 décembre 2026), fichiers `chaussettes.json` et `velo.json`.
- `donnees-decathlon.js` est une copie fidèle des champs utiles : nom, marque, accroche, conçu pour, garantie, tests, entretien, stockage, restriction d'usage, poids, note et nombre d'avis, notice, impact climat, sports, fonctionnalités, bénéfices, caractéristiques, symboles d'entretien, modèles (coloris, composition, tailles, prix, disponibilité). Les valeurs ne sont pas modifiées. Les caractéristiques « non concerné » sont omises.
- Tout le reste est un ajout de l'équipe et l'interface le signale : textes du mode débutant, glossaire, conseils marqués « Ajout du musée », accessoires « suggestion du musée », règles marquées « Hypothèse », avis d'exemple, et toute la planche PILO-46, produit imaginaire du musée.
- Les JSON ne contiennent pas le texte des avis, seulement la note et leur nombre. `avis.js` contient donc des avis d'exemple rédigés par l'équipe, présentés comme tels, pour démontrer le tri automatique.
- Les pictogrammes du shop viennent de `illustrations.js`. Les matières sont des PNG locaux dans `assets/textures/boutique/`, créés avec ImageGen à partir de gros plans de maille côtelée, d’aluminium brossé et de grip usé. L’onglet et la fiche partagent la même texture. Modifier `--teinte` dans `boutique.css` permet de la recolorer.

## Ce qui change selon le produit

| | Chaussettes RS 100 | Gravel GRVL AF | Planche PILO-46 |
|---|---|---|---|
| Gabarit | ludique : une colonne, cartes arrondies | technique : grille deux colonnes, tableaux | archive du robot : sombre, chasse fixe |
| Ton | tutoiement, une idée par bloc | chiffré, composants | carnet de bord en 2046 |
| Taille | pointure vers 35/38, 39/42, 43/46 | taille et entrejambe vers XS à XL | pointure vers largeur de planche |
| Mise en situation | tennis, padel, skatepark | bikepacking : charge maximale et check-list | quai de la gare, bowl |
| Seconde vie | impact climat par mois d'usage, reprisage | garantie, pièces détachées, standards | réparation par le robot |

Le mode Débutant / Expert change les titres, le vocabulaire, le niveau de détail (bénéfices traduits ou fiche complète), le tri des avis et l'affichage des scores.

## Méthode IA (classique, sans modèle de langage)

Tout se calcule dans le navigateur, dans `ia.js`, sans dépendance ni appel réseau.

1. **Prétraitement** : minuscules, accents retirés, mots vides retirés, racinisation légère du français (pluriels, féminins, `-ment`, `-ent`).
2. **TF-IDF** : `tf = 1 + log(n)`, `idf = log((N + 1) / (df + 1)) + 1`, vecteurs normés.
3. **Thèmes des avis** (taille, confort, solidité, prix, entretien, performance) : somme des poids TF-IDF des termes qui correspondent au lexique du thème, par préfixe. Un avis reçoit les thèmes au-dessus de 0,18.
4. **Sentiment** : lexique pondéré de -2 à +2, négation (`ne … pas`, `pas`, `sans`, `plus de`), intensifs (`très`, `vraiment`), et « trop » qui rend négatif un mot neutre. Score `tanh(somme / 2,5)` ; positif au-dessus de 0,25, négatif en dessous de -0,25. Les mots qui ont compté sont affichés en mode expert.
5. **Pertinence selon le niveau** : un débutant voit d'abord les avis pratiques (taille, confort, entretien) et peu techniques. Un expert voit d'abord les avis riches en vocabulaire de la fiche et en chiffres.
6. **Résumé extractif** : pour chaque thème, la phrase la plus proche du centroïde TF-IDF du thème, du même sentiment que la tendance, jamais deux fois la même. Aucune phrase n'est générée.
7. **Accessoires** : similarité cosinus TF-IDF entre la fiche produit et chaque accessoire du catalogue, avec les mots partagés pour expliquer le choix.

## Accessibilité

- Tout au clavier : onglets produits à flèches (motif WAI-ARIA tabs), boutons natifs, formulaires validables avec Entrée, focus visible.
- Contrastes AA vérifiés pour les trois gabarits (texte 4,5:1 minimum, focus 3:1).
- Mode anti-surcharge : une rubrique à la fois avec Précédent / Suivant, texte agrandi, sans illustration ni animation, contenus réduits à l'essentiel.
- Lecture audio par `speechSynthesis`, voix française si disponible, page ou rubrique par rubrique, bouton Arrêter. Le bouton se désactive si le navigateur n'a pas de synthèse vocale.
- Changements annoncés par une région `aria-live` ; `prefers-reduced-motion` respecté.
- Préférences (produit, niveau, anti-surcharge) mémorisées en local, sans compte.

## Fichiers

- `index.js` : interface, contrat `monter(conteneur, { jetons, fermer })`.
- `profils.js` : profil caméléon (gabarit, modules, titres selon le niveau).
- `produits.js` : produits, discours, glossaires, catalogue d'accessoires.
- `donnees-decathlon.js` : copie des données du défi.
- `avis.js` : avis d'exemple.
- `ia.js`, `tailles.js`, `voix.js`, `illustrations.js`, `boutique.css`.
- `tests/` : `node --test src/defis/boutique/tests/logique.test.mjs src/defis/boutique/tests/rendu.test.mjs`. Le rendu est testé avec un DOM minimal écrit pour l'occasion (`mini-dom.mjs`). `node src/defis/boutique/tests/apercu.mjs velo expert` imprime le texte d'une page.

## Limites

- Les avis analysés sont des exemples écrits par l'équipe : la précision mesurée dessus (32 sur 32 accords note et sentiment) est optimiste. Sur de vrais avis, le lexique raterait l'ironie et beaucoup de tournures.
- La grille de taille du vélo vient de la fiche ; la marge d'un centimètre, la hauteur de selle (entrejambe × 0,883) et les seuils de longueur de jambes sont des hypothèses affichées comme telles. La taille XXL vendue n'a pas de fourchette dans les données.
- Le JSON des chaussettes ne dit pas si l'impact climat porte sur le lot ou sur une paire.
- Trouver sa taille rapporte un jeton de mémoire par produit, une seule fois.
