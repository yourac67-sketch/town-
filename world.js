// Three.js描画: 地面テクスチャ(道路・区画)、建物、樹木、車両、昼夜、カメラ
G.W=(function(){
const N=G.N,C=G.C,W={meshes:{},dirty:1},grow=[],PX=16;
const cx=x=>(x-N/2+.5)*C,road=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&G.S.road[y*N+x]>0;
const hs=(i,n)=>{const t=Math.sin(i*12.9898+n*78.233)*43758.5453;return t-Math.floor(t)};
const R=new THREE.WebGLRenderer({antialias:true});W.el=R.domElement;document.body.prepend(R.domElement);R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,1,1500);scene.fog=new THREE.Fog(0x8ec9f0,250,700);
const hemi=new THREE.HemisphereLight(0xffffff,0x445533,.7),sun=new THREE.DirectionalLight(0xfff2d8,1);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.bias=-.0005;const sc=sun.shadow.camera;sc.left=sc.bottom=-260;sc.right=sc.top=260;sc.far=900;
// 地面(Canvasテクスチャ)
const cv=document.createElement('canvas');cv.width=cv.height=N*PX;const g2=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.anisotropy=8;
const ground=new THREE.Mesh(new THREE.PlaneGeometry(N*C,N*C),new THREE.MeshStandardMaterial({map:tex,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const far=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.MeshStandardMaterial({color:0x4a7a3a,roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-.3;scene.add(far);
function draw(x,y){const s=G.S,i=y*N+x,X=x*PX,Y=y*PX;
if(G.water(x,y)){g2.fillStyle='#2a6fa8';g2.fillRect(X,Y,PX,PX);return}
g2.fillStyle=(x+y)%2?'#5c8f46':'#628f4b';g2.fillRect(X,Y,PX,PX);
const z=s.zone[i];if(z){g2.fillStyle=['','rgba(60,200,90,.4)','rgba(60,140,230,.45)','rgba(230,190,60,.45)'][z];g2.fillRect(X,Y,PX,PX)}
const r=s.road[i];if(r){g2.fillStyle=r==2?'#30343b':'#454950';g2.fillRect(X,Y,PX,PX);g2.strokeStyle=r==2?'#f2d04a':'#d8d8d8';g2.lineWidth=r==2?2:1;g2.beginPath();
[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{if(road(x+d[0],y+d[1])){g2.moveTo(X+8,Y+8);g2.lineTo(X+8+d[0]*8,Y+8+d[1]*8)}});g2.stroke()}}
W.cell=(x,y)=>{[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const a=x+d[0],b=y+d[1];if(a>=0&&b>=0&&a<N&&b<N)draw(a,b)});tex.needsUpdate=true;W.dirty=1};
// 建物
const wc=[document.createElement('canvas'),document.createElement('canvas')];wc.forEach(c=>c.width=c.height=64);
const a=wc[0].getContext('2d'),e=wc[1].getContext('2d');a.fillStyle='#fff';a.fillRect(0,0,64,64);e.fillStyle='#000';e.fillRect(0,0,64,64);
for(let i=0;i<4;i++)for(let j=0;j<4;j++){a.fillStyle='#38465c';a.fillRect(i*16+3,j*16+4,10,8);if(Math.random()<.55){e.fillStyle='#ffd98a';e.fillRect(i*16+3,j*16+4,10,8)}}
const wt=new THREE.CanvasTexture(wc[0]),we=new THREE.CanvasTexture(wc[1]);wt.wrapS=wt.wrapT=we.wrapS=we.wrapT=THREE.RepeatWrapping;
const wm={},fm={},WM=c=>wm[c]||(wm[c]=new THREE.MeshStandardMaterial({color:c,map:wt,emissive:0xffffff,emissiveMap:we,emissiveIntensity:0,roughness:.55})),FM=c=>fm[c]||(fm[c]=new THREE.MeshStandardMaterial({color:c,roughness:.8}));
function bx(w,h,d,col,x,y,z,g,win){const geo=new THREE.BoxGeometry(w,h,d);if(win){const uv=geo.attributes.uv;for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*Math.max(1,Math.round((i<8?d:w)/3)),uv.getY(i)*Math.max(1,Math.round(h/3.5)))}
const m=new THREE.Mesh(geo,win?[WM(col),WM(col),FM(0x777777),FM(0x777777),WM(col),WM(col)]:FM(col));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
function cy(r,h,col,x,y,z,g,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||8),FM(col));m.position.set(x,y+h/2,z);m.castShadow=true;g.add(m)}
function tree(g,x,z,s){const t=new THREE.Mesh(new THREE.ConeGeometry(1.4*s,4*s,7),FM(0x2f6b3a));t.position.set(x,2.8*s,z);t.castShadow=true;g.add(t);cy(.3*s,1*s,0x6b4a2b,x,0,z,g,5)}
const PAL={R:[0xe8d9c4,0xd9a79a,0xbfd0dd,0xf0e6b8],C:[0xc7d4e6,0x9fb9d9,0xe6c9b0],I:[0xb0b4b8,0xc9a98a,0x9aa7a0]};
function mkB(i){const b=G.S.b[i],x=i%N,y=(i/N)|0,g=new THREE.Group(),k=b.k,lv=b.lv,r=n=>hs(b.s,n),pl=PAL[k],col=pl&&pl[(r(1)*pl.length)|0];
if(k=='R'){if(lv==1){const w=5+r(2)*2;bx(w,3.5,w,col,0,0,0,g,1);const rf=new THREE.Mesh(new THREE.ConeGeometry(w*.78,3,4),FM(0xa0523d));rf.rotation.y=Math.PI/4;rf.position.y=5;rf.castShadow=true;g.add(rf)}
else{const w=6+r(2)*2,h=lv==2?10+r(3)*6:26+r(3)*20;bx(w,h,w,col,0,0,0,g,1);bx(w*.5,1.5,w*.5,0x666b73,0,h,0,g)}}
else if(k=='C'){if(lv==1){bx(8,4,6,col,0,0,0,g,1);bx(8.4,.6,1.6,0xc0392b,0,3,3.4,g)}else if(lv==2){bx(9,8+r(2)*6,8,col,0,0,0,g,1)}else{const h=30+r(2)*26;bx(7,h,7,0x6fa3d6,0,0,0,g,1);bx(2,6,2,0x888888,0,h,0,g)}}
else if(k=='I'){bx(8,3+lv*3,7,col,0,0,0,g);cy(.9,8+lv*2,0x8a5a44,2.5,0,2,g);if(lv==3)cy(.9,14,0x8a5a44,-2.5,0,2,g)}
else if(k=='park'){const p=new THREE.Mesh(new THREE.PlaneGeometry(9,9),FM(0x3f9a4a));p.rotation.x=-Math.PI/2;p.position.y=.15;g.add(p);[[-2.5,-2.5],[2.5,-2],[0,2.5],[-2.5,2.5],[2.8,2.6]].forEach(t=>tree(g,t[0],t[1],.8+r(t[0]+9)*.5))}
else if(k=='school'){bx(9,5,6,0xe8c46a,0,0,0,g,1);cy(.12,8,0xdddddd,4,0,3,g,4)}
else if(k=='hosp'){bx(8,14,8,0xf2f4f7,0,0,0,g,1);bx(3,.8,1,0xd62828,0,14,0,g);bx(1,.8,3,0xd62828,0,14,0,g)}
else if(k=='fire'){bx(8,5,7,0xc0392b,0,0,0,g);bx(2,10,2,0x992d22,3,0,2,g)}
else if(k=='power'){bx(8,5,7,0x8a8f98,0,0,0,g);cy(1,16,0x777777,-2,0,0,g);cy(1,16,0x777777,2,0,0,g)}
g.position.set(cx(x),0,cx(y));return g}
W.delB=i=>{const g=W.meshes[i];if(!g)return;scene.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose());delete W.meshes[i]};
W.addB=i=>{W.delB(i);const g=mkB(i);g.scale.y=.01;g.userData.t=0;grow.push(g);scene.add(g);W.meshes[i]=g;W.dirty=1};
// 樹木(InstancedMesh)
const TG=new THREE.InstancedMesh(new THREE.ConeGeometry(1.6,4.5,7),new THREE.MeshStandardMaterial({color:0x2f6b3a}),N*N),TT=new THREE.InstancedMesh(new THREE.CylinderGeometry(.3,.4,1.5,5),new THREE.MeshStandardMaterial({color:0x6b4a2b}),N*N);
TG.castShadow=TT.castShadow=true;TG.frustumCulled=TT.frustumCulled=false;scene.add(TG,TT);
function trees(){const s=G.S,m=new THREE.Matrix4();let n=0;for(let i=0;i<N*N;i++){const x=i%N,y=(i/N)|0;if(G.water(x,y)||s.road[i]||s.zone[i]||s.b[i]||hs(i,1)>.2)continue;
const k=.8+hs(i,2)*.6,px=cx(x)+(hs(i,3)-.5)*6,pz=cx(y)+(hs(i,4)-.5)*6;m.makeScale(k,k,k).setPosition(px,2.75*k,pz);TG.setMatrixAt(n,m);m.makeScale(k,k,k).setPosition(px,.75*k,pz);TT.setMatrixAt(n,m);n++}
TG.count=TT.count=n;TG.instanceMatrix.needsUpdate=TT.instanceMatrix.needsUpdate=true}
// 車両(InstancedMesh)
const MAXC=160,cars=[],cm=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,1.4,3.8),new THREE.MeshStandardMaterial({roughness:.4,metalness:.3}),MAXC),du=new THREE.Object3D();
cm.castShadow=true;cm.frustumCulled=false;for(let i=0;i<MAXC;i++)cm.setColorAt(i,new THREE.Color().setHSL(hs(i,5),.6,.5));scene.add(cm);
function pick(c){const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>road(c.x+d[0],c.y+d[1])&&!(d[0]==-c.dx&&d[1]==-c.dy));
const d=o.length?o[(Math.random()*o.length)|0]:(road(c.x-c.dx,c.y-c.dy)?[-c.dx,-c.dy]:null);if(!d)return false;c.dx=d[0];c.dy=d[1];c.t=0;return true}
function spawn(){const rs=[];G.S.road.forEach((v,i)=>v&&rs.push(i));if(!rs.length)return null;const i=rs[(Math.random()*rs.length)|0],c={x:i%N,y:(i/N)|0,dx:0,dy:0,t:0,v:7+Math.random()*3};return pick(c)?c:null}
// 昼夜
const cN=new THREE.Color(0x0b1228),cD=new THREE.Color(0x8ec9f0),cS=new THREE.Color(0xf09060),sky=new THREE.Color();
function daynight(){const h=G.S.hour+(G.sub||0),an=(h-6)/12*Math.PI,el=Math.sin(an),d=Math.min(1,Math.max(0,(el+.15)/.4));
sky.copy(cN).lerp(cD,d).lerp(cS,Math.max(0,1-Math.abs(el)*4)*.45);scene.background=sky;scene.fog.color.copy(sky);
sun.position.set(Math.cos(an)*300,Math.max(el*300,30),120);sun.intensity=d*1.05;hemi.intensity=.2+d*.6;
const ei=(1-d)*1.4;for(const k in wm)wm[k].emissiveIntensity=ei}
// カメラ
const cs={tx:0,tz:0,yaw:.8,pitch:.9,dist:230},ds=Object.assign({},cs);W.ds=ds;
W.move=(dt,k)=>{const sp=ds.dist*.9*dt,f=[-Math.sin(ds.yaw),-Math.cos(ds.yaw)],r=[Math.cos(ds.yaw),-Math.sin(ds.yaw)];
if(k.w){ds.tx+=f[0]*sp;ds.tz+=f[1]*sp}if(k.s){ds.tx-=f[0]*sp;ds.tz-=f[1]*sp}if(k.d){ds.tx+=r[0]*sp;ds.tz+=r[1]*sp}if(k.a){ds.tx-=r[0]*sp;ds.tz-=r[1]*sp}
if(k.e)ds.dist*=1+dt*1.2;if(k.q)ds.dist/=1+dt*1.2;const L=N*C/2;ds.tx=Math.max(-L,Math.min(L,ds.tx));ds.tz=Math.max(-L,Math.min(L,ds.tz));ds.dist=Math.max(25,Math.min(700,ds.dist))};
W.focus=(x,y)=>{ds.tx=cx(x);ds.tz=cx(y);ds.dist=Math.min(ds.dist,90)};
W.hit=(x,y)=>({x,y});
const rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),v2=new THREE.Vector2(),p3=new THREE.Vector3();
W.pick=(mx,my)=>{v2.set(mx/innerWidth*2-1,-(my/innerHeight)*2+1);rc.setFromCamera(v2,cam);if(!rc.ray.intersectPlane(pl,p3))return null;const x=Math.floor(p3.x/C+N/2),y=Math.floor(p3.z/C+N/2);return x<0||y<0||x>=N||y>=N?null:{x,y}};
const hl=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0x38e0f0,transparent:true,opacity:.35,depthWrite:false}));hl.visible=false;scene.add(hl);
W.hl=(x0,y0,x1,y1,bad)=>{if(x0==null){hl.visible=false;return}const A=Math.min(x0,x1),B=Math.min(y0,y1),w=Math.abs(x1-x0)+1,h=Math.abs(y1-y0)+1;hl.visible=true;hl.scale.set(w*C,1.2,h*C);hl.position.set(cx(A)+(w-1)*C/2,.8,cx(B)+(h-1)*C/2);hl.material.color.set(bad?0xff5050:0x38e0f0)};
W.rebuildAll=()=>{Object.keys(W.meshes).forEach(i=>W.delB(+i));grow.length=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)draw(x,y);tex.needsUpdate=true;G.S.b.forEach((b,i)=>b&&W.addB(i));cars.length=0;W.dirty=1};
W.quality=q=>{R.setPixelRatio(q==0?1:Math.min(devicePixelRatio,q==1?1.5:2));R.shadowMap.enabled=q>0;sun.castShadow=q>0;const m=[0,1024,2048][q];if(m){sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
scene.traverse(o=>[].concat(o.material||[]).forEach(t=>t.needsUpdate=true));W.resize()};
W.resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',W.resize);
W.update=dt=>{if(W.dirty){W.dirty=0;trees()}
for(const k in cs)cs[k]+=(ds[k]-cs[k])*Math.min(1,dt*8);const cp=Math.cos(cs.pitch)*cs.dist;
cam.position.set(cs.tx+Math.sin(cs.yaw)*cp,Math.sin(cs.pitch)*cs.dist,cs.tz+Math.cos(cs.yaw)*cp);cam.lookAt(cs.tx,0,cs.tz);
for(let i=grow.length-1;i>=0;i--){const g=grow[i];g.userData.t+=dt*2;g.scale.y=Math.min(1,Math.max(.01,g.userData.t));if(g.userData.t>=1||!g.parent)grow.splice(i,1)}
const sp=(G.menu?0:G.S.spd),t=G.st;if(t){const tg=Math.min(MAXC,Math.floor(t.rc*.45+t.pop/25));while(cars.length<tg){const c=spawn();if(!c)break;cars.push(c)}while(cars.length>tg)cars.pop()}
for(let i=cars.length-1;i>=0;i--){const c=cars[i];c.t+=dt*c.v/C*sp;if(c.t>=1){c.x+=c.dx;c.y+=c.dy;if(!road(c.x,c.y)||!pick(c)){const n=spawn();if(n)cars[i]=n;else cars.splice(i,1)}}}
cars.forEach((c,i)=>{du.position.set(cx(c.x)+c.dx*c.t*C-c.dy*1.7,.8,cx(c.y)+c.dy*c.t*C+c.dx*1.7);du.rotation.y=Math.atan2(c.dx,c.dy);du.updateMatrix();cm.setMatrixAt(i,du.matrix)});
cm.count=cars.length;cm.instanceMatrix.needsUpdate=true;G.cars=cars.length;daynight();R.render(scene,cam)};
return W})();
