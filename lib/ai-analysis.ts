/**
 * AI photo analysis module
 * Uses a vision-capable Anthropic Claude model (Messages API)
 */

import { AIAnalysisResult } from '@/types/analysis';
import { PHOTO_ANALYSIS_PROMPT } from './prompts';

/**
 * Analyze a couple's photo
 * @param imageBuffer Image buffer data
 * @param mimeType Image MIME type
 * @returns AI analysis result
 */
export async function analyzePhoto(
  imageBuffer: Buffer,
  mimeType: string = 'image/jpeg'
): Promise<AIAnalysisResult> {
  try {
    // Convert the image to base64
    const base64Image = imageBuffer.toString('base64');

    // Vision API configuration (Anthropic Claude Messages API)
    const apiKey = process.env.ANTHROPIC_API_KEY || '';
    const baseURL = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com';
    const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

    console.log('🔧 API config:', {
      baseURL,
      model,
      hasApiKey: !!apiKey,
      apiKeyPrefix: apiKey.substring(0, 10) + '...',
    });

    // Anthropic Claude native Messages format (vision-capable)
    const requestBody = {
      model: model,
      max_tokens: 4000,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',  // Claude native format
              source: {
                type: 'base64',
                media_type: mimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
                data: base64Image,  // raw base64, no data URL prefix
              },
            },
            {
              type: 'text',
              text: PHOTO_ANALYSIS_PROMPT,
            },
          ],
        },
      ],
    };

    console.log('📤 Sending request to:', `${baseURL}/v1/messages`);
    console.log('📦 Request format: Anthropic Claude Messages (vision)');
    console.log('📝 Request preview:', {
      model,
      max_tokens: 4000,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mimeType, data: '...' } },
          { type: 'text', text: PHOTO_ANALYSIS_PROMPT.substring(0, 100) + '...' }
        ]
      }]
    });

    const response = await fetch(`${baseURL}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,  // Anthropic uses x-api-key, not Authorization
        'anthropic-version': '2023-06-01',
      },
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

    // Extract response text (Anthropic format)
    const responseText = data.content?.[0]?.text || '';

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
