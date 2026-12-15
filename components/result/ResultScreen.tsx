'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Lock,
  Sparkles,
  AlertTriangle,
  Leaf,
  Clock,
  ChevronRight,
  Share2,
  RotateCcw,
  Check,
  Compass,
  Activity,
  Layers,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  Camera,
  FileDown,
  Printer,
  Loader2,
  CreditCard,
  Home,
} from 'lucide-react';
import { saveDiagnosticHistory } from '../../lib/history';

import { QUESTIONS as defaultQuestions } from '../../lib/questions';
import { PERSONALITY_TYPES } from '../../lib/analytics';
import {
  calculatePersonality,
  PersonalityResult,
  Answers,
  DistortionScoreItem,
  Question,
} from '../../lib/personality';
import OwlMascot from '../common/OwlMascot';
import TypeAnimalIcon from './TypeAnimalIcon';
import DistortionRadarChart from './DistortionRadarChart';
import LegalModal, { LegalTab } from '../common/LegalModal';
import LegalFooter from '../common/LegalFooter';
import RakutenBannerCarousel from '../common/RakutenBannerCarousel';
import RakutenAffiliateSection from './RakutenAffiliateSection';
import ComingSoonSection from './ComingSoonSection';
import ThemeToggle from '../theme/ThemeToggle';
import { resetDiagnosticSession } from '../../lib/session';

export interface ResultScreenProps {
  /** ユーザーのニックネーム */
  userName?: string;
  /** ユーザーの回答（質問IDまたはインデックス -> 1〜5の選択値） */
  answers?: Answers;
  /** 質問リスト（未指定時は標準の100問を使用） */
  questions?: Question[];
  /** 事前計算済みの結果（指定があれば計算をスキップ） */
  initialResult?: PersonalityResult;
  /** 明示的なタイプ指定（例: 'ENFJ'） */
  initialType?: string;
  /** 有料プラン解放時のコールバック（Stripe決済URL遷移など） */
  onUnlockPremium?: () => void;
  /** 再診断ボタン押下時のコールバック */
  onRetest?: () => void;
  /** トップページへ戻るコールバック */
  onBackToHome?: () => void;
  /** シェアボタン押下時のコールバック */
  onShare?: () => void;
  /** 既に有料会員であるかどうかのフラグ */
  isPremiumUnlocked?: boolean;
}

/**
 * デフォルトのサンプル回答生成
 * (INTP, 要休息レベル5, 白黒思考・すべき思考傾向)
 */
function createSampleAnswers(questionsList: Question[] = defaultQuestions): Answers {
  const sample: Answers = {};
  questionsList.forEach((q, idx) => {
    const key = q.id ?? idx + 1;
    let val = 3;
    if (q.dim === 'EI') {
      val = q.pole === 'I' ? 5 : 1; // Iを強く
    } else if (q.dim === 'SN') {
      val = q.pole === 'N' ? 5 : 1; // Nを強く
    } else if (q.dim === 'TF') {
      val = q.pole === 'T' ? 5 : 1; // Tを強く -> INTP
    } else if (q.dim === 'JP') {
      val = q.pole === 'P' ? 5 : 1; // Pを強く
    } else if (q.dim === 'fatigue') {
      val = 5; // 要休息 (レベル5)
    } else if (q.dim === 'all-or-nothing' || q.dim === 'should') {
      val = 5; // 顕著な歪み
    } else {
      val = 3;
    }
    sample[key] = val;
    sample[idx] = val;
  });
  return sample;
}

/**
 * 2×2 配置の SNSシェア ＆ 画像・PDF保存ボタングループ
 */
interface ShareButtonGroupProps {
  onShareX: () => void;
  onShareLine: () => void;
  onSaveImage: () => void;
  onShareNative: () => void;
  onSavePdf: () => void;
  isExportingImage: boolean;
  isExportingPdf: boolean;
  isExportingAny: boolean;
  title?: string;
  subtitle?: string;
}

function ShareButtonGroup({
  onShareX,
  onShareLine,
  onSaveImage,
  onShareNative,
  onSavePdf,
  isExportingImage,
  isExportingPdf,
  isExportingAny,
  title = '診断結果をシェア・保存',
  subtitle = 'X・LINE・Instagram・TikTok対応',
}: ShareButtonGroupProps) {
  return (
    <div className="rounded-3xl bg-gradient-to-b from-[#1C2339] to-[#121625] border border-slate-700/70 p-4 sm:p-5 shadow-xl space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          <span className="text-xs font-bold text-white tracking-wide">{title}</span>
        </div>
        <span className="text-[10px] text-slate-400 font-medium">{subtitle}</span>
      </div>

      {/* 2×2 グリッド配置（スマートフォン・PC両対応） */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {/* 1. X（旧Twitter）シェアボタン */}
        <button
          onClick={onShareX}
          className="flex flex-col items-start p-3 sm:p-3.5 rounded-2xl bg-[#0b0e14] dark:bg-[#0b0e14] light:bg-[#FFFDF9] hover:bg-[#141a24] border border-slate-700/80 hover:border-slate-500 shadow-md text-left transition-all active:scale-[0.98] cursor-pointer group share-btn-x"
          title="診断結果をXでポスト"
        >
          <div className="flex items-center justify-between w-full mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-white/10 dark:bg-white/10 flex items-center justify-center text-white share-x-icon-box group-hover:bg-white/20 transition-colors">
              <svg className="w-3.5 h-3.5 fill-white dark:fill-white share-x-icon" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/10 dark:bg-white/10 share-x-badge font-semibold group-hover:text-white">
              ポスト
            </span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-white dark:text-white share-x-text tracking-wide">X でシェア</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-400 share-x-subtext mt-0.5">#ココロナビ 投稿</span>
        </button>

        {/* 2. LINEで送るボタン */}
        <button
          onClick={onShareLine}
          className="flex flex-col items-start p-3 sm:p-3.5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] shadow-md shadow-emerald-950/40 text-left transition-all active:scale-[0.98] cursor-pointer group share-btn-white-text"
          title="LINEで友だちやトークに共有"
        >
          <div className="flex items-center justify-between w-full mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-black/15 flex items-center justify-center text-white">
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 4.269 8.846 10.019 9.576.39.085.922.259 1.057.595.121.304.08.779.039 1.085l-.171 1.026c-.053.303-.242 1.185 1.039.646 1.281-.54 6.911-4.069 9.428-6.967 1.739-1.907 2.589-3.864 2.589-5.965z"/>
              </svg>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-black/20 text-white font-semibold">
              トーク
            </span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-white tracking-wide">LINEで送る</span>
          <span className="text-[10px] text-white/90 mt-0.5">友だちに教える</span>
        </button>

        {/* 3. 「結果カードを画像として保存」（Instagram・TikTok・保存用） */}
        <button
          onClick={onSaveImage}
          disabled={isExportingAny}
          className="flex flex-col items-start p-3 sm:p-3.5 rounded-2xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-95 shadow-md shadow-pink-950/40 text-left transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer group share-btn-white-text"
          title="インスタストーリーやTikTok用の高画質画像（PNG）として保存"
        >
          <div className="flex items-center justify-between w-full mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-black/20 flex items-center justify-center text-white">
              {isExportingImage ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Camera className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
              )}
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-black/25 text-white font-semibold">
              PNG保存
            </span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-white tracking-wide">
            {isExportingImage ? '画像作成中...' : '画像として保存'}
          </span>
          <span className="text-[10px] text-white/90 mt-0.5">ストーリー・TikTok📸</span>
        </button>

        {/* 4. スマホ標準の共有（Web Share API / その他） */}
        <button
          onClick={onShareNative}
          className="flex flex-col items-start p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 shadow-md shadow-indigo-950/40 text-left transition-all active:scale-[0.98] cursor-pointer group share-btn-white-text"
          title="AirDropやその他のSNSで共有、またはリンクをコピー"
        >
          <div className="flex items-center justify-between w-full mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-black/20 flex items-center justify-center text-white">
              <Share2 className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-black/25 text-white font-semibold">
              共有
            </span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-white tracking-wide">その他で共有</span>
          <span className="text-[10px] text-white/90 mt-0.5">AirDrop・リンクコピー</span>
        </button>
      </div>

        {/* PDF形式ダウンロード用オプションボタン */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
          <span className="text-[10px] text-slate-400">印刷・保管用フォーマット</span>
          <button
            onClick={onSavePdf}
            disabled={isExportingAny}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 py-1 px-2.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-700/60 transition-colors disabled:opacity-50 cursor-pointer pdf-download-btn"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-300 pdf-download-icon" />
                <span>PDF作成中...</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5 text-emerald-400 pdf-download-icon" />
                <span>PDFでダウンロード</span>
              </>
            )}
          </button>
        </div>
    </div>
  );
}

export default function ResultScreen({
  userName = 'ゲスト',
  answers,
  questions = defaultQuestions,
  initialResult,
  initialType,
  onUnlockPremium,
  onRetest,
  onBackToHome,
  onShare,
  isPremiumUnlocked = false,
}: ResultScreenProps) {
  // 診断結果の算出
  const result: PersonalityResult = useMemo(() => {
    if (initialResult) return initialResult;
    const finalAnswers =
      answers && Object.keys(answers).length > 0
        ? answers
        : createSampleAnswers(questions);
    const calculated = calculatePersonality(questions, finalAnswers);

    if (initialType && PERSONALITY_TYPES[initialType.toUpperCase().trim()]) {
      const targetType = initialType.toUpperCase().trim();
      const info = PERSONALITY_TYPES[targetType];
      return {
        ...calculated,
        type: targetType,
        info,
        title: info.name,
        catchphrase: info.catchphrase,
        description: info.description,
        strengths: info.strengths,
        weaknesses: info.weaknesses,
        stressSignals: info.stressSignals,
        growthAdvice: info.growthAdvice,
      };
    }

    return calculated;
  }, [answers, questions, initialResult, initialType]);

  const STORAGE_KEY_PREMIUM = 'kokoro_navi_premium_unlocked_v1';
  const [unlocked, setUnlocked] = useState(isPremiumUnlocked);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showAxesDetail, setShowAxesDetail] = useState(true);

  // 画像 / PDF 保存用のステート
  const [exportingState, setExportingState] = useState<'idle' | 'image' | 'pdf'>('idle');
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);

  // 法務・規約モーダルステート
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab>('privacy');

  const handleOpenLegal = (tab: LegalTab) => {
    setLegalModalTab(tab);
    setLegalModalOpen(true);
  };

  // 診断を最初からやり直す（ゲストデータのクリーンリセット）
  const handleTriggerRetest = () => {
    if (window.confirm('回答データを初期化して、最初から診断をやり直しますか？')) {
      resetDiagnosticSession();
      if (onRetest) {
        onRetest();
      } else if (typeof window !== 'undefined') {
        window.location.href = '/?mode=chat&reset=true';
      }
    }
  };

  // トップページに戻る
  const handleTriggerBackToHome = () => {
    if (onBackToHome) {
      onBackToHome();
    } else if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  // 購入状態の自動復元 ＆ Stripe決済リダイレクト結果の検知
  useEffect(() => {
    try {
      const isSaved = localStorage.getItem(STORAGE_KEY_PREMIUM) === 'true';
      if (isSaved) {
        setUnlocked(true);
      }

      // 診断結果を過去の診断履歴（マイページ用）へ自動保存
      if (result && result.type) {
        saveDiagnosticHistory({
          userName,
          type: result.type,
          title: result.title || result.info?.name || '性格診断結果',
          shortName: result.info?.shortName || result.type,
          fatigueScore: result.fatigue?.score || 0,
          fatigueLevel: result.fatigue?.level || 1,
          fatigueStatus: result.fatigue?.status || '良好',
          topDistortions: (result.distortions || []).slice(0, 3).map((d) => ({
            type: d.type,
            name: d.name,
            percentage: d.percentage,
            severity: d.severity,
          })),
          axes: {
            EI: { label: result.axes.EI.primary, strength: result.axes.EI.strength },
            SN: { label: result.axes.SN.primary, strength: result.axes.SN.strength },
            TF: { label: result.axes.TF.primary, strength: result.axes.TF.strength },
            JP: { label: result.axes.JP.primary, strength: result.axes.JP.strength },
          },
          answersCount: Object.keys(answers || {}).length,
        });
      }

      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const sessionIdParam = params.get('session_id');

        if (params.get('unlocked') === 'true' || params.get('success') === 'true') {
          setUnlocked(true);
          localStorage.setItem(STORAGE_KEY_PREMIUM, 'true');
          setExportSuccessMessage('🎉 決済が完了し、完全レポートがアンロックされました！');

          if (sessionIdParam) {
            localStorage.setItem('kokoro_navi_stripe_session_id', sessionIdParam);
            // サーバーから顧客情報を取得して保存（ポータル連携をスムーズにするため）
            fetch(`/api/verify-session?session_id=${encodeURIComponent(sessionIdParam)}`)
              .then((res) => res.json())
              .then((data) => {
                if (data.customerId) {
                  localStorage.setItem('kokoro_navi_stripe_customer_id', data.customerId);
                }
                if (data.customerEmail) {
                  localStorage.setItem('kokoro_navi_stripe_customer_email', data.customerEmail);
                }
              })
              .catch(() => {});
          }
        } else if (params.get('canceled') === 'true') {
          setExportErrorMessage('決済がキャンセルされました。いつでも再度お試しいただけます。');
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // キャプチャ対象エリアの参照
  const captureCardRef = useRef<HTMLDivElement>(null);
  // SNSシェアカード（専用プレビューボックス）の参照
  const shareCardPreviewRef = useRef<HTMLDivElement>(null);

  const topDistortion = result.topDistortions[0];

// Stripe決済ボタンハンドラー（実決済API連携）
  const handleCheckout = async () => {
    if (onUnlockPremium) {
      onUnlockPremium();
      return;
    }

    setIsCheckingOut(true);
    setExportErrorMessage(null);

    try {
      const returnPath = typeof window !== 'undefined' ? window.location.pathname : '/result';
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName,
          type: result.type,
          returnPath,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || '決済セッションの作成に失敗しました。');
      }

      // Stripe決済ページ（またはシミュレーション完了URL）へリダイレクト
      window.location.href = data.url;
    } catch (err: any) {
      console.error('Checkout error:', err);
      const rawMessage = err.message || '';
      let friendlyMessage = '決済画面の起動に失敗しました。時間をおいて再試行してください。';

      if (
        rawMessage.includes('cannot currently make live charges') ||
        rawMessage.includes('live charges') ||
        rawMessage.includes('signed up for live')
      ) {
        friendlyMessage = '【決済準備中】現在Stripe本番決済機能の申請・確認中です。完了まで今しばらくお待ちください。';
      } else if (rawMessage) {
        friendlyMessage = `決済エラー: ${rawMessage}`;
      }

      setExportErrorMessage(friendlyMessage);
      setIsCheckingOut(false);
    }
  };

  // 共通の共有用文言生成
  const getShareDetails = () => {
    const typeName = result.info.shortName || result.info.name || result.title;
    const distortionSnippet = topDistortion?.name ? `\n🧠 思考の癖傾向: ${topDistortion.name}` : '';
    const shareUrl =
      typeof window !== 'undefined'
        ? window.location.origin || window.location.href
        : 'https://kokoronavi.com';

    const shareText = `＼ ココロナビで心と性格を診断したよ 🦉✨ ／

【${userName}さんの診断結果】
🕊️ タイプ: ${result.type}（${typeName}）
💬 「${result.catchphrase}」
🌿 メンタル疲弊度: ${result.fatigue.title} (Lv.${result.fatigue.level}/5)${distortionSnippet}

100問の対話で、自分だけの取扱説明書と心の処方箋が届きました💌
あなたは何タイプ？ここから無料で診断できるよ👇
${shareUrl}

#ココロナビ #性格診断 #MBTI`;

    return { shareText, shareUrl, typeName };
  };

  // 1. X（旧Twitter）シェア
  const handleShareX = () => {
    const { shareText, shareUrl } = getShareDetails();
    const tweetIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}&url=${encodeURIComponent(shareUrl)}`;

    if (onShare) onShare();

    if (typeof window !== 'undefined') {
      window.open(tweetIntentUrl, '_blank', 'noopener,noreferrer');
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`).catch(() => {});
    }

    setExportSuccessMessage('X投稿画面を開きました！（文言をコピーしました🕊️）');
    setTimeout(() => setExportSuccessMessage(null), 3500);
  };

  // 2. LINEで送る
  const handleShareLine = () => {
    const { shareUrl } = getShareDetails();
    // LINE公式の共有URL
    const lineShareUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
      shareUrl
    )}`;

    if (onShare) onShare();

    if (typeof window !== 'undefined') {
      window.open(lineShareUrl, '_blank', 'noopener,noreferrer');
    }

    setExportSuccessMessage('LINEの共有画面を開きました！💬');
    setTimeout(() => setExportSuccessMessage(null), 3500);
  };

  // 4. スマホ標準の共有（Web Share API / その他）
  const handleShareNative = async () => {
    const { shareText, shareUrl, typeName } = getShareDetails();
    if (onShare) onShare();

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `【ココロナビ】${userName}さんの診断結果: ${result.type}（${typeName}）`,
          text: shareText,
          url: shareUrl,
        });
        setExportSuccessMessage('診断結果を共有しました！✨');
        setTimeout(() => setExportSuccessMessage(null), 3500);
        return;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return; // ユーザーキャンセル
        }
      }
    }

    // クリップボードへコピー（PCなど非対応環境）
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        setExportSuccessMessage('診断URLと結果をコピーしました！プロフィールのURLやメッセージに貼ってね📋');
        setTimeout(() => setExportSuccessMessage(null), 3500);
      } catch {
        setExportErrorMessage('クリップボードへのコピーに失敗しました');
        setTimeout(() => setExportErrorMessage(null), 3500);
      }
    }
  };

  // キャプチャ実行ヘルパー関数
  const executeCapture = async (targetElement?: HTMLElement | null): Promise<HTMLCanvasElement | null> => {
    const element = targetElement || captureCardRef.current;
    if (!element) return null;

    // 動的インポート（SSR対策＆バンドル軽量化）
    const html2canvas = (await import('html2canvas')).default;

    const canvas = await html2canvas(element, {
      scale: 2, // 高解像度（Retina）
      useCORS: true,
      logging: false,
      backgroundColor: '#0C101C', // ダークテーマ背景色
      windowWidth: element.scrollWidth,
    });

    return canvas;
  };

  // ブラウザ印刷・PDF出力
  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };
  const getSafeFileName = (extension: string) => {
    const cleanName = (userName || 'result').replace(/[/\\?%*:|"<>]/g, '_');
    const dateStr = new Date().toISOString().slice(0, 10);
    return `kokoro-navi-${cleanName}-${result.type}-${dateStr}.${extension}`;
  };

  // 3. 画像（PNG）として保存（Instagram・TikTok・LINE・SNSシェア用）
  const handleSaveImage = async (isShareCard = false) => {
    if (exportingState !== 'idle') return;
    try {
      setExportingState('image');
      setExportErrorMessage(null);

      // DOM更新とレンダリング準備のためのマイクロウェイト
      await new Promise((r) => setTimeout(r, 120));

      const targetEl = isShareCard && shareCardPreviewRef.current 
        ? shareCardPreviewRef.current 
        : captureCardRef.current;

      const canvas = await executeCapture(targetEl);
      if (!canvas) throw new Error('キャプチャ対象が見つかりませんでした');

      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = getSafeFileName(isShareCard ? 'share.png' : 'png');
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExportSuccessMessage('診断結果画像を保存しました！ストーリーやTikTok、LINEでシェアしてね📸');
      setTimeout(() => setExportSuccessMessage(null), 3500);
    } catch (err) {
      console.error('Failed to export image:', err);
      setExportErrorMessage('画像の保存に失敗しました。もう一度お試しください。');
      setTimeout(() => setExportErrorMessage(null), 3500);
    } finally {
      setExportingState('idle');
    }
  };

  // PDFとしてダウンロード
  const handleSavePdf = async () => {
    if (exportingState !== 'idle') return;
    try {
      setExportingState('pdf');
      setExportErrorMessage(null);

      // DOM更新とレンダリング準備のためのマイクロウェイト
      await new Promise((r) => setTimeout(r, 120));

      const canvas = await executeCapture();
      if (!canvas) throw new Error('キャプチャ対象が見つかりませんでした');

      const { jsPDF } = await import('jspdf');

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // A4幅 210mm を基準に、カードの縦横比に応じた高さを算出
      const pdfWidth = 210;
      const pdfHeight = (imgHeight * pdfWidth) / imgWidth;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(getSafeFileName('pdf'));

      setExportSuccessMessage('診断結果カード（PDF）をダウンロードしました！📄');
      setTimeout(() => setExportSuccessMessage(null), 3500);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      setExportErrorMessage('PDFの作成に失敗しました。もう一度お試しください。');
      setTimeout(() => setExportErrorMessage(null), 3500);
    } finally {
      setExportingState('idle');
    }
  };

  // 疲弊度ゲージのカラー設定 (1〜5)
  const GAUGE_COLORS = [
    { level: 1, bg: 'bg-[#10B981]', activeBorder: 'ring-[#10B981]' }, // 元気
    { level: 2, bg: 'bg-[#84CC16]', activeBorder: 'ring-[#84CC16]' },
    { level: 3, bg: 'bg-[#F59E0B]', activeBorder: 'ring-[#F59E0B]' },
    { level: 4, bg: 'bg-[#F97316]', activeBorder: 'ring-[#F97316]' },
    { level: 5, bg: 'bg-[#EF4444]', activeBorder: 'ring-[#EF4444]' }, // 要休息
  ];

  return (
    <div className="min-h-screen bg-[#0C101C] text-slate-100 font-sans pb-16 selection:bg-purple-900 selection:text-purple-200">
      {/* --- ヘッダー / ナビバー --- */}
      <header className="sticky top-0 z-40 bg-[#0C101C]/90 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <Link
            href="/"
            className="flex items-center gap-1.5 sm:gap-2 hover:opacity-85 transition-opacity group shrink-0 min-w-0"
            title="トップページ（再診断）へ戻る"
          >
            <OwlMascot size={26} className="shrink-0" />
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <span className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-indigo-300 transition-colors tracking-tight whitespace-nowrap">
                分析結果
              </span>
              <span className="hidden sm:inline-block text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/60 font-medium whitespace-nowrap shrink-0">
                100問完了
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle />

            <Link
              href="/account"
              title="マイページ・定期課金の確認と解約"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-700 text-xs text-slate-300 hover:text-white transition-colors border border-slate-700/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <CreditCard className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="hidden sm:inline">マイページ</span>
            </Link>

            <button
              onClick={() => handleOpenLegal('privacy')}
              title="プライバシーポリシー・利用規約"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-700 text-xs text-slate-400 hover:text-white transition-colors border border-slate-700/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>規約</span>
            </button>

            <button
              onClick={handleTriggerRetest}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-700 text-xs text-slate-300 hover:text-white transition-colors border border-slate-700/60 cursor-pointer whitespace-nowrap shrink-0"
              title="最初からやり直す（回答データを初期化）"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>再診断</span>
            </button>
          </div>
        </div>
      </header>

      {/* サブヘッダー表示 */}
      <div className="max-w-md mx-auto px-4 pt-3 pb-1 text-center">
        <p className="text-xs text-slate-400 font-medium">
          {userName}さんのレポート ・ 100問回答済み
        </p>
      </div>

      <main className="max-w-md mx-auto px-4 py-3 space-y-5">
        {/* ======================================================== */}
        {/* ダウンロード ＆ SNSシェアカード (上部クイックアクセス) */}
        {/* ======================================================== */}
        <ShareButtonGroup
          onShareX={handleShareX}
          onShareLine={handleShareLine}
          onSaveImage={() => handleSaveImage(false)}
          onShareNative={handleShareNative}
          onSavePdf={handleSavePdf}
          isExportingImage={exportingState === 'image'}
          isExportingPdf={exportingState === 'pdf'}
          isExportingAny={exportingState !== 'idle'}
          title="診断結果をシェア・保存"
          subtitle="SNS対応 ＆ 高画質保存"
        />

        {/* ======================================================== */}
        {/* SNS・LINEシェア用専用カード（プレビュー用デザインボックス） */}
        {/* ======================================================== */}
        <div className="rounded-3xl bg-gradient-to-b from-[#1E1B4B]/70 via-[#161C2E] to-[#121625] share-outer-card border border-indigo-500/40 p-4 sm:p-5 shadow-2xl space-y-3.5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-lg bg-pink-500/20 text-pink-300 share-card-top-icon">
                <Share2 className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-white share-card-top-title tracking-wide">SNS・LINEシェア用カード</span>
            </div>
            <span className="text-[10px] text-indigo-300/80 bg-indigo-950/60 share-card-badge px-2 py-0.5 rounded-full border border-indigo-800/60">
              シェア専用画像
            </span>
          </div>

          {/* シェア用カード本体（html2canvasキャプチャ対象） */}
          <div
            ref={shareCardPreviewRef}
            className="rounded-2xl bg-gradient-to-br from-[#1C2339] via-[#121727] to-[#0A0D18] share-preview-card border border-indigo-400/30 p-4 sm:p-5 text-center shadow-lg relative overflow-hidden"
          >
            {/* 上部ヘッダーバッジ */}
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800/80 share-preview-header">
              <div className="flex items-center gap-1.5">
                <OwlMascot size={20} />
                <span className="text-[11px] font-black tracking-wider text-indigo-200 share-preview-brand">ココロナビ KokoroNavi</span>
              </div>
              <span className="text-[10px] text-slate-300 bg-slate-800/80 share-preview-user-badge px-2 py-0.5 rounded-full border border-slate-700/60">
                {userName}さんの診断結果
              </span>
            </div>

            {/* キャラクターアイコン ＆ タイプ表示 */}
            <div className="flex items-center justify-center gap-3 my-2">
              <div className="p-1 rounded-2xl bg-indigo-950/80 dark:bg-indigo-950/80 animal-avatar-box border border-indigo-500/30 shadow-md">
                <TypeAnimalIcon type={result.type} size={64} priority />
              </div>
              <div className="text-left space-y-0.5">
                <span className="text-[10px] text-indigo-300 share-preview-group font-bold block">
                  {result.info.group || '性格タイプ'}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white share-preview-type tracking-wider">
                  {result.type}
                </h3>
                <p className="text-xs font-bold text-slate-200 share-preview-typename">
                  {result.info.shortName || result.title}
                </p>
              </div>
            </div>

            {/* キャッチフレーズ */}
            <div className="my-2.5 px-3 py-1.5 rounded-xl bg-purple-950/50 share-preview-catchphrase border border-purple-500/30 inline-block max-w-full">
              <p className="text-xs font-medium text-purple-200 italic">
                「{result.catchphrase}」
              </p>
            </div>

            {/* 要約テキスト */}
            <p className="text-[11px] text-slate-300 share-preview-description leading-relaxed text-left bg-black/30 p-2.5 rounded-xl border border-slate-800/80 line-clamp-3">
              {result.description}
            </p>

            {/* 疲弊度 ＆ 最も出やすい思考の癖（要約バッジ） */}
            <div className="grid grid-cols-2 gap-2 my-2.5 text-[10px]">
              <div className="p-2 rounded-lg bg-slate-900/70 share-preview-subcard border border-slate-800 text-left">
                <span className="text-slate-400 block">🌿 メンタル疲弊度</span>
                <span className="font-bold text-amber-300">{result.fatigue.title} (Lv.{result.fatigue.level}/5)</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/70 share-preview-subcard border border-slate-800 text-left">
                <span className="text-slate-400 block">🧠 思考の癖傾向</span>
                <span className="font-bold text-rose-300 truncate block">
                  {topDistortion?.name || '良好・バランス型'}
                </span>
              </div>
            </div>

            {/* ハッシュタグ・フッター */}
            <div className="pt-2 border-t border-slate-800/80 share-preview-footer flex items-center justify-between text-[10px] text-slate-400">
              <span className="text-slate-300 font-bold">#ココロナビ #性格診断 #{result.type}</span>
              <span className="font-mono text-indigo-400">kokoronavi.com</span>
            </div>
          </div>

          {/* 専用アクションボタン（カード画像保存 ＆ LINEシェア） */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => handleSaveImage(true)}
              disabled={exportingState !== 'idle'}
              className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-rose-950/50 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {exportingState === 'image' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>カード画像を作成中...</span>
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5 text-white" />
                  <span>シェア用画像を保存する</span>
                </>
              )}
            </button>

            <button
              onClick={handleShareLine}
              className="py-2.5 px-4 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs shadow-md shadow-emerald-950/40 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              title="LINEでこの結果をシェア"
            >
              <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 4.269 8.846 10.019 9.576.39.085.922.259 1.057.595.121.304.08.779.039 1.085l-.171 1.026c-.053.303-.242 1.185 1.039.646 1.281-.54 6.911-4.069 9.428-6.967 1.739-1.907 2.589-3.864 2.589-5.965z"/>
              </svg>
              <span>LINEシェア</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* キャプチャ対象エリア (ユーザーの診断結果カード群) */}
        {/* MBTIタイプ、認知の歪みスコア、レーダーチャート、疲弊度等を含む */}
        {/* ======================================================== */}
        <div
          ref={captureCardRef}
          id="diagnostic-result-capture-area"
          className="space-y-5 rounded-3xl bg-[#0C101C] p-0.5"
        >
          {/* キャプチャ画像用公式ヘッダーバナー */}
          <div className="rounded-2xl bg-gradient-to-r from-[#1E1B4B]/95 via-[#2A164D]/90 to-[#181F33]/95 border border-indigo-500/40 p-3.5 flex items-center justify-between text-xs shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl bg-indigo-950 border border-indigo-400/50 shadow-inner">
                <OwlMascot size={28} />
              </div>
              <div>
                <p className="font-extrabold text-white text-xs tracking-wide flex items-center gap-1.5">
                  ココロナビ 診断カルテ
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-normal">公式</span>
                </p>
                <p className="text-[10px] text-indigo-300/90">100問の対話で導く心と性格の取扱説明書</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-200 border border-indigo-700/80 text-[10px] font-bold">
                {userName} さん
              </span>
              <p className="text-[9px] text-slate-400 mt-0.5">100問回答完了済み</p>
            </div>
          </div>

          {/* ======================================================== */}
          {/* 1. MBTI 16タイプカード */}
          {/* ======================================================== */}
          <section className="relative rounded-3xl bg-gradient-to-b from-[#1C2339] via-[#161C2E] to-[#121625] border border-slate-700/60 shadow-2xl p-6 text-center overflow-hidden">
            {/* 上部ヘッダー（ページインジケータのみ） */}
            <div className="flex items-center mb-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 px-2 py-1 rounded-md bg-slate-800/50">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                <span>1 / 1</span>
              </div>
            </div>

        {/* グループバッジ（アイコン直上・中央揃え） */}
        <div className="flex justify-center mb-2">
          <div className={`inline-flex items-center px-3.5 py-1 rounded-full border text-xs font-bold tracking-wide shadow-sm result-group-badge ${
            (result.info.group || '').includes('外交官')
              ? 'bg-emerald-950/90 border-emerald-400/40 text-emerald-200 badge-group-diplomat'
              : (result.info.group || '').includes('番人')
              ? 'bg-sky-950/90 border-sky-400/40 text-sky-200 badge-group-sentinel'
              : (result.info.group || '').includes('探検家')
              ? 'bg-amber-950/90 border-amber-400/40 text-amber-200 badge-group-explorer'
              : 'bg-purple-950/90 border-purple-400/40 text-purple-200 badge-group-analyst'
          }`}>
            <span>{result.info.group || '分析家グループ'}</span>
          </div>
        </div>

            {/* 動物アイコン（最新パステル・影絵シルエット画像） */}
            <div className="flex justify-center my-3">
              <div className="relative transition-transform duration-300 hover:scale-105 filter drop-shadow-xl">
                <TypeAnimalIcon type={result.type} size={96} priority />
              </div>
            </div>

            {/* 診断タイプ表示 */}
            <div className="mt-2 space-y-1">
              <p className="text-xs text-slate-400 font-medium tracking-wide">
                {userName}さんの診断タイプ
              </p>
              <h1 className="text-5xl font-black tracking-wider text-white">
                {result.type}
              </h1>
              <p className="text-xl font-bold text-slate-200">
                {result.info.shortName || result.title}
              </p>
            </div>

            {/* キャッチフレーズ */}
            <div className="mt-3.5 inline-block max-w-full">
              <div className="px-4 py-1.5 rounded-full bg-[#242C44]/80 border border-slate-700/60 text-xs sm:text-sm text-slate-300 font-medium">
                {result.catchphrase}
              </div>
            </div>

            {/* 説明文 */}
            <p className="mt-4 text-xs sm:text-sm text-slate-300 leading-relaxed text-left bg-slate-900/40 p-4 rounded-2xl border border-slate-800/60">
              {result.description}
            </p>

            {/* タグリスト */}
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              {(result.info.tags || ['#分析力', '#独創性', '#客観性']).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs px-3 py-1 rounded-full bg-[#20273D] text-slate-300 border border-slate-700/70 font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* 4軸の内訳アコーディオン */}
            <div className="mt-5 pt-4 border-t border-slate-800/80">
              <button
                onClick={() => setShowAxesDetail(!showAxesDetail)}
                className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition-colors py-1 cursor-pointer"
              >
                <span className="flex items-center gap-1.5 font-medium">
                  <Compass className="w-3.5 h-3.5 text-indigo-400" />
                  4軸のバランス詳細（MBTI）
                </span>
                {showAxesDetail ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAxesDetail && (
                <div className="mt-3 space-y-3 pt-2 text-left animate-fadeIn">
                  {[
                    { key: 'EI', labelL: 'E 外向', labelR: 'I 内向', data: result.axes.EI },
                    { key: 'SN', labelL: 'S 感覚', labelR: 'N 直観', data: result.axes.SN },
                    { key: 'TF', labelL: 'T 思考', labelR: 'F 感情', data: result.axes.TF },
                    { key: 'JP', labelL: 'J 判断', labelR: 'P 知覚', data: result.axes.JP },
                  ].map(({ key, labelL, labelR, data }) => (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                        <span>{labelL} ({data.percentageA}%)</span>
                        <span className="text-indigo-400 font-bold">{data.primary}型</span>
                        <span>{labelR} ({data.percentageB}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden flex">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          style={{ width: `${data.percentageA}%` }}
                        />
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                          style={{ width: `${data.percentageB}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* ======================================================== */}
          {/* 2. メンタル疲弊度メーターカード */}
          {/* ======================================================== */}
          <section className="rounded-3xl bg-gradient-to-b from-[#181F33] to-[#121625] border border-slate-700/60 p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>メンタル疲弊度</span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-medium">
                充電状態チェック
              </span>
            </div>

            {/* タイトル ＆ スコア */}
            <div className="flex items-baseline justify-between pt-1">
              <h2 className="text-2xl font-black text-white tracking-tight">
                {result.fatigue.title}
              </h2>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-slate-100">{result.fatigue.level}</span>
                <span className="text-sm text-slate-400 font-bold">/ 5</span>
              </div>
            </div>

            {/* 5分割カラーゲージ */}
            <div className="space-y-1.5 pt-1">
              <div className="grid grid-cols-5 gap-2">
                {GAUGE_COLORS.map((g) => {
                  const isSelected = g.level === result.fatigue.level;
                  const isPassed = g.level <= result.fatigue.level;
                  return (
                    <div key={g.level} className="flex flex-col items-center gap-1.5">
                      <div
                        className={`w-full h-3 rounded-full transition-all duration-300 ${g.bg} ${
                          isSelected
                            ? 'ring-2 ring-white ring-offset-2 ring-offset-[#181F33] scale-105 opacity-100'
                            : isPassed
                            ? 'opacity-80'
                            : 'opacity-25'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-bold ${
                          isSelected ? 'text-white' : 'text-slate-500'
                        }`}
                      >
                        {g.level}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 左右ラベル */}
              <div className="flex justify-between text-[11px] text-slate-400 font-medium px-1">
                <span>元気</span>
                <span>要休息</span>
              </div>
            </div>

            {/* メッセージバブル */}
            <div className="mt-3 p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-xs sm:text-sm text-slate-300 leading-relaxed">
              {result.fatigue.message}
            </div>
          </section>

          {/* ======================================================== */}
          {/* 3. 認知の歪みスコア ＆ レーダーチャートカード */}
          {/* ======================================================== */}
          <section className="rounded-3xl bg-gradient-to-b from-[#181F33] to-[#121625] border border-slate-700/60 p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>認知の歪みスコア ＆ レーダーチャート</span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800/60 font-medium">
                7パターン総合分析
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              日常生活で無意識に発動している「思考の癖」のバランスです。偏りが大きい項目ほどストレスの引き金になりやすい傾向があります。
            </p>

            {/* レーダーチャート描画エリア */}
            <div className="py-2.5 px-1 bg-slate-900/50 rounded-2xl border border-slate-800/80 flex justify-center">
              <DistortionRadarChart distortions={result.distortions} size={300} />
            </div>

            {/* 最も顕著な思考癖のピックアップ */}
            {topDistortion && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#291E3B] to-[#191D33] border border-rose-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-rose-300 uppercase tracking-wide flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    最も出やすい思考の癖
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-300 px-2 py-0.5 rounded-full bg-slate-900/60 border border-amber-500/30">
                    スコア {topDistortion.percentage}%
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">
                  {topDistortion.name}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {topDistortion.explanation}
                </p>
              </div>
            )}

            {/* 7パターンのスコア一覧ミニバー */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>思考癖パターン</span>
                <span>傾向スコア</span>
              </div>
              <div className="space-y-2">
                {result.distortions.map((d) => (
                  <div key={d.type} className="flex items-center gap-2 text-xs">
                    <span className="w-24 text-[11px] text-slate-300 truncate font-medium">
                      {d.shortName || d.name}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500"
                        style={{ width: `${d.percentage}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono text-[11px] text-amber-300 font-bold">
                      {d.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ======================================================== */}
          {/* キャプチャ画像用バイラル流入バナー（インスタストーリー・TikTok対応） */}
          {/* ======================================================== */}
          <div className="rounded-2xl bg-gradient-to-r from-[#211638] via-[#1A1D33] to-[#121B35] border border-pink-500/40 p-4 text-center shadow-lg space-y-2">
            <div className="flex items-center justify-center gap-2">
              <div className="p-1 rounded-lg bg-indigo-950 border border-indigo-400/50 shadow-inner">
                <OwlMascot size={26} />
              </div>
              <span className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-purple-200 to-indigo-300">
                ココロナビ KokoroNavi
              </span>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-black text-white tracking-wide">
                ＼ あなたは何タイプ？ 🦉💭 ／
              </p>
              <p className="text-xs text-pink-200 font-bold">
                プロフィールのURLから診断してみてね！
              </p>
            </div>

            <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 px-1 border-t border-slate-700/50">
              <span className="font-mono text-indigo-300">kokoronavi.com</span>
              <span className="font-bold text-slate-300">#ココロナビ #性格診断</span>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* ダウンロード ＆ SNSシェアカード (下部リピート) */}
        {/* ======================================================== */}
        <ShareButtonGroup
          onShareX={handleShareX}
          onShareLine={handleShareLine}
          onSaveImage={() => handleSaveImage(false)}
          onShareNative={handleShareNative}
          onSavePdf={handleSavePdf}
          isExportingImage={exportingState === 'image'}
          isExportingPdf={exportingState === 'pdf'}
          isExportingAny={exportingState !== 'idle'}
          title="診断カルテを保存・友だちに送る"
          subtitle="いつでも見返せます"
        />

        {/* ======================================================== */}
        {/* 4. メンタルケア・行動アドバイス */}
        {/* ======================================================== */}
        <section className="rounded-3xl bg-gradient-to-b from-[#181F33] to-[#121625] border border-slate-700/60 p-5 sm:p-6 shadow-xl space-y-5">
          {/* ヘッダー */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Leaf className="w-3.5 h-3.5" />
              <span>MENTAL CARE</span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              メンタルケア・行動アドバイス
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {result.info.shortName || result.title}タイプが疲れたときに出やすいサインと、1日3分でできるワークだよ。
            </p>
          </div>

          {/* 陥りやすいストレスパターン */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              陥りやすいストレスパターン
            </h3>

            {(result.info.stressPatterns || [
              {
                title: '考えすぎて動けず、自己嫌悪に陥る',
                advice: '完璧な答えより、5分で試せる仮説を優先しよう。',
              },
              {
                title: '摩擦を避けて、気づけば孤立しがち',
                advice: '気軽に話せる人をひとりだけ思い浮かべておこう。',
              },
            ]).map((pattern, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-[#1F273D]/70 border border-slate-700/60 flex items-start gap-3 stress-pattern-item"
              >
                <div className="w-7 h-7 rounded-full bg-rose-950/80 stress-warning-icon-box border border-rose-700/60 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 stress-warning-icon" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-100">
                    {pattern.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {pattern.advice}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* おすすめの認知行動療法ワーク */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300">
                おすすめの認知行動療法ワーク
              </h3>
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>1日3分</span>
              </div>
            </div>

            {(result.info.cbtWorks || [
              {
                category: '行動活性化',
                title: '5分アクションプラン',
                description: '気分を待たずに、小さな行動から心を動かす',
              },
              {
                category: '問題解決療法',
                title: '心配ごとの仕分け',
                description: '頭の中の不安を「できること」と「手放すこと」に分ける',
              },
            ]).map((work, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-[#1F273D]/70 hover:bg-[#252E47] border border-slate-700/60 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-950/80 border border-purple-700/60 flex items-center justify-center shrink-0 text-purple-300 font-mono text-xs font-bold">
                    0{idx + 1}
                  </div>
                  <div>
                    <span className="text-[10px] text-purple-300 font-semibold">
                      {work.category}
                    </span>
                    <h4 className="text-xs font-bold text-slate-100">
                      {work.title}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      {work.description}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors shrink-0" />
              </div>
            ))}
          </div>
        </section>

        {/* ======================================================== */}
        {/* 5. 有料エリア（認知の歪み7パターン詳細分析 ＆ モザイク・ロック） */}
        {/* ======================================================== */}
        <section className="relative rounded-3xl bg-gradient-to-b from-[#181F33] to-[#121625] border border-slate-700/60 p-5 sm:p-6 shadow-xl overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">認知の歪み7パターン詳細分析 ＆ 自分だけのメンタル処方箋</h3>
            </div>
            {!unlocked ? (
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-purple-500/20 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1 shadow-sm">
                <Lock className="w-2.5 h-2.5 text-amber-400" />
                PREMIUM
              </span>
            ) : (
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold flex items-center gap-1 unlocked-badge">
                <CheckCircle2 className="w-2.5 h-2.5" />
                解放済み
              </span>
            )}
          </div>

          <p className="text-xs text-slate-300 mb-4 leading-relaxed">
            物事の捉え方の癖（認知の歪み7パターン）を数値化し、心を楽にする「1日3分のCBTセルフケアワーク（自分だけのメンタル処方箋）」を提供します。
          </p>

          {/* 歪みスコア一覧（ロック時はぼかし表示） */}
          <div className={`space-y-3 transition-all ${!unlocked ? 'filter blur-[7px] opacity-75 select-none pointer-events-none' : ''}`}>
            {result.distortions.map((d: DistortionScoreItem, idx: number) => {
              const isTop = d.type === topDistortion?.type;
              return (
                <div
                  key={d.type}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isTop
                      ? 'bg-[#24213D] border-rose-500/50 shadow-md shadow-rose-950/20'
                      : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-mono font-bold text-slate-300">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-200">{d.name}</span>
                      {isTop && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-900/90 text-rose-200 font-bold tracking-wide">
                          最も顕著
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono font-bold text-amber-300">
                      {d.percentage}%
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden mb-2">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500"
                      style={{ width: `${d.percentage}%` }}
                    />
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {d.explanation}
                  </p>

                  {/* 解放時のみ表示される詳細ワークヒント */}
                  {unlocked && (
                    <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2 text-[11px]">
                      <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-800/40 text-purple-200">
                        <span className="font-bold text-purple-300 mr-1.5">💡 リフレーミングの問い:</span>
                        {d.reframingQuestion}
                      </div>
                      <div className="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-indigo-200">
                        <span className="font-bold text-indigo-300 mr-1.5">🎯 今日の1日3分アクション:</span>
                        {d.actionTip}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* 解放時専用：メンタル処方箋サマリーカード */}
            {unlocked && (
              <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-indigo-950/60 via-purple-950/60 to-slate-900 border border-purple-500/40 space-y-3 print-break-inside-avoid">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    <span>あなた専用のメンタル処方箋シート</span>
                  </div>
                  <button
                    onClick={handlePrint}
                    className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-900/60 hover:bg-purple-800/80 border border-purple-400/40 text-purple-100 text-xs font-medium cursor-pointer transition-all active:scale-95"
                  >
                    <Printer className="w-3.5 h-3.5 text-purple-300" />
                    <span>処方箋を印刷 / PDF保存</span>
                  </button>
                </div>
                <h4 className="text-sm font-bold text-white">
                  {userName}さん（{result.type}型）の心の回復ステップ
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  思考の癖「{topDistortion?.name}」が出たときは、まず「事実」と「感情」をノートに書き分け、上記の「リフレーミングの問い」を自分に投げかけてみてください。1日3分の習慣で、驚くほど心が軽くなります。
                </p>
              </div>
            )}
          </div>

          {/* ロックオーバーレイ（未購入時） */}
          {!unlocked && (
            <div className="absolute inset-0 bg-[#0C101C]/88 backdrop-blur-md flex flex-col items-center justify-center p-5 sm:p-6 text-center z-20 overflow-y-auto">
              {/* プレミアム解放案内バッジ */}
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500/25 via-rose-500/25 to-purple-500/25 border border-amber-400/60 text-amber-200 text-[11px] font-bold shadow-lg shadow-amber-950/50 mb-3 animate-pulse premium-feature-badge">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 premium-feature-sparkle" />
                <span>✨ 認知行動療法（CBT）×精密プロファイリング</span>
              </div>

              {/* アイコン */}
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center shadow-xl shadow-rose-950/60 mb-3 ring-4 ring-rose-500/20">
                <Lock className="w-6 h-6 text-white" />
              </div>

              {/* タイトル ＆ 温かみのあるキャッチコピー */}
              <h4 className="text-base sm:text-lg font-black text-white mb-1 tracking-tight">
                思考の癖をほどく、あなただけのメンタル処方箋
              </h4>
              <p className="text-xs text-purple-200/90 font-medium mb-2">
                もう、ひとりで抱え込まなくて大丈夫。
              </p>
              <p className="text-xs text-slate-300 max-w-sm mb-4 leading-relaxed">
                いつも周りのために頑張りすぎてしまう{userName}さんへ。16タイプ×認知行動療法（CBT）のアプローチで、無意識のモヤモヤ・自己否定のループをすーっと和らげる完全レポートを解放します。
              </p>

              {/* 得られるメリットの箇条書きカード */}
              <div className="w-full max-w-sm bg-gradient-to-b from-[#182038]/90 to-[#121729]/95 benefit-summary-box border border-slate-700/80 rounded-2xl p-4 mb-4 text-left space-y-3 shadow-inner">
                <div className="flex items-start gap-2.5 text-xs text-slate-200 benefit-item">
                  <div className="w-5 h-5 rounded-full bg-amber-500/20 benefit-icon-box border border-amber-400/40 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <span className="font-bold text-white benefit-title text-xs block mb-0.5">
                      認知の歪み7パターン詳細分析
                    </span>
                    <p className="text-[11px] text-slate-400 benefit-desc leading-relaxed">
                      「白黒思考」「すべき思考」「心の読みすぎ」など無意識の思考癖を精密スコア化。なぜ落ち込んでしまうのか、心のつまずきポイントを根本から特定します。
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs text-slate-200 benefit-item">
                  <div className="w-5 h-5 rounded-full bg-rose-500/20 benefit-icon-box border border-rose-400/40 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <div>
                    <span className="font-bold text-white benefit-title text-xs block mb-0.5">
                      1日3分のCBTセルフケアワーク（メンタル処方箋）
                    </span>
                    <p className="text-[11px] text-slate-400 benefit-desc leading-relaxed">
                      {result.type}型（{result.info.shortName || result.title}）専用の「リフレーミングの問い」と「今日できるアクション」。不安や焦りを感じたその場でサッと心をリセット。
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs text-slate-200 benefit-item">
                  <div className="w-5 h-5 rounded-full bg-purple-500/20 benefit-icon-box border border-purple-400/40 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div>
                    <span className="font-bold text-white benefit-title text-xs block mb-0.5">
                      一生使えるあなただけの心の取扱説明書
                    </span>
                    <p className="text-[11px] text-slate-400 benefit-desc leading-relaxed">
                      スマホでいつでも読み返せる安心のセーフティネット。人間関係や仕事で疲れたときの心強いお守りになります。
                    </p>
                  </div>
                </div>
              </div>

              {/* 高輝度グラデーションCTAボタン */}
              <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full max-w-sm relative group overflow-hidden rounded-2xl p-[2px] shadow-2xl shadow-rose-500/30 hover:shadow-rose-500/50 transition-all duration-300 active:scale-[0.98] cursor-pointer disabled:opacity-75 disabled:cursor-wait"
              >
                {/* 背景のアニメーショングラデーション */}
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 via-rose-500 to-purple-600 rounded-2xl transition-all duration-300 group-hover:scale-105" />
                
                <div className="relative px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-600 to-purple-600 text-white font-black flex flex-col items-center justify-center gap-0.5 transition-all group-hover:bg-opacity-95">
                  <div className="flex items-center gap-2 text-xs sm:text-sm tracking-wide">
                    {isCheckingOut ? (
                      <>
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                        <span>Stripe決済画面へ移動中...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
                        <span>今すぐ完全レポートを解放する</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </div>
                  <span className="text-[10px] text-rose-100 font-medium">
                    ¥980/月（税込・1日約32円） ・ 縛りなし / いつでも解約可能
                  </span>
                </div>
              </button>

              {/* 安心バッジ */}
              <div className="mt-3 flex items-center justify-center gap-3 text-[10px] text-slate-400 flex-wrap">
                <span className="flex items-center gap-1 text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  いつでも解約OK
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-300">🔒 Stripeセキュア決済</span>
                <span className="text-slate-600">•</span>
                <Link
                  href="/account"
                  className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 flex items-center gap-1"
                >
                  <CreditCard className="w-3 h-3" />
                  <span>解約・マイページはこちら</span>
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* ======================================================== */}
        {/* 6. おすすめ書籍・セルフケアアイテム（楽天アフィリエイト PR） */}
        {/* ======================================================== */}
        <RakutenAffiliateSection />

        {/* ======================================================== */}
        {/* 近日公開（Coming Soon）機能エリア */}
        {/* ======================================================== */}
        <ComingSoonSection />

        {/* ======================================================== */}
        {/* ボトムアクションバー: トップに戻る / 最初から再診断 */}
        {/* ======================================================== */}
        <div className="pt-4 pb-2 space-y-3">
          <div className="p-4 rounded-3xl bg-[#141A29] border border-slate-700/80 text-center space-y-3 shadow-lg">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-300">
              <OwlMascot size={22} />
              <span>案内役ミネルヴァからのご案内</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-xs mx-auto">
              診断結果は端末の履歴に保存されています。別のニックネームで受け直したい時や、お友達に診断してもらう時はいつでもリセットして新しく始められます。
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <button
                onClick={handleTriggerBackToHome}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-indigo-400" />
                <span>トップ（紹介画面）へ戻る</span>
              </button>

              <button
                onClick={handleTriggerRetest}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-indigo-950 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                <span>最初からやり直す（リセット）</span>
              </button>
            </div>
          </div>
        </div>
        {/* 楽天アフィリエイト 最下部バナー枠（診断結果画面の最下部・フッターの上） */}
        <RakutenBannerCarousel className="pt-2" />
      </main>

      {/* 法務・規約フッター */}
      <LegalFooter onOpenLegal={handleOpenLegal} />

      {/* 法務・規約モーダル */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalModalTab}
      />

      {/* ======================================================== */}
      {/* 処理中ローディング表示（連打・誤操作防止オーバーレイ） */}
      {/* ======================================================== */}
      {exportingState !== 'idle' && (
        <div className="fixed inset-0 z-50 bg-[#0C101C]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-[#1E2538] to-[#141A29] border border-indigo-500/40 rounded-3xl p-6 max-w-xs w-full text-center shadow-2xl space-y-4 animate-fadeIn">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-900/50">
              <Loader2 className="w-7 h-7 text-white animate-spin" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-bold text-white">
                {exportingState === 'image' ? '保存画像を作成中...' : 'PDFを生成中...'}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                診断結果カードを高画質でレンダリングしています。完了まで少々お待ちください。
              </p>
            </div>
            <div className="pt-1">
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-pulse w-4/5 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 完了・エラートースト通知 */}
      {/* ======================================================== */}
      {exportSuccessMessage && (
        <div className="fixed top-16 sm:top-20 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 px-4 py-3 rounded-2xl bg-emerald-950/95 border border-emerald-500/80 text-emerald-200 text-xs font-bold shadow-2xl shadow-emerald-950/60 flex items-start sm:items-center gap-2.5 animate-fadeIn sm:max-w-md">
          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
          <span className="leading-relaxed break-words">{exportSuccessMessage}</span>
        </div>
      )}
      {exportErrorMessage && (
        <div className="fixed top-16 sm:top-20 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 px-4 py-3 rounded-2xl bg-rose-950/95 border border-rose-500/80 text-rose-200 text-xs font-bold shadow-2xl shadow-rose-950/60 flex items-start sm:items-center gap-2.5 animate-fadeIn sm:max-w-md">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
          <div className="flex-1 min-w-0">
            <p className="leading-relaxed break-words">{exportErrorMessage}</p>
          </div>
          <button
            onClick={() => setExportErrorMessage(null)}
            className="text-rose-300 hover:text-white p-1 shrink-0 -mr-1 cursor-pointer"
            title="閉じる"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
