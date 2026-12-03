/**
 * Western-zodiac prose builder.
 *
 * Turns already-computed structured zodiac data + a locale into localized prose.
 * It does NOT recompute any scores — it only reads them from the passed-in
 * ZodiacAnalysisResult and selects/interpolates localized sentences.
 */

import type { Locale } from '@/lib/i18n/config';
import type { ZodiacAnalysisResult, ZodiacElement, ZodiacModality } from '@/types/zodiac';
import { getZodiacElementRelation } from '@/lib/zodiac-calculation';
import { getSignName, getElementName, getModalityName } from '@/lib/i18n/display/zodiac';

type Fragments = {
  element: (
    s1: string,
    s2: string,
    el1: string,
    el2: string,
    e1: ZodiacElement,
    e2: ZodiacElement,
    elementScore: number
  ) => string;
  modality: (
    s1: string,
    s2: string,
    m1: string,
    m2: string,
    rm1: ZodiacModality,
    rm2: ZodiacModality
  ) => string;
  emotional: (e1: ZodiacElement, e2: ZodiacElement) => string;
  overall: (s1: string, s2: string, score: number) => string;
  strengths: (elementScore: number, modalityScore: number, sameElement: boolean) => string[];
  challenges: (elementScore: number, modalityScore: number) => string[];
};

const FRAGMENTS: Record<Locale, Fragments> = {
  en: {
    element: (s1, s2, el1, el2, e1, e2, elementScore) => {
      if (e1 === e2) {
        return `Both ${s1} and ${s2} are ${el1} signs, so you instinctively understand each other's rhythm and emotional language. This shared element creates an easy, natural sense of familiarity.`;
      }
      if (elementScore >= 88) {
        return `${s1}'s ${el1} energy and ${s2}'s ${el2} energy are a classic complementary pairing — one fuels the other. ${
          e1 === 'Fire' || e2 === 'Fire'
            ? 'Fire brings passion while Air brings ideas and lightness.'
            : 'Earth brings stability while Water brings depth and emotion.'
        } Together you balance beautifully.`;
      }
      if (elementScore >= 70) {
        return `${s1} (${el1}) and ${s2} (${el2}) blend two different energies. With a little awareness, your contrasts become a source of growth rather than friction.`;
      }
      return `${s1}'s ${el1} nature and ${s2}'s ${el2} nature pull in different directions, which can spark intensity. When you honor each other's pace, that very difference becomes magnetic.`;
    },
    modality: (s1, s2, m1, m2, rm1, rm2) => {
      if (rm1 === rm2) {
        return `Both of you share a ${m1} approach to life. ${
          rm1 === 'Cardinal'
            ? 'You are both initiators, full of drive — just take turns leading.'
            : rm1 === 'Fixed'
            ? 'You are both determined and loyal, though you may need to practice flexibility with each other.'
            : 'You are both adaptable and go-with-the-flow, keeping the relationship fresh and easygoing.'
        }`;
      }
      return `${s1} is ${m1} while ${s2} is ${m2}. This difference is actually a strength — one of you brings momentum and direction, the other brings balance and adaptability, so you naturally cover each other's blind spots.`;
    },
    emotional: (e1, e2) => {
      const waterInvolved = e1 === 'Water' || e2 === 'Water';
      const fireInvolved = e1 === 'Fire' || e2 === 'Fire';
      if (waterInvolved && fireInvolved) {
        return `Your emotional styles differ — one leads with feeling and intuition, the other with warmth and spontaneity. Communicating openly about needs turns this contrast into deep passion.`;
      }
      if (e1 === e2 && e1 === 'Water') {
        return `You both feel deeply and intuitively, creating a profound emotional bond. Just be mindful to give each other space when emotions run high.`;
      }
      return `Your emotional wiring is well-aligned, making it easy to feel seen and supported by one another. This creates a comfortable, secure connection.`;
    },
    overall: (s1, s2, score) => {
      if (score >= 85) {
        return `${s1} and ${s2} make a radiant astrological pair. The stars align in your favor — you share natural chemistry, emotional understanding, and a complementary energy that helps you grow together. This is a connection worth cherishing.`;
      }
      if (score >= 72) {
        return `${s1} and ${s2} are a strong astrological match. You balance each other well, and with open communication your differences become your greatest strengths. A promising foundation for lasting love.`;
      }
      return `${s1} and ${s2} are an intriguing astrological pairing. Your contrasts create spark and intensity. With patience and mutual respect, this is a relationship that can deepen into something powerful and transformative.`;
    },
    strengths: (elementScore, modalityScore, sameElement) => {
      const out: string[] = [];
      if (elementScore >= 85) out.push(`Natural elemental chemistry and intuitive understanding`);
      if (modalityScore >= 80) out.push(`Complementary approaches that cover each other's blind spots`);
      if (sameElement) out.push(`Shared emotional language and effortless familiarity`);
      if (out.length === 0) out.push(`A dynamic that keeps the relationship exciting and alive`);
      return out;
    },
    challenges: (elementScore, modalityScore) => {
      const out: string[] = [];
      if (elementScore < 65) out.push(`Different elemental energies may require conscious balancing`);
      if (modalityScore < 70) out.push(`Shared stubborn streak — practice flexibility with each other`);
      if (out.length === 0) out.push(`Keep nurturing open communication to maintain your harmony`);
      return out;
    },
  },

  zh: {
    element: (s1, s2, el1, el2, e1, e2, elementScore) => {
      if (e1 === e2) {
        return `${s1}和${s2}同为${el1}象星座，你们能本能地读懂彼此的节奏与情感语言。这份共通的元素带来轻松而自然的默契感。`;
      }
      if (elementScore >= 88) {
        return `${s1}的${el1}能量与${s2}的${el2}能量是经典的互补组合——彼此相互成就。${
          e1 === 'Fire' || e2 === 'Fire'
            ? '火象带来激情，风象带来灵感与轻盈。'
            : '土象带来稳定，水象带来深度与情感。'
        }你们在一起能达成美妙的平衡。`;
      }
      if (elementScore >= 70) {
        return `${s1}（${el1}）与${s2}（${el2}）融合了两种不同的能量。只要多一点觉察，你们的差异便会成为成长的养分，而非摩擦的来源。`;
      }
      return `${s1}的${el1}特质与${s2}的${el2}特质朝着不同方向拉扯，也因此容易擦出火花。当你们尊重彼此的步调，这份差异反而会化作强烈的吸引力。`;
    },
    modality: (s1, s2, m1, m2, rm1, rm2) => {
      if (rm1 === rm2) {
        return `你们都以${m1}的方式面对生活。${
          rm1 === 'Cardinal'
            ? '你们都是充满干劲的开创者——记得轮流来主导。'
            : rm1 === 'Fixed'
            ? '你们都坚定而忠诚，只是需要练习对彼此多一些灵活与包容。'
            : '你们都随和而懂得顺势而为，让这段关系始终新鲜、轻松自在。'
        }`;
      }
      return `${s1}是${m1}，而${s2}是${m2}。这份差异其实是一种优势——一方带来动力与方向，另一方带来平衡与适应力，你们自然地补足了彼此的盲点。`;
    },
    emotional: (e1, e2) => {
      const waterInvolved = e1 === 'Water' || e2 === 'Water';
      const fireInvolved = e1 === 'Fire' || e2 === 'Fire';
      if (waterInvolved && fireInvolved) {
        return `你们的情感表达方式不尽相同——一方以感受与直觉为先，另一方以温暖与热情率性为引。坦诚地沟通彼此的需求，会把这份反差升华为深切的激情。`;
      }
      if (e1 === e2 && e1 === 'Water') {
        return `你们都感受细腻、凭直觉去爱，由此建立起深厚的情感连结。只需留意，在情绪高涨时给彼此一点空间。`;
      }
      return `你们的情感频率契合得恰到好处，很容易感到被对方看见与支持。这营造出一种舒适而安稳的连结。`;
    },
    overall: (s1, s2, score) => {
      if (score >= 85) {
        return `${s1}与${s2}是一对光芒四射的星座组合。星象眷顾着你们——你们拥有天然的默契、情感上的理解，以及助你们共同成长的互补能量。这是一段值得珍惜的缘分。`;
      }
      if (score >= 72) {
        return `${s1}与${s2}是契合度很高的星座配对。你们彼此平衡，只要坦诚沟通，差异便会化作你们最大的优势。这是通往长久爱情的美好基石。`;
      }
      return `${s1}与${s2}是一对耐人寻味的星座组合。你们的反差擦出火花与张力。只要怀着耐心与相互尊重，这段关系便能沉淀为深厚而富有蜕变力量的联结。`;
    },
    strengths: (elementScore, modalityScore, sameElement) => {
      const out: string[] = [];
      if (elementScore >= 85) out.push(`天然的元素默契与直觉般的相互理解`);
      if (modalityScore >= 80) out.push(`互补的处事方式，恰好补足彼此的盲点`);
      if (sameElement) out.push(`共通的情感语言与毫不费力的熟悉感`);
      if (out.length === 0) out.push(`一种让关系始终鲜活而充满活力的互动`);
      return out;
    },
    challenges: (elementScore, modalityScore) => {
      const out: string[] = [];
      if (elementScore < 65) out.push(`不同的元素能量，需要有意识地去平衡`);
      if (modalityScore < 70) out.push(`同样倔强的一面——要练习对彼此多些灵活`);
      if (out.length === 0) out.push(`持续用心经营坦诚的沟通，以维系你们的和谐`);
      return out;
    },
  },

  ja: {
    element: (s1, s2, el1, el2, e1, e2, elementScore) => {
      if (e1 === e2) {
        return `${s1}と${s2}はどちらも${el1}のサインなので、お互いのリズムや感情の言葉を本能的に理解し合えます。この共通のエレメントが、自然で心地よい親近感を生み出します。`;
      }
      if (elementScore >= 88) {
        return `${s1}の${el1}のエネルギーと${s2}の${el2}のエネルギーは、互いを高め合う王道の補完ペアです。${
          e1 === 'Fire' || e2 === 'Fire'
            ? '火は情熱を、風はアイデアと軽やかさをもたらします。'
            : '地は安定を、水は深さと感情をもたらします。'
        }二人は見事にバランスを取り合えます。`;
      }
      if (elementScore >= 70) {
        return `${s1}（${el1}）と${s2}（${el2}）は、二つの異なるエネルギーを溶け合わせます。少しの気づきがあれば、その対比は摩擦ではなく成長の源になります。`;
      }
      return `${s1}の${el1}らしさと${s2}の${el2}らしさは異なる方向へ引き合い、だからこそ強い火花が生まれます。互いのペースを尊重すれば、その違いこそが抗えない魅力になります。`;
    },
    modality: (s1, s2, m1, m2, rm1, rm2) => {
      if (rm1 === rm2) {
        return `二人とも${m1}のスタイルで人生に向き合います。${
          rm1 === 'Cardinal'
            ? '二人とも行動力あふれる開拓者——リードは交代で取り合いましょう。'
            : rm1 === 'Fixed'
            ? '二人とも意志が強く誠実ですが、互いに柔軟さを意識する必要があるかもしれません。'
            : '二人とも順応性が高く流れに身を任せるタイプで、関係をいつも新鮮で気楽に保てます。'
        }`;
      }
      return `${s1}は${m1}、${s2}は${m2}です。この違いは実は強みで、一方が推進力と方向性を、もう一方がバランスと適応力をもたらし、自然とお互いの死角を補い合えます。`;
    },
    emotional: (e1, e2) => {
      const waterInvolved = e1 === 'Water' || e2 === 'Water';
      const fireInvolved = e1 === 'Fire' || e2 === 'Fire';
      if (waterInvolved && fireInvolved) {
        return `二人の感情表現は異なります——一方は感受性と直感で、もう一方は温かさと奔放さで動きます。必要なことをオープンに伝え合えば、この対比は深い情熱へと変わります。`;
      }
      if (e1 === e2 && e1 === 'Water') {
        return `二人とも深く直感的に感じ取り、強い感情の絆を育みます。感情が高ぶったときは、互いに少し距離を保つことも忘れないでください。`;
      }
      return `二人の感情の波長はよく合っていて、相手に理解され支えられていると感じやすいでしょう。それが心地よく安心できるつながりを生み出します。`;
    },
    overall: (s1, s2, score) => {
      if (score >= 85) {
        return `${s1}と${s2}は輝かしい星座の組み合わせです。星々が二人に味方しています——自然な相性、感情の理解、そして共に成長を促す補完的なエネルギーを分かち合えます。大切に育みたいつながりです。`;
      }
      if (score >= 72) {
        return `${s1}と${s2}は相性の良い星座の組み合わせです。お互いをうまく補い合い、オープンな対話があれば違いは最大の強みになります。長く続く愛の有望な土台です。`;
      }
      return `${s1}と${s2}は興味深い星座の組み合わせです。二人の対比が火花と情熱を生みます。忍耐と相互の尊重があれば、この関係は力強く変化に富んだものへと深まっていきます。`;
    },
    strengths: (elementScore, modalityScore, sameElement) => {
      const out: string[] = [];
      if (elementScore >= 85) out.push(`自然なエレメントの相性と直感的な理解`);
      if (modalityScore >= 80) out.push(`お互いの死角を補い合う補完的なアプローチ`);
      if (sameElement) out.push(`共通する感情の言葉と、気負わない親しみやすさ`);
      if (out.length === 0) out.push(`関係をいつもワクワクと生き生きとさせるダイナミズム`);
      return out;
    },
    challenges: (elementScore, modalityScore) => {
      const out: string[] = [];
      if (elementScore < 65) out.push(`異なるエレメントのエネルギーには、意識的なバランスが必要かもしれません`);
      if (modalityScore < 70) out.push(`共通する頑固さ——互いに柔軟さを練習しましょう`);
      if (out.length === 0) out.push(`調和を保つために、オープンな対話を育み続けましょう`);
      return out;
    },
  },

  ko: {
    element: (s1, s2, el1, el2, e1, e2, elementScore) => {
      if (e1 === e2) {
        return `${s1}과(와) ${s2}은(는) 모두 ${el1} 별자리라, 서로의 리듬과 감정의 언어를 본능적으로 이해합니다. 이 공통된 원소가 편안하고 자연스러운 친밀감을 만들어 줍니다.`;
      }
      if (elementScore >= 88) {
        return `${s1}의 ${el1} 에너지와 ${s2}의 ${el2} 에너지는 서로를 북돋우는 전형적인 보완 조합입니다. ${
          e1 === 'Fire' || e2 === 'Fire'
            ? '불은 열정을, 바람은 아이디어와 가벼움을 선사합니다.'
            : '흙은 안정을, 물은 깊이와 감정을 선사합니다.'
        } 함께라면 아름답게 균형을 이룹니다.`;
      }
      if (elementScore >= 70) {
        return `${s1}(${el1})과(와) ${s2}(${el2})은(는) 서로 다른 두 에너지를 어우러지게 합니다. 약간의 알아차림만 있으면, 두 사람의 대비는 마찰이 아닌 성장의 원천이 됩니다.`;
      }
      return `${s1}의 ${el1} 기질과 ${s2}의 ${el2} 기질은 서로 다른 방향으로 끌어당겨 강렬함을 불러일으킵니다. 서로의 속도를 존중할 때, 그 차이야말로 거부할 수 없는 매력이 됩니다.`;
    },
    modality: (s1, s2, m1, m2, rm1, rm2) => {
      if (rm1 === rm2) {
        return `두 사람 모두 ${m1}의 방식으로 삶을 대합니다. ${
          rm1 === 'Cardinal'
            ? '두 사람 모두 추진력 넘치는 개척자입니다——번갈아 가며 리드해 보세요.'
            : rm1 === 'Fixed'
            ? '두 사람 모두 의지가 굳고 충실하지만, 서로에게 유연함을 연습할 필요가 있을지도 모릅니다.'
            : '두 사람 모두 순응적이고 흐름에 몸을 맡기는 편이라, 관계를 늘 신선하고 편안하게 유지합니다.'
        }`;
      }
      return `${s1}은(는) ${m1}이고 ${s2}은(는) ${m2}입니다. 이 차이는 사실 강점입니다——한 사람은 추진력과 방향을, 다른 한 사람은 균형과 적응력을 가져와 자연스럽게 서로의 사각지대를 채워 줍니다.`;
    },
    emotional: (e1, e2) => {
      const waterInvolved = e1 === 'Water' || e2 === 'Water';
      const fireInvolved = e1 === 'Fire' || e2 === 'Fire';
      if (waterInvolved && fireInvolved) {
        return `두 사람의 감정 표현 방식은 다릅니다——한 사람은 감정과 직관으로, 다른 한 사람은 따뜻함과 자유로움으로 이끕니다. 서로의 필요를 솔직하게 나누면 이 대비는 깊은 열정으로 바뀝니다.`;
      }
      if (e1 === e2 && e1 === 'Water') {
        return `두 사람 모두 깊고 직관적으로 느끼며 깊은 감정의 유대를 만들어 갑니다. 다만 감정이 격해질 때는 서로에게 공간을 주는 것을 잊지 마세요.`;
      }
      return `두 사람의 감정 주파수가 잘 맞아, 서로에게 이해받고 지지받는다고 느끼기 쉽습니다. 이것이 편안하고 안정적인 연결을 만들어 줍니다.`;
    },
    overall: (s1, s2, score) => {
      if (score >= 85) {
        return `${s1}과(와) ${s2}은(는) 눈부신 별자리 짝입니다. 별들이 두 사람의 편입니다——자연스러운 케미, 감정적 이해, 그리고 함께 성장하도록 돕는 보완적 에너지를 나눕니다. 소중히 간직할 만한 인연입니다.`;
      }
      if (score >= 72) {
        return `${s1}과(와) ${s2}은(는) 궁합이 좋은 별자리 조합입니다. 서로를 잘 균형 잡아 주며, 솔직한 대화가 있다면 차이는 가장 큰 강점이 됩니다. 오래가는 사랑을 위한 유망한 토대입니다.`;
      }
      return `${s1}과(와) ${s2}은(는) 흥미로운 별자리 조합입니다. 두 사람의 대비가 불꽃과 강렬함을 만듭니다. 인내와 상호 존중이 있다면, 이 관계는 강력하고 변화무쌍한 무언가로 깊어질 수 있습니다.`;
    },
    strengths: (elementScore, modalityScore, sameElement) => {
      const out: string[] = [];
      if (elementScore >= 85) out.push(`자연스러운 원소의 케미와 직관적인 이해`);
      if (modalityScore >= 80) out.push(`서로의 사각지대를 채워 주는 보완적인 접근 방식`);
      if (sameElement) out.push(`공통된 감정의 언어와 힘들이지 않는 친밀감`);
      if (out.length === 0) out.push(`관계를 늘 설레고 생기 있게 만드는 역동성`);
      return out;
    },
    challenges: (elementScore, modalityScore) => {
      const out: string[] = [];
      if (elementScore < 65) out.push(`서로 다른 원소 에너지는 의식적인 균형이 필요할 수 있습니다`);
      if (modalityScore < 70) out.push(`공통된 고집스러움——서로에게 유연함을 연습하세요`);
      if (out.length === 0) out.push(`조화를 유지하기 위해 솔직한 소통을 계속 가꾸어 가세요`);
      return out;
    },
  },

  es: {
    element: (s1, s2, el1, el2, e1, e2, elementScore) => {
      if (e1 === e2) {
        return `Tanto ${s1} como ${s2} son signos de ${el1}, así que entienden de forma instintiva el ritmo y el lenguaje emocional del otro. Este elemento compartido crea una sensación de familiaridad fácil y natural.`;
      }
      if (elementScore >= 88) {
        return `La energía de ${el1} de ${s1} y la energía de ${el2} de ${s2} forman una pareja complementaria clásica: una impulsa a la otra. ${
          e1 === 'Fire' || e2 === 'Fire'
            ? 'El Fuego aporta pasión mientras que el Aire aporta ideas y ligereza.'
            : 'La Tierra aporta estabilidad mientras que el Agua aporta profundidad y emoción.'
        } Juntos se equilibran de maravilla.`;
      }
      if (elementScore >= 70) {
        return `${s1} (${el1}) y ${s2} (${el2}) combinan dos energías diferentes. Con un poco de conciencia, sus contrastes se convierten en fuente de crecimiento y no de fricción.`;
      }
      return `La naturaleza de ${el1} de ${s1} y la naturaleza de ${el2} de ${s2} tiran en direcciones distintas, lo que puede encender la intensidad. Cuando honran el ritmo del otro, esa misma diferencia se vuelve magnética.`;
    },
    modality: (s1, s2, m1, m2, rm1, rm2) => {
      if (rm1 === rm2) {
        return `Ambos comparten un enfoque ${m1} ante la vida. ${
          rm1 === 'Cardinal'
            ? 'Los dos son iniciadores, llenos de impulso: solo tomen turnos para liderar.'
            : rm1 === 'Fixed'
            ? 'Los dos son decididos y leales, aunque quizá necesiten practicar la flexibilidad entre ustedes.'
            : 'Los dos son adaptables y se dejan llevar, manteniendo la relación fresca y relajada.'
        }`;
      }
      return `${s1} es ${m1} mientras que ${s2} es ${m2}. Esta diferencia es en realidad una fortaleza: uno aporta impulso y dirección, el otro aporta equilibrio y adaptabilidad, así que cubren de forma natural los puntos ciegos del otro.`;
    },
    emotional: (e1, e2) => {
      const waterInvolved = e1 === 'Water' || e2 === 'Water';
      const fireInvolved = e1 === 'Fire' || e2 === 'Fire';
      if (waterInvolved && fireInvolved) {
        return `Sus estilos emocionales difieren: uno se guía por el sentimiento y la intuición, el otro por la calidez y la espontaneidad. Comunicar las necesidades con franqueza convierte este contraste en una pasión profunda.`;
      }
      if (e1 === e2 && e1 === 'Water') {
        return `Ambos sienten de forma profunda e intuitiva, creando un vínculo emocional entrañable. Solo tengan presente darse espacio cuando las emociones se intensifiquen.`;
      }
      return `Su sintonía emocional está bien alineada, lo que facilita sentirse vistos y apoyados el uno por el otro. Esto crea una conexión cómoda y segura.`;
    },
    overall: (s1, s2, score) => {
      if (score >= 85) {
        return `${s1} y ${s2} forman una pareja astrológica radiante. Las estrellas están a su favor: comparten química natural, comprensión emocional y una energía complementaria que les ayuda a crecer juntos. Es una conexión digna de atesorar.`;
      }
      if (score >= 72) {
        return `${s1} y ${s2} son una fuerte combinación astrológica. Se equilibran bien y, con una comunicación abierta, sus diferencias se convierten en sus mayores fortalezas. Una base prometedora para un amor duradero.`;
      }
      return `${s1} y ${s2} son una intrigante pareja astrológica. Sus contrastes crean chispa e intensidad. Con paciencia y respeto mutuo, es una relación que puede profundizarse en algo poderoso y transformador.`;
    },
    strengths: (elementScore, modalityScore, sameElement) => {
      const out: string[] = [];
      if (elementScore >= 85) out.push(`Química elemental natural y comprensión intuitiva`);
      if (modalityScore >= 80) out.push(`Enfoques complementarios que cubren los puntos ciegos del otro`);
      if (sameElement) out.push(`Un lenguaje emocional compartido y una familiaridad sin esfuerzo`);
      if (out.length === 0) out.push(`Una dinámica que mantiene la relación emocionante y viva`);
      return out;
    },
    challenges: (elementScore, modalityScore) => {
      const out: string[] = [];
      if (elementScore < 65) out.push(`Energías elementales diferentes que pueden requerir un equilibrio consciente`);
      if (modalityScore < 70) out.push(`Una vena testaruda compartida: practiquen la flexibilidad entre ustedes`);
      if (out.length === 0) out.push(`Sigan cultivando una comunicación abierta para mantener su armonía`);
      return out;
    },
  },

  fr: {
    element: (s1, s2, el1, el2, e1, e2, elementScore) => {
      if (e1 === e2) {
        return `${s1} et ${s2} sont tous deux des signes de ${el1}, vous comprenez donc d'instinct le rythme et le langage émotionnel de l'autre. Cet élément commun crée un sentiment de familiarité simple et naturel.`;
      }
      if (elementScore >= 88) {
        return `L'énergie de ${el1} de ${s1} et l'énergie de ${el2} de ${s2} forment un duo complémentaire classique — l'une nourrit l'autre. ${
          e1 === 'Fire' || e2 === 'Fire'
            ? `Le Feu apporte la passion tandis que l'Air apporte les idées et la légèreté.`
            : `La Terre apporte la stabilité tandis que l'Eau apporte la profondeur et l'émotion.`
        } Ensemble, vous vous équilibrez à merveille.`;
      }
      if (elementScore >= 70) {
        return `${s1} (${el1}) et ${s2} (${el2}) mêlent deux énergies différentes. Avec un peu de conscience, vos contrastes deviennent une source de croissance plutôt que de friction.`;
      }
      return `La nature de ${el1} de ${s1} et la nature de ${el2} de ${s2} tirent dans des directions différentes, ce qui peut créer de l'intensité. Lorsque vous respectez le rythme de l'autre, cette différence même devient magnétique.`;
    },
    modality: (s1, s2, m1, m2, rm1, rm2) => {
      if (rm1 === rm2) {
        return `Vous partagez tous deux une approche ${m1} de la vie. ${
          rm1 === 'Cardinal'
            ? `Vous êtes tous deux des initiateurs, pleins d'élan — prenez simplement les commandes à tour de rôle.`
            : rm1 === 'Fixed'
            ? `Vous êtes tous deux déterminés et loyaux, même s'il vous faudra peut-être cultiver la souplesse l'un envers l'autre.`
            : `Vous êtes tous deux adaptables et suivez le courant, ce qui garde la relation fraîche et légère.`
        }`;
      }
      return `${s1} est ${m1} tandis que ${s2} est ${m2}. Cette différence est en réalité une force — l'un apporte l'élan et la direction, l'autre l'équilibre et l'adaptabilité, si bien que vous couvrez naturellement les angles morts de l'autre.`;
    },
    emotional: (e1, e2) => {
      const waterInvolved = e1 === 'Water' || e2 === 'Water';
      const fireInvolved = e1 === 'Fire' || e2 === 'Fire';
      if (waterInvolved && fireInvolved) {
        return `Vos styles émotionnels diffèrent — l'un se guide par le ressenti et l'intuition, l'autre par la chaleur et la spontanéité. Communiquer ouvertement sur vos besoins transforme ce contraste en une passion profonde.`;
      }
      if (e1 === e2 && e1 === 'Water') {
        return `Vous ressentez tous deux profondément et intuitivement, créant un lien émotionnel intense. Veillez simplement à vous laisser de l'espace lorsque les émotions montent.`;
      }
      return `Vos sensibilités émotionnelles sont bien accordées, ce qui rend facile de se sentir vu et soutenu par l'autre. Cela crée une connexion confortable et rassurante.`;
    },
    overall: (s1, s2, score) => {
      if (score >= 85) {
        return `${s1} et ${s2} forment un couple astrologique rayonnant. Les étoiles sont en votre faveur — vous partagez une alchimie naturelle, une compréhension émotionnelle et une énergie complémentaire qui vous aide à grandir ensemble. C'est une connexion à chérir.`;
      }
      if (score >= 72) {
        return `${s1} et ${s2} forment une solide affinité astrologique. Vous vous équilibrez bien et, avec une communication ouverte, vos différences deviennent vos plus grandes forces. Une base prometteuse pour un amour durable.`;
      }
      return `${s1} et ${s2} forment un duo astrologique intrigant. Vos contrastes créent étincelle et intensité. Avec de la patience et un respect mutuel, c'est une relation qui peut s'approfondir en quelque chose de puissant et de transformateur.`;
    },
    strengths: (elementScore, modalityScore, sameElement) => {
      const out: string[] = [];
      if (elementScore >= 85) out.push(`Une alchimie élémentaire naturelle et une compréhension intuitive`);
      if (modalityScore >= 80) out.push(`Des approches complémentaires qui couvrent les angles morts de l'autre`);
      if (sameElement) out.push(`Un langage émotionnel commun et une familiarité sans effort`);
      if (out.length === 0) out.push(`Une dynamique qui garde la relation passionnante et vivante`);
      return out;
    },
    challenges: (elementScore, modalityScore) => {
      const out: string[] = [];
      if (elementScore < 65) out.push(`Des énergies élémentaires différentes qui peuvent demander un équilibre conscient`);
      if (modalityScore < 70) out.push(`Un tempérament têtu partagé — cultivez la souplesse l'un envers l'autre`);
      if (out.length === 0) out.push(`Continuez à nourrir une communication ouverte pour préserver votre harmonie`);
      return out;
    },
  },
};

export function buildZodiacProse(
  analysis: ZodiacAnalysisResult,
  locale: Locale
): {
  element: string;
  modality: string;
  emotional: string;
  overall: string;
  strengths: string[];
  challenges: string[];
} {
  const { person1, person2, compatibility } = analysis;

  const s1 = getSignName(person1.sign, locale);
  const s2 = getSignName(person2.sign, locale);
  const el1 = getElementName(person1.element, locale);
  const el2 = getElementName(person2.element, locale);
  const m1 = getModalityName(person1.modality, locale);
  const m2 = getModalityName(person2.modality, locale);

  const e1 = person1.element;
  const e2 = person2.element;
  const rm1 = person1.modality;
  const rm2 = person2.modality;

  const { elementScore, modalityScore, score } = compatibility;

  // Called for its documented side-effect-free relation classification; the
  // structured scores already encode the outcome, so the result is advisory.
  getZodiacElementRelation(e1, e2);

  const fragments = FRAGMENTS[locale];
  const sameElement = e1 === e2;

  return {
    element: fragments.element(s1, s2, el1, el2, e1, e2, elementScore),
    modality: fragments.modality(s1, s2, m1, m2, rm1, rm2),
    emotional: fragments.emotional(e1, e2),
    overall: fragments.overall(s1, s2, score),
    strengths: fragments.strengths(elementScore, modalityScore, sameElement),
    challenges: fragments.challenges(elementScore, modalityScore),
  };
}
