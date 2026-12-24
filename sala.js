"use strict";
// ============================================================
//  SALA DE LOS ORBES y ESCALERA DE NUBES (antes del Castillo Gris)
//  Cinco guardianes de piedra duermen en la sala. Cada uno despierta
//  al recibir su orbe; con los cinco despiertos se abre la puerta y
//  se sube por las nubes hasta el castillo.
// ============================================================
loadImgs(['knight_off','knight_on','sala_door','sala_door_open']); loadImgs(['sala_bg'],'jpg');
const SALA_KEYS=['bosque','lago','volcan','cumbre','gruta'], SALA_COLS=['#7BD66A','#5BC8F5','#FF9F43','#DDF3FF','#B48CFF'];
const SALA_GX=[340,650,930,1630,1910], SALA_DX=2225, SALA_W=2560, SALA_FY=596;
const SALA_SOCK=[[0.276,0.303],[0.366,0.223],[0.497,0.198],[0.629,0.223],[0.718,0.303]];
let sala=null;
function salaHas(i){ return !!window.NILO_PRUEBA || !!save.orbs[SALA_KEYS[i]]; }
function salaAwake(i){ return !!(save.knights && save.knights[SALA_KEYS[i]]); }
function salaAll(){ return SALA_KEYS.every((k,i)=>salaAwake(i)); }
function startSala(phase){ save.knights=save.knights||{};
  sala={phase:phase||'hall', t:0, parts:[], g:SALA_KEYS.map((k,i)=>({st:salaAwake(i)?2:0,t:9,said:0})), door:salaAll()?1:0, doorT:0, msg:null, shake:0, flash:0.6, clouds:null, orbit:0, fade:0};
  scene='sala'; parts=[]; floaters=[]; Sfx.music('hub'); P.reset(170,SALA_FY-P.h); P.face=1; cam.x=0; cam.y=0; salaZero();
  if(sala.phase==='nubes') salaClouds(); }
function salaZero(){ P.swim=false; P.gliding=false; P.pound=false; P.spin=0; P.flipT=0; P.fireT=0; P.charge=0; P.inv=0; P.cartOn=false; }
function salaCanFly(){ return !!(save.ended || save.cloudsDone); }
function salaSay(t,x,col){ sala.msg={t,x,life:t.length>60?5.2:3.4,col:col||'#FFF6DE'}; sala.msg.max=sala.msg.life; }
function salaBurst(x,y,n,col,spd){ for(let i=0;i<n;i++){ const a=Math.random()*6.283, s=(spd||260)*(0.3+Math.random()*0.7); sala.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,life:0.9,max:0.9,col,s:3+Math.random()*5}); } }
function salaMove(dt,jumpV){ const dir=(keys.right?1:0)-(keys.left?1:0); P.crouch=!!(keys.down && P.onGround && !(P.rolling>0)); P.vx=lerp(P.vx,dir*(P.crouch?110:340),Math.min(1,dt*11)); if(dir && !(P.rolling>0)) P.face=dir;
  P.rollCd=Math.max(0,(P.rollCd||0)-dt); if(pressed.roll && !(P.rolling>0) && P.rollCd<=0){ P.rolling=PHYS.rollT; Sfx.play('roll'); }
  if(P.rolling>0){ P.rolling-=dt; P.vx=P.face*PHYS.roll*(0.6+0.4*Math.max(0,P.rolling)/PHYS.rollT); if(P.rolling<=0){ P.rolling=0; P.rollCd=PHYS.rollCd; } if(sala && Math.random()<0.5) sala.parts.push({x:P.x+P.w/2-P.face*20,y:P.y+P.h-10,vx:-P.face*60,vy:-20,life:0.25,max:0.25,col:'#ffffff',s:4}); }
  P.x+=P.vx*dt;
  P.vy=Math.min(1500,P.vy+2300*dt); const flip=Math.max(0,(P.flipT||0)-dt); let glide=false;
  if(P.onGround){ P.djUsed=false; P.glideT=0; }
  if((pressed.jump) && P.onGround){ P.vy=-(jumpV||780); P.onGround=false; Sfx.play('jump'); }
  else if(pressed.jump && !P.onGround && save.up.dj && !P.djUsed){ P.djUsed=true; { const dv=-(jumpV||780)*[0.86,0.62,0.75,0.86][upLv('dj')]; P.vy=P.vy<dv+200? P.vy-420 : dv; } Sfx.play('jump'); burst(P.x+P.w/2,P.y+P.h,10,'#BFF3FF',180); salaZero(); P.flipT=0.42; P.anim=(P.anim||0)+dt; return; }
  if(P.vy>=0||P.onGround) P.spring=false; if(!keys.jump && P.vy<-260 && !P.spring) P.vy=-260;
  { const cl=upLv('cape'), sup=cl>0, cap=[170,150,135,120][cl], maxT=[0.9,1.9,2.9,4][cl]; if(pw('glide') && !P.onGround && keys.jump && P.vy>=cap && (P.glideT||0)<maxT){ P.glideT=(P.glideT||0)+dt; P.vy=cap; glide=true; P.capeSup=sup; } }
  P.anim=(P.anim||0)+dt; P.runPh=(P.runPh||0)+dt*Math.min(16,5+Math.abs(P.vx)*0.032); salaZero(); P.flipT=flip; P.gliding=glide; }

function updateSala(dt){ const s=sala; s.t+=dt; /* las estatuas dormidas roncan: suena la más cercana, más flojo cuanto más lejos (Jero, 23/12) */ { s.zz=(s.zz||1.2)-dt; if(s.zz<=0){ const px=P.x+P.w/2; let d=1e9; s.g.forEach((k,i)=>{ if(k.st===0) d=Math.min(d,Math.abs(px-SALA_GX[i])); }); if(d<520){ s.zn=!s.zn; Sfx.rec(s.zn?'golem_ronca':'golem_ronca2',0.25+0.75*(1-d/520)); } s.zz=3.4; } } if(s.flash>0) s.flash-=dt; if(s.shake>0) s.shake=Math.max(0,s.shake-dt*24); if(s.msg){ s.msg.life-=dt; if(s.msg.life<=0) s.msg=null; }
  for(const p of s.parts){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=300*dt; p.life-=dt; } s.parts=s.parts.filter(p=>p.life>0); parts.length=0;
  if(pressed.pause && sala.phase==='nubes'){ startSala('hall'); P.reset(SALA_DX-P.w/2,SALA_FY-P.h); cam.x=clamp(SALA_DX-W/2,0,Math.max(0,(typeof SALA_W!=='undefined'?SALA_W:W)-W)); sala.flash=0; Sfx.play('check'); return; }   /* de las nubes se vuelve con los guardianes, no al mercado */
  if(pressed.pause){ sala=null; if(typeof startMercado==='function') startMercado('arch'); else { startLevel('hub'); P.x=GATE.x-P.w/2; } return; }
  if(s.fade>0){ s.fade+=dt; if(s.fly){ P.y-=(260+900*s.fade)*dt; P.gliding=true; P.onGround=false; if(Math.random()<0.6) s.parts.push({x:P.x+P.w/2+(Math.random()-0.5)*30,y:P.y+P.h,vx:(Math.random()-0.5)*60,vy:120,life:0.6,max:0.6,col:'#FFF3A6',s:3+Math.random()*4}); } if(s.fade>1.1){ sala=null; flash=0.6; startLevel('castillo'); } return; }
  /* Castillo en modo espejo (Jero, 23/12): con el juego acabado, Q (o G, como en los portales) ante la puerta sube volando y empieza el Castillo del revés */
  if(save.ended && typeof MIR!=='undefined' && s.phase==='hall' && s.atDoor && s.door>=1 && (pressed.album||pressed.mirror)){ MIR.world='castillo'; MIR.on=true; s.fade=0.01; s.fly=true; Sfx.play('portal'); Sfx.play('spring'); return; }
  if(salaCanFly() && pressed.act && (s.phase==='nubes' || (s.atDoor && s.door>=1))){ s.fade=0.01; s.fly=true; Sfx.play('portal'); Sfx.play('spring'); return; }
  if(s.phase==='hall') updateHall(dt); else updateNubes(dt); }

const SALA_LOST=['"Sin la Curiosidad dejé de hacerme preguntas... y me quedé de piedra."','"Sin la Imaginación ya no veía más que muros grises."','"Sin el Valor no me atreví a dar ni un paso más."','"Sin la Constancia me rendí a la primera."','"Sin el Ingenio no supe encontrar otra salida."'];
const SALA_TIPS=[['"Pregunta siempre por qué. Quien pregunta, encuentra caminos escondidos."','"Mira detrás de lo que parece una pared: a veces se rompe."'],['"Si no ves el camino, invéntalo: las nubes también son escalones."','"Las nubes doradas te lanzan alto. Las grises no aguantan mucho."'],['"Equivocarse no es perder. Rendirse, sí. ¡Salta!"','"En el castillo, lo que da miedo suele tener un truco. Míralo dos veces."'],['"Lo difícil sale a la décima. Vuelve a intentarlo."','"Cada vez que caigas empezarás un poco más cerca."'],['"Si algo no funciona, prueba de otra manera."','"El Sr. Aburrido no es malo: solo ha olvidado jugar. Enséñale tú."']];
function updateHall(dt){ const s=sala; const prevY=P.y; salaMove(dt); P.y+=P.vy*dt; if(P.y+P.h>=SALA_FY){ P.y=SALA_FY-P.h; P.vy=0; P.onGround=true; } else P.onGround=false;
  if(P.x<-30){ sala=null; if(typeof startMercado==='function') startMercado('arch'); else { startLevel('hub'); P.x=GATE.x-P.w/2; } return; } P.x=Math.min(P.x,SALA_W-70-P.w);
  cam.x=clamp(lerp(cam.x,P.x+P.w/2-W*0.42,Math.min(1,dt*6)),0,SALA_W-W); cam.y=0;
  const px=P.x+P.w/2;
  s.g.forEach((k,i)=>{ k.t+=dt; const near=Math.abs(px-SALA_GX[i])<95;
    if(k.st===0 && near){ if(salaHas(i)){ k.st=1; k.t=0; k.ox=px; k.oy=P.y; Sfx.play('portal'); }
      else if(s.t-k.said>5 || pressed.act){ k.said=s.t; salaSay(SALA_LOST[i]+' Búscalo en '+WORLDS[SALA_KEYS[i]].name+'.',SALA_GX[i]); Sfx.play('ko'); } }
    if(k.st===2 && near && k.t>1.6 && pressed.act){ k.tip=((k.tip===undefined?-1:k.tip)+1)%SALA_TIPS[i].length; salaSay(SALA_TIPS[i][k.tip],SALA_GX[i],SALA_COLS[i]); Sfx.play('check'); } s.nearAwake=(k.st===2&&near)?i:(s.nearAwake===i?-1:s.nearAwake);
    if(k.st===1 && k.t>=1.1){ k.st=2; k.t=0; save.knights[SALA_KEYS[i]]=true; persist(); s.shake=12; s.flash=0.35; Sfx.play('slam'); Sfx.play('win'); salaBurst(SALA_GX[i],SALA_FY-150,40,SALA_COLS[i],360);
      salaSay(`¡El guardián ${/ón$|ad$|cia$/.test(WORLDS[SALA_KEYS[i]].orb)?'de la ':'del '}${WORLDS[SALA_KEYS[i]].orb} despierta!`,SALA_GX[i],SALA_COLS[i]);
      if(salaAll()){ s.doorT=0.01; } } });
  if(s.doorT>0 && s.door<1){ s.doorT+=dt; if(s.doorT>1.3){ s.shake=Math.max(s.shake,5); s.door=Math.min(1,s.door+dt/1.6); if(Math.random()<0.5) salaBurst(SALA_DX+rnd(-120,120),SALA_FY-rnd(0,380),1,'#FFE9A6',120); if(s.door>=1){ Sfx.play('portal'); Sfx.play('check'); s.flash=0.5; salaSay('La puerta se abre. ¡A las nubes!',SALA_DX,'#FFE9A6'); } } }
  const atDoor=Math.abs(px-SALA_DX)<80; s.atDoor=atDoor;
  if(atDoor && (pressed.up||pressed.act)){ if(s.door>=1){ Sfx.play('portal'); s.flash=0.5; { s.phase='nubes'; salaClouds(); } }
    else { const n=SALA_KEYS.filter((k,i)=>!salaAwake(i)).length; salaSay(n===1?'Falta un guardián por despertar.':`Faltan ${n} guardianes por despertar.`,SALA_DX); Sfx.play('ko'); } } }

// ---------------- escalera de nubes ----------------
function salaClouds(){ const s=sala; const cl=[]; cl.push({x:640,y:640,w:1500,kind:'base'});
  let x=330, y=520, dir=1; const kinds=['n','n','mv','n','pf','n','sp','mv','n','pf','mv','n','sp','n','pf','mv','n','n'];
  kinds.forEach((k,i)=>{ cl.push({x,y,w:k==='n'?190:(k==='sp'?150:170),kind:k,ph:i*1.7,x0:x,t:0,gone:0}); const jump=k==='sp'?250:128; y-=jump; let nx=x+dir*(190+((i*53)%70)); if(nx>1060||nx<220){ dir=-dir; nx=x+dir*(190+((i*53)%70)); } x=nx; });
  s.topY=y-40; cl.push({x:640,y:s.topY,w:900,kind:'top'}); s.clouds=cl; s.gemsUp=[]; cl.forEach((c,i)=>{ if(c.kind!=='base'&&c.kind!=='top'&&i%2===0) s.gemsUp.push({x:c.x,y:c.y-70,got:false}); });
  P.reset(200,640-P.h-2); P.face=1; cam.x=0; cam.y=0; s.orbit=0; s.best=640; }
function updateNubes(dt){ const s=sala; const prevFeet=P.y+P.h; const std=s.standOn; salaMove(dt, 885); if(std && std.dx) P.x+=std.dx; P.y+=P.vy*dt; P.x=clamp(P.x,10,W-10-P.w); s.orbit+=dt;
  for(const c of s.clouds){ c.t+=dt; c.dx=0; if(c.kind==='mv'){ const nx=c.x0+Math.sin(s.t*1.1+c.ph)*120; c.dx=nx-c.x; c.x=nx; } if(c.kind==='pf'){ if(c.gone>0){ c.gone-=dt; if(c.gone<=0){ c.stood=0; } } } }
  let on=null; const feet=P.y+P.h, cx=P.x+P.w/2; if(P.vy>=0) for(const c of s.clouds){ if(c.kind==='pf' && c.gone>0) continue; if(Math.abs(cx-c.x)<c.w/2+8 && prevFeet<=c.y+12 && feet>=c.y){ on=c; break; } }
  if(on){ P.y=on.y-P.h; P.vy=0; P.onGround=true; s.standOn=on;
    if(on.kind==='sp'){ P.vy=-1120; P.pound=false; P.mega=false; P.spring=true; P.onGround=false; P.djUsed=false; P.glideT=0; s.standOn=null; on.sq=1; Sfx.play('spring'); salaBurst(on.x,on.y,10,'#ffffff',200); }
    if(on.kind==='pf'){ on.stood=(on.stood||0)+dt; if(on.stood>0.75){ on.gone=2.6; salaBurst(on.x,on.y,16,'#ffffff',220); Sfx.play('crate'); } }
  } else { P.onGround=false; s.standOn=null; }
  for(const c of s.clouds) if(c.sq>0) c.sq=Math.max(0,c.sq-dt*4);
  for(const gm of s.gemsUp){ if(!gm.got && Math.hypot(gm.x-cx,gm.y-(P.y+P.h/2))<44){ gm.got=true; save.gems=(save.gems||0)+1; persist(); Sfx.play('gem'); salaBurst(gm.x,gm.y,8,'#FFD24A',180); } }
  if(P.y>cam.y+H+140){ // caída: vuelves a la última nube firme por debajo
    const safe=s.clouds.filter(c=>(c.kind==='n'||c.kind==='base') && c.y>=s.best-10).sort((a,b)=>a.y-b.y)[0]||s.clouds[0]; P.reset(safe.kind==='base'?200:safe.x-P.w/2,safe.y-P.h-2); s.flash=0.25; Sfx.play('hurt'); }
  if(P.onGround && on && (on.kind==='n'||on.kind==='base') ) s.best=Math.min(s.best,on.y);
  cam.y=lerp(cam.y,Math.min(0,P.y-H*0.52),Math.min(1,dt*5));
  if(on && on.kind==='top' && Math.abs(cx-640)<150 && s.fade<=0){ s.fade=0.01; save.cloudsDone=true; if(typeof persist==='function') persist(); Sfx.play('portal'); Sfx.play('win'); } }

// ---------------- dibujo ----------------
function drawSala(){ const s=sala; g.save(); if(s.shake) g.translate(rnd(-s.shake,s.shake),rnd(-s.shake,s.shake)*0.6);
  if(s.phase==='hall') drawHall(); else drawNubes();
  for(const p of s.parts){ g.globalAlpha=clamp(p.life/p.max*1.4,0,1); g.fillStyle=p.col; g.beginPath(); g.arc(p.x-cam.x,p.y-cam.y,p.s,0,7); g.fill(); } g.globalAlpha=1;
  g.restore();
  // rótulo y ayuda
  const title=s.phase==='hall'?'Sala de los Orbes':'Escalera de nubes'; g.font=`800 22px ${FONT_T}`; const tw=g.measureText(title).width+56; if(ok(IMG.hud_frame)) g.drawImage(IMG.hud_frame,W/2-tw/2,14,tw,50); else { g.fillStyle='#1F1B5Cdd'; rr(W/2-tw/2,14,tw,50,18); g.fill(); } outlined(title,W/2,39,22,'#FFF6DE','#3B2416','center',6);
  const awake=SALA_KEYS.filter((k,i)=>salaAwake(i)).length; SALA_KEYS.forEach((k,i)=>{ const x=W/2-80+i*40, y=84; salaOrb(x,y,11,SALA_COLS[i],salaAwake(i)); });
  const help=s.phase==='hall'?(s.door>=1?(isTouch?'Entra por la puerta con ▲':(salaCanFly()?'↑ sube por las nubes  ·  E vuela directo al castillo  ·  '+(save.ended?'Q modo espejo  ·  ':'')+'ESC vuelve al mercado':'Entra por la puerta con ↑ o E  ·  ESC vuelve al mercado')):(awake?'Acércate a cada guardián con su orbe para despertarlo':'Cada guardián espera el orbe de un mundo')):(isTouch?'Salta de nube en nube hasta el castillo':'Salta de nube en nube con ESPACIO');
  g.font=`800 17px ${FONT_B}`; const hw=g.measureText(help).width+44; g.fillStyle='#1F1B5Ccc'; rr(W/2-hw/2,H-56,hw,38,19); g.fill(); text(help,W/2,H-37,17,'#FFF6DE','center');
  if(s.phase!=='nubes'){ const px=P.x+P.w/2; s.g.forEach((k,i)=>{ if(Math.abs(px-SALA_GX[i])<95 && (k.st===2&&k.t>1.6 || k.st===0&&!salaHas(i))) hint(SALA_GX[i]-cam.x,SALA_FY+34,k.st===2?'Tecla E: pedir consejo':'Tecla E: ¿qué le pasa?'); }); }
  if(s.msg){ const m=s.msg, a=clamp(Math.min(m.life*2,((m.max||3.4)-m.life)*5),0,1); const lines=wrapText(m.t,430,`800 19px ${FONT_B}`); const bw=Math.max(...lines.map(l=>{ g.font=`800 19px ${FONT_B}`; return g.measureText(l).width; }))+48, bh=lines.length*26+28, gxs=m.x-cam.x, want=clamp(gxs-bw/2,20,W-bw-20); m.bx=(m.bx===undefined)?want:m.bx+(want-m.bx)*0.14; const bx=m.bx, by=150, off=clamp(1-Math.max(0,Math.max(-gxs,gxs-W)-40)/160,0,1); g.globalAlpha=a*off;   /* sigue al guardián con suavidad y se apaga si él sale de pantalla */ g.fillStyle='#FFF6DE'; g.strokeStyle='#3B2416'; g.lineWidth=4; rr(bx,by,bw,bh,16); g.fill(); g.stroke(); g.strokeStyle=m.col; g.lineWidth=3; rr(bx+5,by+5,bw-10,bh-10,12); g.stroke(); { let left=Math.floor(((m.max||3.4)-m.life)*46); lines.forEach((l,k)=>{ if(left<=0) return; g.font=`800 19px ${FONT_B}`; const lw=g.measureText(l).width; text(l.slice(0,left),bx+bw/2-lw/2,by+27+k*26,19,'#3B2416','left'); left-=l.length+1; }); }
    { const tx=clamp(gxs,bx+34,bx+bw-34), tipx=tx+clamp(gxs-tx,-70,70); g.fillStyle='#FFF6DE'; g.strokeStyle='#3B2416'; g.lineWidth=4; g.lineJoin='round'; g.beginPath(); g.moveTo(tx-15,by+bh-2); g.quadraticCurveTo(tx-4+(tipx-tx)*0.3,by+bh+12,tipx,by+bh+28); g.quadraticCurveTo(tx+8+(tipx-tx)*0.3,by+bh+10,tx+15,by+bh-2); g.stroke(); g.fill(); g.fillRect(tx-13,by+bh-6,26,6); } g.globalAlpha=1; }
  if(s.flash>0){ g.fillStyle=`rgba(255,255,255,${clamp(s.flash*1.6,0,0.85)})`; g.fillRect(0,0,W,H); }
  if(s.fade>0){ g.fillStyle=`rgba(255,250,230,${clamp(s.fade,0,1)})`; g.fillRect(0,0,W,H); }
  drawSoundBtns(); }
function salaOrb(x,y,r,col,on){ g.save(); if(on){ const gl=g.createRadialGradient(x,y,1,x,y,r*2.6); gl.addColorStop(0,col+'cc'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,r*2.6,0,7); g.fill(); const gr=g.createRadialGradient(x-r*0.3,y-r*0.35,1,x,y,r); gr.addColorStop(0,'#ffffff'); gr.addColorStop(0.45,col); gr.addColorStop(1,'#00000055'); g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.fillStyle=gr; g.fill(); g.strokeStyle='#2a2238'; g.lineWidth=Math.max(1.5,r*0.16); g.stroke(); }
  else { g.fillStyle='#15122acc'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.strokeStyle='#6f6a86'; g.lineWidth=Math.max(1.5,r*0.16); g.stroke(); } g.restore(); }
function drawHall(){ const s=sala, bg=IMG.sala_bg; if(ok(bg)){ g.drawImage(bg,-cam.x,0,W,H); g.save(); g.translate(2*W-cam.x,0); g.scale(-1,1); g.drawImage(bg,0,0,W,H); g.restore(); } else { g.fillStyle='#3a3350'; g.fillRect(0,0,W,H); }
  // penumbra general: la sala se ilumina según despiertan
  const awake=SALA_KEYS.filter((k,i)=>salaAwake(i)).length; g.fillStyle=`rgba(14,10,40,${0.42-awake*0.07})`; g.fillRect(0,0,W,H);
  // puerta
  { const dh=452, im=s.door>=1?IMG.sala_door_open:IMG.sala_door, dw=ok(im)?dh*im.naturalWidth/im.naturalHeight:360, x=SALA_DX-cam.x, y=SALA_FY+10-dh; const sk=s.door>0&&s.door<1?rnd(-2,2):0;
    if(s.door>=1){ g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<7;i++){ const a=-1.2+i*0.4+Math.sin(gt*0.8+i)*0.06; const gr=g.createLinearGradient(x,y+dh*0.6,x+Math.sin(a)*520,y+dh*0.6+Math.cos(a)*520); gr.addColorStop(0,'rgba(255,233,166,0.20)'); gr.addColorStop(1,'rgba(255,233,166,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(x-40,y+dh*0.55); g.lineTo(x+40,y+dh*0.55); g.lineTo(x+Math.sin(a)*560+90,y+dh*0.6+Math.cos(a)*560); g.lineTo(x+Math.sin(a)*560-90,y+dh*0.6+Math.cos(a)*560); g.fill(); } g.restore(); }
    if(ok(im)) g.drawImage(im,x-dw/2+sk,y,dw,dh); else { g.fillStyle='#6b4a2b'; g.fillRect(x-150,y+80,300,dh-80); }
    SALA_SOCK.forEach((p,i)=>{ const on=salaAwake(i); if(on) salaOrb(x-dw/2+p[0]*dw+sk,y+p[1]*dh,dw*0.036,SALA_COLS[i],true); });
    if(s.atDoor && s.door>=1){ const lab=salaCanFly();   /* con etiqueta de teclas no hay flecha suelta, y la etiqueta va bajo la fila de orbes para no pisarla */
      if(lab) hint(x,y-14,(isTouch?'▲ subir por las nubes  ·  OK volar directo al castillo':'↑ subir por las nubes  ·  E volar directo al castillo')+(save.ended?(isTouch?'  ·  ▤ modo espejo':'  ·  Q modo espejo')+((save.mirror&&save.mirror.castillo)?' ✓':''):''));
      else { const pu=1+Math.sin(gt*8)*0.08; g.fillStyle='#FFF6DE'; g.strokeStyle='#1F1B5C'; g.lineWidth=4; rr(x-22*pu,y-52-22*pu+40,44*pu,44*pu,10); g.fill(); g.stroke(); text(isTouch?'▲':'↑',x,y-11,24,'#1F1B5C','center',FONT_T); } } }
  // guardianes
  s.g.forEach((k,i)=>{ const x=SALA_GX[i]-cam.x; if(x<-260||x>W+260) return; const col=SALA_COLS[i], on=k.st===2;
    if(on){ const gl=g.createRadialGradient(x,SALA_FY-190,10,x,SALA_FY-190,230); gl.addColorStop(0,col+'77'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(x,SALA_FY-190,230,0,7); g.fill(); }
    g.fillStyle='#00000055'; g.beginPath(); g.ellipse(x,SALA_FY+4,96,14,0,0,7); g.fill();
    if(on){ const pop=1+Math.max(0,0.35-k.t)*0.6, br=1+Math.sin(gt*2+i)*0.012; spr(IMG.knight_on,x+8,SALA_FY+8,318*pop,false,1,br); salaOrb(x-2,SALA_FY-150+Math.sin(gt*2+i)*2,13,col,true); }
    else { const tr=k.st===1?Math.sin(k.t*60)*k.t*4:0; g.save(); g.filter='saturate(0.55) brightness(0.82)'; spr(IMG.knight_off,x+tr,SALA_FY+8,236,false,1,1+Math.sin(gt*1.1+i)*0.008); g.restore();
      // zzz
      if(k.st===0) for(let z=0;z<3;z++){ const t=((gt*0.45+z/3+i*0.2)%1); g.globalAlpha=(1-t)*0.85; outlined('z',x+52+t*34+z*4,SALA_FY-236-t*62,15+t*14,'#DDE6FF','#2a2238','center',4); } g.globalAlpha=1;
      salaOrb(x-2,SALA_FY-112,12,col,false); }
    if(k.st===1){ const t=clamp(k.t/1.1,0,1), e=t*t*(3-2*t), ox=lerp(k.ox-cam.x,x-2,e), oy=lerp(k.oy,SALA_FY-112,e)-Math.sin(e*Math.PI)*120; salaOrb(ox,oy,15,col,true); for(let q=0;q<3;q++) salaOrb(ox-(x-2-(k.ox-cam.x))*0.03*q,oy+q*3,5-q,col,true); }
    // nombre del orbe en la peana
    g.font=`800 14px ${FONT_B}`; const nm=WORLDS[SALA_KEYS[i]].orb, tw=g.measureText(nm).width+24; g.fillStyle=on?'#1F1B5Cee':'#1F1B5C99'; rr(x-tw/2,SALA_FY+22,tw,24,12); g.fill(); text(nm,x,SALA_FY+34,14,on?col:'#b8b3cf','center'); });
  if(typeof merPost==='function'){ g.save(); g.translate(66-cam.x,SALA_FY-10-cam.y); g.scale(0.8,0.8); merPost(0,0,'Mercado',-1); g.restore(); } drawPlayer(); drawChispaFollow();
  // los orbes que llevas te siguen
  const px=P.x+P.w/2-cam.x, py=P.y+10-cam.y; SALA_KEYS.forEach((k,i)=>{ if(!salaHas(i)||sala.g[i].st!==0) return; const a=gt*1.6+i*1.2566; salaOrb(px+Math.cos(a)*46,py-36+Math.sin(a)*14,8,SALA_COLS[i],true); }); }
function drawNubes(){ const s=sala, cy=cam.y, top=s.topY, k=clamp(-cy/Math.max(1,-top+300),0,1);
  // cielo: de la tarde de la plaza al dorado del castillo
  const sg=g.createLinearGradient(0,0,0,H); const mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k))).join(',')})`; sg.addColorStop(0,mix([96,132,214],[255,214,150])); sg.addColorStop(0.6,mix([168,200,240],[255,238,210])); sg.addColorStop(1,mix([232,238,250],[255,250,238])); g.fillStyle=sg; g.fillRect(0,0,W,H);
  const bp=IMG.plaza; if(ok(bp)){ const yy=-cy*0.35; if(yy<H) { g.globalAlpha=clamp(1-k*2.2,0,1); g.drawImage(bp,0,yy+120,W,H); g.globalAlpha=1; const fg=g.createLinearGradient(0,yy+100,0,yy+330); fg.addColorStop(0,mix([150,186,236],[255,232,196])); fg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=fg; g.fillRect(0,yy+100,W,240); } }
  // rayos y nubes lejanas pintadas
  g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<6;i++){ const a=0.5+i*0.22+Math.sin(gt*0.3+i)*0.03; g.fillStyle=`rgba(255,236,170,${0.05+0.05*k})`; g.beginPath(); g.moveTo(980,-80); g.lineTo(980-Math.cos(a)*1700-120,-80+Math.sin(a)*1700); g.lineTo(980-Math.cos(a)*1700+120,-80+Math.sin(a)*1700); g.fill(); } g.restore();
  const st=IMG.hub_step; if(ok(st)) for(let i=0;i<16;i++){ const par=0.25+(i%4)*0.12, hh=70+(i*37)%120, x=((i*331+gt*(6+i%5))%(W+400))-200, y=((i*197)%2600)-1900-cy*par+300; if(y<-200||y>H+200) continue; g.globalAlpha=0.35+par*0.5; spr(st,x,y,hh); } g.globalAlpha=1;
  // castillo arriba
  if(ok(IMG.hub_castle)){ const y=top-cy; if(y>-500){ const gl=g.createRadialGradient(640,y-210,20,640,y-210,420); gl.addColorStop(0,'rgba(255,240,190,0.8)'); gl.addColorStop(1,'rgba(255,240,190,0)'); g.fillStyle=gl; g.beginPath(); g.arc(640,y-210,420,0,7); g.fill(); spr(IMG.hub_castle,640,y+34+Math.sin(gt*1.2)*3,440); } }
  // nubes para saltar
  for(const c of s.clouds){ const x=c.x, y=c.y-cy; if(y<-160||y>H+220) continue; const hide=c.kind==='pf'&&c.gone>0; const hh=c.w*90/174*(1-(c.sq||0)*0.25), wob=c.kind==='pf'&&c.stood>0&&!hide?Math.sin(gt*50)*3:0;
    g.save(); if(hide) g.globalAlpha=0.16; if(c.kind==='pf') g.filter='grayscale(0.7) brightness(0.86)'; if(c.kind==='sp') g.filter='sepia(1) saturate(2.6) hue-rotate(-12deg) brightness(1.06)';
    if(c.kind==='base'||c.kind==='top'){ const n=Math.ceil(c.w/120); for(let row=1;row>=0;row--) for(let q=0;q<=n;q++){ const xx=x-c.w/2+q*c.w/n+(row?60:0); spr(st,xx,y+62+row*46+Math.sin(gt*1.3+q+row)*2.5,120+((q*37)%30),q%2===0); } } else if(!spr(st,x+wob,y+hh*0.74,hh,false,1+(c.sq||0)*0.2)){ g.fillStyle='#fff'; rr(x-c.w/2,y,c.w,30,15); g.fill(); }
    g.restore();
    if(c.kind==='sp'){ g.globalAlpha=0.7+0.3*Math.sin(gt*6+c.ph); for(let q=-1;q<=1;q++){ const ax=x+q*30, ay=y-16-Math.abs(Math.sin(gt*5+q))*8; g.fillStyle='#FFF3A6'; g.strokeStyle='#a8650f'; g.lineWidth=3; g.lineJoin='round'; g.beginPath(); g.moveTo(ax,ay-13); g.lineTo(ax+10,ay); g.lineTo(ax+4,ay); g.lineTo(ax+4,ay+9); g.lineTo(ax-4,ay+9); g.lineTo(ax-4,ay); g.lineTo(ax-10,ay); g.closePath(); g.fill(); g.stroke(); } g.globalAlpha=1; } }
  for(const gm of s.gemsUp){ if(gm.got) continue; const y=gm.y-cy+Math.sin(gt*4+gm.x)*5; if(y<-60||y>H+60) continue; if(!spr(IMG.gem,gm.x,y+22,44)) drawStar(gm.x,y,12); }
  drawSign({x:1040,y:624,txt:isTouch?'Las nubes doradas son muelles y las grises se deshacen.':'Las nubes doradas son muelles y las grises se deshacen. Con ESC vuelves con los guardianes.'});   /* letrero de la escalera: lo que antes no cabía en el aviso de abajo */
  drawPlayer(); drawChispaFollow();
  if(salaCanFly() && !isTouch && !(s.fade>0) && P.y>360){ const a=clamp((P.y-360)/120,0,1); g.globalAlpha=a; drawPlank(W/2-250,150,500,58); text('Tecla E  ·  Volar directo al Castillo Gris',W/2,179,20,'#FFF6DE','center',FONT_T); g.globalAlpha=1; }
  if(s.fade>0){ g.fillStyle=`rgba(255,250,230,${clamp(s.fade,0,1)})`; g.fillRect(0,0,W,H); }
 }
window.__sala={get s(){return sala;}, startSala, SALA_GX, SALA_DX};
