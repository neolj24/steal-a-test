// 구글 시트 → 확장 프로그램 → Apps Script에 붙여넣고 웹 앱으로 배포 (실행: 나 / 액세스: 모든 사용자)
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const id = String(d.id), t = Number(d.t);
  let nick = String(d.nick).slice(0, 8);
  if (!/^\d{5}$/.test(id) || !(t > 0)) return ContentService.createTextOutput('bad');
  if (/^[=+\-@]/.test(nick)) nick = "'" + nick; // 수식으로 실행되지 않게
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (s.getLastRow() === 0) s.appendRow(['받은 시각', '학번', '닉네임', '기록(초)']);
  s.appendRow([new Date(), id, nick, t]);
  lock.releaseLock();
  return ContentService.createTextOutput('ok');
}
