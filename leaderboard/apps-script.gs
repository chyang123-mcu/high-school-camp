/**
 * 會計小店長：全營隊排行榜（選用）
 *
 * 設定步驟：
 * 1. 新增一份 Google 試算表，第一列填：時間、暱稱、小隊、分數、用時毫秒、編號
 * 2. 試算表選單「擴充功能 → Apps Script」，把這個檔案的內容整個貼上並儲存
 * 3. 「部署 → 新增部署作業 → 類型選網頁應用程式」
 *    執行身分：我；誰可以存取：所有人
 * 4. 複製部署後的網址（https://script.google.com/macros/s/.../exec）
 * 5. 打開 index.html，把 const API=''; 改成 const API='剛剛的網址';
 *
 * 注意：遊戲需放在 GitHub Pages 等一般網站上才連得到試算表。
 */
const MAX_SCORE = 300;

function sheet_() {
  return SpreadsheetApp.getActive().getSheets()[0];
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const s = Math.max(0, Math.min(MAX_SCORE, Number(d.s) || 0));
    const u = Math.max(0, Math.min(3600000, Number(d.u) || 0));
    sheet_().appendRow([
      new Date(),
      String(d.n || '無名店長').slice(0, 12),
      String(d.t || '').slice(0, 10),
      s,
      u,
      String(d.id || '').slice(0, 20),
    ]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const list = rows
    .filter(r => r[1] !== '')
    .map(r => ({ n: String(r[1]), t: String(r[2]), s: Number(r[3]) || 0, u: Number(r[4]) || 0, id: String(r[5]) }));
  return ContentService.createTextOutput(JSON.stringify(list)).setMimeType(ContentService.MimeType.JSON);
}
