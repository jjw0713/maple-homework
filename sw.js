// 앱 화면만 캐시해서 오프라인에서도 열리게 함. 넥슨 API 응답은 캐시하지 않음.
const V=53,C='mhw-v'+V,FILES=['./','index.html','about.html','privacy.html','alert.js?v='+V,'manifest.webmanifest','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mhw-')&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const old=()=>caches.open(C).then(c=>c.match(e.request));// 정상 응답만 저장하고, 서버 오류면 저장해 둔 화면을 보여줌
 // no-cache: GitHub Pages의 10분 캐시를 그냥 쓰지 않고 서버에 바뀌었는지 물어봄 (배포 직후 예전 파일이 섞이지 않게)
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)));return r}return r.status>=500?old().then(x=>x||r):r}).catch(()=>old().then(x=>x||Response.error())))});
importScripts('alert.js?v='+V);// 주소에 버전을 붙여야 캐시에 남은 예전 파일을 가져오지 않음
if(mhwAlert.v!==V)throw Error('alert.js 버전이 다름');// 배포가 퍼지는 중이면 설치하지 않고 다음에 다시 시도
// 화면이 열려 있을 때의 알림도 여기서 만듦: 오래 열어 둔 예전 화면도 최신 모양으로 보냄
self.addEventListener('message',e=>{const d=e.data,p=e.ports[0];if(!d||!p)return;
 if(d.mhw==='ver')p.postMessage({v:V});
 if(d.mhw==='alert')e.waitUntil(mhwAlert.make(d.rows,Date.now()).then(({title,o})=>{o.renotify=true;return self.registration.showNotification(title,o)}).then(()=>p.postMessage({ok:true}),()=>p.postMessage({ok:false})))});
// ---- 주간보스 알림 (앱이 닫혀 있을 때). 브라우저가 깨워 줄 때만 실행되고, 시각은 브라우저가 정함 ----
const bgGet=()=>new Promise((ok,no)=>{const q=indexedDB.open('mhw',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>no(q.error);
 q.onsuccess=()=>{const db=q.result,g=db.transaction('kv').objectStore('kv').get('bg');g.onsuccess=()=>{db.close();ok(g.result)};g.onerror=()=>{db.close();no(g.error)}}});
const bn=s=>{const n=String(s||'').replace(/[\s()·]/g,'');return n==='흉성'?'찬란한흉성':n};
const kvPut=(k,v)=>new Promise(ok=>{const q=indexedDB.open('mhw',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>ok();
 q.onsuccess=()=>{const db=q.result,t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=t.onerror=()=>{db.close();ok()}}});
const kvGet=k=>new Promise(ok=>{const q=indexedDB.open('mhw',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>ok();
 q.onsuccess=()=>{const db=q.result,g=db.transaction('kv').objectStore('kv').get(k);g.onsuccess=()=>{db.close();ok(g.result)};g.onerror=()=>{db.close();ok()}}});
async function weeklyBoss(){const d=new Date(Date.now()+9*36e5),today=d.toISOString().slice(0,10);// 고른 요일(기본 수요일)에 하루 한 번
 const s=await bgGet();if(!s||!s.key)return;
 const days=Array.isArray(s.days)?s.days:[3];if(!days.includes(d.getUTCDay())||await kvGet('bglast')===today)return;
 const w=new Date(d);w.setUTCDate(d.getUTCDate()-((d.getUTCDay()+3)%7));const same=s.week===w.toISOString().slice(0,10),rows=[];
 for(const c of s.chars){const items=c.items.filter(x=>!String(x.b).includes('힐데')).map(x=>({b:x.b,done:same&&x.done}));let lim=c.lim,f=false;
  if(c.ocid)try{const r=await fetch('https://open.api.nexon.com/maplestory/v1/scheduler/character-state?'+new URLSearchParams({ocid:c.ocid}),{headers:{'x-nxopen-api-key':s.key}});
   if(!r.ok)throw 0;const j=await r.json();lim=+j.weekly_boss_clear_limit_count||lim;
   for(const b of j.boss_contents||[]){if(b.complete_flag!=='true'||/daily|month|월/i.test(b.cycle||'')||String(b.content_name).includes('검은 마법사')||String(b.content_name).includes('힐데'))continue;// 힐데는 목록에서 뺌
    const n=bn(b.content_name);if(items.some(x=>x.done&&x.b===n))continue;const it=items.find(x=>x.b===n);if(it)it.done=true;else items.push({b:n,done:true})}
   await new Promise(r=>setTimeout(r,220))}catch{f=true}
  const got=new Set(items.filter(x=>x.done).map(x=>x.b)),dn=got.size,all=new Set(items.map(x=>x.b)).size;// 같은 보스는 난이도가 여럿이어도 한 번만 셈
  const a=Math.min(dn,lim),n=Math.min(all,lim);
  if(all)rows.push({name:c.name,d:a,n,f,left:a<n})}
 const left=rows.filter(x=>x.left).length;if(!left||new Date(Date.now()+9*36e5).toISOString().slice(0,10)!==today)return;
 rows.sort((a,b)=>b.left-a.left);
 const quiet=d.getUTCHours()<8,{title,o}=await mhwAlert.make(rows,d.getTime()-9*36e5);o.silent=quiet;if(!quiet)o.renotify=true;
 await kvPut('bglast',today);
 await self.registration.showNotification(title,o)}
self.addEventListener('periodicsync',e=>{if(e.tag==='weekly-boss')e.waitUntil(weeklyBoss())});
// '나중에'는 닫기만. '보스 체크하기'와 알림 본문은 열려 있는 앱을 앞으로 가져와 보스 탭을 보여주고, 없으면 새로 엶
self.addEventListener('notificationclick',e=>{e.notification.close();if(e.action==='later')return;e.waitUntil((async()=>{
 const root=new URL('./',self.location).pathname,l=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>{const p=new URL(c.url).pathname;return p===root||p===root+'index.html'});
 const w=l.find(c=>c.focused)||l.find(c=>c.visibilityState==='visible')||l[0];
 if(w)try{const c=await w.focus();(c||w).postMessage({mhw:'boss'});return}catch{}
 await self.clients.openWindow('./#boss')})())});
