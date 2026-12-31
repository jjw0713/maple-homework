// 주간보스 알림의 제목·본문·버튼을 만듦. 앱 화면(index.html)과 서비스 워커(sw.js)가 같이 씀.
var mhwAlert=(()=>{
// 초기화는 목요일 0시(KST) → 마감은 수요일
const until=now=>['수요일까지','수요일까지','내일까지','오늘까지','수요일까지','수요일까지','수요일까지'][new Date(now+9*36e5).getUTCDay()];
// 네 칸 막대: 하나라도 잡았으면 한 칸은 채우고, 다 잡기 전에는 꽉 채우지 않음
const bar=(d,n)=>{const k=d<=0?0:Math.min(3,Math.max(1,Math.floor(d/n*4)));return'▰'.repeat(k)+'▱'.repeat(4-k)};
const line=x=>`${x.d<x.n?bar(x.d,x.n):'✓'}　${x.name} ${x.d}/${x.n}${x.f?' · ⚠ 새로 못 불러옴':''}`;
return{until,bar,line,
 // rows: [{name,d,n,f}] / 돌려주는 값: 알림 제목과 옵션.
 // image는 넣지 않음: 안드로이드 크롬은 image가 있으면 펼쳐도 본문을 한두 줄에서 자름. 오른쪽 그림(icon)은 앱 아이콘과 같은 것(빼면 크롬이 주소 첫 글자 그림을 넣음)
 async make(rows,now){const left=rows.reduce((t,x)=>t+Math.max(0,x.n-x.d),0);
  return{title:left?`보스 ${left}개 남음 · ${until(now)}`:'주간보스를 모두 잡았어요',o:{body:rows.map(line).join('\n'),tag:'weekly-boss',lang:'ko',icon:'icon-192.png',actions:[{action:'boss',title:'보스 체크하기'},{action:'later',title:'나중에'}]}}}}
})();
