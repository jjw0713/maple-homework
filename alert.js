// 주간보스 알림의 제목·본문·버튼을 만듦. 앱 화면(index.html)과 서비스 워커(sw.js)가 같이 씀.
var mhwAlert=(()=>{
const v=53; // 배포 버전. 배포할 때 sw.js의 V, index.html의 alert.js?v= 와 같이 올림
// 초기화는 목요일 0시(KST) → 마감은 수요일
const until=now=>['수요일까지','수요일까지','내일까지','오늘까지','수요일까지','수요일까지','수요일까지'][new Date(now+9*36e5).getUTCDay()];
// 잡은 수를 12칸 기준으로. 전체가 12가 아니면 환산하되, 하나라도 잡았으면 1 이상, 다 잡기 전에는 11 이하
const u12=(d,n)=>d<=0?0:d>=n?12:Math.min(11,Math.max(1,Math.floor(d*12/n)));
// 네 칸 막대: 한 칸이 3마리(1마리 ◾️, 2마리 ◼️, 3마리 ⬛️, 빈 칸 ⬜️)
// \uFE0F(이모지 표시)를 붙여야 네 기호의 크기가 같음
const CELL=['\u2B1C\uFE0F','\u25FE\uFE0F','\u25FC\uFE0F','\u2B1B\uFE0F'];
const bar=(d,n)=>{const u=u12(d,n);return[0,3,6,9].map(k=>CELL[Math.min(3,Math.max(0,u-k))]).join('')};
// 열두 칸 막대: 한 칸이 1마리
const bar12=(d,n)=>{const u=u12(d,n);return CELL[3].repeat(u)+CELL[0].repeat(12-u)};
const FEW=5; // 보스가 남은 캐릭터가 이 수 이하면 두 줄(이름 / 열두 칸), 넘으면 한 줄(네 칸)
const line=(x,two)=>{const w=x.f?' · ⚠ 새로 못 불러옴':'';return x.d>=x.n?`${x.name} ✓${w}`:two?`${x.name} ${x.d}/${x.n}${w}\n${bar12(x.d,x.n)}`:`${bar(x.d,x.n)} ${x.name} ${x.d}/${x.n}${w}`};
const body=rows=>{const two=rows.filter(x=>x.d<x.n).length<=FEW;return rows.map(x=>line(x,two)).join('\n')};
return{v,until,bar,bar12,line,body,
 // rows: [{name,d,n,f}] / 돌려주는 값: 알림 제목과 옵션.
 // image는 넣지 않음: 안드로이드 크롬은 image가 있으면 펼쳐도 본문을 한두 줄에서 자름. 오른쪽 그림(icon)은 앱 아이콘과 같은 것(빼면 크롬이 주소 첫 글자 그림을 넣음)
 async make(rows,now){const left=rows.reduce((t,x)=>t+Math.max(0,x.n-x.d),0);
  return{title:left?`보스 ${left}개 남음 · ${until(now)}`:'주간보스를 모두 잡았어요',o:{body:body(rows),tag:'weekly-boss',lang:'ko',icon:'icon-192.png',actions:[{action:'boss',title:'보스 체크하기'},{action:'later',title:'나중에'}]}}}}
})();
