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
 * 楽天アフィリエイト 画面下部常時固定（fixed）バナー枠
 * - lib/affiliates.ts の RAKUTEN_BANNERS から現在有効（enabled: true かつ期間内）なバナーを自動抽出
 * - 0件: 何も描画せず非表示
 * - 1件: 1枚固定で中央寄せ・はみ出し防止・高さ上限（最大72px〜84px）・PR表記付き
 * - 2件以上: 5秒ごと自動スライド＋手動スワイプ・左右ボタン・ドット切替対応
 * - スクロール／フリックしても画面最下部に張り付いて常時表示されます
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
      className={`no-print fixed bottom-0 inset-x-0 z-40 bg-[#0C101C]/95 backdrop-blur-md border-t border-slate-800/80 shadow-[0_-6px_24px_rgba(0,0,0,0.35)] rakuten-fixed-bar ${className}`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="max-w-md mx-auto px-3 py-1.5 space-y-1">
        {/* コンパクトPRヘッダー（複数時はドット・前後ボタンも同一行に集約して高さを節約） */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-300 border border-slate-700/70 leading-none tracking-wider shrink-0 rakuten-event-banner-pr">
              PR
            </span>
            <span className="text-[10px] text-slate-400 truncate leading-none rakuten-event-banner-label">
              {currentBanner.label || '楽天市場キャンペーン'}
            </span>
          </div>

          {hasMultiple && (
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-1" role="tablist" aria-label="バナー切り替え">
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
                          ? 'w-4 bg-rose-400 rakuten-carousel-dot-active'
                          : 'w-1.5 bg-slate-600 hover:bg-slate-400 rakuten-carousel-dot'
                      }`}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="前のバナー"
                className="w-5 h-5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 flex items-center justify-center transition-colors cursor-pointer rakuten-carousel-nav-btn"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="次のバナー"
                className="w-5 h-5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 flex items-center justify-center transition-colors cursor-pointer rakuten-carousel-nav-btn"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* 公式バナーHTML表示エリア（中央寄せ・はみ出し防止・高さ上限 72px〜84px） */}
        <div
          key={currentBanner.id}
          className="w-full min-h-[62px] max-h-[76px] sm:min-h-[70px] sm:max-h-[84px] overflow-hidden flex justify-center items-center animate-fadeIn [&_a]:inline-flex [&_a]:justify-center [&_a]:items-center [&_a]:max-w-full [&_a]:max-h-[72px] sm:[&_a]:max-h-[80px] [&_img]:max-w-full [&_img]:max-h-[70px] sm:[&_img]:max-h-[80px] [&_img]:w-auto [&_img]:h-auto [&_img]:object-contain [&_img]:rounded-lg [&_img]:mx-auto [&_img]:block"
          dangerouslySetInnerHTML={{ __html: currentBanner.html }}
        />
      </div>
    </aside>
  );
}
