/**
 * AI photo analysis module
 * Uses a vision-capable model via the Wanjie MaaS gateway (OpenAI-compatible API)
 */

import { AIAnalysisResult } from '@/types/analysis';
import { PHOTO_ANALYSIS_PROMPT, PORTRAIT_ANALYSIS_PROMPT, languageInstruction } from './prompts';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';

/** Second portrait for "two separate photos" mode (first image = Person 1). */
export interface SecondaryImage {
  buffer: Buffer;
  mimeType: string;
}

type ImagePart = { type: 'image_url'; image_url: { url: string } };
type TextPart = { type: 'text'; text: string };

/**
 * Analyze couple photo(s).
 *
 * With one image, the photo is treated as a couple photo showing both people.
 * With a second image, both are treated as separate single-person portraits
 * (first = Person 1, second = Person 2) and the portrait-mode prompt is used.
 *
 * @param imageBuffer First image buffer data
 * @param mimeType First image MIME type
 * @param locale Target language for the generated prose
 * @param secondImage Optional second portrait image
 * @returns AI analysis result
 */
export async function analyzePhoto(
  imageBuffer: Buffer,
  mimeType: string = 'image/jpeg',
  locale: Locale = DEFAULT_LOCALE,
  secondImage?: SecondaryImage
): Promise<AIAnalysisResult> {
  try {
    // Convert the image(s) to base64 data URLs (OpenAI vision format)
    const toDataUrl = (buffer: Buffer, type: string) =>
      `data:${type};base64,${buffer.toString('base64')}`;

    const content: (ImagePart | TextPart)[] = [
      {
        type: 'image_url',  // OpenAI vision format
        image_url: {
          url: toDataUrl(imageBuffer, mimeType),
        },
      },
    ];

    if (secondImage) {
      content.push({
        type: 'image_url',
        image_url: {
          url: toDataUrl(secondImage.buffer, secondImage.mimeType),
        },
      });
    }

    const prompt = secondImage ? PORTRAIT_ANALYSIS_PROMPT : PHOTO_ANALYSIS_PROMPT;
    content.push({
      type: 'text',
      text: prompt + languageInstruction(locale),
    });

    // Vision API configuration (Wanjie MaaS, OpenAI-compatible endpoint)
    const apiKey = process.env.WANJIE_API_KEY || '';
    const baseURL = process.env.WANJIE_BASE_URL || 'https://maas-openapi.wanjiedata.com/api';
    const model = process.env.WANJIE_MODEL || 'deepseek-v4.1-flash-1017';

    // OpenAI-compatible chat completions format (vision-capable)
    const requestBody = {
      model: model,
      max_tokens: 4000,
      messages: [
        {
          role: 'user',
          content,
        },
      ],
    };

    const response = await fetch(`${baseURL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,  // OpenAI-compatible auth
      },
      // 跨境线路偶发挂起：路由 maxDuration 300s，这里给单次请求 240s 上限
      signal: AbortSignal.timeout(240_000),
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      throw new Error(`API request failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    // Extract response text (OpenAI format)
    const responseText = data.choices?.[0]?.message?.content || '';

    if (!responseText) {
      throw new Error('API returned an empty response');
    }

    // Parse the JSON response
    const result = parseAIResponse(responseText);

    return result;
  } catch (error) {
    console.error('AI photo analysis failed:', error);
    throw new Error(error instanceof Error ? error.message : 'AI photo analysis failed, please try again later');
  }
}

/**
 * Parse AI response JSON
 */
function parseAIResponse(responseText: string): AIAnalysisResult {
  try {
    const cleaned = responseText.trim();

    // Extract JSON from markdown code blocks if present
    let jsonText = cleaned;
    if (cleaned.startsWith('```')) {
      const match = cleaned.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
      if (match) {
        jsonText = match[1].trim();
      }
    }

    const parsed = JSON.parse(jsonText);

    // Validate the returned data structure
    if (!parsed.appearance || !parsed.personality || !parsed.intimacy || !parsed.faceReading || !parsed.expression) {
      throw new Error('Incomplete data structure in AI response');
    }

    return parsed as AIAnalysisResult;
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    console.error('Raw response:', responseText);

    // Return default structure to prevent crashes
    return getDefaultAnalysisResult();
  }
}

/**
 * Default analysis result (fallback)
 */
function getDefaultAnalysisResult(): AIAnalysisResult {
  return {
    appearance: {
      person1Score: 75,
      person1Comment: 'Great overall presentation with a confident, natural look.',
      person2Score: 75,
      person2Comment: 'Attractive features with a warm, elegant presence.',
      matchScore: 75,
    },
    personality: {
      person1Traits: ['Confident', 'Warm', 'Grounded'],
      person1Analysis: 'The photo suggests a mature, dependable personality with a genuine and relaxed smile.',
      person2Traits: ['Gentle', 'Thoughtful', 'Graceful'],
      person2Analysis: 'The photo conveys a gentle, perceptive nature with soft, expressive eyes.',
      compatibilityScore: 78,
      compatibilityAnalysis: 'The two personalities complement each other well — one brings steadiness, the other brings warmth, creating a balanced and supportive dynamic.',
    },
    intimacy: {
      score: 80,
      bodyLanguage: 'Natural proximity and relaxed posture signal genuine comfort with each other.',
      eyeContact: 'Mutual attention and warmth are clearly visible in the gaze.',
      interaction: 'Authentic smiles and easy interaction suggest strong rapport.',
      overall: 'The photo radiates real affection and a deep sense of ease — a couple clearly at home with one another.',
    },
    faceReading: {
      score: 75,
      harmony: 'Facial proportions are well-matched, with harmonious overall energy.',
      complementarity: 'Subtle contrasts in features create a pleasing balance between strength and softness.',
      fortune: 'Open, relaxed expressions suggest positive emotional wellbeing and a hopeful shared future.',
    },
    expression: {
      score: 82,
      emotionalConsistency: 'Both expressions are in sync, conveying shared joy and high emotional alignment.',
      smileAuthenticity: 'Smiles appear genuine and unforced, reflecting real happiness rather than a pose.',
      emotionalResonance: 'A tangible emotional connection comes through — a rare and meaningful quality.',
    },
  };
}

/**
 * Calculate overall AI analysis score
 */
export function calculateAIOverallScore(aiResult: AIAnalysisResult): number {
  const {
    appearance,
    personality,
    intimacy,
    faceReading,
    expression,
  } = aiResult;

  // Weighted average
  const score =
    appearance.matchScore * 0.15 +
    personality.compatibilityScore * 0.25 +
    intimacy.score * 0.30 +
    faceReading.score * 0.15 +
    expression.score * 0.15;

  return Math.round(score);
}
