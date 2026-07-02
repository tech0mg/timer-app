/**
 * データ同期サービス
 * ------------------------------------------------------------
 * 設定シートで選択された列に従い、HubSpotのデータを各シートへ出力します。
 */

/** プロパティ値をセル用に正規化 */
function normalizeValue_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  return v;
}

/** レコードの関連付けIDリストを取得（例: type='companies'） */
function associationIds_(record, type) {
  if (!record.associations || !record.associations[type] || !record.associations[type].results) return [];
  return record.associations[type].results.map(function (r) { return String(r.id); });
}

/** シートを見出し＋データで上書き（既存データはクリア） */
function writeSheet_(sheetName, header, rows) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(sheetName);
  if (!sh) sh = ss.insertSheet(sheetName);

  sh.clear();
  sh.getRange(1, 1, 1, header.length).setValues([header])
    .setFontWeight('bold').setBackground('#e8f0fe');
  sh.setFrozenRows(1);
  if (rows.length) {
    sh.getRange(2, 1, rows.length, header.length).setValues(rows);
  }
  // 更新日時をメモ
  sh.getRange(1, header.length + 1).setNote('最終更新: ' + new Date());
  return rows.length;
}

/**
 * 単一オブジェクトを同期
 * @return {number} 書き込んだ行数
 */
function syncObject_(objectType, sheetName) {
  var props = ConfigSheet.getSelected(objectType);
  if (!props.length) {
    throw new Error(objectType + ' の収集列が未選択です。「設定」シートでチェックしてください。');
  }
  var records = HubSpot.listAll(objectType, props);
  var header = ['id'].concat(props);
  var rows = records.map(function (r) {
    var props_ = r.properties || {};
    return [r.id].concat(props.map(function (p) { return normalizeValue_(props_[p]); }));
  });
  return writeSheet_(sheetName, header, rows);
}

/** 全オブジェクトを同期（トリガー/メニュー共通のコア） */
function syncAll() {
  Config.OBJECTS.forEach(function (o) {
    syncObject_(o.type, o.sheet);
  });
}

/**
 * 会社・コンタクトの「ID → 表示名」マップを構築
 * @param {string} objectType 'companies' | 'contacts'
 */
function buildDisplayMap_(objectType) {
  var def = getObjectDef_(objectType);
  var displayProp = def ? def.display : 'name';
  var records = HubSpot.listAll(objectType, [displayProp]);
  var map = {};
  records.forEach(function (r) {
    var props = r.properties || {};
    map[String(r.id)] = normalizeValue_(props[displayProp]) || String(r.id);
  });
  return map;
}

/**
 * 取引に会社・コンタクトを結合した集計シートを作成。
 * 「集計がままならない」を解決するための主要機能。
 */
function buildDealAggregation() {
  var dealProps = ConfigSheet.getSelected('deals');

  // 表示名マップを先に構築
  var companyMap = buildDisplayMap_('companies');
  var contactMap = buildDisplayMap_('contacts');

  // 取引を関連付きで取得
  var deals = HubSpot.listAll('deals', dealProps, ['companies', 'contacts']);

  var header = ['取引ID'].concat(dealProps).concat(['関連会社', '関連コンタクト']);
  var rows = deals.map(function (d) {
    var props = d.properties || {};
    var base = [d.id].concat(dealProps.map(function (p) { return normalizeValue_(props[p]); }));
    var companies = associationIds_(d, 'companies').map(function (id) { return companyMap[id] || id; }).join(' / ');
    var contacts = associationIds_(d, 'contacts').map(function (id) { return contactMap[id] || id; }).join(' / ');
    return base.concat([companies, contacts]);
  });

  return writeSheet_(Config.AGG_SHEET, header, rows);
}
