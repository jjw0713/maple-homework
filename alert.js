// 주간보스 알림의 글과 그림을 만듦. 앱 화면(index.html)과 서비스 워커(sw.js)가 같이 씀.
// 그림은 모두 여기서 직접 그림. 못 그리는 기기에서는 숫자 없는 banner.png / alert-icon.png 를 씀
var mhwAlert=(()=>{
const FONT='"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
// 초기화는 목요일 0시(KST) → 마감은 수요일
const until=now=>['수요일까지','수요일까지','내일까지','오늘까지','수요일까지','수요일까지','수요일까지'][new Date(now+9*36e5).getUTCDay()];
// 네 칸 막대: 하나라도 잡았으면 한 칸은 채우고, 다 잡기 전에는 꽉 채우지 않음
const bar=(d,n)=>{const k=d<=0?0:Math.min(3,Math.max(1,Math.floor(d/n*4)));return'▰'.repeat(k)+'▱'.repeat(4-k)};
const line=x=>`${x.d<x.n?bar(x.d,x.n):'✓'}　${x.name} ${x.d}/${x.n}${x.f?' · ⚠ 새로 못 불러옴':''}`;
function leaf(g,x,y,r,rot,fill){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=g.strokeStyle=fill;
 for(const[a,l]of[[0,1],[.72,.92],[-.72,.92],[1.42,.7],[-1.42,.7],[2.1,.42],[-2.1,.42]]){g.save();g.rotate(a);g.beginPath();g.moveTo(0,r*.12);g.bezierCurveTo(r*.3,-r*.12,r*.17*l,-r*.6*l,0,-r*l);g.bezierCurveTo(-r*.17*l,-r*.6*l,-r*.3,-r*.12,0,r*.12);g.fill();g.restore()}
 g.lineWidth=r*.055;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.02,r*.45,r*.16,r*.78);g.stroke();g.restore()}
const cut=(g,s,w)=>{if(g.measureText(s).width<=w)return s;let a=[...s];while(a.length&&g.measureText(a.join('')+'…').width>w)a.pop();return a.join('')+'…'};
// rows가 없으면 숫자 없는 그림
function banner(g,rows,end){const W=1024,H=512,bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#8f2a1c');bg.addColorStop(.55,'#5a1a1c');bg.addColorStop(1,'#26121a');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(const[x,y,r,a,c]of[[70,440,150,-.5,'#c8452d66'],[455,60,120,.6,'#e0763a55'],[980,470,170,.4,'#a8332a55'],[930,40,90,-.8,'#d9582f66'],[330,500,80,1.1,'#e8954a55'],[30,60,95,.9,'#e0763a44'],[600,480,60,-.3,'#c8452d66']])leaf(g,x,y,r,a,c);
 g.textBaseline='alphabetic';
 if(!rows){leaf(g,300,250,190,-.35,'#ef7f45');g.fillStyle='#fff';g.font='800 76px '+FONT;g.fillText('주간보스',520,250);g.fillStyle='#ffd9b8';g.font='600 44px '+FONT;g.fillText('잊지 말고 잡아요',522,320);return}
 const left=rows.reduce((t,x)=>t+x.n-x.d,0);
 if(left){g.fillStyle='#ffd9b8';g.font='700 46px '+FONT;g.fillText('남은 보스',56,112);
  g.fillStyle='#fff';let z=250;do g.font=`800 ${z}px ${FONT}`;while(g.measureText(String(left)).width>330&&(z-=10)>60);g.fillText(String(left),48,340);const nw=g.measureText(String(left)).width;g.font='800 64px '+FONT;g.fillText('개',48+nw+12,340)}
 else{leaf(g,215,190,140,-.35,'#ef7f45');g.fillStyle='#fff';g.font='800 72px '+FONT;g.fillText('모두 완료',62,390)}
 if(left){g.font='700 42px '+FONT;const w=g.measureText(end).width;g.fillStyle='#ffb35c';g.beginPath();g.roundRect(52,394,w+48,68,34);g.fill();g.fillStyle='#3a1514';g.fillText(end,76,443)}
 // 배너를 펼치면 본문이 한 줄로 줄어드는 기기가 있어서 캐릭터별 진행도 그림에 넣음
 const l=rows.length>5?rows.slice(0,4):rows,X=500,PW=476,rh=80,h=l.length*rh+(rows.length>5?56:0)+36,y0=(H-h)/2;
 g.fillStyle='#00000059';g.beginPath();g.roundRect(X,y0,PW,h,28);g.fill();
 l.forEach((x,i)=>{const y=y0+18+i*rh,done=x.d>=x.n,t=`${x.d}/${x.n}`;g.font='800 34px '+FONT;const tw=g.measureText(t).width;g.fillStyle=done?'#8fe0a8':'#fff';g.fillText(t,X+PW-28-tw,y+40);
  g.font='600 34px '+FONT;g.fillText(cut(g,(done?'✓ ':'')+x.name,PW-tw-76),X+28,y+40);
  g.fillStyle='#ffffff2e';g.beginPath();g.roundRect(X+28,y+54,PW-56,10,5);g.fill();if(x.d){g.fillStyle=done?'#8fe0a8':'#ffb35c';g.beginPath();g.roundRect(X+28,y+54,Math.max(10,(PW-56)*x.d/x.n),10,5);g.fill()}});
 if(rows.length>5){g.fillStyle='#ffd9b8';g.font='600 30px '+FONT;g.fillText(`외 ${rows.length-4}명`,X+28,y0+18+4*rh+40)}}
// 오른쪽 작은 그림: 앱 아이콘과 겹치지 않게 전체 진행률 고리
function ring(g,rows){g.fillStyle='#5a1a1c';g.fillRect(0,0,192,192);g.lineWidth=20;g.lineCap='round';g.strokeStyle='#ffffff30';g.beginPath();g.arc(96,96,68,0,7);g.stroke();
 const n=rows?rows.reduce((t,x)=>t+x.n,0):0,d=rows?rows.reduce((t,x)=>t+x.d,0):0;
 if(!n){leaf(g,96,100,52,-.3,'#ef7f45');return}
 if(d){g.strokeStyle=d<n?'#ffb35c':'#8fe0a8';g.beginPath();g.arc(96,96,68,-Math.PI/2,-Math.PI/2+Math.PI*2*d/n);g.stroke()}
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${d<n?42:34}px ${FONT}`;g.fillText(Math.floor(d/n*100)+'%',96,100)}
async function pic(w,h,type,f){const c=new OffscreenCanvas(w,h);f(c.getContext('2d'));const b=await c.convertToBlob({type,quality:.88});
 return new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)})}
const safe=(p,alt)=>Promise.race([p().catch(()=>alt),new Promise(r=>setTimeout(()=>r(alt),3000))]);
return{until,bar,line,banner,ring,
 // rows: [{name,d,n,f}] / 돌려주는 값: 알림 제목과 옵션
 async make(rows,now){const left=rows.reduce((t,x)=>t+Math.max(0,x.n-x.d),0),end=until(now);
  const[image,icon]=await Promise.all([safe(()=>pic(1024,512,'image/jpeg',g=>banner(g,rows,end)),'banner.png'),safe(()=>pic(192,192,'image/png',g=>ring(g,rows)),'alert-icon.png')]);
  return{title:left?`보스 ${left}개 남음 · ${end}`:'주간보스를 모두 잡았어요',o:{body:rows.map(line).join('\n'),tag:'weekly-boss',lang:'ko',image,icon,actions:[{action:'boss',title:'보스 체크하기'},{action:'later',title:'나중에'}]}}}}
})();
