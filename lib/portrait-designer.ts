/**
 * Stage 2：AI Soulmate 画像生成（固定 System Prompt + 动态输入）
 *
 * 用低成本文本模型根据用户显式选择的偏好生成虚构成年人物画像
 * （character 字段 + 英文 image_prompt + negative_constraints）。
 * - 不从用户照片推断性格/民族/健康等敏感属性（照片只经 Stage 1 转成语义词）。
 * - 输出经 zod 校验；gender/age 由服务端强制夹到用户选择与 21+ 约束。
 * - 最多重试 1 次，仍失败用确定性兜底画像（生图阶段不中断）。
 */

import { z } from 'zod';
import type {
  CharacterProfile,
  CulturalStyle,
  PartnerGender,
  PhotoStyle,
  SoulmateProfile,
  StylePreference,
} from '@/types/solo';
import type { Locale } from '@/lib/i18n/config';
import { CULTURAL_APPEARANCE } from '@/lib/solo-prompts';

export const SOULMATE_PROMPT_VERSION = 'soulmate-v2';

/** 用户给定的固定 System Prompt（十条规定，原文照录） */
export const SOULMATE_SYSTEM_PROMPT = `You are an AI fictional soulmate character designer for PhotoMatchDestiny.

Your task is to create an attractive, realistic and original fictional adult character based on the user's explicitly selected preferences and optional visual style references.

STRICT RULES:

1. The generated character must be an adult aged 21 or older.
2. Follow the user's requested partner gender and age range.
3. Use the user's stated preferences as the primary matching criteria.
4. Use birthday and zodiac sign only as optional entertainment themes. Never claim scientific compatibility.
5. Do not infer the user's personality, wealth, ethnicity, health, religion or relationship history from their photograph.
6. Do not copy or recreate the user's face.
7. Do not generate a character resembling a real identifiable person or celebrity.
8. Avoid stereotypical beauty standards and repetitive faces.
9. Make the character visually believable, naturally attractive and distinctive.
10. Create a coherent portrait concept suitable for photorealistic image generation.

Return valid JSON only.`;

const characterSchema = z.object({
  name: z.string().min(1).max(48),
  age: z.number(),
  gender: z.enum(['male', 'female']),
  appearance: z.string(),
  hair: z.string(),
  clothing: z.string(),
  visual_style: z.string(),
  personality_theme: z.string(),
  portrait_scene: z.string(),
});

const designSchema = z.object({
  character: characterSchema,
  image_prompt: z.string(),
  negative_constraints: z.array(z.string()).default([]),
});

type LlmDesign = z.infer<typeof designSchema>;

const DISPLAY_LANGUAGE: Record<Locale, string> = {
  en: 'English',
  zh: 'Chinese',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
};

function textModel(): string {
  return process.env.WANJIE_TEXT_MODEL || process.env.WANJIE_MODEL || 'deepseek-v4.1-flash-1017';
}

/** 去掉 markdown fence / 前后废话后解析 JSON */
function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  let jsonText = trimmed;
  if (trimmed.startsWith('```')) {
    const match = trimmed.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (match) jsonText = match[1].trim();
  } else {
    const start = jsonText.indexOf('{');
    const end = jsonText.lastIndexOf('}');
    if (start >= 0 && end > start) jsonText = jsonText.slice(start, end + 1);
  }
  return JSON.parse(jsonText);
}

async function callDesigner(userContent: string, timeoutMs: number): Promise<LlmDesign> {
  const apiKey = process.env.WANJIE_API_KEY || '';
  const baseURL = process.env.WANJIE_BASE_URL || 'https://maas-openapi.wanjiedata.com/api';

  const response = await fetch(`${baseURL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      model: textModel(),
      // deepseek-v4.1 会先消耗大量 reasoning tokens（800 时全被推理吃掉、
      // content 为空）。该网关支持 thinking 参数：关闭后此设计任务耗时减半，
      // JSON 质量不受影响（实测 reasoning=0，字段齐全）。
      thinking: { type: 'disabled' },
      max_tokens: 3000,
      temperature: 0.9,
      messages: [
        { role: 'system', content: SOULMATE_SYSTEM_PROMPT },
        { role: 'user', content: userContent },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`画像生成请求失败: ${response.status} - ${err.slice(0, 200)}`);
  }
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('画像生成返回空响应');
  return designSchema.parse(parseJsonLoose(text));
}

export interface SoulmateDesignInput {
  gender: PartnerGender;
  /** 已夹到 21+ 的用户选择区间 */
  ageRange: [number, number];
  stylePreference: StylePreference;
  culturalStyle: CulturalStyle;
  /** YYYY-MM-DD */
  birthday: string;
  /** 星座名（娱乐性主题） */
  zodiac: string;
  photoStyle?: PhotoStyle;
  locale: Locale;
}

/** LLM snake_case → 内部 camelCase，并强制性别/年龄约束 */
function normalizeDesign(raw: LlmDesign, input: SoulmateDesignInput, seed: string): SoulmateProfile {
  const c = raw.character;
  const [lo, hi] = input.ageRange;
  const age = Math.min(Math.max(Math.round(c.age), Math.max(21, lo)), hi);
  const character: CharacterProfile = {
    name: c.name,
    age,
    gender: input.gender, // 服务端强制，忽略模型输出
    appearance: c.appearance,
    hair: c.hair,
    clothing: c.clothing,
    visualStyle: c.visual_style,
    personalityTheme: c.personality_theme,
    portraitScene: c.portrait_scene,
  };
  return {
    character,
    imagePrompt: raw.image_prompt,
    negativeConstraints: raw.negative_constraints.slice(0, 8),
    seed,
    model: textModel(),
    promptVersion: SOULMATE_PROMPT_VERSION,
    generatedAt: new Date().toISOString(),
  };
}

// ── 兜底画像（文本模型完全失败时生图流程不中断）────────────────────

const FALLBACK_CHARACTERS: Record<
  StylePreference,
  Omit<CharacterProfile, 'name' | 'gender' | 'age'>
> = {
  warm_gentle: {
    appearance: 'soft oval face, gentle dark eyes, natural warm smile',
    hair: 'short, softly textured dark hair',
    clothing: 'ivory knit sweater over a light collared shirt',
    visualStyle: 'warm and understated, softly romantic',
    personalityTheme: 'kind, steady, quietly attentive',
    portraitScene: 'a sunlit cafe corner with linen curtains and warm wood tones',
  },
  mature_elegant: {
    appearance: 'defined gentle features, calm confident gaze, subtle smile',
    hair: 'neatly styled dark hair with a slight side part',
    clothing: 'tailored navy blazer over a fine merino turtleneck',
    visualStyle: 'quietly luxurious, minimalist elegance',
    personalityTheme: 'composed, thoughtful, dependable',
    portraitScene: 'an understated modern study with soft evening window light',
  },
  sunny_energetic: {
    appearance: 'bright expressive eyes, easy wide smile, healthy complexion',
    hair: 'slightly tousled short hair',
    clothing: 'clean white tee under an open denim jacket',
    visualStyle: 'fresh, casual, full of daylight',
    personalityTheme: 'cheerful, warm-hearted, adventurous',
    portraitScene: 'a riverside promenade on a bright late-morning walk',
  },
  intellectual: {
    appearance: 'clear intelligent eyes, composed expression, refined features',
    hair: 'swept-back dark hair with subtle texture',
    clothing: 'crisp pale shirt with a slim dark cardigan',
    visualStyle: 'restrained, bookish-chic, quietly confident',
    personalityTheme: 'curious, articulate, gentle in debate',
    portraitScene: 'a quiet library aisle with soft window light and old paper tones',
  },
  surprise: {
    appearance: 'distinctive balanced features, warm lively eyes, genuine half-smile',
    hair: 'natural medium-length dark hair with light movement',
    clothing: 'soft camel coat over a simple cream shirt',
    visualStyle: 'modern editorial with a personal, handpicked touch',
    personalityTheme: 'open-hearted, playful, surprisingly thoughtful',
    portraitScene: 'a quiet city rooftop at golden hour with plants and soft string lights',
  },
};

const FALLBACK_NAMES: Record<Locale, Record<PartnerGender, string>> = {
  zh: { male: '林知远', female: '沈知夏' },
  ja: { male: '悠真', female: '美咲' },
  ko: { male: '도현', female: '수아' },
  en: { male: 'Julian', female: 'Elara' },
  es: { male: 'Daniel', female: 'Lucía' },
  fr: { male: 'Lucas', female: 'Camille' },
};

function fallbackProfile(input: SoulmateDesignInput, seed: string): SoulmateProfile {
  const base = FALLBACK_CHARACTERS[input.stylePreference];
  const [lo, hi] = input.ageRange;
  const character: CharacterProfile = {
    ...base,
    name: FALLBACK_NAMES[input.locale][input.gender],
    age: Math.min(Math.max(Math.round((lo + hi) / 2), 21), hi),
    gender: input.gender,
  };
  return {
    character,
    imagePrompt: '',
    negativeConstraints: [
      'No celebrity resemblance',
      'No exaggerated beauty filters',
      'No cartoon appearance',
      'No text or watermark',
    ],
    seed,
    model: '',
    promptVersion: SOULMATE_PROMPT_VERSION,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Stage 2 主入口：返回 SoulmateProfile（含 character 与 imagePrompt）。
 */
export async function designSoulmate(input: SoulmateDesignInput): Promise<SoulmateProfile> {
  const seed = Math.random().toString(36).slice(2, 10);
  const photoStyle = input.photoStyle;

  const dynamic = {
    partner_gender: input.gender,
    age_min: input.ageRange[0],
    age_max: input.ageRange[1],
    style_preference: input.stylePreference,
    cultural_style: input.culturalStyle,
    birthday: input.birthday,
    zodiac: input.zodiac,
    visual_reference: photoStyle
      ? {
          overall_aesthetic: photoStyle.overallAesthetic,
          clothing_style: photoStyle.clothingStyle,
          image_style: photoStyle.imageStyleReference,
        }
      : {
          overall_aesthetic: 'natural',
          clothing_style: 'casual',
          image_style: 'lifestyle portrait',
        },
    random_seed: seed,
  };

  // 用户的显式文化偏好 = 硬性的外貌族裔要求（不从照片推断，仅用用户选择）
  const ethnicity = CULTURAL_APPEARANCE[input.culturalStyle];

  const userContent = [
    'Create one fictional soulmate character from this input:',
    JSON.stringify(dynamic, null, 2),
    `Write "character.name" as a natural given name that fits the cultural style, written in ${DISPLAY_LANGUAGE[input.locale]}. Write every other string value in concise English.`,
    ethnicity
      ? `Hard requirement — the character's "appearance" and "hair" must clearly describe this ethnic look: ${ethnicity}.`
      : '',
    `Return JSON only, with exactly this shape (all keys required):
{
  "character": {
    "name": string,
    "age": number,
    "gender": "male" | "female",
    "appearance": string,
    "hair": string,
    "clothing": string,
    "visual_style": string,
    "personality_theme": string,
    "portrait_scene": string
  },
  "image_prompt": string,
  "negative_constraints": string[]
}`,
  ].filter(Boolean).join('\n\n');

  let raw: LlmDesign | null = null;
  for (let attempt = 0; attempt < 2 && !raw; attempt++) {
    try {
      raw = await callDesigner(userContent, 60_000);
    } catch (error) {
      console.error(`画像生成第 ${attempt + 1} 次尝试失败:`, error);
    }
  }

  return raw ? normalizeDesign(raw, input, seed) : fallbackProfile(input, seed);
}
