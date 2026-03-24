/**
 * ImageCarousel — 支援左右滑動的圖片輪播元件
 * 功能：
 * - 左右箭頭切換
 * - 觸控/滑鼠拖曳滑動
 * - 底部縮圖導航列
 * - 底部圓點指示器
 * - 平滑動畫過渡
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageCarouselProps {
  images: string[];
  alt?: string;
  aspectRatio?: string;       // e.g. 'aspect-square', 'aspect-[4/5]'
  showThumbnails?: boolean;
  showDots?: boolean;
  showArrows?: boolean;
  className?: string;
}

export default function ImageCarousel({
  images,
  alt = '商品圖片',
  aspectRatio = 'aspect-square',
  showThumbnails = true,
  showDots = true,
  showArrows = true,
  className = '',
}: ImageCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0); // -1 = left, 1 = right
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Clamp index
  const total = images.length;
  const safeIdx = Math.max(0, Math.min(current, total - 1));

  useEffect(() => {
    if (current !== safeIdx) setCurrent(safeIdx);
  }, [safeIdx]);

  const goTo = useCallback((idx: number, dir?: number) => {
    if (idx < 0 || idx >= total || idx === current) return;
    setDirection(dir ?? (idx > current ? 1 : -1));
    setCurrent(idx);
  }, [current, total]);

  const prev = useCallback(() => goTo(current - 1, -1), [goTo, current]);
  const next = useCallback(() => goTo(current + 1, 1), [goTo, current]);

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;
    if (diff > threshold) next();
    else if (diff < -threshold) prev();
  };

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    e.preventDefault();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    // no-op during drag (visual feedback could be added)
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const diff = dragStartX.current - e.clientX;
    const threshold = 50;
    if (diff > threshold) next();
    else if (diff < -threshold) prev();
  };

  const handleMouseLeave = () => {
    isDragging.current = false;
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    const container = containerRef.current;
    if (container) {
      container.addEventListener('keydown', handleKey);
      return () => container.removeEventListener('keydown', handleKey);
    }
  }, [prev, next]);

  // Single image — no carousel needed
  if (total <= 1) {
    return (
      <div className={`${aspectRatio} rounded-xl overflow-hidden bg-muted border border-border/40 ${className}`}>
        <img
          src={images[0] || ''}
          alt={alt}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Slide animation variants
  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '100%' : '-100%',
      opacity: 0.5,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? '-100%' : '100%',
      opacity: 0.5,
    }),
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Main image area */}
      <div
        ref={containerRef}
        tabIndex={0}
        className={`relative ${aspectRatio} rounded-xl overflow-hidden bg-muted border border-border/40 select-none cursor-grab active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-navy/30`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.img
            key={`slide-${current}`}
            src={images[current]}
            alt={`${alt} ${current + 1}/${total}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
          />
        </AnimatePresence>

        {/* Left / Right arrows */}
        {showArrows && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              disabled={current === 0}
              aria-label="上一張"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm border border-border/40 flex items-center justify-center text-foreground/70 hover:bg-white hover:text-navy disabled:opacity-0 disabled:pointer-events-none transition-all shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              disabled={current === total - 1}
              aria-label="下一張"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm border border-border/40 flex items-center justify-center text-foreground/70 hover:bg-white hover:text-navy disabled:opacity-0 disabled:pointer-events-none transition-all shadow-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Counter badge */}
        <div className="absolute top-3 right-3 z-10 bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium px-2.5 py-1 rounded-full">
          {current + 1} / {total}
        </div>

        {/* Dots indicator */}
        {showDots && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); goTo(i); }}
                aria-label={`第 ${i + 1} 張圖片`}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? 'w-6 h-2 bg-white'
                    : 'w-2 h-2 bg-white/50 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {showThumbnails && total > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`切換到第 ${i + 1} 張圖片`}
              className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                i === current
                  ? 'border-navy ring-1 ring-navy/20 opacity-100'
                  : 'border-transparent opacity-60 hover:opacity-90 hover:border-border'
              }`}
            >
              <img
                src={img}
                alt={`${alt} 縮圖 ${i + 1}`}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
