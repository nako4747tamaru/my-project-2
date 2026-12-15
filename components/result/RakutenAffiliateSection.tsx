'use client';

import React from 'react';
import { Leaf, Moon, Sparkles, ExternalLink, ShoppingBag } from 'lucide-react';
import {
  RAKUTEN_RECOMMENDED_ITEMS,
  RAKUTEN_AFFILIATE_DISCLOSURE,
  RakutenAffiliateItem,
} from '../../lib/affiliates';

function renderItemIcon(iconType: RakutenAffiliateItem['iconType']) {
  switch (iconType) {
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
    case 'aroma':
      return 'bg-rose-500/15 border-rose-400/30 rakuten-icon-box-cbt';
    case 'eyemask':
      return 'bg-indigo-500/15 border-indigo-400/30 rakuten-icon-box-guide';
    case 'wear':
      return 'bg-amber-500/15 border-amber-400/30 rakuten-icon-box-relax';
  }
}

export default function RakutenAffiliateSection() {
  return (
    <section
      aria-label="あなたの思考タイプを整えるおすすめアイテム（PR）"
      className="no-print rounded-3xl bg-gradient-to-b from-[#181F33] to-[#121625] border border-slate-700/60 p-5 sm:p-6 shadow-xl space-y-4 rakuten-affiliate-section"
    >
      {/* セクション見出し */}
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

        {/* 景品表示法対策（PR表記） */}
        <p className="text-[10px] text-slate-400 leading-relaxed rakuten-disclosure">
          {RAKUTEN_AFFILIATE_DISCLOSURE}
        </p>
      </div>

      {/* 商品カード一覧 */}
      <div className="space-y-3">
        {RAKUTEN_RECOMMENDED_ITEMS.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-[#1F273D]/70 hover:bg-[#242D46]/80 border border-slate-700/60 p-4 transition-all duration-200 space-y-3 rakuten-item-card"
          >
            <div className="flex items-start gap-3">
              {item.imageUrl?.trim() ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-white/95 border border-slate-700/50 overflow-hidden shrink-0 flex items-center justify-center p-1 shadow-sm hover:opacity-95 transition-opacity rakuten-item-img-box"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-contain rounded-lg"
                    loading="lazy"
                  />
                </a>
              ) : (
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${getIconBoxClass(
                    item.iconType
                  )}`}
                >
                  {renderItemIcon(item.iconType)}
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-1">
                <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/60 rakuten-item-tag">
                  {item.tag}
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-white leading-snug rakuten-item-title">
                  {item.title}
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed rakuten-item-desc">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#BF0000] to-[#E11D48] hover:from-[#D60000] hover:to-[#F43F5E] text-white font-bold text-xs shadow-md shadow-rose-950/40 transition-all active:scale-[0.98] rakuten-cta-btn"
              >
                <span>{item.buttonText}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
