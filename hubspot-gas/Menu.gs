/**
 * メニュー・初期設定・トリガー管理・UIラッパー
 * ------------------------------------------------------------
 * スプレッドシートを開くとカスタムメニュー「HubSpot同期」が追加されます。
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('HubSpot同期')
    .addItem('① 初期設定（トークン）', 'setupToken')
    .addItem('② プロパティ一覧を更新', 'refreshPropertiesMenu')
    .addItem('③ 列選択サイドバーを開く', 'openSidebar')
    .addSeparator()
    .addItem('▶ 全オブジェクトを同期', 'syncAllMenu')
    .addItem('▶ 取引の集計シートを作成', 'buildDealAggregationMenu')
    .addSeparator()
    .addItem('⏱ 自動同期を有効化', 'enableAutoSync')
    .addItem('⏱ 自動同期を無効化', 'disableAutoSync')
    .addToUi();
}

/** ① Private App トークンを Script Properties に保存 */
function setupToken() {
  var ui = SpreadsheetApp.getUi();
  var res = ui.prompt(
    'HubSpot 初期設定',
    'HubSpot Private App のアクセストークンを入力してください:',
    ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  var token = res.getResponseText().trim();
  if (!token) { ui.alert('トークンが空です。'); return; }
  PropertiesService.getScriptProperties().setProperty(Config.PROP_TOKEN, token);
  ui.alert('保存しました。続けて「② プロパティ一覧を更新」を実行してください。');
}

/** ② プロパティ一覧の更新（UIラッパー） */
function refreshPropertiesMenu() {
  var ui = SpreadsheetApp.getUi();
  try {
    var n = ConfigSheet.refreshProperties();
    ui.alert('「設定」シートを更新しました（' + n + '件のプロパティ）。\n収集したい列の「収集する」にチェックを入れてください。');
  } catch (e) {
    ui.alert('エラー: ' + e.message);
  }
}

/** ③ 列選択サイドバーを開く */
function openSidebar() {
  var html = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setTitle('収集カラムの選択');
  SpreadsheetApp.getUi().showSidebar(html);
}

/** ▶ 全同期（UIラッパー） */
function syncAllMenu() {
  var ui = SpreadsheetApp.getUi();
  try {
    syncAll();
    ui.alert('全オブジェクトの同期が完了しました。');
  } catch (e) {
    ui.alert('エラー: ' + e.message);
  }
}

/** ▶ 集計シート作成（UIラッパー） */
function buildDealAggregationMenu() {
  var ui = SpreadsheetApp.getUi();
  try {
    var n = buildDealAggregation();
    ui.alert('取引の集計シートを作成しました（' + n + '件）。');
  } catch (e) {
    ui.alert('エラー: ' + e.message);
  }
}

/** 既存の同期トリガーを削除（内部用・通知なし） */
function removeSyncTriggers_() {
  var removed = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'syncAll') { ScriptApp.deleteTrigger(t); removed++; }
  });
  return removed;
}

/** ⏱ 自動同期トリガーを設定 */
function enableAutoSync() {
  removeSyncTriggers_(); // 重複防止
  ScriptApp.newTrigger('syncAll')
    .timeBased()
    .everyHours(Config.AUTO_SYNC_HOURS)
    .create();
  SpreadsheetApp.getUi().alert(Config.AUTO_SYNC_HOURS + '時間ごとの自動同期を設定しました。');
}

/** ⏱ 自動同期トリガーを解除 */
function disableAutoSync() {
  var n = removeSyncTriggers_();
  SpreadsheetApp.getUi().alert('自動同期を解除しました（削除 ' + n + '件）。');
}

/* ============================================================
 * サイドバー（Sidebar.html）から呼び出されるサーバ関数
 * ========================================================== */

/** サイドバー初期表示用データ */
function getConfigForSidebar() {
  return ConfigSheet.getAll();
}

/** サイドバーからチェック状態を保存 */
function saveConfigFromSidebar(checkedMap) {
  return ConfigSheet.applyChecked(checkedMap);
}
