/**
 * English dictionary — the canonical shape. All other locales are typed
 * against `Messages = typeof en`, so missing keys fail at compile time.
 */

export const en = {
  common: {
    appName: 'PhotoMatchDestiny',
    person1: 'Person 1',
    person2: 'Person 2',
    outOf100: 'out of 100',
  },

  language: {
    label: 'Language',
  },

  nav: {
    backToHome: 'Back to Home',
    share: 'Share',
    download: 'Download Report',
    generating: 'Generating...',
    solo: 'My Destiny',
    couple: 'Our Match',
  },

  solo: {
    formTitle: 'Build your destiny dossier',
    formSubtitle: "One photo and your birth date — that's all we need to begin.",
    photoLabel: 'Your photo',
    photoHint:
      'A clear front-facing portrait works best. Used for face reading only — never to generate the portrait.',
    photoPick: 'Choose a photo',
    birthDate: 'Date of birth',
    birthTime: 'Time of birth (optional)',
    partnerGender: 'Show me',
    genderMale: 'Him',
    genderFemale: 'Her',
    vibeLabel: 'Preferred aura (optional)',
    vibeArtistic: 'Quiet & artistic',
    vibeSporty: 'Sunny & sporty',
    vibeMature: 'Calm & mature',
    vibePolished: 'Polished & driven',
    comingSoon:
      'The solo reading opens soon. Until then, discover your compatibility.',
    submit: 'Open My Destiny Dossier',
  },

  home: {
    dual: {
      eyebrow: 'DESTINY ARCHIVE',
      headline: 'See what fate has in store for you.',
      subheadline:
        'One photo, one birth date — let AI sketch the person destiny picked for you.',
      soloEyebrow: 'Ⅰ · For one',
      soloTitle: 'My Destined One',
      soloDescription: "What they look like, where you'll meet, and when.",
      soloCta: 'Open My Destiny Dossier',
      soloImageAlt: 'An arch-framed portrait placeholder',
      coupleEyebrow: 'Ⅱ · For two',
      coupleTitle: 'Are We a Match?',
      coupleDescription:
        'Upload a couple photo or two portraits to measure your compatibility.',
      coupleCta: 'Test Our Bond',
      coupleImageAlt: 'A couple together',
      sectionTitle: 'Begin your journey',
      sectionSubtitle:
        'Two doors of destiny: one toward the person fate picked for you, one to measure the bond you already share.',
      trustCount: '{count} destiny dossiers opened',
      disclaimer: 'AI-guided readings, for entertainment only.',
    },
    tagline: 'WHERE PHOTOS MEET DESTINY',
    heroLine1: 'One photo. A million possibilities.',
    heroLine2: 'Find your destiny.',
    cta: 'Find Your Match',
    badgeUpload: 'Upload Photo',
    badgeMatch: 'Match Analysis',
    badgeDestiny: 'Find Destiny',
    heroAlt: 'Happy couple in love',
    scrollHint: 'Discover More',

    startTitle: 'Start Your Journey',
    startSubtitle:
      'Upload your couple photo and birth dates to receive a comprehensive AI-powered compatibility analysis',
    analyzing: 'Analyzing…',
    startAnalysis: 'Start Analysis',

    exampleTitle: 'See It In Action',
    exampleSubtitle: "Here's an example of our AI-powered compatibility analysis",
    examplePhotoAlt: 'Example couple photo',
    exampleOverall: 'Overall Compatibility',
    exampleOverallDesc:
      'Exceptional compatibility across appearance, personality, and astrological dimensions',
    exampleAppearance: 'Appearance',
    exampleAppearanceDesc: 'Visual harmony & attractiveness',
    examplePersonality: 'Personality',
    examplePersonalityDesc: 'Complementary traits',
    exampleIntimacy: 'Intimacy',
    exampleIntimacyDesc: 'Connection & chemistry',
    exampleBazi: 'BaZi Match',
    exampleBaziDesc: 'Astrological harmony',
    exampleQuote:
      '"Natural smiles, genuine eye contact, and complementary energy - this couple shows strong compatibility across both modern AI analysis and traditional wisdom."',

    howTitle: 'How It Works',
    howSubtitle: 'Our advanced AI combines modern computer vision with ancient wisdom',
    howStep1Title: '1. AI Vision Analysis',
    howStep1Desc:
      'Advanced AI analyzes facial features, expressions, body language, and intimacy levels in your couple photo',
    howStep2Title: '2. BaZi Calculation',
    howStep2Desc:
      'Chinese astrology system calculates your Four Pillars of Destiny (八字) and analyzes elemental compatibility',
    howStep3Title: '3. Comprehensive Report',
    howStep3Desc:
      'Receive a detailed compatibility report combining AI insights and astrological wisdom',

    featuresTitle: "What You'll Get",
    featuresSubtitle: 'Comprehensive compatibility analysis across multiple dimensions',
    featureAiTitle: 'AI Photo Analysis',
    featureAiItems: [
      { label: 'Appearance Matching:', desc: 'Facial symmetry, visual harmony, and attractiveness scores' },
      { label: 'Personality Insights:', desc: 'Inferred traits from facial features, posture, and styling' },
      { label: 'Intimacy Assessment:', desc: 'Body language, eye contact, and interaction patterns' },
      { label: 'Expression Harmony:', desc: 'Emotional consistency and genuine connection indicators' },
    ],
    featureFaceTitle: 'Face Reading (面相学)',
    featureFaceItems: [
      { label: 'Facial Harmony:', desc: 'Traditional Chinese physiognomy compatibility' },
      { label: 'Fortune Signs:', desc: 'Auspicious features indicating prosperity and happiness' },
      { label: 'Complementarity:', desc: 'Balance of yin-yang energies in facial structures' },
    ],
    featureBaziTitle: 'BaZi Astrology (八字命理)',
    featureBaziItems: [
      { label: 'Four Pillars:', desc: 'Year, Month, Day, and Hour pillars with heavenly stems and earthly branches' },
      { label: 'Five Elements:', desc: 'Wood, Fire, Earth, Metal, Water balance and interaction' },
      { label: 'Zodiac Compatibility:', desc: '12 Chinese zodiac animal relationships' },
      { label: 'Elemental Synergy:', desc: 'Supporting vs. conflicting element combinations' },
    ],
    featurePdfTitle: 'Professional PDF Report',
    featurePdfItems: [
      { label: 'Overall Score:', desc: 'Comprehensive compatibility rating (0-100)' },
      { label: 'Detailed Analysis:', desc: 'Multi-page breakdown of all compatibility factors' },
      { label: 'Visual Charts:', desc: 'Graphs and diagrams illustrating your compatibility' },
      { label: 'Recommendations:', desc: 'Personalized relationship advice and insights' },
    ],

    privacyTitle: 'Your Privacy Matters',
    privacySubtitle: 'We take your privacy seriously',
    privacyItems: [
      {
        title: 'No Storage Policy',
        desc: 'Your uploaded photos are processed in real-time and never stored on our servers. Once the analysis is complete, all image data is immediately deleted.',
      },
      {
        title: 'One-Time Analysis',
        desc: "Each analysis is performed on-demand. We don't create accounts, track users, or maintain any database of personal information.",
      },
      {
        title: 'Secure Processing',
        desc: 'All data transmission is encrypted using industry-standard HTTPS protocols. Your photos are processed securely through AI APIs and deleted immediately after analysis.',
      },
      {
        title: 'No Third-Party Sharing',
        desc: 'Your images and personal information are never shared with third parties, sold, or used for any purpose other than your requested analysis.',
      },
    ],

    disclaimerLabel: 'Disclaimer:',
    disclaimerBody:
      ' This service is provided for entertainment purposes only. The compatibility analysis should not be considered professional advice for relationships, mental health, or life decisions. Results are based on AI interpretation and traditional beliefs, which may not reflect scientific accuracy.',
    disclaimerExtra:
      'Your uploaded photos are used solely for one-time analysis and are not stored or retained.',

    errorNoPhoto: 'Please upload a photo',
    errorNoPortraits: 'Please upload both portraits',
    errorNoBirthDates: 'Please enter both birth dates',
    errorPhotoTooLarge: 'Your photo is too large. Please choose a smaller image and try again.',
    errorServer: 'The server had a problem processing your request. Please try again in a moment.',
    errorAnalysisFailed: 'Analysis failed',
    errorSubmitFailed: 'Submission failed, please try again',

    loadingSteps: [
      'Reading facial features & body language…',
      'Casting the astrology chart (星盘)…',
      'Calculating the Four Pillars of Destiny (八字)…',
      'Cross-referencing three systems…',
      'Writing your compatibility report…',
    ],

    socialProof: {
      count: '{count} couples matched',
      trust: 'Trusted by couples worldwide',
    },

    heroDimensions: {
      faceReading: { label: 'Face Reading', desc: 'Soft brows, features in harmony' },
      bazi: { label: 'BaZi', desc: 'Day pillars aligned, fates complement' },
      astrology: { label: 'Astrology', desc: 'Venus in sync, hearts entwined' },
      fiveElements: { label: 'Five Elements', desc: 'Water feeds Wood, energies in balance' },
    },
  },

  photoUpload: {
    title: 'Upload Couple Photo',
    titlePortraits: 'Upload Two Portraits',
    subtitle: 'Please upload a clear couple photo for more accurate analysis',
    subtitlePortraits: 'No couple photo? Upload a clear portrait of each person separately',
    optimizing: 'Optimizing photo…',
    dropHere: 'Drop photo here',
    dragHere: 'Drag photo here',
    orClick: 'or click to select file',
    formats: 'Supports JPG, PNG formats, max 10MB',
    slot1: 'Person 1',
    slot2: 'Person 2',
    slotClickOrDrop: 'Click or drop a photo',
    slotHint: 'A clear, well-lit front-facing photo works best',
    formatsPortraits: 'Two separate portraits · JPG / PNG · max 10MB each',
    switchToPortraits: 'No couple photo? Upload two separate portraits',
    portraitsNote: 'Each portrait is analyzed on its own — your match is read from features and temperament',
    switchToCouple: 'Back to couple photo',
    alertInvalidType: 'Please upload an image file',
    alertTooLarge: 'Image file cannot exceed 10MB',
    alertCompressFailed: 'We couldn\'t process this image. Please try a different or clearer photo.',
  },

  birthForm: {
    title: 'Birth Date Information',
    subtitle: 'Birth dates will be used for BaZi astrology compatibility calculation',
    person1: 'Person 1',
    person2: 'Person 2',
    birthDate: 'Birth Date',
    birthTime: 'Birth Time',
    birthTimeHint: '(optional, improves BaZi accuracy)',
    selectDate: 'Please select birth date',
    shichenUnknown: "Don't know (uses noon)",
  },

  result: {
    loading: 'Loading your compatibility...',
    loadingHint: 'This may take a few moments',
    notFoundTitle: "This result isn't available",
    notFoundBody:
      'The link may have expired or the result no longer exists. Results are kept for 7 days. Try creating a new analysis.',
    notFoundCta: 'Start a New Analysis',
    insightsTitle: 'Relationship Insights',
    disclaimerLabel: 'Disclaimer:',
    disclaimerBody:
      ' This analysis is provided for entertainment purposes only and should not be considered professional relationship advice. Results are based on AI interpretation and traditional beliefs.',
    pdfError: 'Failed to generate PDF. Please try again.',
    downloadError: 'Download failed. Please try again.',
  },

  overall: {
    badge: 'Compatibility Score',
    headline: 'You two are a',
    blurb:
      'A blended score from AI photo analysis, Western astrology, and Chinese astrology — three lenses on your connection.',
  },

  aiCard: {
    title: 'AI Photo Analysis',
    subtitle: 'A deep read of your chemistry from the photo',
    tabLooks: 'Looks',
    tabPersonality: 'Personality',
    tabIntimacy: 'Intimacy',
    tabFace: 'Face',
    tabExpression: 'Expression',
    overallAppearance: 'Overall appearance match',
    personalityCompatibility: 'Personality compatibility',
    intimacyScore: 'Intimacy score',
    bodyLanguage: 'Body language',
    eyeContact: 'Eye contact',
    interaction: 'Interaction',
    overall: 'Overall',
    faceMatch: 'Face reading match',
    facialHarmony: 'Facial harmony',
    complementarity: 'Complementarity',
    fortune: 'Fortune',
    expressionMatch: 'Expression match',
    emotionalConsistency: 'Emotional consistency',
    smileAuthenticity: 'Smile authenticity',
    emotionalResonance: 'Emotional resonance',
  },

  baziCard: {
    title: 'Chinese Astrology (BaZi)',
    subtitle: 'Four Pillars of Destiny compatibility',
    chineseZodiac: 'Chinese zodiac',
    yearPillar: 'Year pillar',
    monthPillar: 'Month pillar',
    dayPillar: 'Day pillar',
    hourPillar: 'Hour pillar',
    coreElement: 'Core element',
    fiveElements: 'Five elements',
    compatibility: 'BaZi compatibility',
    zodiacMatch: 'Zodiac match',
    fiveElementsMatch: 'Five elements',
    pillarHarmony: 'Pillar harmony',
    zodiacAnalysis: 'Zodiac analysis',
    fiveElementsAnalysis: 'Five elements analysis',
    pillarAnalysis: 'Pillar analysis',
    overall: 'Overall',
    guidance: 'Guidance',
  },

  zodiacCard: {
    title: 'Astrology & Star Signs',
    subtitle: 'Western zodiac compatibility reading',
    compatibility: 'Astrological compatibility',
    elementHarmony: 'Element harmony',
    modalityBalance: 'Modality balance',
    emotionalConnection: 'Emotional connection',
    strengths: 'Strengths',
    watchFor: 'Watch for',
  },

  share: {
    buttonLabel: 'Share',
    dialogTitle: 'Share your match',
    dialogDesc: 'Share your couple compatibility results with friends',
    postToX: 'Post to X',
    generatingCard: 'Generating card...',
    saveCard: 'Save share card (for X / IG)',
    cardTip: 'Tip: attach the saved card to your X post for a bigger, eye-catching preview',
    copy: 'Copy',
    copied: 'Copied',
    facebook: 'Facebook',
    whatsapp: 'WhatsApp',
    linkedin: 'LinkedIn',
    moreOptions: 'More options',
    nativeTitle: 'PhotoMatchDestiny - Couple Compatibility Analysis',
    hooks: {
      tier90: "We scored {score}/100 💍 Apparently the stars, our BaZi, AND the AI all agree we're endgame.",
      tier80: "Our compatibility score: {score}/100 ✨ AI + BaZi + Astrology all say we're a strong match. Think you can beat us?",
      tier70: "We got {score}/100 💕 Not bad for AI + BaZi + Astrology combined. What's your score?",
      tier60: "{score}/100 😅 The AI, our BaZi, and the stars say we've got work to do. Bet you can't do worse 👀",
      tierLow: 'We only scored {score}/100 💀 AI + BaZi + Astrology collectively roasted us. Dare to test yours?',
    },
  },

  challenge: {
    cta: 'Challenge your friends on X 🔥',
    subtitle: 'Think they can beat your score?',
  },

  pdf: {
    coverTitle: 'Couple Compatibility Report',
    coverSubtitle: 'AI Photo Analysis + Astrology + BaZi',
    coverOverall: 'Overall compatibility',
    generated: 'Generated:',
    footer: '© 2026 PhotoMatchDestiny · Powered by Claude AI',
    pageFooter: 'PhotoMatchDestiny',
    aiTitle: 'In-depth AI Photo Analysis',
    aiSubtitle: 'Professional reading powered by Claude Vision',
    appearance: 'Appearance',
    overallAppearance: 'Overall appearance match',
    personality: 'Personality',
    personalityCompatibility: 'Personality compatibility',
    intimacyTitle: 'Intimacy Assessment',
    intimacyScore: 'Intimacy score',
    bodyLanguage: 'Body language',
    eyeContact: 'Eye contact',
    overall: 'Overall',
    faceTitle: 'Face Reading Match',
    facialHarmony: 'Facial harmony',
    complementarity: 'Complementarity',
    baziTitle: 'Chinese Astrology (BaZi)',
    chineseZodiac: 'Chinese zodiac',
    yearPillar: 'Year pillar',
    monthPillar: 'Month pillar',
    dayPillar: 'Day pillar',
    coreElement: 'Core element',
    baziCompatibility: 'BaZi compatibility',
    zodiacMatch: 'Zodiac match',
    fiveElements: 'Five elements',
    pillarHarmony: 'Pillar harmony',
    summaryTitle: 'Overall Assessment & Advice',
    overallReading: 'Overall reading',
    insights: 'Relationship insights',
    disclaimer:
      'Disclaimer: This report is generated by AI together with traditional beliefs and is provided\nfor entertainment purposes only. It is not professional advice. A real relationship takes\ngenuine care and mutual understanding from both partners.',
    website: 'photomatchdestiny.com',
  },
};

export type Messages = typeof en;
