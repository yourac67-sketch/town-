// 起動・メインループ・オートセーブ
(function(){
const W=G.W;let saved=null;try{saved=localStorage.getItem('mt3d_auto')}catch(e){}
if(!(saved&&G.load(saved))){G.starter();G.st=G.stats();W.rebuildAll();G.syncUI()}
W.quality(1);W.resize();
let last=performance.now(),acc=0,fc=0,ft=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,(t-last)/1000);last=t;const s=G.S;
if(s.spd&&!G.menu){acc+=dt*s.spd;while(acc>=.5){acc-=.5;G.tick()}}G.sub=acc/.5;
W.move(dt,G.keys);W.update(dt);fc++;ft+=dt;if(ft>=1){document.getElementById('fps').textContent='FPS '+fc;fc=0;ft=0}}
requestAnimationFrame(loop);
setInterval(()=>G.save('auto'),30000);addEventListener('beforeunload',()=>G.save('auto'));
G.msg('ようこそ! 道路→区画→発電所で街が成長します');
})();
