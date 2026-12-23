// mercado.js: segunda pantalla de la plaza. Calle del mercado con la forja de Bombo, vecinos que hablan y, al fondo, el portón del Castillo Gris.
loadImgs(['raton','raton_talk','raton_happy','ardilla','ardilla_talk','ardilla_happy','raton_scared','raton_sad','ardilla_scared','ardilla_sad']); loadImgs(['bg_mercado'],'jpg');
let merc=null;
const MER_FY=652, MER_ARCH=1118;
const MER_NPC=[
  {id:'bombo', x:276, y:618, h:190, name:'Bombo'},
  {id:'raton', x:574, y:614, h:152, name:'Don Queso'},
  {id:'ardilla', x:852, y:616, h:128, name:'Piskis'}];
const MER_CURIO=['"¿Sabías que jugando se recuerda mejor? Lo que se practica con ganas, se queda."','"Un buen reto no es ni muy fácil ni muy difícil: es el que casi te sale."','"Equivocarse en un juego no cuesta nada, y por eso se aprende tanto."','"Las insignias gustan, pero lo que engancha de verdad es notar que mejoras."','"Antes de contestar, lee la situación del recuadro: ahí está media respuesta."',
 '"Un consejo: si fallas una pregunta, no pasa nada. Vuelve a leerla despacio y verás el truco."','"Las ideas se parecen a las gemas: cuantas más juntas, más brillan."','"Quien explica algo a otro lo aprende dos veces. Cuéntale a Chispa lo que sepas."','"Tres aciertos seguidos y los cofres dan el triple. La calma es tu mejor poder."','"De joven yo corría mucho. Ahora leo mucho, que cansa menos y llega más lejos."','"Cada mundo tiene su truco. Mira primero, salta después."','"Jugar en equipo enseña cosas que ningún libro trae: esperar, ayudar y celebrar."','"Si algo te aburre, cámbiale las reglas. Así nacieron casi todos los juegos."','"Los guardianes no eran malos. Solo habían olvidado su idea. A cualquiera le pasa."','"Un mapa no sirve si no te fijas en el camino. Con los apuntes pasa igual."','"Descansar también es parte de aprender. Hasta mis orejas necesitan siesta."'];
const MER_PIPA2=['¿Has visto tu ficha arriba a la izquierda en el menú? Pasa el cursor, tócala y cambias de avatar. ¡Yo también salgo!','En tu ficha puedes poner tu país. Y si no está, lo escribes tú.','"¿Sabes qué hay detrás del principio de cada mundo? Yo sí. No te lo digo. Bueno, mira detrás."','"He contado las nubes hasta el castillo. Son muchas. Perdí la cuenta en la tres."','"Si liberas a una chispita, te sigue un rato cantando. Son muy pesadas. Me encantan."','"Vera dice que soy inquieta. No es verdad. ¿Qué decía? ¡Mira, una bellota!"','"El otro día vi al señor Aburrido bostezar. Se le escapó una sonrisa. No se lo cuentes."','"Bombo me hizo un casco de bellota. Me queda grande. Vivo dentro."','"Hay quien rueda con la R. Yo ruedo sin querer. Cuesta abajo, sobre todo."','"Dicen que el halcón de la Cumbre fue pollito. Me cuesta creerlo."','"Guardo nueces para el invierno. Y para el verano. Y por si acaso."','"¿Las gemas se comen? Pregunto por una amiga."','"Una vez acerté tres preguntas seguidas. Eran sobre nueces, eso sí."','"Si ves una jaula, dale un golpe. Dentro siempre hay alguien con prisa por salir."'];
const MER_PIPA=['"¡Nilo! ¿Has visto mi bellota? Ah, que la tengo en las manos."','"Dicen que bajo el suelo de algunos mundos hay cosas escondidas. Yo no he dicho nada."','"Bombo ronca cuando forja. Bueno, y cuando no forja."','"Una vez subí por las nubes hasta el castillo. Bueno, hasta la segunda nube."','"Si ves una pared rara, dale un buen empujón rodando. A mí me funcionó con una nuez."','"Don Queso lo sabe todo. Yo sé dónde están las nueces, que también es saber."','"¿Te cuento un secreto? Las nubes doradas te devuelven el salto. ¡Chitón!"'];
const MAPA_PRECIO=1500;
const MER_HI={bombo:['¡Hombre, Nilo!','¿Qué te forjo hoy?','¡Pasa, pasa!'], raton:['¡Buenas tardes, Nilo!','¡Qué alegría verte!','¿Vienes a por una idea?'], ardilla:['¡Nilo, Nilo, Nilo!','¡Eh! ¿Tienes nueces?','¡Hola, zorrito!']};
// frases sin repetir: cada vecino gasta su bolsa entera antes de volver a empezar (se guarda en la partida)
function merBag(key,n){ const B=save.merBag||(save.merBag={}); let b=B[key]; if(!b||!b.length){ b=[...Array(n).keys()]; for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } } const k=b.pop(); B[key]=b; if(typeof persist==='function') persist(); return k; }
function merLiebreLine(){ const ideas=[]; if(typeof TEMAS!=='undefined') TEMAS.forEach(T=>T.ideas.forEach(id=>ideas.push('"'+T.t+': '+id.replace(/"/g,'')+'"'))); const all=ideas.concat(MER_CURIO); return all[merBag('lia',all.length)%all.length]; }
function merPipaLine(){ const all=MER_PIPA.concat(MER_PIPA2); return all[merBag('pipa',all.length)%all.length]; }
function startMercado(from){ merc={t:0, npc:MER_NPC.map(n=>({...n,fs:-1,hop:0,talk:0,pi:0})), say:null, fade:0, parts:[]};
  scene='mercado'; parts=[]; floaters=[]; Sfx.music('hub'); P.reset(from==='arch'?MER_ARCH-150:40, MER_FY-P.h); P.face=from==='arch'?-1:1; cam.x=0; cam.y=0; salaZero(); P.rolling=0; }
function merSay(n,t){ t=String(t).replace(/^"|"$/g,''); merc.say={n,t,ch:0,life:Math.max(3.6,t.length*0.07+1.6)}; n.talk=merc.say.life; n.hop=0.3; Sfx.play('select'); }
function updateMercado(dt){ const m=merc; m.t+=dt;
  if(m.deal){ merDealUpdate(dt); return; }
  if(click && hit(W-230,H-62,48,48)){ click=null; m.paused=true; pauseSel=0; scene='pause'; Sfx.play('select'); return; }   /* menú y mochila, igual que en la plaza */
  if(click && hit(W-174,H-62,48,48)){ click=null; openShop('mercado'); return; }
  if(pressed.pause){ merc=null; startLevel('hub'); P.x=W-170; P.face=-1; return; }
  if(m.fade>0){ m.fade+=dt*1.6; if(m.fade>=1){ merc=null; if(typeof startSala==='function') startSala(); else startLevel('castillo'); } return; }
  if(typeof pescaUpdate==='function' && pescaUpdate(dt)) return;
  salaMove(dt); P.y+=P.vy*dt; if(P.y+P.h>=MER_FY){ P.y=MER_FY-P.h; P.vy=0; P.onGround=true; } else P.onGround=false;
  if(P.x<-34){ merc=null; startLevel('hub'); P.x=W-170; P.face=-1; return; } P.x=Math.min(P.x,W-P.w-18);
  const px=P.x+P.w/2; let near=null;
  for(const n of m.npc){ const dx=px-n.x, want=dx>=0?1:-1; n.fs+=clamp(want-n.fs,-dt*7,dt*7); n.near=Math.abs(dx)<92; if(n.near) near=n; const close=Math.abs(dx)<215; if(close && !n.greet && !m.say){ n.greet=true; const G0=MER_HI[n.id]; merSay(n,G0[Math.floor(Math.random()*G0.length)]); m.say.life=2.2; m.say.greet=true; } if(!close && Math.abs(dx)>300) n.greet=false; if(n.hop>0) n.hop-=dt; if(n.talk>0) n.talk-=dt; }
  m.archNear=Math.abs(px-MER_ARCH)<70;
  if(m.say){ m.say.ch+=dt*46; m.say.life-=dt; if(m.say.life<=0) m.say=null; }
  if(pressed.act && near){ if(m.say && m.say.n===near && !m.say.greet && m.say.ch<m.say.t.length){ m.say.ch=999; return; }
    if(near.id==='bombo'){ openShop('mercado'); return; }
    if(near.id==='ardilla' && !(save.up&&save.up.mapa)){ const cost=MAPA_PRECIO, have=save.wallet||0;
      m.say=null; m.deal={n:near,t:0,msg:null}; Sfx.play('select'); return; }
    if(near.id==='ardilla' && !near.mapTold){ near.mapTold=true; merSay(near,MAPA_AYUDA); return; }
    near.told=(near.told||0)+1; if(near.told>2){ merSay(near, near.id==='raton'?'"Por hoy ya está bien de lecciones. Vuelve cuando quieras, aquí estaré."':'"¡Uy, qué tarde! Tengo que esconder esta bellota. Vuelve cuando quieras."'); return; }
    if(near.id==='raton'){ merSay(near, merLiebreLine()); return; }
    merSay(near, merPipaLine()); return; }
  if(m.archNear && (pressed.up||pressed.act) && !near){ Sfx.play('portal'); m.fade=0.01; } }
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
  for(const n of m.npc){ if(n.near && !(m.say&&m.say.n===n)) hint(n.x,n.y-n.h-22,n.id==='bombo'?'E  ·  La forja de Bombo':'E  ·  Hablar con '+n.name); }
  if(m.say) merBubble(m.say.n,m.say.t,m.say.ch);
  if(m.archNear && !m.npc.some(n=>n.near)) hint(MER_ARCH,372,'↑  ·  Subir al Castillo Gris');
  drawHUD();   /* las mismas barras de la plaza: orbes, cartas y gemas */
  { const title='Mercado de la plaza'; g.font=`800 22px ${FONT_T}`; const tw=g.measureText(title).width+56; if(ok(IMG.hud_frame)) g.drawImage(IMG.hud_frame,W-tw-18,50,tw,50); else { g.fillStyle='#1F1B5Cdd'; rr(W-tw-18,50,tw,50,18); g.fill(); } outlined(title,W-18-tw/2,75,22,'#FFF6DE','#3B2416','center',6); }
  text('ESC  ·  volver a la plaza',W/2,H-16,15,'#ffffffcc','center');
  drawSoundBtns();
  if(m.fade>0){ g.fillStyle=`rgba(255,246,222,${clamp(m.fade,0,1)})`; g.fillRect(0,0,W,H); } }
{ const u0=extrasUpdate, r0=extrasRender;
  extrasUpdate=function(dt){ if(merc && merc.paused){ if(scene==='play'){ scene='mercado'; merc.paused=false; } else if(scene==='title'){ merc=null; } }
    if(scene==='mercado'){ if(!merc){ scene='play'; return false; } updateMercado(dt); return true; } return u0(dt); };
  extrasRender=function(){ if(scene==='mercado' && merc){ drawMercado(); return true; } if(scene==='pause' && merc && merc.paused){ drawMercado(); drawPause(); return true; } if(scene==='shop' && shopFrom==='mercado' && merc){ drawMercado(); drawShop(); return true; } return r0(); }; }
window.__merc={get m(){return merc;}, startMercado, MER_NPC, MER_ARCH};

{ const pb=pauseBtns; pauseBtns=function(){ const b=pb(); if(!(merc && merc.paused)) return b; const c=b.filter(x=>x.t!=='Repetir el tutorial'); const st=c.length>8?50:(c.length>6?60:68); c.forEach((x,i)=>{ x.y=(c.length>6?222:238)+i*st; x.h=c.length>8?44:56; }); return c; }; }   /* pausa abierta desde el mercado: al seguir se vuelve al mercado */

/* Trato del mapa: cuadro propio, como la forja del tejón, para que no se confunda con una frase más de Piskis. */
const MAPA_AYUDA='Ya tienes mi mapa. Funciona solo: en cada mundo sale un cartel "Secreto" con los pasos que faltan y la losa brilla. Rómpela con un culetazo (salta y ↓). En el Lago, con el torpedo (R).';
const MER_DEAL={x:330,y:120,w:620,h:470};
function merDealBtns(){ const D=MER_DEAL; return [{x:D.x+70,y:D.y+D.h-104,w:230,h:54,k:'buy'},{x:D.x+320,y:D.y+D.h-104,w:230,h:54,k:'no'}]; }
function merDealUpdate(dt){ const m=merc, d=m.deal; d.t+=dt; const cost=MAPA_PRECIO, have=save.wallet||0; let k=null;
  if(click){ for(const b of merDealBtns()) if(hit(b.x,b.y,b.w,b.h)) k=b.k; click=null; }
  if(pressed.act && d.t>0.25) k='buy'; if(pressed.pause||pressed.spin) k='no';
  delete pressed.act; delete pressed.pause; delete pressed.spin;
  if(d.done){ if(k||d.t>d.done+6){ m.deal=null; } return; }
  if(k==='no'){ m.deal=null; Sfx.play('select'); merSay(d.n,'Sin prisa, zorrito. El mapa te espera aquí.'); return; }
  if(k==='buy'){ if(have>=cost){ save.wallet=have-cost; (save.up=save.up||{}).mapa=true; persist(); Sfx.play('win'); d.done=d.t; d.n.mapTold=true; }
    else { Sfx.play('ko'); d.msg='Te faltan '+(cost-have)+' gemas. Vuelve cuando las tengas.'; d.msgT=d.t; } } }
function merDealDraw(){ const m=merc, d=m.deal, D=MER_DEAL, cost=MAPA_PRECIO, have=save.wallet||0; g.save(); g.fillStyle='rgba(20,12,8,0.55)'; g.fillRect(0,0,W,H);
  const sc=IMG.ui_scroll; if(ok(sc)) g.drawImage(sc,D.x-70,D.y-40,D.w+140,D.h+80); else { g.fillStyle='#FFF6DE'; rr(D.x,D.y,D.w,D.h,24); g.fill(); }
  const cx=D.x+D.w/2; text(d.done?'¡El mapa es tuyo!':'Piskis vende su Mapa de secretos',cx,D.y+72,26,'#8A3B2A','center',FONT_T,800);
  if(ok(IMG.hud_chest)) spr(IMG.hud_chest,cx,D.y+150,64*(1+Math.sin(gt*4)*0.04));
  const body=d.done?['Funciona solo, no hay que pulsar nada.','En cada mundo verás un cartel "Secreto" con los pasos que faltan.','Al llegar, la losa brilla: rómpela con un culetazo (salta y ↓).','En el Lago se rompe con el torpedo (R). Dentro hay una skin.']
    :['Marca la cueva escondida de cada mundo.','Dentro de cada cueva hay una skin secreta.','Funciona solo: un cartel te guía hasta la losa.'];
  let y=D.y+196; for(const l of body){ text(l,cx,y,17,'#3B2414','center',FONT_B,800); y+=26; }
  if(!d.done){ text('Precio: '+cost+' gemas',cx,y+16,22,'#8A3B2A','center',FONT_T,800); text('Tienes '+have+' gemas',cx,y+42,15,have>=cost?'#2E7D4F':'#B23A2E','center',FONT_B,800);
    if(d.msg && d.t-d.msgT<3) text(d.msg,cx,y+64,15,'#B23A2E','center',FONT_B,800);
    const B=merDealBtns(), lab=[isTouch?'Comprar':'Comprar · E',isTouch?'Ahora no':'Ahora no · X']; B.forEach((b,i)=>{ drawPlank(b.x,b.y,b.w,b.h); outlined(lab[i],b.x+b.w/2,b.y+b.h/2,17,'#FFF6DE','#3B2416','center',4); }); }
  else { const b={x:cx-115,y:D.y+D.h-104,w:230,h:54}; drawPlank(b.x,b.y,b.w,b.h); outlined(isTouch?'¡Entendido!':'¡Entendido! · E',cx,b.y+b.h/2,17,'#FFF6DE','#3B2416','center',4); }
  g.restore(); }
{ const dm=drawMercado; drawMercado=function(){ dm(); const m=merc; if(!m) return;
    if(m.deal){ merDealDraw(); return; }
    /* cartelito sobre Piskis mientras no tengas el mapa: se ve de lejos que vende algo */
    if(!(save.up&&save.up.mapa)){ const n=m.npc.find(q=>q.id==='ardilla'); if(n && !(m.say&&m.say.n===n)){ const y=n.y-n.h-34+Math.sin(gt*3)*3; drawPlank(n.x-84,y-20,168,40); outlined('Vendo mapa · '+MAPA_PRECIO,n.x,y,14,'#FFF6DE','#3B2416','center',4); } } }; }
