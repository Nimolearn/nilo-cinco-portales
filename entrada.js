"use strict";
// ============================================================
//  ENTRADA AL JUEGO: aviso de girar el móvil, "Nimolearn presenta",
//  vídeo de introducción y tutorial de controles.
// ============================================================
{ const im = new Image(); im.src = 'assets/nimolearn.png'; IMG.nimolearn = im; }
{ const im = new Image(); im.src = 'assets/portal_luz.png'; IMG.portal_luz = im; }

// ---------------- móvil: siempre apaisado (16:9) ----------------
const rotEl = document.getElementById('rot');
function rotCheck(){ const portrait = isTouch && innerHeight > innerWidth*1.05; rotEl.style.display = portrait ? 'flex' : 'none'; return portrait; }
addEventListener('resize', rotCheck); addEventListener('orientationchange', ()=>setTimeout(rotCheck,200)); rotCheck();
document.getElementById('rotBtn').addEventListener('click', ()=>{ const d = document.documentElement;
  try{ const p = d.requestFullscreen ? d.requestFullscreen() : (d.webkitRequestFullscreen ? d.webkitRequestFullscreen() : null);
    Promise.resolve(p).then(()=>screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(()=>{}).then(()=>setTimeout(()=>{ fit(); rotCheck(); },300)); }catch(e){} });

// ---------------- "Nimolearn presenta" ----------------
let splashT = 0, splashGo = false, splashJ = null; let splashKey=false; addEventListener('keydown',()=>{ splashKey=true; }); addEventListener('pointerdown',()=>{ splashKey=true; });
// La sintonía de Nimolearn necesita un gesto del jugador (los navegadores no dejan sonar nada antes): primero "Pulsa para empezar".
function updateSplash(dt){ if(!assetsReady) return; if(!splashGo){ splashT += dt; if(splashT<0.3) splashKey=false; if(splashKey||click||pressed.act||pressed.jump){ splashGo=true; splashT=0; try{ Sfx.unlock&&Sfx.unlock(); splashJ=new Audio('assets/nimolearn_jingle.mp3'); splashJ.volume=0.9; splashJ.muted=Sfx.muted; splashJ.play().catch(()=>{}); }catch(e){} } return; }
  splashT += dt; if(splashT>4.3 || (splashT>0.5 && (click||pressed.act||pressed.jump||pressed.pause))){ scene='title'; tTitle=0; } }
function drawSplash(){ g.fillStyle='#120f33'; g.fillRect(0,0,W,H); if(!splashGo){ const im=IMG.nimolearn; g.globalAlpha=0.22; if(ok(im)){ const h=400, w=h*im.naturalWidth/im.naturalHeight; g.drawImage(im,W/2-w/2,296-h/2,w,h); } g.globalAlpha=0.7+0.3*Math.sin(splashT*4); outlined(isTouch?'Toca para empezar':'Pulsa cualquier tecla para empezar',W/2,600,30,C.cream,'#120f33','center',6); g.globalAlpha=1; outlined('JUEGO PARA PC Y MÓVIL',W/2,650,22,C.sun,'#120f33','center',5); return; }
  const t=splashT, a=clamp(t/0.6,0,1)*clamp((4.3-t)/0.5,0,1), k=0.92+0.08*(1-Math.pow(1-clamp(t/1.2,0,1),3));
  g.globalAlpha=a; const gr=g.createRadialGradient(W/2,250,30,W/2,290,520); gr.addColorStop(0,'#4A42B8'); gr.addColorStop(0.55,'#241F6E'); gr.addColorStop(1,'#120f3300'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  const im=IMG.nimolearn; if(ok(im)){ const h=430*k, w=h*im.naturalWidth/im.naturalHeight; g.imageSmoothingQuality='high'; g.drawImage(im,W/2-w/2,296-h/2,w,h); }
  g.globalAlpha=a*clamp((t-0.9)/0.5,0,1); text('P R E S E N T A',W/2,590,30,C.sun,'center',FONT_T); g.globalAlpha=1; }

// ---------------- vídeo de introducción ----------------
// Cada escena dura lo que su texto; si existe assets/voz_intro.mp3 (CINE_VOICE) manda la voz.
const CINE_END_VOICE = {src:'assets/voz_final.mp3', cues:[0,6.77,14.17,21.01,26.3]};   // voz de ElevenLabs (Gabriel Jiménez García)
const CINE_VOICE = {src:'assets/voz_intro.mp3', cues:[0,11.93,20.45,27.13,35.26,43.3]};   // p. ej. {src:'assets/voz_intro.mp3', cues:[0,9.5,17,24,31.5]}
const CINE = [
  {k:'reino', t:'El Reino de las Ideas brillaba gracias a cinco orbes: Curiosidad, Imaginación, Valor, Constancia e Ingenio.', fx:[[0.6,'gem'],[1.05,'gem'],[1.5,'gem'],[1.95,'gem'],[2.4,'gem']]},
  {k:'gris',  t:'Hasta que un trueno gris partió el cielo. El Sr. Aburrido se llevó los orbes... y el color se apagó.', fx:[[1.0,'slam'],[1.05,'boss'],[1.7,'stomp'],[3.3,'slam'],[2.2,'portal']], hold:1.2},
  {k:'mundos',t:'Los escondió en cinco mundos, cada uno vigilado por un guardián hechizado.', fx:[[0.2,'stomp'],[0.65,'stomp'],[1.1,'stomp'],[1.55,'stomp'],[2.0,'stomp']], hold:1.0},
  {k:'nilo',  t:'Nadie se atrevió a ir tras ellos. Nadie, salvo un zorro con demasiadas preguntas: Nilo.', fx:[[1.25,'act'],[1.75,'act'],[2.45,'stomp'],[2.5,'ko'],[3.7,'check']], hold:0.8},
  {k:'premio',t:'Cuentan que quien reúna los orbes abrirá el cofre del creador, con todos los secretos de esta aventura.', fx:[[0.2,'open'],[1.2,'gem']]},
  {k:'titulo',t:'Salta, nada, escala y, sobre todo, pregunta.', fx:[[0.55,'slam'],[0.6,'win']], hold:2.2},
];
const ORB_NAMES = ['Curiosidad','Imaginación','Valor','Constancia','Ingenio'], ORB_COLS = ['#7BD66A','#5BC8F5','#FF9F43','#DDF3FF','#B48CFF'];
const CINE_END = [
  {k:'color', t:'El último orbe se encendió... y el color volvió a cada rincón del Reino de las Ideas.', fx:[[0.1,'win'],[0.9,'gem'],[1.5,'gem']]},
  {k:'mundos',t:'Cinco mundos, cinco guardianes libres y un castillo que ya nunca más será gris.', fx:[[0.2,'check'],[0.65,'check'],[1.1,'check'],[1.55,'check'],[2.0,'check']]},
  {k:'nilo',  t:'Y todo porque un zorro curioso no dejó de preguntar. Ese zorro eras tú.', fx:[[1.25,'act'],[1.75,'act'],[2.45,'stomp'],[3.7,'check']]},
  {k:'stats', t:'Esto es lo que te llevas del viaje. Nadie te lo puede quitar.', fx:[[0.5,'ok'],[0.85,'ok'],[1.2,'ok'],[1.55,'ok']]},
  {k:'titulo',t:'Gracias por jugar. Ahora te toca a ti: crea tu propio juego.', fx:[[0.55,'slam'],[0.6,'win']], hold:1.5},
];
let cine = null;
function cineDur(i){ if(cine.voice && cine.vc.cues){ const c=cine.vc.cues; return (i+1<c.length ? c[i+1] : (cine.voice.duration||c[i]+8)) - c[i]; } return 2.6 + cine.sc[i].t.length*0.05 + (cine.sc[i].hold||0); }
function openCine(done, script){ cine = {i:0, t:0, done, voice:null, sc:script||CINE}; scene='cine';
  cine.vc = script===CINE_END ? CINE_END_VOICE : (script?null:CINE_VOICE);
  if(cine.vc) Sfx.quiet(); else Sfx.music(script?'win':'hub');   /* con narración, la música del juego calla: solo se oye el vídeo */
  if(cine.vc){ try{ const a=new Audio(cine.vc.src); a.addEventListener('error',()=>{ if(cine) cine.voice=null; }); a.volume=1; a.muted=Sfx.muted; a.play().catch(()=>{}); cine.voice=a; }catch(e){} } }
function closeCine(){ if(cine.voice){ try{ cine.voice.pause(); }catch(e){} } const d=cine.done; cine=null; d&&d(); }
function cineNext(){ cine.i++; cine.t=0; if(cine.i>=cine.sc.length){ closeCine(); return; } if(cine.voice && cine.vc.cues){ try{ if(Math.abs(cine.voice.currentTime-cine.vc.cues[cine.i])>0.6) cine.voice.currentTime=cine.vc.cues[cine.i]; }catch(e){} } }
function updateCine(dt){ const t0=cine.t; if(cine.voice) cine.voice.muted=!!Sfx.muted; cine.t += dt; (cine.sc[cine.i].fx||[]).forEach(f=>{ if(f[0]>=t0 && f[0]<cine.t) Sfx.play(f[1]); });
  if(pressed.pause || (click && hit(1090,24,166,48))){ Sfx.play('select'); closeCine(); return; }
  if(cine.t>0.4 && (click||pressed.act||pressed.jump)){ Sfx.play('select'); cineNext(); return; }
  // Con voz, manda el reloj del audio: las escenas cambian en sus pausas y nunca se salta dentro del audio (se cortaba la voz).
  const v=cine.voice; if(v && cine.vc.cues && !v.paused && !v.ended && v.currentTime>0){ const c=cine.vc.cues, ct=v.currentTime; let k=0; while(k+1<c.length && ct>=c[k+1]) k++; k=Math.min(k,cine.sc.length-1); if(k>cine.i){ cine.i=k; } if(k===cine.i) cine.t=Math.max(0,ct-c[k]); return; }
  if(v && v.ended){ if(cine.t>=cineDur(cine.i)+0.6 || cine.i>=cine.sc.length-1 && (cine.endT=(cine.endT||0)+dt)>0.8) closeCine(); return; }
  if(cine.t >= cineDur(cine.i)) cineNext(); }
function cineVec(id,pose,x,y,h,flip){ const im=IMG[id+'_'+pose], b=IMG[id]; if(ok(im)) spr(im,x,y,h,flip); else if(ok(b)) spr(b,x,y,h,flip); }
function cineBG(im, z, px){ if(!ok(im)){ g.fillStyle='#1F1B5C'; g.fillRect(0,0,W,H); return; } const s=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z, w=im.naturalWidth*s, h=im.naturalHeight*s; g.drawImage(im,(W-w)/2+px,(H-h)/2,w,h); }
function cineGrey(a){ if(a<=0) return; g.save(); g.globalAlpha=a; g.globalCompositeOperation='saturation'; g.fillStyle='#777'; g.fillRect(0,0,W,H); g.globalCompositeOperation='source-over'; g.globalAlpha=a*0.35; g.fillStyle='#3a3a48'; g.fillRect(0,0,W,H); g.restore(); }
function cineOrb(x,y,r,col,a){ g.save(); g.globalAlpha=a; const gl=g.createRadialGradient(x,y,2,x,y,r*2.2); gl.addColorStop(0,col+'cc'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,r*2.2,0,7); g.fill();
  if(ok(IMG.orb)) g.drawImage(IMG.orb,x-r,y-r,r*2,r*2); else { g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } g.restore(); }
function cineShake(t,t0,dur,amp){ const k=1-clamp((t-t0)/dur,0,1); return (t>=t0 && k>0) ? amp*k : 0; }
function cineFlash(t,t0,dur){ const k=1-clamp((t-t0)/dur,0,1); if(t>=t0 && k>0){ g.fillStyle='#fff'; g.globalAlpha=k*0.9; g.fillRect(0,0,W,H); g.globalAlpha=1; } }
function cineBolt(x,seed){ g.strokeStyle='#F4F7FF'; g.lineWidth=7; g.lineJoin='miter'; g.beginPath(); let y=84, xx=x; g.moveTo(xx,y); for(let i=0;i<7;i++){ y+=62; xx+=Math.sin(seed+i*2.3)*70; g.lineTo(xx,y); } g.stroke(); g.strokeStyle='#B9C6FF88'; g.lineWidth=18; g.stroke(); }
function drawCine(){ const sc=cine.sc[cine.i], t=cine.t, d=cineDur(cine.i), u=clamp(t/d,0,1), z=1.04+u*0.07, END=cine.sc===CINE_END, G=562;
  const hop=(i,a)=>-Math.abs(Math.sin(gt*5+i))*a, ease=k=>1-Math.pow(1-clamp(k,0,1),3);
  let sh=0; if(sc.k==='gris') sh=cineShake(t,1.0,1.1,16)+cineShake(t,3.3,0.6,10); else if(sc.k==='mundos'&&!END){ for(let i=0;i<5;i++) sh+=cineShake(t,0.2+i*0.45,0.25,9); } else if(sc.k==='titulo') sh=cineShake(t,0.55,0.5,14); else if(sc.k==='nilo') sh=cineShake(t,2.45,0.25,7);
  g.save(); if(sh>0) g.translate((Math.random()-0.5)*sh*2,(Math.random()-0.5)*sh*2);
  if(sc.k==='reino'){ cineBG(IMG.plaza,z,-u*20);
    g.save(); g.translate(W/2,150); for(let i=0;i<10;i++){ g.rotate(Math.PI/5); g.fillStyle='#FFF3B022'; g.beginPath(); g.moveTo(0,0); g.arc(0,0,900,gt*0.12,gt*0.12+0.2); g.closePath(); g.fill(); } g.restore();
    if(ok(IMG.vera)) spr(npcImg('vera','happy'),300,G+hop(1,16),npcH('vera','happy',175)); if(ok(IMG.bombo)) spr(npcImg('bombo','happy'),1000,G+hop(2,14),npcH('bombo','happy',190));
    cineVec('raton','happy',470,G+hop(3,20),150,false); cineVec('ardilla','happy',850,G+hop(4,22),132,true);
    ORB_NAMES.forEach((n,i)=>{ const k=clamp((t-0.6-i*0.45)/0.45,0,1), pop=k<1?Math.sin(k*Math.PI)*0.6+k:1, x=250+i*195, y=250-Math.sin(i/4*Math.PI)*70+Math.sin(gt*2+i)*8; if(k<=0) return; cineOrb(x,y,34*pop,ORB_COLS[i],1);
      for(let p=0;p<8;p++){ const a=p*Math.PI/4+i, r=40+k*70; g.fillStyle=ORB_COLS[i]; g.globalAlpha=(1-k)*0.9; g.fillRect(x+Math.cos(a)*r-3,y+Math.sin(a)*r-3,7,7); } g.globalAlpha=k; outlined(n,x,y+62,22,C.cream,C.ink); g.globalAlpha=1; });
    if(ok(IMG.chispa)) spr(IMG.chispa,640+Math.cos(gt*1.3)*420,330+Math.sin(gt*2.6)*60,100,Math.sin(gt*1.3)>0);
    for(let i=0;i<26;i++){ g.fillStyle='#FFF6C8'; g.globalAlpha=0.35+0.35*Math.sin(gt*3+i); g.beginPath(); g.arc((i*173+gt*22)%W,560-((i*97+gt*(30+i))%480),3,0,7); g.fill(); } g.globalAlpha=1; }
  else if(sc.k==='gris'){ cineBG(IMG.plaza,z,u*20); const dark=clamp((t-0.95)/0.5,0,1), grey=clamp((t-3.3)/1.4,0,1);
    { const fear=t>1.0&&t<=3.6, sadp=t>3.6, pose=sadp?'sad':fear?'scared':'happy', jump=fear?-Math.max(0,1-(t-1.0)/0.35)*46:0, tr=fear?Math.sin(gt*46)*2.5:0, dr=sadp?1-ease((t-3.6)/0.8)*0.05:1;
      if(ok(IMG.vera)) spr(npcImg('vera',pose),(fear?270:300)+tr,G+jump+(pose==='happy'?hop(1,16):0),npcH('vera',pose,175)*dr);
      if(ok(IMG.bombo)) spr(npcImg('bombo',pose),(fear?1040:1000)-tr,G+jump*0.7+(pose==='happy'?hop(2,14):0),npcH('bombo',pose,190)*dr,sadp);
      cineVec('raton',pose,(fear?450:470)+tr,G+jump*0.8+(pose==='happy'?hop(3,20):0),150*dr,false); cineVec('ardilla',pose,(fear?872:850)-tr,G+jump*0.9+(pose==='happy'?hop(4,22):0),132*dr,true); }
    cineGrey(grey); g.fillStyle='#0c0a26'; g.globalAlpha=dark*0.55; g.fillRect(0,0,W,H); g.globalAlpha=1;
    // nubarrones que entran
    for(let i=0;i<7;i++){ const cx=i*210+Math.sin(gt*0.7+i)*30, cy=40+dark*90+Math.sin(i*1.7)*22; g.fillStyle='#2a2838'; g.globalAlpha=dark*0.92; g.beginPath(); g.ellipse(cx,cy,190,74,0,0,7); g.ellipse(cx+90,cy+30,150,60,0,0,7); g.fill(); } g.globalAlpha=1;
    // lluvia
    if(t>1.3){ g.strokeStyle='#C9D4FF55'; g.lineWidth=2; g.beginPath(); for(let i=0;i<70;i++){ const x=(i*71+gt*240)%W, y=(i*137+gt*900)%H; g.moveTo(x,y); g.lineTo(x-10,y+30); } g.stroke(); }
    const ax=640, hy=240; // sombrero del Sr. Aburrido
    ORB_NAMES.forEach((n,i)=>{ const ox=250+i*195, oy=250-Math.sin(i/4*Math.PI)*70, k=clamp((t-1.9-i*0.22)/0.9,0,1), e=k*k, a=k*Math.PI*2.5, r=(1-e)*90; if(k>=1) return; cineOrb(ox+(ax-ox)*e+Math.cos(a)*r*k, oy+(hy-oy)*e+Math.sin(a)*r*k, 34*(1-e*0.7), ORB_COLS[i], 1);
      if(k>0){ g.strokeStyle=ORB_COLS[i]; g.globalAlpha=0.5*(1-k); g.lineWidth=5; g.beginPath(); g.moveTo(ox,oy); g.lineTo(ox+(ax-ox)*e,oy+(hy-oy)*e); g.stroke(); g.globalAlpha=1; } });
    if(ok(IMG.aburrido) && t>1.0){ const k=clamp((t-1.0)/0.7,0,1), b=k<1 ? -640*(1-k*k) : Math.sin((t-1.7)*9)*Math.exp(-(t-1.7)*3)*40; const leave=clamp((t-4.9)/1.0,0,1); spr(IMG.aburrido,ax+leave*leave*900,520+b+Math.sin(gt*1.6)*10-leave*200,360,false,1,1+(k>=1?Math.sin((t-1.7)*9)*Math.exp(-(t-1.7)*3)*-0.12:0)); }
    if(t>=1.0&&t<1.22) cineBolt(420,3); if(t>=3.3&&t<3.5){ cineBolt(880,7); cineBolt(250,11); }
    cineFlash(t,1.0,0.35); cineFlash(t,3.3,0.3); }
  else if(sc.k==='mundos'){ g.fillStyle='#120f33'; g.fillRect(0,0,W,H); const bgs=['bg','lago_bg','volcan_bg','cumbre_bg','gruta_bg'], nm=['Bosque Brote','Lago Espejo','Volcán de Brasa','Cumbre Helada','Gruta de Cristal'], bs=['boss','b_lago','b_volcan','b_cumbre','b_gruta'], hp=['boss_happy','b_lago_happy','b_volcan_happy','b_cumbre_happy','b_gruta_happy'], sw=W/5;
    bgs.forEach((b,i)=>{ const k=clamp((t-0.2-i*0.45)/0.3,0,1), e=k*k, im=IMG[b]; if(k<=0) return; g.save(); g.beginPath(); g.rect(i*sw+3,0,sw-6,H); g.clip(); const dy=-(1-e)*H;
      if(ok(im)){ const s=H/im.naturalHeight*1.06, w=im.naturalWidth*s; g.drawImage(im,i*sw+sw/2-w/2-u*30,dy-10,w,H*1.06); } else { g.fillStyle=ORB_COLS[i]; g.fillRect(i*sw,dy,sw,H); }
      if(!END){ g.fillStyle='#0c0a26'; g.globalAlpha=0.42; g.fillRect(i*sw,dy,sw,H); g.globalAlpha=1; }
      const AT=['boss_roar','b_lago_atk','b_volcan_atk','b_cumbre_atk','b_gruta_atk'], atk=!END&&ok(IMG[AT[i]]); const bi=IMG[END?hp[i]:(atk?AT[i]:bs[i])]; if(ok(bi)){ const rise=ease((t-0.5-i*0.45)/0.6), bh=atk?[260,235,270,270,250][i]:(i===0?250:230); if(!END) g.filter='brightness(0.12) saturate(0.4)'; spr(bi,i*sw+sw/2,dy+G+(1-rise)*300+(END?hop(i,16):0),bh); g.filter='none';
        if(!END && rise>0.9){ const bl=0.5+0.5*Math.sin(gt*4+i); g.fillStyle='#FF4D5E'; g.globalAlpha=bl; const E=(atk?[[0.284,0.474,0.448],[0.25,0.46,0.462],[0.383,0.537,0.342],[0.358,0.523,0.224],[0.387,0.605,0.342]]:[[0.224,0.427,0.495],[0.263,0.49,0.485],[0.293,0.533,0.35],[0.294,0.536,0.225],[0.394,0.61,0.36]])[i], bw=bh*bi.naturalWidth/bi.naturalHeight, ex=i*sw+sw/2-bw/2, ey=dy+G-bh*(1-E[2]); g.shadowColor='#FF4D5E'; g.shadowBlur=14; g.beginPath(); g.arc(ex+E[0]*bw,ey,6,0,7); g.moveTo(ex+E[1]*bw+6,ey); g.arc(ex+E[1]*bw,ey,6,0,7); g.fill(); g.shadowBlur=0; g.globalAlpha=1; } }
      const gd=g.createLinearGradient(0,H-330,0,H); gd.addColorStop(0,'#120f3300'); gd.addColorStop(1,'#120f33ee'); g.fillStyle=gd; g.fillRect(i*sw,H-330,sw,330); g.restore();
      g.globalAlpha=e; cineOrb(i*sw+sw/2,190+Math.sin(gt*2+i)*8,30,ORB_COLS[i],e);
      if(!END){ g.strokeStyle='#DADDF0'; g.lineWidth=3; for(let b2=-2;b2<=2;b2++){ g.beginPath(); g.moveTo(i*sw+sw/2+b2*15,148+Math.sin(gt*2+i)*8); g.lineTo(i*sw+sw/2+b2*15,232+Math.sin(gt*2+i)*8); g.stroke(); } }
      outlined(nm[i],i*sw+sw/2,125,21,C.cream,C.ink); g.globalAlpha=1; }); }
  else if(sc.k==='nilo'){ cineBG(IMG.bg,z,-u*90); const gy=G; let x,y=gy,im,rot=0,h=230;
    const budX=760, hit=t>=2.45;
    if(ok(IMG.bud) && !END){ if(!hit) spr(IMG.bud_angry&&ok(IMG.bud_angry)?IMG.bud_angry:IMG.bud,budX+Math.sin(gt*6)*6,gy,96,true); else { const k=t-2.45; spr(ok(IMG.bud_ko)?IMG.bud_ko:IMG.bud,budX+k*520,gy-k*520+k*k*700,96,false,1,1,k*9); } }
    if(t<1.25){ x=-80+t/1.25*380; im=IMG['nilo_r'+(Math.floor(gt*14)%8)]; h=240; }
    else if(t<2.45){ const k=(t-1.25)/1.2; x=300+k*(budX-300); y=gy-Math.sin(k*Math.PI)*235; if(k<0.42) im=IMG.nilo_jump; else if(k<0.8){ im=ok(IMG.nilo_dj)?IMG.nilo_dj:IMG.nilo_jump; rot=(k-0.42)/0.38*Math.PI*2; } else im=ok(IMG.nilo_dive)?IMG.nilo_dive:IMG.nilo_fall; }
    else if(t<3.0){ const k=(t-2.45)/0.55; x=budX+k*40; y=gy-Math.sin(k*Math.PI)*90; im=IMG.nilo_jump; }
    else { x=budX+40; im=t>3.6 && ok(IMG.nilo_win2) ? IMG.nilo_win2 : IMG.nilo_idle; h=t>3.6?250:230; }
    g.fillStyle='#00000033'; g.beginPath(); g.ellipse(x,gy+2,70*(1-(gy-y)/700),14,0,0,7); g.fill();
    if(ok(im)) spr(im,x,y,h,false,1,1+(t>3.0?Math.sin(gt*3)*0.015:0),rot);
    if(hit && t<2.9){ const k=(t-2.45)/0.45; for(let p=0;p<10;p++){ const a=p*Math.PI/5; g.fillStyle=['#FFC93C','#fff','#5BD6A0'][p%3]; g.globalAlpha=1-k; g.fillRect(budX+Math.cos(a)*k*150-5,gy-40+Math.sin(a)*k*110-5,11,11); } g.globalAlpha=1; }
    if(END && t>3.0){ drawConfetti(40); }
    if(ok(IMG.chispa)){ const a=gt*2.2; spr(IMG.chispa,x+Math.cos(a)*170,y-170+Math.sin(a*1.3)*50,100,Math.cos(a)<0); } }
  else if(sc.k==='color'){ cineBG(IMG.plaza,z,0); const b=i=>Math.abs(Math.sin(gt*5+i))*-20; cineGrey(1-clamp(t/1.4,0,1));
    drawConfetti(60);
    if(ok(IMG.vera)) spr(npcImg('vera','happy'),330,G+b(1),npcH('vera','happy',190)); if(ok(IMG.nilo_idle)) spr((ok(IMG.nilo_dance)?IMG.nilo_dance:IMG.nilo_idle),560,G+b(0),190);
    if(ok(IMG.b_castillo_happy)) spr(IMG.b_castillo_happy,790,G-20+b(2),240); if(ok(IMG.bombo)) spr(npcImg('bombo','happy'),1010,G+b(3),npcH('bombo','happy',210)); if(ok(IMG.chispa)) spr(IMG.chispa,660,300+Math.sin(gt*3)*10,100); cineVec('raton','happy',190,G+b(4),140,false); cineVec('ardilla','happy',1150,G+b(5),124,true);
    ORB_COLS.concat('#FFD23F').forEach((c,i)=>{ const a=gt*1.2+i*Math.PI/3; cineOrb(640+Math.cos(a)*250,190+Math.sin(a)*50,24,c,clamp(t-0.3*i,0,1)); }); cineFlash(t,0.05,0.6); }
  else if(sc.k==='stats'){ cineBG(IMG.plaza,z,0); g.fillStyle='#120f33cc'; g.fillRect(0,0,W,H); const r=socRecord(), p=save.profile||{name:'Nilo',badge:0,country:0};
    g.fillStyle='#2B2680'; rr(290,130,700,380,28); g.fill(); g.strokeStyle=C.sun; g.lineWidth=5; rr(290,130,700,380,28); g.stroke();
    drawBadge(p.badge,372,200,42,true); outlined(p.name,440,188,40,C.cream,C.ink,'left'); text(`Nivel ${r.level} · ${r.points} puntos`,442,228,20,C.sun,'left',FONT_T);
    [['Orbes de idea',`${Math.min(6,r.orbs)} de 6`],['Cartas del álbum',`${r.cards} de ${QUESTIONS.length}`],['Gemas recogidas',String(r.gems)],['Aciertos en los repasos',r.rvTot?`${r.rvOk} de ${r.rvTot}`:''],['Mundos recuperados','6 de 6']].filter(w=>w[1] && w[1]!=='0' && !/^0 de/.test(w[1])).slice(0,4).forEach((row,i)=>{ const a=clamp((t-0.5-i*0.35)/0.4,0,1), y=292+i*52; g.globalAlpha=a; g.fillStyle='#1F1B5C'; rr(330,y-22,620,44,14); g.fill(); text(row[0],352,y,21,C.cream,'left',FONT_T); text(row[1],928,y,22,C.sun,'right',FONT_T); g.globalAlpha=1; });
    if(ok(IMG.nilo_win)) spr(IMG.nilo_win,150,G+hop(0,22),220); }
  else if(sc.k==='premio'){ cineBG(IMG.plaza,z,0); g.fillStyle='#120f33d0'; g.fillRect(0,0,W,H); const e=ease(t/0.9);
    g.save(); g.translate(W/2,330); for(let i=0;i<14;i++){ g.rotate(Math.PI/7); g.fillStyle = i%2 ? '#FFD23F26' : '#FFD23F10'; g.beginPath(); g.moveTo(0,0); g.arc(0,0,520*e,gt*0.25,gt*0.25+Math.PI/14); g.closePath(); g.fill(); } g.restore();
    if(ok(IMG.chest)) spr(IMG.chest,W/2,440+Math.sin(gt*3)*6,250*e+1,false,1,1,Math.sin(gt*14)*0.03*clamp(2-t,0,1));
    ORB_COLS.forEach((c,i)=>{ const a=gt*1.1+i*Math.PI*2/5; cineOrb(640+Math.cos(a)*300,330+Math.sin(a)*110,26,c,clamp((t-0.5-0.25*i)/0.5,0,1)); });
    outlined('?',W/2,150+Math.sin(gt*3)*6,70,C.sun,C.ink); }
  else { cineBG(IMG.plaza,z,0); g.fillStyle='#120f3340'; g.fillRect(0,0,W,H); const im=IMG.logo, land=t>=0.55, drop=land?1:Math.pow(clamp(t/0.55,0,1),2), jb=i=>land ? -Math.max(0,Math.sin((t-0.55)*7-i*0.5))*Math.exp(-(t-0.55)*1.1)*70 - Math.abs(Math.sin(gt*4+i))*(END?12:5) : 0;
    if(ok(IMG.vera)) spr(npcImg('vera','happy'),380,G+jb(1),npcH('vera','happy',170)); if(ok(IMG.bombo)) spr(npcImg('bombo','happy'),905,G+jb(2),npcH('bombo','happy',185));
    cineVec('raton','happy',250,G+jb(3),135,false); cineVec('ardilla','happy',1040,G+jb(4),120,true);
    const nl=(END && ok(IMG.nilo_win)) ? IMG.nilo_win : (ok(IMG.nilo_win2)?IMG.nilo_win2:IMG.nilo_idle); if(ok(nl)) spr(nl,640,G+jb(0),185); if(ok(IMG.chispa)) spr(IMG.chispa,760,430+Math.sin(gt*3)*8,80);
    if(ok(im)){ const sq=land?1+Math.sin((t-0.55)*16)*Math.exp(-(t-0.55)*6)*0.12:1, h=250*sq, w=250*im.naturalWidth/im.naturalHeight*(2-sq); g.drawImage(im,W/2-w/2,-320+(340+320)*drop-h,w,h); }
    if(land){ const k=clamp((t-0.55)/0.5,0,1); g.strokeStyle='#FFE9A8'; g.globalAlpha=1-k; g.lineWidth=10*(1-k)+1; g.beginPath(); g.ellipse(W/2,300,120+k*620,40+k*200,0,0,7); g.stroke(); g.globalAlpha=1;
      drawConfetti((END?50:24)); }
    cineFlash(t,0.55,0.35); }
  g.restore();
  // franjas de cine, texto y botón
  const fade = clamp(t/0.35,0,1)*clamp((d-t)/0.35,0,1); g.fillStyle='#000'; g.globalAlpha=1-fade; g.fillRect(0,0,W,H); g.globalAlpha=1;
  g.fillStyle='#0b0922'; g.fillRect(0,0,W,84); g.fillRect(0,H-150,W,150);
  const lines=wrapText(sc.t,1060,`800 25px ${FONT_B}`); const y0=H-75-(lines.length-1)*17; g.globalAlpha=clamp(t/0.5,0,1); lines.forEach((l,i)=>text(l,W/2,y0+i*34,25,C.cream,'center',FONT_B,800)); g.globalAlpha=1;
  cine.sc.forEach((s,i)=>{ g.fillStyle = i<cine.i ? C.sun : '#ffffff33'; rr(W/2-cine.sc.length*23+i*46,36,38,8,4); g.fill(); if(i===cine.i){ g.fillStyle=C.sun; rr(W/2-cine.sc.length*23+i*46,36,38*u,8,4); g.fill(); } });
  g.fillStyle='#ffffff22'; rr(1090,24,166,48,24); g.fill(); g.strokeStyle='#ffffff66'; g.lineWidth=2; rr(1090,24,166,48,24); g.stroke(); text('Saltar ▸',1173,48,20,C.cream,'center',FONT_T);
  text(isTouch?'Toca para avanzar':'ENTER para avanzar · ESC para saltar',24,48,15,'#ffffff99','left'); }

// ---------------- tutorial: el Sendero de Prueba ----------------
function tutKey(kb,pad,touch){ return isTouch ? touch : (padSeen ? pad : kb); }
function makeTutorial(){
  const lv = {id:'tutorial', name:'Sendero de Prueba', w:4300, ground:600, solids:[], plats:[], crates:[], gems:[], enemies:[], thorns:[], springs:[],
    chests:[], checkpoints:[], signs:[], vines:[], cross:null, chase:null, boss:null, orb:null, secretZones:[], secretFound:{}, kill:900, palette:'forest', music:'forest', said:{}};
  const G = lv.ground;
  const gnd=(x,w,y=G)=>lv.solids.push({x,y,w,h:720-y+400});
  const plat=(x,y,w)=>lv.plats.push({x,y,w,h:18});
  const gemRow=(x,y,n,dx=44,arc=0)=>{ for(let i=0;i<n;i++) lv.gems.push({x:x+i*dx,y:y-(arc?Math.sin(i/(n-1)*Math.PI)*arc:0),got:false,t:Math.random()*6}); };
  const crate=(x,y,gemsIn=0)=>lv.crates.push({x,y,w:46,h:46,alive:true,gems:gemsIn});
  const sign=(x,txt)=>lv.signs.push({x,y:G,txt});
  lv.solids.push({x:-460,y:-400,w:60,h:1400});
  // 1. moverse
  gnd(-400,1320); sign(330, tutKey('← → para caminar','Cruceta o palanca para caminar','◀ ▶ para caminar')); gemRow(470,G-40,6);
  // 2. saltar: un hueco pequeño y una plataforma
  sign(780, tutKey('ESPACIO para saltar. Si mantienes, saltas más alto','✕ para saltar. Si mantienes, saltas más alto','✕ para saltar. Si mantienes, saltas más alto'));
  gnd(1040,760); gemRow(900,G-110,4,44,50); plat(1240,G-130,170); gemRow(1262,G-170,4);
  // 3. enemigos
  sign(1480,'Salta encima de los enemigos para derrotarlos');
  lv.enemies.push({type:'bud',x:1640,y:G-40,w:46,h:40,vx:-60,alive:true,t:0,x0:1640,y0:G-40,squash:0,mode:'calm',mt:0,cd:1});
  // 4. girar y rodar: cajas
  gnd(1920,900); gemRow(1812,G-120,3,40,50);
  sign(2030, tutKey('X para girar y R para rodar: rompen las cajas','□ para girar y ○ para rodar: rompen las cajas','△ para girar y □ para rodar: rompen las cajas'));
  for(let i=0;i<3;i++) for(let j=0;j<2;j++) crate(2230+i*46,G-46-j*46,(j===0)?2:0);
  // 5. caja de control
  { const cp={x:2560,y:G-90,on:false}; lv.checkpoints.push(cp); lv.crates.push({x:2535,y:G-50,w:50,h:50,alive:true,gems:3,cp}); sign(2450,'Caja con bellota: rómpela y guardas tu avance'); }
  // 6. flor muelle y culetazo
  gnd(2940,1700); sign(3020,'Las flores muelle te lanzan muy alto'); lv.springs.push({x:3150,y:G-26,w:52,h:26,t:0});
  plat(3240,G-300,200); gemRow(3262,G-340,5);
  sign(3520, tutKey('En el aire, ↓ para dar un culetazo','En el aire, abajo para dar un culetazo','En el aire, ▼ para dar un culetazo')); crate(3620,G-46,3); crate(3666,G-46,3);
  // 7. los amigos y la puerta de luz
  lv.friends=[{who:'vera',x:3860},{who:'bombo',x:3990}]; lv.goal={x:4180};
  lv.solids.push({x:4300,y:-400,w:60,h:1400});
  lv.totalGems = lv.gems.length + lv.crates.reduce((n,c)=>n+c.gems,0);
  lv.spawn={x:120,y:G-60}; lv.cp={x:120,y:G-60};
  return lv;
}
function startTutorial(){ save.tutDone=true; persist(); startLevel('tutorial');
  const n = save.profile ? save.profile.name : 'Nilo';
  dialog={i:0,lines:[{who:'chispa',t:`¡Hola, ${n}! Soy Chispa. Antes de cruzar los portales, vamos a estirar las patas en el Sendero de Prueba.`},{who:'chispa',t:'Lee los carteles y prueba cada movimiento. Aquí no hay prisa ni peligro de verdad.'}],done:()=>{}}; scene='dialog'; }
function updateTutorial(){ if(!L || L.id!=='tutorial' || scene!=='play') return;
  if(!L.said.friends && P.x>3740 && P.onGround){ L.said.friends=true; P.vx=0;
    dialog={i:0,lines:[{who:'vera',t:'¡Hola! Soy Vera. Guardo tu álbum: cada cofre esconde una pregunta y, si la aciertas, te llevas una carta.'},{who:'bombo',t:'Y yo soy Bombo. Tráeme gemas a mi forja de la plaza y te fabrico mejoras: doble salto, imán, escupefuego...'},{who:'chispa',t:'¡Ya sabes moverte! Un consejo: el botón "Historia e ideas" de la plaza (tecla H) trae un Manual de ideas con lo que te preguntarán los cofres. Échale un ojo.'},{who:'chispa',t:'Cruza la puerta de luz: te espera la Plaza de los Portales.'}],done:()=>{}}; scene='dialog'; }
  if(P.x+P.w/2 > L.goal.x){ save.wallet=(save.wallet||0)+(run?run.gems+(run.bonus||0):0); save.tutEnd=true; persist(); Sfx.play('win'); startLevel('hub'); } }
function drawTutorialProps(){ if(!L.friends) return; const G=L.ground;
  for(const f of L.friends){ const near=Math.abs(P.x-f.x)<330, im=npcImg(f.who,near?'hi':''); if(ok(im)) spr(im, f.x-cam.x, G-cam.y+4, npcH(f.who, near?'hi':'', f.who==='vera'?150:170), P.x+P.w/2<f.x); }
  const x=L.goal.x-cam.x, y=G-cam.y; if(x>-200 && x<W+200){ const p=0.5+0.5*Math.sin(gt*3); const gl=g.createRadialGradient(x,y-110,10,x,y-110,210); gl.addColorStop(0,'#FFF6C8ee'); gl.addColorStop(0.5,'#FFD86B66'); gl.addColorStop(1,'#FFD86B00'); g.fillStyle=gl; g.fillRect(x-220,y-330,440,340);
    if(ok(IMG.portal_luz)){ const im=IMG.portal_luz, hh=330, ww=hh*im.naturalWidth/im.naturalHeight; g.drawImage(im,x-ww/2,y+16-hh,ww,hh);
      g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=0.18+0.14*p; const g2=g.createRadialGradient(x,y-150,6,x,y-150,95); g2.addColorStop(0,'#FFF3B0'); g2.addColorStop(1,'#FFD86B00'); g.fillStyle=g2; g.beginPath(); g.ellipse(x,y-150,70,120,0,0,7); g.fill(); g.restore();
      for(let k=0;k<5;k++){ const t=(gt*0.5+k/5)%1; g.globalAlpha=(1-t)*0.9; g.fillStyle='#FFF6C9'; g.beginPath(); g.arc(x+Math.sin(k*2.4+gt)*48,y-40-t*190,3,0,7); g.fill(); } g.globalAlpha=1;
      outlined('Plaza de los Portales',Math.min(x,W-150),y-342,22,C.cream,C.ink); }
    else { g.fillStyle='#FFFBE6'; g.beginPath(); g.ellipse(x,y-105,52+p*4,104+p*4,0,0,7); g.fill(); g.strokeStyle=C.sun; g.lineWidth=8; g.stroke(); outlined('Plaza de los Portales',x,y-240,22,C.cream,C.ink); } } }

// ---------------- recompensa final ----------------
// Carpeta pública de Drive con el "cómo se hizo": arte, historia, mecánicas, herramientas y prompts.
const REWARD_URL = 'https://drive.google.com/drive/folders/19C6A3tkyELhWzOYnBBVaSl8yu0rnDL-N?usp=sharing';
let rw = null;
function openReward(from){ rw = {t:0, from:from||'results', opened:false}; scene='reward'; Sfx.play('win'); }
function startFinale(){ openCine(()=>openReward('results'), CINE_END); }
function rewardOpen(){ if(!REWARD_URL) return; rw.opened=true; save.rewardSeen=true; persist(); Sfx.play('open'); try{ window.open(REWARD_URL,'_blank','noopener'); }catch(e){} }
function updateReward(dt){ rw.t+=dt; if(rw.t<0.6) return;
  if(click){ if(hit(390,470,500,84)) rewardOpen(); else if(hit(380,580,250,56)){ openSmap('reward'); } else if(hit(650,580,250,56)){ const f=rw.from; rw=null; scene=f; } return; }
  if(pressed.album||pressed.spin){ openSmap('reward'); return; }
  if(pressed.act||pressed.jump) rewardOpen(); else if(pressed.pause||pressed.roll){ const f=rw.from; rw=null; scene=f; } }
const SMAP={ bosque:{end:9500,col:'#7BD88F',z:[['cielo',4150,'Zona del cielo','Bota en la flor muelle grande de mitad del bosque y sube a las plataformas de arriba.']]},
  lago:{end:8120,col:'#3DA9FC',z:[['camara',3600,'Cámara sobre la cueva','Al salir de la cueva sube y rompe la roca agrietada con la Embestida de brasa.']]},
  volcan:{end:4860,col:'#FF9F43',z:[['alijo',0,'Alijo de la salida','Nada más empezar ve a la izquierda y rompe la roca agrietada (vuelve cuando tengas la Embestida).']]},
  cumbre:{end:8880,col:'#DDF3FF',z:[['alijo',0,'Alijo de la salida','Al empezar, a la izquierda: derrite el hielo agrietado con la Embestida de brasa.'],['nido',4250,'Nido helado','En las corrientes de aire, sube por la primera hasta arriba y cae a la derecha en la repisa.']]},
  gruta:{end:7340,col:'#B48CFF',z:[['alijo',0,'Alijo de la salida','Al empezar, a la izquierda: rompe la roca agrietada con la Embestida de brasa.'],['repisa',6260,'Repisa a oscuras','Justo antes de Don Topo, salta a la plataforma pequeña y de ahí a la repisa de arriba.']]},
  castillo:{end:7300,col:'#b9bccb',z:[['alijo',0,'Alijo de la salida','Al empezar, a la izquierda: rompe la roca agrietada con la Embestida de brasa.'],['sotano',4480,'Sótano de la galería','Al final de la galería alta déjate caer a la plataforma que parpadea y entra por debajo.']]} };
let sm=null;
function openSmap(from){ sm={from,t:0,pg:0}; scene='smap'; Sfx.play('open'); }
function updateSmap(dt){ sm.t+=dt; if(sm.t<0.3) return;
  if(pressed.left||pressed.right||(click&&hit(30,26,250,50))){ sm.pg=sm.pg?0:1; Sfx.play('select'); return; }
  if(pressed.pause||pressed.act||pressed.jump||(click&&hit(1090,26,160,50))){ const f=sm.from; sm=null; scene=f; Sfx.play('select'); } }
/* Tres mundos por página: cada zona en su renglón, con el nombre en una columna y la pista en otra, sin pisarse */
function drawSmap(){ socBG(); outlined('Mapa de secretos',W/2,52,44,C.sun,C.ink);
  socBtn(30,26,250,50,sm.pg?'◂  Mundos 1 a 3':'Mundos 4 a 6  ▸',false,false); socBtn(1090,26,160,50,'Cerrar ✕',false,false);
  const sec=save.secrets||{}; let tot=0, got=0; WORLD_ORDER.forEach(w=>{ const S=SMAP[w]; if(S) S.z.forEach(z=>{ tot++; if(sec[w+'_'+z[0]]) got++; }); });
  text(`Encontradas: ${got} de ${tot}`+(got===tot?'  ·  ¡Las tienes todas!':'')+'   ·   Las que ya tienes salen con ✓',W/2,98,17,C.cream,'center');
  const RH=176, DF=`700 15px ${FONT_B}`;
  WORLD_ORDER.slice(sm.pg*3,sm.pg*3+3).forEach((w,r)=>{ const S=SMAP[w]; if(!S) return; const i=sm.pg*3+r, y=126+r*(RH+12);
    g.fillStyle='#2B2680'; rr(30,y,1220,RH,16); g.fill(); g.fillStyle=S.col; rr(30,y,10,RH,5); g.fill();
    text((i+1)+'. '+WORLDS[w].name,60,y+34,22,'#FFF6DE','left',FONT_T);
    const tx=60, tw=300, ty=y+104; g.fillStyle='#120f33'; rr(tx,ty-7,tw,14,7); g.fill(); g.fillStyle=S.col; g.globalAlpha=0.55; rr(tx+2,ty-4,tw-4,8,4); g.fill(); g.globalAlpha=1;
    text('Salida',tx,ty+24,13,'#ffffffaa','left'); text('Guardián',tx+tw,ty+24,13,'#ffffffaa','right');
    const bi=w==='bosque'?IMG.boss_roar:IMG['b_'+w+'_atk']; if(ok(bi)){ const bh=40, bw=bh*bi.naturalWidth/bi.naturalHeight; g.drawImage(bi,tx+tw-bw/2+8,ty-bh-8,bw,bh); }
    g.fillStyle='#ffffff22'; g.fillRect(396,y+14,2,RH-28);
    const n=S.z.length, sl=(RH-20)/Math.max(n,2); const used=[];
    S.z.forEach((z,k)=>{ const f=!!sec[w+'_'+z[0]]; let mx=tx+10+(tw-50)*clamp(z[1]/S.end,0,1); while(used.some(u=>Math.abs(u-mx)<30)) mx+=30; used.push(mx);
      g.save(); g.translate(mx,ty-1); g.fillStyle=f?'#5BD6A0':C.sun; g.strokeStyle='#3B2416'; g.lineWidth=3; g.beginPath(); for(let q=0;q<10;q++){ const rd=q%2?6:13, a=-Math.PI/2+q*Math.PI/5; g.lineTo(Math.cos(a)*rd,Math.sin(a)*rd); } g.closePath(); g.fill(); g.stroke(); g.restore();
      text(String(k+1),mx,ty-24,13,'#FFF6DE','center',FONT_T);
      const cy=y+10+sl*(k+0.5); g.fillStyle=f?'#5BD6A0':C.sun; g.beginPath(); g.arc(426,cy,13,0,7); g.fill(); text(f?'✓':String(k+1),426,cy+1,15,'#3B2416','center',FONT_T);
      text(z[2],450,cy,17,f?'#9EF0C8':C.sun,'left',FONT_T);
      const ls=wrapText(z[3],1226-700,DF).slice(0,2); ls.forEach((l,j)=>text(l,700,cy+(j-(ls.length-1)/2)*20,15,'#ffffffdd','left',FONT_B,700)); }); }); }
function drawReward(){ cineBG(IMG.cover,1.06,0); g.fillStyle='#120f33d8'; g.fillRect(0,0,W,H); const t=rw.t, k=1-Math.pow(1-clamp(t/0.7,0,1),3);
  g.save(); g.translate(W/2,250); for(let i=0;i<14;i++){ g.rotate(Math.PI/7); g.fillStyle = i%2 ? '#FFD23F22' : '#FFD23F0d'; g.beginPath(); g.moveTo(0,0); g.arc(0,0,620,gt*0.25,gt*0.25+Math.PI/14); g.closePath(); g.fill(); } g.restore();
  drawConfetti(50);
  outlined('¡Lo has conseguido!',W/2,96,64*k+1,C.sun,C.ink,'center',10);
  if(ok(IMG.chest)){ const h=170*k+1, bob=Math.sin(gt*3)*6; spr(IMG.chest,W/2,330+bob,h); } if(ok(IMG.nilo_idle)) spr((ok(IMG.nilo_win)?IMG.nilo_win:IMG.nilo_idle),420,345-Math.abs(Math.sin(gt*4))*22,190,false); if(ok(IMG.chispa)) spr(IMG.chispa,850,250+Math.sin(gt*3)*8,96);
  text('Tu recompensa: el cofre del creador',W/2,382,28,C.cream,'center',FONT_T);
  wrapText('Dentro está todo lo que hay detrás del juego: los personajes y escenarios, la historia, cómo funciona cada mecánica, las herramientas usadas y los prompts. Para que crees el tuyo.',860,`800 18px ${FONT_B}`).forEach((l,i)=>text(l,W/2,418+i*24,18,'#ffffffdd','center',FONT_B,800));
  socBtn(390,470,500,84, REWARD_URL ? (rw.opened ? 'Abrir otra vez la recompensa ▸' : 'Abrir mi recompensa ▸') : 'Recompensa en preparación', true, true);
  socBtn(380,580,250,56,'Mapa de secretos',false,false); socBtn(650,580,250,56,'Seguir ▸',false,false);
  text(isTouch?'Se abre una carpeta de Google Drive en otra pestaña':'ENTER abre la carpeta de Google Drive en otra pestaña · ESC para seguir',W/2,676,15,'#ffffffaa','center'); }

// ---------------- flujo de la primera partida ----------------
function firstStart(){ if(!save.seenIntro){ openCine(()=>{ save.seenIntro=true; persist(); if(!save.tutDone) startTutorial(); else startLevel('hub'); }); } else if(!save.tutDone) startTutorial(); else startLevel('hub'); }

function entradaUpdate(dt){ if(scene==='splash'){ updateSplash(dt); return true; } if(scene==='cine'){ updateCine(dt); return true; } if(scene==='reward'){ updateReward(dt); return true; } if(scene==='smap'){ updateSmap(dt); return true; } updateTutorial(); return false; }
function entradaRender(){ if(scene==='splash'){ drawSplash(); return true; } if(scene==='cine'){ drawCine(); return true; } if(scene==='reward'){ drawReward(); return true; } if(scene==='smap'){ drawSmap(); return true; } return false; }
scene = 'splash';
window.__entrada = {openSmap, startFinale, openReward, set splashT(v){ splashT=v; }, openCine, startTutorial, firstStart, get cine(){return cine;}, cineNext, rotCheck};

/* Altavoz del libro: cuenta "Qué ha pasado" con la voz de la intro (assets/voz_historia.mp3). Solo sale si el archivo existe. */
const STV={a:null,ok:false,on:false,x:0,y:0};
(function(){ try{ const a=new Audio('assets/voz_historia.mp3'); a.preload='auto'; a.addEventListener('canplaythrough',()=>{ STV.ok=true; }); a.addEventListener('ended',()=>{ STV.on=false; }); a.addEventListener('error',()=>{ STV.ok=false; }); STV.a=a; }catch(e){} })();
function stvStop(){ if(STV.a && STV.on){ try{ STV.a.pause(); STV.a.currentTime=0; }catch(e){} } STV.on=false; }
function stvToggle(){ if(!STV.ok) return; if(STV.on){ stvStop(); return; } try{ STV.a.currentTime=0; STV.a.muted=Sfx.muted; STV.a.volume=1; STV.a.play().catch(()=>{}); STV.on=true; }catch(e){} }
{ const u0=updateStory, d0=drawStory;
  updateStory=function(){ STV.x=BKL.x+BKL.w-26; STV.y=BKL.y+28;
    if(storyPage===0 && STV.ok && !(typeof albumFlip!=='undefined' && albumFlip) && click && hit(STV.x-22,STV.y-22,44,44)){ stvToggle(); return; }
    const p=storyPage; u0(); if(scene!=='story' || storyPage!==p) stvStop(); };
  drawStory=function(){ d0(); if(storyPage!==0 || !STV.ok || (typeof albumFlip!=='undefined' && albumFlip)) return;
    const x=STV.x, y=STV.y, pu=STV.on?1+Math.sin(gt*7)*0.06:1; g.save(); g.translate(x,y); g.scale(pu,pu);
    g.fillStyle='#1f1a5c'; g.beginPath(); g.arc(0,0,19,0,7); g.fill(); g.strokeStyle='#DDF3FF'; g.lineWidth=2.5; g.stroke();
    g.fillStyle='#FFF6DE'; g.beginPath(); g.moveTo(-9,-4); g.lineTo(-4,-4); g.lineTo(2,-9); g.lineTo(2,9); g.lineTo(-4,4); g.lineTo(-9,4); g.closePath(); g.fill();
    g.strokeStyle='#FFF6DE'; g.lineWidth=2.2; g.lineCap='round';
    if(STV.on){ g.beginPath(); g.arc(3,0,5,-0.8,0.8); g.stroke(); g.beginPath(); g.arc(3,0,9,-0.8,0.8); g.stroke(); } else { g.beginPath(); g.arc(3,0,5,-0.8,0.8); g.stroke(); }
    g.restore(); }; }

// ---------------- móvil: pantalla completa ----------------
// Al primer toque el juego pide pantalla completa y apaisado; un botón en la franja lateral permite entrar y salir.
(function(){ if(!isTouch) return; const d=document.documentElement, D=document;
  const isFs=()=>!!(D.fullscreenElement||D.webkitFullscreenElement);
  const can=()=>!!(d.requestFullscreen||d.webkitRequestFullscreen) && D.fullscreenEnabled!==false;
  function goFs(){ if(isFs()||!can()) return; try{ const p=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen();
      Promise.resolve(p).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}).then(()=>setTimeout(()=>{ fit(); rotCheck(); },300)); }catch(e){} }
  function outFs(){ try{ (D.exitFullscreen||D.webkitExitFullscreen).call(D); }catch(e){} }
  const b=D.createElement('div'); b.id='fsb'; b.setAttribute('role','button'); b.setAttribute('aria-label','Pantalla completa'); b.textContent='⛶';
  b.style.cssText='position:fixed;z-index:60;display:none;width:44px;height:44px;border-radius:50%;border:2px solid #FFC83D;background:#1f1b5ccc;color:#FFF6DE;font:700 22px sans-serif;align-items:center;justify-content:center;touch-action:none';
  D.body.appendChild(b);
  /* En táctil el permiso de pantalla completa llega al LEVANTAR el dedo, no al apoyarlo: se pide ahí, y se repite en cada toque
     hasta conseguirlo (dentro de Genially el juego no tiene franjas y los mandos solo caben a pantalla completa). Si el jugador sale con el botón, no se insiste. */
  let optOut=false;
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); });
  b.addEventListener('pointerup',e=>{ e.preventDefault(); e.stopPropagation(); if(isFs()){ optOut=true; outFs(); } else { optOut=false; goFs(); } });
  const tryFs=e=>{ if(optOut||e.target===b||isFs()) return; goFs(); };
  addEventListener('pointerup',tryFs,true); addEventListener('touchend',tryFs,true); addEventListener('click',tryFs,true);
  function place(){ const r=cv.getBoundingClientRect(), bar=innerWidth-r.right; if(!can()||(bar<52&&isFs())){ b.style.display='none'; return; }
    b.style.display='flex'; b.style.left=(bar>=52?r.right+(bar-44)/2:r.right-52)+'px'; b.style.top=Math.max(8,r.top+8)+'px'; b.textContent=isFs()?'✕':'⛶'; }
  setInterval(place,400); addEventListener('resize',place); D.addEventListener('fullscreenchange',()=>setTimeout(()=>{ fit(); place(); },200));
})();
