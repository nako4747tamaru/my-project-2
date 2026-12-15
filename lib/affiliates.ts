export interface RakutenAffiliateItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  buttonText: string;
  url: string;
  /** 楽天公式商品画像URL（設定すると商品カード内に画像を表示します） */
  imageUrl?: string;
  iconType: 'aroma' | 'eyemask' | 'wear';
}

export type RakutenBannerItem = {
  id: string;
  label: string; // 管理用メモ（例: '楽天モバイル常設'、'楽天スーパーSALE'）
  html: string; // 楽天アフィリエイト「ツールを使う > アフィリエイトバナー」から発行した公式HTMLソース
  enabled: boolean;
  startDate?: string; // ISO日時（任意。指定時はこの日時以降に表示）
  endDate?: string; // ISO日時（任意。指定時はこの日時を過ぎると自動で非表示になりベース枠に戻る）
};

/**
 * 楽天アフィリエイト 公式バナー配列（自動スライド＋期限切れ自動非表示対応）
 * - 常設ベース枠（startDate / endDate 未指定）をベースにし、セール時のみ期間指定付きオブジェクトを追加することで
 *   セール期間中は自動スライド表示、期間終了後は自動でベース枠へ切り戻ります。
 */
export const RAKUTEN_BANNERS: RakutenBannerItem[] = [
  {
    id: 'rakuten-mobile-base',
    label: '楽天モバイル（ベース常設枠）',
    html: '', // 後から楽天モバイルの公式バナーHTMLを貼る
    enabled: false,
  },
  // セール時はここに startDate / endDate 付きでオブジェクトを追加するだけで自動スライド対象になる
  // 例:
  // {
  //   id: 'rakuten-super-sale-202612',
  //   label: '楽天スーパーSALE',
  //   html: '<a href="...">...</a>',
  //   enabled: true,
  //   startDate: '2026-12-04T20:00:00+09:00',
  //   endDate: '2026-12-11T01:59:59+09:00',
  // },
];

/**
 * 現在時刻において表示対象となる有効な楽天バナー一覧を抽出する
 */
export function getActiveRakutenBanners(now: Date = new Date()): RakutenBannerItem[] {
  const nowMs = now.getTime();
  return RAKUTEN_BANNERS.filter((item) => {
    if (!item.enabled || !item.html.trim()) return false;

    if (item.startDate) {
      const startMs = Date.parse(item.startDate);
      if (!Number.isNaN(startMs) && nowMs < startMs) {
        return false;
      }
    }

    if (item.endDate) {
      const endMs = Date.parse(item.endDate);
      if (!Number.isNaN(endMs) && nowMs > endMs) {
        return false;
      }
    }

    return true;
  });
}

/**
 * 楽天アフィリエイト おすすめセルフケアアイテム設定
 * ※ 表示順：香りケア → 目元ケア → 休養ウェア
 * ※ 楽天アフィリエイトのリンクURLや商品画像URLを差し替える場合は、下記を書き換えてください。
 */
export const RAKUTEN_AFFILIATE_DISCLOSURE =
  '※当サイトは楽天アフィリエイト等のアフィリエイトプログラムに参加しています（PR）';

export const RAKUTEN_RECOMMENDED_ITEMS: RakutenAffiliateItem[] = [
  {
    id: 'aroma-stress-spray',
    tag: '香りケア',
    title: '天然アロマ ストレスケアスプレー 選べる2点セット',
    description:
      '日中の気分転換と就寝前のリラックスを香りで切り替え。自分のタイプや気分に合わせて好きな2種類を選べる天然精油100%のアロマスプレーセットです。',
    buttonText: '楽天市場で見る',
    url: 'https://hb.afl.rakuten.co.jp/ichiba/5aef0793.cebca289.5aef0794.25173275/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Faromaspray%2Fsp-stress-set%2F&link_type=hybrid_url&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJoeWJyaWRfdXJsIiwic2l6ZSI6IjI0MHgyNDAiLCJuYW0iOjEsIm5hbXAiOiJyaWdodCIsImNvbSI6MSwiY29tcCI6ImRvd24iLCJwcmljZSI6MSwiYm9yIjoxLCJjb2wiOjEsImJidG4iOjEsInByb2QiOjAsImFtcCI6ZmFsc2V9',
    imageUrl: '',
    iconType: 'aroma',
  },
  {
    id: 'nerugoo-hot-eyemask',
    tag: '目元ケア',
    title: 'nerugoo 充電式ホットアイマスク（シルク素材）',
    description:
      '考えすぎて頭や目が疲れた夜に。繰り返し使えるUSB充電式＆30分オートオフ機能付きで、目元をじんわり温めながらそのまま深く眠れます。',
    buttonText: '楽天市場で見る',
    url: 'https://hb.afl.rakuten.co.jp/ichiba/5aeee6c1.41a7a11e.5aeee6c2.bcb1fd9a/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fsalua-eyemaskstore%2F10000000%2F&link_type=hybrid_url&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJoeWJyaWRfdXJsIiwic2l6ZSI6IjI0MHgyNDAiLCJuYW0iOjEsIm5hbXAiOiJyaWdodCIsImNvbSI6MSwiY29tcCI6ImRvd24iLCJwcmljZSI6MSwiYm9yIjoxLCJjb2wiOjEsImJidG4iOjEsInByb2QiOjAsImFtcCI6ZmFsc2V9',
    imageUrl: '',
    iconType: 'eyemask',
  },
  {
    id: 'venex-recovery-wear',
    tag: '休養ウェア',
    title: 'VENEX（ベネクス）リカバリーウェア コンフォートポンチ 上下セット',
    description:
      '休養専用ウェアの定番モデル（男女兼用）。特殊繊維が自宅でのリラックスタイムや睡眠環境をサポートし、心身のオン・オフをしっかり切り替えます。',
    buttonText: '楽天市場で見る',
    url: 'https://hb.afl.rakuten.co.jp/ichiba/5aef011c.ca3e5b18.5aef011d.6767c6b9/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fvenex-j%2F8660%2F&link_type=hybrid_url&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJoeWJyaWRfdXJsIiwic2l6ZSI6IjI0MHgyNDAiLCJuYW0iOjEsIm5hbXAiOiJyaWdodCIsImNvbSI6MSwiY29tcCI6ImRvd24iLCJwcmljZSI6MSwiYm9yIjoxLCJjb2wiOjEsImJidG4iOjEsInByb2QiOjAsImFtcCI6ZmFsc2V9',
    imageUrl: '',
    iconType: 'wear',
  },
];
