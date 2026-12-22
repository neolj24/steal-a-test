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
  refreshRanking();
  lock.releaseLock();
  return ContentService.createTextOutput('ok');
}

function doGet(e) {
  refreshRanking();
  const ranking = buildRanking().slice(0, 50);
  const payload = JSON.stringify({ ranking: ranking });
  const callback = e.parameter.callback;
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + payload + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}

function refreshRanking() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let rankingSheet = ss.getSheetByName('랭킹');
  if (!rankingSheet) rankingSheet = ss.insertSheet('랭킹');

  const rows = buildRanking();
  rankingSheet.clear();
  rankingSheet.getRange(1, 1, 1, 5).setValues([['순위', '학번', '닉네임', '최고 기록(초)', '마지막 기록 시각']]);
  rankingSheet.getRange(1, 1, 1, 5).setFontWeight('bold');
  if (!rows.length) return;

  const values = rows.map((r, i) => [i + 1, r.id, r.nick, r.time, r.updated]);
  rankingSheet.getRange(2, 1, values.length, 5).setValues(values);
  rankingSheet.setFrozenRows(1);
  rankingSheet.autoResizeColumns(1, 5);
}

function buildRanking() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheets()[0];
  const values = sheet.getLastRow() > 1
    ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).getValues()
    : [];
  const bestById = {};

  values.forEach(row => {
    const id = String(row[1] || '').trim();
    const nick = String(row[2] || '').replace(/^\'+/, '').trim().slice(0, 8);
    const time = Number(row[3]);
    if (!/^\d{5}$/.test(id) || !(time > 0)) return;

    const current = bestById[id];
    if (!current || time < current.time) {
      bestById[id] = { id: id, nick: nick || '?', time: time, updated: row[0] };
    } else if (time === current.time && nick) {
      current.nick = nick;
    }
  });

  return Object.keys(bestById)
    .map(id => bestById[id])
    .sort((a, b) => a.time - b.time)
    .map((r, i) => ({ rank: i + 1, id: r.id, nick: r.nick, time: r.time, updated: r.updated }));
}
