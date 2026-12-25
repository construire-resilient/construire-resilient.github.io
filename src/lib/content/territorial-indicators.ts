type Reading = {
  scope: string;
  status: string;
  value: string;
  meaning: string;
  breakdown?: readonly string[];
  source: string;
  url: string;
};

type IndicatorGroup = {
  field: string;
  context?: string;
  readings: readonly [Reading, Reading];
  discussion: string;
};

const fourCantons = 'Vaud, Genève, Fribourg et Neuchâtel';

export const territorialIndicators: readonly IndicatorGroup[] = [
  {
    field: 'Construire',
    readings: [
      {
        scope: fourCantons + ' · 2013–2020',
        status: 'Statistique officielle',
        value: '52 %',
        meaning: 'des nouvelles aires d’habitation ont été créées sur des surfaces déjà affectées à l’habitat ou aux infrastructures.',
        source: 'OFS — Statistique de la superficie, 2024, p. 2 (PDF)',
        url: 'https://dam-api.bfs.admin.ch/hub/api/dam/assets/32267640/master#page=2',
      },
      {
        scope: 'Vaud · 2024',
        status: 'Données cantonales',
        value: '2,17 millions de m³',
        meaning: 'de granulats produits et importés pour la construction dans le canton de Vaud.',
        breakdown: [
          '54 % de granulats naturels indigènes',
          '21 % de granulats recyclés',
          '25 % de granulats importés',
        ],
        source: 'DGE Vaud — Carrières, gravières et déchets minéraux, rapport 2024, fig. 1 (PDF)',
        url: 'https://www.vd.ch/fileadmin/user_upload/themes/environnement/dechets/fichiers_pdf/Rapport_2024.pdf#page=2',
      },
    ],
    discussion: 'Valorisation du patrimoine, utilisation du foncier, circularité et filières de matériaux.',
  },
  {
    field: 'Produire',
    readings: [
      {
        scope: 'Suisse romande · 2025',
        status: 'Estimation de l’Institut Quantitas de la HES-SO',
        value: '215,3 Mrd CHF',
        meaning: 'de PIB nominal pour les cantons de Vaud, Genève, Fribourg, Neuchâtel, Valais et Jura, pris dans leur intégralité.',
        source: 'Rapport sur le PIB romand 2026, p. 4 (PDF)',
        url: 'https://www.bcn.ch/sites/default/files/etudes/PIB-romand-2026-etude.pdf#page=4',
      },
      {
        scope: 'Suisse · 2025',
        status: 'Estimation officielle de l’OFS',
        value: '48,5 Mt',
        meaning: 'de matières et de produits importés en Suisse, toutes catégories confondues, selon la masse effectivement importée.',
        source: 'OFS — Comptabilité environnementale, tableau des flux de matières en Suisse',
        url: 'https://statistik.admin.ch/fr/asset/36682071',
      },
    ],
    discussion: 'Création de valeur, capacités productives et résilience des chaînes d’approvisionnement.',
  },
  {
    field: 'Vivre',
    readings: [
      {
        scope: 'Vaud · 2024',
        status: 'Statistique officielle',
        value: '12,6 à 23,8 CHF/m²',
        meaning: 'de loyer mensuel net moyen par mètre carré dans les régions de Sainte-Croix (12,6) et de Coppet (23,8). Le calcul est pondéré par la surface des logements.',
        source: 'Statistique Vaud — Loyers vaudois, Numerus 8/2026, p. 3 (PDF)',
        url: 'https://www.vd.ch/fileadmin/user_upload/organisation/dfin/statvd/Publications/Numerus/Numerus-08-2026_Loyers.pdf#page=3',
      },
      {
        scope: 'Suisse · 2021',
        status: 'Statistique officielle',
        value: '≈ 2 km / > 8 km',
        meaning: 'Par le réseau routier, l’établissement du degré secondaire II le plus proche se situe en moyenne à près de 2 km en milieu urbain et à plus de 8 km en milieu rural.',
        source: 'OFS — Services à la population en 2021, publication 2024',
        url: 'https://statistik.admin.ch/fr/news/2024-0522',
      },
    ],
    discussion: 'Accessibilité économique, proximité des services, formation et qualité de vie.',
  },
  {
    field: 'Ressources naturelles et écosystèmes',
    context: 'Socle transversal aux trois champs',
    readings: [
      {
        scope: 'Vaud · 2024',
        status: 'Indicateur cantonal',
        value: '42 %',
        meaning: 'Rapport entre la production électrique locale et la consommation annuelle d’électricité du canton de Vaud.',
        source: 'Direction de l’énergie, Vaud — Taux de couverture électrique (PDF)',
        url: 'https://www.vd.ch/fileadmin/user_upload/themes/environnement/energie/fichiers_pdf/IND_08.04.02.01_Ratio_Electrique.pdf#page=1',
      },
      {
        scope: fourCantons + ' · 2020',
        status: 'Statistique officielle',
        value: '395 km²',
        meaning: 'de surfaces imperméabilisées dans les quatre cantons.',
        source: 'OFS — Statistique de la superficie, 2024, tableau T2 (PDF)',
        url: 'https://dam-api.bfs.admin.ch/hub/api/dam/assets/32267640/master#page=4',
      },
    ],
    discussion: 'Autonomie énergétique, préservation des sols et du capital naturel.',
  },
];
