'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getActiveRakutenBanners, RakutenBannerItem } from '../../lib/affiliates';

interface RakutenBannerCarouselProps {
  className?: string;
  /** 自動スライド間隔（ミリ秒・デフォルト5秒） */
  autoSlideIntervalMs?: number;
}

/**
 * 楽天アフィリエイト 最下部バナー枠（自動スライドカルーセル＆期限切れ自動非表示対応）
 * - lib/affiliates.ts の RAKUTEN_BANNERS から現在有効（enabled: true かつ期間内）なバナーを自動抽出
 * - 0件: 何も描画せず非表示
 * - 1件: 1枚固定で中央寄せ・はみ出し防止・高さ制限（max-h-40）・PR表記付き
 * - 2件以上: 5秒ごと自動スライド＋手動スワイプ・左右ボタン・ドット切替対応
 */
export default function RakutenBannerCarousel({
  className = '',
  autoSlideIntervalMs = 5000,
}: RakutenBannerCarouselProps) {
  const [activeBanners, setActiveBanners] = useState<RakutenBannerItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const refreshActiveBanners = useCallback(() => {
    const valid = getActiveRakutenBanners(new Date());
    setActiveBanners(valid);
    setCurrentIndex((prev) => (valid.length > 0 ? prev % valid.length : 0));
  }, []);

  // マウント時に有効バナーを判定し、1分ごとに期限切れを再チェック
  useEffect(() => {
    refreshActiveBanners();
    const expirationTimer = setInterval(refreshActiveBanners, 60_000);
    return () => clearInterval(expirationTimer);
  }, [refreshActiveBanners]);

  // 複数バナーがある場合のみ5秒ごとに自動スライド
  useEffect(() => {
    if (activeBanners.length <= 1 || isPaused) return;
    const slideTimer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, autoSlideIntervalMs);
    return () => clearInterval(slideTimer);
  }, [activeBanners.length, isPaused, autoSlideIntervalMs]);

  if (activeBanners.length === 0) {
    return null;
  }

  const safeIndex = currentIndex % activeBanners.length;
  const currentBanner = activeBanners[safeIndex];
  const hasMultiple = activeBanners.length > 1;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setIsPaused(false);
    if (!hasMultiple || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  return (
    <aside
      aria-label="楽天市場おすすめキャンペーン（PR）"
      className={`no-print w-full max-w-md mx-auto ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="rounded-2xl bg-[#141A29]/80 border border-slate-800/80 p-3 shadow-md space-y-2 text-center rakuten-event-banner-box">
        {/* PR表記ヘッダー */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            <span className="inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700/70 tracking-wider rakuten-event-banner-pr">
              PR
            </span>
            <span className="text-[10px] text-slate-400 truncate rakuten-event-banner-label">
              {currentBanner.label || '楽天市場キャンペーン'}
            </span>
          </div>

          {hasMultiple && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="前のバナー"
                className="w-6 h-6 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 flex items-center justify-center transition-colors cursor-pointer rakuten-carousel-nav-btn"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="次のバナー"
                className="w-6 h-6 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 flex items-center justify-center transition-colors cursor-pointer rakuten-carousel-nav-btn"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* 公式バナーHTML表示エリア（中央寄せ・はみ出し防止・高さ制限 max-h-40） */}
        <div
          key={currentBanner.id}
          className="w-full overflow-hidden flex justify-center items-center animate-fadeIn [&_a]:inline-flex [&_a]:justify-center [&_a]:max-w-full [&_img]:max-w-full [&_img]:max-h-40 [&_img]:w-auto [&_img]:h-auto [&_img]:object-contain [&_img]:rounded-xl [&_img]:mx-auto [&_img]:block"
          dangerouslySetInnerHTML={{ __html: currentBanner.html }}
        />

        {/* ドットインジケーター（複数バナー時のみ） */}
        {hasMultiple && (
          <div className="flex items-center justify-center gap-1.5 pt-0.5" role="tablist" aria-label="バナー切り替え">
            {activeBanners.map((banner, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={banner.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${banner.label} を表示`}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-5 bg-rose-400 rakuten-carousel-dot-active'
                      : 'w-1.5 bg-slate-600 hover:bg-slate-400 rakuten-carousel-dot'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
