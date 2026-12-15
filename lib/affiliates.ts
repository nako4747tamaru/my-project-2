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

export interface RakutenEventBannerConfig {
  /** バナーを表示するかどうか（HTMLまたはURL設定後に true へ変更） */
  enabled: boolean;
  /** 楽天アフィリエイトの「アフィリエイトバナー」からコピーしたHTMLソース */
  html: string;
  /** HTMLの代わりに画像URL＋リンクURLで指定したい場合用（任意） */
  imageUrl?: string;
  linkUrl?: string;
  alt?: string;
}

/**
 * 楽天アフィリエイト 公式イベントバナー設定（楽天スーパーSALE・お買い物マラソン等）
 * ※ バナーHTMLを貼り付けて enabled: true にすると、トップ画面・診断結果画面のバナー枠に表示されます。
 */
export const RAKUTEN_EVENT_BANNER: RakutenEventBannerConfig = {
  enabled: false, // バナーHTMLを設定したら true に切り替える
  html: '', // 楽天アフィリエイトの「アフィリエイトバナー」からコピーしたHTMLソースをここに貼る
};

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
