'use client';

import React from 'react';
import { RAKUTEN_EVENT_BANNER } from '../../lib/affiliates';

interface RakutenEventBannerProps {
  className?: string;
}

/**
 * 楽天アフィリエイト 公式イベントバナー枠（楽天スーパーSALE・お買い物マラソン等）
 * - lib/affiliates.ts の RAKUTEN_EVENT_BANNER で ON/OFF およびバナーHTML（またはURL）を管理
 * - スマホ・PC両対応（中央寄せ・はみ出し防止）＋ 小さなPR表記付き
 */
export default function RakutenEventBanner({ className = '' }: RakutenEventBannerProps) {
  if (!RAKUTEN_EVENT_BANNER.enabled) {
    return null;
  }

  const trimmedHtml = RAKUTEN_EVENT_BANNER.html?.trim() || '';
  const hasImageLink = Boolean(
    RAKUTEN_EVENT_BANNER.imageUrl?.trim() && RAKUTEN_EVENT_BANNER.linkUrl?.trim()
  );

  if (!trimmedHtml && !hasImageLink) {
    return null;
  }

  return (
    <aside
      aria-label="楽天市場おすすめキャンペーン（PR）"
      className={`no-print w-full max-w-md mx-auto ${className}`}
    >
      <div className="rounded-2xl bg-[#141A29]/80 border border-slate-800/80 p-3 shadow-md space-y-2 text-center rakuten-event-banner-box">
        <div className="flex items-center justify-center gap-1.5">
          <span className="inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700/70 tracking-wider rakuten-event-banner-pr">
            PR
          </span>
          <span className="text-[10px] text-slate-400 rakuten-event-banner-label">
            楽天市場キャンペーン
          </span>
        </div>

        {trimmedHtml ? (
          <div
            className="w-full overflow-hidden flex justify-center [&_a]:inline-block [&_a]:max-w-full [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:mx-auto [&_img]:block"
            dangerouslySetInnerHTML={{ __html: trimmedHtml }}
          />
        ) : (
          <div className="w-full overflow-hidden flex justify-center">
            <a
              href={RAKUTEN_EVENT_BANNER.linkUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-block max-w-full hover:opacity-95 transition-opacity"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={RAKUTEN_EVENT_BANNER.imageUrl}
                alt={RAKUTEN_EVENT_BANNER.alt || '楽天市場キャンペーン（PR）'}
                className="max-w-full h-auto rounded-xl mx-auto block"
                loading="lazy"
              />
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
