/**
 * HubSpot API クライアント
 * ------------------------------------------------------------
 * Private App のアクセストークン（Script Properties: HUBSPOT_TOKEN）を使用します。
 * 429（レート制限）と 5xx は指数バックオフで自動リトライします。
 */
var HubSpot = (function () {
  var BASE = 'https://api.hubapi.com';

  function token_() {
    var t = PropertiesService.getScriptProperties().getProperty(Config.PROP_TOKEN);
    if (!t) {
      throw new Error('HubSpotのアクセストークンが未設定です。メニュー「HubSpot同期 ▸ 初期設定（トークン）」から設定してください。');
    }
    return t;
  }

  /** 低レベルHTTPリクエスト（リトライ付き） */
  function request_(method, path, payload) {
    var options = {
      method: method,
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token_() },
      muteHttpExceptions: true
    };
    if (payload) options.payload = JSON.stringify(payload);

    var attempt = 0;
    while (true) {
      var res = UrlFetchApp.fetch(BASE + path, options);
      var code = res.getResponseCode();

      if (code === 429 || code >= 500) {
        attempt++;
        if (attempt > 5) {
          throw new Error('HubSpot APIのリトライ上限に達しました (' + code + '): ' + res.getContentText());
        }
        Utilities.sleep(Math.pow(2, attempt) * 500); // 1s, 2s, 4s, 8s, 16s
        continue;
      }
      if (code < 200 || code >= 300) {
        throw new Error('HubSpot APIエラー (' + code + '): ' + res.getContentText());
      }
      var text = res.getContentText();
      return text ? JSON.parse(text) : {};
    }
  }

  /**
   * 指定オブジェクトのプロパティ定義一覧を取得
   * @return {Array<{name,label,type,fieldType,groupName}>}
   */
  function listProperties(objectType) {
    var data = request_('get', '/crm/v3/properties/' + objectType + '?archived=false');
    return data.results || [];
  }

  /**
   * 指定オブジェクトを全件取得（ページング）
   * @param {string} objectType
   * @param {Array<string>} properties   取得するプロパティの内部名
   * @param {Array<string>} associations 併せて取得する関連オブジェクト（例: ['companies','contacts']）
   * @return {Array<Object>} HubSpotレコード配列
   */
  function listAll(objectType, properties, associations) {
    var results = [];
    var after = null;
    var propsParam = (properties && properties.length)
      ? '&properties=' + properties.map(encodeURIComponent).join(',') : '';
    var assocParam = (associations && associations.length)
      ? '&associations=' + associations.map(encodeURIComponent).join(',') : '';

    do {
      var afterParam = after ? '&after=' + encodeURIComponent(after) : '';
      var data = request_('get',
        '/crm/v3/objects/' + objectType + '?limit=100' + propsParam + assocParam + afterParam);
      var page = data.results || [];
      for (var i = 0; i < page.length; i++) results.push(page[i]);
      after = (data.paging && data.paging.next) ? data.paging.next.after : null;
      if (after) Utilities.sleep(150); // レート制御（10秒あたり100リクエスト上限への配慮）
    } while (after);

    return results;
  }

  return {
    listProperties: listProperties,
    listAll: listAll
  };
})();
