/* 離線快取：模型與函式庫優先用快取（秒開），網頁與程式優先抓最新版（改版立即生效） */
const CACHE='pof-v1.23.0';
// 圖檔、模型、函式庫另外放：改版時不必重新下載。圖檔內容有換才把 ART 的數字 +1
const ART='pof-art-4';
const CORE=['./','index.html','css/style.css','css/paint.css','css/desk.css','js/desk.js','data/paint.js','data/paint_meta.js','js/paint.js','js/chapter2.js','js/talent.js','js/bosses.js','js/nightmare.js','js/chapter8.js','js/gearlook.js','js/forge.js','js/skills2.js','js/quick.js','js/chapter9.js','js/chapter10.js','js/arena.js','js/beyond.js','js/clarity.js','js/telefx.js','js/burst.js','js/blendfx.js','js/welcome.js','js/affix.js','data/paint_align.js','data/endless.js','js/endless.js','js/endless2.js','data/endless2.js','data/snow_meta.js','data/en_meta.js','js/holyfx.js','js/schoolfx.js','js/impact.js','js/endless3.js','js/endless4.js','data/endless5.js','data/volcano_meta.js','js/endless5.js','data/bgm_meta.js','js/music.js','js/dodge.js','js/endless6.js','js/ui2.js','data/endless6.js','data/desert_meta.js','data/desert_chars.js','data/rules.js','data/enemies.js','data/stages.js','data/skills.js','data/gear.js','data/meta.js','js/engine.js','js/world.js','js/combat.js','js/run.js','js/tower.js','js/meta.js','js/main.js','js/telemetry.js','js/juice.js','js/pixfx.js','js/quest.js','data/quests.js','lib/three.min.js','lib/GLTFLoader.js','lib/SkeletonUtils.js','manifest.webmanifest','icons/icon.svg','icons/icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==ART).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
  const heavy=/\.(glb|png|svg|webp|mp3)$/.test(u.pathname)||u.pathname.includes('/lib/')||u.hostname!==location.hostname;
  if(heavy){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(ART).then(c=>c.put(e.request,cp))}return res})));return}
  // no-cache：每次跟 GitHub 確認有沒有新版，避免瀏覽器快取讓改版晚 10 分鐘才生效
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return res}).catch(()=>caches.match(e.request)))});
