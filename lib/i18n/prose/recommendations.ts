/**
 * Relationship Insights / recommendations prose builder.
 *
 * Produces the localized recommendations list for 6 languages
 * (zh, en, ja, ko, es, fr). This NEVER recomputes any score — it only reads
 * already-computed structured data and selects localized sentences. The BaZi
 * suggestions are reused directly from buildBaziProse, which returns them
 * already localized.
 */

import type { Locale } from '@/lib/i18n/config';
import type { OverallResult } from '@/types/analysis';
import { buildBaziProse } from '@/lib/i18n/prose/bazi';

type Fragments = {
  personalityHigh: string;
  personalityLow: string;
  intimacyHigh: string;
  intimacyLow: string;
  summaryHigh: string;
  summaryMid: string;
  summaryLow: string;
};

const FRAGMENTS: Record<Locale, Fragments> = {
  en: {
    personalityHigh: `Your personalities complement each other beautifully — a key foundation for a lasting relationship. Keep communicating openly to make your bond even stronger.`,
    personalityLow: `There are some personality differences. Lean into open conversation, and understand and respect each other's individual traits.`,
    intimacyHigh: `Your photo shows a high level of intimacy — this natural, effortless warmth is worth cherishing.`,
    intimacyLow: `Try adding more everyday interaction and shared moments to deepen your chemistry and closeness.`,
    summaryHigh: `All things considered, you are a wonderfully matched pair! Cherish this connection, nurture it with care, and a happy future awaits.`,
    summaryMid: `You have a strong foundation of compatibility. Keep treating each other with sincerity and growing together — the future looks bright!`,
    summaryLow: `Your compatibility is moderate, but true love can transcend anything. With mutual love and acceptance, you can build your own kind of happiness.`,
  },

  zh: {
    personalityHigh: `你们的性格相得益彰，彼此互补——这是一段长久感情的重要基石。继续保持坦诚的沟通，让你们的羁绊更加牢固。`,
    personalityLow: `你们的性格存在一些差异。多一些坦诚的交流，理解并尊重彼此独特的性格特质。`,
    intimacyHigh: `你们的照片透出很高的亲密度——这份自然而然、不费力气的温暖，值得好好珍惜。`,
    intimacyLow: `不妨多增加一些日常的互动与共同的时光，让你们之间的默契与亲近更进一步。`,
    summaryHigh: `综合来看，你们是非常般配的一对！珍惜这份缘分，用心经营，幸福的未来正在等着你们。`,
    summaryMid: `你们拥有坚实的契合基础。继续以真诚相待、共同成长——未来一片光明！`,
    summaryLow: `你们的契合度属于中等，但真爱能够超越一切。只要彼此相爱、相互包容，你们也能创造属于自己的那份幸福。`,
  },

  ja: {
    personalityHigh: `お二人の性格は見事に補い合っています——これは長く続く関係の大切な土台です。これからも率直に語り合い、二人の絆をさらに深めていきましょう。`,
    personalityLow: `お二人の性格には少し違いがあります。率直な対話を大切にし、互いの個性を理解し尊重し合いましょう。`,
    intimacyHigh: `お二人の写真からは高い親密さが伝わってきます——この自然で気負いのない温もりは、大切にする価値があります。`,
    intimacyLow: `日々のふれあいや共に過ごす時間をもう少し増やして、二人の相性と距離感をさらに深めていきましょう。`,
    summaryHigh: `総合的に見て、お二人はとても相性の良い組み合わせです！このご縁を大切に、心を込めて育んでいけば、幸せな未来が待っています。`,
    summaryMid: `お二人には確かな相性の土台があります。これからも誠実に向き合い、共に成長していきましょう——未来は明るいです！`,
    summaryLow: `お二人の相性は中程度ですが、本物の愛はすべてを超えていきます。互いに愛し受け入れ合えば、お二人だけの幸せのかたちを築いていけます。`,
  },

  ko: {
    personalityHigh: `두 분의 성격은 서로를 멋지게 보완해 줍니다——오래가는 관계의 중요한 토대입니다. 앞으로도 솔직하게 소통하며 두 분의 유대를 더욱 단단히 하세요.`,
    personalityLow: `두 분의 성격에는 약간의 차이가 있습니다. 솔직한 대화에 마음을 열고, 서로의 고유한 개성을 이해하고 존중해 주세요.`,
    intimacyHigh: `두 분의 사진에서는 높은 친밀감이 느껴집니다——이 자연스럽고 꾸밈없는 따뜻함은 소중히 간직할 가치가 있습니다.`,
    intimacyLow: `일상의 교감과 함께하는 시간을 조금 더 늘려, 두 분의 호흡과 가까움을 한층 깊게 만들어 보세요.`,
    summaryHigh: `종합해 보면, 두 분은 더없이 잘 어울리는 한 쌍입니다! 이 인연을 소중히 여기고 정성껏 가꿔 나가면, 행복한 미래가 기다리고 있습니다.`,
    summaryMid: `두 분에게는 탄탄한 궁합의 토대가 있습니다. 앞으로도 진심으로 서로를 대하며 함께 성장해 나가세요——미래는 밝습니다!`,
    summaryLow: `두 분의 궁합은 중간 정도이지만, 진정한 사랑은 그 무엇도 넘어섭니다. 서로 사랑하고 받아들인다면, 두 분만의 행복을 만들어 갈 수 있습니다.`,
  },

  es: {
    personalityHigh: `Sus personalidades se complementan de maravilla — una base clave para una relación duradera. Sigan comunicándose con franqueza para fortalecer aún más su vínculo.`,
    personalityLow: `Hay algunas diferencias de personalidad. Apuéstenle a la conversación abierta, y comprendan y respeten los rasgos individuales del otro.`,
    intimacyHigh: `Su foto muestra un alto nivel de intimidad — esa calidez natural y espontánea vale la pena atesorarla.`,
    intimacyLow: `Intenten sumar más interacción cotidiana y momentos compartidos para profundizar su química y cercanía.`,
    summaryHigh: `Considerándolo todo, ¡son una pareja maravillosamente compenetrada! Aprecien esta conexión, cultívenla con cariño y un futuro feliz les espera.`,
    summaryMid: `Tienen una sólida base de compatibilidad. Sigan tratándose con sinceridad y creciendo juntos — ¡el futuro se ve brillante!`,
    summaryLow: `Su compatibilidad es moderada, pero el amor verdadero puede trascenderlo todo. Con amor y aceptación mutuos, pueden construir su propia forma de felicidad.`,
  },

  fr: {
    personalityHigh: `Vos personnalités se complètent à merveille — un socle essentiel pour une relation durable. Continuez à communiquer ouvertement pour rendre votre lien encore plus fort.`,
    personalityLow: `Il existe quelques différences de personnalité. Misez sur un dialogue ouvert, et comprenez et respectez les traits propres à chacun.`,
    intimacyHigh: `Votre photo révèle un haut niveau d'intimité — cette chaleur naturelle et spontanée mérite d'être chérie.`,
    intimacyLow: `Essayez d'ajouter davantage d'interactions au quotidien et de moments partagés pour approfondir votre complicité et votre proximité.`,
    summaryHigh: `Tout bien considéré, vous formez un couple merveilleusement assorti ! Chérissez ce lien, cultivez-le avec soin, et un avenir heureux vous attend.`,
    summaryMid: `Vous avez une solide base de compatibilité. Continuez à vous traiter avec sincérité et à grandir ensemble — l'avenir s'annonce radieux !`,
    summaryLow: `Votre compatibilité est modérée, mais l'amour véritable peut tout transcender. Avec amour et acceptation mutuels, vous pouvez bâtir votre propre bonheur.`,
  },
};

export function buildRecommendations(result: OverallResult, locale: Locale): string[] {
  const f = FRAGMENTS[locale];
  const recommendations: string[] = [];

  const personalityScore = result.aiAnalysis.personality.compatibilityScore;
  if (personalityScore >= 85) {
    recommendations.push(f.personalityHigh);
  } else if (personalityScore < 70) {
    recommendations.push(f.personalityLow);
  }

  const intimacyScore = result.aiAnalysis.intimacy.score;
  if (intimacyScore >= 85) {
    recommendations.push(f.intimacyHigh);
  } else if (intimacyScore < 70) {
    recommendations.push(f.intimacyLow);
  }

  recommendations.push(...buildBaziProse(result.baziAnalysis, locale).suggestions);

  const summaryScore = result.overallScore;
  if (summaryScore >= 80) {
    recommendations.push(f.summaryHigh);
  } else if (summaryScore >= 70) {
    recommendations.push(f.summaryMid);
  } else {
    recommendations.push(f.summaryLow);
  }

  return recommendations;
}
