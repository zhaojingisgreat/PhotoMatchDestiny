import type { Messages } from './en';

export const ja: Messages = {
  common: {
    appName: 'PhotoMatchDestiny',
    person1: '1人目',
    person2: '2人目',
    person: '人物',
    outOf100: '／100点',
  },

  language: {
    label: '言語',
  },

  nav: {
    backToHome: 'ホームに戻る',
    share: 'シェア',
    download: 'レポートをダウンロード',
    generating: '作成中…',
  },

  home: {
    tagline: '写真が運命と出会う場所',
    heroLine1: '1枚の写真から、無限の可能性へ。',
    heroLine2: '運命の相手を見つけよう。',
    cta: '相性を診断する',
    badgeUpload: '写真をアップロード',
    badgeMatch: 'AIマッチング',
    badgeDestiny: '運命を見つける',
    heroAlt: '愛し合う幸せなカップル',
    scrollHint: 'もっと見る',

    startTitle: '診断をはじめよう',
    startSubtitle:
      'カップル写真と生年月日をアップロードして、AIによる総合的な相性診断を受け取りましょう',
    analyzing: '分析中…',
    startAnalysis: '分析をスタート',

    exampleTitle: '実例を見てみよう',
    exampleSubtitle: 'こちらはAIによる相性診断のサンプルです',
    examplePhotoAlt: 'サンプルのカップル写真',
    exampleOverall: '総合相性',
    exampleOverallDesc:
      '見た目・性格・星占いのすべての面で抜群の相性です',
    exampleAppearance: '見た目',
    exampleAppearanceDesc: 'ビジュアルの調和と魅力度',
    examplePersonality: '性格',
    examplePersonalityDesc: '補い合う性質',
    exampleIntimacy: '親密度',
    exampleIntimacyDesc: 'つながりと相性の良さ',
    exampleBazi: '八字相性',
    exampleBaziDesc: '占星術的な調和',
    exampleQuote:
      '「自然な笑顔、心からのアイコンタクト、そして補い合うエネルギー——このカップルは最新のAI分析と伝統的な知恵の両方で高い相性を示しています。」',

    howTitle: '診断のしくみ',
    howSubtitle: '最先端のAIが、現代のコンピュータービジョンと古来の知恵を融合します',
    howStep1Title: '1. AIビジョン分析',
    howStep1Desc:
      '高度なAIが、カップル写真の顔立ち・表情・ボディランゲージ・親密度を分析します',
    howStep2Title: '2. 八字の算出',
    howStep2Desc:
      '中国占星術があなたの四柱推命（八字）を算出し、五行の相性を分析します',
    howStep3Title: '3. 総合レポート',
    howStep3Desc:
      'AIの洞察と占星術の知恵を組み合わせた、詳細な相性レポートをお届けします',

    featuresTitle: '受け取れる内容',
    featuresSubtitle: '複数の観点から行う総合的な相性診断',
    featureAiTitle: 'AI写真分析',
    featureAiItems: [
      { label: '見た目の相性:', desc: '顔の左右対称性、ビジュアルの調和、魅力度スコア' },
      { label: '性格の洞察:', desc: '顔立ち・姿勢・スタイルから読み解く性質' },
      { label: '親密度の評価:', desc: 'ボディランゲージ、アイコンタクト、やり取りのパターン' },
      { label: '表情の調和:', desc: '感情の一致度と本物のつながりのサイン' },
    ],
    featureFaceTitle: '人相学（面相学）',
    featureFaceItems: [
      { label: '顔立ちの調和:', desc: '伝統的な中国の人相学による相性' },
      { label: '幸運のサイン:', desc: '繁栄と幸せを示す吉相' },
      { label: '補完性:', desc: '顔の造形における陰陽のバランス' },
    ],
    featureBaziTitle: '八字占い（八字命理）',
    featureBaziItems: [
      { label: '四柱:', desc: '年柱・月柱・日柱・時柱と、天干・地支' },
      { label: '五行:', desc: '木・火・土・金・水のバランスと相互作用' },
      { label: '干支の相性:', desc: '十二支の動物どうしの関係' },
      { label: '五行の相乗効果:', desc: '相生と相剋の組み合わせ' },
    ],
    featurePdfTitle: 'プロ仕様のPDFレポート',
    featurePdfItems: [
      { label: '総合スコア:', desc: '総合的な相性評価（0〜100点）' },
      { label: '詳細分析:', desc: 'すべての相性要素を複数ページで解説' },
      { label: 'ビジュアルチャート:', desc: '相性を示すグラフと図' },
      { label: 'アドバイス:', desc: 'あなたに合わせた恋愛アドバイスと洞察' },
    ],

    privacyTitle: 'プライバシーを大切にします',
    privacySubtitle: '私たちはプライバシーを真剣に考えています',
    privacyItems: [
      {
        title: '保存しないポリシー',
        desc: 'アップロードされた写真はリアルタイムで処理され、サーバーに保存されることはありません。分析が完了すると、すべての画像データはただちに削除されます。',
      },
      {
        title: '一度きりの分析',
        desc: '各分析はその都度オンデマンドで実行されます。アカウント作成やユーザー追跡は行わず、個人情報のデータベースも一切保持しません。',
      },
      {
        title: '安全な処理',
        desc: 'すべてのデータ通信は業界標準のHTTPSプロトコルで暗号化されています。写真はAI APIを通じて安全に処理され、分析後ただちに削除されます。',
      },
      {
        title: '第三者への非共有',
        desc: 'あなたの画像と個人情報は、第三者と共有・販売されることはなく、ご依頼いただいた分析以外の目的で使用されることもありません。',
      },
    ],

    disclaimerLabel: '免責事項:',
    disclaimerBody:
      ' 本サービスは娯楽目的でのみ提供されています。相性診断の結果は、恋愛・メンタルヘルス・人生の決断に関する専門的なアドバイスとみなすべきではありません。結果はAIの解釈と伝統的な信仰に基づいており、科学的な正確さを反映しているとは限りません。',
    disclaimerExtra:
      'アップロードされた写真は一度きりの分析にのみ使用され、保存・保持されることはありません。',

    errorNoPhoto: '写真をアップロードしてください',
    errorNoBirthDates: '2人の生年月日を入力してください',
    errorPhotoTooLarge: '写真のサイズが大きすぎます。もっと小さい画像を選んでもう一度お試しください。',
    errorServer: 'リクエストの処理中にサーバーで問題が発生しました。少し時間をおいてもう一度お試しください。',
    errorAnalysisFailed: '分析に失敗しました',
    errorSubmitFailed: '送信に失敗しました。もう一度お試しください',

    loadingSteps: [
      '顔立ちとボディランゲージを読み取り中…',
      '星占いのホロスコープ（星盤）を作成中…',
      '四柱推命（八字）を計算中…',
      '3つの占術を照合中…',
      '相性レポートを執筆中…',
    ],

    socialProof: {
      count: '{count}組のカップルが診断済み',
      trust: '世界中のカップルに選ばれています',
    },
  },

  photoUpload: {
    title: 'カップル写真をアップロード',
    subtitle: 'より正確な分析のため、はっきりと写ったカップル写真をアップロードしてください',
    optimizing: '写真を最適化中…',
    dropHere: 'ここに写真をドロップ',
    dragHere: 'ここに写真をドラッグ',
    orClick: 'またはクリックしてファイルを選択',
    formats: 'JPG・PNG形式に対応、最大10MB',
    alertInvalidType: '画像ファイルをアップロードしてください',
    alertTooLarge: '画像ファイルは10MBを超えられません',
    alertCompressFailed: 'この画像は大きすぎて処理できません。もっと小さいもの（4MB未満）を選んでください。',
  },

  birthForm: {
    title: '生年月日の情報',
    subtitle: '生年月日は八字占いの相性計算に使用されます',
    person1: '1人目',
    person2: '2人目',
    name: '名前',
    nameOptional: '（任意）',
    namePlaceholder1: '例：アレックス',
    namePlaceholder2: '例：ジョーダン',
    birthDate: '生年月日',
    birthTime: '生まれた時刻',
    birthTimeHint: '（任意、八字の精度が上がります）',
    selectDate: '生年月日を選択してください',
    shichenUnknown: 'わからない（正午として扱います）',
  },

  result: {
    loading: '相性を読み込み中...',
    loadingHint: '少々お待ちください',
    notFoundTitle: 'この結果は表示できません',
    notFoundBody:
      'リンクの有効期限が切れたか、結果が存在しなくなった可能性があります。結果は7日間保存されます。新しく分析を作成してみてください。',
    notFoundCta: '新しく分析をはじめる',
    insightsTitle: '恋愛の洞察',
    disclaimerLabel: '免責事項:',
    disclaimerBody:
      ' この分析は娯楽目的でのみ提供されており、専門的な恋愛アドバイスとみなすべきではありません。結果はAIの解釈と伝統的な信仰に基づいています。',
    pdfError: 'PDFの生成に失敗しました。もう一度お試しください。',
    downloadError: 'ダウンロードに失敗しました。もう一度お試しください。',
  },

  overall: {
    badge: '相性スコア',
    headline: '2人の相性は',
    blurb:
      'AI写真分析、西洋占星術、中国占星術を融合したスコア——3つの視点から2人のつながりを読み解きます。',
  },

  aiCard: {
    title: 'AI写真分析',
    subtitle: '写真から2人の相性を深く読み解きます',
    tabLooks: '見た目',
    tabPersonality: '性格',
    tabIntimacy: '親密度',
    tabFace: '人相',
    tabExpression: '表情',
    overallAppearance: '見た目の総合相性',
    personalityCompatibility: '性格の相性',
    intimacyScore: '親密度スコア',
    bodyLanguage: 'ボディランゲージ',
    eyeContact: 'アイコンタクト',
    interaction: 'やり取り',
    overall: '総合',
    faceMatch: '人相の相性',
    facialHarmony: '顔立ちの調和',
    complementarity: '補完性',
    fortune: '運勢',
    expressionMatch: '表情の相性',
    emotionalConsistency: '感情の一致度',
    smileAuthenticity: '笑顔の本物度',
    emotionalResonance: '感情の共鳴',
  },

  baziCard: {
    title: '中国占星術（八字）',
    subtitle: '四柱推命の相性',
    chineseZodiac: '干支',
    yearPillar: '年柱',
    monthPillar: '月柱',
    dayPillar: '日柱',
    hourPillar: '時柱',
    coreElement: '中心となる五行',
    fiveElements: '五行',
    compatibility: '八字の相性',
    zodiacMatch: '干支の相性',
    fiveElementsMatch: '五行',
    pillarHarmony: '四柱の調和',
    zodiacAnalysis: '干支の分析',
    fiveElementsAnalysis: '五行の分析',
    pillarAnalysis: '四柱の分析',
    overall: '総合',
    guidance: 'アドバイス',
  },

  zodiacCard: {
    title: '西洋占星術と星座',
    subtitle: '西洋占星術による相性診断',
    compatibility: '占星術的な相性',
    elementHarmony: 'エレメントの調和',
    modalityBalance: 'クオリティのバランス',
    emotionalConnection: '感情的なつながり',
    strengths: '強み',
    watchFor: '注意点',
  },

  share: {
    buttonLabel: 'シェア',
    dialogTitle: '相性結果をシェア',
    dialogDesc: '2人の相性結果を友だちにシェアしよう',
    postToX: 'Xに投稿',
    generatingCard: 'カードを作成中...',
    saveCard: 'シェアカードを保存（X / IG用）',
    cardTip: 'ヒント：保存したカードをXの投稿に添付すると、大きく目を引くプレビューになります',
    copy: 'コピー',
    copied: 'コピーしました',
    facebook: 'Facebook',
    whatsapp: 'WhatsApp',
    linkedin: 'LinkedIn',
    moreOptions: 'その他のオプション',
    nativeTitle: 'PhotoMatchDestiny - カップル相性診断',
    hooks: {
      tier90: '私たちのスコアは{score}/100 💍 星も八字もAIも、全員が運命の相手だって認めたみたい。',
      tier80: '私たちの相性スコア：{score}/100 ✨ AI＋八字＋占星術が全部「お似合い」だって。あなたたちは超えられる？',
      tier70: '私たちは{score}/100 💕 AI＋八字＋占星術を合わせてこの結果、なかなかでしょ。あなたのスコアは？',
      tier60: '{score}/100 😅 AIも八字も星も、まだまだ努力が必要だって。これ以上悪くはできないはず 👀',
      tierLow: '私たちはたったの{score}/100 💀 AI＋八字＋占星術に総出でダメ出しされた。あなたも試してみる？',
    },
  },

  challenge: {
    cta: 'Xで友達に挑戦しよう 🔥',
    subtitle: 'あなたのスコアを超えられるかな？',
  },

  pdf: {
    coverTitle: 'カップル相性レポート',
    coverSubtitle: 'AI写真分析 ＋ 占星術 ＋ 八字',
    coverOverall: '総合相性',
    generated: '作成日:',
    footer: '© 2026 PhotoMatchDestiny · Powered by Claude AI',
    pageFooter: 'PhotoMatchDestiny',
    aiTitle: '詳細なAI写真分析',
    aiSubtitle: 'Claude Visionによるプロフェッショナルな読み解き',
    appearance: '見た目',
    overallAppearance: '見た目の総合相性',
    personality: '性格',
    personalityCompatibility: '性格の相性',
    intimacyTitle: '親密度の評価',
    intimacyScore: '親密度スコア',
    bodyLanguage: 'ボディランゲージ',
    eyeContact: 'アイコンタクト',
    overall: '総合',
    faceTitle: '人相の相性',
    facialHarmony: '顔立ちの調和',
    complementarity: '補完性',
    baziTitle: '中国占星術（八字）',
    chineseZodiac: '干支',
    yearPillar: '年柱',
    monthPillar: '月柱',
    dayPillar: '日柱',
    coreElement: '中心となる五行',
    baziCompatibility: '八字の相性',
    zodiacMatch: '干支の相性',
    fiveElements: '五行',
    pillarHarmony: '四柱の調和',
    summaryTitle: '総合評価とアドバイス',
    overallReading: '総合的な読み解き',
    insights: '恋愛の洞察',
    disclaimer:
      '免責事項：本レポートはAIと伝統的な信仰を組み合わせて生成されており、娯楽目的でのみ\n提供されるものです。専門的なアドバイスではありません。本物の関係は、お互いの\n真心と理解があってこそ育まれます。',
    website: 'photomatchdestiny.com',
  },
};
