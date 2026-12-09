'use client';

/**
 * 首页 Hero 动态展示：4K 情侣视频（走近→相拥→合影）→ 定格末帧 → AI 圈脸匹配度分析 → 循环。
 *
 * 设计：
 * - 视频播完定格在合影末帧，叠加「圈脸锁定 + 环绕匹配度」动效，停留数秒后重播（纯视频，无图切换，更顺滑）。
 * - 所有文字/分数用真实 HTML + SVG 叠加（绝不让 AI 画面带字）。
 * - 锁定序列：金色扫描线扫过 → 圆形圈描边锁定两人 → 四角括号 → 四项指标飞入 → 底部金色进度弧滚动。
 * - 配色统一香槟金 + 白，仅心形点缀；不压暗主体，保清晰度。
 * - 标签复用现成六语言字典 `home.example*` / `home.badgeMatch`，跟随 useI18n 实时切换。
 * - 尊重 prefers-reduced-motion：退化为静态海报帧 + 静态分析（不自动播视频、无动画）。
 *
 * 换素材：替换 public/hero-couple.mp4（海报 public/hero-couple-poster.jpg）；
 *         若人脸位置变了，调下方 FACE 的 cx/cy/r 即可。
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Heart, Star, ScanFace, Sparkles, Flame } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';

// 合影里圈住两人的圆（百分比坐标，便于缩放自适应）
const FACE = { cx: 50, cy: 16, r: 16 };

// 金色主色
const GOLD = '#f3cf8a';

// 展示分数（换情侣时在此调整）：总体 + 面相/八字/星盘/五行 四维
const SCORES = { overall: 94, faceReading: 92, bazi: 90, astrology: 88, fiveElements: 91 };

const ANALYSIS_HOLD_MS = 5200; // 定格展示分析的停留时长

/** 分数从 0 滚动到目标值（reduced-motion 直接给终值） */
function useCountUp(target: number, active: boolean, ms = 1200): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) {
      setValue(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, ms]);
  return value;
}

export function HeroShowcase() {
  const { messages } = useI18n();
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showAnalysis, setShowAnalysis] = useState(!!reduce);

  useEffect(() => {
    setShowAnalysis(!!reduce);
  }, [reduce]);

  // 视频播完 → 定格末帧 + 分析 → 停留后重播
  const handleEnded = () => {
    if (reduce) return;
    setShowAnalysis(true);
    setTimeout(() => {
      setShowAnalysis(false);
      const v = videoRef.current;
      if (v) {
        v.currentTime = 0;
        v.play().catch(() => {});
      }
    }, ANALYSIS_HOLD_MS);
  };

  return (
    <div className="relative order-1 lg:order-2">
      <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl bg-pink-100">
        {/* 情侣视频（4K；reduced-motion 时不自动播，仅显示海报帧） */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          src="/hero-couple.mp4"
          poster="/hero-couple-poster.jpg"
          muted
          playsInline
          autoPlay={!reduce}
          preload="auto"
          onEnded={handleEnded}
        />

        {/* 底部极淡渐变，衬托沙滩上的进度弧 */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />

        {/* 分析叠层 */}
        <AnalysisOverlay show={showAnalysis} reduce={!!reduce} messages={messages} />
      </div>

      {/* 装饰心 */}
      <div className="absolute -top-4 -right-4 animate-bounce">
        <Heart className="w-12 h-12 text-pink-400 opacity-60" fill="currentColor" />
      </div>
      <div className="absolute -bottom-4 -left-4 animate-bounce" style={{ animationDelay: '0.5s' }}>
        <Heart className="w-10 h-10 text-pink-400 opacity-60" fill="currentColor" />
      </div>
    </div>
  );
}

function AnalysisOverlay({
  show,
  reduce,
  messages,
}: {
  show: boolean;
  reduce: boolean;
  messages: ReturnType<typeof useI18n>['messages'];
}) {
  const overall = useCountUp(SCORES.overall, show && !reduce);
  const shownOverall = reduce ? SCORES.overall : overall;

  const badge = { cx: 50, cy: 85 }; // 进度弧锚点（沙滩）

  const chips = [
    { icon: ScanFace, dim: messages.home.heroDimensions.faceReading, value: SCORES.faceReading, pos: { x: 13, y: 42 } },
    { icon: Star, dim: messages.home.heroDimensions.astrology, value: SCORES.astrology, pos: { x: 13, y: 61 } },
    { icon: Sparkles, dim: messages.home.heroDimensions.bazi, value: SCORES.bazi, pos: { x: 87, y: 42 } },
    { icon: Flame, dim: messages.home.heroDimensions.fiveElements, value: SCORES.fiveElements, pos: { x: 87, y: 61 } },
  ];

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      initial={false}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* 金色扫描线（锁定前扫过圆区） */}
      <div
        className="absolute overflow-hidden rounded-full"
        style={{ left: `${FACE.cx - FACE.r}%`, top: `${FACE.cy - FACE.r}%`, width: `${FACE.r * 2}%`, height: `${FACE.r * 2}%` }}
      >
        <motion.div
          className="absolute inset-x-0 h-1/4"
          style={{ background: `linear-gradient(to bottom, transparent, ${GOLD}cc, transparent)` }}
          initial={{ y: '-30%', opacity: 0 }}
          animate={show && !reduce ? { y: ['-30%', '130%'], opacity: [0, 1, 1, 0] } : { opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.15, times: [0, 0.12, 0.88, 1] }}
        />
      </div>

      {/* 矢量层：引线 + 圈脸圆环 */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* 圆 → 进度弧引线 */}
        <motion.line
          x1={FACE.cx} y1={FACE.cy + FACE.r} x2={badge.cx} y2={badge.cy}
          stroke="rgba(255,255,255,0.5)" strokeWidth="0.3" strokeDasharray="1.2 1.2"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={show ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 0.8, delay: reduce ? 0 : 0.7 }}
        />
        {/* 圈脸圆环（主） */}
        <motion.circle
          cx={FACE.cx} cy={FACE.cy} r={FACE.r}
          fill="none" stroke={GOLD} strokeWidth="0.55"
          style={{ filter: `drop-shadow(0 0 1.2px ${GOLD})` }}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={show ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1, ease: 'easeInOut', delay: reduce ? 0 : 0.5 }}
        />
        {/* 外圈呼吸脉冲 */}
        <motion.circle
          cx={FACE.cx} cy={FACE.cy} r={FACE.r}
          fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="0.25"
          initial={false}
          animate={show && !reduce ? { r: [FACE.r, FACE.r + 1.6], opacity: [0.6, 0] } : { opacity: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay: 1.4 }}
        />
      </svg>

      {/* 圆四角定位括号 */}
      <FaceBrackets show={show} reduce={reduce} />

      {/* 圆顶部「锁定成功」小标 */}
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${FACE.cx}%`, top: `${FACE.cy - FACE.r - 3}%` }}
        initial={reduce ? false : { opacity: 0, y: -6 }}
        animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
        transition={{ duration: 0.5, delay: reduce ? 0 : 1 }}
      >
        <div
          className="flex items-center gap-1 rounded-full px-2.5 py-0.5 shadow-lg"
          style={{ background: `linear-gradient(135deg, #fbe7b0, ${GOLD}, #d9a84e)` }}
        >
          <Heart className="w-3 h-3 text-rose-600" fill="currentColor" />
          <span className="text-[10px] sm:text-xs font-semibold text-amber-900 whitespace-nowrap">
            {messages.home.badgeMatch}
          </span>
        </div>
      </motion.div>

      {/* 四项指标浮标 */}
      {chips.map((c, i) => {
        const ChipIcon = c.icon;
        const onLeft = c.pos.x < 50;
        return (
          <motion.div
            key={`chip-${i}`}
            className="absolute -translate-y-1/2"
            style={{ [onLeft ? 'left' : 'right']: '3%', top: `${c.pos.y}%` } as React.CSSProperties}
            initial={reduce ? false : { opacity: 0, scale: 0.8, x: onLeft ? -12 : 12 }}
            animate={show ? { opacity: 1, scale: 1, x: 0 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : 0.9 + 0.12 * i, ease: 'easeOut' }}
          >
            <div className="flex items-center gap-1.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/25 pl-2 pr-2.5 py-1.5 shadow-lg max-w-[46vw] sm:max-w-[13rem]">
              <ChipIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" style={{ color: GOLD }} fill="none" />
              <div className="leading-tight min-w-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-[10px] sm:text-xs font-semibold text-white whitespace-nowrap">{c.dim.label}</span>
                  <span className="text-xs sm:text-sm font-bold leading-none" style={{ color: GOLD }}>{c.value}</span>
                </div>
                <div className="text-[8px] sm:text-[9px] text-white/75 leading-tight truncate">{c.dim.desc}</div>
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

/** 圆四角定位括号 */
function FaceBrackets({ show, reduce }: { show: boolean; reduce: boolean }) {
  return (
    <motion.div
      className="absolute"
      style={{
        left: `${FACE.cx - FACE.r}%`,
        top: `${FACE.cy - FACE.r}%`,
        width: `${FACE.r * 2}%`,
        height: `${FACE.r * 2}%`,
      }}
      initial={reduce ? false : { opacity: 0, scale: 1.2 }}
      animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.2 }}
      transition={{ duration: 0.5, delay: reduce ? 0 : 0.6 }}
    >
      <span className="absolute left-0 top-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-sm" style={{ borderColor: GOLD }} />
      <span className="absolute right-0 top-0 w-3 h-3 border-t-2 border-r-2 rounded-tr-sm" style={{ borderColor: GOLD }} />
      <span className="absolute right-0 bottom-0 w-3 h-3 border-b-2 border-r-2 rounded-br-sm" style={{ borderColor: GOLD }} />
      <span className="absolute left-0 bottom-0 w-3 h-3 border-b-2 border-l-2 rounded-bl-sm" style={{ borderColor: GOLD }} />
    </motion.div>
  );
}
