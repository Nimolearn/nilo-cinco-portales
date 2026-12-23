// mercado.js: segunda pantalla de la plaza. Calle del mercado con la forja de Bombo, vecinos que hablan y, al fondo, el portón del Castillo Gris.
loadImgs(['raton','raton_talk','raton_happy','ardilla','ardilla_talk','ardilla_happy','raton_scared','raton_sad','ardilla_scared','ardilla_sad']); loadImgs(['bg_mercado'],'jpg');
let merc=null;
const MER_FY=666, MER_ARCH=1118;
const MER_NPC=[
  {id:'bombo', x:276, y:592, h:190, name:'Bombo'},
  {id:'raton', x:574, y:588, h:152, name:'Don Queso'},
  {id:'ardilla', x:852, y:590, h:128, name:'Piskis'}];
const MER_CURIO=['"¿Sabías que jugando se recuerda mejor? Lo que se practica con ganas, se queda."','"Un buen reto no es ni muy fácil ni muy difícil: es el que casi te sale."','"Equivocarse en un juego no cuesta nada, y por eso se aprende tanto."','"Las insignias gustan, pero lo que engancha de verdad es notar que mejoras."','"Antes de contestar, lee la situación del recuadro: ahí está media respuesta."',
 '"Un consejo: si fallas una pregunta, no pasa nada. Vuelve a leerla despacio y verás el truco."','"Las ideas se parecen a las gemas: cuantas más juntas, más brillan."','"Quien explica algo a otro lo aprende dos veces. Cuéntale a Chispa lo que sepas."','"Tres aciertos seguidos y los cofres dan el triple. La calma es tu mejor poder."','"De joven yo corría mucho. Ahora leo mucho, que cansa menos y llega más lejos."','"Cada mundo tiene su truco. Mira primero, salta después."','"Jugar en equipo enseña cosas que ningún libro trae: esperar, ayudar y celebrar."','"Si algo te aburre, cámbiale las reglas. Así nacieron casi todos los juegos."','"Los guardianes no eran malos. Solo habían olvidado su idea. A cualquiera le pasa."','"Un mapa no sirve si no te fijas en el camino. Con los apuntes pasa igual."','"Descansar también es parte de aprender. Hasta mis orejas necesitan siesta."'];
const MER_PIPA2=['¿Has visto tu ficha arriba a la izquierda en el menú? Pasa el cursor, tócala y cambias de avatar. ¡Yo también salgo!','En tu ficha puedes poner tu país. Y si no está, lo escribes tú.','"¿Sabes qué hay detrás del principio de cada mundo? Yo sí. No te lo digo. Bueno, mira detrás."','"He contado las nubes hasta el castillo. Son muchas. Perdí la cuenta en la tres."','"Si liberas a una chispita, te sigue un rato cantando. Son muy pesadas. Me encantan."','"Vera dice que soy inquieta. No es verdad. ¿Qué decía? ¡Mira, una bellota!"','"El otro día vi al señor Aburrido bostezar. Se le escapó una sonrisa. No se lo cuentes."','"Bombo me hizo un casco de bellota. Me queda grande. Vivo dentro."','"Hay quien rueda con la R. Yo ruedo sin querer. Cuesta abajo, sobre todo."','"Dicen que el halcón de la Cumbre fue pollito. Me cuesta creerlo."','"Guardo nueces para el invierno. Y para el verano. Y por si acaso."','"¿Las gemas se comen? Pregunto por una amiga."','"Una vez acerté tres preguntas seguidas. Eran sobre nueces, eso sí."','"Si ves una jaula, dale un golpe. Dentro siempre hay alguien con prisa por salir."'];
const MER_PIPA=['"¡Nilo! ¿Has visto mi bellota? Ah, que la tengo en las manos."','"Dicen que bajo el suelo de algunos mundos hay cosas escondidas. Yo no he dicho nada."','"Bombo ronca cuando forja. Bueno, y cuando no forja."','"Una vez subí por las nubes hasta el castillo. Bueno, hasta la segunda nube."','"Si ves una pared rara, dale un buen empujón rodando. A mí me funcionó con una nuez."','"Don Queso lo sabe todo. Yo sé dónde están las nueces, que también es saber."','"¿Te cuento un secreto? Las nubes doradas te devuelven el salto. ¡Chitón!"'];
const MAPA_PRECIO=250;   /* por mundo: los seis suman 1500 */
function mapaHas(w){ return !!((save.up&&save.up.mapa) || (save.mapas&&save.mapas[w]) || window.NILO_PRUEBA); }
function mapaAny(){ return Object.keys(SEC).some(mapaHas); }
const MER_HI={bombo:['¡Hombre, Nilo!','¿Qué te forjo hoy?','¡Pasa, pasa!'], raton:['¡Buenas tardes, Nilo!','¡Qué alegría verte!','¿Vienes a por una idea?'], ardilla:['¡Nilo, Nilo, Nilo!','¡Eh! ¿Tienes nueces?','¡Hola, zorrito!']};
// frases sin repetir: cada vecino gasta su bolsa entera antes de volver a empezar (se guarda en la partida)
function merBag(key,n){ const B=save.merBag||(save.merBag={}); let b=B[key]; if(!b||!b.length){ b=[...Array(n).keys()]; for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } } const k=b.pop(); B[key]=b; if(typeof persist==='function') persist(); return k; }
function merLiebreLine(){ const ideas=[]; if(typeof TEMAS!=='undefined') TEMAS.forEach(T=>T.ideas.forEach(id=>ideas.push('"'+T.t+': '+id.replace(/"/g,'')+'"'))); const all=ideas.concat(MER_CURIO); return all[merBag('lia',all.length)%all.length]; }
function merPipaLine(){ const all=MER_PIPA.concat(MER_PIPA2); return all[merBag('pipa',all.length)%all.length]; }
function startMercado(from){ merc={t:0, npc:MER_NPC.map(n=>({...n,fs:-1,hop:0,talk:0,pi:0})), say:null, fade:0, parts:[]};
  scene='mercado'; parts=[]; floaters=[]; Sfx.music('hub'); P.reset(from==='arch'?MER_ARCH-150:40, MER_FY-P.h); P.face=from==='arch'?-1:1; cam.x=0; cam.y=0; salaZero(); P.rolling=0; }
function merSay(n,t){ t=String(t).replace(/^"|"$/g,''); merc.say={n,t,ch:0,life:Math.max(3.6,t.length*0.07+1.6)}; n.talk=merc.say.life; n.hop=0.3; Sfx.play('select'); }
function updateMercado(dt){ const m=merc; m.t+=dt;
  if(m.reto){ merRetoUpdate(dt); return; }
  if(m.deal){ merDealUpdate(dt); return; }
  if(click && hit(W-230,H-62,48,48)){ click=null; m.paused=true; pauseSel=0; scene='pause'; Sfx.play('select'); return; }   /* menú y mochila, igual que en la plaza */
  if(click && hit(W-174,H-62,48,48)){ click=null; openShop('mercado'); return; }
  if(pressed.pause){ merc=null; startLevel('hub'); P.x=W-170; P.face=-1; return; }
  if(m.fade>0){ m.fade+=dt*1.6; if(m.fade>=1){ const dir=m.direct; merc=null; if(dir || typeof startSala!=='function') startLevel('castillo'); else startSala(); } return; }
  if(typeof pescaUpdate==='function' && pescaUpdate(dt)) return;
  salaMove(dt); P.y+=P.vy*dt; if(P.y+P.h>=MER_FY){ P.y=MER_FY-P.h; P.vy=0; P.onGround=true; } else P.onGround=false;
  if(P.x<-34){ merc=null; startLevel('hub'); P.x=W-170; P.face=-1; return; } P.x=Math.min(P.x,W-P.w-18);
  const px=P.x+P.w/2; let near=null;
  for(const n of m.npc){ const dx=px-n.x, want=dx>=0?1:-1; n.fs+=clamp(want-n.fs,-dt*7,dt*7); n.near=Math.abs(dx)<92; if(n.near) near=n; const close=Math.abs(dx)<215; if(close && !n.greet && !m.say){ n.greet=true; const G0=MER_HI[n.id]; merSay(n,G0[Math.floor(Math.random()*G0.length)]); m.say.life=2.2; m.say.greet=true; Sfx.npc(n.id,'hola'); } if(!close && Math.abs(dx)>300){ if(n.greet && n.spoke){ Sfx.npc(n.id,'adios'); n.spoke=false; } n.greet=false; } if(n.hop>0) n.hop-=dt; if(n.talk>0) n.talk-=dt; }
  m.archNear=Math.abs(px-MER_ARCH)<70;
  if(m.say){ m.say.ch+=dt*46; m.say.life-=dt; if(m.say.life<=0) m.say=null; }
  { const n=m.npc.find(q=>q.id==='ardilla'); if(n && click && hit(n.x-90,n.y-n.h-60,180,50)){ click=null; m.say=null; m.deal={n,t:0,msg:null,sel:0}; Sfx.play('select'); return; } }
  if(near && near.id==='raton' && pressed.fire && typeof dailyNow==='function'){ delete pressed.fire; near.spoke=true; Sfx.npc('raton','habla'); m.say=null; m.reto={t:0}; return; }   /* C junto a Don Queso: pergamino del reto del día */
  if(near && near.id==='ardilla' && pressed.fire){ delete pressed.fire; m.say=null; m.deal={n:near,t:0,msg:null,sel:0}; Sfx.play('select'); return; }
  if(pressed.act && near){ if(m.say && m.say.n===near && !m.say.greet && m.say.ch<m.say.t.length){ m.say.ch=999; return; }
    near.spoke=true; Sfx.npc(near.id,'habla');
    if(near.id==='bombo'){ openShop('mercado'); return; }
    if(near.id==='ardilla' && !near.mapTold){ near.mapTold=true; merSay(near, mapaAny()?MAPA_AYUDA:'Psst... Vendo mapas de secretos, uno por mundo. Pulsa C y te enseño mi tienda.'); return; }
    near.told=(near.told||0)+1; if(near.told>2){ merSay(near, near.id==='raton'?'"Por hoy ya está bien de lecciones. Vuelve cuando quieras, aquí estaré."':'"¡Uy, qué tarde! Tengo que esconder esta bellota. Vuelve cuando quieras."'); return; }
    if(near.id==='raton'){ merSay(near, merLiebreLine()); return; }
    merSay(near, merPipaLine()); return; }
  if(m.archNear && (pressed.up||pressed.act) && !near){ m.direct=!!(pressed.act && !pressed.up && atajosOn()); Sfx.play('portal'); m.fade=0.01; } }
function merBubble(n,t,full){ g.font=`800 17px ${FONT_B}`; const maxW=360, lines=wrapText(t,maxW,`800 17px ${FONT_B}`); let tw=0; for(const l of lines) tw=Math.max(tw,g.measureText(l).width); const bw=tw+44, bh=lines.length*23+46, bx=clamp(n.x-bw/2,16,W-bw-16), by=n.y-n.h-bh-26;
  g.save(); g.fillStyle='#FFF6DE'; g.strokeStyle='#3B2416'; g.lineWidth=5; g.lineJoin='round'; g.beginPath(); rr(bx,by,bw,bh,20); g.stroke(); g.fill();
  g.beginPath(); g.moveTo(n.x-14,by+bh-3); g.quadraticCurveTo(n.x-4,by+bh+14,n.x+4,by+bh+26); g.quadraticCurveTo(n.x+8,by+bh+10,n.x+18,by+bh-3); g.stroke(); g.fill(); g.fillRect(n.x-13,by+bh-8,30,7);
  text(n.name,bx+22,by+19,14,'#8A3B2A','left',FONT_T); let shown=Math.floor(full), y=by+44; for(const l of lines){ const s=l.slice(0,Math.max(0,shown)); shown-=l.length+1; if(s) text(s,bx+22,y,17,'#3B2414','left',FONT_B,800); y+=23; } g.restore(); }
function merPost(x,y,label,dir){ g.save(); g.lineCap='round'; g.strokeStyle='#22140c'; g.lineWidth=15; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-116); g.stroke(); const pg=g.createLinearGradient(x-6,0,x+6,0); pg.addColorStop(0,'#b07a46'); pg.addColorStop(1,'#6f4423'); g.strokeStyle=pg; g.lineWidth=10; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-116); g.stroke(); g.lineCap='butt';
  g.translate(x,y-102+Math.sin(gt*2.4)*2); g.rotate(dir*0.05); g.font=`800 17px ${FONT_T}`; const bw=Math.max(130,g.measureText(label).width+44), bh=40; g.lineJoin='round'; g.save(); g.scale(dir,1); g.beginPath(); g.moveTo(bw/2-22,-bh/2-9); g.lineTo(bw/2+14,0); g.lineTo(bw/2-22,bh/2+9); g.lineTo(bw/2-22,bh/2); g.quadraticCurveTo(-bw/2-6,bh/2+3,-bw/2,bh/2-8); g.lineTo(-bw/2,-bh/2+8); g.quadraticCurveTo(-bw/2-6,-bh/2-3,bw/2-22,-bh/2); g.closePath(); const wg=g.createLinearGradient(0,-bh/2,0,bh/2); wg.addColorStop(0,'#d9a86a'); wg.addColorStop(1,'#a06a36'); g.fillStyle=wg; g.fill(); g.strokeStyle='#22140c'; g.lineWidth=5; g.stroke(); g.strokeStyle='#7a4a2244'; g.lineWidth=2; g.beginPath(); g.moveTo(-bw/2+12,-6); g.lineTo(bw/2-30,-8); g.moveTo(-bw/2+14,8); g.lineTo(bw/2-34,7); g.stroke(); g.restore();
  text(label,-dir*6,1,17,'#3B2416','center',FONT_T,800); g.restore(); }
function drawMercado(){ const m=merc, bg=IMG.bg_mercado; if(ok(bg)) g.drawImage(bg,0,0,W,H); else { g.fillStyle='#6b5a4a'; g.fillRect(0,0,W,H); }
  // luz que sale del portón del castillo
  { const a=0.16+0.06*Math.sin(gt*2); const gr=g.createRadialGradient(MER_ARCH,470,10,MER_ARCH,470,170); gr.addColorStop(0,`rgba(255,236,170,${a+(m.archNear?0.16:0)})`); gr.addColorStop(1,'rgba(255,236,170,0)'); g.save(); g.globalCompositeOperation='lighter'; g.fillStyle=gr; g.fillRect(MER_ARCH-180,290,360,360); g.restore(); }
  merPost(1024,MER_FY-18,'Castillo Gris',1); g.save(); g.translate(74,MER_FY-14); g.scale(0.82,0.82); merPost(0,0,'Plaza',-1); g.restore();
  for(const n of m.npc){ const talking=m.say&&m.say.n===n, pose=n.id==='bombo'?(n.near?'bombo_hi':'bombo'):(talking?(m.say.ch<m.say.t.length?n.id+'_talk':n.id+'_happy'):n.id); let im=IMG[pose]; if(!ok(im)) im=IMG[n.id]; if(!ok(im)) continue;
    const hop=n.hop>0?Math.sin((0.3-n.hop)/0.3*Math.PI)*16:0, bob=Math.sin(gt*2.2+n.x)*2, flip=(n.fs<0)!==(pose==='ardilla_happy');
    g.save(); g.fillStyle='rgba(30,18,10,0.28)'; g.beginPath(); g.ellipse(n.x,n.y+2,n.h*0.3,9,0,0,7); g.fill(); g.restore();
    sprPose(n,im,n.x,n.y-hop+bob,n.h*im.naturalHeight/(ok(IMG[n.id])?IMG[n.id].naturalHeight:im.naturalHeight),flip); }
  if(typeof pescaDrawBack==='function') pescaDrawBack();
  drawPlayer(); drawChispaFollow();
  if(typeof pescaDrawFront==='function') pescaDrawFront();
  for(const n of m.npc){ if(n.near && !(m.say&&m.say.n===n)) hint(n.x,n.y-n.h-22,n.id==='bombo'?'E  ·  La forja de Bombo':(n.id==='ardilla'?(isTouch?'Toca a Piskis: tienda de mapas':'E  ·  Hablar con Piskis      C  ·  Tienda de mapas'):(n.id==='raton' && !isTouch?'E  ·  Hablar con Don Queso      C  ·  Reto de hoy':'E  ·  Hablar con '+n.name))); }
  if(m.say) merBubble(m.say.n,m.say.t,m.say.ch);
  if(m.archNear && !m.npc.some(n=>n.near)) { hint(MER_ARCH,372,'↑  ·  Subir al Castillo Gris'); if(atajosOn()) hint(MER_ARCH,332,'E  ·  Atajo: directo al Castillo'); }
  drawHUD();   /* las mismas barras de la plaza: orbes, cartas y gemas */
  { const title='Mercado de la plaza'; g.font=`800 22px ${FONT_T}`; const tw=g.measureText(title).width+56; if(ok(IMG.hud_frame)) g.drawImage(IMG.hud_frame,W-tw-18,50,tw,50); else { g.fillStyle='#1F1B5Cdd'; rr(W-tw-18,50,tw,50,18); g.fill(); } outlined(title,W-18-tw/2,75,22,'#FFF6DE','#3B2416','center',6); }
  hint(W/2,H-20,'ESC  ·  Volver a la plaza');
  drawSoundBtns();
  if(m.fade>0){ g.fillStyle=`rgba(255,246,222,${clamp(m.fade,0,1)})`; g.fillRect(0,0,W,H); } }
{ const u0=extrasUpdate, r0=extrasRender;
  extrasUpdate=function(dt){ if(merc && merc.paused){ if(scene==='play'){ scene='mercado'; merc.paused=false; } else if(scene==='title'){ merc=null; } }
    if(scene==='mercado'){ if(!merc){ scene='play'; return false; } updateMercado(dt); return true; } return u0(dt); };
  extrasRender=function(){ if(scene==='mercado' && merc){ drawMercado(); return true; } if(scene==='pause' && merc && merc.paused){ drawMercado(); drawPause(); return true; } if(scene==='shop' && shopFrom==='mercado' && merc){ drawMercado(); drawShop(); return true; } return r0(); }; }
window.__merc={get m(){return merc;}, startMercado, MER_NPC, MER_ARCH};

{ const pb=pauseBtns; pauseBtns=function(){ const b=pb(); if(!(merc && merc.paused)) return b; const c=b.filter(x=>x.t!=='Repetir el tutorial'); const st=c.length>8?50:(c.length>6?60:68); c.forEach((x,i)=>{ x.y=(c.length>6?222:238)+i*st; x.h=c.length>8?44:56; }); return c; }; }   /* pausa abierta desde el mercado: al seguir se vuelve al mercado */

/* Tienda de mapas de Piskis: cuadro propio (C junto a Piskis). Un mapa por mundo. */
const MAPA_AYUDA='Tus mapas funcionan solos: en ese mundo sale un cartel "Secreto" con los pasos que faltan y la losa brilla. Rómpela con un culetazo (salta y ↓). En el Lago, con el torpedo (R). Pulsa C para ver mi tienda.';
const MER_DEAL={x:300,y:70,w:680,h:580};
const MAPA_ART={bosque:'del ',lago:'del ',volcan:'del ',cumbre:'de la ',gruta:'de la ',castillo:'del '};
function mapaNombre(w){ return 'Mapa '+(MAPA_ART[w]||'de ')+WORLDS[w].name; }
function merDealRows(){ const D=MER_DEAL; return Object.keys(SEC).map((w,i)=>({w,x:D.x+70,y:D.y+148+i*45,w2:D.w-140,h:40})); }
/* Reto de hoy de Don Queso: pergamino propio (C junto a Don Queso) */
function merRetoUpdate(dt){ const m=merc, d=m.reto, D=MER_DEAL; d.t+=dt; const tap=click && hit(D.x+D.w/2-110,D.y+D.h-134,220,50); click=null;
  const out=tap||(d.t>0.25 && (pressed.pause||pressed.spin||pressed.fire||pressed.act)); for(const k of ['act','pause','spin','fire','up','down']) delete pressed[k];
  if(out){ m.reto=null; Sfx.play('select'); } }
function merRetoDraw(){ const D=MER_DEAL, R=dailyNow(), cx=D.x+D.w/2; g.save(); g.fillStyle='rgba(20,12,8,0.55)'; g.fillRect(0,0,W,H);
  const sc=IMG.ui_scroll; if(ok(sc)) g.drawImage(sc,D.x-80,D.y-84,D.w+160,D.h+146); else { g.fillStyle='#FFF6DE'; rr(D.x,D.y,D.w,D.h,24); g.fill(); }
  text('El reto de hoy de Don Queso',cx,D.y+96,26,'#8A3B2A','center',FONT_T,800);
  text('Cada día te propongo uno distinto. Mañana habrá otro.',cx,D.y+126,15,'#3B2414','center',FONT_B,800);
  const bx=D.x+70, bw=D.w-140, by=D.y+156, bh=170; g.fillStyle=R.done?'rgba(46,125,79,0.14)':'rgba(138,59,42,0.10)'; rr(bx,by,bw,bh,16); g.fill(); g.strokeStyle=R.done?'#2E7D4F':'#8A3B2A'; g.lineWidth=3; rr(bx,by,bw,bh,16); g.stroke();
  text(WORLDS[R.w].name,cx,by+34,17,'#8A3B2A','center',FONT_T,800);
  const ls=wrapText(R.text+'.',bw-60,`800 21px ${FONT_B}`).slice(0,2); ls.forEach((l,k)=>text(l,cx,by+78+(k-(ls.length-1)/2)*28,21,'#3B2414','center',FONT_B,800));
  text(R.done?'Conseguido  ✓':'Premio: '+DAILY_GEMS+' gemas',cx,by+bh-30,18,R.done?'#2E7D4F':'#B26A00','center',FONT_T,800);
  [['1','Entra en ese mundo por su portal de la plaza.'],['2','Cumple el reto y llega hasta el final del mundo.'],['3','Las gemas se suman solas al terminar.']].forEach((r,k)=>{ const y=by+bh+34+k*30; g.fillStyle='#8A3B2A'; g.beginPath(); g.arc(bx+16,y,12,0,7); g.fill(); text(r[0],bx+16,y+1,14,'#FFF6DE','center',FONT_T,800); text(r[1],bx+40,y+1,16,'#3B2414','left',FONT_B,800); });
  const b={x:cx-110,y:D.y+D.h-134,w:220,h:50}; drawPlank(b.x,b.y,b.w,b.h); outlined(isTouch?'Cerrar':'Cerrar · X',cx,b.y+b.h/2,17,'#FFF6DE','#3B2416','center',4);
  g.restore(); }
function merDealUpdate(dt){ const m=merc, d=m.deal; d.t+=dt; const R=merDealRows(); let buy=-1;
  if(click){ R.forEach((r,i)=>{ if(hit(r.x,r.y,r.w2,r.h)){ d.sel=i; buy=i; } }); const D=MER_DEAL; if(hit(D.x+D.w/2-110,D.y+D.h-134,220,50)){ m.deal=null; Sfx.play('select'); click=null; return; } click=null; }
  if(pressed.up){ d.sel=(d.sel+R.length-1)%R.length; Sfx.play('select'); } if(pressed.down){ d.sel=(d.sel+1)%R.length; Sfx.play('select'); }
  if(pressed.act && d.t>0.25) buy=d.sel;
  const out=pressed.pause||pressed.spin||pressed.fire&&d.t>0.25; for(const k of ['act','pause','spin','fire','up','down']) delete pressed[k];
  if(out){ m.deal=null; Sfx.play('select'); return; }
  if(buy>=0){ const w=R[buy].w, have=save.wallet||0; d.msgT=d.t;
    if(mapaHas(w)){ d.msg='Ese mapa ya es tuyo.'; d.ok=true; Sfx.play('select'); }
    else if(have>=MAPA_PRECIO){ save.wallet=have-MAPA_PRECIO; (save.mapas=save.mapas||{})[w]=true; persist(); Sfx.play('win'); d.msg='¡'+mapaNombre(w)+' comprado!'; d.ok=true; }
    else { Sfx.play('ko'); d.msg='Te faltan '+(MAPA_PRECIO-have)+' gemas para ese mapa.'; d.ok=false; } } }
function merDealDraw(){ const m=merc, d=m.deal, D=MER_DEAL, have=save.wallet||0; g.save(); g.fillStyle='rgba(20,12,8,0.55)'; g.fillRect(0,0,W,H);
  const sc=IMG.ui_scroll; if(ok(sc)) g.drawImage(sc,D.x-80,D.y-84,D.w+160,D.h+146); else { g.fillStyle='#FFF6DE'; rr(D.x,D.y,D.w,D.h,24); g.fill(); }
  const cx=D.x+D.w/2; text('Tienda de mapas de Piskis',cx,D.y+96,26,'#8A3B2A','center',FONT_T,800);
  text('Te llevan a la cueva secreta de cada mundo. Tienes '+have+' gemas.',cx,D.y+126,15,'#3B2414','center',FONT_B,800);
  merDealRows().forEach((r,i)=>{ const own=mapaHas(r.w), found=!!(save.secrets&&save.secrets[r.w+'_cueva']), sel=i===d.sel;
    g.fillStyle=sel?'rgba(138,59,42,0.20)':'rgba(138,59,42,0.07)'; rr(r.x,r.y,r.w2,r.h,12); g.fill(); if(sel){ g.strokeStyle='#8A3B2A'; g.lineWidth=3; rr(r.x,r.y,r.w2,r.h,12); g.stroke(); }
    if(ok(IMG.hud_chest)) spr(IMG.hud_chest,r.x+30,r.y+r.h-6,30);
    text(mapaNombre(r.w),r.x+62,r.y+r.h/2+1,18,'#3B2414','left',FONT_B,800);
    text(found?'Secreto ya encontrado':own?'Ya es tuyo':MAPA_PRECIO+' gemas',r.x+r.w2-16,r.y+r.h/2+1,16,found||own?'#2E7D4F':(have>=MAPA_PRECIO?'#8A3B2A':'#B23A2E'),'right',FONT_B,800); });
  const fy=D.y+148+6*45+12; if(d.msg && d.t-d.msgT<3.5) text(d.msg,cx,fy,16,d.ok?'#2E7D4F':'#B23A2E','center',FONT_B,800);
  else text(isTouch?'Toca un mapa para comprarlo.':'↑ ↓ para elegir · E para comprar · X o ESC para salir',cx,fy,14,'#6b4a36','center',FONT_B,800);
  const b={x:cx-110,y:D.y+D.h-134,w:220,h:50}; drawPlank(b.x,b.y,b.w,b.h); outlined(isTouch?'Cerrar':'Cerrar · X',cx,b.y+b.h/2,17,'#FFF6DE','#3B2416','center',4);
  g.restore(); }
{ const dm=drawMercado; drawMercado=function(){ dm(); const m=merc; if(!m) return;
    if(m.reto){ merRetoDraw(); return; }
    if(m.deal){ merDealDraw(); return; }
    /* Piskis ya no lleva cartel de madera: la etiqueta azul de siempre dice las dos teclas */ }; }
