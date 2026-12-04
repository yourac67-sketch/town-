// ゲーム状態・シミュレーション・経済・セーブ
const G={N:48,C:10,keys:{},vol:.5,S:null,st:null,cars:0};
const CAP={R:[6,18,48],C:[4,12,32],I:[6,16,36]},UP={park:8,school:30,hosp:45,fire:30,power:60};
G.water=(x,y)=>x<=3+Math.round(2*Math.sin(y/5));
G.mk=n=>{const a=G.N*G.N;return{name:n||'Metropolis',money:60000,day:0,hour:8,spd:1,tax:{R:9,C:9,I:9},road:Array(a).fill(0),zone:Array(a).fill(0),b:Array(a).fill(null),hist:[],inc:0,exp:0}};
G.nearRoad=(x,y)=>{const N=G.N;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=x+i,b=y+j;if(a>=0&&b>=0&&a<N&&b<N&&G.S.road[b*N+a])return true}return false};
G.msg=t=>{const m=document.getElementById('msg');m.textContent=t;m.classList.remove('hide');clearTimeout(G.mt);G.mt=setTimeout(()=>m.classList.add('hide'),3000)};
G.beep=(f,d=.07,ty='sine')=>{try{const a=G.ac||(G.ac=new AudioContext()),o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.15*G.vol+.0002,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start();o.stop(t+d)}catch(e){}};
G.stats=function(){const s=G.S,N=G.N,sv=[],rb=[];let pop=0,cj=0,ij=0,bc=0,rc=0;
for(let i=0;i<N*N;i++){if(s.road[i])rc++;const b=s.b[i];if(!b)continue;bc++;const x=i%N,y=(i/N)|0;
if(b.k=='R'){pop+=CAP.R[b.lv-1];rb.push([x,y,CAP.R[b.lv-1]])}else if(b.k=='C')cj+=CAP.C[b.lv-1];else if(b.k=='I')ij+=CAP.I[b.lv-1];else sv.push([x,y,b.k])}
const near=(x,y,k)=>sv.some(v=>v[2]==k&&Math.abs(v[0]-x)+Math.abs(v[1]-y)<=7);
G.cov=(x,y)=>new Set(sv.filter(v=>v[2]!='power'&&Math.abs(v[0]-x)+Math.abs(v[1]-y)<=7).map(v=>v[2])).size;
let ed=0,hl=0;rb.forEach(r=>{if(near(r[0],r[1],'school'))ed+=r[2];if(near(r[0],r[1],'hosp'))hl+=r[2]});
const plants=sv.filter(v=>v[2]=='power').length,w=pop*.55,jobs=cj+ij,cl=v=>Math.max(-1,Math.min(1,v)),tf=t=>(t-9)*.06;
return{pop,cj,ij,bc,rc,plants,power:bc<=plants*150,ed:pop?ed/pop:0,hl:pop?hl/pop:0,un:w?Math.max(0,w-jobs)/w:0,
dR:cl((jobs+12-w)/(jobs+12)-tf(s.tax.R)),dC:cl((pop*.25+4-cj)/(pop*.25+10)-tf(s.tax.C)),dI:cl((pop*.2+6-ij)/(pop*.2+12)-tf(s.tax.I))}};
G.month=function(){const s=G.S,t=G.st;let ex=t.rc*1.5+t.bc*.8;s.b.forEach(b=>{if(b&&UP[b.k])ex+=UP[b.k]});
s.inc=t.pop*s.tax.R*.18+t.cj*s.tax.C*.4+t.ij*s.tax.I*.4;s.exp=ex;s.money+=s.inc-ex;s.hist.push([t.pop,s.money|0]);if(s.hist.length>40)s.hist.shift();
if(s.money<0)G.msg('資金不足: 都市の成長が止まっています。税率を上げるか施設を減らしてください');else if(!t.power)G.msg('電力不足: 発電所を建設してください')};
G.tick=function(){const s=G.S,N=G.N;s.hour++;if(s.hour>=24){s.hour=0;s.day++;if(s.day%10==0)G.month()}
const t=G.st=G.stats();
if(s.money>=0&&t.power)for(let n=0;n<5;n++){const i=(Math.random()*N*N)|0,z=s.zone[i];if(!z||s.road[i])continue;const x=i%N,y=(i/N)|0,d=[t.dR,t.dC,t.dI][z-1],b=s.b[i];
if(!b){if(G.nearRoad(x,y)&&d>.1&&Math.random()<.4+d*.5){s.b[i]={k:'RCI'[z-1],lv:1,s:Math.random()*1000};G.W.addB(i)}}
else if(b.k=='RCI'[z-1]&&b.lv<3&&d>.25&&G.cov(x,y)>=b.lv&&Math.random()<.12){b.lv++;G.W.addB(i)}}
G.ui()};
G.starter=function(){const s=G.mk('Metropolis'),N=G.N,R=(x0,y0,x1,y1,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)s.road[y*N+x]=v};
R(8,16,40,16,1);R(8,32,40,32,1);[14,24,34].forEach(x=>R(x,12,x,36,1));R(8,24,40,24,2);
[['park',11,20],['park',30,20],['park',17,28],['school',20,20],['school',11,28],['hosp',20,28],['fire',28,28],['power',38,20],['power',38,28]].forEach(v=>{s.b[v[2]*N+v[1]]={k:v[0],lv:1,s:Math.random()*1000}});
G.S=s;
for(let y=12;y<=36;y++)for(let x=8;x<=40;x++){const i=y*N+x;if(s.road[i]||s.b[i]||G.water(x,y)||!G.nearRoad(x,y))continue;let near=false;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if(s.road[(y+j)*N+x+k])near=true;if(!near)continue;
const z=x<22?1:x<32?2:3;s.zone[i]=z;if(Math.random()<.55)s.b[i]={k:'RCI'[z-1],lv:Math.random()<.25?2:1,s:Math.random()*1000}}
return s};
G.save=slot=>{try{localStorage.setItem('mt3d_'+slot,JSON.stringify(G.S));return true}catch(e){return false}};
G.slots=()=>Object.keys(localStorage).filter(k=>k.startsWith('mt3d_')).map(k=>k.slice(5));
G.load=text=>{try{const d=JSON.parse(text),b=G.mk();if(!d.road||d.road.length!=G.N*G.N||!d.b||!d.zone)throw 0;G.S=Object.assign(b,d);G.S.tax=Object.assign(b.tax,d.tax);G.st=G.stats();G.W.rebuildAll();G.syncUI();return true}catch(e){G.msg('読み込みに失敗しました');return false}};
