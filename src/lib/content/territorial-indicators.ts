export const territorialIndicators = [
  {
    field: 'Construire',
    topic: 'Logement et patrimoine',
    readings: [
      {
        scope: 'Suisse · 2026',
        status: 'Statistique officielle',
        value: '0,93 %',
        meaning: 'de logements vacants au 1er juin, sur l’ensemble du parc.',
        source: 'OFS',
        url: 'https://www.bfs.admin.ch/fr/newnsb/kgvqAd91MYZr',
      },
      {
        scope: 'Vaud · 2026',
        status: 'Résultat provisoire',
        value: '0,87 %',
        meaning: 'de logements vacants au 1er juin, calculés sur le parc au 31 décembre 2024.',
        source: 'Statistique Vaud',
        url: 'https://dam-api.bfs.admin.ch/hub/api/dam/assets/36752239/master#page=1',
      },
    ],
    limit: 'Le taux renseigne sur la disponibilité des logements et invite à examiner l’adaptation du parc à la demande. Il ne mesure pas à lui seul l’accessibilité financière. Les deux publications utilisent des parcs de référence qui peuvent différer.',
  },
  {
    field: 'Produire',
    topic: 'Activité et emplois',
    readings: [
      {
        scope: 'Suisse romande · 2025',
        status: 'Estimation',
        value: '+2,2 %',
        meaning: 'de croissance du PIB réel des six cantons romands, estimation publiée en octobre 2026.',
        source: 'Quantitas / HES-SO',
        url: 'https://www.bcn.ch/sites/default/files/etudes/PIB-romand-2026-etude.pdf#page=2',
      },
      {
        scope: 'Vaud · 2024',
        status: 'Résultat officiel provisoire',
        value: '398 100',
        meaning: 'emplois en équivalents plein temps environ, selon la statistique structurelle des entreprises (STATENT).',
        source: 'Statistique Vaud / OFS',
        url: 'https://www.vd.ch/etat-droit-finances/statistique/statistiques-par-domaine/06-industrie-et-services/entreprises-et-emplois',
      },
    ],
    limit: 'La croissance du PIB et le volume d’emploi décrivent des réalités différentes. La diversification des branches, la productivité, les compétences et la dépendance aux filières restent à examiner.',
  },
  {
    field: 'Vivre',
    topic: 'Mobilité et proximité',
    readings: [
      {
        scope: 'Suisse · 2021',
        status: 'Enquête officielle',
        value: '30,0 km',
        meaning: 'par jour en Suisse pour une personne résidant dans le pays, en moyenne.',
        source: 'OFS / ARE',
        url: 'https://www.swissstats.bfs.admin.ch/data/webviewer/appId/ch.admin.bfs.swissstat/article/issue23118412100-06/package',
      },
      {
        scope: 'Vaud · 2021',
        status: 'Enquête officielle',
        value: '32,1 km',
        meaning: 'par jour en Suisse pour une personne résidant dans le canton, en moyenne.',
        source: 'Statistique Vaud / OFS / ARE',
        url: 'https://www.vd.ch/etat-droit-finances/statistique/statistiques-par-domaine/11-mobilite-et-transports/mobilite',
      },
    ],
    limit: 'Les deux chiffres proviennent du même microrecensement, réalisé pendant la pandémie. Les distances invitent à examiner le temps et le coût d’accès aux activités et services.',
  },
  {
    field: 'Ressources naturelles et écosystèmes',
    topic: 'Le socle commun',
    readings: [
      {
        scope: 'Suisse · rapport 2025',
        status: 'Inventaire forestier',
        value: '32 %',
        meaning: 'du territoire national couvert de forêt, selon le Rapport forestier 2025.',
        source: 'OFEV / WSL',
        url: 'https://www.bafu.admin.ch/dam/fr/sd-web/VL0obw1MJTg3/waldbericht_2025.pdf#page=30',
      },
    ],
    limit: 'La surface forestière offre un point de départ pour étudier les usages du bois, la protection face aux aléas, les habitats et les espaces de détente. L’état des écosystèmes demande d’autres mesures.',
  },
];
