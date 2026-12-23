"use strict";
// ============================================================
//  LA MINA (Gruta de Cristal): vagoneta vista desde atrás.
//  ← → inclinan la vagoneta (esquivas y coges gemas),
//  ↓ agacha bajo las vigas, ESPACIO salta los raíles rotos
//  y en cada bifurcación disparas a la diana de la vía buena.
// ============================================================
loadImgs(['mina_nilo','mina_cart','gruta_diana','gruta_diana_ok','gruta_cortada']);
const MINA_LEN=1560, MINA_F=8, MINA_HY=300, MINA_GY=648, MINA_TW=430, MINA_TH=520;
const MINA_COURSE=(()=>{ let s=77123; const rn=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; }; const pick=a=>a[Math.floor(rn()*a.length)];
  const obs=[], gems=[]; let z=170, last='';
  const line=(z0,l,k)=>{ for(let i=0;i<k;i++) gems.push({z:z0+i*6,l,y:0}); };
  while(z<MINA_LEN-110){ const hard=z>MINA_LEN*0.5; let kinds=['beam','gap','side','side','fork','gems']; if(hard) kinds=kinds.concat(['fork','side2','beam']); let k=pick(kinds); if(k===last) k=pick(kinds); if(k==='fork' && last==='fork') k='side'; last=k;
    if(k==='beam'){ obs.push({z,kind:'beam'}); line(z-22,0,3); }
    else if(k==='gap'){ obs.push({z,kind:'gap'}); for(let i=0;i<5;i++) gems.push({z:z-12+i*6,l:0,y:[0.5,1.1,1.4,1.1,0.5][i]}); }
    else if(k==='side'){ const sd=pick([-1,1]); obs.push({z,kind:'side',s:sd}); line(z-14,-sd,4); }
    else if(k==='side2'){ const sd=pick([-1,1]); obs.push({z,kind:'side',s:sd}); obs.push({z:z+30,kind:'side',s:-sd}); line(z-12,-sd,3); line(z+20,sd,3); z+=30; }
    else if(k==='gems'){ const l=pick([-1,1]); line(z-10,l,5); line(z+24,-l,5); z+=10; }
    else if(k==='fork'){ obs.push({z:z+40,kind:'fork',safe:pick([-1,1])}); z+=70; }
    z += (hard?60:72)+Math.floor(rn()*16); }
  return {obs,gems}; })();
const MINA_GEMS=MINA_COURSE.gems.length;
// Jaula de chispita dentro del trayecto: en el hueco más largo entre obstáculos de la segunda mitad. Se rompe inclinándose hacia ella.
const MINA_CAGE=(()=>{ const zs=MINA_COURSE.obs.map(o=>o.z).filter(z=>z>MINA_LEN*0.4).sort((a,b)=>a-b); let best=[0,MINA_LEN*0.6]; for(let i=1;i<zs.length;i++){ const gap=zs[i]-zs[i-1]; if(gap>best[0]) best=[gap,(zs[i]+zs[i-1])/2]; } const z=best[1]; const near=MINA_COURSE.gems.filter(gm=>Math.abs(gm.z-z)<14); const l=near.some(gm=>gm.l<0)?1:-1; return {z,l}; })();
function minaCage(){ return L.cages && L.cages.find(c=>c.inMine); }
let mina=null;
function startMina(){ if(mina) return; mina={z:0,speed:14,t:0,lean:0,y:0,vy:0,duck:0,inv:0,shake:0,end:0,dead:0,bob:0,parts:[],arrow:null,swerve:0,msg:null,paused:false,flashC:null};
  L.minaGot=L.minaGot||{}; L.cp={x:3010,y:L.ground-60}; MINA_COURSE.obs.forEach(o=>{ o.hit=null; o.choice=null; o.done=false; }); scene='mina'; Sfx.music('chase'); Sfx.play('slam');
  banner={title:'¡A LA MINA!',sub:isTouch?'Inclina, agáchate, salta y elige vía':'Mira las teclas a la derecha',t:3}; }
function endMina(ok){ mina=null; scene='play'; Sfx.music(L.music||'gruta');
  if(ok){ L.minaDone=true; P.reset(5935,L.ground-60); P.vy=-480; P.vx=200; P.face=1; P.hearts=Math.max(1,P.hearts); cam.x=clamp(P.x-W*0.35,0,L.w-W); L.cp={x:5960,y:L.ground-60}; flash=0.8; floatText(P.x+30,P.y-70,'¡Fin del trayecto!',C.cream); Sfx.play('win'); }
  else loseLife(); }
function minaP(d){ return MINA_F/(MINA_F+d); }
function minaCurve(z){ return Math.sin(z*0.013)*0.8+Math.sin(z*0.031+2)*0.4; }
function minaCX(d){ const m=mina; return W/2+(minaCurve(m.z+d)-minaCurve(m.z))*d*22*minaP(d)+m.swerve*d*4*minaP(d)-m.lean*60*minaP(d); }
function minaY(d){ return MINA_HY+(MINA_GY-MINA_HY)*minaP(d); }
function minaHurt(txt){ const m=mina; if(m.inv>0) return; m.hits=(m.hits||0)+1; m.inv=1.3; m.speed*=0.5; m.shake=14; Sfx.play('hurt'); flash=0.2; noteDeath('dark'); if(txt) m.msg={t:txt,life:1.6}; if(m.hits>=3){ m.dead=0.9; Sfx.play('slam'); banner={title:'¡El vagón se ha roto!',sub:'Tres golpes son demasiados: a empezar el trayecto',t:1.8}; } }   /* el vagón aguanta tres golpes */
function updateMina(dt){ const m=mina; if(pressed.pause && m.end<=0 && m.dead<=0){ m.paused=!m.paused; Sfx.play('check'); } if(m.paused){ if(pressed.album){ mina=null; scene='play'; Sfx.music(L.music||'gruta'); startLevel('hub'); } return; }
  m.t+=dt; if(window.NILO_PRUEBA) P.hearts=P.maxHearts; if(m.msg){ m.msg.life-=dt; if(m.msg.life<=0) m.msg=null; }
  if(m.dead>0){ m.dead-=dt; if(m.fall>0){ m.fall=Math.max(0.02,m.fall-dt); m.speed=0; } m.speed=lerp(m.speed,0,dt*4); m.z+=m.speed*dt; if(m.dead<=0) endMina(false); return; }
  /* caída al foso: el vagón se queda en el agujero y se hunde; luego Chispa lo saca al otro lado */
  if(m.fall>0){ m.fall-=dt; m.speed=0; m.lean=lerp(m.lean,0,dt*6); if(m.fall<=0){ m.fall=0; m.rise=0.5; m.z+=9; m.speed=10; m.inv=1.6; m.msg={t:'¡Chispa te saca del foso!',life:1.4}; Sfx.play('check'); } return; }
  if(m.rise>0) m.rise-=dt;
  const vmax0=30+9*clamp(m.z/MINA_LEN,0,1), vmax=keys.up?vmax0*1.2:vmax0; if(m.speed>vmax) m.speed=Math.max(vmax,m.speed-dt*20); else m.speed=Math.min(vmax,m.speed+dt*(m.speed<vmax0*0.7?14:(keys.up?10:4))); m.z+=m.speed*dt; m.bob+=dt*m.speed*0.5;
  const dir=(keys.right?1:0)-(keys.left?1:0); m.lean=lerp(m.lean,dir,Math.min(1,dt*9)); m.duck=lerp(m.duck,keys.down?1:0,Math.min(1,dt*14));
  if(pressed.jump && m.y<=0 && m.end<=0){ m.vy=10.5; m.y=0.01; Sfx.play('jump'); }
  if(m.y>0){ m.vy-=27*dt; m.y+=m.vy*dt; if(m.y<=0){ m.y=0; m.vy=0; m.shake=Math.max(m.shake,4); Sfx.play('crate'); } }
  if(m.inv>0) m.inv-=dt; if(m.shake>0) m.shake=Math.max(0,m.shake-dt*20); m.swerve=lerp(m.swerve,0,Math.min(1,dt*2.2));
  if(m.y<=0 && Math.random()<0.5) m.parts.push({x:rnd(-70,70),y:0,vx:rnd(-160,160),vy:rnd(-220,-60),life:0.3,c:'#FFD166',s:rnd(2,4)});
  for(const p of m.parts){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=800*dt; p.life-=dt; } m.parts=m.parts.filter(p=>p.life>0);
  P.x=lerp(3120,5880,clamp(m.z/MINA_LEN,0,1)); if(run) run.time+=dt;
  MINA_COURSE.gems.forEach((gm,i)=>{ if(L.minaGot[i]) return; const d=gm.z-m.z; if(d<1.5 && d>-1.5 && Math.abs(gm.l-m.lean)<0.6 && Math.abs(gm.y-m.y)<0.8){ L.minaGot[i]=true; if(run){ run.gems++; run.gemPulse=1; } Sfx.play('gem'); } });
  { const c=minaCage(); if(c && !c.open){ const d=MINA_CAGE.z-m.z; if(d<1.8 && d>-1.8 && Math.abs(MINA_CAGE.l-m.lean)<0.6){ freeCage(c); m.gotCh=c.i; m.msg={t:'¡Chispita libre! Se viene contigo',life:1.8}; for(let i=0;i<18;i++) m.parts.push({x:MINA_CAGE.l*130+rnd(-50,50),y:rnd(-160,-40),vx:rnd(-260,260),vy:rnd(-380,-80),life:0.7,c:'#FFF3A6',s:rnd(3,7)}); } else if(d<60 && d>20 && !m.msg) m.msg={t:'¡Una chispita enjaulada! Inclínate hacia ella con '+(MINA_CAGE.l<0?'←':'→'),life:1.2}; } }
  if(m.arrow){ m.arrow.t+=dt*3.4; if(m.arrow.t>=1){ const f=m.arrow.f; f.choice=m.arrow.s; m.arrow=null; Sfx.play('check'); m.flashC=f.choice===f.safe?'#8DE08A':'#FF8A7A'; m.msg={t:f.choice===f.safe?'¡Vía libre!':'Esa vía está cortada... ¡cambia!',life:1.2}; } }
  if(m.end<=0) for(const o of MINA_COURSE.obs){ const d=o.z-m.z;
    if(o.kind==='fork'){ if(o.done) continue; if(d<95 && d>7 && !m.arrow){ const s=pressed.left?-1:(pressed.right?1:0); if(s && s!==o.choice){ m.arrow={f:o,s,t:0}; Sfx.play('toss'); } }
      if(d<=0){ o.done=true; const ch=o.choice===null?-o.safe:o.choice; m.swerve=ch*1.6; if(ch!==o.safe){ minaHurt(o.choice===null?'¡Vía cortada! En la bifurcación pulsa ← o → hacia el túnel azul':'¡Vía cortada!'); for(let i=0;i<24;i++) m.parts.push({x:rnd(-160,160),y:rnd(-200,0),vx:rnd(-300,300),vy:rnd(-400,-60),life:0.7,c:'#8d7bd6',s:rnd(4,9)}); if(mina&&m.dead>0) return; } else { Sfx.play('ok'); } }
      continue; }
    if(d>1.6||d<-1.6||o.hit===m) continue;
    const touch = o.kind==='beam' ? (m.duck<0.6 && m.y<1.3) : (o.kind==='gap' ? m.y<0.12 : (o.s<0 ? m.lean<0.4 : m.lean>-0.4));
    if(touch && m.inv<=0){ o.hit=m; minaHurt(o.kind==='beam'?'¡Agáchate con ↓!':(o.kind==='gap'?'¡Salta con ESPACIO!':'¡Inclínate al otro lado!')); if(o.kind==='gap'){ m.fall=0.85; m.y=0; m.vy=0; Sfx.play('roll'); } if(m.dead>0) return; } }
  if(m.z>=MINA_LEN && m.end<=0){ m.end=0.01; banner={title:'¡LUZ AL FONDO!',sub:'La sala de Don Topo está cerca',t:1.6}; Sfx.play('check'); }
  if(m.end>0){ m.end+=dt; if(m.end>1.5) endMina(true); } }

function minaFrameWood(x1,y1,x2,y2,w){ g.lineCap='round'; g.strokeStyle='#22140c'; g.lineWidth=w+5; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); const gr=g.createLinearGradient(x1,y1,x1+w,y1+w); gr.addColorStop(0,'#b07a46'); gr.addColorStop(1,'#6f4423'); g.strokeStyle=gr; g.lineWidth=w; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.strokeStyle='#d9a86a55'; g.lineWidth=Math.max(1,w*0.22); g.beginPath(); g.moveTo(x1-w*0.2,y1); g.lineTo(x2-w*0.2,y2); g.stroke(); g.lineCap='butt'; }
function drawMina(){ const m=mina, sh=m.shake?rnd(-m.shake,m.shake):0; g.save(); g.translate(sh,(m.shake?rnd(-m.shake,m.shake)*0.6:0)-minaFallOff());
  g.fillStyle='#0d0920'; g.fillRect(-40,-40,W+80,H+80); if(m.fall>0){ g.fillStyle='#05030c'; g.fillRect(-40,H-2,W+80,900); }
  // hasta dónde se ve: la siguiente bifurcación tapa el túnel
  const fork=MINA_COURSE.obs.find(o=>o.kind==='fork' && !o.done && o.z-m.z<118 && o.z-m.z>-2); const far=fork?Math.max(1,fork.z-m.z):(m.end>0?Math.max(4,60-m.end*45):118);
  // luz del fondo
  { const p=minaP(far), cx=minaCX(far), yF=minaY(far), w=MINA_TW*p, h=MINA_TH*p; const im=IMG.gruta_bg; if(!fork){ if(m.end>0){ const gl=g.createRadialGradient(cx,yF-h/2,4,cx,yF-h/2,w*2.2+m.end*500); gl.addColorStop(0,'#FFF6DE'); gl.addColorStop(0.4,'#C9B8FF'); gl.addColorStop(1,'#0d092000'); g.fillStyle=gl; g.fillRect(-40,-40,W+80,H+80); } else if(ok(im)){ g.save(); g.beginPath(); g.rect(cx-w,yF-h,w*2,h); g.clip(); g.globalAlpha=0.5; g.drawImage(im,cx-w*2.2,yF-h*1.6,w*4.4,h*2.4); g.restore(); } } }
  // túnel: tramos de lejos a cerca
  const stepOf=d=>d<10?1:(d<36?2:4); let d=Math.ceil(far); const segs=[]; while(d>-3){ const d2=Math.max(-3,d-stepOf(d)); segs.push([d,d2]); d=d2; }
  for(const [d1,d2] of segs){ const p1=minaP(d1), p2=minaP(d2), c1=minaCX(d1), c2=minaCX(d2), y1=minaY(d1), y2=minaY(d2), w1=MINA_TW*p1, w2=MINA_TW*p2, h1=MINA_TH*p1, h2=MINA_TH*p2; const band=Math.floor((m.z+d1)/6)%2===0, fog=clamp(d1/110,0,1), lit=0.5+0.5*Math.sin((m.z+d1)*0.09);
    const col=(r,gg,b,k)=>{ const f=(1-fog*0.86)*(k||1); return `rgb(${Math.round(r*f+13*(1-f))},${Math.round(gg*f+9*(1-f))},${Math.round(b*f+32*(1-f))})`; };
    const TX=IMG.gruta_block, tok=false && ok(TX)   /* roca pintada desactivada: al moverse parpadeaba (Jero, 23/12) */, fa=tok?clamp(0.42+fog*0.56,0,1):1, u1=(m.z+d1)/9, u2=(m.z+d2)/9;
    // suelo
    if(tok) minaTexH(TX,c1,w1,y1,c2,w2,y2+1,u1,u2); g.globalAlpha=fa; g.fillStyle=band?col(70,58,104):col(60,49,92); g.beginPath(); g.moveTo(c1-w1,y1); g.lineTo(c1+w1,y1); g.lineTo(c2+w2,y2+1); g.lineTo(c2-w2,y2+1); g.fill(); g.globalAlpha=1;
    // paredes
    if(tok){ minaTexV(TX,c1-w1,y1-h1,y1,c2-w2,y2-h2,y2+1,u1,u2); minaTexV(TX,c1+w1,y1-h1,y1,c2+w2,y2-h2,y2+1,u1,u2); } g.globalAlpha=fa; g.fillStyle=band?col(58,44,98,0.9+lit*0.2):col(48,36,84,0.9+lit*0.2); g.beginPath(); g.moveTo(c1-w1,y1); g.lineTo(c1-w1,y1-h1); g.lineTo(c2-w2,y2-h2); g.lineTo(c2-w2,y2+1); g.fill(); g.beginPath(); g.moveTo(c1+w1,y1); g.lineTo(c1+w1,y1-h1); g.lineTo(c2+w2,y2-h2); g.lineTo(c2+w2,y2+1); g.fill(); g.globalAlpha=1;
    // techo
    if(tok) minaTexH(TX,c1,w1,y1-h1,c2,w2,y2-h2,u1,u2); g.globalAlpha=tok?clamp(fa+0.12,0,1):1; g.fillStyle=band?col(40,30,72):col(33,24,62); g.beginPath(); g.moveTo(c1-w1,y1-h1); g.lineTo(c1+w1,y1-h1); g.lineTo(c2+w2,y2-h2); g.lineTo(c2-w2,y2-h2); g.fill(); g.globalAlpha=1;
    // traviesas y raíles
    const gz=Math.floor((m.z+d1)/2); if(gz%1===0 && d1<70){ const gapHere=MINA_COURSE.obs.some(o=>o.kind==='gap' && Math.abs(o.z-(m.z+(d1+d2)/2))<5); if(!gapHere){ const ym=(y1+y2)/2, cm=(c1+c2)/2, pm=(p1+p2)/2; if(Math.floor((m.z+d1)/3)%2===0){ g.fillStyle=col(120,80,46); g.strokeStyle=col(34,20,12); g.lineWidth=Math.max(1,3*pm); const tw=170*pm, th=Math.max(2,(y2-y1)*0.5); g.fillRect(cm-tw,ym-th/2,tw*2,th); g.strokeRect(cm-tw,ym-th/2,tw*2,th); }
        for(const sd of [-1,1]){ g.strokeStyle=col(30,26,44); g.lineWidth=Math.max(1.5,13*pm); g.beginPath(); g.moveTo(c1+sd*120*p1,y1); g.lineTo(c2+sd*120*p2,y2+1); g.stroke(); g.strokeStyle=col(176,170,196); g.lineWidth=Math.max(1,6*pm); g.beginPath(); g.moveTo(c1+sd*120*p1,y1-2*p1); g.lineTo(c2+sd*120*p2,y2+1-2*p2); g.stroke(); } } } }
  // objetos de lejos a cerca
  const list=[]; const fz0=Math.ceil((m.z-2)/14)*14; for(let fz=fz0; fz<m.z+far; fz+=14) list.push({d:fz-m.z,kind:'frame',n:Math.round(fz/14)});
  for(const o of MINA_COURSE.obs){ const dd=o.z-m.z; if(dd>-2.5 && dd<=far+0.5 && !(o.kind==='fork'&&o.done)) list.push({d:dd,kind:o.kind,o}); }
  MINA_COURSE.gems.forEach((gm,i)=>{ if(L.minaGot[i]) return; const dd=gm.z-m.z; if(dd>-2 && dd<Math.min(far,90)) list.push({d:dd,kind:'gem',gm}); });
  { const c=minaCage(), dd=MINA_CAGE.z-m.z; if(c && !c.open && dd>-2 && dd<far) list.push({d:dd,kind:'cage',c}); }
  list.push({d:0,kind:'player'}); list.sort((a,b)=>b.d-a.d);
  for(const it of list){ if(it.kind==='player'){ drawMinaCart(); continue; } const dd=it.d, p=minaP(dd), cx=minaCX(dd), y=minaY(dd), w=MINA_TW*p, h=MINA_TH*p, fade=clamp((far+2-dd)/14,0,1)*(dd<-1?clamp((dd+2.5)/1.5,0,1):1), dim=1-clamp(dd/120,0,0.8);
    g.globalAlpha=fade;
    if(it.kind==='frame'){ g.save(); g.filter=`brightness(${0.35+0.65*dim})`; const pw=Math.max(2,34*p); minaFrameWood(cx-w+pw*0.6,y,cx-w+pw*0.6,y-h+pw*0.5,pw); minaFrameWood(cx+w-pw*0.6,y,cx+w-pw*0.6,y-h+pw*0.5,pw); minaFrameWood(cx-w-pw*0.2,y-h+pw*0.6,cx+w+pw*0.2,y-h+pw*0.6,pw*1.1); g.restore();
      if(it.n%2===0){ const lx=cx+(it.n%4===0?-1:1)*w*0.55, ly=y-h+pw*1.2+46*p, fl=0.85+0.15*Math.sin(gt*9+it.n); const gl=g.createRadialGradient(lx,ly,1,lx,ly,170*p*fl); gl.addColorStop(0,'rgba(255,214,120,0.75)'); gl.addColorStop(1,'rgba(255,214,120,0)'); g.fillStyle=gl; g.beginPath(); g.arc(lx,ly,170*p*fl,0,7); g.fill(); g.strokeStyle='#22140c'; g.lineWidth=Math.max(1,3*p); g.beginPath(); g.moveTo(lx,y-h+pw); g.lineTo(lx,ly-14*p); g.stroke(); g.fillStyle='#3a3350'; g.strokeStyle='#17122a'; g.lineWidth=Math.max(1,4*p); rr(lx-13*p,ly-16*p,26*p,34*p,6*p); g.fill(); g.stroke(); g.fillStyle='#FFE08A'; g.beginPath(); g.arc(lx,ly,8*p,0,7); g.fill(); }
      else if(ok(IMG.gruta_crystal)){ const sd=it.n%4===1?-1:1; g.save(); g.filter=`brightness(${0.5+0.5*dim})`; spr(IMG.gruta_crystal,cx+sd*(w-40*p),y+6*p,150*p,sd>0); g.restore(); } }
    else if(it.kind==='cage'){ const gx=cx+MINA_CAGE.l*150*p, hh=190*p, ci=IMG['chispita'+(it.c.i%3)]; const gl=g.createRadialGradient(gx,y-hh*0.5,2,gx,y-hh*0.5,hh*0.7); gl.addColorStop(0,'rgba(255,246,190,0.7)'); gl.addColorStop(1,'rgba(255,246,190,0)'); g.fillStyle=gl; g.fillRect(gx-hh,y-hh*1.3,hh*2,hh*1.6); if(ok(ci)) spr(ci,gx+Math.sin(gt*7)*3*p,y-hh*0.2+Math.abs(Math.sin(gt*6))*-8*p,hh*0.42); if(ok(IMG.jaula)) spr(IMG.jaula,gx,y+4*p,hh); }
    else if(it.kind==='gem'){ const gx=cx+it.gm.l*150*p, yy=y-(70+it.gm.y*150)*p; if(!spr(IMG.gem,gx,yy+26*p+Math.sin(gt*5+dd)*4*p,56*p)){ g.fillStyle=C.sun; g.beginPath(); g.arc(gx,yy,14*p,0,7); g.fill(); } }
    else if(it.kind==='beam'){ const by=y-250*p, bh=58*p; minaFrameWood(cx-w,by,cx+w,by,bh); g.save(); g.beginPath(); g.rect(cx-w,by-bh/2,w*2,bh); g.clip(); g.fillStyle='#FFC93Ccc'; for(let q=-12;q<12;q+=2){ g.beginPath(); g.moveTo(cx+q*46*p,by-bh/2); g.lineTo(cx+(q+1)*46*p,by-bh/2); g.lineTo(cx+(q)*46*p,by+bh/2); g.lineTo(cx+(q-1)*46*p,by+bh/2); g.fill(); } g.restore(); for(const sd of [-1,1]){ g.strokeStyle='#22140c'; g.lineWidth=Math.max(1,5*p); g.beginPath(); g.moveTo(cx+sd*w*0.7,by-bh/2); g.lineTo(cx+sd*w*0.7,y-h); g.stroke(); }
      if(dd>5 && dd<46){ g.globalAlpha=0.6+0.4*Math.sin(gt*16); outlined('¡AGÁCHATE! ↓',cx,by+bh+26*p+10,20+24*p,'#fff','#3a2f66','center',6); } }
    else if(it.kind==='gap'){ /* tramo de vía roto: un foso pegado al suelo, en perspectiva, que pasa por debajo del vagón (antes era un óvalo que crecía hacia arriba) */
      const dF=dd+5, dN=Math.max(-3,dd-5); if(dF>-3){ const yF=minaY(dF), yN=minaY(dN), pF=minaP(dF), pN=minaP(dN), cF=minaCX(dF), cN=minaCX(dN), wF=MINA_TW*pF, wN=MINA_TW*pN;
        const gr=g.createLinearGradient(0,yF,0,yN); gr.addColorStop(0,'#1a1238'); gr.addColorStop(0.35,'#0a0616'); gr.addColorStop(1,'#030208'); g.fillStyle=gr; g.beginPath(); g.moveTo(cF-wF,yF); g.lineTo(cF+wF,yF); g.lineTo(cN+wN,yN); g.lineTo(cN-wN,yN); g.closePath(); g.fill();
        /* pared del fondo del foso: se ve la roca que baja */
        const wall=Math.min((yN-yF)*0.3,60*pF); g.fillStyle='#2c2150'; g.fillRect(cF-wF,yF,wF*2,wall); g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(cF-wF,yF+wall*0.5,wF*2,wall*0.5);
        /* borde de tierra y raíles cortados en el lado lejano */
        g.strokeStyle='#17122a'; g.lineWidth=Math.max(1,5*pF); g.beginPath(); g.moveTo(cF-wF,yF); g.lineTo(cF+wF,yF); g.stroke();
        for(const sd of [-1,1]){ g.strokeStyle='#b0aac4'; g.lineWidth=Math.max(1,6*pF); g.lineCap='round'; g.beginPath(); g.moveTo(cF+sd*120*pF,yF-1); g.lineTo(cF+sd*126*pF,yF+wall*0.7); g.stroke(); g.lineCap='butt'; } }
      if(dd>5 && dd<46){ g.globalAlpha=0.6+0.4*Math.sin(gt*16); outlined('¡SALTA!',cx,y-90*p-16,20+24*p,'#fff','#3a2f66','center',6); } }
    else if(it.kind==='side'){ const sd=it.o.s, sx=cx+sd*w*0.5, im=IMG.gruta_drop; g.save(); g.filter=`brightness(${0.55+0.45*dim})`; if(ok(im)){ const hh=360*p, ww=hh*im.naturalWidth/im.naturalHeight; g.drawImage(im,sx-ww/2,y-h+10*p,ww,hh); } else { g.fillStyle='#8d7bd6'; g.fillRect(sx-60*p,y-h,120*p,340*p); } g.restore();
      if(dd>5 && dd<46){ g.globalAlpha=0.6+0.4*Math.sin(gt*16); outlined(sd<0?'→':'←',cx-sd*w*0.45,y-190*p,30+34*p,'#fff','#3a2f66','center',6); } }
    else if(it.kind==='fork'){ drawMinaFork(it.o,dd,p,cx,y,w,h); }
    g.globalAlpha=1; }
  if(m.arrow){ const f=m.arrow.f, dd=f.z-m.z, p=minaP(dd), cx=minaCX(dd), y=minaY(dd), w=MINA_TW*p, h=MINA_TH*p, k=m.arrow.t, tx=cx+m.arrow.s*w*0.5, ty=y-h*0.86, x=lerp(W/2+m.lean*110,tx,k), yy=lerp(MINA_GY-200,ty,k)-Math.sin(k*Math.PI)*70; g.save(); g.translate(x,yy); g.rotate(k*12); if(!spr(IMG.hud_acorn,0,14*(1.4-k),30*(1.4-k))){ g.fillStyle='#C98A5B'; g.beginPath(); g.arc(0,0,9,0,7); g.fill(); } g.restore(); }
  // penumbra de los bordes
  { const vg=g.createRadialGradient(W/2,H*0.52,H*0.34,W/2,H*0.52,H*0.95); vg.addColorStop(0,'rgba(8,5,22,0)'); vg.addColorStop(1,'rgba(8,5,22,0.78)'); g.fillStyle=vg; g.fillRect(-40,-40,W+80,H+80); }
  g.restore();
  drawHUD(); drawBanner();
  if(fork && !fork.done){ const dd=fork.z-m.z; if(dd<95 && dd>7 && fork.choice!==fork.safe){ g.globalAlpha=0.75+0.25*Math.sin(gt*10); outlined(isTouch?'¡BIFURCACIÓN! Toca ◀ o ▶ para elegir túnel':'¡BIFURCACIÓN! Pulsa ← o → para elegir túnel',W/2,150,30,'#FFE9A6','#2a1450','center',7); g.globalAlpha=1; outlined('El túnel de luz azul está libre. El de luz roja está cortado',W/2,186,19,'#FFF6DE','#2a1450','center',5); } }
  if(m.msg){ g.globalAlpha=clamp(m.msg.life*3,0,1); outlined(m.msg.t,W/2,208,26,'#fff','#2a1450','center',6); g.globalAlpha=1; }
  if(m.end>0){ g.fillStyle='rgba(255,250,235,'+clamp((m.end-0.5)/0.9,0,1)+')'; g.fillRect(0,0,W,H); }
  if(m.gotCh!=null){ const ci=IMG['chispita'+(m.gotCh%3)]; if(ok(ci)) spr(ci,W/2+m.lean*110+150+Math.sin(gt*3)*10,MINA_GY-170+Math.sin(gt*5)*12,54,true); }
  { const left=3-(m.hits||0); outlined('Vagón',W/2-74,112,17,'#FFF6DE','#2a1450','center',5); for(let i=0;i<3;i++){ const on=i<left, im=on?IMG.hud_heart:IMG.hud_heart_empty; if(ok(im)) g.drawImage(im,W/2-34+i*36,97,30,28); } }
  if(m.end<=0 && m.dead<=0 && !m.paused && !(m.fall>0)) drawRideKeys([['↑','Acelera'],['← →','Inclina y elige'],['↓','Agáchate'],['ESPACIO','Salta']]);
  if(m.paused){ g.fillStyle='rgba(20,18,60,0.62)'; g.fillRect(0,0,W,H); outlined('PAUSA',W/2,H/2-40,64,'#FFF6DE','#1F1B5C'); text(isTouch?'Toca ☰ para seguir':'ESC para seguir  ·  Q para salir a la plaza',W/2,H/2+30,22,C.cream,'center'); }
  { const a=minaDark(); if(a>0){ g.fillStyle='rgba(5,3,12,'+a.toFixed(3)+')'; g.fillRect(-80,-900,W+160,H+1800); } }
  drawSoundBtns(); }
function drawMinaFork(o,dd,p,cx,y,w,h){ // pared con dos bocas; la vía libre brilla, la cortada tiene barrera y farol rojo
  const gr=g.createLinearGradient(0,y-h,0,y); gr.addColorStop(0,'#2a2050'); gr.addColorStop(1,'#3d2f6e'); g.fillStyle=gr; g.strokeStyle='#120c26'; g.lineWidth=Math.max(1,6*p); g.fillRect(cx-w,y-h,w*2,h); g.strokeRect(cx-w,y-h,w*2,h);
  for(let i=0;i<9;i++){ const rx=cx-w+((i*0.37+0.08)%1)*w*2, ry=y-h+((i*0.61+0.1)%1)*h, rs=(18+(i%3)*10)*p; g.fillStyle=i%2?'#4a3b82':'#241a48'; g.beginPath(); g.ellipse(rx,ry,rs*1.3,rs,i,0,7); g.fill(); }
  for(const sd of [-1,1]){ const mx=cx+sd*w*0.5, mw=w*0.36, mh=h*0.6, safe=o.safe===sd, chosen=o.choice===sd;
    // boca
    g.fillStyle='#05030c'; g.strokeStyle='#120c26'; g.lineWidth=Math.max(1,7*p); g.beginPath(); g.moveTo(mx-mw,y); g.lineTo(mx-mw,y-mh*0.62); g.quadraticCurveTo(mx-mw,y-mh,mx,y-mh); g.quadraticCurveTo(mx+mw,y-mh,mx+mw,y-mh*0.62); g.lineTo(mx+mw,y); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); const gl=g.createRadialGradient(mx,y-mh*0.4,2,mx,y-mh*0.4,mw*1.5); if(safe){ gl.addColorStop(0,'rgba(170,225,255,0.85)'); gl.addColorStop(1,'rgba(120,90,220,0)'); } else { gl.addColorStop(0,'rgba(255,90,74,0.55)'); gl.addColorStop(1,'rgba(255,90,74,0)'); } g.fillStyle=gl; g.fillRect(mx-mw,y-mh,mw*2,mh);
    if(safe){ if(ok(IMG.gruta_crystal)){ spr(IMG.gruta_crystal,mx-mw*0.55,y+4*p,170*p,false); spr(IMG.gruta_crystal,mx+mw*0.6,y+4*p,130*p,true); } for(const s2 of [-1,1]){ g.strokeStyle='#b0aac4'; g.lineWidth=Math.max(1,5*p); g.beginPath(); g.moveTo(mx+s2*60*p,y); g.lineTo(mx+s2*20*p,y-mh*0.35); g.stroke(); } }
    else { g.save(); g.translate(mx-10*p,y); g.scale(p*1.7,p*1.7); if(ok(IMG.gruta_cortada)) spr(IMG.gruta_cortada,0,6,130); else drawBarrierCode(0,0,false); g.restore(); }
    g.restore();
    // marco de madera
    const pw=Math.max(2,26*p); minaFrameWood(mx-mw,y,mx-mw,y-mh*0.8,pw); minaFrameWood(mx+mw,y,mx+mw,y-mh*0.8,pw); minaFrameWood(mx-mw-pw*0.3,y-mh*0.84,mx+mw+pw*0.3,y-mh*0.84,pw);
    // diana colgada encima
    g.save(); g.translate(mx,y-h*0.98); const sc=p*1.55; g.scale(sc,sc); g.rotate(Math.sin(gt*2+sd)*0.05); const dim=chosen?IMG.gruta_diana_ok:IMG.gruta_diana; if(ok(dim)){ const hh=210, ww=hh*dim.naturalWidth/dim.naturalHeight; g.drawImage(dim,-ww/2,0,ww,hh); } else drawDianaCode(chosen); g.restore();
    { const lr=Math.max(9,34*p), lx=mx, ly=y-mh-lr*0.2, col=safe?'120,200,255':'255,80,60'; const lg=g.createRadialGradient(lx,ly,1,lx,ly,lr*3); lg.addColorStop(0,'rgba('+col+',0.95)'); lg.addColorStop(0.35,'rgba('+col+',0.55)'); lg.addColorStop(1,'rgba('+col+',0)'); g.fillStyle=lg; g.fillRect(lx-lr*3,ly-lr*3,lr*6,lr*6); g.fillStyle='rgb('+col+')'; g.strokeStyle='#120c26'; g.lineWidth=Math.max(1,4*p); g.beginPath(); g.arc(lx,ly,lr,0,7); g.fill(); g.stroke(); }   /* farol de color visible desde lejos: azul libre, rojo cortado */
    if(dd<95 && dd>7 && !chosen){ const kx=mx, ky=y-h*0.98+230*p*1.55+18; const pu=1+Math.sin(gt*10)*0.08, ks=Math.max(26,54*p); g.fillStyle='#FFF6DE'; g.strokeStyle='#1F1B5C'; g.lineWidth=4; rr(kx-ks/2*pu,ky-ks/2*pu,ks*pu,ks*pu,8); g.fill(); g.stroke(); text(sd<0?'←':'→',kx,ky,ks*0.6,'#1F1B5C','center',FONT_T); } }
  // raíles que se abren hacia la vía elegida
  const ch=o.choice===null?0:o.choice; g.strokeStyle='#b0aac4'; g.lineWidth=Math.max(1,6*p); for(const s2 of [-1,1]){ g.beginPath(); g.moveTo(cx+s2*120*p,y+2); g.quadraticCurveTo(cx+s2*120*p+ch*w*0.2,y-10*p,cx+ch*w*0.5+s2*60*p,y-2); g.stroke(); } }
function drawMinaCart0(){ const m=mina, x=W/2+m.lean*110, y=MINA_GY+6-m.y*112+(m.y>0?0:Math.abs(Math.sin(m.bob))*-5), rot=m.lean*0.2+(m.dead>0&&!(m.fall>0)?(0.9-m.dead)*1.4:0);
  if(!(m.fall>0)){ g.fillStyle='rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(x,MINA_GY+10,150*(1-clamp(m.y/3,0,0.5)),20,0,0,7); g.fill(); }
  for(const p of m.parts){ g.globalAlpha=clamp(p.life*3,0,1); g.fillStyle=p.c; g.beginPath(); g.arc(x+p.x,MINA_GY+p.y,p.s,0,7); g.fill(); } g.globalAlpha=1;
  if(m.inv>0 && Math.floor(gt*18)%2===0 && m.dead<=0) return;
  g.save(); g.translate(x,y); g.rotate(rot);
  if(ok(IMG.mina_cart)){ // arte pintado completo (Nilo dentro, visto desde atrás)
    spr(IMG.mina_cart,0,8,m.duck>0.5?250:300); g.restore(); return; }
  // Nilo asomando (más abajo si se agacha)
  const ny=-150+m.duck*74; g.save(); g.beginPath(); g.rect(-220,-420,440,420-30); g.clip();   /* Nilo va DENTRO: nunca asoma por debajo de la caja */
  g.filter=SKINF[save.skin]||'none'; if(ok(IMG.mina_nilo)) spr(IMG.mina_nilo,6,ny+150,170,false,1,1,m.lean*0.08); g.restore();
  // caja de la vagoneta vista desde atrás
  g.lineJoin='round'; const bw=132, tw=150, bh=118;
  for(const sd of [-1,1]){ g.fillStyle='#3a3350'; g.strokeStyle='#17122a'; g.lineWidth=5; g.beginPath(); g.ellipse(sd*(bw-14),-12,17,30,0,0,7); g.fill(); g.stroke(); g.strokeStyle='#8f8aa6'; g.lineWidth=3; g.beginPath(); g.ellipse(sd*(bw-14),-12,9,20,0,0,7); g.stroke(); }
  const wood=g.createLinearGradient(0,-bh-24,0,-10); wood.addColorStop(0,'#b98250'); wood.addColorStop(1,'#70431f'); g.fillStyle=wood; g.strokeStyle='#22140c'; g.lineWidth=6; g.beginPath(); g.moveTo(-tw,-bh-24); g.lineTo(tw,-bh-24); g.lineTo(bw,-14); g.lineTo(-bw,-14); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle='#4f2e14'; g.lineWidth=3; for(let i=1;i<4;i++){ const yy=-bh-24+i*(bh+10)/4; const k=i/4, hw=lerp(tw,bw,k); g.beginPath(); g.moveTo(-hw+6,yy); g.lineTo(hw-6,yy); g.stroke(); }
  g.strokeStyle='#d9a86a66'; g.lineWidth=3; g.beginPath(); g.moveTo(-tw+16,-bh-10); g.lineTo(tw-40,-bh-10); g.stroke();
  // herrajes
  const iron=(x1,y1,x2,y2,wd)=>{ g.strokeStyle='#17122a'; g.lineWidth=wd+5; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.strokeStyle='#6f6a86'; g.lineWidth=wd; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.strokeStyle='#b8b3cf88'; g.lineWidth=2; g.beginPath(); g.moveTo(x1-2,y1+1); g.lineTo(x2-2,y2+1); g.stroke(); };
  iron(-tw-4,-bh-24,tw+4,-bh-24,12); iron(-bw-2,-14,bw+2,-14,10); iron(-tw*0.5,-bh-24,-bw*0.5,-14,9); iron(tw*0.5,-bh-24,bw*0.5,-14,9);
  g.fillStyle='#b8b3cf'; for(const sx of [-0.5,0.5]) for(const k of [0.15,0.5,0.85]){ g.beginPath(); g.arc(lerp(tw,bw,k)*sx,lerp(-bh-24,-14,k),3.2,0,7); g.fill(); }
  // farol a un lado
  { const lx=tw+18, ly=-bh+6+Math.sin(gt*7)*3; const gl=g.createRadialGradient(lx,ly,2,lx,ly,60); gl.addColorStop(0,'rgba(255,214,120,0.7)'); gl.addColorStop(1,'rgba(255,214,120,0)'); g.fillStyle=gl; g.beginPath(); g.arc(lx,ly,60,0,7); g.fill(); g.strokeStyle='#17122a'; g.lineWidth=4; g.beginPath(); g.moveTo(tw,-bh-20); g.lineTo(lx,ly-16); g.stroke(); g.fillStyle='#3a3350'; rr(lx-11,ly-16,22,30,5); g.fill(); g.stroke(); g.fillStyle='#FFE08A'; g.beginPath(); g.arc(lx,ly,7,0,7); g.fill(); }
  g.restore(); }

// ---- enganche con la Gruta: la roca tapa el tramo y la boca de la mina te mete en la vagoneta ----
{ const _mk2=makeGruta; makeGruta=function(){ const lv=_mk2(), G=600, X0=3190, X1=5870;
  if(lv.cart){ lv.cart.x0=-9999; lv.cart.x1=-9990; } lv.sw=[]; const inR=o=>o.x>X0-40 && o.x<X1+20;
  const before=lv.gems.length; lv.gems=lv.gems.filter(o=>!inR(o)); lv.hazards=lv.hazards.filter(o=>!inR(o)); lv.lights=lv.lights.filter(o=>!inR(o)); lv.signs=lv.signs.filter(o=>!(o.x>2990&&o.x<3100));
  lv.solids.push({x:X0,y:20,w:X1-X0,h:G-20+4,kind:'block'}); lv.solids.push({x:X0-700,y:G,w:X1-X0+1400,h:1700});
  lv.signs.push({x:2990,y:G,txt:'La mina: sube a la vagoneta'}); lv.lights.push({x:3080,y:430,r:190,on:true,t:0}); lv.lights.push({x:5990,y:430,r:190,on:true,t:0});
  lv.totalGems=(lv.totalGems||0)-(before-lv.gems.length)+MINA_GEMS;
  const pt=lv.tick; lv.tick=(dt,pb,pc)=>{ if(pt) pt(dt,pb,pc); if(!lv.minaDone && P.x>3118 && P.x<3600 && scene==='play') startMina(); };
  const df=lv.drawFront; lv.drawFront=()=>{ if(df) df(); const gy=G-cam.y; for(const [mx,dir] of [[X0,1],[X1,-1]]){ const x=mx-cam.x; if(x<-400||x>W+400) continue; const mw=120, mh=230, ox=x+dir*(mw-8);
      g.fillStyle='#05030c'; g.strokeStyle='#120c26'; g.lineWidth=7; g.beginPath(); g.moveTo(ox-mw,gy); g.lineTo(ox-mw,gy-mh*0.6); g.quadraticCurveTo(ox-mw,gy-mh,ox,gy-mh); g.quadraticCurveTo(ox+mw,gy-mh,ox+mw,gy-mh*0.6); g.lineTo(ox+mw,gy); g.closePath(); g.fill(); g.stroke();
      const gl=g.createRadialGradient(ox,gy-90,4,ox,gy-90,150); gl.addColorStop(0,'rgba(255,214,120,0.35)'); gl.addColorStop(1,'rgba(255,214,120,0)'); g.fillStyle=gl; g.beginPath(); g.arc(ox,gy-90,150,0,7); g.fill();
      minaFrameWood(ox-mw,gy,ox-mw,gy-mh*0.82,24); minaFrameWood(ox+mw,gy,ox+mw,gy-mh*0.82,24); minaFrameWood(ox-mw-12,gy-mh*0.86,ox+mw+12,gy-mh*0.86,26);
      const ri=IMG.gruta_rail; if(ok(ri)){ const rh=30, rw=rh*ri.naturalWidth/ri.naturalHeight*0.9; for(let k=-2;k<2;k++) g.drawImage(ri,ox+k*rw-(dir>0?60:0),gy-rh+12,rw+3,rh); }
      if(!(dir>0 && scene==='mina')) spr(IMG.gruta_cart,ox-dir*30,gy+10,92,dir<0); } }; return lv; }; }
function minaUpdateHook(dt){ if(scene==='mina'){ if(!mina){ scene='play'; return false; } updateMina(dt); return true; } return false; }
function minaRenderHook(){ if(scene==='mina' && mina){ drawMina(); return true; } return false; }
window.__mina={get m(){return mina;}, startMina, MINA_COURSE, MINA_LEN};

/* Caída al foso: toda la vista se hunde (el túnel sube y se queda atrás), el vagón se inclina hacia delante y la pantalla se va a negro.
   Al volver, se abre desde negro ya al otro lado del foso. */
function minaFallK(){ const m=mina; return m && m.fall>0 ? clamp(1-m.fall/0.85,0,1) : 0; }
function minaFallOff(){ const k=minaFallK(); return k*k*560; }
function minaDark(){ const m=mina; if(!m) return 0; if(m.fall>0){ const k=minaFallK(); return clamp(k*k*1.25,0,1); } return m.rise>0?clamp(m.rise/0.5,0,1):0; }
function drawMinaCart(){ const m=mina; if(!(m.fall>0)) return drawMinaCart0();
  const k=minaFallK(), x=W/2+m.lean*110, cy=MINA_GY-60; const inv=m.inv; m.inv=0; g.save(); g.translate(0,minaFallOff()*0.78); g.translate(x,cy); g.rotate(0.38*k); g.translate(-x,-cy); drawMinaCart0(); g.restore(); m.inv=inv; }
/* Roca pintada en el túnel: la imagen del bloque de la Gruta, cortada en tiras para seguir la perspectiva. */
function minaTexV(im,xa,ta,ba,xb,tb,bb,ua,ub){ const iw=im.naturalWidth, ih=im.naturalHeight, n=Math.max(1,Math.min(28,Math.ceil(Math.abs(xb-xa)/8))), sw=Math.abs(xb-xa)/n;
  for(let i=0;i<n;i++){ const t=(i+0.5)/n, x=lerp(xa,xb,i/n), x2=lerp(xa,xb,(i+1)/n), top=lerp(ta,tb,t), bot=lerp(ba,bb,t); let u=lerp(ua,ub,t)%1; if(u<0) u+=1; g.drawImage(im,Math.min(iw-2,u*iw),0,2,ih,Math.min(x,x2)-0.5,top,sw+1,bot-top); } }
function minaTexH(im,ca,wa,ya,cb,wb,yb,ua,ub){ const iw=im.naturalWidth, ih=im.naturalHeight, n=Math.max(1,Math.min(28,Math.ceil(Math.abs(yb-ya)/7))), sh=Math.abs(yb-ya)/n;
  for(let i=0;i<n;i++){ const t=(i+0.5)/n, y=lerp(ya,yb,i/n), y2=lerp(ya,yb,(i+1)/n), c=lerp(ca,cb,t), w=lerp(wa,wb,t); let u=lerp(ua,ub,t)%1; if(u<0) u+=1; g.drawImage(im,0,Math.min(ih-2,u*ih),iw,2,c-w,Math.min(y,y2)-0.5,w*2,sh+1); } }
