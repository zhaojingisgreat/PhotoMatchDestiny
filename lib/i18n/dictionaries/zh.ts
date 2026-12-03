import type { Messages } from './en';

export const zh: Messages = {
  common: {
    appName: 'PhotoMatchDestiny',
    person1: '第一位',
    person2: '第二位',
    person: '个人',
    outOf100: '满分 100',
  },

  language: {
    label: '语言',
  },

  nav: {
    backToHome: '返回首页',
    share: '分享',
    download: '下载报告',
    generating: '生成中…',
  },

  home: {
    tagline: '当照片遇见命运',
    heroLine1: '一张照片，无限可能。',
    heroLine2: '遇见你的命中注定。',
    cta: '测测你们的缘分',
    badgeUpload: '上传照片',
    badgeMatch: 'AI 匹配',
    badgeDestiny: '寻找命运',
    heroAlt: '甜蜜相爱的情侣',
    scrollHint: '了解更多',

    startTitle: '开启你们的缘分之旅',
    startSubtitle:
      '上传你们的合照和出生日期，获取一份由 AI 驱动的全方位契合度分析',
    analyzing: '分析中…',
    startAnalysis: '开始分析',

    exampleTitle: '看看效果',
    exampleSubtitle: '这是一份由 AI 驱动的契合度分析示例',
    examplePhotoAlt: '情侣合照示例',
    exampleOverall: '整体契合度',
    exampleOverallDesc:
      '在外貌、性格与星象等多个维度上都展现出极佳的契合度',
    exampleAppearance: '外貌',
    exampleAppearanceDesc: '视觉和谐度与颜值',
    examplePersonality: '性格',
    examplePersonalityDesc: '互补的特质',
    exampleIntimacy: '亲密度',
    exampleIntimacyDesc: '连结与默契',
    exampleBazi: '八字匹配',
    exampleBaziDesc: '命理星象和谐度',
    exampleQuote:
      '"自然的笑容、真挚的眼神交流、相辅相成的气场——这对情侣在现代 AI 分析与传统智慧中都展现出极强的契合度。"',

    howTitle: '它是如何运作的',
    howSubtitle: '我们先进的 AI 将现代计算机视觉与古老智慧融为一体',
    howStep1Title: '1. AI 视觉分析',
    howStep1Desc:
      '先进的 AI 会分析你们合照中的面部特征、表情、肢体语言与亲密程度',
    howStep2Title: '2. 八字推算',
    howStep2Desc:
      '中国命理系统为你推算生辰四柱（八字），并分析五行相合程度',
    howStep3Title: '3. 全方位报告',
    howStep3Desc:
      '获得一份融合 AI 洞察与命理智慧的详尽契合度报告',

    featuresTitle: '你将获得什么',
    featuresSubtitle: '跨越多个维度的全方位契合度分析',
    featureAiTitle: 'AI 照片分析',
    featureAiItems: [
      { label: '外貌匹配：', desc: '面部对称度、视觉和谐度与颜值评分' },
      { label: '性格洞察：', desc: '从面部特征、姿态与穿搭推断出的性格特质' },
      { label: '亲密度评估：', desc: '肢体语言、眼神交流与互动模式' },
      { label: '表情和谐度：', desc: '情绪一致性与真挚连结的指标' },
    ],
    featureFaceTitle: '面相分析 (面相学)',
    featureFaceItems: [
      { label: '面相和谐度：', desc: '中国传统相学的契合程度' },
      { label: '福相征兆：', desc: '预示富贵与幸福的吉相特征' },
      { label: '互补性：', desc: '面部结构中阴阳能量的平衡' },
    ],
    featureBaziTitle: '八字命理 (八字命理)',
    featureBaziItems: [
      { label: '生辰四柱：', desc: '年、月、日、时四柱及其天干地支' },
      { label: '五行：', desc: '金、木、水、火、土的平衡与相互作用' },
      { label: '生肖相合：', desc: '十二生肖之间的相合关系' },
      { label: '五行协同：', desc: '相生与相克的五行组合' },
    ],
    featurePdfTitle: '专业 PDF 报告',
    featurePdfItems: [
      { label: '综合评分：', desc: '全方位契合度评分（0-100）' },
      { label: '详尽分析：', desc: '所有契合要素的多页深度解读' },
      { label: '可视图表：', desc: '直观呈现你们契合度的图形与图表' },
      { label: '贴心建议：', desc: '量身定制的恋爱建议与洞察' },
    ],

    privacyTitle: '我们重视你的隐私',
    privacySubtitle: '我们认真对待你的隐私',
    privacyItems: [
      {
        title: '绝不存储',
        desc: '你上传的照片均为实时处理，绝不会存储在我们的服务器上。分析一旦完成，所有图像数据都会被立即删除。',
      },
      {
        title: '一次性分析',
        desc: '每次分析都是即时进行的。我们不创建账户、不追踪用户，也不维护任何个人信息数据库。',
      },
      {
        title: '安全处理',
        desc: '所有数据传输均采用行业标准的 HTTPS 协议加密。你的照片会通过 AI 接口安全处理，并在分析后立即删除。',
      },
      {
        title: '绝不与第三方共享',
        desc: '你的图像与个人信息绝不会与第三方共享、出售，或用于你所请求的分析之外的任何用途。',
      },
    ],

    disclaimerLabel: '免责声明：',
    disclaimerBody:
      ' 本服务仅供娱乐之用。契合度分析不应被视为关于恋爱关系、心理健康或人生决策的专业建议。结果基于 AI 解读与传统观念，可能不符合科学准确性。',
    disclaimerExtra:
      '你上传的照片仅用于一次性分析，不会被存储或保留。',

    errorNoPhoto: '请上传一张照片',
    errorNoBirthDates: '请输入双方的出生日期',
    errorPhotoTooLarge: '你的照片太大了。请选择一张更小的图片后重试。',
    errorServer: '服务器在处理你的请求时出现了问题。请稍后再试。',
    errorAnalysisFailed: '分析失败',
    errorSubmitFailed: '提交失败，请重试',

    loadingSteps: [
      '正在解读面部特征与肢体语言…',
      '正在排布星盘 (星盘)…',
      '正在推算生辰四柱 (八字)…',
      '正在交叉比对三大系统…',
      '正在撰写你们的契合度报告…',
    ],

    socialProof: {
      count: '已有 {count} 对情侣测试',
      trust: '全球情侣的共同选择',
    },
  },

  photoUpload: {
    title: '上传情侣合照',
    subtitle: '请上传一张清晰的情侣合照，以获得更准确的分析',
    optimizing: '正在优化照片…',
    dropHere: '把照片放到这里',
    dragHere: '把照片拖到这里',
    orClick: '或点击选择文件',
    formats: '支持 JPG、PNG 格式，最大 10MB',
    alertInvalidType: '请上传图片文件',
    alertTooLarge: '图片文件不能超过 10MB',
    alertCompressFailed: '这张图片太大，无法处理。请选择一张更小的（小于 4MB）。',
  },

  birthForm: {
    title: '出生日期信息',
    subtitle: '出生日期将用于八字命理契合度推算',
    person1: '第一位',
    person2: '第二位',
    name: '姓名',
    nameOptional: '（选填）',
    namePlaceholder1: '例如：小明',
    namePlaceholder2: '例如：小红',
    birthDate: '出生日期',
    birthTime: '出生时辰',
    birthTimeHint: '（选填，可提升八字准确度）',
    selectDate: '请选择出生日期',
    shichenUnknown: '不清楚（默认中午）',
  },

  result: {
    loading: '正在加载你们的契合度…',
    loadingHint: '这可能需要一点时间',
    notFoundTitle: '该结果不可用',
    notFoundBody:
      '链接可能已过期，或结果已不存在。结果仅保留 7 天。试试重新发起一次分析吧。',
    notFoundCta: '发起新的分析',
    insightsTitle: '恋爱洞察',
    disclaimerLabel: '免责声明：',
    disclaimerBody:
      ' 本分析仅供娱乐之用，不应被视为专业的恋爱建议。结果基于 AI 解读与传统观念。',
    pdfError: 'PDF 生成失败，请重试。',
    downloadError: '下载失败，请重试。',
  },

  overall: {
    badge: '契合度评分',
    headline: '你们俩是',
    blurb:
      '融合 AI 照片分析、西方占星与中国命理的综合评分——三重视角解读你们的缘分。',
  },

  aiCard: {
    title: 'AI 照片分析',
    subtitle: '从照片深度解读你们之间的化学反应',
    tabLooks: '颜值',
    tabPersonality: '性格',
    tabIntimacy: '亲密度',
    tabFace: '面相',
    tabExpression: '表情',
    overallAppearance: '整体外貌匹配度',
    personalityCompatibility: '性格契合度',
    intimacyScore: '亲密度评分',
    bodyLanguage: '肢体语言',
    eyeContact: '眼神交流',
    interaction: '互动',
    overall: '整体',
    faceMatch: '面相匹配度',
    facialHarmony: '面相和谐度',
    complementarity: '互补性',
    fortune: '福运',
    expressionMatch: '表情匹配度',
    emotionalConsistency: '情绪一致性',
    smileAuthenticity: '笑容真实度',
    emotionalResonance: '情感共鸣',
  },

  baziCard: {
    title: '中国命理（八字）',
    subtitle: '生辰四柱契合度',
    chineseZodiac: '生肖',
    yearPillar: '年柱',
    monthPillar: '月柱',
    dayPillar: '日柱',
    hourPillar: '时柱',
    coreElement: '核心五行',
    fiveElements: '五行',
    compatibility: '八字契合度',
    zodiacMatch: '生肖相合',
    fiveElementsMatch: '五行',
    pillarHarmony: '四柱和谐度',
    zodiacAnalysis: '生肖分析',
    fiveElementsAnalysis: '五行分析',
    pillarAnalysis: '四柱分析',
    overall: '整体',
    guidance: '指引',
  },

  zodiacCard: {
    title: '占星与星座',
    subtitle: '西方星座契合度解读',
    compatibility: '星象契合度',
    elementHarmony: '元素和谐度',
    modalityBalance: '星座模式平衡',
    emotionalConnection: '情感连结',
    strengths: '优势',
    watchFor: '需留意',
  },

  share: {
    buttonLabel: '分享',
    dialogTitle: '分享你们的匹配结果',
    dialogDesc: '把你们的情侣契合度结果分享给好友',
    postToX: '发布到 X',
    generatingCard: '正在生成卡片…',
    saveCard: '保存分享卡片（用于 X / IG）',
    cardTip: '小贴士：把保存的卡片附在你的 X 帖子里，预览图更大更吸睛',
    copy: '复制',
    copied: '已复制',
    facebook: 'Facebook',
    whatsapp: 'WhatsApp',
    linkedin: 'LinkedIn',
    moreOptions: '更多选项',
    nativeTitle: 'PhotoMatchDestiny - 情侣契合度分析',
    hooks: {
      tier90: '我们拿到了 {score}/100 💍 看来星象、八字和 AI 都一致认定我们是命中注定。',
      tier80: '我们的契合度评分：{score}/100 ✨ AI + 八字 + 占星都说我们超配。你们敢来挑战吗？',
      tier70: '我们拿了 {score}/100 💕 AI + 八字 + 占星综合下来还不错。你们的分数是多少？',
      tier60: '{score}/100 😅 AI、八字和星象都说我们还需努力。赌你们比不过我们 👀',
      tierLow: '我们只拿了 {score}/100 💀 AI + 八字 + 占星一起把我们吐槽了个遍。敢测测你们的吗？',
    },
  },

  challenge: {
    cta: '去 X 上挑战你的朋友 🔥',
    subtitle: '他们敢来挑战你的分数吗？',
  },

  pdf: {
    coverTitle: '情侣契合度报告',
    coverSubtitle: 'AI 照片分析 + 占星 + 八字',
    coverOverall: '整体契合度',
    generated: '生成时间：',
    footer: '© 2026 PhotoMatchDestiny · 由 Claude AI 驱动',
    pageFooter: 'PhotoMatchDestiny',
    aiTitle: 'AI 照片深度分析',
    aiSubtitle: '由 Claude Vision 驱动的专业解读',
    appearance: '外貌',
    overallAppearance: '整体外貌匹配度',
    personality: '性格',
    personalityCompatibility: '性格契合度',
    intimacyTitle: '亲密度评估',
    intimacyScore: '亲密度评分',
    bodyLanguage: '肢体语言',
    eyeContact: '眼神交流',
    overall: '整体',
    faceTitle: '面相匹配',
    facialHarmony: '面相和谐度',
    complementarity: '互补性',
    baziTitle: '中国命理（八字）',
    chineseZodiac: '生肖',
    yearPillar: '年柱',
    monthPillar: '月柱',
    dayPillar: '日柱',
    coreElement: '核心五行',
    baziCompatibility: '八字契合度',
    zodiacMatch: '生肖相合',
    fiveElements: '五行',
    pillarHarmony: '四柱和谐度',
    summaryTitle: '综合评估与建议',
    overallReading: '综合解读',
    insights: '恋爱洞察',
    disclaimer:
      '免责声明：本报告由 AI 结合传统观念生成，仅供娱乐之用。\n它并非专业建议。一段真正的感情，需要双方\n发自内心的用心经营与彼此理解。',
    website: 'photomatchdestiny.com',
  },
};
