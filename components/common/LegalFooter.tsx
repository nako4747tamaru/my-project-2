'use client';

import React from 'react';
import Link from 'next/link';
import { CreditCard } from 'lucide-react';
import { LegalTab } from './LegalModal';
import { RAKUTEN_AFFILIATE_DISCLOSURE } from '../../lib/affiliates';

interface LegalFooterProps {
  onOpenLegal?: (tab: LegalTab) => void;
  className?: string;
}

export default function LegalFooter({
  onOpenLegal,
  className = '',
}: LegalFooterProps) {
  return (
    <div className="w-full">
      <footer className={`py-6 px-4 text-center text-xs text-slate-500 border-t border-slate-800/80 bg-[#0C101C] ${className}`}>
        <div className="max-w-md mx-auto space-y-3">
          {/* 法務・規約リンクリスト */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-medium text-slate-400">
            <Link
              href="/types"
              className="hover:text-slate-200 transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-slate-400 cursor-pointer"
            >
              16タイプ一覧解説
            </Link>
            <span className="text-slate-700 hidden sm:inline">•</span>
            {onOpenLegal ? (
              <button
                onClick={() => onOpenLegal('privacy')}
                className="hover:text-slate-200 transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-slate-400 cursor-pointer"
              >
                プライバシーポリシー
              </button>
            ) : (
              <Link
                href="/legal?tab=privacy"
                className="hover:text-slate-200 transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-slate-400"
              >
                プライバシーポリシー
              </Link>
            )}
            <span className="text-slate-700 hidden sm:inline">•</span>
            {onOpenLegal ? (
              <button
                onClick={() => onOpenLegal('tokusho')}
                className="hover:text-slate-200 transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-slate-400 cursor-pointer"
              >
                特定商取引法に基づく表記
              </button>
            ) : (
              <Link
                href="/legal?tab=tokusho"
                className="hover:text-slate-200 transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-slate-400"
              >
                特定商取引法に基づく表記
              </Link>
            )}
            <span className="text-slate-700 hidden sm:inline">•</span>
            {onOpenLegal ? (
              <button
                onClick={() => onOpenLegal('terms')}
                className="hover:text-slate-200 transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-slate-400 cursor-pointer"
              >
                利用規約
              </button>
            ) : (
              <Link
                href="/legal?tab=terms"
                className="hover:text-slate-200 transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-slate-400"
              >
                利用規約
              </Link>
            )}
            <span className="text-slate-700 hidden sm:inline">•</span>
            <Link
              href="/account"
              className="inline-flex items-center gap-1 hover:text-indigo-300 text-indigo-400/90 transition-colors underline underline-offset-4 decoration-indigo-800/80 hover:decoration-indigo-400 cursor-pointer"
            >
              <CreditCard className="w-3 h-3 text-indigo-400" />
              <span>定期課金の確認・解約</span>
            </Link>
          </div>

          {/* 免責・PR表記ミニテキスト */}
          <div className="space-y-1 max-w-sm mx-auto">
            <p className="text-[10px] text-slate-500 leading-relaxed">
              ※本サービスは心理学モデルに基づく自己分析支援ツールであり、医療行為・確定診断を行うものではありません。
            </p>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              {RAKUTEN_AFFILIATE_DISCLOSURE}
            </p>
          </div>

          {/* コピーライト */}
          <p className="text-[10px] text-slate-600 font-mono">
            © 2026 ココロナビ 16タイプ診断（KokoroNavi） All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
