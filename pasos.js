// Pasos de gatear: una palanca levanta una reja baja y deja entrar agachado a una cámara escondida con gemas.
// Tabla por mundo: [x de la entrada, y del suelo]. La cámara queda a la derecha de la entrada.
const PASOS={ volcan:[[2760,600]] };   /* tercer valor: dónde va la palanca respecto a la reja (por defecto -190). En el Volcán a -190 la tapaba una repisa */
const PASO={gap:46, top:132, lowW:200, chW:200};
function placePasos(){ const T=L&&PASOS[L.world]; L.pasos=[]; if(!T||!L.solids) return; let extra=0;
  T.forEach((d,i)=>{ const x=d[0], G=d[1], mk=(bx,by,bw,bh,e)=>{ const o=Object.assign({x:bx,y:by,w:bw,h:bh,kind:'block'},e); L.solids.push(o); return o; };
    mk(x+PASO.lowW+PASO.chW+40,G-66,70,66);                       /* escalón para pasar por encima viniendo de vuelta; la entrada queda libre */
    mk(x,G-PASO.top,PASO.lowW,PASO.top-PASO.gap); mk(x+PASO.lowW,G-PASO.top,PASO.chW,32); mk(x+PASO.lowW+PASO.chW,G-PASO.top,40,PASO.top);
    const gate=mk(x+6,G-PASO.gap,18,PASO.gap,{nodraw:true,kind:undefined,paso:true});
    for(let k=0;k<4;k++){ L.gems.push({x:x+34+k*44,y:G-20,got:false,t:k}); extra++; }
    for(let k=0;k<4;k++){ L.gems.push({x:x+PASO.lowW+34+(k%2)*44,y:G-34-Math.floor(k/2)*36,got:false,t:k}); extra++; }
    L.secretZones.push({x:x+PASO.lowW+20,y:G-100,w:PASO.chW-40,h:100,id:'paso'+i});
    const hc=hidChestAdd(x+PASO.lowW+PASO.chW-74,G,'paso'+i); hc.hide=true;   /* el cofre no existe hasta tirar de la palanca */
    L.pasos.push({x,G,gate,hc,lever:{x:x+(d[2]||-190),on:false,near:false},open:0}); });
  L.totalGems=(L.totalGems||0)+extra; }
function updatePasos(dt){ if(!L||!L.pasos) return; const px=P.x+P.w/2;
  for(const p of L.pasos){ const lv=p.lever; lv.near=Math.abs(px-lv.x)<60 && Math.abs((P.y+P.h)-p.G)<60;
    if(lv.near && !lv.on && pressed.act){ lv.on=true; if(p.hc){ p.hc.hide=false; burst(p.hc.x+32,p.hc.y+20,18,'#FFD86B',240,0.6,4,300); } Sfx.play('open'); addShake(3); banner={title:'¡La reja se levanta!',sub:'Agáchate (↓) y entra gateando',t:3.2}; }
    if(lv.on && p.open<1){ p.open=Math.min(1,p.open+dt*1.6); if(p.open>=1){ const i=L.solids.indexOf(p.gate); if(i>=0) L.solids.splice(i,1); } } } }
function drawPasos(){ if(!L||!L.pasos) return;
  for(const p of L.pasos){ const x=p.x-cam.x, gy=p.G-cam.y; if(x<-400||x>W+700) continue;
    /* hueco oscuro del túnel y de la cámara, por detrás */
    g.fillStyle='rgba(10,8,16,0.72)'; g.fillRect(x,gy-PASO.gap,PASO.lowW,PASO.gap); g.fillRect(x+PASO.lowW,gy-100,PASO.chW,100);
    const gl=g.createRadialGradient(x+PASO.lowW+PASO.chW/2,gy-40,4,x+PASO.lowW+PASO.chW/2,gy-40,120); gl.addColorStop(0,'rgba(255,214,120,0.30)'); gl.addColorStop(1,'rgba(255,214,120,0)'); g.fillStyle=gl; g.fillRect(x+PASO.lowW,gy-100,PASO.chW,100);
    /* reja: sube al tirar de la palanca */
    { const up=p.open*PASO.gap, im=IMG.c2_gate; g.save(); g.beginPath(); g.rect(x-2,gy-PASO.gap,34,PASO.gap); g.clip(); if(ok(im)) g.drawImage(im,x+1,gy-PASO.gap-up-40,28,PASO.gap+40); else { g.strokeStyle='#23252e'; g.lineWidth=4; for(let k=0;k<4;k++){ g.beginPath(); g.moveTo(x+4+k*7,gy-PASO.gap-up); g.lineTo(x+4+k*7,gy-up); g.stroke(); } } g.restore(); }
} }
function drawPasosLever(){ if(!L||!L.pasos) return;
  for(const p of L.pasos){ const x=p.x-cam.x, gy=p.G-cam.y; if(x<-400||x>W+700) continue;
    /* palanca */
    { const lv=p.lever, lx=lv.x-cam.x, a=lv.on?0.8:-0.8; if(ok(IMG.c3_lever)){ const im=IMG.c3_lever, h=92, w=h*im.naturalWidth/im.naturalHeight; g.save(); g.translate(lx,gy+6); if(lv.on) g.scale(-1,1); g.drawImage(im,-w/2,-h,w,h); g.restore(); } else { if(ok(IMG.c2_lever)){ g.save(); g.translate(lx,gy-22); g.rotate(a); g.drawImage(IMG.c2_lever,-11.5,-86,23,92); g.restore(); } if(ok(IMG.c2_base)) g.drawImage(IMG.c2_base,lx-36,gy-60,72,64); }
      if(lv.near && !lv.on) PASO_H.push([lx,gy-128,'Tecla E: tirar de la palanca']); else if(!lv.on && Math.abs((P.x+P.w/2)-p.x)<70 && Math.abs(P.y+P.h-p.G)<40) PASO_H.push([x+10,gy-150,'Reja cerrada: busca una palanca cerca']); else if(lv.on && p.open>=1 && Math.abs((P.x+P.w/2)-(p.x-30))<90 && !P.tun) PASO_H.push([x+20,gy-190,'Mantén ↓ y camina para gatear por el hueco']); }  } }
/* Cofre del tesoro de las zonas escondidas (pasos y bajos): el premio de llegar al fondo. */
const HID_PREMIO=40;
function hidChestAdd(x,fy,id){ const c={x,y:fy-52,w:64,h:52,fy,id,open:false,t:0}; (L.hidChests=L.hidChests||[]).push(c); return c; }
function hidChestUpdate(dt){ if(!L||!L.hidChests||scene!=='play') return; const pb={x:P.x,y:P.y,w:P.w,h:P.h};
  for(const c of L.hidChests){ c.t+=dt; if(c.hide||c.open||!ov(pb,c)) continue; c.open=true; c.t=0; const key=(L.world||L.id)+'_cofre_'+c.id, had=!!(save.secrets&&save.secrets[key]), n=had?10:HID_PREMIO; (save.secrets=save.secrets||{})[key]=true; run.bonus=(run.bonus||0)+n; run.gemPulse=1; run.secret=true; persist();
    const cx=c.x+c.w/2; Sfx.play('open'); Sfx.play('win'); addShake(6); flash=0.2; burst(cx,c.y,30,'#FFD86B',340,0.7,5,500); floatText(cx,c.y-40,'+'+n+' gemas',C.sun);
    if(!had) banner={title:'¡TESORO ESCONDIDO!',sub:'El cofre del túnel guardaba '+n+' gemas',t:3}; } }
function hidChestDraw(){ if(!L||!L.hidChests) return; for(const c of L.hidChests){ const cx=c.x+c.w/2-cam.x, fy=c.fy-cam.y; if(c.hide||cx<-100||cx>W+100) continue; const im=c.open&&ok(IMG.chest_open)?IMG.chest_open:IMG.chest;
    const gl=g.createRadialGradient(cx,fy-30,4,cx,fy-30,90); gl.addColorStop(0,'rgba(255,216,107,0.38)'); gl.addColorStop(1,'rgba(255,216,107,0)'); g.fillStyle=gl; g.fillRect(cx-90,fy-110,180,120);
    spr(im,cx,fy+4,c.open?78:66,false,1,1+(c.open?0:Math.sin(gt*3)*0.02)); if(!c.open){ for(let i=0;i<3;i++){ const t=(gt*0.8+i/3)%1; g.globalAlpha=1-t; drawStar(cx+Math.sin(i*2.1+gt)*28,fy-56-t*40,4); } g.globalAlpha=1; } } }
const PASO_H=[];
{ const sl=startLevel, uw=updateWorld, deb=drawExtrasBack, df=drawExtrasFront;
  startLevel=function(id){ sl(id); if(L) L.hidChests=[]; placePasos(); };
  updateWorld=function(dt){ uw(dt); updatePasos(dt); hidChestUpdate(dt); };
  drawExtrasBack=function(){ deb(); drawPasos(); hidChestDraw(); };
  drawExtrasFront=function(){ df(); drawPasosLever(); for(const h of PASO_H) hint(h[0],h[1],h[2]); PASO_H.length=0;
    /* aguante de la capa: barrita sobre Nilo mientras planea */
    if(P.gliding && P.glideMax && !(L.bar&&L.bar.on)){ const k=clamp(1-(P.glideT||0)/P.glideMax,0,1), x=P.x+P.w/2-cam.x, y=P.y-cam.y-64; g.fillStyle='#23252ecc'; rr(x-32,y,64,10,5); g.fill(); g.fillStyle=k>0.35?'#7BD88F':'#FF7A5A'; rr(x-30,y+2,60*k,6,3); g.fill(); } }; }
