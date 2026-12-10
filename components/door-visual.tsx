'use client';

/**
 * 双门卡片的视觉区：
 * - portrait：单人门示例视频（两段交替循环播放，海报帧兜底）
 * - couple：情侣实拍图（复用站内已有素材）
 */

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';

export interface DoorVisualProps {
  variant: 'portrait' | 'couple';
  imageAlt: string;
}

const SOLO_VIDEOS = ['/example-solo-1.mp4', '/example-solo-2.mp4'];
const SOLO_POSTER = '/example-solo.png';
const CROSSFADE_MS = 600;

export function DoorVisual({ variant, imageAlt }: DoorVisualProps) {
  if (variant === 'couple') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src="/example-couple.png"
          alt={imageAlt}
          fill
          className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
          sizes="(min-width: 640px) 24vw, 100vw"
        />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/20" />
      </div>
    );
  }

  return <SoloVideo imageAlt={imageAlt} />;
}

/** 两段视频常驻叠加，播完一段交叉淡入下一段；reduced-motion 时只显示海报帧 */
function SoloVideo({ imageAlt }: { imageAlt: string }) {
  const reduce = useReducedMotion();
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [index, setIndex] = useState(0);

  // 只播放当前那条；轮到它时从头播放
  useEffect(() => {
    if (reduce) return;
    const v = videoRefs.current[index];
    if (!v) return;
    v.muted = true;
    v.volume = 0;
    v.currentTime = 0;
    v.play().catch(() => {});
  }, [index, reduce]);

  if (reduce) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <Image src={SOLO_POSTER} alt={imageAlt} fill className="object-cover object-[50%_22%]" sizes="(min-width: 640px) 24vw, 100vw" />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {SOLO_VIDEOS.map((src, i) => (
        <video
          key={src}
          ref={(el) => {
            videoRefs.current[i] = el;
          }}
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity ease-in-out"
          style={{ opacity: i === index ? 1 : 0, transitionDuration: `${CROSSFADE_MS}ms` }}
          src={src}
          poster={SOLO_POSTER}
          muted
          playsInline
          preload="auto"
          onEnded={() => {
            if (i === index) setIndex((index + 1) % SOLO_VIDEOS.length);
          }}
          aria-hidden
        />
      ))}
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/20" />
    </div>
  );
}
