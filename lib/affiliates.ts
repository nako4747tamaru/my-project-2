export interface RakutenAffiliateItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  buttonText: string;
  url: string;
  /** 楽天公式商品画像URL（設定すると商品カード内に画像を表示します） */
  imageUrl?: string;
  iconType: 'warm' | 'roomwear' | 'aroma' | 'eyemask' | 'wear';
}

export type RakutenBannerItem = {
  id: string;
  label: string; // 管理用メモ（例: '楽天モバイル常設枠'、'楽天スーパーSALE'）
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
    id: 'rakuten-travel-base',
    label: '楽天トラベル常設枠',
    html: '<a href="https://hb.afl.rakuten.co.jp/hsc/5aef57ee.6546fca5.5aef57aa.defcd727/?link_type=pict&ut=eyJwYWdlIjoic2hvcCIsInR5cGUiOiJwaWN0IiwiY29sIjoxLCJjYXQiOiIxIiwiYmFuIjoyMTg4NjQ4LCJhbXAiOmZhbHNlfQ%3D%3D" target="_blank" rel="nofollow sponsored noopener" style="word-wrap:break-word;"><img src="https://hbb.afl.rakuten.co.jp/hsb/5aef57ee.6546fca5.5aef57aa.defcd727/?me_id=2100001&me_adv_id=2188648&t=pict" border="0" style="margin:2px" alt="" title=""></a>',
    enabled: true,
  },
  {
    id: 'rakuten-mobile-base',
    label: '楽天モバイル常設枠',
    html: '<a href="https://hb.afl.rakuten.co.jp/hsc/5aef5b7d.2fe08628.5aef57aa.defcd727/?link_type=pict&rafst=rmn&ut=eyJwYWdlIjoic2hvcCIsInR5cGUiOiJwaWN0IiwiY29sIjoxLCJjYXQiOjEsImJhbiI6MjM3Nzg5NSwiYW1wIjpmYWxzZX0%3D" target="_blank" rel="nofollow sponsored noopener" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;max-width:420px;padding:8px 12px;border-radius:10px;background:linear-gradient(135deg,#BF0000 0%,#E6006B 100%);color:#ffffff;text-decoration:none;box-shadow:0 3px 10px rgba(230,0,107,0.25);word-wrap:break-word;"><span style="text-align:left;min-width:0;"><span style="display:block;font-size:12px;font-weight:800;line-height:1.3;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">楽天モバイル｜Rakuten最強プラン</span><span style="display:block;font-size:10px;opacity:0.93;margin-top:2px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">データ無制限・おトクなキャンペーン実施中</span></span><span style="flex-shrink:0;background:#ffffff;color:#BF0000;font-size:11px;font-weight:800;padding:5px 11px;border-radius:9999px;white-space:nowrap;">詳細を見る ›</span></a>',
    enabled: true,
  },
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
 * 楽天アフィリエイト おすすめセルフケア・温活アイテム設定（計5商品）
 * ※ 表示順：アイキャッチ温活・部屋着2点 → 香りケア → 目元ケア → 休養ウェア
 */
export const RAKUTEN_AFFILIATE_DISCLOSURE =
  '※当サイトは楽天アフィリエイト等のアフィリエイトプログラムに参加しています（PR）';

export const RAKUTEN_RECOMMENDED_ITEMS: RakutenAffiliateItem[] = [
  {
    id: 'darkangel-warm-pants',
    tag: '温活・冷え対策',
    title: 'Dark Angel 元祖裏起毛パンツ（極暖・冷え対策）',
    description:
      '冬の冷えは心身のストレスや睡眠の質低下の大敵。自宅でのリラックスタイムや就寝前の冷え対策に人気の裏起毛ルームパンツです。',
    buttonText: '楽天市場で見る',
    url: 'https://hb.afl.rakuten.co.jp/ichiba/5aef50e7.855b5f0d.5aef50e8.652f889f/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fdarkangel%2Fto2309-3814%2F&link_type=pict&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJwaWN0Iiwic2l6ZSI6IjI0MHgyNDAiLCJuYW0iOjEsIm5hbXAiOiJyaWdodCIsImNvbSI6MSwiY29tcCI6ImRvd24iLCJwcmljZSI6MSwiYm9yIjoxLCJjb2wiOjEsImJidG4iOjEsInByb2QiOjAsImFtcCI6ZmFsc2V9',
    imageUrl:
      'https://hbb.afl.rakuten.co.jp/hgb/5aef50e7.855b5f0d.5aef50e8.652f889f/?me_id=1224379&item_id=10036257&pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fdarkangel%2Fcabinet%2F12863863%2F14326421%2F3814-main-261210-2.jpg%3F_ex%3D240x240&s=240x240&t=pict',
    iconType: 'warm',
  },
  {
    id: 'darkangel-warm-onepiece',
    tag: 'ゆったり部屋着',
    title: 'Dark Angel 裏起毛Aラインルームワンピース',
    description:
      '締め付け感のないゆったりシルエットで心も体もリラックス。寒い季節のおうち時間を快適に過ごすあったかウェアです。',
    buttonText: '楽天市場で見る',
    url: 'https://hb.afl.rakuten.co.jp/ichiba/5aef50e7.855b5f0d.5aef50e8.652f889f/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fdarkangel%2Fop2210-3398v1%2F&link_type=pict&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJwaWN0Iiwic2l6ZSI6IjI0MHgyNDAiLCJuYW0iOjEsIm5hbXAiOiJyaWdodCIsImNvbSI6MSwiY29tcCI6ImRvd24iLCJwcmljZSI6MCwiYm9yIjoxLCJjb2wiOjEsImJidG4iOjEsInByb2QiOjAsImFtcCI6ZmFsc2V9',
    imageUrl:
      'https://hbb.afl.rakuten.co.jp/hgb/5aef50e7.855b5f0d.5aef50e8.652f889f/?me_id=1224379&item_id=10035762&pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fdarkangel%2Fcabinet%2F12863863%2F11%2F14199245%2F3398v1-main-261112.jpg%3F_ex%3D240x240&s=240x240&t=pict',
    iconType: 'roomwear',
  },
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
