import type { Messages } from './en';

export const ko: Messages = {
  common: {
    appName: 'PhotoMatchDestiny',
    person1: '첫 번째 사람',
    person2: '두 번째 사람',
    person: '사람',
    outOf100: '100점 만점',
  },

  language: {
    label: '언어',
  },

  nav: {
    backToHome: '홈으로 돌아가기',
    share: '공유하기',
    download: '리포트 다운로드',
    generating: '생성 중...',
  },

  home: {
    tagline: '사진이 운명을 만나는 곳',
    heroLine1: '사진 한 장. 무한한 가능성.',
    heroLine2: '당신의 운명을 찾아보세요.',
    cta: '내 짝 찾기',
    badgeUpload: '사진 업로드',
    badgeMatch: 'AI 매칭',
    badgeDestiny: '운명 찾기',
    heroAlt: '사랑에 빠진 행복한 커플',
    scrollHint: '더 알아보기',

    startTitle: '여정을 시작하세요',
    startSubtitle:
      '커플 사진과 생년월일을 업로드하면 AI 기반의 종합 궁합 분석을 받아볼 수 있어요',
    analyzing: '분석 중…',
    startAnalysis: '분석 시작',

    exampleTitle: '실제로 확인해 보세요',
    exampleSubtitle: 'AI 기반 궁합 분석의 예시입니다',
    examplePhotoAlt: '예시 커플 사진',
    exampleOverall: '종합 궁합',
    exampleOverallDesc:
      '외모, 성격, 점성 차원 전반에 걸쳐 탁월한 궁합',
    exampleAppearance: '외모',
    exampleAppearanceDesc: '비주얼 조화 & 매력도',
    examplePersonality: '성격',
    examplePersonalityDesc: '서로를 보완하는 성향',
    exampleIntimacy: '친밀도',
    exampleIntimacyDesc: '교감 & 케미',
    exampleBazi: '사주 궁합',
    exampleBaziDesc: '명리학적 조화',
    exampleQuote:
      '"자연스러운 미소, 진심 어린 눈빛 교환, 서로를 보완하는 에너지 — 이 커플은 최신 AI 분석과 전통 지혜 모두에서 강력한 궁합을 보여줍니다."',

    howTitle: '이용 방법',
    howSubtitle: '최첨단 AI가 현대 컴퓨터 비전과 고대의 지혜를 결합합니다',
    howStep1Title: '1. AI 비전 분석',
    howStep1Desc:
      '첨단 AI가 커플 사진 속 얼굴 특징, 표정, 바디랭귀지, 친밀도를 분석합니다',
    howStep2Title: '2. 사주 계산',
    howStep2Desc:
      '중국 점성술 체계로 사주팔자(八字)를 계산하고 오행 궁합을 분석합니다',
    howStep3Title: '3. 종합 리포트',
    howStep3Desc:
      'AI 인사이트와 점성술 지혜를 결합한 상세한 궁합 리포트를 받아보세요',

    featuresTitle: '받아볼 수 있는 것',
    featuresSubtitle: '다양한 차원에 걸친 종합 궁합 분석',
    featureAiTitle: 'AI 사진 분석',
    featureAiItems: [
      { label: '외모 매칭:', desc: '얼굴 대칭성, 비주얼 조화, 매력도 점수' },
      { label: '성격 인사이트:', desc: '얼굴 특징, 자세, 스타일링에서 추론한 성향' },
      { label: '친밀도 평가:', desc: '바디랭귀지, 눈빛 교환, 상호작용 패턴' },
      { label: '표정 조화:', desc: '감정의 일관성과 진정한 교감의 지표' },
    ],
    featureFaceTitle: '관상학 (面相学)',
    featureFaceItems: [
      { label: '얼굴 조화:', desc: '전통 중국 관상학 기반 궁합' },
      { label: '길상의 징조:', desc: '번영과 행복을 상징하는 길한 특징' },
      { label: '상호 보완성:', desc: '얼굴 구조 속 음양 에너지의 균형' },
    ],
    featureBaziTitle: '사주 명리 (八字命理)',
    featureBaziItems: [
      { label: '사주팔자:', desc: '천간과 지지로 구성된 연·월·일·시 네 기둥' },
      { label: '오행:', desc: '목·화·토·금·수의 균형과 상호작용' },
      { label: '띠 궁합:', desc: '12가지 중국 띠 동물의 관계' },
      { label: '오행 시너지:', desc: '상생하는 조합과 상극하는 조합' },
    ],
    featurePdfTitle: '전문 PDF 리포트',
    featurePdfItems: [
      { label: '종합 점수:', desc: '종합 궁합 평점 (0-100)' },
      { label: '상세 분석:', desc: '모든 궁합 요소를 다룬 여러 페이지 분석' },
      { label: '비주얼 차트:', desc: '궁합을 보여주는 그래프와 다이어그램' },
      { label: '추천:', desc: '맞춤형 관계 조언과 인사이트' },
    ],

    privacyTitle: '당신의 프라이버시가 중요합니다',
    privacySubtitle: '우리는 프라이버시를 진지하게 생각합니다',
    privacyItems: [
      {
        title: '저장하지 않는 정책',
        desc: '업로드하신 사진은 실시간으로 처리되며 서버에 저장되지 않습니다. 분석이 완료되면 모든 이미지 데이터는 즉시 삭제됩니다.',
      },
      {
        title: '일회성 분석',
        desc: '모든 분석은 요청 시 즉석에서 수행됩니다. 계정을 만들거나, 사용자를 추적하거나, 개인정보 데이터베이스를 유지하지 않습니다.',
      },
      {
        title: '안전한 처리',
        desc: '모든 데이터 전송은 업계 표준 HTTPS 프로토콜로 암호화됩니다. 사진은 AI API를 통해 안전하게 처리되며 분석 직후 즉시 삭제됩니다.',
      },
      {
        title: '제3자 공유 없음',
        desc: '이미지와 개인정보는 제3자와 공유되거나 판매되지 않으며, 요청하신 분석 외 다른 목적으로 사용되지 않습니다.',
      },
    ],

    disclaimerLabel: '면책 조항:',
    disclaimerBody:
      ' 이 서비스는 오락 목적으로만 제공됩니다. 궁합 분석은 연애, 정신 건강, 인생의 결정에 대한 전문적인 조언으로 간주되어서는 안 됩니다. 결과는 AI의 해석과 전통적 믿음에 기반하며, 과학적 정확성을 반영하지 않을 수 있습니다.',
    disclaimerExtra:
      '업로드하신 사진은 오직 일회성 분석에만 사용되며 저장되거나 보관되지 않습니다.',

    errorNoPhoto: '사진을 업로드해 주세요',
    errorNoBirthDates: '두 사람의 생년월일을 모두 입력해 주세요',
    errorPhotoTooLarge: '사진 용량이 너무 큽니다. 더 작은 이미지를 선택한 후 다시 시도해 주세요.',
    errorServer: '서버에서 요청을 처리하는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    errorAnalysisFailed: '분석에 실패했습니다',
    errorSubmitFailed: '제출에 실패했습니다. 다시 시도해 주세요',

    loadingSteps: [
      '얼굴 특징과 바디랭귀지를 읽는 중…',
      '점성 차트(星盘)를 그리는 중…',
      '사주팔자(八字)를 계산하는 중…',
      '세 가지 체계를 교차 분석하는 중…',
      '궁합 리포트를 작성하는 중…',
    ],

    socialProof: {
      count: '{count}쌍의 커플이 테스트했어요',
      trust: '전 세계 커플이 신뢰하는 서비스',
    },
  },

  photoUpload: {
    title: '커플 사진 업로드',
    subtitle: '더 정확한 분석을 위해 선명한 커플 사진을 업로드해 주세요',
    optimizing: '사진 최적화 중…',
    dropHere: '여기에 사진을 놓으세요',
    dragHere: '여기로 사진을 드래그하세요',
    orClick: '또는 클릭하여 파일 선택',
    formats: 'JPG, PNG 형식 지원, 최대 10MB',
    alertInvalidType: '이미지 파일을 업로드해 주세요',
    alertTooLarge: '이미지 파일은 10MB를 초과할 수 없습니다',
    alertCompressFailed: '이 이미지는 처리하기에 너무 큽니다. 더 작은 이미지(4MB 미만)를 선택해 주세요.',
  },

  birthForm: {
    title: '생년월일 정보',
    subtitle: '생년월일은 사주 궁합 계산에 사용됩니다',
    person1: '첫 번째 사람',
    person2: '두 번째 사람',
    name: '이름',
    nameOptional: '(선택)',
    namePlaceholder1: '예: 민준',
    namePlaceholder2: '예: 서연',
    birthDate: '생년월일',
    birthTime: '태어난 시간',
    birthTimeHint: '(선택, 사주 정확도를 높여줍니다)',
    selectDate: '생년월일을 선택해 주세요',
    shichenUnknown: '모름 (정오 기준)',
  },

  result: {
    loading: '궁합을 불러오는 중...',
    loadingHint: '잠시 시간이 걸릴 수 있습니다',
    notFoundTitle: '이 결과를 불러올 수 없습니다',
    notFoundBody:
      '링크가 만료되었거나 결과가 더 이상 존재하지 않을 수 있습니다. 결과는 7일간 보관됩니다. 새로운 분석을 시작해 보세요.',
    notFoundCta: '새 분석 시작하기',
    insightsTitle: '관계 인사이트',
    disclaimerLabel: '면책 조항:',
    disclaimerBody:
      ' 이 분석은 오락 목적으로만 제공되며 전문적인 관계 조언으로 간주되어서는 안 됩니다. 결과는 AI의 해석과 전통적 믿음에 기반합니다.',
    pdfError: 'PDF 생성에 실패했습니다. 다시 시도해 주세요.',
    downloadError: '다운로드에 실패했습니다. 다시 시도해 주세요.',
  },

  overall: {
    badge: '궁합 점수',
    headline: '두 분은',
    blurb:
      'AI 사진 분석, 서양 점성술, 중국 점성술을 종합한 점수 — 세 가지 관점으로 바라본 두 사람의 교감이에요.',
  },

  aiCard: {
    title: 'AI 사진 분석',
    subtitle: '사진으로 읽어낸 두 사람의 케미 심층 분석',
    tabLooks: '외모',
    tabPersonality: '성격',
    tabIntimacy: '친밀도',
    tabFace: '관상',
    tabExpression: '표정',
    overallAppearance: '종합 외모 매칭',
    personalityCompatibility: '성격 궁합',
    intimacyScore: '친밀도 점수',
    bodyLanguage: '바디랭귀지',
    eyeContact: '눈빛 교환',
    interaction: '상호작용',
    overall: '종합',
    faceMatch: '관상 궁합',
    facialHarmony: '얼굴 조화',
    complementarity: '상호 보완성',
    fortune: '운세',
    expressionMatch: '표정 매칭',
    emotionalConsistency: '감정의 일관성',
    smileAuthenticity: '미소의 진정성',
    emotionalResonance: '감정의 교감',
  },

  baziCard: {
    title: '중국 점성술 (사주)',
    subtitle: '사주팔자 궁합',
    chineseZodiac: '띠',
    yearPillar: '연주',
    monthPillar: '월주',
    dayPillar: '일주',
    hourPillar: '시주',
    coreElement: '핵심 오행',
    fiveElements: '오행',
    compatibility: '사주 궁합',
    zodiacMatch: '띠 궁합',
    fiveElementsMatch: '오행',
    pillarHarmony: '기둥의 조화',
    zodiacAnalysis: '띠 분석',
    fiveElementsAnalysis: '오행 분석',
    pillarAnalysis: '기둥 분석',
    overall: '종합',
    guidance: '조언',
  },

  zodiacCard: {
    title: '점성술 & 별자리',
    subtitle: '서양 별자리 궁합 풀이',
    compatibility: '점성술 궁합',
    elementHarmony: '원소의 조화',
    modalityBalance: '모달리티 균형',
    emotionalConnection: '감정적 교감',
    strengths: '강점',
    watchFor: '주의할 점',
  },

  share: {
    buttonLabel: '공유하기',
    dialogTitle: '궁합 결과 공유하기',
    dialogDesc: '커플 궁합 결과를 친구들과 공유해 보세요',
    postToX: 'X에 게시하기',
    generatingCard: '카드 생성 중...',
    saveCard: '공유 카드 저장 (X / IG용)',
    cardTip: '팁: 저장한 카드를 X 게시물에 첨부하면 더 크고 눈에 띄는 미리보기로 보여요',
    copy: '복사',
    copied: '복사됨',
    facebook: 'Facebook',
    whatsapp: 'WhatsApp',
    linkedin: 'LinkedIn',
    moreOptions: '더 많은 옵션',
    nativeTitle: 'PhotoMatchDestiny - 커플 궁합 분석',
    hooks: {
      tier90: '우리 궁합 점수 {score}/100 💍 별자리, 사주, 심지어 AI까지 다 우리가 천생연분이래요.',
      tier80: '우리 궁합 점수: {score}/100 ✨ AI + 사주 + 점성술 모두 찰떡궁합이래요. 우리 이길 수 있을 것 같아요?',
      tier70: '우리 {score}/100 받았어요 💕 AI + 사주 + 점성술 합쳐서 이 정도면 나쁘지 않죠. 당신 점수는?',
      tier60: '{score}/100 😅 AI랑 사주랑 별자리가 우린 아직 노력이 필요하대요. 이보다 못 나올 자신 있어요? 👀',
      tierLow: '우린 겨우 {score}/100 받았어요 💀 AI + 사주 + 점성술이 다 같이 우릴 디스했네요. 당신도 도전해 볼래요?',
    },
  },

  challenge: {
    cta: 'X에서 친구에게 도전하기 🔥',
    subtitle: '당신 점수를 넘을 수 있을까요?',
  },

  pdf: {
    coverTitle: '커플 궁합 리포트',
    coverSubtitle: 'AI 사진 분석 + 점성술 + 사주',
    coverOverall: '종합 궁합',
    generated: '생성일:',
    footer: '© 2026 PhotoMatchDestiny · Powered by Claude AI',
    pageFooter: 'PhotoMatchDestiny',
    aiTitle: '심층 AI 사진 분석',
    aiSubtitle: 'Claude Vision 기반 전문 풀이',
    appearance: '외모',
    overallAppearance: '종합 외모 매칭',
    personality: '성격',
    personalityCompatibility: '성격 궁합',
    intimacyTitle: '친밀도 평가',
    intimacyScore: '친밀도 점수',
    bodyLanguage: '바디랭귀지',
    eyeContact: '눈빛 교환',
    overall: '종합',
    faceTitle: '관상 궁합',
    facialHarmony: '얼굴 조화',
    complementarity: '상호 보완성',
    baziTitle: '중국 점성술 (사주)',
    chineseZodiac: '띠',
    yearPillar: '연주',
    monthPillar: '월주',
    dayPillar: '일주',
    coreElement: '핵심 오행',
    baziCompatibility: '사주 궁합',
    zodiacMatch: '띠 궁합',
    fiveElements: '오행',
    pillarHarmony: '기둥의 조화',
    summaryTitle: '종합 평가 & 조언',
    overallReading: '종합 풀이',
    insights: '관계 인사이트',
    disclaimer:
      '면책 조항: 이 리포트는 AI와 전통적 믿음을 결합하여 생성되었으며 오락 목적으로만\n제공됩니다. 전문적인 조언이 아닙니다. 진정한 관계는 두 사람의 진심 어린 보살핌과\n서로에 대한 이해에서 비롯됩니다.',
    website: 'photomatchdestiny.com',
  },
};
