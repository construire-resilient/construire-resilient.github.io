# Base du projet

- Factory : Astro site template v0.2.0, archive transmise le 23 novembre 2026. Commit exact non fourni.
- Guidance : archive shared-guidance transmise le même jour, copiée dans `docs/shared-guidance/`.
- Référence visuelle : dernière maquette HTML validée « sans dates », fournie dans `docs/reference/maquette-validee.html`. Les captures seules n'ont pas servi de source.
- Adaptations : identité Construire Résilient, polices et images locales, accueil et répertoire en pages statiques, collection de ressources, textes principaux et pages légales éditables sous Keystatic local, recherche, filtres dérivés d'un vocabulaire unique (`src/lib/content/vocabulary.ts`), organisations liées aux ressources (champ « Publié par »), trois vues, pagination et formulaire de contribution.
- Formulaires : clients vers la web-api commune et son extension proposée, mais désactivés par défaut. Le destinataire SMTP est commun à tous les sites et doit être confirmé. Aucun secret n'est stocké ici.
- La version de travail reste `noindex`, l'accès à Keystatic n'est possible qu'en développement ; aucune installation, publication ou modification de service distant n'est effectuée. Ces mesures ne sont pas un contrôle d'accès.

- Retouches : modèles d’en-tête et de pied de page partagés avec les pages légales, liens externes ouverts dans un nouvel onglet, icône de tableau alignée, légende raccourcie et symbole provisoire adapté comme icône de site.
