/**
 * BaZi prose builder.
 *
 * Turns already-computed structured BaZi data + a locale into localized prose
 * for 6 languages (zh, en, ja, ko, es, fr). This NEVER recomputes any score —
 * it only reads them from the passed-in structured data and selects/interpolates
 * localized sentences.
 */

import type { Locale } from '@/lib/i18n/config';
import type { BaziAnalysisResult } from '@/types/bazi';
import {
  getShengXiaoRelation,
  getWuXingRelation,
  getDominantWuXing,
  type WuXingRelation,
} from '@/lib/bazi-calculation';
import { getShengXiaoName } from '@/lib/i18n/display/shengxiao';
import { getWuXingName } from '@/lib/i18n/display/wuxing';

type ShengXiaoRelation = 'best' | 'worst' | 'neutral';

type Fragments = {
  shengXiao: (e1: string, e2: string, score: number, rel: ShengXiaoRelation) => string;
  wuXing: (d1: string, d2: string, wrel: WuXingRelation, dom1: string, dom2: string) => string;
  ganZhi: (score: number) => string;
  overall: (score: number) => string;
  suggestions: (sx: number, wx: number, gz: number) => string[];
};

const FRAGMENTS: Record<Locale, Fragments> = {
  en: {
    shengXiao: (e1, e2, score, rel) => {
      if (score >= 85) {
        return `${e1} and ${e2} are considered an excellent pairing in Chinese astrology — a natural match. ${rel === 'best' ? `${e1} and ${e2} are harmoniously aligned, ` : ''}bringing out the best in each other and building a bright future together.`;
      }
      if (score >= 60) {
        return `${e1} and ${e2} are a decent pairing in Chinese zodiac compatibility. While not the most naturally aligned combination, genuine effort and communication can build a happy, lasting relationship.`;
      }
      return `${e1} and ${e2} have some traditional tension in Chinese astrology. ${rel === 'worst' ? 'This pairing may require more patience and adaptation. ' : ''}That said, real love transcends ancient charts — mutual respect and understanding can overcome any friction.`;
    },
    wuXing: (d1, d2, wrel, dom1, dom2) => {
      let core: string;
      switch (wrel) {
        case 'sheng1to2':
          core = `${d1} nourishes ${d2} — one partner naturally supports and energizes the other, a harmonious and nurturing dynamic.`;
          break;
        case 'sheng2to1':
          core = `${d2} nourishes ${d1} — one partner naturally supports and energizes the other, a harmonious and nurturing dynamic.`;
          break;
        case 'ke1to2':
          core = `${d1} controls ${d2}, which can create some friction that calls for mutual understanding and patience.`;
          break;
        case 'ke2to1':
          core = `${d2} controls ${d1}, which can create some friction that calls for mutual understanding and patience.`;
          break;
        case 'same':
          core = `Both share the ${d1} element — like-minded and prone to easy resonance.`;
          break;
        default:
          core = `The elemental relationship is calm and well-suited for growing together.`;
          break;
      }
      return `The two day-master elements are ${d1} and ${d2}. ${core} One is strong in ${dom1}, the other in ${dom2} — each with distinct strengths.`;
    },
    ganZhi: (score) => {
      if (score >= 80) {
        return `Your birth charts align in several places, with the heavenly stems and earthly branches working in close harmony — a rare and auspicious match. The reading points to a deep bond and the ability to support each other through a lifetime together.`;
      }
      if (score >= 60) {
        return `Your birth charts share some points of alignment and the overall configuration is sound. Not a flawless combination, but with care and effort you can build a happy, lasting union.`;
      }
      return `The alignment between your charts is moderate. Focus on communication and understanding in daily life, and let sincerity make up for any astrological gaps. The power of love can transcend it all.`;
    },
    overall: (score) => {
      if (score >= 85) {
        return `Congratulations! From a Chinese astrology perspective, you are a natural match with exceptional affinity. Your zodiac signs, five elements, and heavenly stems & earthly branches all show a high degree of harmony and complementarity. Cherish this rare connection and build a beautiful future together!`;
      }
      if (score >= 70) {
        return `From a Chinese astrology perspective, your pairing is a strong one. Not flawless, but deeply harmonious overall, with a solid foundation for lasting growth. With care and effort, you can build a life together.`;
      }
      if (score >= 55) {
        return `From a Chinese astrology perspective, your pairing is above average. There are strengths as well as areas that need adjustment, but overall this is a relationship that can grow and last. Communicate openly and lean into each other's strengths.`;
      }
      return `From a Chinese astrology perspective, your pairing comes with some challenges. But remember — astrology is only a reference. True love transcends it all. With sincerity and mutual acceptance, you can overcome any obstacle and find happiness together.`;
    },
    suggestions: (sx, wx, gz) => {
      const out: string[] = [];
      if (sx < 60) {
        out.push(`There is some zodiac tension — consider harmonizing your shared space with complementary colors and meaningful objects.`);
      }
      if (wx < 60) {
        out.push(`The five elements could be better balanced — clothing colors and accessories can help harmonize and strengthen your combined energy.`);
      }
      if (gz < 60) {
        out.push(`Chart alignment is moderate — choosing meaningful dates for important milestones can help strengthen the relationship.`);
      }
      if (out.length === 0) {
        out.push(`Your charts align beautifully — keep treating each other with sincerity and happiness will follow.`);
        out.push(`Lean into the moments when you both feel energized and aligned; they are your strongest foundation.`);
      }
      return out;
    },
  },

  zh: {
    shengXiao: (e1, e2, score, rel) => {
      if (score >= 85) {
        return `在中国生肖命理中，${e1}与${e2}是绝佳的一对——天作之合。${rel === 'best' ? `${e1}与${e2}彼此和谐相融，` : ''}你们能激发出对方最好的一面，携手共创光明的未来。`;
      }
      if (score >= 60) {
        return `在生肖相合度上，${e1}与${e2}是不错的一对。虽然不是最天然契合的组合，但真诚的付出与沟通，足以成就一段幸福而长久的感情。`;
      }
      return `在传统命理中，${e1}与${e2}之间略有一些张力。${rel === 'worst' ? '这样的组合或许需要更多耐心与磨合。' : ''}但真正的爱情超越古老的命盘——彼此尊重与理解，便能化解一切摩擦。`;
    },
    wuXing: (d1, d2, wrel, dom1, dom2) => {
      let core: string;
      switch (wrel) {
        case 'sheng1to2':
          core = `${d1}生${d2}——一方自然而然地滋养、激励着另一方，是和谐而温暖的互动。`;
          break;
        case 'sheng2to1':
          core = `${d2}生${d1}——一方自然而然地滋养、激励着另一方，是和谐而温暖的互动。`;
          break;
        case 'ke1to2':
          core = `${d1}克${d2}，彼此之间可能产生一些摩擦，需要多一份理解与耐心。`;
          break;
        case 'ke2to1':
          core = `${d2}克${d1}，彼此之间可能产生一些摩擦，需要多一份理解与耐心。`;
          break;
        case 'same':
          core = `两人同属${d1}——志趣相投，容易心有灵犀。`;
          break;
        default:
          core = `五行之间的关系平和，很适合携手共同成长。`;
          break;
      }
      return `两人的日主五行分别为${d1}与${d2}。${core} 一方以${dom1}为强，另一方以${dom2}见长——各有各的独特优势。`;
    },
    ganZhi: (score) => {
      if (score >= 80) {
        return `你们的八字命盘多处相合，天干地支之间紧密呼应、彼此和谐——是难得而吉祥的配对。命理显示你们缘分深厚，能够携手一生、相互扶持。`;
      }
      if (score >= 60) {
        return `你们的命盘有不少相合之处，整体格局稳妥。虽非完美无瑕的组合，但只要用心经营、彼此付出，便能成就一段幸福长久的结合。`;
      }
      return `你们命盘之间的契合度属于中等。在日常生活中多沟通、多体谅，让真诚弥补命理上的空缺。爱的力量足以超越一切。`;
    },
    overall: (score) => {
      if (score >= 85) {
        return `恭喜！从中国命理的角度看，你们是天作之合，缘分格外深厚。你们的生肖、五行以及天干地支都展现出高度的和谐与互补。请珍惜这份难得的缘分，携手共创美好的未来！`;
      }
      if (score >= 70) {
        return `从中国命理的角度看，你们是十分般配的一对。虽非完美无瑕，但整体十分和谐，拥有长久成长的坚实基础。只要用心经营、彼此付出，就能共度一生。`;
      }
      if (score >= 55) {
        return `从中国命理的角度看，你们的契合度高于平均水平。既有彼此的优势，也有需要磨合调整之处，但整体而言，这是一段能够成长、能够长久的感情。坦诚沟通，善用彼此的长处。`;
      }
      return `从中国命理的角度看，你们的组合伴随着一些挑战。但请记住——命理只是参考。真正的爱情超越一切。以真诚与彼此包容，你们便能克服任何障碍，共同找到属于你们的幸福。`;
    },
    suggestions: (sx, wx, gz) => {
      const out: string[] = [];
      if (sx < 60) {
        out.push(`生肖之间略有张力——不妨用相配的色彩与有意义的物件来调和你们共同的空间。`);
      }
      if (wx < 60) {
        out.push(`五行尚可更加平衡——衣着的色彩与配饰有助于调和并增强你们共同的能量。`);
      }
      if (gz < 60) {
        out.push(`命盘契合度属于中等——为重要的人生节点选择有意义的日子，有助于巩固你们的感情。`);
      }
      if (out.length === 0) {
        out.push(`你们的命盘契合得很美妙——继续以真诚相待，幸福自会随之而来。`);
        out.push(`多珍惜你们都感到活力满满、心意相通的时刻，那正是你们最坚实的基石。`);
      }
      return out;
    },
  },

  ja: {
    shengXiao: (e1, e2, score, rel) => {
      if (score >= 85) {
        return `中国の干支占いにおいて、${e1}と${e2}はこの上ない相性——まさに運命の組み合わせです。${rel === 'best' ? `${e1}と${e2}は調和よく響き合い、` : ''}互いの最良の面を引き出し合い、明るい未来を共に築いていけるでしょう。`;
      }
      if (score >= 60) {
        return `干支の相性において、${e1}と${e2}はなかなか良い組み合わせです。最も自然に噛み合う相性ではないかもしれませんが、誠実な努力と対話によって、幸せで長く続く関係を築くことができます。`;
      }
      return `伝統的な占いでは、${e1}と${e2}の間には少しばかりの緊張があります。${rel === 'worst' ? 'この組み合わせには、より多くの忍耐と歩み寄りが必要かもしれません。' : ''}とはいえ、本物の愛は古い命盤を超えていきます——互いの尊重と理解があれば、どんな摩擦も乗り越えられます。`;
    },
    wuXing: (d1, d2, wrel, dom1, dom2) => {
      let core: string;
      switch (wrel) {
        case 'sheng1to2':
          core = `${d1}が${d2}を生じます——一方がもう一方を自然に支え、活力を与える、調和に満ちた育みの関係です。`;
          break;
        case 'sheng2to1':
          core = `${d2}が${d1}を生じます——一方がもう一方を自然に支え、活力を与える、調和に満ちた育みの関係です。`;
          break;
        case 'ke1to2':
          core = `${d1}が${d2}を剋し、多少の摩擦が生じることがあります。互いの理解と忍耐が求められます。`;
          break;
        case 'ke2to1':
          core = `${d2}が${d1}を剋し、多少の摩擦が生じることがあります。互いの理解と忍耐が求められます。`;
          break;
        case 'same':
          core = `二人は共に${d1}の性質を持ちます——気が合い、自然と心が通い合いやすい関係です。`;
          break;
        default:
          core = `五行の関係は穏やかで、共に成長していくのにとても適しています。`;
          break;
      }
      return `二人の日主の五行はそれぞれ${d1}と${d2}です。${core} 一方は${dom1}に強く、もう一方は${dom2}に長けています——それぞれに際立った持ち味があります。`;
    },
    ganZhi: (score) => {
      if (score >= 80) {
        return `お二人の命盤は随所で調和し、天干地支が緊密に響き合っています——稀で縁起の良い組み合わせです。命理は深い絆と、生涯にわたって支え合える力を示しています。`;
      }
      if (score >= 60) {
        return `お二人の命盤にはいくつかの合致点があり、全体の構成も堅実です。完璧な組み合わせではないにせよ、思いやりと努力をもって、幸せで長く続く結びつきを築けます。`;
      }
      return `お二人の命盤の相性は中程度です。日々の暮らしの中で対話と理解を大切にし、誠実さで占いの隙間を埋めていきましょう。愛の力はすべてを超えていきます。`;
    },
    overall: (score) => {
      if (score >= 85) {
        return `おめでとうございます！中国占いの観点から見ると、お二人はまさに運命の組み合わせで、並外れた縁で結ばれています。干支、五行、天干地支のすべてが高い調和と相互補完を示しています。この稀有なご縁を大切に、素晴らしい未来を共に築いていってください！`;
      }
      if (score >= 70) {
        return `中国占いの観点から見ると、お二人はとても相性の良い組み合わせです。完璧ではないにせよ、全体として深く調和しており、長く育んでいける確かな土台があります。思いやりと努力をもって、共に人生を歩んでいけます。`;
      }
      if (score >= 55) {
        return `中国占いの観点から見ると、お二人の相性は平均を上回っています。強みもあれば調整が必要な面もありますが、全体としては成長し長続きできる関係です。率直に語り合い、互いの長所を活かしていきましょう。`;
      }
      return `中国占いの観点から見ると、お二人の組み合わせには少しの試練が伴います。けれど忘れないでください——占いはあくまで参考です。本物の愛はすべてを超えていきます。誠実さと互いを受け入れる心があれば、どんな障害も乗り越え、共に幸せを見つけられます。`;
    },
    suggestions: (sx, wx, gz) => {
      const out: string[] = [];
      if (sx < 60) {
        out.push(`干支に少し緊張があります——相性の良い色合いや意味のある品で、二人の共有空間を調和させてみましょう。`);
      }
      if (wx < 60) {
        out.push(`五行はもう少し整えられます——衣服の色やアクセサリーが、二人の合わさった気を調和させ、強めてくれます。`);
      }
      if (gz < 60) {
        out.push(`命盤の相性は中程度です——大切な節目に意味のある日を選ぶことで、二人の関係をより強められます。`);
      }
      if (out.length === 0) {
        out.push(`お二人の命盤は美しく調和しています——これからも誠実に向き合えば、幸せは自然とついてきます。`);
        out.push(`二人が共に活力を感じ、心が通い合う瞬間を大切にしてください。それがお二人の最も強い土台です。`);
      }
      return out;
    },
  },

  ko: {
    shengXiao: (e1, e2, score, rel) => {
      if (score >= 85) {
        return `중국 띠 운세에서 ${e1}과 ${e2}는 더없이 훌륭한 한 쌍——그야말로 천생연분입니다. ${rel === 'best' ? `${e1}과 ${e2}는 조화롭게 어우러져, ` : ''}서로의 가장 좋은 면을 이끌어내며 함께 밝은 미래를 만들어 갑니다.`;
      }
      if (score >= 60) {
        return `띠 궁합에서 ${e1}과 ${e2}는 꽤 괜찮은 한 쌍입니다. 가장 자연스럽게 맞아떨어지는 조합은 아닐지라도, 진심 어린 노력과 소통이 있다면 행복하고 오래가는 관계를 만들 수 있습니다.`;
      }
      return `전통 운세에서 ${e1}과 ${e2} 사이에는 약간의 긴장이 있습니다. ${rel === 'worst' ? '이 조합은 더 많은 인내와 적응이 필요할 수 있습니다. ' : ''}그렇지만 진정한 사랑은 오래된 명반을 넘어섭니다——서로의 존중과 이해가 있다면 어떤 마찰도 극복할 수 있습니다.`;
    },
    wuXing: (d1, d2, wrel, dom1, dom2) => {
      let core: string;
      switch (wrel) {
        case 'sheng1to2':
          core = `${d1}이(가) ${d2}을(를) 낳습니다——한쪽이 다른 한쪽을 자연스럽게 받쳐주고 북돋워 주는, 조화롭고 따뜻한 관계입니다.`;
          break;
        case 'sheng2to1':
          core = `${d2}이(가) ${d1}을(를) 낳습니다——한쪽이 다른 한쪽을 자연스럽게 받쳐주고 북돋워 주는, 조화롭고 따뜻한 관계입니다.`;
          break;
        case 'ke1to2':
          core = `${d1}이(가) ${d2}을(를) 극하여 약간의 마찰이 생길 수 있으며, 서로의 이해와 인내가 필요합니다.`;
          break;
        case 'ke2to1':
          core = `${d2}이(가) ${d1}을(를) 극하여 약간의 마찰이 생길 수 있으며, 서로의 이해와 인내가 필요합니다.`;
          break;
        case 'same':
          core = `두 사람 모두 ${d1} 기운을 지녔습니다——마음이 잘 통하고 쉽게 공감하는 사이입니다.`;
          break;
        default:
          core = `오행의 관계가 평온하여 함께 성장해 나가기에 더없이 좋습니다.`;
          break;
      }
      return `두 사람의 일간 오행은 각각 ${d1}과 ${d2}입니다. ${core} 한쪽은 ${dom1}에 강하고, 다른 한쪽은 ${dom2}에 뛰어납니다——저마다 뚜렷한 강점을 지니고 있습니다.`;
    },
    ganZhi: (score) => {
      if (score >= 80) {
        return `두 분의 사주 명반은 여러 곳에서 조화를 이루고, 천간과 지지가 긴밀하게 어우러집니다——드물고 상서로운 조합입니다. 명리는 깊은 인연과 평생 서로를 받쳐줄 수 있는 힘을 보여줍니다.`;
      }
      if (score >= 60) {
        return `두 분의 명반에는 어울리는 점이 여럿 있고 전체적인 구성도 탄탄합니다. 완벽한 조합은 아닐지라도, 정성과 노력을 더하면 행복하고 오래가는 결합을 이룰 수 있습니다.`;
      }
      return `두 분 명반의 궁합은 중간 정도입니다. 일상에서 소통과 이해를 소중히 하고, 진심으로 운세의 틈을 메워 가세요. 사랑의 힘은 그 모든 것을 넘어섭니다.`;
    },
    overall: (score) => {
      if (score >= 85) {
        return `축하합니다! 중국 운세의 관점에서 보면, 두 분은 천생연분이며 남다른 깊은 인연으로 맺어져 있습니다. 띠, 오행, 천간지지 모두가 높은 조화와 상호 보완을 보여줍니다. 이 귀한 인연을 소중히 여기며 함께 아름다운 미래를 만들어 가세요!`;
      }
      if (score >= 70) {
        return `중국 운세의 관점에서 보면, 두 분은 아주 잘 어울리는 한 쌍입니다. 완벽하지는 않더라도 전체적으로 깊이 조화로우며, 오래 성장해 나갈 든든한 토대를 지녔습니다. 정성과 노력을 더한다면 함께 삶을 꾸려 갈 수 있습니다.`;
      }
      if (score >= 55) {
        return `중국 운세의 관점에서 보면, 두 분의 궁합은 평균을 웃돕니다. 강점도 있고 맞춰 나가야 할 부분도 있지만, 전체적으로는 성장하고 오래갈 수 있는 관계입니다. 솔직하게 소통하고 서로의 장점에 기대어 보세요.`;
      }
      return `중국 운세의 관점에서 보면, 두 분의 조합에는 약간의 도전이 따릅니다. 하지만 기억하세요——운세는 참고일 뿐입니다. 진정한 사랑은 그 모든 것을 넘어섭니다. 진심과 서로를 받아들이는 마음이 있다면, 어떤 장애물도 넘어 함께 행복을 찾을 수 있습니다.`;
    },
    suggestions: (sx, wx, gz) => {
      const out: string[] = [];
      if (sx < 60) {
        out.push(`띠 사이에 약간의 긴장이 있습니다——어울리는 색과 의미 있는 물건으로 두 분의 공간을 조화롭게 꾸며 보세요.`);
      }
      if (wx < 60) {
        out.push(`오행은 좀 더 균형을 이룰 수 있습니다——옷의 색상과 액세서리가 두 분의 합쳐진 기운을 조화롭게 하고 북돋워 줍니다.`);
      }
      if (gz < 60) {
        out.push(`명반의 궁합은 중간 정도입니다——중요한 순간에 의미 있는 날을 고르면 두 분의 관계를 더욱 단단히 할 수 있습니다.`);
      }
      if (out.length === 0) {
        out.push(`두 분의 명반은 아름답게 어우러집니다——앞으로도 진심으로 서로를 대한다면 행복은 자연스레 따라옵니다.`);
        out.push(`두 사람이 함께 활력을 느끼고 마음이 통하는 순간을 소중히 하세요. 그것이 두 분의 가장 든든한 토대입니다.`);
      }
      return out;
    },
  },

  es: {
    shengXiao: (e1, e2, score, rel) => {
      if (score >= 85) {
        return `${e1} y ${e2} se consideran una pareja excelente en la astrología china — una unión natural. ${rel === 'best' ? `${e1} y ${e2} están en armonía, ` : ''}sacando lo mejor el uno del otro y construyendo juntos un futuro brillante.`;
      }
      if (score >= 60) {
        return `${e1} y ${e2} forman una pareja decente en la compatibilidad del zodiaco chino. Aunque no es la combinación más naturalmente afín, el esfuerzo sincero y la comunicación pueden construir una relación feliz y duradera.`;
      }
      return `${e1} y ${e2} tienen cierta tensión tradicional en la astrología china. ${rel === 'worst' ? 'Esta unión puede requerir más paciencia y adaptación. ' : ''}Dicho esto, el amor verdadero trasciende las cartas antiguas — el respeto y la comprensión mutuos pueden superar cualquier fricción.`;
    },
    wuXing: (d1, d2, wrel, dom1, dom2) => {
      let core: string;
      switch (wrel) {
        case 'sheng1to2':
          core = `${d1} nutre a ${d2} — una persona apoya y da energía a la otra de forma natural, una dinámica armoniosa y nutritiva.`;
          break;
        case 'sheng2to1':
          core = `${d2} nutre a ${d1} — una persona apoya y da energía a la otra de forma natural, una dinámica armoniosa y nutritiva.`;
          break;
        case 'ke1to2':
          core = `${d1} controla a ${d2}, lo que puede crear cierta fricción que exige comprensión y paciencia mutuas.`;
          break;
        case 'ke2to1':
          core = `${d2} controla a ${d1}, lo que puede crear cierta fricción que exige comprensión y paciencia mutuas.`;
          break;
        case 'same':
          core = `Ambos comparten el elemento ${d1} — almas afines y propensas a una fácil sintonía.`;
          break;
        default:
          core = `La relación entre los elementos es serena y muy propicia para crecer juntos.`;
          break;
      }
      return `Los dos elementos del amo del día son ${d1} y ${d2}. ${core} Uno destaca en ${dom1} y el otro en ${dom2} — cada uno con fortalezas propias.`;
    },
    ganZhi: (score) => {
      if (score >= 80) {
        return `Sus cartas natales se alinean en varios puntos, con los troncos celestes y las ramas terrestres en estrecha armonía — una unión rara y auspiciosa. La lectura apunta a un vínculo profundo y a la capacidad de apoyarse mutuamente durante toda una vida juntos.`;
      }
      if (score >= 60) {
        return `Sus cartas natales comparten algunos puntos de alineación y la configuración general es sólida. No es una combinación perfecta, pero con cuidado y esfuerzo pueden construir una unión feliz y duradera.`;
      }
      return `La alineación entre sus cartas es moderada. Cuiden la comunicación y la comprensión en el día a día, y dejen que la sinceridad compense cualquier vacío astrológico. El poder del amor puede trascenderlo todo.`;
    },
    overall: (score) => {
      if (score >= 85) {
        return `¡Felicidades! Desde la perspectiva de la astrología china, son una unión natural con una afinidad excepcional. Sus signos del zodiaco, los cinco elementos y los troncos celestes y ramas terrestres muestran un alto grado de armonía y complementariedad. ¡Aprecien esta conexión poco común y construyan juntos un futuro hermoso!`;
      }
      if (score >= 70) {
        return `Desde la perspectiva de la astrología china, forman una pareja fuerte. No es perfecta, pero en conjunto es profundamente armoniosa, con una base sólida para crecer de forma duradera. Con cuidado y esfuerzo, pueden construir una vida juntos.`;
      }
      if (score >= 55) {
        return `Desde la perspectiva de la astrología china, su compatibilidad está por encima del promedio. Hay fortalezas y también aspectos que necesitan ajuste, pero en conjunto es una relación que puede crecer y perdurar. Comuníquense con franqueza y apóyense en las fortalezas del otro.`;
      }
      return `Desde la perspectiva de la astrología china, su unión conlleva algunos desafíos. Pero recuerden — la astrología es solo una referencia. El amor verdadero lo trasciende todo. Con sinceridad y aceptación mutua, pueden superar cualquier obstáculo y encontrar juntos la felicidad.`;
    },
    suggestions: (sx, wx, gz) => {
      const out: string[] = [];
      if (sx < 60) {
        out.push(`Hay cierta tensión en el zodiaco — consideren armonizar su espacio compartido con colores complementarios y objetos significativos.`);
      }
      if (wx < 60) {
        out.push(`Los cinco elementos podrían equilibrarse mejor — los colores de la ropa y los accesorios pueden ayudar a armonizar y fortalecer su energía conjunta.`);
      }
      if (gz < 60) {
        out.push(`La alineación de las cartas es moderada — elegir fechas significativas para los momentos importantes puede ayudar a fortalecer la relación.`);
      }
      if (out.length === 0) {
        out.push(`Sus cartas se alinean maravillosamente — sigan tratándose con sinceridad y la felicidad llegará sola.`);
        out.push(`Aprovechen los momentos en que ambos se sienten llenos de energía y en sintonía; son su base más firme.`);
      }
      return out;
    },
  },

  fr: {
    shengXiao: (e1, e2, score, rel) => {
      if (score >= 85) {
        return `${e1} et ${e2} forment un duo d'exception dans l'astrologie chinoise — une union toute naturelle. ${rel === 'best' ? `${e1} et ${e2} sont en parfaite harmonie, ` : ''}révélant le meilleur de l'un et de l'autre et bâtissant ensemble un avenir radieux.`;
      }
      if (score >= 60) {
        return `${e1} et ${e2} forment un duo honorable dans la compatibilité du zodiaque chinois. Ce n'est pas la combinaison la plus naturellement accordée, mais un effort sincère et une bonne communication peuvent bâtir une relation heureuse et durable.`;
      }
      return `${e1} et ${e2} connaissent une certaine tension traditionnelle dans l'astrologie chinoise. ${rel === 'worst' ? 'Cette union peut demander davantage de patience et d\u2019adaptation. ' : ''}Cela dit, l'amour véritable transcende les anciens thèmes — le respect et la compréhension mutuels peuvent surmonter toute friction.`;
    },
    wuXing: (d1, d2, wrel, dom1, dom2) => {
      let core: string;
      switch (wrel) {
        case 'sheng1to2':
          core = `${d1} nourrit ${d2} — l'un soutient et stimule naturellement l'autre, une dynamique harmonieuse et bienveillante.`;
          break;
        case 'sheng2to1':
          core = `${d2} nourrit ${d1} — l'un soutient et stimule naturellement l'autre, une dynamique harmonieuse et bienveillante.`;
          break;
        case 'ke1to2':
          core = `${d1} domine ${d2}, ce qui peut créer quelques frictions appelant compréhension et patience mutuelles.`;
          break;
        case 'ke2to1':
          core = `${d2} domine ${d1}, ce qui peut créer quelques frictions appelant compréhension et patience mutuelles.`;
          break;
        case 'same':
          core = `Tous deux partagent l'élément ${d1} — des esprits accordés, enclins à une entente spontanée.`;
          break;
        default:
          core = `La relation entre les éléments est paisible et tout à fait propice à grandir ensemble.`;
          break;
      }
      return `Les deux éléments du maître du jour sont ${d1} et ${d2}. ${core} L'un brille en ${dom1}, l'autre en ${dom2} — chacun avec ses forces propres.`;
    },
    ganZhi: (score) => {
      if (score >= 80) {
        return `Vos thèmes de naissance s'accordent en plusieurs points, les troncs célestes et les branches terrestres œuvrant en étroite harmonie — une union rare et de bon augure. La lecture annonce un lien profond et la capacité de vous soutenir toute une vie durant.`;
      }
      if (score >= 60) {
        return `Vos thèmes de naissance partagent quelques points d'accord et la configuration d'ensemble est solide. Ce n'est pas une combinaison parfaite, mais avec attention et effort vous pouvez bâtir une union heureuse et durable.`;
      }
      return `L'accord entre vos thèmes est modéré. Soignez la communication et la compréhension au quotidien, et laissez la sincérité combler les éventuelles lacunes astrologiques. La force de l'amour peut tout transcender.`;
    },
    overall: (score) => {
      if (score >= 85) {
        return `Félicitations ! Du point de vue de l'astrologie chinoise, vous formez une union naturelle d'une affinité exceptionnelle. Vos signes du zodiaque, les cinq éléments ainsi que les troncs célestes et branches terrestres témoignent tous d'un haut degré d'harmonie et de complémentarité. Chérissez ce lien rare et bâtissez ensemble un bel avenir !`;
      }
      if (score >= 70) {
        return `Du point de vue de l'astrologie chinoise, vous formez un couple solide. Ce n'est pas parfait, mais l'ensemble est profondément harmonieux, avec une base solide pour grandir dans la durée. Avec attention et effort, vous pouvez construire une vie à deux.`;
      }
      if (score >= 55) {
        return `Du point de vue de l'astrologie chinoise, votre compatibilité est au-dessus de la moyenne. Il y a des forces ainsi que des points à ajuster, mais dans l'ensemble c'est une relation qui peut grandir et durer. Communiquez ouvertement et appuyez-vous sur les forces de l'autre.`;
      }
      return `Du point de vue de l'astrologie chinoise, votre union s'accompagne de quelques défis. Mais souvenez-vous — l'astrologie n'est qu'une référence. L'amour véritable transcende tout. Avec sincérité et acceptation mutuelle, vous pouvez surmonter tout obstacle et trouver le bonheur ensemble.`;
    },
    suggestions: (sx, wx, gz) => {
      const out: string[] = [];
      if (sx < 60) {
        out.push(`Il existe une certaine tension zodiacale — pensez à harmoniser votre espace commun avec des couleurs complémentaires et des objets qui ont du sens.`);
      }
      if (wx < 60) {
        out.push(`Les cinq éléments gagneraient à être mieux équilibrés — les couleurs des vêtements et les accessoires peuvent aider à harmoniser et renforcer votre énergie commune.`);
      }
      if (gz < 60) {
        out.push(`L'accord des thèmes est modéré — choisir des dates qui ont du sens pour les grandes étapes peut aider à renforcer la relation.`);
      }
      if (out.length === 0) {
        out.push(`Vos thèmes s'accordent à merveille — continuez à vous traiter avec sincérité et le bonheur suivra.`);
        out.push(`Appuyez-vous sur les moments où vous vous sentez tous deux pleins d'énergie et accordés ; ils sont votre socle le plus solide.`);
      }
      return out;
    },
  },
};

export function buildBaziProse(
  analysis: BaziAnalysisResult,
  locale: Locale,
): {
  shengXiao: string;
  wuXing: string;
  ganZhi: string;
  overall: string;
  suggestions: string[];
} {
  const f = FRAGMENTS[locale];

  const sx1 = analysis.person1.shengXiao;
  const sx2 = analysis.person2.shengXiao;
  const e1 = getShengXiaoName(sx1, locale);
  const e2 = getShengXiaoName(sx2, locale);
  const rel = getShengXiaoRelation(sx1, sx2);

  const d1 = getWuXingName(analysis.person1.dayGanWuXing, locale);
  const d2 = getWuXingName(analysis.person2.dayGanWuXing, locale);
  const wrel = getWuXingRelation(analysis.person1.dayGanWuXing, analysis.person2.dayGanWuXing);
  const dom1 = getWuXingName(getDominantWuXing(analysis.person1.wuXing), locale);
  const dom2 = getWuXingName(getDominantWuXing(analysis.person2.wuXing), locale);

  const { score, shengXiaoScore, wuXingScore, ganZhiScore } = analysis.compatibility;

  return {
    shengXiao: f.shengXiao(e1, e2, shengXiaoScore, rel),
    wuXing: f.wuXing(d1, d2, wrel, dom1, dom2),
    ganZhi: f.ganZhi(ganZhiScore),
    overall: f.overall(score),
    suggestions: f.suggestions(shengXiaoScore, wuXingScore, ganZhiScore),
  };
}
