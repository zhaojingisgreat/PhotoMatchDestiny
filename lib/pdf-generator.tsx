/**
 * PDF report generator
 * Builds a polished PDF report with @react-pdf/renderer
 */

import React from 'react';
import path from 'path';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import { OverallResult } from '@/types/analysis';
import { LOCALES, HTML_LANG, type Locale } from '@/lib/i18n/config';
import { getMessages, translate } from '@/lib/i18n/t';
import { getShengXiaoName } from '@/lib/i18n/display/shengxiao';
import { getWuXingName } from '@/lib/i18n/display/wuxing';
import { getRatingName } from '@/lib/i18n/display/rating';
import { buildBaziProse } from '@/lib/i18n/prose/bazi';
import { buildRecommendations } from '@/lib/i18n/prose/recommendations';

function resolveLocale(value: unknown): Locale {
  return LOCALES.includes(value as Locale) ? (value as Locale) : 'en';
}

// Register the full Noto Sans CJK SC font (pan-CJK: Simplified/Traditional
// Chinese, Japanese kana, Korean hangul, Latin with accents) so reports in
// every supported language render complete glyphs. We load it from a local
// file shipped with the app instead of a remote URL — remote font URLs can
// 404 or change, which previously broke PDF generation entirely in production.
const fontPath = path.join(process.cwd(), 'assets', 'fonts', 'NotoSansCJKsc-Regular.otf');
Font.register({
  family: 'Noto Sans SC',
  src: fontPath,
});

// Disable hyphenation (it mangles pinyin and Chinese); keep words intact.
Font.registerHyphenationCallback((word) => [word]);

// Heavenly Stems (天干) and Earthly Branches (地支) → pinyin with tone marks,
// so the PDF reads for an international audience alongside the Chinese glyphs.
const GAN_PINYIN: Record<string, string> = {
  '甲': 'Jiǎ', '乙': 'Yǐ', '丙': 'Bǐng', '丁': 'Dīng', '戊': 'Wù',
  '己': 'Jǐ', '庚': 'Gēng', '辛': 'Xīn', '壬': 'Rén', '癸': 'Guǐ',
};
const ZHI_PINYIN: Record<string, string> = {
  '子': 'Zǐ', '丑': 'Chǒu', '寅': 'Yín', '卯': 'Mǎo', '辰': 'Chén', '巳': 'Sì',
  '午': 'Wǔ', '未': 'Wèi', '申': 'Shēn', '酉': 'Yǒu', '戌': 'Xū', '亥': 'Hài',
};

// Format a pillar as "甲子 (Jiǎ Zǐ)" — Chinese glyphs plus pinyin.
function formatPillar(gan: string, zhi: string): string {
  const py = `${GAN_PINYIN[gan] || gan} ${ZHI_PINYIN[zhi] || zhi}`;
  return `${gan}${zhi} (${py})`;
}

// Style definitions
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Noto Sans SC',
    backgroundColor: '#ffffff',
  },

  // Cover
  cover: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    flexGrow: 1,
  },
  coverTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ec4899',
    marginBottom: 20,
  },
  coverSubtitle: {
    fontSize: 18,
    color: '#6b7280',
    marginBottom: 40,
  },
  coverScore: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#8b5cf6',
    marginBottom: 10,
  },
  coverRating: {
    fontSize: 24,
    color: '#ec4899',
    backgroundColor: '#fce7f3',
    padding: '10 30',
    borderRadius: 20,
  },

  // Generic
  section: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottom: '2 solid #e5e7eb',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 10,
  },

  // Score card
  scoreCard: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeft: '4 solid #8b5cf6',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },

  // Analysis text
  analysisBox: {
    backgroundColor: '#fef3c7',
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  analysisText: {
    fontSize: 11,
    lineHeight: 1.6,
    color: '#374151',
  },

  // BaZi info
  baziContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  baziCard: {
    width: '48%',
    backgroundColor: '#fce7f3',
    padding: 12,
    borderRadius: 8,
  },
  baziTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#be185d',
    marginBottom: 8,
  },
  baziRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  baziLabel: {
    fontSize: 10,
    color: '#6b7280',
  },
  baziValue: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#1f2937',
  },

  // Recommendation list
  recommendationBox: {
    backgroundColor: '#dbeafe',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  recommendationItem: {
    fontSize: 11,
    color: '#1e40af',
    marginBottom: 8,
    lineHeight: 1.5,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 9,
    color: '#9ca3af',
  },

  // Badge
  badge: {
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    fontSize: 10,
    padding: '4 8',
    borderRadius: 4,
    marginRight: 5,
  },
});

interface PDFReportProps {
  result: OverallResult;
}

export function PDFReport({ result }: PDFReportProps) {
  const { overallScore, rating, aiAnalysis, baziAnalysis } = result;
  const { person1, person2, compatibility } = baziAnalysis;
  const locale = resolveLocale(result.locale);
  const messages = getMessages(locale);
  const tr = (key: string) => translate(messages, key);
  const baziProse = buildBaziProse(baziAnalysis, locale);
  const recommendations = buildRecommendations(result, locale);
  const generatedAt = new Date(result.timestamp).toLocaleString(HTML_LANG[locale]);
  const pageFooter = (pageNumber: number) =>
    `${pageNumber} · ${tr('pdf.pageFooter')}`;

  return (
    <Document>
      {/* Cover page */}
      <Page size="A4" style={styles.page}>
        <View style={styles.cover}>
          <Text style={styles.coverTitle}>{tr('pdf.coverTitle')}</Text>
          <Text style={styles.coverSubtitle}>{tr('pdf.coverSubtitle')}</Text>

          <Text style={styles.coverScore}>{overallScore}</Text>
          <Text style={{ fontSize: 16, color: '#6b7280', marginBottom: 20 }}>{tr('pdf.coverOverall')}</Text>

          <Text style={styles.coverRating}>{getRatingName(rating, locale)}</Text>

          <Text style={{ fontSize: 10, color: '#9ca3af', marginTop: 40 }}>
            {tr('pdf.generated')} {generatedAt}
          </Text>
        </View>

        <Text style={styles.footer} fixed>{tr('pdf.footer')}</Text>
      </Page>

      {/* AI analysis page */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>{tr('pdf.aiTitle')}</Text>
        <Text style={styles.sectionSubtitle}>{tr('pdf.aiSubtitle')}</Text>

        {/* Appearance scores */}
        <View style={styles.section}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 8 }}>{tr('pdf.appearance')}</Text>

          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>{tr('common.person1')}</Text>
            <Text style={styles.scoreValue}>{aiAnalysis.appearance.person1Score} / 100</Text>
            <Text style={{ fontSize: 10, color: '#6b7280', marginTop: 5 }}>
              {aiAnalysis.appearance.person1Comment}
            </Text>
          </View>

          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>{tr('common.person2')}</Text>
            <Text style={styles.scoreValue}>{aiAnalysis.appearance.person2Score} / 100</Text>
            <Text style={{ fontSize: 10, color: '#6b7280', marginTop: 5 }}>
              {aiAnalysis.appearance.person2Comment}
            </Text>
          </View>

          <View style={[styles.scoreCard, { borderLeft: '4 solid #ec4899' }]}>
            <Text style={styles.scoreLabel}>{tr('pdf.overallAppearance')}</Text>
            <Text style={styles.scoreValue}>{aiAnalysis.appearance.matchScore} / 100</Text>
          </View>
        </View>

        {/* Personality */}
        <View style={styles.section}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 8 }}>{tr('pdf.personality')}</Text>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', marginBottom: 4 }}>
              {tr('common.person1')}: {aiAnalysis.personality.person1Traits.join(', ')}
            </Text>
            <Text style={styles.analysisText}>{aiAnalysis.personality.person1Analysis}</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', marginBottom: 4 }}>
              {tr('common.person2')}: {aiAnalysis.personality.person2Traits.join(', ')}
            </Text>
            <Text style={styles.analysisText}>{aiAnalysis.personality.person2Analysis}</Text>
          </View>

          <View style={[styles.scoreCard, { borderLeft: '4 solid #8b5cf6' }]}>
            <Text style={styles.scoreLabel}>{tr('pdf.personalityCompatibility')}: {aiAnalysis.personality.compatibilityScore} / 100</Text>
            <Text style={{ fontSize: 10, color: '#6b7280', marginTop: 5 }}>
              {aiAnalysis.personality.compatibilityAnalysis}
            </Text>
          </View>
        </View>

        <Text style={styles.footer} fixed render={({ pageNumber }) => pageFooter(pageNumber)} />
      </Page>

      {/* Intimacy & face reading page */}
      <Page size="A4" style={styles.page}>
        {/* Intimacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tr('pdf.intimacyTitle')}</Text>

          <View style={[styles.scoreCard, { borderLeft: '4 solid #ec4899' }]}>
            <Text style={styles.scoreLabel}>{tr('pdf.intimacyScore')}</Text>
            <Text style={styles.scoreValue}>{aiAnalysis.intimacy.score} / 100</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>{tr('pdf.bodyLanguage')}</Text>
            <Text style={styles.analysisText}>{aiAnalysis.intimacy.bodyLanguage}</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>{tr('pdf.eyeContact')}</Text>
            <Text style={styles.analysisText}>{aiAnalysis.intimacy.eyeContact}</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>{tr('pdf.overall')}</Text>
            <Text style={styles.analysisText}>{aiAnalysis.intimacy.overall}</Text>
          </View>
        </View>

        {/* Face reading */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tr('pdf.faceTitle')}</Text>

          <View style={[styles.scoreCard, { borderLeft: '4 solid #f59e0b' }]}>
            <Text style={styles.scoreValue}>{aiAnalysis.faceReading.score} / 100</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>{tr('pdf.facialHarmony')}</Text>
            <Text style={styles.analysisText}>{aiAnalysis.faceReading.harmony}</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>{tr('pdf.complementarity')}</Text>
            <Text style={styles.analysisText}>{aiAnalysis.faceReading.complementarity}</Text>
          </View>
        </View>

        <Text style={styles.footer} fixed render={({ pageNumber }) => pageFooter(pageNumber)} />
      </Page>

      {/* BaZi (Four Pillars) page */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>{tr('pdf.baziTitle')}</Text>

        {/* Both charts */}
        <View style={styles.baziContainer}>
          <View style={styles.baziCard}>
            <Text style={styles.baziTitle}>{person1.name || tr('common.person1')} · {getShengXiaoName(person1.shengXiao, locale)}</Text>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.chineseZodiac')}</Text>
              <Text style={styles.baziValue}>{getShengXiaoName(person1.shengXiao, locale)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.yearPillar')}</Text>
              <Text style={styles.baziValue}>{formatPillar(person1.siZhu.year.gan, person1.siZhu.year.zhi)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.monthPillar')}</Text>
              <Text style={styles.baziValue}>{formatPillar(person1.siZhu.month.gan, person1.siZhu.month.zhi)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.dayPillar')}</Text>
              <Text style={styles.baziValue}>{formatPillar(person1.siZhu.day.gan, person1.siZhu.day.zhi)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.coreElement')}</Text>
              <Text style={styles.baziValue}>{getWuXingName(person1.dayGanWuXing, locale)}</Text>
            </View>
          </View>

          <View style={[styles.baziCard, { backgroundColor: '#e9d5ff' }]}>
            <Text style={[styles.baziTitle, { color: '#7c3aed' }]}>{person2.name || tr('common.person2')} · {getShengXiaoName(person2.shengXiao, locale)}</Text>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.chineseZodiac')}</Text>
              <Text style={styles.baziValue}>{getShengXiaoName(person2.shengXiao, locale)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.yearPillar')}</Text>
              <Text style={styles.baziValue}>{formatPillar(person2.siZhu.year.gan, person2.siZhu.year.zhi)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.monthPillar')}</Text>
              <Text style={styles.baziValue}>{formatPillar(person2.siZhu.month.gan, person2.siZhu.month.zhi)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.dayPillar')}</Text>
              <Text style={styles.baziValue}>{formatPillar(person2.siZhu.day.gan, person2.siZhu.day.zhi)}</Text>
            </View>
            <View style={styles.baziRow}>
              <Text style={styles.baziLabel}>{tr('pdf.coreElement')}</Text>
              <Text style={styles.baziValue}>{getWuXingName(person2.dayGanWuXing, locale)}</Text>
            </View>
          </View>
        </View>

        {/* Compatibility */}
        <View style={styles.section}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 8 }}>
            {tr('pdf.baziCompatibility')}: {compatibility.score} / 100
          </Text>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>
              {tr('pdf.zodiacMatch')} ({compatibility.shengXiaoScore} / 100)
            </Text>
            <Text style={styles.analysisText}>{baziProse.shengXiao}</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>
              {tr('pdf.fiveElements')} ({compatibility.wuXingScore} / 100)
            </Text>
            <Text style={styles.analysisText}>{baziProse.wuXing}</Text>
          </View>

          <View style={styles.analysisBox}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 3 }}>
              {tr('pdf.pillarHarmony')} ({compatibility.ganZhiScore} / 100)
            </Text>
            <Text style={styles.analysisText}>{baziProse.ganZhi}</Text>
          </View>
        </View>

        <Text style={styles.footer} fixed render={({ pageNumber }) => pageFooter(pageNumber)} />
      </Page>

      {/* Summary & recommendations page */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>{tr('pdf.summaryTitle')}</Text>

        <View style={styles.analysisBox}>
          <Text style={{ fontSize: 12, fontWeight: 'bold', marginBottom: 5 }}>{tr('pdf.overallReading')}</Text>
          <Text style={styles.analysisText}>{baziProse.overall}</Text>
        </View>

        <View style={styles.recommendationBox}>
          <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e40af', marginBottom: 10 }}>
            {tr('pdf.insights')}
          </Text>
          {recommendations.map((rec, index) => (
            <Text key={index} style={styles.recommendationItem}>
              {index + 1}. {rec}
            </Text>
          ))}
        </View>

        <View style={{ marginTop: 30, padding: 15, backgroundColor: '#fef3c7', borderRadius: 8 }}>
          <Text style={{ fontSize: 10, color: '#92400e', textAlign: 'center', lineHeight: 1.5 }}>
            {tr('pdf.disclaimer')}
          </Text>
        </View>

        <View style={{ marginTop: 40, textAlign: 'center' }}>
          <Text style={{ fontSize: 14, color: '#ec4899', fontWeight: 'bold' }}>
            PhotoMatchDestiny
          </Text>
          <Text style={{ fontSize: 10, color: '#9ca3af', marginTop: 5 }}>
            {tr('pdf.website')}
          </Text>
        </View>

        <Text style={styles.footer} fixed render={({ pageNumber }) => pageFooter(pageNumber)} />
      </Page>
    </Document>
  );
}
