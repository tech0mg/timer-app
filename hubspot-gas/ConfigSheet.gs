/**
 * 「設定」シート（列選択マスタ）
 * ------------------------------------------------------------
 * 収集するカラムをチェックボックスで任意に選択できます。
 * HubSpotのプロパティ一覧APIから利用可能な列を自動で取り込みます。
 *
 * シート構成:
 *   A: オブジェクト（取引/コンタクト/会社）
 *   B: プロパティ内部名（HubSpot internal name）
 *   C: ラベル（画面表示名）
 *   D: 型
 *   E: 収集する（チェックボックス）
 */
var ConfigSheet = (function () {
  var HEADERS = ['オブジェクト', 'プロパティ内部名', 'ラベル', '型', '収集する'];
  var COL_OBJ = 0, COL_NAME = 1, COL_LABEL = 2, COL_TYPE = 3, COL_CHECK = 4;

  function sheet_() {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(Config.CONFIG_SHEET);
    if (!sh) {
      sh = ss.insertSheet(Config.CONFIG_SHEET, 0);
      sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
        .setFontWeight('bold').setBackground('#f1f3f4');
      sh.setFrozenRows(1);
      sh.setColumnWidth(COL_NAME + 1, 220);
      sh.setColumnWidth(COL_LABEL + 1, 240);
    }
    return sh;
  }

  /** シートの全データ行を読み込み（配列） */
  function readRows_() {
    var sh = sheet_();
    var last = sh.getLastRow();
    if (last < 2) return [];
    return sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  }

  /**
   * HubSpotから最新のプロパティ一覧を取得して設定シートを再構築。
   * 既存のチェック状態（収集する）は可能な限り引き継ぎます。
   */
  function refreshProperties() {
    var sh = sheet_();

    // 既存のチェック状態を退避（キー: type||name）
    var prevChecked = {};
    var initialRun = readRows_().length === 0;
    readRows_().forEach(function (r) {
      prevChecked[r[COL_OBJ] + '||' + r[COL_NAME]] = r[COL_CHECK] === true;
    });

    var rows = [];
    Config.OBJECTS.forEach(function (obj) {
      var defaults = Config.DEFAULT_PROPS[obj.type] || [];
      var props = HubSpot.listProperties(obj.type);

      // 見やすさのためラベル順にソート
      props.sort(function (a, b) {
        return String(a.label || a.name).localeCompare(String(b.label || b.name), 'ja');
      });

      props.forEach(function (p) {
        var key = obj.label + '||' + p.name;
        var checked;
        if (prevChecked.hasOwnProperty(key)) {
          checked = prevChecked[key];               // 既存の選択を維持
        } else {
          checked = initialRun && defaults.indexOf(p.name) !== -1; // 初回のみ既定ON
        }
        rows.push([obj.label, p.name, p.label || p.name, p.type || '', checked]);
      });
    });

    // 一旦クリアして書き直し
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS.length).clearContent()
        .clearDataValidations();
    }
    if (rows.length) {
      sh.getRange(2, 1, rows.length, HEADERS.length).setValues(rows);
      // E列をチェックボックス化
      sh.getRange(2, COL_CHECK + 1, rows.length, 1)
        .insertCheckboxes();
    }
    return rows.length;
  }

  /**
   * 指定オブジェクトで「収集する」がONの内部名リストを返す。
   * 設定シートが未整備の場合は DEFAULT_PROPS にフォールバック。
   */
  function getSelected(objectType) {
    var def = getObjectDef_(objectType);
    var label = def ? def.label : objectType;
    var selected = [];
    readRows_().forEach(function (r) {
      if (r[COL_OBJ] === label && r[COL_CHECK] === true && r[COL_NAME]) {
        selected.push(String(r[COL_NAME]));
      }
    });
    if (!selected.length) {
      return (Config.DEFAULT_PROPS[objectType] || []).slice();
    }
    return selected;
  }

  /** サイドバー用: 全設定を構造化して返す */
  function getAll() {
    var byType = {};
    Config.OBJECTS.forEach(function (o) { byType[o.label] = { type: o.type, label: o.label, props: [] }; });
    readRows_().forEach(function (r) {
      var grp = byType[r[COL_OBJ]];
      if (grp) grp.props.push({ name: r[COL_NAME], label: r[COL_LABEL], type: r[COL_TYPE], checked: r[COL_CHECK] === true });
    });
    return Config.OBJECTS.map(function (o) { return byType[o.label]; });
  }

  /**
   * サイドバー用: チェック状態をまとめて反映。
   * @param {Object} checkedMap { "オブジェクトラベル||内部名": true/false }
   */
  function applyChecked(checkedMap) {
    var sh = sheet_();
    var last = sh.getLastRow();
    if (last < 2) return 0;
    var range = sh.getRange(2, 1, last - 1, HEADERS.length);
    var values = range.getValues();
    var changed = 0;
    for (var i = 0; i < values.length; i++) {
      var key = values[i][COL_OBJ] + '||' + values[i][COL_NAME];
      if (checkedMap.hasOwnProperty(key)) {
        var next = checkedMap[key] === true;
        if (values[i][COL_CHECK] !== next) { values[i][COL_CHECK] = next; changed++; }
      }
    }
    range.setValues(values);
    return changed;
  }

  return {
    refreshProperties: refreshProperties,
    getSelected: getSelected,
    getAll: getAll,
    applyChecked: applyChecked
  };
})();
