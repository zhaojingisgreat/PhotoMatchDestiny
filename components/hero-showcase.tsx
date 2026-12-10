'use client';

/**
 * 首页 Hero 整屏视频层：16:9 海岸日落片（人物靠右）铺满整个首屏 → 播完定格末帧 →
 * 叠加「圈脸锁定 + 环绕匹配度」分析 → 停留数秒后重播。
 *
 * 设计：
 * - 视频即整屏背景，左侧海天区域留给标题文字；分析叠层叠在右侧人物上（仅桌面显示）。
 * - 所有文字/分数用真实 HTML + SVG 叠加（绝不让 AI 画面带字）。
 * - 圈脸几何用「正方形盒子 + 百分比定位」保证任何屏幕比例下都是正圆。
 * - 配色统一香槟金 + 白；文案复用六语言字典，跟随 useI18n 实时切换。
 * - 尊重 prefers-reduced-motion：不自动播视频、无动画，直接展示海报帧 + 静态分析。
 *
 * 换素材：替换 public/hero-couple-wide.mp4（海报 public/hero-couple-wide-poster.jpg）；
 *         若人物位置变了，调下方 FACE / badge 的 cx/cy/r 即可。
 */

import { motion, useReducedMotion, animate } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Heart, Star, ScanFace, Sparkles, Flame } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';

// 轮播素材列表（播完一条自动切下一条循环）：
// 以后加亚洲情侣时，把文件放进 public/，在此追加一条即可，例如：
// { src: '/hero-couple-asia.mp4', poster: '/hero-couple-asia-poster.jpg', face: { cx: 69, cy: 21, r: 12 } },
// face = 该条视频里圈脸圆的百分比位置（换人物位置时单独调）。
const VIDEOS: { src: string; poster: string; face: { cx: number; cy: number; r: number } }[] = [
  { src: '/hero-couple-wide.mp4', poster: '/hero-couple-wide-poster.jpg', face: { cx: 69, cy: 22, r: 8.5 } },
  { src: '/hero-couple-asia.mp4', poster: '/hero-couple-asia-poster.jpg', face: { cx: 68.5, cy: 26.5, r: 8.5 } },
];

// 金色主色
const GOLD = '#f3cf8a';

// 展示分数（换情侣时在此调整）：总体 + 面相/八字/星盘/五行 四维
const SCORES = { overall: 94, faceReading: 92, bazi: 90, astrology: 88, fiveElements: 91 };

const ANALYSIS_HOLD_MS = 5200; // 定格展示分析的停留时长
const OVERLAY_FADE_MS = 300; // 叠层淡出时长，淡出完成后才切视频
const CROSSFADE_MS = 500; // 两条视频交叉淡入淡出时长

/** 分数从 0 滚动到目标值（reduced-motion 直接给终值） */
function useCountUp(target: number, active: boolean, ms = 1200): number {
  const [value, setValue] = useState(active ? 0 : target);
  useEffect(() => {
    if (!active) {
      // 非激活态直接给终值，保证定格展示时不会停在 0
      setValue(target);
      return;
    }
    setValue(0);
    const controls = animate(0, target, {
      duration: ms / 1000,
      ease: 'easeOut',
      onUpdate: (v) => setValue(Math.round(v)),
      onComplete: () => setValue(target),
    });
    return () => controls.stop();
  }, [target, active, ms]);
  return value;
}

export function HeroShowcase() {
  const { messages } = useI18n();
  const reduce = useReducedMotion();
  // 两条视频常驻、各自预加载，切换只做交叉淡入淡出，绝不重新 load 换源（换源会清屏卡顿）
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [showAnalysis, setShowAnalysis] = useState(!!reduce);
  const [videoIndex, setVideoIndex] = useState(0);
  const current = VIDEOS[videoIndex];

  useEffect(() => {
    setShowAnalysis(!!reduce);
  }, [reduce]);

  // 强制静音兜底：SSR 下 muted 属性可能未落到 DOM，导致浏览器放行有声播放
  useEffect(() => {
    videoRefs.current.forEach((v) => {
      if (v) {
        v.muted = true;
        v.volume = 0;
      }
    });
  });

  // 激活的那条播放；素材已预加载，play() 可立即出画面
  useEffect(() => {
    if (reduce) return;
    const v = videoRefs.current[videoIndex];
    if (!v) return;
    v.muted = true;
    v.volume = 0;
    if (v.paused) v.play().catch(() => {});
  }, [videoIndex, reduce]);

  // 视频播完 → 定格末帧 + 分析 → 停留后先淡出叠层、再交叉淡入下一条（或重播），保证圈不残留到下一段
  const handleEnded = (endedIndex: number) => {
    if (reduce || endedIndex !== videoIndex) return;
    setShowAnalysis(true);
    setTimeout(() => {
      setShowAnalysis(false);
      // 等叠层完全淡出后再切视频，避免圈叠在下一段首帧上
      setTimeout(() => {
        const next = (videoIndex + 1) % VIDEOS.length;
        // 把当前这条复位到开头，下次轮到时可直接播放（此时它仍是不透明的那条，交叉淡化会盖住复位瞬间）
        const prev = videoRefs.current[videoIndex];
        if (next === videoIndex && prev) {
          prev.currentTime = 0;
          prev.play().catch(() => {});
          return;
        }
        setVideoIndex(next);
        if (prev) {
          // 复位放到新视频淡入完成后再做，避免复位闪帧被看到
          setTimeout(() => {
            prev.pause();
            prev.currentTime = 0;
          }, CROSSFADE_MS + 50);
        }
      }, OVERLAY_FADE_MS);
    }, ANALYSIS_HOLD_MS);
  };

  return (
    <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden>
      {/* 整屏视频（16:9，人物靠右）两条常驻叠加，按 activeIndex 交叉淡入淡出；
          所有视频预加载，切换时零缓冲、零白屏；reduced-motion 时不自动播，仅显示海报帧 */}
      {VIDEOS.map((v, i) => (
        <video
          key={v.src}
          ref={(el) => {
            videoRefs.current[i] = el;
          }}
          className="absolute inset-0 w-full h-full object-cover transition-opacity ease-in-out"
          style={{ opacity: i === videoIndex ? 1 : 0, transitionDuration: `${CROSSFADE_MS}ms` }}
          src={v.src}
          poster={v.poster}
          muted
          playsInline
          preload="auto"
          onEnded={() => handleEnded(i)}
        />
      ))}

      {/* 移动端整体轻蒙一层象牙色，文字叠放其上保证可读 */}
      <div className="absolute inset-0 bg-ivory/55 lg:hidden" />

      {/* 桌面端左侧渐变，衬托左栏文案（非实色蒙皮，海景仍透出） */}
      <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-ivory/70 via-ivory/20 to-transparent" />

      {/* 分析叠层（仅桌面） */}
      <div className="hidden lg:block absolute inset-0">
        <AnalysisOverlay show={showAnalysis} reduce={!!reduce} messages={messages} face={current.face} />
      </div>
    </div>
  );
}

function AnalysisOverlay({
  show,
  reduce,
  messages,
  face,
}: {
  show: boolean;
  reduce: boolean;
  messages: ReturnType<typeof useI18n>['messages'];
  face: { cx: number; cy: number; r: number };
}) {
  const FACE = face;
  const overall = useCountUp(SCORES.overall, show && !reduce);
  const shownOverall = reduce ? SCORES.overall : overall;

  const badge = { cx: FACE.cx, cy: 84 }; // 进度弧锚点：水平对齐圈心，虚线穿过圆正中

  const chips = [
    { icon: ScanFace, dim: messages.home.heroDimensions.faceReading, value: SCORES.faceReading, pos: { y: 44 } },
    { icon: Star, dim: messages.home.heroDimensions.astrology, value: SCORES.astrology, pos: { y: 64 } },
    { icon: Sparkles, dim: messages.home.heroDimensions.bazi, value: SCORES.bazi, pos: { y: 44 } },
    { icon: Flame, dim: messages.home.heroDimensions.fiveElements, value: SCORES.fiveElements, pos: { y: 64 } },
  ];

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      initial={false}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: OVERLAY_FADE_MS / 1000 }}
    >
      {/* 圈脸盒（正方形，正圆不失真） */}
      <div
        className="absolute"
        style={{
          left: `${FACE.cx}%`,
          top: `${FACE.cy}%`,
          width: `${FACE.r * 2}%`,
          aspectRatio: '1 / 1',
          transform: 'translate(-50%, -50%)',
        }}
      >
        {/* 金色扫描线（锁定前扫过圆区） */}
        <div className="absolute inset-0 overflow-hidden rounded-full">
          <motion.div
            className="absolute inset-x-0 h-1/4"
            style={{ background: `linear-gradient(to bottom, transparent, ${GOLD}cc, transparent)` }}
            initial={{ y: '-30%', opacity: 0 }}
            animate={show && !reduce ? { y: ['-30%', '130%'], opacity: [0, 1, 1, 0] } : { opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.15, times: [0, 0.12, 0.88, 1] }}
          />
        </div>

        {/* 圈脸圆环 + 外圈呼吸脉冲 */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
          <motion.circle
            cx="50" cy="50" r="49"
            fill="none" stroke={GOLD} strokeWidth="0.55"
            style={{ filter: `drop-shadow(0 0 1.2px ${GOLD})` }}
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={show ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={{ duration: 1, ease: 'easeInOut', delay: reduce ? 0 : 0.5 }}
          />
          <motion.circle
            cx="50" cy="50" r="49"
            fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="0.25"
            initial={false}
            animate={show && !reduce ? { r: [49, 54], opacity: [0.6, 0] } : { opacity: 0 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay: 1.4 }}
          />
        </svg>

        {/* 四角定位括号 */}
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { opacity: 0, scale: 1.2 }}
          animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.2 }}
          transition={{ duration: 0.5, delay: reduce ? 0 : 0.6 }}
        >
          <span className="absolute left-0 top-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-sm" style={{ borderColor: GOLD }} />
          <span className="absolute right-0 top-0 w-3 h-3 border-t-2 border-r-2 rounded-tr-sm" style={{ borderColor: GOLD }} />
          <span className="absolute right-0 bottom-0 w-3 h-3 border-b-2 border-r-2 rounded-br-sm" style={{ borderColor: GOLD }} />
          <span className="absolute left-0 bottom-0 w-3 h-3 border-b-2 border-l-2 rounded-bl-sm" style={{ borderColor: GOLD }} />
        </motion.div>

        {/* 圆顶部「锁定成功」小标 */}
        <motion.div
          className="absolute left-1/2 -top-9 -translate-x-1/2"
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.5, delay: reduce ? 0 : 1 }}
        >
          <div
            className="flex items-center gap-1 rounded-full px-2.5 py-0.5 shadow-lg whitespace-nowrap"
            style={{ background: `linear-gradient(135deg, #fbe7b0, ${GOLD}, #d9a84e)` }}
          >
            <Heart className="w-3 h-3 text-rose-600" fill="currentColor" />
            <span className="text-xs font-semibold text-amber-900 whitespace-nowrap">
              {messages.home.badgeMatch}
            </span>
          </div>
        </motion.div>
      </div>

      {/* 圆底 → 进度弧的竖向虚线引线（从圈的底缘开始，不进圈内） */}
      <motion.div
        className="absolute border-l border-dashed border-white/50"
        style={{
          left: `${badge.cx}%`,
          top: `calc(${FACE.cy}% + ${FACE.r}vw)`,
          height: `calc(${badge.cy - FACE.cy}% - ${FACE.r}vw)`,
        }}
        initial={reduce ? false : { opacity: 0 }}
        animate={show ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.8, delay: reduce ? 0 : 0.7 }}
      />

      {/* 四项指标浮标（左侧贴人物左边，右侧贴近右缘） */}
      {chips.map((c, i) => {
        const ChipIcon = c.icon;
        const onLeft = i < 2;
        return (
          <motion.div
            key={`chip-${i}`}
            className="absolute -translate-y-1/2"
            style={{ [onLeft ? 'left' : 'right']: onLeft ? '46%' : '3%', top: `${c.pos.y}%` } as React.CSSProperties}
            initial={reduce ? false : { opacity: 0, scale: 0.8, x: onLeft ? -12 : 12 }}
            animate={show ? { opacity: 1, scale: 1, x: 0 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : 0.9 + 0.12 * i, ease: 'easeOut' }}
          >
            <div className="flex items-center gap-1.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/25 pl-2 pr-2.5 py-1.5 shadow-lg max-w-[13rem]">
              <ChipIcon className="w-4 h-4 flex-shrink-0" style={{ color: GOLD }} fill="none" />
              <div className="leading-tight min-w-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-xs font-semibold text-white whitespace-nowrap">{c.dim.label}</span>
                  <span className="text-sm font-bold leading-none" style={{ color: GOLD }}>{c.value}</span>
                </div>
                <div className="text-[9px] text-white/75 leading-tight truncate">{c.dim.desc}</div>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* 底部金色进度弧 */}
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${badge.cx}%`, top: `${badge.cy}%` }}
        initial={reduce ? false : { opacity: 0, scale: 0.7 }}
        animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.7 }}
        transition={{ duration: 0.5, delay: reduce ? 0 : 0.4, ease: 'easeOut' }}
      >
        <MatchArc value={shownOverall} frac={SCORES.overall / 100} label={messages.home.exampleOverall} show={show} reduce={reduce} />
      </motion.div>
    </motion.div>
  );
}

/** 金色进度弧（270° 仪表盘） */
function MatchArc({
  value,
  frac,
  label,
  show,
  reduce,
}: {
  value: number;
  frac: number;
  label: string;
  show: boolean;
  reduce: boolean;
}) {
  const r = 42;
  const C = 2 * Math.PI * r;
  const arcLen = C * 0.75; // 270°
  return (
    <div className="relative w-28 h-28 sm:w-32 sm:h-32">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="hero-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbe7b0" />
            <stop offset="0.5" stopColor={GOLD} />
            <stop offset="1" stopColor="#d9a84e" />
          </linearGradient>
        </defs>
        {/* 轨道 */}
        <circle
          cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6"
          strokeLinecap="round" strokeDasharray={`${arcLen} ${C}`} transform="rotate(135 50 50)"
        />
        {/* 进度 */}
        <motion.circle
          cx="50" cy="50" r={r} fill="none" stroke="url(#hero-gold)" strokeWidth="6"
          strokeLinecap="round" strokeDasharray={`${arcLen} ${C}`} transform="rotate(135 50 50)"
          initial={reduce ? false : { strokeDashoffset: arcLen }}
          animate={show ? { strokeDashoffset: arcLen * (1 - frac) } : { strokeDashoffset: arcLen }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: reduce ? 0 : 0.4 }}
        />
      </svg>
      {/* 中心数字 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center rounded-full bg-black/35 backdrop-blur-sm w-[64%] h-[64%]">
          <span className="text-2xl sm:text-3xl font-bold text-white leading-none">{value}%</span>
          <span className="mt-0.5 text-[8px] sm:text-[9px] text-white/80 uppercase tracking-wide text-center px-1 leading-tight">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
