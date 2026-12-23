// Chispitas enjauladas: 3 por mundo, muy escondidas. Se liberan de un golpe (giro X, rodar R o culetazo).
// Con las 3 de un mundo, Nilo baila. Se guardan en save.cages[mundo] = [0/1, 0/1, 0/1].
loadImgs(['jaula','jaula_rota','chispita0','chispita1','chispita2']);
// [x, y del suelo donde se apoya]; el robot tools/t_cages comprueba que ninguna queda dentro de un bloque
const CAGES = {
  bosque:  [[2620,600],[4440,130],[7030,480]],
  lago:    [[1680,260],[3690,-80],[5774,470]],
  volcan:  [[-330,600],[2540,50],[2670,-1150]],
  cumbre:  [[1500,150],[3820,120],[4918,440]],
  gruta:   [[1860,410],[5950,600],[6112,380]],
  castillo:[[4690,240],[5030,600],[9330,600]]
};
const CAGE_W=62, CAGE_H=80;
const CAGE_HELP=['¡Socorro!','¡Aquí, aquí!','¡Sácame!','¡Pío, pío!','¡Nilo!'];
function cagesOf(w){ const S=save.cages||(save.cages={}); return S[w]||(S[w]=[0,0,0]); }
function cagesCount(w){ return cagesOf(w).reduce((a,b)=>a+(b?1:0),0); }
function placeCages(){ L.cages=[]; L.freed=[]; const C=CAGES[L.world]; if(!C) return; const got=cagesOf(L.world);
  C.forEach((c,i)=>L.cages.push({i,x:c[0],y:c[1]-CAGE_H,w:CAGE_W,h:CAGE_H,open:!!got[i],t:i*1.3,shake:0,pop:0}));
  if(L.world==='gruta' && L.cages[1]){ L.cages[1].inMine=true; L.cages[1].x=-99999; }   /* esta jaula va dentro del trayecto de la mina (mina.js) */ }
function freeCage(c){ c.open=true; c.pop=1; cagesOf(L.world)[c.i]=1; const n=cagesCount(L.world); run.cagesNew=(run.cagesNew||0)+1;
  run.gems+=0; save.wallet=(save.wallet||0)+10; persist();
  Sfx.play('crate'); Sfx.play('card'); addShake(8); const cx=c.x+c.w/2, cy=c.y+c.h/2; burst(cx,cy,22,'#FFF3A6',320,0.7,5,500); burst(cx,cy,10,'#8a6a4a',260,0.6,5,900);
  floatText(cx,c.y-34,'¡Chispita libre!  '+n+' de 3',C.sun); floatText(cx,c.y-8,'+10 gemas','#9fe6ff');
  L.freed.push({k:c.i,x:cx,y:cy,vx:0,vy:-260,t:0,ph:Math.random()*6});
  if(n>=3){ P.danceWait=true; run.cagesAll=true; Sfx.play('win'); save.wallet+=30; persist(); } }
/* El baile espera a que Nilo esté a salvo: nunca en una persecución, una pelea, con la lava subiendo o con un bicho cerca */
function danceSafe(){ if(!P.onGround || P.inv>0 || P.swim) return false; if(L.chase && (L.chase.active || L.chase.restart>0)) return false; if(L.chase && L.chase.roll && Math.abs((L.chase.x||-1e9)-P.x)<1000) return false; if(L.boss && L.boss.state!=='sleep' && !L.boss.dead) return false; if(L.rise && L.rise.active) return false; if(L.wall && L.wall.on) return false; const px=P.x+P.w/2; for(const e of L.enemies||[]) if(e.alive && Math.abs(e.x+e.w/2-px)<360 && Math.abs(e.y-P.y)<260) return false; for(const z of L.hazards||[]) if(Math.abs(z.x+z.w/2-px)<z.w/2+200 && Math.abs(z.y-P.y)<360) return false; if(typeof L.momias!=='undefined' && L.momias && L.momias.some && L.momias.some(m=>Math.abs(m.x-px)<700)) return false; return true; }
function updateCages(dt){ if(!L.cages) return; const pcx=P.x+P.w/2, pcy=P.y+P.h/2;
  for(const c of L.cages){ c.t+=dt; if(c.pop>0) c.pop=Math.max(0,c.pop-dt*2.4); if(c.shake>0) c.shake-=dt; if(c.open) continue;
    const d=Math.hypot(c.x+c.w/2-pcx,c.y+c.h/2-pcy); c.near=d<300; if(c.near && !c.said){ c.said=true; c.cry=2.4; c.line=CAGE_HELP[(c.i+Math.floor(gt))%CAGE_HELP.length]; Sfx.play('select'); } if(!c.near && d>520) c.said=false; if(c.cry>0) c.cry-=dt;
    const hit=P.x<c.x+c.w+16 && P.x+P.w>c.x-16 && P.y<c.y+c.h+12 && P.y+P.h>c.y-16;
    if(hit && (P.spin>0 || P.rolling>0 || P.pound)){ freeCage(c); if(P.pound){ P.vy=-520; P.pound=false; } }
    else if(hit && c.shake<=0 && Math.abs(P.vx)>60){ c.shake=0.35; } }
  // las chispitas libres siguen a Nilo en fila, revoloteando
  L.freed.forEach((f,i)=>{ f.t+=dt; const tx=pcx-P.face*(46+i*34), ty=P.y-26-i*10+Math.sin(gt*4+f.ph)*10; const k=Math.min(1,dt*(f.t<0.5?2:4.2)); if(f.t<0.35){ f.y+=f.vy*dt; f.vy+=600*dt; } else { f.x=lerp(f.x,tx,k); f.y=lerp(f.y,ty,k); }
    if(Math.random()<dt*7) parts.push({x:f.x,y:f.y+8,vx:rnd(-20,20),vy:rnd(10,50),life:0.5,max:0.5,color:['#FFF3A6','#FFC1D6','#BFE9FF'][f.k%3],size:rnd(2,4),grav:0}); });
  if(P.danceWait && scene==='play' && danceSafe()){ P.danceWait=false; P.dance=6.0; P.danceMus=true; Sfx.music('dance'); banner={title:'¡Las tres chispitas!',sub:'Nilo no puede evitarlo: ¡a bailar!',t:3}; }
  if(P.danceMus && P.dance<=0.05){ P.danceMus=false; if(scene==='play') Sfx.music(L.music||'forest'); }
  if(P.dance>0){ P.dance-=dt; P.vx=0; keys.left=keys.right=false; if(Math.random()<dt*14) burst(pcx+rnd(-60,60),P.y-rnd(0,60),1,['#FFC93C','#5BD6A0','#FF7A7E','#6CC4FF','#C9A2FF'][Math.floor(Math.random()*5)],160,0.8,5,300); } }
function drawCages(){ if(!L.cages) return;
  for(const c of L.cages){ const x=c.x+c.w/2-cam.x, y=c.y+c.h-cam.y; if(x<-140||x>W+140||y<-140||y>H+200) continue;
    const im=c.open?IMG.jaula_rota:IMG.jaula, hh=CAGE_H+14, sh=c.shake>0?Math.sin(gt*60)*3*(c.shake/0.35):0, sq=1+c.pop*0.25;
    g.save(); g.fillStyle='rgba(20,14,10,0.30)'; g.beginPath(); g.ellipse(x,y+1,c.w*0.52,7,0,0,7); g.fill(); g.restore();
    if(!c.open){ const ci=IMG['chispita'+(c.i%3)]; const gl=g.createRadialGradient(x,y-40,2,x,y-40,46); gl.addColorStop(0,'rgba(255,246,190,'+(0.55+0.2*Math.sin(gt*5+c.t)).toFixed(2)+')'); gl.addColorStop(1,'rgba(255,246,190,0)'); g.save(); g.globalCompositeOperation='lighter'; g.fillStyle=gl; g.beginPath(); g.arc(x,y-40,46,0,7); g.fill(); g.restore();
      if(ok(ci)) spr(ci,x+sh*0.5+Math.sin(gt*7+c.t)*2.5,y-14+Math.abs(Math.sin(gt*6+c.t))*-5,40,Math.sin(gt*1.7+c.t)<0); }
    if(ok(im)) spr(im,x+sh+(c.open?8:0),y+3,hh,false,sq,2-sq); else { g.strokeStyle='#3b3b44'; g.lineWidth=4; rr(x-c.w/2,y-c.h,c.w,c.h,14); g.stroke(); }
    if(!c.open && c.cry>0){ g.globalAlpha=clamp(c.cry*2,0,1); g.font=`800 15px ${FONT_B}`; const tw=g.measureText(c.line).width+24, by=y-hh-26; g.fillStyle=C.cream; rr(x-tw/2,by-15,tw,30,15); g.fill(); g.beginPath(); g.moveTo(x-7,by+14); g.lineTo(x+7,by+14); g.lineTo(x,by+23); g.fill(); text(c.line,x,by,15,C.ink,'center'); g.globalAlpha=1; }
    if(!c.open && c.near && Math.abs(c.x+c.w/2-(P.x+P.w/2))<110 && Math.abs(c.y+c.h-(P.y+P.h))<130) L._hint=[x,y-hh-(c.cry>0?64:22),isTouch?'¡Golpea la jaula!':'X o R  ·  ¡Rompe la jaula!']; }
  for(const f of L.freed){ const ci=IMG['chispita'+(f.k%3)]; if(ok(ci)){ const x=f.x-cam.x, y=f.y-cam.y; const gl=g.createRadialGradient(x,y,2,x,y,30); gl.addColorStop(0,'rgba(255,246,200,0.55)'); gl.addColorStop(1,'rgba(255,246,200,0)'); g.save(); g.globalCompositeOperation='lighter'; g.fillStyle=gl; g.beginPath(); g.arc(x,y,30,0,7); g.fill(); g.restore(); spr(ci,x,y+18,36,P.face<0,1,1,Math.sin(gt*6+f.ph)*0.12); } } }
function drawCageHUD(x,y){ if(!L.cages||!L.cages.length) return; for(let i=0;i<3;i++){ const got=cagesOf(L.world)[i], ci=IMG['chispita'+i]; g.save(); if(!got){ g.globalAlpha=0.5; g.filter='grayscale(1) brightness(0.55)'; } if(ok(ci)) spr(ci,x+i*30,y+26+(got?Math.sin(gt*4+i)*1.5:0),26); g.restore(); } }
window.__cages={CAGES, freeCage};
/* Durante el baile Nilo no manda, así que nada puede hacerle daño. */
{ const hp=hurtPlayer; hurtPlayer=function(fromX,cause){ if(P.dance>0) return; return hp.apply(this,arguments); }; }
