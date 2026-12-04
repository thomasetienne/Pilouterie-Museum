# Pilouterie Skate

En revenant de 2046, Pilou a renversé sa caisse au-dessus du skatepark. À toi de retrouver les **51 inventions** dispersées entre les rampes, la plage et les boutiques. Les 30 premières racontent l’histoire des inventions de 2006 à 2025. Les 21 suivantes imaginent ce que le musée pourrait exposer de 2026 à 2046.


## URL Déployé : https://pilouterie-museum-mu.vercel.app/

## Lancer le jeu

Avec Docker et le plugin Compose, lance cette commande à la racine du dépôt.

```sh
docker compose up --build
```

Ouvre ensuite **[le skatepark dans ton navigateur](http://127.0.0.1:47683/skate)**. Le même conteneur sert le jeu et le serveur MCP. Pour l’arrêter, utilise `docker compose down`. Si le port est occupé, lance `PILOUTERIE_HTTP_PORT=8080 docker compose up --build` puis ouvre [le jeu sur le port 8080](http://127.0.0.1:8080/skate).

Avec Python 3, tu peux aussi lancer `python3 server/launch.py --serve-only` et ouvrir le skatepark à la même adresse par défaut. Sur Mac, un double-clic sur **Lancer Pilouterie Skate.command** ouvre directement le jeu dans Chrome.

## Ta première visite

1. **Écoute Pilou** ou clique sur **Passer** pour prendre ta planche. Roule avec les **flèches** et saute avec **Espace**. Sur écran tactile, utilise le joystick et touche la zone de saut à droite.
2. **Suis la flèche bleue** jusqu’à un socle. Appuie sur **Entrée** ou touche **Découvrir** pour ajouter l’œuvre à ton carnet. Le bouton en forme de livre permet de revoir les objets et leur histoire.
3. **Ouvre le plan avec M** pour voir ta position, la prochaine œuvre et les trois défis. Si tu cherches une activité précise, ouvre **? Guide** sur le côté et clique sur sa photo. Le plan s’ouvre avec le bon repère sélectionné.

Entre deux découvertes, enchaîne les figures et les grinds pour marquer des points. La liste des quêtes suit aussi les lettres **P-I-L-O**, les balises, la livraison de café et le chrono de la plage. Passe chez le Robot couturier pour changer de tenue, chez le Robot des planches pour personnaliser ton skate, ou ouvre la radio pour écouter **Musée en roue libre**.

## Les défis de la Nuit de l’Info

| Atelier Decathlon | Casino du Temps | Mur des Archives |
| --- | --- | --- |
| ![Le comptoir du vestiaire](assets/ui/museum/guide/shop.webp) | ![L’entrée du casino](assets/ui/museum/guide/casino.webp) | ![Le mur de briques tagué](assets/ui/museum/guide/wall.webp) |
| **Description Produit Caméléon · Decathlon Digital.** Au comptoir, change d’article avec les flèches. La fiche suit l’essayage. Choisis une pointure de chaussettes, calcule une taille de cadre gravel ou explore la planche PILO-46. Le mode épuré et la lecture à voix haute facilitent la consultation. | **All in sur l’expérience utilisateur · CGI.** Entre à pied et choisis une table. Mise tes jetons de mémoire sur « Vrai ou Futur ? », tourne la roulette des époques ou ouvre un booster. Le quiz permet de regagner des jetons. Trois bornes d’arcade utilisent leurs propres pièces. | **Casse-site · Capgemini.** Repère le tag « Casse-moi », prends de l’élan et percute le mur en skate. Le passage des Archives s’ouvre et la première casse rapporte cinq jetons. Écarte-toi puis choisis **Reconstruire le mur** pour rejouer. |

Deux autres défis portent sur le fonctionnement du site.

- **IA qu’à demander · Cyberg.** Un assistant peut lire le catalogue du musée et guider le skateur en direct grâce au serveur MCP.
- **Prends tes ailes ! · Red Bull.** L’objectif est de rester sous 300 Mo pendant la visite. Le guide charge ses photos à la première ouverture et la carte libère ses ressources à la fermeture. Le respect du plafond de 300 Mo reste à mesurer sur une session complète.

## Visiter avec une IA via MCP

Le client MCP consulte le même catalogue de 51 œuvres que le carnet. Le code d’appairage lui permet aussi d’agir dans ta partie.

1. Ouvre le dépôt dans Claude Code avec Node.js disponible et autorise le serveur `pilouterie` déclaré dans `.mcp.json`.
2. Ouvre [le skatepark en mode MCP](http://127.0.0.1:47683/skate?mcp). Un code à quatre chiffres apparaît dans le jeu.
3. Utilise tes quatre chiffres dans une demande comme « Mon code est 4821. Guide-moi vers la Nintendo Wii, puis fais sauter mon robot. »

Pour jouer à la **chasse au trésor**, demande ensuite « Prépare-moi trois énigmes sur les inventions du parc. » Ouvre toi-même la fiche de chaque œuvre au bon socle. Le bouton **Indice** indique le chemin. La dernière énigme résolue rapporte cinq jetons de mémoire.

Le serveur accepte aussi les clients HTTP sur `/mcp` avec un jeton Bearer. Avec Docker, le volume `mcp-state` conserve ce jeton. Pour utiliser le relais local avec le conteneur, exécute la commande suivante dans le terminal qui lancera le client.

```sh
export PILOU_MCP_TOKEN="$(docker compose exec -T pilouterie cat /var/lib/pilouterie/.mcp-token)"
```

[Connexion des clients, liste des outils et appairage](docs/MCP.md)

## Pour contribuer

- [Modifier le jeu, ses décors et ses textures](docs/DEVELOPPEMENT.md)
- [Fonctionnement des fiches Caméléon et de leurs recommandations](src/defis/boutique/README.md)
