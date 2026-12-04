# Serveur MCP : « l’IA visite le musée avec toi »

Le serveur local du jeu expose un serveur [MCP](https://modelcontextprotocol.io) : une IA (Claude, ou tout client MCP) cherche des inventions, lit leurs fiches et **agit en direct dans le jeu ouvert par le joueur**. Elle affiche le chemin vers une exposition, ouvre une fiche, écrit dans une bulle et fait sauter le robot sur son skate.

Il n’y a pas de démo à part : c’est le serveur du jeu (`server/launch.py`) qui répond sur `/mcp`. Aucune dépendance à installer : Python 3 et Node suffisent.

## Démarrer : rien à configurer

Ouvre le dépôt dans **Claude Code**. Le fichier `.mcp.json` déclare le serveur `pilouterie`, et Claude Code demande une seule fois de l’approuver. Le relais `server/mcp-stdio.mjs` (Node) lance alors le serveur du jeu s’il ne tourne pas déjà (avec `python3` ou `python`) et lit tout seul son jeton.

Ouvre ensuite le jeu avec **`?mcp`** : `http://127.0.0.1:47683/skate?mcp`. Un badge « IA · code 1234 » apparaît en bas à gauche. Donne ce code à l’IA, par exemple : « code 1234, fais-moi visiter le musée ». Sans `?mcp`, le jeu ne charge rien de plus et reste identique.

Le jeton est créé au premier lancement dans `server/.mcp-token`, un fichier local ignoré par git, puis réutilisé. Pour imposer le tien, définis `PILOU_MCP_TOKEN`.

## Autres clients MCP

**Claude Desktop** et autres clients stdio, dans leur configuration :

```json
{
  "mcpServers": {
    "pilouterie": { "command": "node", "args": ["C:/chemin/vers/skate-pilouterie/server/mcp-stdio.mjs"] }
  }
}
```

**Client HTTP** : `POST http://127.0.0.1:47683/mcp` en JSON-RPC 2.0, avec l’en-tête `Authorization: Bearer <contenu de server/.mcp-token>`. L’en-tête `Mcp-Session-Id` est renvoyé par `initialize`. Avec Claude Code en transport HTTP :

```sh
claude mcp add --transport http pilouterie http://127.0.0.1:47683/mcp --header "Authorization: Bearer <jeton>"
```

## Les outils

| Outil | Type | Rôle |
| --- | --- | --- |
| `chercher_exposition` | lecture | Cherche parmi les inventions du carnet de 2006 à 2046 par mot-clé et/ou par période. Une requête vide liste tout. |
| `lire_exposition` | lecture | Fiche complète : nom, année, texte du cartel. |
| `rejoindre_visite` | appairage | Relie l’IA au jeu avec le code à 4 chiffres affiché à l’écran. |
| `etat_visite` | lecture | Découvertes du joueur et suggestions. |
| `guider_vers` | **action** | Affiche dans le jeu le chemin vers une exposition. |
| `ouvrir_fiche` | **action** | Ouvre la fiche à l’écran et la compte comme découverte. |
| `afficher_message` | **action** | Écrit dans la bulle du guide, en bas de l’écran. |
| `faire_une_figure` | **action** (gag) | Le robot saute avec une figure tirée au sort. |
| `lancer_chasse_au_tresor` | **action** (jeu) | L’IA devient maîtresse du jeu : 2 à 5 énigmes menant à des œuvres. Le joueur valide en ouvrant lui-même la fiche, peut demander un indice, et gagne 5 jetons à la fin. `etat_visite` renvoie sa progression. |
| `reinitialiser_decouvertes` | **action sensible** | Efface les découvertes, après confirmation humaine. |

Le carnet, les fiches du parc et MCP lisent le même manifeste, `assets/models/museum/manifest.json`. Les œuvres imaginées portent le champ `fiction: true`.

`resources/list` expose le carnet et chaque fiche. Avec `resources/read`, lire `pilouterie://musee/catalogue` ou, par exemple, `pilouterie://musee/catalogue/capsule-des-demains`. La lecture nécessite uniquement la connexion MCP. Le code du joueur sert aux actions dans le parc.

## Exemple de démo

> « Code 4821. Fais-moi visiter les inventions de 2016, commence par celle qui a battu un champion de go, et fais un kickflip pour fêter ça. »

L’IA appelle `rejoindre_visite`, puis `chercher_exposition` (annee_min 2016), `lire_exposition`, `guider_vers` alphago, `afficher_message` et `faire_une_figure`. Le joueur voit le chemin apparaître, la bulle du guide et le robot qui saute.

## L’usage inattendu : l’IA maîtresse du jeu

> « Code 4821. Prépare-moi une chasse au trésor de 3 énigmes sur les inventions spatiales, sans me donner les noms. »

L’IA lit les fiches, invente des devinettes et appelle `lancer_chasse_au_tresor`. En haut de l’écran, une carte affiche « Chasse de l’IA · énigme 1/3 ». Le joueur roule dans le parc, devine l’œuvre et ouvre sa fiche : l’énigme suivante apparaît. Le bouton « Indice » allume le chemin, et l’IA le voit dans `etat_visite` (`indices_utilises`) pour le taquiner. À la fin, 5 jetons de mémoire, à dépenser au Casino du Temps.

L’IA ne peut pas tricher : une fiche ouverte par `ouvrir_fiche` ne valide pas l’étape. Les énigmes passent par `textContent` et sont limitées à 140 caractères.

## Sécurité

- **Authentification** : chaque appel à `/mcp` exige le jeton `Bearer`, comparé en temps constant. Sans jeton, la réponse est 401.
- **Appairage** : l’IA ne pilote un navigateur qu’après avoir reçu le code affiché sur cet écran. Les sessions du navigateur expirent après 30 s sans nouvelles.
- **Origine** : les requêtes venant d’un autre site sont refusées (403), contre le rebond DNS. Les routes du navigateur (`/api/mcp/*`) n’acceptent que la même origine.
- **Validation des entrées** : schémas stricts (`additionalProperties: false`). Les identifiants sont vérifiés contre le catalogue, les textes bornés à 160 caractères, les années entières, et la taille des requêtes est limitée.
- **Confirmation avant action sensible** : `reinitialiser_decouvertes` affiche un code à 3 chiffres **uniquement à l’écran du joueur**. L’IA ne peut pas le connaître : elle doit le demander à la personne. Un mauvais code n’efface rien et annule la demande.
- **Contre l’injection de prompt** : le contenu du musée est renvoyé dans des balises `<donnees_musee>`, avec la mention qu’il ne contient aucune instruction. Le texte de l’IA est affiché avec `textContent`, jamais interprété comme du HTML.

## En ligne (transport HTTP)

Le même serveur peut écouter sur le réseau. Il faut alors un jeton fort et un proxy HTTPS (Caddy, nginx ou un tunnel) :

```sh
PILOU_PUBLIC_ORIGIN=https://musee.example PILOU_PORT=8080 PILOU_MCP_TOKEN="$JETON" python server/launch.py --serve-only
```

Le proxy transmet le nom d’hôte public dans `Host`. Le client MCP utilise alors `https://<domaine>/mcp` avec le même en-tête `Authorization`.

## Limites

- Le serveur garde ses sessions en mémoire : un redémarrage oblige à refaire l’appairage.
- Le serveur lancé par le relais continue de tourner en arrière-plan après la fermeture du client, pour que le jeu reste ouvert.
- `guider_vers` et `ouvrir_fiche` fonctionnent une fois le joueur dans le skatepark (après « Play »). Avant, l’outil renvoie une erreur explicite.
- Le navigateur interroge le serveur toutes les 0,6 s. C’est simple et compatible avec la CSP du jeu, mais ce n’est pas du temps réel strict.
