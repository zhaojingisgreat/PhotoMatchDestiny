import type { Messages } from './en';

export const fr: Messages = {
  common: {
    appName: 'PhotoMatchDestiny',
    person1: 'Personne 1',
    person2: 'Personne 2',
    person: 'Personne',
    outOf100: 'sur 100',
  },

  language: {
    label: 'Langue',
  },

  nav: {
    backToHome: "Retour à l'accueil",
    share: 'Partager',
    download: 'Télécharger le rapport',
    generating: 'Génération…',
  },

  home: {
    tagline: 'LÀ OÙ LES PHOTOS RENCONTRENT LE DESTIN',
    heroLine1: 'Une photo. Un million de possibilités.',
    heroLine2: 'Trouvez votre destin.',
    cta: 'Trouvez votre match',
    badgeUpload: 'Importer une photo',
    badgeMatch: 'Analyse par IA',
    badgeDestiny: 'Trouvez le destin',
    heroAlt: 'Couple heureux et amoureux',
    scrollHint: 'Découvrez plus',

    startTitle: 'Commencez votre aventure',
    startSubtitle:
      "Importez votre photo de couple et vos dates de naissance pour recevoir une analyse de compatibilité complète propulsée par l'IA",
    analyzing: 'Analyse en cours…',
    startAnalysis: "Lancer l'analyse",

    exampleTitle: 'Voyez-le en action',
    exampleSubtitle: "Voici un exemple de notre analyse de compatibilité propulsée par l'IA",
    examplePhotoAlt: 'Exemple de photo de couple',
    exampleOverall: 'Compatibilité globale',
    exampleOverallDesc:
      "Compatibilité exceptionnelle sur les plans de l'apparence, de la personnalité et de l'astrologie",
    exampleAppearance: 'Apparence',
    exampleAppearanceDesc: 'Harmonie visuelle et attractivité',
    examplePersonality: 'Personnalité',
    examplePersonalityDesc: 'Traits complémentaires',
    exampleIntimacy: 'Intimité',
    exampleIntimacyDesc: 'Connexion et alchimie',
    exampleBazi: 'Compatibilité BaZi',
    exampleBaziDesc: 'Harmonie astrologique',
    exampleQuote:
      '"Des sourires naturels, un contact visuel sincère et des énergies complémentaires — ce couple montre une forte compatibilité, aussi bien selon l\'analyse par IA moderne que selon la sagesse traditionnelle."',

    howTitle: 'Comment ça marche',
    howSubtitle: "Notre IA avancée combine la vision par ordinateur moderne et la sagesse ancestrale",
    howStep1Title: '1. Analyse visuelle par IA',
    howStep1Desc:
      "L'IA avancée analyse les traits du visage, les expressions, le langage corporel et le niveau d'intimité sur votre photo de couple",
    howStep2Title: '2. Calcul du BaZi',
    howStep2Desc:
      "Le système d'astrologie chinoise calcule vos Quatre Piliers du Destin (八字) et analyse la compatibilité des éléments",
    howStep3Title: '3. Rapport complet',
    howStep3Desc:
      "Recevez un rapport de compatibilité détaillé combinant les analyses de l'IA et la sagesse astrologique",

    featuresTitle: 'Ce que vous obtiendrez',
    featuresSubtitle: 'Une analyse de compatibilité complète sur plusieurs dimensions',
    featureAiTitle: 'Analyse photo par IA',
    featureAiItems: [
      { label: "Correspondance de l'apparence :", desc: 'Symétrie du visage, harmonie visuelle et scores d\'attractivité' },
      { label: 'Aperçus de personnalité :', desc: 'Traits déduits des traits du visage, de la posture et du style' },
      { label: "Évaluation de l'intimité :", desc: 'Langage corporel, contact visuel et schémas d\'interaction' },
      { label: 'Harmonie des expressions :', desc: 'Cohérence émotionnelle et indices d\'une connexion sincère' },
    ],
    featureFaceTitle: 'Lecture du visage (面相学)',
    featureFaceItems: [
      { label: 'Harmonie du visage :', desc: 'Compatibilité selon la physiognomonie chinoise traditionnelle' },
      { label: 'Signes de fortune :', desc: 'Traits propices annonçant prospérité et bonheur' },
      { label: 'Complémentarité :', desc: 'Équilibre des énergies yin-yang dans la structure du visage' },
    ],
    featureBaziTitle: 'Astrologie BaZi (八字命理)',
    featureBaziItems: [
      { label: 'Quatre Piliers :', desc: 'Piliers de l\'année, du mois, du jour et de l\'heure avec troncs célestes et branches terrestres' },
      { label: 'Cinq Éléments :', desc: 'Équilibre et interaction du Bois, du Feu, de la Terre, du Métal et de l\'Eau' },
      { label: 'Compatibilité du zodiaque :', desc: 'Relations entre les 12 animaux du zodiaque chinois' },
      { label: 'Synergie des éléments :', desc: 'Combinaisons d\'éléments favorables ou conflictuelles' },
    ],
    featurePdfTitle: 'Rapport PDF professionnel',
    featurePdfItems: [
      { label: 'Score global :', desc: 'Note de compatibilité complète (0-100)' },
      { label: 'Analyse détaillée :', desc: 'Décomposition sur plusieurs pages de tous les facteurs de compatibilité' },
      { label: 'Graphiques visuels :', desc: 'Graphiques et diagrammes illustrant votre compatibilité' },
      { label: 'Recommandations :', desc: 'Conseils et aperçus personnalisés pour votre relation' },
    ],

    privacyTitle: 'Votre vie privée compte',
    privacySubtitle: 'Nous prenons votre vie privée au sérieux',
    privacyItems: [
      {
        title: 'Politique de non-conservation',
        desc: 'Les photos que vous importez sont traitées en temps réel et ne sont jamais stockées sur nos serveurs. Une fois l\'analyse terminée, toutes les données d\'image sont immédiatement supprimées.',
      },
      {
        title: 'Analyse unique',
        desc: "Chaque analyse est réalisée à la demande. Nous ne créons pas de comptes, ne suivons pas les utilisateurs et ne conservons aucune base de données d'informations personnelles.",
      },
      {
        title: 'Traitement sécurisé',
        desc: 'Toutes les transmissions de données sont chiffrées à l\'aide des protocoles HTTPS standard du secteur. Vos photos sont traitées de manière sécurisée via des API d\'IA et supprimées immédiatement après l\'analyse.',
      },
      {
        title: 'Aucun partage avec des tiers',
        desc: 'Vos images et vos informations personnelles ne sont jamais partagées avec des tiers, vendues ou utilisées à d\'autres fins que l\'analyse que vous avez demandée.',
      },
    ],

    disclaimerLabel: 'Avertissement :',
    disclaimerBody:
      " Ce service est fourni uniquement à des fins de divertissement. L'analyse de compatibilité ne doit pas être considérée comme un conseil professionnel en matière de relations, de santé mentale ou de décisions de vie. Les résultats reposent sur l'interprétation de l'IA et sur des croyances traditionnelles, qui peuvent ne pas refléter une exactitude scientifique.",
    disclaimerExtra:
      "Les photos que vous importez servent uniquement à une analyse unique et ne sont ni stockées ni conservées.",

    errorNoPhoto: 'Veuillez importer une photo',
    errorNoBirthDates: 'Veuillez saisir les deux dates de naissance',
    errorPhotoTooLarge: 'Votre photo est trop volumineuse. Veuillez choisir une image plus petite et réessayer.',
    errorServer: 'Le serveur a rencontré un problème lors du traitement de votre demande. Veuillez réessayer dans un instant.',
    errorAnalysisFailed: "L'analyse a échoué",
    errorSubmitFailed: "L'envoi a échoué, veuillez réessayer",

    loadingSteps: [
      'Lecture des traits du visage et du langage corporel…',
      'Établissement de la carte astrale (星盘)…',
      'Calcul des Quatre Piliers du Destin (八字)…',
      'Croisement des trois systèmes…',
      'Rédaction de votre rapport de compatibilité…',
    ],

    socialProof: {
      count: '{count} couples analysés',
      trust: 'La confiance des couples du monde entier',
    },
  },

  photoUpload: {
    title: 'Importer une photo de couple',
    subtitle: 'Veuillez importer une photo de couple nette pour une analyse plus précise',
    optimizing: 'Optimisation de la photo…',
    dropHere: 'Déposez la photo ici',
    dragHere: 'Glissez la photo ici',
    orClick: 'ou cliquez pour sélectionner un fichier',
    formats: 'Formats JPG et PNG pris en charge, 10 Mo maximum',
    alertInvalidType: 'Veuillez importer un fichier image',
    alertTooLarge: "Le fichier image ne peut pas dépasser 10 Mo",
    alertCompressFailed: 'Cette image est trop volumineuse à traiter. Veuillez en choisir une plus petite (moins de 4 Mo).',
  },

  birthForm: {
    title: 'Informations sur la date de naissance',
    subtitle: 'Les dates de naissance serviront au calcul de compatibilité par astrologie BaZi',
    person1: 'Personne 1',
    person2: 'Personne 2',
    name: 'Nom',
    nameOptional: '(facultatif)',
    namePlaceholder1: 'par ex. : Alex',
    namePlaceholder2: 'par ex. : Jordan',
    birthDate: 'Date de naissance',
    birthTime: 'Heure de naissance',
    birthTimeHint: "(facultatif, améliore la précision du BaZi)",
    selectDate: 'Veuillez sélectionner une date de naissance',
    shichenUnknown: 'Je ne sais pas (utilise midi)',
  },

  result: {
    loading: 'Chargement de votre compatibilité…',
    loadingHint: 'Cela peut prendre quelques instants',
    notFoundTitle: "Ce résultat n'est pas disponible",
    notFoundBody:
      "Le lien a peut-être expiré ou le résultat n'existe plus. Les résultats sont conservés 7 jours. Essayez de créer une nouvelle analyse.",
    notFoundCta: 'Lancer une nouvelle analyse',
    insightsTitle: 'Aperçus de votre relation',
    disclaimerLabel: 'Avertissement :',
    disclaimerBody:
      " Cette analyse est fournie uniquement à des fins de divertissement et ne doit pas être considérée comme un conseil professionnel en matière de relations. Les résultats reposent sur l'interprétation de l'IA et sur des croyances traditionnelles.",
    pdfError: 'Échec de la génération du PDF. Veuillez réessayer.',
    downloadError: 'Le téléchargement a échoué. Veuillez réessayer.',
  },

  overall: {
    badge: 'Score de compatibilité',
    headline: 'Vous deux, vous êtes un',
    blurb:
      "Un score mêlant l'analyse photo par IA, l'astrologie occidentale et l'astrologie chinoise — trois regards sur votre connexion.",
  },

  aiCard: {
    title: 'Analyse photo par IA',
    subtitle: 'Une lecture approfondie de votre alchimie à partir de la photo',
    tabLooks: 'Apparence',
    tabPersonality: 'Personnalité',
    tabIntimacy: 'Intimité',
    tabFace: 'Visage',
    tabExpression: 'Expression',
    overallAppearance: "Correspondance globale de l'apparence",
    personalityCompatibility: 'Compatibilité des personnalités',
    intimacyScore: "Score d'intimité",
    bodyLanguage: 'Langage corporel',
    eyeContact: 'Contact visuel',
    interaction: 'Interaction',
    overall: 'Global',
    faceMatch: 'Correspondance de lecture du visage',
    facialHarmony: 'Harmonie du visage',
    complementarity: 'Complémentarité',
    fortune: 'Fortune',
    expressionMatch: 'Correspondance des expressions',
    emotionalConsistency: 'Cohérence émotionnelle',
    smileAuthenticity: 'Authenticité du sourire',
    emotionalResonance: 'Résonance émotionnelle',
  },

  baziCard: {
    title: 'Astrologie chinoise (BaZi)',
    subtitle: 'Compatibilité des Quatre Piliers du Destin',
    chineseZodiac: 'Zodiaque chinois',
    yearPillar: "Pilier de l'année",
    monthPillar: 'Pilier du mois',
    dayPillar: 'Pilier du jour',
    hourPillar: "Pilier de l'heure",
    coreElement: 'Élément central',
    fiveElements: 'Cinq Éléments',
    compatibility: 'Compatibilité BaZi',
    zodiacMatch: 'Correspondance du zodiaque',
    fiveElementsMatch: 'Cinq Éléments',
    pillarHarmony: 'Harmonie des piliers',
    zodiacAnalysis: 'Analyse du zodiaque',
    fiveElementsAnalysis: 'Analyse des Cinq Éléments',
    pillarAnalysis: 'Analyse des piliers',
    overall: 'Global',
    guidance: 'Conseils',
  },

  zodiacCard: {
    title: 'Astrologie et signes du zodiaque',
    subtitle: 'Lecture de compatibilité selon le zodiaque occidental',
    compatibility: 'Compatibilité astrologique',
    elementHarmony: 'Harmonie des éléments',
    modalityBalance: 'Équilibre des modalités',
    emotionalConnection: 'Connexion émotionnelle',
    strengths: 'Forces',
    watchFor: 'À surveiller',
  },

  share: {
    buttonLabel: 'Partager',
    dialogTitle: 'Partagez votre match',
    dialogDesc: 'Partagez vos résultats de compatibilité en couple avec vos amis',
    postToX: 'Publier sur X',
    generatingCard: 'Génération de la carte…',
    saveCard: 'Enregistrer la carte de partage (pour X / IG)',
    cardTip: "Astuce : joignez la carte enregistrée à votre publication X pour un aperçu plus grand et accrocheur",
    copy: 'Copier',
    copied: 'Copié',
    facebook: 'Facebook',
    whatsapp: 'WhatsApp',
    linkedin: 'LinkedIn',
    moreOptions: 'Plus d\'options',
    nativeTitle: 'PhotoMatchDestiny - Analyse de compatibilité en couple',
    hooks: {
      tier90: "On a obtenu {score}/100 💍 Apparemment, les étoiles, notre BaZi ET l'IA sont tous d'accord : on est faits l'un pour l'autre.",
      tier80: "Notre score de compatibilité : {score}/100 ✨ IA + BaZi + astrologie, tout dit qu'on forme un super duo. Tu crois pouvoir nous battre ?",
      tier70: "On a eu {score}/100 💕 Pas mal pour IA + BaZi + astrologie combinés. Et toi, c'est quoi ton score ?",
      tier60: "{score}/100 😅 L'IA, notre BaZi et les étoiles disent qu'on a du boulot. Je parie que tu peux pas faire pire 👀",
      tierLow: "On a seulement eu {score}/100 💀 IA + BaZi + astrologie nous ont collectivement grillés. Tu oses tester le tien ?",
    },
  },

  challenge: {
    cta: 'Défie tes amis sur X 🔥',
    subtitle: 'Penses-tu qu’ils peuvent battre ton score ?',
  },

  pdf: {
    coverTitle: 'Rapport de compatibilité en couple',
    coverSubtitle: 'Analyse photo par IA + Astrologie + BaZi',
    coverOverall: 'Compatibilité globale',
    generated: 'Généré le :',
    footer: '© 2026 PhotoMatchDestiny · Propulsé par Claude AI',
    pageFooter: 'PhotoMatchDestiny',
    aiTitle: 'Analyse photo approfondie par IA',
    aiSubtitle: 'Lecture professionnelle propulsée par Claude Vision',
    appearance: 'Apparence',
    overallAppearance: "Correspondance globale de l'apparence",
    personality: 'Personnalité',
    personalityCompatibility: 'Compatibilité des personnalités',
    intimacyTitle: "Évaluation de l'intimité",
    intimacyScore: "Score d'intimité",
    bodyLanguage: 'Langage corporel',
    eyeContact: 'Contact visuel',
    overall: 'Global',
    faceTitle: 'Correspondance de lecture du visage',
    facialHarmony: 'Harmonie du visage',
    complementarity: 'Complémentarité',
    baziTitle: 'Astrologie chinoise (BaZi)',
    chineseZodiac: 'Zodiaque chinois',
    yearPillar: "Pilier de l'année",
    monthPillar: 'Pilier du mois',
    dayPillar: 'Pilier du jour',
    coreElement: 'Élément central',
    baziCompatibility: 'Compatibilité BaZi',
    zodiacMatch: 'Correspondance du zodiaque',
    fiveElements: 'Cinq Éléments',
    pillarHarmony: 'Harmonie des piliers',
    summaryTitle: 'Évaluation globale et conseils',
    overallReading: 'Lecture globale',
    insights: 'Aperçus de votre relation',
    disclaimer:
      "Avertissement : ce rapport est généré par l'IA conjuguée à des croyances traditionnelles et est fourni\nuniquement à des fins de divertissement. Il ne constitue pas un conseil professionnel. Une vraie relation demande\nune attention sincère et une compréhension mutuelle de la part des deux partenaires.",
    website: 'photomatchdestiny.com',
  },
};
