# Impostueur

Jeu du mot secret entre potes, chacun sur son téléphone. Une personne crée une salle, partage le lien, les autres choisissent pseudo et avatar puis rejoignent.

- Version de jeu : la racine du site.
- Version d'essai : `/essai/`. On y teste les changements sans gêner les parties en cours.

## Fonctionnement

Site entièrement statique, sans serveur à nous. Le temps réel passe par un broker MQTT public (EMQX, repli HiveMQ). Le navigateur de l'hôte fait tourner la partie (`game.js`) et publie l'état ; les autres envoient leurs actions. Chaque joueur reçoit son mot sur un canal à part.

| Fichier | Rôle |
| --- | --- |
| `game.js` | Règles, manches, votes, points. Tourne chez l'hôte. |
| `app.js` | Interface et connexion à la salle. |
| `net.js` | Connexion au broker. `PREFIX` isole les versions entre elles. |
| `avatar.js` | Génération des avatars en SVG. |
| `words.js` | Paires de mots par thème. |

## Modifier le jeu

1. Faire les changements dans `essai/`.
2. Tester en local (ci-dessous), puis pousser : la version d'essai est en ligne sur `/essai/` une minute plus tard.
3. Quand c'est bon et que personne ne joue, recopier `essai/` à la racine. Si le format de l'état a changé (champs de `game.js`), mettre un nouveau `PREFIX` dans `net.js` à la racine pour que les anciennes salles et les nouvelles ne se mélangent pas. Monter aussi le `?v=` des fichiers dans `index.html`, sinon les téléphones peuvent garder l'ancienne version en cache une dizaine de minutes.

Ajouter des mots : une ligne `["mot A", "mot B"]` dans la bonne catégorie de `words.js`.

## Tester en local

```sh
cd outils
npm install
node server.js
```

Ouvrir `http://localhost:8080/essai/?broker=ws://localhost:8080/mqtt` dans plusieurs fenêtres privées, ou ajouter `&seat=a`, `&seat=b`… pour avoir plusieurs joueurs dans un même navigateur.

Tests automatiques, serveur lancé :

```sh
node engine.test.js   # moteur de jeu
node e2e.js shots     # partie complète à 5 dans Chromium (Playwright)
node e2e2.js          # rechargements, Mr White, exclusion
```
