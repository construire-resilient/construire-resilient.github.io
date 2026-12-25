# Construire Résilient

Site statique Astro et Tailwind, publié sur <https://construire-resilient.github.io/>. L'accueil et le répertoire suivent la maquette validée lors de la construction ; les contenus éditoriaux principaux et les pages légales sont éditables localement avec Keystatic (développement uniquement).

La publication est assurée par un workflow manuel qui reconstruit et vérifie la révision sélectionnée avant de la diffuser : voir `docs/DEPLOYMENT.md`. La provenance du starter et les adaptations du site sont consignées dans `PROJECT-BASE.md`.

## Démarrer en local

Node >=22.23.4 (testé avec Node 24) :

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Ouvrir l'adresse locale affichée puis `/keystatic`. L'interface modifie des fichiers du projet ; vérifier les différences après édition. Une reconstruction est nécessaire pour le site statique. Ne pas exposer le serveur de développement ni Keystatic à Internet : l'éditeur et ses routes sont exclus du build statique.

## Vérifier

```sh
npm run check
npm run build
npm test
```

`npm run verify` enchaîne ces trois étapes. Pour une prévisualisation statique du rendu :

```sh
python3 -m http.server 4321 --bind 127.0.0.1 --directory dist
```

La prévisualisation est disponible sur `http://127.0.0.1:4321/`. Le menu Réflexions mène à `/fondements/`, qui donne accès au dossier `/reflexions/pourquoi-construire-resilient/`. Le répertoire reste sur `/ressources/`.

## Contenus

L'accueil et le répertoire utilisent `src/lib/content/` et Keystatic local : textes principaux (`content/home.json`), pages légales (`content/legal.json`), collection de ressources (`content/resources/`) et organisations (`content/organisations/`). Les rubriques de la vision et les libellés d'interface sont dans les composants et ne sont pas éditables dans Keystatic.

Les filtres du répertoire dérivent d'un vocabulaire unique, `src/lib/content/vocabulary.ts` (champs d'exploration, thématiques, types, publics, phases, territoires, synonymes de recherche, hiérarchie des territoires) : il alimente les options de Keystatic, la validation Zod, les cases à cocher et le filtrage client. Quatre filtres principaux sont affichés : Champ d'exploration, Thématique, Type de ressource et Territoire ; un terme sans ressource n'est pas affiché. Ajouter ou renommer un terme se fait dans ce fichier ; renommer un identifiant impose de migrer `content/resources/`. Le territoire est obligatoire : « National » indique une portée sur toute la Suisse. Le build échoue si une ressource n'a aucun terme dans une facette obligatoire.

Chaque ressource relève d'au moins un champ d'exploration et peut en relever plusieurs. Elle peut être rattachée à une organisation par le champ « Publié par », affiché sur les cartes et dans le tableau, ou exister de façon autonome avec une notice bibliographique facultative (auteurs, éditeur, année, ISBN dont le chiffre de contrôle est vérifié). Les champs « Public concerné » et « Phase du projet » ne sont pas proposés comme filtres : leurs métadonnées restent obligatoires, validées, éditables dans Keystatic et interrogées par la recherche. La date de vérification est conservée par ressource et l'URL d'agenda par organisation, sans être affichées : aucun agenda n'est intégré. Treize ressources : douze rattachées à une organisation, un ouvrage autonome.

Les polices Montserrat et Source Sans 3 proviennent de fichiers embarqués, placés en local ; licences OFL fournies sous `public/assets/licenses/`. Le symbole est extrait d'une planche et demeure provisoire ; il est également utilisé pour le favicon et l'icône de raccourci. L'illustration du bâtiment a été générée et ne représente pas un projet réel.

## Formulaires et services

Les formulaires de contact et de contribution sont désactivés par défaut : une mention de transparence est affichée à leur place. Leur activation est régie par `docs/shared-guidance/06-integrations.md` ; aucune variable publique ne doit contenir de secret.

`content/analytics.json` et `content/consent.json` réservent l'emplacement des options Umami et Biskoui, désactivées. Leurs intégrations ne sont pas implémentées : le build refuse une activation, aucun script ou suivi n'est chargé.

## Publication

La procédure de publication, ses garde-fous et le retour arrière sont décrits dans `docs/DEPLOYMENT.md`. Le site publié conserve la politique `noindex, nofollow` et un `robots.txt` restrictif ; tout changement d'indexation requiert une approbation explicite distincte.

## Licences

Le code original est sous licence [Apache 2.0](LICENSE). Les contenus éditoriaux originaux sont sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr), sauf indication contraire. Les polices conservent leurs licences OFL. Les droits sur le symbole, les illustrations et les ressources tierces restent à vérifier avant réutilisation. Voir aussi les mentions légales du site.