# Construire Résilient : site de travail

Site statique Astro et Tailwind, administrable localement avec Keystatic. Le répertoire et l'accueil reprennent la maquette validée. Cette archive n'est pas prête à publier sans les validations décrites ci-dessous. `dist/` est une préconstruction locale, utilisant un domaine réservé, pour inspection uniquement.

## Démarrer en local

Node >=22.23.4 (testé avec 24.22.3) :

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Ouvrir l'adresse locale affichée puis `/keystatic`. L'interface modifie des fichiers du projet ; vérifier les différences après édition. Une reconstruction est nécessaire pour le site statique. Ne pas exposer le serveur de développement ni Keystatic à Internet. L'éditeur et ses routes sont exclus du build statique.

```sh
npm run check
npm run build
npm test
python3 -m http.server 4321 --bind 127.0.0.1 --directory dist
```

La prévisualisation statique est disponible sur `http://127.0.0.1:4321/`. Le menu Réflexions mène à `/fondements/`, qui donne accès au dossier `/reflexions/pourquoi-construire-resilient/`. Le répertoire reste sur `/ressources/`.

## Contenus

L'accueil et le répertoire utilisent `src/lib/content/` et Keystatic local : textes principaux, métadonnées de l'accueil et collection `content/resources/`. Les rubriques de la vision et les libellés d'interface sont dans les composants et ne sont pas éditables dans Keystatic. Les filtres du répertoire dérivent d'un vocabulaire unique, `src/lib/content/vocabulary.ts` (champs d'exploration, thèmes, types, publics, phases, territoires, synonymes de recherche, hiérarchie des territoires, groupes de filtres) : il alimente les options de Keystatic, la validation Zod, les cases à cocher et le filtrage client (attributs `data-*` des cartes et clé `dataset` déclarée par facette), et un terme sans ressource n'est pas affiché. Ajouter ou renommer un terme se fait dans ce fichier ; renommer un identifiant impose de migrer `content/resources/`. Le territoire est obligatoire : « National » indique une portée sur toute la Suisse. Le build échoue si une ressource n'a aucun terme dans une facette obligatoire. Une ressource relève d'au moins un champ d'exploration et peut en relever plusieurs ; le filtre correspondant n'est rendu qu'à partir de deux champs représentés, afin qu'aucune catégorie vide ne s'affiche. Le répertoire présente quatre filtres principaux : Champ d'exploration, Thématique, Type de ressource et Territoire. La classification thématique est ouverte à l'ensemble des enjeux territoriaux (dont « Formation et compétences ») : un thème n'apparaît dans le filtre que lorsqu'une ressource le couvre, et un terme non couvert est signalé à la construction. Les facettes « Public concerné » (`profiles`) et « Phase du projet » (`moments`) ne sont plus proposées comme filtres : leurs métadonnées restent obligatoires, validées, éditables dans Keystatic et interrogées par la recherche. La date de vérification est conservée par ressource et l'URL d'agenda par organisation, sans être affichées : aucun agenda n'est intégré. Chaque ressource est liée à une organisation de la collection `content/organisations/` par le champ « Publié par », affiché sur les cartes et dans le tableau et ajouté à la recherche ; une organisation sans ressource n'est pas affichée. Cette relation est désormais facultative : une ressource documentaire autonome — un ouvrage, un rapport, une publication — peut exister sans fiche organisation. Ses métadonnées bibliographiques sont portées par un objet `bibliography` facultatif (auteurs, éditeur sans relation avec la collection, année, ISBN dont le chiffre de contrôle est vérifié à la lecture), toutes propriétés facultatives et sans obligation pour les autres types de ressources. Une notice renseignée s'affiche sous le titre, en gris, dans les trois vues — l'éditeur occupant la colonne « Publié par » du tableau lorsque la ressource n'a pas d'organisation — et alimente la recherche par les auteurs, l'éditeur, l'année, l'ISBN et les synonymes. Sans organisation, ni l'agenda ni le lien d'agenda ne sont portés par la carte. Treize entrées (douze rattachées à une organisation, dont six de démonstration, et l'ouvrage autonome) et leur classement sont provisoires et restent à vérifier. `content/legal.json` contient les deux pages légales de travail ; elles doivent être complétées et validées.

Les polices Montserrat et Source Sans 3 proviennent des fichiers embarqués dans la maquette, placés en local ; licences OFL fournies sous `public/assets/licenses/`. Le symbole est extrait d'une planche et demeure provisoire. Il est également utilisé pour le favicon et l’icône de raccourci. L'illustration du bâtiment a été générée et ne représente pas un projet réel. Confirmer l'origine et les droits d'utilisation avant publication.

## Formulaires et services

Les formulaires sont désactivés tant que les URL publiques ne sont pas configurées au build. Le code est préparé pour `POST /v1/contact/` et l'extension locale `POST /v1/contribution/` de la web-api fournie séparément. Définir `PUBLIC_CONTACT_API_URL` et `PUBLIC_CONTRIBUTION_API_URL` seulement après validation et essais en préproduction ; aucune variable publique ne doit contenir de secret. Un 204 signifie une acceptation SMTP, non une réception assurée. Le service réel, l'origine autorisée, la route Traefik et le destinataire sont à vérifier. **Les deux formulaires et tous les sites partagent le seul destinataire `SMTP_TO` et le quota de l'API fournie.** Si des destinataires distincts sont souhaités, adapter l'API avant toute activation. Aucun envoi réel n'a été testé. Les formulaires requièrent JavaScript ; un canal alternatif reste à définir avant publication.

`content/analytics.json` et `content/consent.json` réservent l'emplacement des options Umami et Biskoui, désactivées. Leurs intégrations ne sont pas implémentées : le build refuse une activation, aucun script ou suivi n'est chargé. Les configurer et les tester séparément selon `docs/shared-guidance/06-integrations.md`, après analyse juridique et technique.

## Avant publication

1. Confirmer le domaine canonique, définir `SITE_URL` et reconstruire ; `https://example.invalid` est un domaine réservé. Les balises `noindex, nofollow` et `robots.txt` restrictif sont présents, mais ne garantissent pas la confidentialité ni l'absence d'indexation. Prévoir une protection d'accès pour les préversions.
2. Confirmer identité et coordonnées du responsable, hébergeurs, adresses de contact et traitements des données ; compléter les mentions et la confidentialité dans Keystatic, puis les faire relire. Vérifier droits et ressources.
3. Comparer la copie de l'API au service réel, choisir et confirmer les destinataires, prévoir le routage si nécessaire, autoriser explicitement l'origine et le nouveau point d'entrée, et vérifier l'infrastructure en préproduction. Ne modifier ni secrets, ni DNS, ni service sans accord. Tester la réception uniquement après autorisation.
4. Vérifier les accès, la sauvegarde, les erreurs, les limites anti-robots et les journaux, les contrastes et la navigation avec technologies d'assistance. Aucune conformité WCAG ou juridique n'est déclarée.
5. Suivre `docs/shared-guidance/07-deployment.md`. La procédure de publication, le système d'hébergement, les secrets et le retour arrière réel restent à définir et tester. Aucun déploiement n'a été exécuté.

## Licences

Le code original est sous licence [Apache 2.0](LICENSE). Les contenus éditoriaux originaux sont sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr), sauf indication contraire. Les polices conservent leurs licences OFL. Les droits sur le symbole, les illustrations et les ressources tierces sont à vérifier avant réutilisation. Voir aussi les mentions légales du site.
