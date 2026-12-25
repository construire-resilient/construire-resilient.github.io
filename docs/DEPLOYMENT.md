# Déploiement — Construire Résilient (GitHub Pages)

Procédure de publication manuelle du site statique vers GitHub Pages, préparée pour
le ticket `sywide/construire-resilient-www` #5 et exécutée pour la première fois le
25 décembre 2026 (révision `af3a889a504dc963dcc47bc30ce1aa1e53c48693`, run 51847564948).
**Aucune étape de ce document n'est automatique** : chaque publication, chaque
synchronisation vers le miroir GitHub et chaque changement de configuration GitHub
Pages requiert un accord explicite.

## État et dépendances

- Source de vérité : Codeberg, `sywide/construire-resilient-www` (remote `origin`), branche `main`.
- Miroir de publication : GitHub, `construire-resilient/construire-resilient.github.io` (remote `github`), branche `main`.
- Le workflow `.github/workflows/pages.yml` est **manuel** (`workflow_dispatch` uniquement), vérifie puis construit la révision sélectionnée, et publie l’artefact `dist/` produit par ce même job via `actions/deploy-pages`. Il ne dépend d’aucun dépôt tiers au moment du build : le dépôt du site reste autonome.
- URL canonique du site : `https://construire-resilient.github.io` (`SITE_URL`), chemin de base `/` (site utilisateur, racine du dépôt).
- Politique d’indexation actuelle, préservée : `noindex, nofollow` dans les pages et `robots.txt` en `Disallow: /`. Tout changement d’indexation requiert une approbation explicite distincte.
- Profil partagé repris : `bacworks/web-platform` #33, **livré et fermé le 25 décembre 2026**, révision `a0d0ef924c56fd550fdf50bfc483cb309b0731d1` (`deployment/github-pages/pages.yml` et son README). Le workflow de ce dépôt est adapté de ce modèle, actions épinglées par SHA de commit comme le demande le profil ; les adaptations propres au site sont listées dans `PROJECT-BASE.md`.
- Les réglages GitHub Pages sont basculés sur *GitHub Actions* depuis le 25 décembre 2026. L'ancienne branche `gh-pages` (déploiements manuels antérieurs du `dist/` construit localement) subsiste mais n'est plus la source de publication ; son sort reste une décision séparée.

## 1. Identifier le commit approuvé sur Codeberg `main`

```sh
git fetch origin
git rev-parse origin/main
git log -1 --oneline origin/main
```

Le SHA complet ainsi obtenu est la révision candidate. Il doit être l'objet d'un
accord explicite (par exemple validation du ticket ou de la pull request qui l'a
produit). Tant que la révision n'est pas sur `origin/main`, elle n'est pas publiable
par cette procédure.

## 2. Synchroniser `main` vers le miroir GitHub (avance rapide uniquement)

Depuis un clone propre, sans modification locale en attente sur `main` :

```sh
git fetch origin
git fetch github
# Garde-fou : GitHub main doit être un ancêtre de Codeberg main.
# Sinon les branches divergent : STOP, ne rien pousser, arbitrer la divergence d’abord.
git merge-base --is-ancestor github/main origin/main || exit 1
git push github origin/main:main
git fetch github
test "$(git rev-parse github/main)" = "$(git rev-parse origin/main)" && echo "révisions concordantes"
```

Le push est une avance rapide ordinaire : aucun `--force`. Si le distant refuse ou si
les deux révisions ne concordent pas à l’issue, la publication ne doit pas être déclenchée.

## 3. Contrôles pré-publication (locaux, avant dispatch)

```sh
npm ci
SITE_URL=https://construire-resilient.github.io npm run verify
test -f dist/index.html
test ! -e dist/keystatic && test ! -e dist/api
grep -rho 'rel="canonical" href="https://construire-resilient.github.io/[^"]*"' dist --include='*.html' | sort -u
grep -q 'content="noindex, nofollow"' dist/index.html
cat dist/robots.txt
```

Résultats obtenus lors de la préparation (25 décembre 2026) : `npm ci` puis
`npm run verify` verts (53 tests) ; `dist/` contient les six pages attendues
(`/`, `/fondements/`, `/reflexions/pourquoi-construire-resilient/`, `/ressources/`,
`/mentions-legales/`, `/confidentialite/`), des canoniques toutes sur
`https://construire-resilient.github.io`, aucune route `keystatic` ni `api`, et la
politique `noindex`/`robots.txt` inchangée. Le job `build` du workflow rejoue ces
contrôles avant de téléverser l’artefact.

## 4. Déclencher la publication (accord explicite requis)

1. Vérifier l’étape 2 : `github/main` == `origin/main` == SHA approuvé.
2. Sur GitHub : **Actions → Publish to GitHub Pages → Run workflow**, branche `main`,
   `ref` = SHA complet approuvé (ou `main` si sa tête est déjà ce SHA), `confirm_commit`
   = ce même SHA complet, `base_path` vide (site servi à la racine ; le workflow refuse
   toute valeur non vide).
3. Le workflow refuse toute révision qui n’est pas le `confirm_commit` saisi ni un
   ancêtre de `main`, exécute `npm ci` et `npm run verify` sur cette révision, puis
   publie le `dist/` produit par ce job. Le job `deploy` ne reconstruit rien ; il
   attend en outre l’approbation de l’environnement protégé `github-pages` (§8).
   Un échec de vérification arrête la publication.
4. Consigner dans le ticket/le journal de publication : SHA publié, identifiant du
   run GitHub Actions, date, et URL de déploiement (`page_url` du job `deploy`).

## 5. Contrôles du site publié

```sh
BASE=https://construire-resilient.github.io
for p in / /fondements/ /reflexions/pourquoi-construire-resilient/ /ressources/ /mentions-legales/ /confidentialite/; do
  curl -s -o /dev/null -w "%{http_code} $p\n" "$BASE$p"
done
curl -s "$BASE/" | grep -o 'rel="canonical" href="[^"]*"'
curl -s "$BASE/robots.txt"
curl -s -o /dev/null -w "%{http_code} /keystatic/\n" "$BASE/keystatic/"
```

Attendu : 200 sur les six routes ; canonique sur le domaine du site ; `robots.txt`
et `noindex` inchangés ; `/keystatic/` en 404 ; assets CSS/JS et images en 200 ;
visuel et navigation contrôlés sur ordinateur et mobile ; formulaire de contact
toujours désactivé tant qu’aucune URL de service n’est configurée dans le build
(état transparent affiché sur la page).

## 6. Retour à une révision déjà vérifiée (rollback)

Le retour arrière ne réécrit ni `main` ni un historique : il **redéploie** une
révision antérieure déjà vérifiée.

1. Identifier le SHA de la dernière révision publiée satisfaisante (journal de publication).
2. Vérifier qu’il est toujours un ancêtre de `main` (`git merge-base --is-ancestor <SHA> origin/main`) — sinon, stop.
3. Déclencher le workflow avec `ref = <SHA>` et `confirm_commit = <SHA>` (étape 4). Le job revérifie cette révision
   (`npm ci`, `npm run verify`) et publie son `dist/`.
4. Rejouer les contrôles de l’étape 5 et consigner le retour arrière (SHA restauré, run, date).

## 7. Essais locaux réalisés (dépôts jetables)

Simulation du 25 décembre 2026 avec des dépôts bare locaux jetables, rejouant les
étapes 2 et 6 : synchronisation initiale en avance rapide (OK), concordance des
révisions (OK), commit divergent poussé directement sur le miroir simulé →
garde-fou d’ancestralité déclenché **et** push en avance rapide refusé par le
distant (OK, la procédure s’arrête), puis sélection de la révision antérieure
vérifiée pour le rollback (OK, SHA sélectionné == SHA attendu, ancêtre de `main`).

## 8. Réglages GitHub effectués et première publication (25 décembre 2026)

- Source des réglages Pages GitHub basculée sur *GitHub Actions* ; l'ancienne branche `gh-pages` n'est plus la source de publication, son sort reste une décision séparée.
- Environnement `github-pages` protégé par approbations requises ; politiques de branches existantes (`main`, `gh-pages`) conservées.
- Premier dispatch manuel exécuté : révision `af3a889a504dc963dcc47bc30ce1aa1e53c48693` concordante sur Codeberg et GitHub `main`, run GitHub Actions 51847564948, jobs de build et de déploiement verts.
- Contrôles de l'étape 5 exécutés sur le site réel : six routes en 200, `/keystatic/` en 404, canoniques et `noindex`/`robots.txt` inchangés, assets en 200, aucune erreur console ; formulaires toujours désactivés.

Reste mineur, hors périmètre du ticket #5 : décider du sort de la branche `gh-pages` ; ré-épingler les actions lors de la dépréciation Node 20 signalée par GitHub (les actions épinglées sont exécutées sur Node 24 en attendant).
