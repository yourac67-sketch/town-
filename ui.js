// UI・入力・ツール適用・メニュー
(function(){
const $=id=>document.getElementById(id),N=G.N,W=G.W;
const T=[['選択','sel'],['道路 ¥10','road1'],['大通り ¥25','road2'],['住宅区画','z1'],['商業区画','z2'],['工業区画','z3'],['公園 ¥300','park'],['学校 ¥1500','school'],['病院 ¥2500','hosp'],['消防署 ¥1800','fire'],['発電所 ¥4000','power'],['解体','bull']];
const COST={road1:10,road2:25,park:300,school:1500,hosp:2500,fire:1800,power:4000},SN={park:'公園',school:'学校',hosp:'病院',fire:'消防署',power:'発電所',R:'住宅',C:'商業',I:'工業'};
let tool='sel',sel=null,drag=null;
$('left').innerHTML=T.map(t=>`<button data-t="${t[1]}"${t[1]=='sel'?' class="on"':''}>${t[0]}</button>`).join('');
$('left').onclick=e=>{const t=e.target.dataset.t;if(!t)return;tool=t;[...$('left').children].forEach(b=>b.classList.toggle('on',b.dataset.t==t));G.beep(660)};
function rect(a,b){if(tool[0]=='r')return Math.abs(b.x-a.x)>=Math.abs(b.y-a.y)?[a.x,a.y,b.x,a.y]:[a.x,a.y,a.x,b.y];if(COST[tool])return[b.x,b.y,b.x,b.y];return[a.x,a.y,b.x,b.y]}
function apply(t,x0,y0,x1,y1){const s=G.S;let ch=0,why='';
for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++){const i=y*N+x,b=s.b[i];
if(t=='bull'){if(s.road[i]||s.zone[i]||b){s.road[i]=0;s.zone[i]=0;if(b){W.delB(i);s.b[i]=null}W.cell(x,y);ch++}continue}
if(G.water(x,y))continue;
if(t[0]=='r'){const v=+t[4];if(b||s.road[i]==v)continue;if(s.money<COST[t]){why='資金不足';break}s.money-=COST[t];s.road[i]=v;s.zone[i]=0;W.cell(x,y);ch++}
else if(t[0]=='z'){const z=+t[1];if(s.road[i]||s.zone[i]==z)continue;if(b){if(!'RCI'.includes(b.k)||b.k=='RCI'[z-1])continue;W.delB(i);s.b[i]=null}s.zone[i]=z;W.cell(x,y);ch++}
else{if(s.road[i]||b)continue;if(s.money<COST[t]){why='資金不足';break}s.money-=COST[t];s.zone[i]=0;s.b[i]={k:t,lv:1,s:Math.random()*1000};W.addB(i);W.cell(x,y);ch++}}
if(ch){G.beep(ch>1?220:330,.1,'square');G.st=G.stats();G.ui()}else if(why)G.msg(why)}
const el=W.el;el.oncontextmenu=e=>e.preventDefault();
el.onmousedown=e=>{if(G.menu)return;if(e.button==2){drag={rot:1,x:e.clientX,y:e.clientY};return}if(e.button!=0)return;const c=W.pick(e.clientX,e.clientY);if(!c)return;
if(tool=='sel'){sel=c;G.info();G.beep(500,.05);return}drag={a:c,b:c}};
window.onmousemove=e=>{if(drag&&drag.rot){W.ds.yaw-=(e.clientX-drag.x)*.006;W.ds.pitch=Math.min(1.5,Math.max(.15,W.ds.pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY;return}
const c=e.target==el?W.pick(e.clientX,e.clientY):null;if(!c){W.hl(null);return}if(drag&&drag.a)drag.b=c;const r=rect(drag&&drag.a||c,c);W.hl(r[0],r[1],r[2],r[3],tool=='bull')};
window.onmouseup=()=>{if(drag&&drag.a){const r=rect(drag.a,drag.b);apply(tool,r[0],r[1],r[2],r[3])}drag=null};
el.onwheel=e=>{W.ds.dist=Math.max(25,Math.min(700,W.ds.dist*(1+Math.sign(e.deltaY)*.12)))};
function setSpd(v){G.S.spd=v;[...$('spd').children].forEach(b=>b.classList.toggle('on',+b.dataset.s==v))}
$('spd').onclick=e=>{if(e.target.dataset.s!=null){setSpd(+e.target.dataset.s);G.beep(550)}};
function menu(v){G.menu=v;$('menu').classList.toggle('hide',!v);if(v)$('saves').innerHTML=G.slots().map(s=>`<option value="${s}">${s=='auto'?'オートセーブ':s}</option>`).join('')}
$('menuBtn').onclick=()=>menu(1);$('bResume').onclick=()=>menu(0);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k=='escape')menu(!G.menu);else if(k==' '){e.preventDefault();setSpd(G.S.spd?0:1)}else if(k=='f'&&sel)W.focus(sel.x,sel.y);else G.keys[k]=1});
addEventListener('keyup',e=>{G.keys[e.key.toLowerCase()]=0});
$('cname').onclick=()=>{const n=prompt('都市名',G.S.name);if(n){G.S.name=n.slice(0,30);G.ui()}};
$('bSave').onclick=()=>{G.msg(G.save(G.S.name)?'セーブしました':'セーブに失敗しました');menu(0)};
$('bLoad').onclick=()=>{const k=$('saves').value;if(k&&G.load(localStorage.getItem('mt3d_'+k)))menu(0)};
$('bExp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(G.S)],{type:'application/json'}));a.download=G.S.name+'.json';a.click()};
$('imp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{if(G.load(r.result))menu(0)};r.readAsText(f);e.target.value=''};
$('bNew').onclick=()=>{if(confirm('現在の都市は破棄されます。新規都市を作成しますか？')){G.starter();G.st=G.stats();W.rebuildAll();G.syncUI();menu(0)}};
$('vol').oninput=e=>{G.vol=+e.target.value;G.beep(660)};
$('q').onchange=e=>W.quality(+e.target.value);
['R','C','I'].forEach(k=>{$('tx'+k).oninput=e=>{G.S.tax[k]=+e.target.value;$('tv'+k).textContent=e.target.value}});
G.syncUI=()=>{['R','C','I'].forEach(k=>{$('tx'+k).value=G.S.tax[k];$('tv'+k).textContent=G.S.tax[k]});setSpd(G.S.spd);G.ui()};
G.info=()=>{const s=G.S;if(!sel){$('info').textContent='何も選択されていません';return}const i=sel.y*N+sel.x,b=s.b[i];let h=`座標 (${sel.x}, ${sel.y})<br>`;
h+=G.water(sel.x,sel.y)?'水域':s.road[i]?['','道路','大通り'][s.road[i]]:'地面';if(s.zone[i])h+=` / ${SN['RCI'[s.zone[i]-1]]}区画`;
if(b){h+=`<br><b>${SN[b.k]}</b> Lv${b.lv}`;if(b.k=='R')h+=`<br>住民 ${CAP.R[b.lv-1]}人`;else if(CAP[b.k])h+=`<br>雇用 ${CAP[b.k][b.lv-1]}人`;h+=`<br>維持費 ¥${UP[b.k]||0.8}/月<br>サービス充足 ${G.cov?G.cov(sel.x,sel.y):0}種`}
$('info').innerHTML=h};
G.ui=()=>{const s=G.S,t=G.st||(G.st=G.stats()),p=v=>(v*100|0)+'%',bar=(l,v)=>`<div class="bar"><span>${l}</span><div class="tr"><i style="width:${(v+1)*50}%"></i></div></div>`;
$('cname').textContent=s.name;$('time').textContent=`${s.day+1}日目 ${String(s.hour).padStart(2,'0')}:00`;$('pop').textContent='人口 '+t.pop;
const net=(s.inc-s.exp)|0;$('money').textContent='¥'+(s.money|0).toLocaleString()+` (${net>=0?'+':''}${net}/月)`;$('money').className=s.money<0?'neg':'';
$('stats').innerHTML=`雇用 ${t.cj+t.ij}　失業率 ${p(t.un)}<br>教育 ${p(t.ed)}　医療 ${p(t.hl)}<br>電力 ${t.power?'供給OK':'<b class="neg">不足</b>'}　車両 ${G.cars}台<br>交通量 ${p(t.rc?G.cars/(t.rc*.45+1):0)}<br>需要${bar('住宅',t.dR)}${bar('商業',t.dC)}${bar('工業',t.dI)}`;
const c=$('chart').getContext('2d');c.clearRect(0,0,216,80);const h=s.hist;if(h.length>1){[[0,'#3ccf8e'],[1,'#38e0f0']].forEach(([k,col])=>{const v=h.map(x=>x[k]),mn=Math.min(...v),mx=Math.max(...v)||1;c.strokeStyle=col;c.beginPath();v.forEach((y,i)=>{const X=i/(h.length-1)*214+1,Y=76-(y-mn)/(mx-mn||1)*70;i?c.lineTo(X,Y):c.moveTo(X,Y)});c.stroke()})}
else{c.fillStyle='#9fb4cf';c.fillText('人口(緑)・資金(青)の推移は月末に更新',6,40)}
if(sel)G.info()};
})();
