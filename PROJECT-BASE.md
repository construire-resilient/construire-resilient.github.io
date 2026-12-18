# Base du projet

- Archive d’origine : Astro site template v0.2.0, transmis le 23 novembre 2026. Le SHA de cette archive reste inconnu.
- Référence de mise à niveau : web-platform, version `0.4.0`, profil `default`. Commit de7f0856aa81120c457a4cd4ebe1a08745f700a8.
- Reprise sélective : commande `npm run verify` et instantané `docs/shared-guidance/`. Les fonctionnalités facultatives, le manifeste de dépendances et les composants spécifiques conservent la configuration du site. La version du paquet local reste celle de l’archive.
- Référence visuelle : dernière maquette HTML validée « sans dates », fournie dans `docs/reference/maquette-validee.html`. Les captures seules n'ont pas servi de source.
- Adaptations : identité Construire Résilient, polices et images locales, accueil et répertoire en pages statiques, collection de ressources, textes principaux et pages légales éditables sous Keystatic local, recherche, filtres dérivés d'un vocabulaire unique (`src/lib/content/vocabulary.ts`), organisations liées aux ressources (champ « Publié par »), trois vues, pagination et formulaire de contribution.
- Formulaires : clients vers la web-api commune et son extension proposée, mais désactivés par défaut. Le destinataire SMTP est commun à tous les sites et doit être confirmé. Aucun secret n'est stocké ici.
- La version de travail reste `noindex`, l'accès à Keystatic n'est possible qu'en développement ; aucune installation, publication ou modification de service distant n'est effectuée. Ces mesures ne sont pas un contrôle d'accès.

- Retouches : modèles d’en-tête et de pied de page partagés avec les pages légales, liens externes ouverts dans un nouvel onglet, icône de tableau alignée, légende raccourcie et symbole provisoire adapté comme icône de site.

## Variante territoriale

- Base locale de la variante `feat/territoires` : `feat/laboratoire` au commit `5d10ca3e16887d9ac069a326aacd4d186b1bcee9`.
- Référence éditoriale et visuelle : `construire-resilient-fondements.html`, révision 1 du 17 décembre 2026, SHA-256 `8aa92806cdbe693ffead5b1cdd98521c437ef8590c3d9b53e9233df7c5e2e09e`.
- Adaptations locales : triptyque et démarche sur l’accueil, page Fondements et dossier bâti à des adresses distinctes, palette ardoise pour les réflexions, palette forêt pour le répertoire. Les huit indicateurs territoriaux et leurs sources sont dans `src/lib/content/territorial-indicators.ts`.
- Affinage éditorial de l’accueil : champs d’exploration conservés en trois colonnes ouvertes sur la largeur utile, vision recomposée en manifeste continu (titre « Valoriser l’existant. Créer de la valeur dans la durée. Avancer ensemble. », convictions en texte suivi), démarche en trois lignes éditoriales (intitulé aligné à gauche, texte à droite). Aucune autre page ni `web-platform` n’est modifié.
- Dossier « Pourquoi construire résilient ? » actualisé comme premier dossier du champ Construire : sous-titre, introduction et appartenance au champ, trois ordres de grandeur sourcés (OFEN, OFEV, DGE Vaud), cinq axes éditoriaux plus une section « Au-delà du cadre bâti » et les perspectives de travail. La répartition des granulats vaudois 2024 est une figure avec barre horizontale à trois paliers (`--chart-strong`, `--chart-mid`, `--chart-light`, définis dans le thème ardoise clair et sombre). Sources vérifiées auprès des documents cités : le rapport DGE Vaud 2024 (publié en décembre 2025) donne 2,168 mio de m³ de granulats, dont 1,175 mio naturels indigènes (54 %), 460 300 m³ recyclés (21 %) et 533 000 m³ importés (25 %) ; l’OFEN indique 81 TWh, soit 41,8 % de la consommation finale d’énergie ; l’OFEV et le rapport du Conseil fédéral du 3 mars 2023 (§ 4.3.2, p. 20) donnent 16 à 18 millions de tonnes de matériaux de déconstruction par an, hors excavation et percement.
