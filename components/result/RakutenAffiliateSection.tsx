'use client';

import React, { useState, useRef, useCallback } from 'react';
import {
  Leaf,
  Moon,
  Sparkles,
  Flame,
  Heart,
  ExternalLink,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  RAKUTEN_RECOMMENDED_ITEMS,
  RAKUTEN_AFFILIATE_DISCLOSURE,
  RakutenAffiliateItem,
} from '../../lib/affiliates';

interface RakutenAffiliateSectionProps {
  className?: string;
}

function renderItemIcon(iconType: RakutenAffiliateItem['iconType']) {
  switch (iconType) {
    case 'warm':
      return <Flame className="w-4 h-4 text-rose-300 rakuten-icon-cbt" />;
    case 'roomwear':
      return <Heart className="w-4 h-4 text-pink-300 rakuten-icon-cbt" />;
    case 'aroma':
      return <Leaf className="w-4 h-4 text-rose-300 rakuten-icon-cbt" />;
    case 'eyemask':
      return <Moon className="w-4 h-4 text-indigo-300 rakuten-icon-guide" />;
    case 'wear':
      return <Sparkles className="w-4 h-4 text-amber-300 rakuten-icon-relax" />;
  }
}

function getIconBoxClass(iconType: RakutenAffiliateItem['iconType']) {
  switch (iconType) {
    case 'warm':
    case 'roomwear':
    case 'aroma':
      return 'bg-rose-500/15 border-rose-400/30 rakuten-icon-box-cbt';
    case 'eyemask':
      return 'bg-indigo-500/15 border-indigo-400/30 rakuten-icon-box-guide';
    case 'wear':
      return 'bg-amber-500/15 border-amber-400/30 rakuten-icon-box-relax';
  }
}

/**
 * おすすめ商品 横スライド式カルーセル（計5商品・スワイプ／矢印／ドット対応）
 * - imageUrl がある商品：大きく見やすい商品画像を表示（画像タップでも楽天へ遷移）
 * - imageUrl が空の商品：既存アイコン表示を維持
 */
export default function RakutenAffiliateSection({ className = '' }: RakutenAffiliateSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const total = RAKUTEN_RECOMMENDED_ITEMS.length;

  const scrollToIndex = useCallback(
    (index: number) => {
      const clamped = ((index % total) + total) % total;
      setActiveIndex(clamped);
      const track = trackRef.current;
      if (track) {
        const slideWidth = track.clientWidth;
        track.scrollTo({
          left: slideWidth * clamped,
          behavior: 'smooth',
        });
      }
    },
    [total]
  );

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    const clamped = Math.max(0, Math.min(total - 1, idx));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  }, [activeIndex, total]);

  return (
    <section
      aria-label="あなたの思考タイプを整えるおすすめアイテム（PR）"
      className={`no-print rounded-3xl bg-gradient-to-b from-[#181F33] to-[#121625] border border-slate-700/60 p-5 sm:p-6 shadow-xl space-y-4 rakuten-affiliate-section ${className}`}
    >
      {/* セクション見出し & ページ数・矢印コントロール */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center shrink-0 rakuten-header-icon-box">
              <ShoppingBag className="w-3.5 h-3.5 text-rose-300 rakuten-header-icon" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug rakuten-section-title">
              あなたの思考タイプを整えるおすすめアイテム（PR）
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700/70 shrink-0 rakuten-pr-badge">
            PR
          </span>
        </div>

        {/* 景品表示法対策（PR表記） + カルーセル操作ナビ */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <p className="text-[10px] text-slate-400 leading-relaxed rakuten-disclosure">
            {RAKUTEN_AFFILIATE_DISCLOSURE}
          </p>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-mono text-slate-400 rakuten-disclosure">
              {activeIndex + 1} / {total}
            </span>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              aria-label="前の商品を見る"
              className="w-7 h-7 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/70 flex items-center justify-center transition-colors cursor-pointer rakuten-carousel-nav-btn"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              aria-label="次の商品を見る"
              className="w-7 h-7 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/70 flex items-center justify-center transition-colors cursor-pointer rakuten-carousel-nav-btn"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 横スライド式カルーセルトラック（スマホスワイプ対応） */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar -mx-1"
      >
        {RAKUTEN_RECOMMENDED_ITEMS.map((item) => {
          const hasImage = Boolean(item.imageUrl?.trim());
          return (
            <div key={item.id} className="w-full shrink-0 snap-center px-1">
              <div className="h-full rounded-2xl bg-[#1F273D]/70 hover:bg-[#242D46]/80 border border-slate-700/60 p-4 transition-all duration-200 flex flex-col justify-between gap-3.5 rakuten-item-card">
                {hasImage ? (
                  /* 商品画像あり（一回り大きく見やすい表示・タップでリンク遷移） */
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="w-full max-w-[260px] aspect-[4/3] sm:w-44 sm:h-44 sm:aspect-square rounded-2xl bg-white border border-slate-700/50 overflow-hidden shrink-0 flex items-center justify-center p-2 shadow-md hover:opacity-95 transition-transform hover:scale-[1.02] rakuten-item-img-box"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-contain rounded-xl"
                        loading="lazy"
                      />
                    </a>
                    <div className="flex-1 min-w-0 space-y-1.5 text-left w-full">
                      <span className="inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/60 rakuten-item-tag">
                        {item.tag}
                      </span>
                      <h4 className="text-sm font-bold text-white leading-snug rakuten-item-title">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          className="hover:underline underline-offset-2"
                        >
                          {item.title}
                        </a>
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed rakuten-item-desc">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* 商品画像なし（既存アイコン表示を維持） */
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${getIconBoxClass(
                        item.iconType
                      )}`}
                    >
                      {renderItemIcon(item.iconType)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/60 rakuten-item-tag">
                        {item.tag}
                      </span>
                      <h4 className="text-sm font-bold text-white leading-snug rakuten-item-title">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed rakuten-item-desc">
                        {item.description}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BF0000] to-[#E11D48] hover:from-[#D60000] hover:to-[#F43F5E] text-white font-bold text-xs shadow-md shadow-rose-950/40 transition-all active:scale-[0.98] rakuten-cta-btn"
                  >
                    <span>{item.buttonText}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ドットインジケーター & スワイプヒント */}
      <div className="flex flex-col items-center gap-1.5 pt-0.5">
        <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="おすすめ商品スライド">
          {RAKUTEN_RECOMMENDED_ITEMS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${idx + 1}番目の商品（${item.title}）を表示`}
                onClick={() => scrollToIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'w-6 bg-rose-400 rakuten-carousel-dot-active'
                    : 'w-2 bg-slate-600 hover:bg-slate-400 rakuten-carousel-dot'
                }`}
              />
            );
          })}
        </div>
        <span className="text-[10px] text-slate-400 rakuten-disclosure">
          ← 左右スワイプ・矢印で他のアイテムもチェック →
        </span>
      </div>
    </section>
  );
}
