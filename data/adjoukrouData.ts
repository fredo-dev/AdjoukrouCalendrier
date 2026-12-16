// ===== Cycle de 6 jours =====
export const ADJ_WEEK = ["Lis", "Libgis", "Low", "Litchôtch", "Li", "Lètchou"] as const;
export const LIBGIS_INDEX = 1; // toujours affiché en rouge #D32F2F et en gras

// ===== Les 12 mois de l'année en Adjoukrou (index 0 = janvier) =====
export const MONTHS: { fr: string; adj: string }[] = [
  { fr: "Janvier", adj: "Awl krɛkrɛ (Awl yam)" },
  { fr: "Février", adj: "Awl yoŋ" },
  { fr: "Mars", adj: "Awl yaŋan" },
  { fr: "Avril", adj: "Awl yar" },
  { fr: "Mai", adj: "Awl yen" },
  { fr: "Juin", adj: "Awl nonhonn" },
  { fr: "Juillet", adj: "Awl lobŋ" },
  { fr: "Août", adj: "Awl niwŋ" },
  { fr: "Septembre", adj: "Awl libm" },
  { fr: "Octobre", adj: "Awl lɛw" },
  { fr: "Novembre", adj: "Awl lɛw ni krɛkrɛ" },
  { fr: "Décembre", adj: "Awl lɛw ni yoŋ" },
];

// ===== Prénoms et fêtes, clé "MM-JJ" =====
export const DAY_NAMES: Record<string, string> = {
  // Janvier
  "01-01": "Jour de l'An",
  // Avril
  "04-01": "Litchi, Eteku", "04-02": "Abedi", "04-03": "Dogbo", "04-04": "Adjeb", "04-05": "Milel(le)",
  "04-06": "Asra", "04-07": "Djêdjmelm", "04-08": "Lorme", "04-09": "Melany", "04-10": "Oboru",
  "04-11": "Meledjmel", "04-12": "Sêké", "04-13": "Mun", "04-14": "Esmeledj", "04-15": "Honn",
  "04-16": "Atchôri, Ndjessa", "04-17": "Kuk", "04-18": "Esi", "04-19": "Kiriel(le)", "04-20": "Sôcôtchè",
  "04-21": "Melm", "04-22": "Nikpi", "04-23": "Abude", "04-24": "Obrô", "04-25": "Yu",
  "04-26": "Akésse", "04-27": "Nanne", "04-28": "Yed", "04-29": "Gboku", "04-30": "Yowl, Yey, Adje",
  // Mai
  "05-01": "Fête du Travail", "05-02": "Agbrê", "05-03": "Bian", "05-04": "Name", "05-05": "Djedjyu",
  "05-06": "Yedmel", "05-07": "Agney", "05-08": "Djaman", "05-09": "Ascension", "05-10": "Kômess",
  "05-11": "Eg. Djôbô", "05-12": "Sel", "05-13": "Buaye", "05-14": "Yebl", "05-15": "Metch",
  "05-16": "Dogne", "05-17": "Adjessi", "05-18": "Kimnel", "05-19": "Manhes (Pentecôte)", "05-20": "N'dri",
  "05-21": "Boni", "05-22": "Manan", "05-23": "Adangba", "05-24": "Kêsu", "05-25": "Djedjey",
  "05-26": "Fête des Mères", "05-27": "Dabuatchi", "05-28": "Sebm", "05-29": "Adja", "05-30": "Yaw",
  "05-31": "Boy",
  // Juin
  "06-01": "Agnimel", "06-02": "Amne", "06-03": "Djêdje", "06-04": "Lakp", "06-05": "Legbedji",
  "06-06": "Diman", "06-07": "Omness", "06-08": "Kobi", "06-09": "Yedey", "06-10": "Iriel(le)",
  "06-11": "Abu", "06-12": "Melyu", "06-13": "Djedjakpa", "06-14": "Tanoh", "06-15": "Djadje",
  "06-16": "Nyam-Bia", "06-17": "Fête des Pères", "06-18": "Gbôru", "06-19": "Mpê", "06-20": "Dagri",
  "06-21": "Boti", "06-22": "Komnel", "06-23": "Djako", "06-24": "Suwey", "06-25": "Obia",
  "06-26": "Nommelany", "06-27": "Adingra", "06-28": "Yangbra", "06-29": "Bêkê", "06-30": "Esmelm",
  // Août
  "08-07": "Fête de l'Indépendance (CI)",
  "08-15": "Assomption",
  // Novembre
  "11-01": "Toussaint",
  "11-15": "Journée Nationale de la Paix",
  // Décembre
  "12-25": "Noël",
};

// Clés "MM-JJ" qui sont des fêtes (affichées en rouge/ocre)
export const HOLIDAYS = new Set([
  "01-01",
  "04-01",
  "05-01",
  "05-09",
  "05-19",
  "05-26",
  "06-17",
  "08-07",
  "08-15",
  "11-01",
  "11-15",
  "12-25",
]);

// ===== Signification culturelle et conseils des 6 jours du cycle =====
export interface DayMeaning {
  titre: string;
  signification: string;
  conseil: string;
  statut: "Faste" | "Sacré / Repos" | "Neutre";
}

export const ADJ_DAY_MEANINGS: Record<string, DayMeaning> = {
  Lis: {
    titre: "Jour d'ouverture et de commencement",
    signification: "Symbole de renouveau, d'initiative et de clarté d'esprit dans la tradition Léboutou.",
    conseil: "Idéal pour démarrer un projet, entreprendre un voyage ou engager une démarche importante.",
    statut: "Faste",
  },
  Libgis: {
    titre: "Jour sacré de recueillement (En rouge)",
    signification: "Jour de respect des ancêtres et de la terre. Traditionnellement marqué comme jour de repos spirituel.",
    conseil: "Privilégiez la famille, le repos et les échanges pacifiques. Évitez les grands travaux de la terre.",
    statut: "Sacré / Repos",
  },
  Low: {
    titre: "Jour de rassemblement et de génération",
    signification: "Évoque la cohésion sociale, la fraternité et la force des classes d'âge (fêtes de Low).",
    conseil: "Favorable aux réunions familiales, aux célébrations, aux mariages coutumiers et aux alliances.",
    statut: "Faste",
  },
  Litchôtch: {
    titre: "Jour de réflexion et de discernement",
    signification: "Journée propice à la sagesse, à l'écoute des anciens et à la résolution des différends.",
    conseil: "Bon moment pour régler un litige, demander conseil ou planifier ses actions avec prudence.",
    statut: "Neutre",
  },
  Li: {
    titre: "Jour d'abondance et de récolte",
    signification: "Associé à la prospérité, au travail fructueux et à la générosité de la nature.",
    conseil: "Très favorable au commerce, aux échanges financiers et aux activités productives.",
    statut: "Faste",
  },
  Lètchou: {
    titre: "Jour de clôture et de bilan",
    signification: "Marque la fin du cycle de 6 jours. Temps de bilan avant le retour de Lis.",
    conseil: "Idéal pour achever les tâches en cours, nettoyer son espace et préparer le nouveau cycle.",
    statut: "Neutre",
  },
};
