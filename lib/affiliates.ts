export interface RakutenAffiliateItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  buttonText: string;
  url: string;
  iconType: 'cbt' | 'guide' | 'relax';
}

/**
 * 楽天アフィリエイト おすすめ書籍・セルフケアアイテム設定
 * ※ 楽天アフィリエイトのリンクURLを差し替える場合は、下記の url 項目を書き換えてください。
 */
export const RAKUTEN_AFFILIATE_DISCLOSURE =
  '※当サイトは楽天アフィリエイト等のアフィリエイトプログラムに参加しています（PR）';

export const RAKUTEN_RECOMMENDED_ITEMS: RakutenAffiliateItem[] = [
  {
    id: 'cbt-workbook',
    tag: 'おすすめ書籍',
    title: '思考の癖を整える認知行動療法入門',
    description: '自分の思考パターンを客観視し、日々のストレスを軽くする実践ワークブック',
    buttonText: '楽天市場で見る',
    url: 'https://a.r10.to/placeholder1',
    iconType: 'cbt',
  },
  {
    id: 'mbti-guide',
    tag: '性格分析ガイド',
    title: '16タイプ性格診断 徹底解説ガイド',
    description: '強み・弱みや対人関係の傾向をさらに深く理解したい方へ',
    buttonText: '楽天市場で見る',
    url: 'https://a.r10.to/placeholder2',
    iconType: 'guide',
  },
  {
    id: 'relax-care',
    tag: 'セルフケア',
    title: '心と体をゆるめるリラックス・快眠ケア',
    description: '考えすぎて疲れた夜に。手軽に取り入れられるセルフケアアイテム',
    buttonText: '楽天市場で見る',
    url: 'https://a.r10.to/placeholder3',
    iconType: 'relax',
  },
];
