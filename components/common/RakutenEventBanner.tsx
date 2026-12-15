'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getActiveRakutenBanners, RakutenBannerItem } from '../../lib/affiliates';

interface RakutenEventBannerProps {
  className?: string;
  /** 自動スライド間隔（ミリ秒・デフォルト5秒） */
  autoSlideIntervalMs?: number;
}

/**
 * 楽天アフィリエイト 自動スライドカルーセル＆最下部バナー枠
 * - lib/affiliates.ts の RAKUTEN_BANNERS から現在有効（enabled: true かつ期間内）なバナーを自動抽出
 * - 0件: 何も描画せず非表示
 * - 1件: ベース常設枠としてシンプルに1枚表示
 * - 2件以上: 自動スライドカルーセル＋インジケーター＆手動切替対応（ホバー中は自動停止）
 * - 期間終了（endDate超過）したバナーはクライアント上で自動除外され、放置でもベース枠へ戻ります
 */
export default function RakutenEventBanner({
  className = '',
  autoSlideIntervalMs = 5000,
}: RakutenEventBannerProps) {
  const [activeBanners, setActiveBanners] = useState<RakutenBannerItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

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

  // 複数バナーがある場合のみ自動スライド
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

  return (
    <aside
      aria-label="楽天市場おすすめキャンペーン（PR）"
      className={`no-print w-full max-w-md mx-auto ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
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

        {/* 公式バナーHTML表示エリア（レスポンシブ・はみ出し防止） */}
        <div
          key={currentBanner.id}
          className="w-full overflow-hidden flex justify-center animate-fadeIn [&_a]:inline-block [&_a]:max-w-full [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:mx-auto [&_img]:block"
          dangerouslySetInnerHTML={{ __html: currentBanner.html }}
        />

        {/* カルーセルインジケーター（複数バナー時のみ） */}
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
