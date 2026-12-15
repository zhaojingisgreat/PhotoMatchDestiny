/**
 * 单人「正缘画像」Prompt 模板（新三阶段管线）
 *
 * Stage 1 照片视觉分析：并入九宫格视觉调用，输出 photoStyle（只描述可观察的
 *   视觉信息，不看脸型/年龄/民族/性格），作为 Stage 2 的 visual_reference。
 * Stage 2 人物画像：见 lib/portrait-designer.ts（固定 System Prompt + 动态输入）。
 * Stage 3 最终生图：buildFinalImagePrompt 由代码把 character 字段填入英文模板，
 *   绝不让生图模型重新理解用户照片，也绝不把用户照片传给生图模型。
 */

import type {
  AppearanceSpec,
  CharacterProfile,
  CulturalStyle,
  PartnerGender,
  PhotoStyle,
  StylePreference,
} from '@/types/solo';
import type { Locale } from '@/lib/i18n/config';
import { languageInstruction } from './prompts';

/** 九宫格分析 prompt 版本 */
export const REPORT_PROMPT_VERSION = 'solo-v2';
/** Stage 3 生图模板版本（v3：加入文化族裔锚点） */
export const IMAGE_PROMPT_VERSION = 'solo-v3';
/** @deprecated 旧即梦管线版本号，保留常量供回滚对照 */
export const LEGACY_IMAGE_PROMPT_VERSION = 'solo-v1';

const LANGUAGE_NAMES = {
  zh: 'Chinese',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
} as const;

const STYLE_LABELS: Record<StylePreference, string> = {
  warm_gentle: 'Warm & Gentle',
  mature_elegant: 'Mature & Elegant',
  sunny_energetic: 'Sunny & Energetic',
  intellectual: 'Intellectual & Sophisticated',
  surprise: 'Surprise Me',
};

const CULTURAL_INSTRUCTIONS: Record<CulturalStyle, string> = {
  east_asian:
    'The destined partner is East Asian in appearance and the reading is set in an East Asian cultural context (names, meeting scenes, wedding customs stay East Asian).',
  european:
    'The destined partner is Caucasian / Western in appearance and the reading is set in a Western cultural context (names, meeting scenes, customs stay Western).',
  no_preference:
    'No cultural preference was given: pick ONE coherent cultural background and keep it consistent throughout.',
};

/**
 * culturalStyle → 生图必须遵循的外貌族裔特征，Stage 2 与 Stage 3 共用。
 * 用户显式选择文化背景，因此可作为硬性要求（不从照片推断）。
 * no_preference 为空串，表示不约束。
 */
export const CULTURAL_APPEARANCE: Record<CulturalStyle, string> = {
  east_asian:
    'East Asian (Chinese / Japanese / Korean) facial features, eye shape, hair colour and skin tone',
  european: 'Caucasian / Western facial features, eye colour and colouring',
  no_preference: '',
};

export interface ReportPromptInput {
  locale: Locale;
  gender: PartnerGender;
  /** 用户选定的伴侣年龄区间（已含 21+ 下限保证） */
  ageRange: [number, number];
  culturalStyle: CulturalStyle;
  stylePreference: StylePreference;
  /** Stage 1 的照片风格（同一视觉调用里产出；此处用于文风呼应，可为空） */
  photoStyle?: PhotoStyle;
}

function photoStyleLine(photoStyle?: PhotoStyle): string {
  if (!photoStyle) {
    return 'Photo style reference: not available — keep the reading warm and grounded.';
  }
  return [
    'Photo style reference (the user’s own photo, observable style only):',
    `presentation: ${photoStyle.presentation}; hair: ${photoStyle.hairStyle}; clothing: ${photoStyle.clothingStyle}; expression: ${photoStyle.expression}; overall aesthetic: ${photoStyle.overallAesthetic}; image style: ${photoStyle.imageStyleReference}.`,
    'Let the destined partner’s aura resonate with this energy (a cheerful, bright photo → a cheerful, handsome partner) — visual mood only. Never infer the user’s personality, ethnicity, wealth, health or relationship history from the photo.',
  ].join('\n');
}

/**
 * 九宫格分析指令。locale 只影响 hero/cells 的文字；
 * photoStyle 一律英文（Stage 2 生图用）。key/roman/free 由服务端覆盖。
 */
export function buildSoloReportPrompt(input: ReportPromptInput): string {
  const { locale, gender, ageRange, culturalStyle, stylePreference, photoStyle } = input;
  const genderWord = gender === 'male' ? 'man' : 'woman';
  const [ageMin, ageMax] = ageRange;
  const heroMin = ageMin;
  const heroMax = Math.min(ageMax, ageMin + 3);

  const reportLanguage = locale === 'zh' || locale === 'ja' || locale === 'ko'
    ? `Write the string values inside "hero" and "cells" in ${LANGUAGE_NAMES[locale]}. Write every string inside "photoStyle" in concise ENGLISH only (it feeds the next AI stage).`
    : languageInstruction(locale).replace('## Output Language', 'Output language:') +
      ' Additionally, write every string inside "photoStyle" in concise ENGLISH only (it feeds the next AI stage).';

  return `You are a warm, poetic Chinese physiognomist and astrologer who writes a single-person "soulmate portrait" reading (正缘画像). You receive ONE photo of the user and a birth-chart snapshot. The person described is the user's destined partner — NOT the user in the photo. Analyse the user's face only to infer the kind of ${genderWord} fate has matched them with.

Tone: intimate, confident, reassuring, lightly literary. Never cruel. Every cell must feel personal, specific and quotable — no generic horoscope filler.

## User's explicit preferences (primary matching criteria, never contradict them)

- Partner gender: ${gender === 'male' ? 'male (a man)' : 'female (a woman)'}
- Partner age range chosen by the user: ${ageMin}–${ageMax} years old. Every age mention (hero range, the "age" cell, birth-year hints) MUST stay inside this range.
- Desired aura: ${STYLE_LABELS[stylePreference]}${stylePreference === 'surprise' ? ' — surprise the user with an appealing, coherent aura of your choice.' : '.'}
- Cultural background: ${CULTURAL_INSTRUCTIONS[culturalStyle]}

${photoStyleLine(photoStyle)}

## What to produce

1. "hero": three short aura tags for the destined ${genderWord} (each 2–4 characters in Chinese, 1–2 words in other languages) and an age range [min,max]: a 2–4-year window INSIDE ${ageMin}–${ageMax}, e.g. [${heroMin}, ${heroMax}].
2. "photoStyle": Stage-1 analysis of the USER'S photo — strictly observable visual information, in English. Do NOT guess the user's precise face shape, age, ethnicity, personality, wealth, health, religion or relationship history. Exactly this shape:
   { "photo_quality": "good | medium | poor", "visible_style": { "presentation": "...", "hair_style": "...", "clothing_style": "...", "expression": "...", "overall_aesthetic": "..." }, "image_style_reference": "...", "confidence": "high | medium | low", "warnings": [] }
3. "cells": EXACTLY nine objects in this order, each with key: age, personality, career, timing, encounter, compatibility, firstMoment, cautions, marriedLife.
   - title: 2–8 characters (Chinese) / 2–5 words — the card headline, e.g. "他比你大".
   - teaser: one half-sentence that teases the reveal, ≤ 40 Chinese characters / ≤ 25 words.
   - body: 60–120 Chinese characters (40–80 words in other languages).
   - quote: a golden line, ≤ 30 characters / ≤ 16 words.
   - basis: 1–2 of "face", "bazi", "zodiac", "ai".
   Cover: age gap & birth-year hint (inside ${ageMin}–${ageMax}); personality keywords & how they treat you; likely industry & daily rhythm; romance/peach-blossom timing over the next 12–24 months; three meeting scenes by likelihood; an overall compatibility read; a specific first-heartbeat scene; one gentle pitfall + one keep-it-fresh tip; a married-life snapshot.
4. Return pure JSON, no markdown fences, exactly this shape:

{
  "hero": { "vibeTraits": ["温和", "干净", "有分寸"], "ageRange": [${heroMin}, ${heroMax}] },
  "photoStyle": {
    "photo_quality": "good",
    "visible_style": {
      "presentation": "natural",
      "hair_style": "medium-length dark hair",
      "clothing_style": "casual",
      "expression": "gentle smile",
      "overall_aesthetic": "warm and understated"
    },
    "image_style_reference": "natural lifestyle portrait",
    "confidence": "medium",
    "warnings": []
  },
  "cells": [
    { "key": "age", "title": "他比你大", "teaser": "夫妻宫见印，他会比你年长一点点……", "body": "…", "quote": "…", "basis": ["bazi","face"] },
    { "key": "personality", "title": "安静，但有主见", "teaser": "…", "body": "…", "quote": "…", "basis": ["face"] },
    { "key": "career", "title": "他大概做什么", "teaser": "…", "body": "…", "quote": "…", "basis": ["bazi","face"] },
    { "key": "timing", "title": "桃花什么时候开", "teaser": "…", "body": "…", "quote": "…", "basis": ["bazi"] },
    { "key": "encounter", "title": "你们会在哪里遇见", "teaser": "…", "body": "…", "quote": "…", "basis": ["bazi","ai"] },
    { "key": "compatibility", "title": "匹配度分析", "teaser": "…", "body": "…", "quote": "…", "basis": ["face","zodiac"] },
    { "key": "firstMoment", "title": "第一次心动", "teaser": "…", "body": "…", "quote": "…", "basis": ["ai"] },
    { "key": "cautions", "title": "在一起以后", "teaser": "…", "body": "…", "quote": "…", "basis": ["ai","face"] },
    { "key": "marriedLife", "title": "婚后生活预测", "teaser": "…", "body": "…", "quote": "…", "basis": ["bazi","ai"] }
  ]
}

${reportLanguage}

Compliance: end the tone with quiet confidence but never promise real events; it is a playful AI reading.`;
}

/**
 * Stage 3：character 字段填入固定的英文生图模板（gpt-image）。
 * 只输入文字画像，绝不传用户照片；negativeConstraints 并入 IMPORTANT 区块。
 */
export function buildFinalImagePrompt(
  character: CharacterProfile,
  negativeConstraints: string[] = [],
  culturalStyle: CulturalStyle = 'no_preference'
): string {
  const negatives = negativeConstraints.length
    ? `- Additional negative constraints: ${negativeConstraints.join('; ')}.`
    : '';
  const ethnicity = CULTURAL_APPEARANCE[culturalStyle];
  const ethnicityLine = ethnicity ? `- Ethnic appearance: ${ethnicity}` : '';
  const ethnicityImportant = ethnicity
    ? '- The facial features must clearly match the ethnic appearance above; never drift to generic Western features.'
    : '';
  return `Create a photorealistic portrait of an original fictional adult person.

CHARACTER:
- Gender: ${character.gender}
- Age: ${character.age}
- Appearance: ${character.appearance}
- Hair: ${character.hair}
- Clothing: ${character.clothing}
- Overall visual style: ${character.visualStyle}
${ethnicityLine ? ethnicityLine + '\n' : ''}
SCENE:
${character.portraitScene}

PHOTOGRAPHY:
- Professional natural portrait photography
- Realistic skin texture and facial proportions
- Soft natural lighting
- Authentic human expression
- Natural photographic depth of field
- High-quality editorial portrait
- Head and shoulders composition
- Looking naturally toward the camera

IMPORTANT:
- The character must be a fictional adult.
- Do not imitate any real person or celebrity.
- Avoid exaggerated facial features.
- Avoid excessive beauty retouching.
- Avoid plastic skin and artificial symmetry.
- The person should look naturally attractive, not like a generic AI model.
- No text, no logo, no watermark.
- Generate one person only.
- Output one portrait image.
${ethnicityImportant ? ethnicityImportant + '\n' : ''}${negatives}`.trim();
}

/**
 * @deprecated 旧即梦管线的 AppearanceSpec → prompt。
 * 新管线用 buildFinalImagePrompt；保留供 IMAGE_PROVIDER=jimeng 回滚对照。
 */
export function buildImagePrompt(spec: AppearanceSpec): string {
  const ageMid = Math.round((spec.ageRange[0] + spec.ageRange[1]) / 2);
  const vibe = spec.vibe.length ? spec.vibe.join(', ') : 'calm, warm';
  return [
    `Photorealistic editorial portrait of a ${ageMid}-year-old ${spec.gender},`,
    `${spec.face}; ${spec.eyes}; ${spec.hair}; ${spec.skin}; ${spec.build};`,
    `wearing ${spec.outfit}, ${spec.style} style.`,
    `Setting: ${spec.setting}. Colour palette: ${spec.palette}.`,
    `Mood: ${vibe}.`,
    'Half-body medium shot, shallow depth of field, soft natural window light,',
    'film-like colour grading, fashion-magazine quality, sharp focus on the face,',
    'subtle grain, no text, no watermark, no logo, no caption, single person only.',
    '真实摄影风格，自然光，半身人像，浅景深，高级质感，无文字水印。',
  ].join(' ');
}
