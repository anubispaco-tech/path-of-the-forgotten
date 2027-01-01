/**
 * 被遺忘者之路：遊玩數據後端
 * 部署：試算表 → 擴充功能 → Apps Script → 整份貼上 → 儲存
 *      → 上方函式選 setup → 執行（第一次會要求授權）
 *      → 部署 → 新增部署作業 → 類型：網頁應用程式
 *        執行身分：我；存取權：所有人 → 部署 → 複製網址
 * 工作表：Players（每份存檔一列）、Events（事件明細）、Saves（雲端存檔，v1.37 起，第一次備份時自動建立）
 * 已經部署過：貼上後 → 部署 → 管理部署作業 → 鉛筆 → 版本選「新版本」→ 部署（網址不變）
 */
const PLAYER_HEADERS = ['pid','name','dev','acct','runs','clears','kills','power','best','ver','first','last'];
const EVENT_HEADERS  = ['ts','pid','name','dev','ev','ch','room','acct','detail','ver'];
const MAX_EVENTS = 60;

function setup() {
  sheet_('Players', PLAYER_HEADERS);
  sheet_('Events', EVENT_HEADERS);
}

function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
const clean_ = (v, n) => String(v == null ? '' : v).replace(/^[=+\-@]+/, '').replace(/[<>]/g, '').slice(0, n || 40);
const num_ = (v, max) => Math.max(0, Math.min(Number(v) || 0, max == null ? 1e9 : max));
// 修正 bonewalker 的 1970 問題：毫秒時間戳約 1.8e12，不能被 1e9 上限截掉
const ts_ = (v, now) => { const t = Number(v); return t > 1.6e12 && t < now.getTime() + 864e5 ? new Date(t) : now; };

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse(e.postData.contents);
    if (d.op) return json_(cloud_(d));
    const pid = clean_(d.pid, 32);
    if (!/^p[a-z0-9]{6,30}$/.test(pid)) return json_({ ok: false, error: 'pid' });
    const now = new Date();
    const name = clean_(d.name, 16) || '無名';
    const dev = d.dev ? 1 : 0;
    const ver = clean_(d.ver, 12);
    const events = (d.events || []).slice(0, MAX_EVENTS);

    if (events.length) {
      const ev = sheet_('Events', EVENT_HEADERS);
      const rows = events.map(x => {
        const det = Object.assign({}, x); ['ev','ts','ch','room','acct'].forEach(k => delete det[k]);
        return [ts_(x.ts, now), pid, name, dev, clean_(x.ev, 16), clean_(x.ch, 8), num_(x.room, 999),
                num_(x.acct != null ? x.acct : d.acct, 999), JSON.stringify(det).slice(0, 450), ver];
      });
      // 工作表列數用完會寫入失敗（2026-11-03 Events 滿 1000 列），先補列
      const need = ev.getLastRow() + rows.length - ev.getMaxRows();
      if (need > 0) ev.insertRowsAfter(ev.getMaxRows(), Math.max(need, 2000));
      ev.getRange(ev.getLastRow() + 1, 1, rows.length, EVENT_HEADERS.length).setValues(rows);
    }

    const sh = sheet_('Players', PLAYER_HEADERS);
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(r => r[0]) : [];
    const i = ids.indexOf(pid);
    const first = i >= 0 ? sh.getRange(i + 2, 11).getValue() : now;
    const row = [pid, name, dev, num_(d.acct, 999), num_(d.runs), clean_(d.clears, 60), num_(d.kills),
                 num_(d.power), clean_(d.best, 20), ver, first, now];
    if (i >= 0) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// 瀏覽器開 網址?action=ping 確認部署成功
function doGet(e) {
  const a = (e && e.parameter && e.parameter.action) || 'ping';
  if (a === 'board') return json_(board_());
  if (a === 'ping') return json_({ ok: true, game: 'path-of-the-forgotten', cloud: 1, time: new Date().toISOString() });
  return json_({ ok: false });
}

const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);


/* 無盡雪原排行榜：直接從 Events 的 en_end 算，每人每派別取最好一筆；快取 5 分鐘 */
function board_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('board2');
  if (hit) return JSON.parse(hit);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Events');
  const v = sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, EVENT_HEADERS.length).getValues() : [];
  const best = {};
  v.forEach(r => {
    if (r[4] !== 'en_end' || Number(r[3])) return;   // 開發者資料不列入
    let d; try { d = JSON.parse(r[8]); } catch (e) { return; }
    const q = { id: String(r[1]).slice(-6), name: r[2], sch: d.sch || '', win: d.win && !d.cont ? 1 : 0, tr: Number(d.tr) || 0, w: Number(r[6]) || 0, t: Number(d.t) || 0 };
    const k = r[1] + q.sch, o = best[k];
    if (!o || cmp_(q, o) < 0) best[k] = q;
  });
  const out = { ok: true, rows: top_(Object.values(best)) };
  cache.put('board2', JSON.stringify(out), 300);
  return out;
}
// 先比有沒有通關，再比試煉階、波數，最後比時間（通關越快越好）
const cmp_ = (a, b) => b.win - a.win || b.tr - a.tr || b.w - a.w || (a.win ? a.t - b.t : b.t - a.t);

// 每個模式（走位生存、遠征）與地區各取前 20 名，互不擠掉
function top_(L) {
  const g = {};
  L.sort(cmp_).forEach(r => { const m = /^(desertgoat|dodge|trek|lava|desert)/.exec(r.sch), k = m ? m[1] : 'snow'; (g[k] = g[k] || []).push(r); });
  return [].concat.apply([], Object.keys(g).map(k => g[k].slice(0, 20)));
}

/* ===== 雲端存檔（v1.37） =====
 * 還原碼就是鑰匙。每組碼最多留 3 份：同一天覆蓋同一份，隔天新增一份，超過 3 份蓋掉最舊的。
 * 存檔內容切成每格 45000 字（試算表一格上限 50000）；內容前面都有 z: 或 j:，不會被當成公式。
 * op：save 上傳、list 列出版本、get 取回某一份 */
const SAVE_HEADERS = ['code','at','rev','dev','lvl','runs','info','parts'].concat(Array.from({ length: 6 }, (_, i) => 'd' + i));
const SAVE_PART = 45000, SAVE_KEEP = 3, SAVE_MAX_ROWS = 6000;

function cloud_(d) {
  const code = String(d.code || '');
  if (!/^BONE-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(code)) return { ok: false, error: 'code' };
  const sh = sheet_('Saves', SAVE_HEADERS), n = sh.getLastRow() - 1;
  const keys = n > 0 ? sh.getRange(2, 1, n, 1).getValues() : [];
  const L = [];
  keys.forEach((r, i) => {
    if (r[0] !== code) return;
    const v = sh.getRange(i + 2, 1, 1, 8).getValues()[0];
    L.push({ row: i + 2, at: Number(v[1]), rev: String(v[2]), dev: String(v[3]), lvl: Number(v[4]), runs: Number(v[5]), info: String(v[6]), parts: Number(v[7]) });
  });
  L.sort((a, b) => b.at - a.at);
  const pub = q => ({ at: q.at, rev: q.rev, dev: q.dev, lvl: q.lvl, runs: q.runs, info: q.info });

  if (d.op === 'list') return { ok: true, list: L.map(pub) };
  if (d.op === 'get') {
    const q = L.filter(x => x.rev === String(d.rev))[0];
    if (!q) return { ok: false, error: 'none' };
    return { ok: true, at: q.at, rev: q.rev, data: sh.getRange(q.row, 9, 1, q.parts).getValues()[0].map((c, i) => i ? String(c).slice(1) : String(c)).join('') };
  }
  if (d.op !== 'save') return { ok: false, error: 'op' };

  const data = String(d.data || ''), rev = String(d.rev || ''), dev = String(d.dev || '');
  if (!/^[zj]:[A-Za-z0-9+\/=]{20,}$/.test(data) || !/^r[a-z0-9]{6,30}$/.test(rev) || !/^d[a-z0-9]{4,20}$/.test(dev)) return { ok: false, error: 'data' };
  const parts = Math.ceil(data.length / SAVE_PART);
  if (parts > 6) return { ok: false, error: 'big' };
  const lvl = num_(d.lvl, 9999), runs = num_(d.runs), top = L[0];
  if (top && top.rev === rev) return { ok: true, at: top.at, rev: rev };          // 重送同一份
  if (top && !d.force) {
    if (top.dev !== dev && top.rev !== String(d.base || '')) return { ok: false, error: 'other', cloud: pub(top) };   // 別支手機存過比較新的
    if (lvl < top.lvl || runs < top.runs) return { ok: false, error: 'back', cloud: pub(top) };                        // 進度倒退
  }
  const now = Date.now(), day = t => Utilities.formatDate(new Date(t), 'Asia/Taipei', 'yyyyMMdd');
  let row;
  if (top && !d.force && top.dev === dev && day(top.at) === day(now)) row = top.row;
  else if (L.length >= SAVE_KEEP) row = L[L.length - 1].row;
  else {
    if (n >= SAVE_MAX_ROWS) return { ok: false, error: 'full' };
    row = sh.getLastRow() + 1;
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
  }
  const cells = [];
  for (let i = 0; i < 6; i++) { const c = data.slice(i * SAVE_PART, (i + 1) * SAVE_PART); cells.push(c && i ? '~' + c : c); }   // 第二段起前面加 ~，避免以 + 或 = 開頭被當成公式
  const info = JSON.stringify(d.info || {}).slice(0, 400);
  sh.getRange(row, 1, 1, SAVE_HEADERS.length).setValues([[code, now, rev, dev, lvl, runs, info, parts].concat(cells)]);
  return { ok: true, at: now, rev: rev };
}
