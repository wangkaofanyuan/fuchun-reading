/**
 * 富春江六站〈與宋元思書〉閱讀評量 — Google Apps Script 成績接收腳本
 * 使用方式：
 * 1. 開啟一個新的 Google 試算表。
 * 2. 點選上方選單「擴充功能」→「Apps Script」。
 * 3. 將本檔案全部程式碼貼上取代預設的 myFunction，按 Ctrl+S 儲存。
 * 4. 點選右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
 *    - 執行身分：我
 *    - 誰可以存取：所有人
 * 5. 複製產生的「網頁應用程式網址（.../exec）」，貼到資料夾內的 score-sync.js 第 3 行 APPS_SCRIPT_URL。
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        '交卷時間', '班級', '座號', '姓名',
        '總分(100)', '俗事纏心值', '是否通過', '答對題數',
        '前段閱讀(45)', '方塊小遊戲(5)', '後段閱讀(45)', '水管小遊戲(5)'
      ]);
      sheet.getRange(1, 1, 1, 12).setFontWeight('bold').setBackground('#D9EAD3');
    }

    var data = JSON.parse(e.postData.contents);
    sheet.appendRow([
      data.submittedAt || new Date(),
      data.className || '',
      data.seatNo || '',
      data.studentName || '',
      data.totalScore,
      data.stressValue,
      data.passed || '',
      data.correctCount || '',
      data.part1Reading,
      data.tetrisScore,
      data.part2Reading,
      data.pipesScore
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
