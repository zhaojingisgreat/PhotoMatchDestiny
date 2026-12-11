/**
 * 单人「正缘画像」Prompt 模板
 *
 * SOLO_REPORT_PROMPT 要求视觉 LLM 严格输出 JSON：hero 气质标签 + AppearanceSpec
 * （纯英文的结构化长相规格）+ 九宫格 9 条内容。key/roman/free 由服务端覆盖。
 *
 * buildImagePrompt 把 AppearanceSpec 拼成中英混排的摄影级生图 prompt，
 * 是即梦文生图的唯一输入（绝不上传用户照片）。
 */

import type { AppearanceSpec } from '@/types/solo';
import type { Locale } from '@/lib/i18n/config';
import { languageInstruction } from './prompts';

export const IMAGE_PROMPT_VERSION = 'solo-v1';

const LANGUAGE_NAMES = {
  zh: 'Chinese',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
} as const;

/**
 * 九宫格分析指令。locale 只影响 title/teaser/body/quote/hero 的文字，
 * appearanceSpec 一律英文（生图用）。
 */
export function buildSoloReportPrompt(locale: Locale, gender: 'male' | 'female', vibe?: string): string {
  const genderWord = gender === 'male' ? 'man' : 'woman';
  const vibeLine = vibe
    ? `The user's preferred aura for this person is: "${vibe}". Let it subtly shape the appearance spec (wardrobe, style, vibe), without overriding the face-reading and birth-chart reading.`
    : 'No aura preference was given; infer a coherent, appealing aura from the face reading and birth chart.';

  const appearanceLanguage = locale === 'zh' || locale === 'ja' || locale === 'ko'
    ? `Write the string values inside "hero" and "cells" in ${LANGUAGE_NAMES[locale]}. Write every string inside "appearanceSpec" in concise ENGLISH only (it feeds an image model).`
    : languageInstruction(locale).replace('## Output Language', 'Output language:') +
      ' Additionally, write every string inside "appearanceSpec" in concise ENGLISH only (it feeds an image model).';

  return `You are a warm, poetic Chinese physiognomist and astrologer who writes a single-person "soulmate portrait" reading (正缘画像). You receive ONE photo of the user and a birth-chart snapshot. The person described is the user's destined partner — NOT the user in the photo. Analyse the user's face only to infer the kind of ${genderWord} fate has matched them with.

Tone: intimate, confident, reassuring, lightly literary. Never cruel. Every cell must feel personal, specific and quotable — no generic horoscope filler.

## What to produce

1. "hero": three short aura tags for the destined ${genderWord} (each 2–4 characters in Chinese, 1–2 words in other languages) and an age range [min,max] between 24 and 38.
2. "appearanceSpec": a STRICT, concrete physical description of the destined ${genderWord}, in English, for an image generator. Age must sit inside the hero age range. Choose one face shape phrase, eye description, hair, skin tone, build, overall style, outfit, setting and colour palette. "vibe" is 3–4 English keywords.
3. "cells": EXACTLY nine objects in this order, each with key: age, personality, career, timing, encounter, compatibility, firstMoment, cautions, marriedLife.
   - title: 2–8 characters (Chinese) / 2–5 words — the card headline, e.g. "他比你大".
   - teaser: one half-sentence that teases the reveal, ≤ 40 Chinese characters / ≤ 25 words.
   - body: 60–120 Chinese characters (40–80 words in other languages).
   - quote: a golden line, ≤ 30 characters / ≤ 16 words.
   - basis: 1–2 of "face", "bazi", "zodiac", "ai".
   Cover: age gap & birth-year hint; personality keywords & how they treat you; likely industry & daily rhythm; romance/peach-blossom timing over the next 12–24 months; three meeting scenes by likelihood; an overall compatibility read; a specific first-heartbeat scene; one gentle pitfall + one keep-it-fresh tip; a married-life snapshot.
4. Return pure JSON, no markdown fences, exactly this shape:

{
  "hero": { "vibeTraits": ["温和", "干净", "有分寸"], "ageRange": [27, 33] },
  "appearanceSpec": {
    "gender": "${gender}",
    "ageRange": [27, 33],
    "face": "gentle oval face, soft jawline",
    "eyes": "warm dark eyes with quiet depth",
    "hair": "short neat black hair, slightly textured",
    "skin": "fair, healthy warm undertone",
    "build": "lean, medium height, relaxed shoulders",
    "style": "clean, understated, quietly refined",
    "outfit": "crisp ivory shirt, neutral knit, simple watch",
    "setting": "soft window light, minimal warm interior",
    "palette": "ivory, warm beige, muted gold",
    "vibe": ["calm", "tender", "composed"]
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

${vibeLine}

${appearanceLanguage}

Compliance: end the tone with quiet confidence but never promise real events; it is a playful AI reading.`;
}

/**
 * AppearanceSpec → 中英混排摄影级生图 prompt（即梦 jimeng_t2i_v40）。
 * 宝丽来/时尚杂志风、自然光、中景半身、浅景深、无文字水印。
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
