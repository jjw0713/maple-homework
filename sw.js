// 앱 화면만 캐시해서 오프라인에서도 열리게 함. 넥슨 API 응답은 캐시하지 않음.
const C='mhw-v24',FILES=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
// ---- 주간보스 알림 (앱이 닫혀 있을 때). 브라우저가 깨워 줄 때만 실행되고, 시각은 브라우저가 정함 ----
const bgGet=()=>new Promise((ok,no)=>{const q=indexedDB.open('mhw',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>no(q.error);
 q.onsuccess=()=>{const db=q.result,g=db.transaction('kv').objectStore('kv').get('bg');g.onsuccess=()=>{db.close();ok(g.result)};g.onerror=()=>{db.close();no(g.error)}}});
const bn=s=>{const n=String(s||'').replace(/[\s()·]/g,'');return n==='흉성'?'찬란한흉성':n};
async function weeklyBoss(){const d=new Date(Date.now()+9*36e5);if(d.getUTCDay()!==3)return;// 초기화 전날(수요일)에만
 const s=await bgGet();if(!s||!s.key)return;
 const w=new Date(d);w.setUTCDate(d.getUTCDate()-6);const same=s.week===w.toISOString().slice(0,10),rows=[];
 for(const c of s.chars){const items=c.items.map(x=>({b:x.b,done:same&&x.done}));let lim=c.lim,f=false;
  if(c.ocid)try{const r=await fetch('https://open.api.nexon.com/maplestory/v1/scheduler/character-state?'+new URLSearchParams({ocid:c.ocid}),{headers:{'x-nxopen-api-key':s.key}});
   if(!r.ok)throw 0;const j=await r.json();lim=+j.weekly_boss_clear_limit_count||lim;
   for(const b of j.boss_contents||[]){if(b.complete_flag!=='true'||/daily|month|월/i.test(b.cycle||'')||String(b.content_name).includes('검은 마법사'))continue;
    const n=bn(b.content_name);if(items.some(x=>x.done&&x.b===n))continue;const it=items.find(x=>x.b===n);if(it)it.done=true;else items.push({b:n,done:true})}
   await new Promise(r=>setTimeout(r,220))}catch{f=true}
  const got=new Set(items.filter(x=>x.done).map(x=>x.b)),dn=items.filter(x=>x.done).length,all=dn+items.filter(x=>!x.done&&!got.has(x.b)).length;
  const a=Math.min(dn,lim),n=Math.min(all,lim);
  if(all)rows.push({t:(a<n?`🔴 ${c.name}  ${a}/${n} · ${n-a}개 남음`:`✅ ${c.name}  ${a}/${n}`)+(f?'  ⚠️ 새로 못 불러옴':''),left:a<n})}
 const left=rows.filter(x=>x.left).length;if(!left||new Date(Date.now()+9*36e5).getUTCDay()!==3)return;
 rows.sort((a,b)=>b.left-a.left);
 const quiet=d.getUTCHours()<8,o={body:rows.map(x=>x.t).join('\n'),tag:'weekly-boss',icon:'icon-192.png',lang:'ko',silent:quiet};if(!quiet)o.renotify=true;
 await self.registration.showNotification(`주간보스 ${left}명 남음 · 초기화까지 약 ${24-d.getUTCHours()}시간`,o)}
self.addEventListener('periodicsync',e=>{if(e.tag==='weekly-boss')e.waitUntil(weeklyBoss())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')))});
