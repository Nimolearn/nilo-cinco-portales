"use strict";
// ============================================================
//  ENTRADA AL JUEGO: aviso de girar el móvil, "Nimolearn presenta",
//  vídeo de introducción y tutorial de controles.
// ============================================================
{ const im = new Image(); im.src = 'assets/nimolearn.png'; IMG.nimolearn = im; }

// ---------------- móvil: siempre apaisado (16:9) ----------------
const rotEl = document.getElementById('rot');
function rotCheck(){ const portrait = isTouch && innerHeight > innerWidth*1.05; rotEl.style.display = portrait ? 'flex' : 'none'; return portrait; }
addEventListener('resize', rotCheck); addEventListener('orientationchange', ()=>setTimeout(rotCheck,200)); rotCheck();
document.getElementById('rotBtn').addEventListener('click', ()=>{ const d = document.documentElement;
  try{ const p = d.requestFullscreen ? d.requestFullscreen() : (d.webkitRequestFullscreen ? d.webkitRequestFullscreen() : null);
    Promise.resolve(p).then(()=>screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(()=>{}).then(()=>setTimeout(()=>{ fit(); rotCheck(); },300)); }catch(e){} });

// ---------------- "Nimolearn presenta" ----------------
let splashT = 0;
function updateSplash(dt){ if(!assetsReady) return; splashT += dt; if(splashT>3.4 || (splashT>0.5 && (click||pressed.act||pressed.jump||pressed.pause))){ scene='title'; tTitle=0; } }
function drawSplash(){ g.fillStyle='#120f33'; g.fillRect(0,0,W,H); const t=splashT, a=clamp(t/0.6,0,1)*clamp((3.4-t)/0.5,0,1), k=0.92+0.08*(1-Math.pow(1-clamp(t/1.2,0,1),3));
  g.globalAlpha=a; const gr=g.createRadialGradient(W/2,250,30,W/2,290,520); gr.addColorStop(0,'#4A42B8'); gr.addColorStop(0.55,'#241F6E'); gr.addColorStop(1,'#120f3300'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  const im=IMG.nimolearn; if(ok(im)){ const h=430*k, w=h*im.naturalWidth/im.naturalHeight; g.imageSmoothingQuality='high'; g.drawImage(im,W/2-w/2,296-h/2,w,h); }
  g.globalAlpha=a*clamp((t-0.9)/0.5,0,1); text('P R E S E N T A',W/2,590,30,C.sun,'center',FONT_T); g.globalAlpha=1; }

// ---------------- vídeo de introducción ----------------
// Cada escena dura lo que su texto; si existe assets/voz_intro.mp3 (CINE_VOICE) manda la voz.
const CINE_VOICE = null;   // p. ej. {src:'assets/voz_intro.mp3', cues:[0,9.5,17,24,31.5]}
const CINE = [
  {k:'reino', t:'Hace mucho tiempo, en el Reino de las Ideas, aprender era una fiesta. Cinco orbes llenaban de color cada rincón: Curiosidad, Imaginación, Valor, Constancia e Ingenio.'},
  {k:'gris',  t:'Hasta que llegó el Sr. Aburrido. Robó los orbes, los escondió tras cinco portales... y lo volvió todo gris.'},
  {k:'mundos',t:'Un bosque, un lago, un volcán, una cumbre helada y una gruta de cristal. En cada mundo, un guardián hechizado vigila su orbe.'},
  {k:'nilo',  t:'Pero un zorro pequeño y muy curioso no piensa quedarse quieto. Se llama Nilo. Y con Chispa a su lado, va a devolver el color al reino.'},
  {k:'titulo',t:'Salta, nada, escala y, sobre todo... pregunta. Esta es la historia de Nilo y los Cinco Portales.'},
];
const ORB_NAMES = ['Curiosidad','Imaginación','Valor','Constancia','Ingenio'], ORB_COLS = ['#7BD66A','#5BC8F5','#FF9F43','#DDF3FF','#B48CFF'];
const CINE_END = [
  {k:'color', t:'El último orbe se encendió... y el color volvió a cada rincón del Reino de las Ideas.'},
  {k:'mundos',t:'Cinco mundos, cinco guardianes libres y un castillo que ya nunca más será gris.'},
  {k:'nilo',  t:'Y todo porque un zorro curioso no dejó de preguntar. Ese zorro eras tú.'},
  {k:'stats', t:'Esto es lo que te llevas del viaje. Nadie te lo puede quitar.'},
  {k:'titulo',t:'Gracias por jugar. Ahora te toca a ti: lo que has aprendido sirve para crear tu propio juego.'},
];
let cine = null;
function cineDur(i){ if(cine.voice && CINE_VOICE.cues){ const c=CINE_VOICE.cues; return (i+1<c.length ? c[i+1] : (cine.voice.duration||c[i]+8)) - c[i]; } return 2.6 + cine.sc[i].t.length*0.058; }
function openCine(done, script){ cine = {i:0, t:0, done, voice:null, sc:script||CINE}; scene='cine'; Sfx.music(script?'win':'hub');
  if(CINE_VOICE && !script){ try{ const a=new Audio(CINE_VOICE.src); a.volume=1; a.muted=Sfx.muted; a.play().catch(()=>{}); cine.voice=a; }catch(e){} } }
function closeCine(){ if(cine.voice){ try{ cine.voice.pause(); }catch(e){} } const d=cine.done; cine=null; d&&d(); }
function cineNext(){ cine.i++; cine.t=0; if(cine.i>=cine.sc.length){ closeCine(); return; } if(cine.voice && CINE_VOICE.cues){ try{ cine.voice.currentTime=CINE_VOICE.cues[cine.i]; }catch(e){} } }
function updateCine(dt){ cine.t += dt;
  if(pressed.pause || (click && hit(1090,24,166,48))){ Sfx.play('select'); closeCine(); return; }
  if(cine.t>0.4 && (click||pressed.act||pressed.jump)){ Sfx.play('select'); cineNext(); return; }
  if(cine.t >= cineDur(cine.i)) cineNext(); }
function cineBG(im, z, px){ if(!ok(im)){ g.fillStyle='#1F1B5C'; g.fillRect(0,0,W,H); return; } const s=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z, w=im.naturalWidth*s, h=im.naturalHeight*s; g.drawImage(im,(W-w)/2+px,(H-h)/2,w,h); }
function cineGrey(a){ if(a<=0) return; g.save(); g.globalAlpha=a; g.globalCompositeOperation='saturation'; g.fillStyle='#777'; g.fillRect(0,0,W,H); g.globalCompositeOperation='source-over'; g.globalAlpha=a*0.35; g.fillStyle='#3a3a48'; g.fillRect(0,0,W,H); g.restore(); }
function cineOrb(x,y,r,col,a){ g.save(); g.globalAlpha=a; const gl=g.createRadialGradient(x,y,2,x,y,r*2.2); gl.addColorStop(0,col+'cc'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,r*2.2,0,7); g.fill();
  if(ok(IMG.orb)) g.drawImage(IMG.orb,x-r,y-r,r*2,r*2); else { g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } g.restore(); }
function drawCine(){ const sc=cine.sc[cine.i], t=cine.t, d=cineDur(cine.i), u=clamp(t/d,0,1), z=1.04+u*0.07;
  if(sc.k==='reino'){ cineBG(IMG.plaza,z,-u*20);
    ORB_NAMES.forEach((n,i)=>{ const a=clamp((t-0.6-i*0.45)/0.5,0,1), x=250+i*195, y=250-Math.sin(i/4*Math.PI)*70+Math.sin(gt*2+i)*8; cineOrb(x,y,34,ORB_COLS[i],a); g.globalAlpha=a; outlined(n,x,y+62,22,C.cream,C.ink); g.globalAlpha=1; });
    if(ok(IMG.chispa)) spr(IMG.chispa,180,480+Math.sin(gt*3)*8,120); }
  else if(sc.k==='color'){ cineBG(IMG.plaza,z,0); const G=560, b=i=>Math.abs(Math.sin(gt*5+i))*-20;
    for(let i=0;i<60;i++){ g.fillStyle=['#FFC93C','#5BD6A0','#FF5A5F','#3DA9FC','#B48CFF'][i%5]; g.fillRect((i*137+gt*60)%W,(i*71+gt*(80+i*3))%H,8,14); }
    if(ok(IMG.vera)) spr(npcImg('vera','happy'),330,G+b(1),npcH('vera','happy',190)); if(ok(IMG.nilo_idle)) spr((ok(IMG.nilo_dance)?IMG.nilo_dance:IMG.nilo_idle),560,G+b(0),190);
    if(ok(IMG.b_castillo_happy)) spr(IMG.b_castillo_happy,790,G-20+b(2),240); if(ok(IMG.bombo)) spr(npcImg('bombo','happy'),1010,G+b(3),npcH('bombo','happy',210)); if(ok(IMG.chispa)) spr(IMG.chispa,660,300+Math.sin(gt*3)*10,100);
    ORB_COLS.concat('#FFD23F').forEach((c,i)=>{ const a=gt*1.2+i*Math.PI/3; cineOrb(640+Math.cos(a)*250,190+Math.sin(a)*50,24,c,clamp(t-0.3*i,0,1)); }); }
  else if(sc.k==='stats'){ cineBG(IMG.cover,z,0); g.fillStyle='#120f33cc'; g.fillRect(0,0,W,H); const r=socRecord(), p=save.profile||{name:'Nilo',badge:0,country:0};
    g.fillStyle='#2B2680'; rr(290,130,700,380,28); g.fill(); g.strokeStyle=C.sun; g.lineWidth=5; rr(290,130,700,380,28); g.stroke();
    drawBadge(p.badge,372,200,42,true); outlined(p.name,440,188,40,C.cream,C.ink,'left'); text(`Nivel ${r.level} · ${r.points} puntos`,442,228,20,C.sun,'left',FONT_T);
    [['Orbes de idea',`${Math.min(6,r.orbs)} de 6`],['Cartas del álbum',`${r.cards} de ${QUESTIONS.length}`],['Gemas',String(r.gems)],['Aciertos en los repasos',r.rvTot?`${r.rvOk} de ${r.rvTot}`:'Sin hacer']].forEach((row,i)=>{ const a=clamp((t-0.5-i*0.35)/0.4,0,1), y=292+i*52; g.globalAlpha=a; g.fillStyle='#1F1B5C'; rr(330,y-22,620,44,14); g.fill(); text(row[0],352,y,21,C.cream,'left',FONT_T); text(row[1],928,y,22,C.sun,'right',FONT_T); g.globalAlpha=1; }); }
  else if(sc.k==='gris'){ cineBG(IMG.plaza,z,u*20); cineGrey(clamp((t-1.2)/2.2,0,1));
    ORB_NAMES.forEach((n,i)=>{ const k=clamp((t-1.0-i*0.25)/1.4,0,1); if(k<1) cineOrb(250+i*195+(640-(250+i*195))*k, 250-Math.sin(i/4*Math.PI)*70+(300-250)*k - k*120, 34*(1-k*0.6), ORB_COLS[i], 1-k*0.9); });
    if(ok(IMG.aburrido)){ const k=clamp(t/0.9,0,1); spr(IMG.aburrido,640,560-(1-k)*-260+Math.sin(gt*1.6)*10-80,340*k+1); } }
  else if(sc.k==='mundos'){ g.fillStyle='#120f33'; g.fillRect(0,0,W,H); const bgs=['bg','lago_bg','volcan_bg','cumbre_bg','gruta_bg'], nm=['Bosque Brote','Lago Espejo','Volcán de Brasa','Cumbre Helada','Gruta de Cristal'], sw=W/5;
    bgs.forEach((b,i)=>{ const k=clamp((t-0.2-i*0.55)/0.6,0,1), e=1-Math.pow(1-k,3), im=IMG[b]; if(k<=0) return; g.save(); g.beginPath(); g.rect(i*sw+3,(1-e)*H,sw-6,H); g.clip();
      if(ok(im)){ const s=H/im.naturalHeight*1.06, w=im.naturalWidth*s; g.drawImage(im,i*sw+sw/2-w/2-u*30,(1-e)*H-10,w,H*1.06); } else { g.fillStyle=ORB_COLS[i]; g.fillRect(i*sw,0,sw,H); }
      const gd=g.createLinearGradient(0,H-330,0,H); gd.addColorStop(0,'#120f3300'); gd.addColorStop(1,'#120f33ee'); g.fillStyle=gd; g.fillRect(i*sw,H-330,sw,330); g.restore();
      g.globalAlpha=e; cineOrb(i*sw+sw/2,330+Math.sin(gt*2+i)*8,30,ORB_COLS[i],e); outlined(nm[i],i*sw+sw/2,430,21,C.cream,C.ink); g.globalAlpha=1; }); }
  else if(sc.k==='nilo'){ cineBG(IMG.bg,z,-u*40); const fi=Math.floor(gt*12)%8, im=IMG['nilo_r'+fi], x=-80+clamp(t/2.2,0,1)*520, idle=t>2.2;
    g.fillStyle='#00000033'; g.beginPath(); g.ellipse(x,560,70,14,0,0,7); g.fill();
    if(idle && cine.sc===CINE_END && ok(IMG.nilo_win2)) spr(IMG.nilo_win2,x,560,250,false,1,1+Math.sin(gt*3)*0.015); else if(idle && ok(IMG.nilo_idle)) spr(IMG.nilo_idle,x,560,230,false,1,1+Math.sin(gt*3)*0.015); else if(ok(im)) spr(im,x,560,250);
    if(ok(IMG.chispa)) spr(IMG.chispa,x+190,360+Math.sin(gt*3)*10,110); }
  else { cineBG(IMG.cover,z,0); g.fillStyle='#120f3355'; g.fillRect(0,0,W,H); const im=IMG.logo, k=clamp(t/0.8,0,1), e=1-Math.pow(1-k,3); if(ok(im)){ const h=360*(0.7+0.3*e), w=h*im.naturalWidth/im.naturalHeight; g.globalAlpha=e; g.drawImage(im,W/2-w/2,270-h/2,w,h); g.globalAlpha=1; } }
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
  sign(780, tutKey('ESPACIO para saltar. Si mantienes, saltas más alto','✕ para saltar. Si mantienes, saltas más alto','⤒ para saltar. Si mantienes, saltas más alto'));
  gnd(1040,760); gemRow(900,G-110,4,44,50); plat(1240,G-130,170); gemRow(1262,G-170,4);
  // 3. enemigos
  sign(1480,'Salta encima de los enemigos para derrotarlos');
  lv.enemies.push({type:'bud',x:1640,y:G-40,w:46,h:40,vx:-60,alive:true,t:0,x0:1640,y0:G-40,squash:0,mode:'calm',mt:0,cd:1});
  // 4. girar y rodar: cajas
  gnd(1920,900); gemRow(1812,G-120,3,40,50);
  sign(2030, tutKey('X para girar y SHIFT para rodar: rompen las cajas','□ para girar y ○ para rodar: rompen las cajas','🌀 para girar y ⟳ para rodar: rompen las cajas'));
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
    dialog={i:0,lines:[{who:'vera',t:'¡Hola! Soy Vera. Guardo tu álbum: cada cofre esconde una pregunta y, si la aciertas, te llevas una carta.'},{who:'bombo',t:'Y yo soy Bombo. Tráeme gemas a mi forja de la plaza y te fabrico mejoras: doble salto, imán, escupefuego...'},{who:'chispa',t:'¡Ya sabes moverte! Cruza la puerta de luz: te espera la Plaza de los Portales.'}],done:()=>{}}; scene='dialog'; }
  if(P.x+P.w/2 > L.goal.x){ save.wallet=(save.wallet||0)+(run?run.gems:0); save.tutEnd=true; persist(); Sfx.play('win'); startLevel('hub'); } }
function drawTutorialProps(){ if(!L.friends) return; const G=L.ground;
  for(const f of L.friends){ const near=Math.abs(P.x-f.x)<330, im=npcImg(f.who,near?'hi':''); if(ok(im)) spr(im, f.x-cam.x, G-cam.y+4, npcH(f.who, near?'hi':'', f.who==='vera'?150:170), P.x>f.x); }
  const x=L.goal.x-cam.x, y=G-cam.y; if(x>-200 && x<W+200){ const p=0.5+0.5*Math.sin(gt*3); const gl=g.createRadialGradient(x,y-110,10,x,y-110,210); gl.addColorStop(0,'#FFF6C8ee'); gl.addColorStop(0.5,'#FFD86B66'); gl.addColorStop(1,'#FFD86B00'); g.fillStyle=gl; g.fillRect(x-220,y-330,440,340);
    g.fillStyle='#FFFBE6'; g.beginPath(); g.ellipse(x,y-105,52+p*4,104+p*4,0,0,7); g.fill(); g.strokeStyle=C.sun; g.lineWidth=8; g.stroke();
    outlined('Plaza de los Portales',x,y-240,22,C.cream,C.ink); } }

// ---------------- recompensa final ----------------
// Carpeta pública de Drive con el "cómo se hizo": arte, historia, mecánicas, herramientas y prompts.
const REWARD_URL = 'https://drive.google.com/drive/folders/19C6A3tkyELhWzOYnBBVaSl8yu0rnDL-N?usp=sharing';
let rw = null;
function openReward(from){ rw = {t:0, from:from||'results', opened:false}; scene='reward'; Sfx.play('win'); }
function startFinale(){ openCine(()=>openReward('results'), CINE_END); }
function rewardOpen(){ if(!REWARD_URL) return; rw.opened=true; save.rewardSeen=true; persist(); Sfx.play('open'); try{ window.open(REWARD_URL,'_blank','noopener'); }catch(e){} }
function updateReward(dt){ rw.t+=dt; if(rw.t<0.6) return;
  if(click){ if(hit(390,470,500,84)) rewardOpen(); else if(hit(515,580,250,56)){ const f=rw.from; rw=null; scene=f; } return; }
  if(pressed.act||pressed.jump) rewardOpen(); else if(pressed.pause||pressed.roll){ const f=rw.from; rw=null; scene=f; } }
function drawReward(){ cineBG(IMG.cover,1.06,0); g.fillStyle='#120f33d8'; g.fillRect(0,0,W,H); const t=rw.t, k=1-Math.pow(1-clamp(t/0.7,0,1),3);
  g.save(); g.translate(W/2,250); for(let i=0;i<14;i++){ g.rotate(Math.PI/7); g.fillStyle = i%2 ? '#FFD23F22' : '#FFD23F0d'; g.beginPath(); g.moveTo(0,0); g.arc(0,0,620,gt*0.25,gt*0.25+Math.PI/14); g.closePath(); g.fill(); } g.restore();
  for(let i=0;i<50;i++){ g.fillStyle=['#FFC93C','#5BD6A0','#FF5A5F','#3DA9FC','#B48CFF'][i%5]; g.fillRect((i*137+gt*60)%W,(i*71+gt*(80+i*3))%H,8,14); }
  outlined('¡Lo has conseguido!',W/2,96,64*k+1,C.sun,C.ink,'center',10);
  if(ok(IMG.chest)){ const h=170*k+1, bob=Math.sin(gt*3)*6; spr(IMG.chest,W/2,330+bob,h); } if(ok(IMG.nilo_idle)) spr((ok(IMG.nilo_win)?IMG.nilo_win:IMG.nilo_idle),420,345-Math.abs(Math.sin(gt*4))*22,190,false); if(ok(IMG.chispa)) spr(IMG.chispa,850,250+Math.sin(gt*3)*8,96);
  text('Tu recompensa: el cofre del creador',W/2,382,28,C.cream,'center',FONT_T);
  wrapText('Dentro está todo lo que hay detrás del juego: los personajes y escenarios, la historia, cómo funciona cada mecánica, las herramientas usadas y los prompts. Para que crees el tuyo.',860,`800 18px ${FONT_B}`).forEach((l,i)=>text(l,W/2,418+i*24,18,'#ffffffdd','center',FONT_B,800));
  socBtn(390,470,500,84, REWARD_URL ? (rw.opened ? 'Abrir otra vez la recompensa ▸' : 'Abrir mi recompensa ▸') : 'Recompensa en preparación', true, true);
  socBtn(515,580,250,56,'Seguir ▸',false,false);
  text(isTouch?'Se abre una carpeta de Google Drive en otra pestaña':'ENTER abre la carpeta de Google Drive en otra pestaña · ESC para seguir',W/2,676,15,'#ffffffaa','center'); }

// ---------------- flujo de la primera partida ----------------
function firstStart(){ if(!save.seenIntro){ openCine(()=>{ save.seenIntro=true; persist(); if(!save.tutDone) startTutorial(); else startLevel('hub'); }); } else if(!save.tutDone) startTutorial(); else startLevel('hub'); }

function entradaUpdate(dt){ if(scene==='splash'){ updateSplash(dt); return true; } if(scene==='cine'){ updateCine(dt); return true; } if(scene==='reward'){ updateReward(dt); return true; } updateTutorial(); return false; }
function entradaRender(){ if(scene==='splash'){ drawSplash(); return true; } if(scene==='cine'){ drawCine(); return true; } if(scene==='reward'){ drawReward(); return true; } return false; }
scene = 'splash';
window.__entrada = {startFinale, openReward, set splashT(v){ splashT=v; }, openCine, startTutorial, firstStart, get cine(){return cine;}, cineNext, rotCheck};
