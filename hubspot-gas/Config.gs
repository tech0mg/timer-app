/**
 * 全体設定・定数
 * ------------------------------------------------------------
 * ここを変更すれば対象オブジェクトやシート名を調整できます。
 */
var Config = {
  // Script Properties のキー
  PROP_TOKEN: 'HUBSPOT_TOKEN',

  // 設定（マスタ）シート名
  CONFIG_SHEET: '設定',

  // 取引に会社・コンタクトを結合した集計シート名
  AGG_SHEET: '取引_集計',

  // 収集対象オブジェクトの定義
  //   type    : HubSpot APIのオブジェクトタイプ
  //   sheet   : データ出力先シート名
  //   label   : 画面表示用の名称
  //   display : 集計時に「表示名」として使うプロパティ（関連付け表示に使用）
  OBJECTS: [
    { type: 'deals',     sheet: '取引',       label: '取引',       display: 'dealname' },
    { type: 'contacts',  sheet: 'コンタクト', label: 'コンタクト', display: 'email' },
    { type: 'companies', sheet: '会社',       label: '会社',       display: 'name' }
  ],

  // 初回にプロパティ一覧を作ったとき、既定でONにする列
  DEFAULT_PROPS: {
    deals:     ['dealname', 'amount', 'dealstage', 'pipeline', 'closedate', 'createdate'],
    contacts:  ['email', 'firstname', 'lastname', 'company', 'phone', 'createdate'],
    companies: ['name', 'domain', 'industry', 'city', 'country', 'createdate']
  },

  // 自動同期の実行間隔（時間）
  AUTO_SYNC_HOURS: 6
};

/** OBJECTS 定義から type で1件取得 */
function getObjectDef_(type) {
  for (var i = 0; i < Config.OBJECTS.length; i++) {
    if (Config.OBJECTS[i].type === type) return Config.OBJECTS[i];
  }
  return null;
}
