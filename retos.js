// Reto diario (uno distinto cada día, +40 gemas) y contrarreloj con fantasma: al repetir un mundo corre a tu lado
// la sombra de tu mejor tiempo. Los fantasmas se guardan aparte de la partida (pesan y no hace falta subirlos).
const DAILY_GEMS=40;
const DAILY_KINDS=[
  {k:'nohit', t:w=>'Acaba '+w+' sin recibir ni un golpe', ok:r=>!(run.hits>0)&&!(run.falls>0)},
  {k:'gems',  t:w=>'Acaba '+w+' con 8 de cada 10 gemas', ok:r=>r.gems>=Math.ceil(r.total*0.8)},
  {k:'fast',  t:w=>'Acaba '+w+' en menos de 5 minutos', ok:r=>r.time<300},
  {k:'cards', t:w=>'Acaba '+w+' con todas sus cartas nuevas', ok:r=>QUESTIONS.filter(q=>q.mundo===L.world).every(q=>save.cards[q.id])}
];
function dailyDay(){ const d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000); }
function dailyNow(){ const day=dailyDay(); const open=WORLD_ORDER.filter(w=>portalOpen(w)); const w=open[day%open.length]||'bosque'; const K=DAILY_KINDS[(day*7+3)%DAILY_KINDS.length];
  if(!save.daily||save.daily.day!==day) save.daily={day,done:false}; return {day,w,K,text:K.t(WORLDS[w].name),done:save.daily.done}; }
function dailyDraw(){ return;   /* el reto de hoy lo cuenta Don Queso en el Mercado (C) */
  if(!L||L.id!=='hub'||scene!=='play') return; const D=dailyNow(); g.save(); g.font=`800 16px ${FONT_T}`; const t=(D.done?'Reto de hoy conseguido  ✓':'Reto de hoy: '+D.text+'  ·  +'+DAILY_GEMS+' gemas'), w=Math.min(760,g.measureText(t).width+56), x=14, y=H-54;
  drawPlank(x,y,w,40); outlined(t,x+w/2,y+20,16,D.done?'#BFF5C9':'#FFF6DE','#3B2416','center',4); g.restore(); }
// ---- contrarreloj a elección ----
// La primera vez que juegas un mundo no hay reloj. Cuando ya lo has superado y vuelves a entrar, el juego pregunta
// si quieres jugar con tiempo. Si dices que sí, se guarda tu marca, y a partir de la siguiente vez con reloj
// corre a tu lado el fantasma de tu mejor carrera.
const TM={sel:0,w:null,timed:false,t:0,bn:null};
function tmEnter(from){ if(!L||!run||!WORLD_ORDER.includes(L.id)) return; const w=L.id;
  if(from===w && TM.w===w){ run.timed=TM.timed; return; }   // reintento del mismo mundo: se mantiene lo elegido
  TM.w=w; TM.timed=false; run.timed=false; TM.pend=true; }   /* el panel de entrada sale en todos los mundos */
function tmPoll(){ if(!TM.pend||scene!=='play'||!L||L.id!==TM.w) return; TM.pend=false; TM.sel=tmDone()?1:0; TM.t=0; TM.bn=banner; banner=null; scene='timeask'; }
function tmBoss(){ return !!(atajosOn() && L && L.boss && !L.boss.dead); }   /* con el juego acabado, atajo al guardián */
/* PANEL DE ENTRADA al mundo (Jero, 23/12): recuadro grande a pantalla completa con lo que te falta y, si ya superaste el mundo,
   la elección de reloj o a tu ritmo (y el atajo al guardián con el juego acabado). No se va solo: lo quita el jugador. */
const TMP={x:60,y:44,w:W-120,h:H-104};
function tmDone(){ return !!(L && save.orbs[L.id]); }
function tmBtns(){ const x=TMP.x+TMP.w-470, w=410, h=62; if(!tmDone()) return [{x,y:430,w,h,t:'¡A jugar!',r:false}];
  const b=[{x,y:318,w,h,t:'Con reloj',r:true},{x,y:392,w,h,t:'A mi ritmo',r:false}]; if(tmBoss()) b.push({x,y:466,w,h,t:'Ir al guardián',r:'boss'}); return b; }
function tmX(){ return {x:TMP.x+TMP.w-30,y:TMP.y-18,w:48,h:48}; }
function tmGoBoss(){ const b=L.boss, y=(b.cpY===undefined?L.ground-60:b.cpY); L.cp={x:b.arenaL+90,y}; L.safe=false; P.safe=null; P.reset(L.cp.x,L.cp.y); if(L.chase) L.chase.active=false; cam.x=clamp(P.x-W/2,0,Math.max(0,(L.w||99999)-W)); banner={title:'Directo al guardián',sub:(b.name||''),t:2}; }
function tmAnswer(yes){ if(yes==='boss'){ TM.timed=false; run.timed=false; run.time=0; scene='play'; TM.bn=null; Sfx.play('portal'); flash=0.4; tmGoBoss(); return; } TM.timed=!!yes; run.timed=!!yes; run.time=0; scene='play'; banner=yes?{title:'¡Contrarreloj!',sub:GH.best?'Gana a tu fantasma':'Marca tu primer tiempo',t:2.2}:TM.bn; TM.bn=null; Sfx.play(yes?'power':'select'); if(yes) Sfx.music(L.music||'forest'); }
function updateTimeAsk(dt){ TM.t+=dt; const B=tmBtns(), n=B.length;
  if(n>1 && (pressed.left||pressed.right||pressed.up||pressed.down)){ TM.sel=(TM.sel+((pressed.right||pressed.down)?1:n-1))%n; Sfx.play('select'); }
  if(typeof CUR!=='undefined' && CUR.mouse && (CUR.x!==TM.mx||CUR.y!==TM.my)){ TM.mx=CUR.x; TM.my=CUR.y; B.forEach((b,i)=>{ if(CUR.x>=b.x&&CUR.x<=b.x+b.w&&CUR.y>=b.y&&CUR.y<=b.y+b.h && TM.sel!==i){ TM.sel=i; Sfx.play('select'); } }); }
  if(TM.t>0.25 && (pressed.act||pressed.jump)){ tmAnswer(B[TM.sel%n].r); return; } if(pressed.pause){ tmAnswer(false); return; }
  if(click){ const X=tmX(); if(hit(X.x-6,X.y-6,X.w+12,X.h+12)){ click=null; tmAnswer(false); return; } for(const b of B) if(hit(b.x,b.y,b.w,b.h)){ click=null; tmAnswer(b.r); return; } } }
function drawTimeAsk(){ g.fillStyle='#120f33cc'; g.fillRect(0,0,W,H); const {x,y,w,h}=TMP, F=fichaRows(L.id), rows=F.rows, n=rows.filter(r=>r[2]).length, done=tmDone();
  g.fillStyle='#3B2416'; rr(x-6,y-6,w+12,h+12,30); g.fill(); g.fillStyle='#24160Ff4'; rr(x,y,w,h,24); g.fill(); g.strokeStyle='#E9C98A'; g.lineWidth=2.5; rr(x+8,y+8,w-16,h-16,18); g.stroke();
  drawPlank(W/2-250,y-26,500,64); outlined(WORLDS[L.id].name,W/2,y+6,30,'#FFF6DE','#3B2416','center',6);
  // columna izquierda: lo que llevas y lo que te falta
  const lx=x+46, lw=560, rh=Math.min(46,(h-190)/rows.length); outlined('Llevas '+n+' de '+rows.length,lx+lw/2,y+78,26,n>=rows.length?'#BFF5C9':C.sun,'#1c120c','center',6);
  { const by=y+104; g.fillStyle='#00000066'; rr(lx,by,lw,12,6); g.fill(); if(n>0){ g.fillStyle=n>=rows.length?'#7BD88F':'#FFD166'; rr(lx,by,Math.max(12,lw*n/rows.length),12,6); g.fill(); } }
  rows.forEach((r,i)=>{ const yy=y+150+i*rh; if(i%2===0){ g.fillStyle='#ffffff0d'; rr(lx-10,yy-rh/2+2,lw+20,rh-4,10); g.fill(); }
    g.fillStyle=r[2]?'#5BD66A':'#00000055'; g.beginPath(); g.arc(lx+16,yy,13,0,7); g.fill(); g.strokeStyle=r[2]?'#E8FFE9':'#E9C98A88'; g.lineWidth=2; g.stroke(); if(r[2]) text('✓',lx+16,yy+1,17,'#fff','center');
    text(r[0],lx+44,yy+1,21,r[2]?'#E8FFE9':'#FFF6DE','left',FONT_T); text(r[1],lx+lw-6,yy+1,21,r[2]?'#BFF5C9':'#FFD166','right',FONT_T); });
  // columna derecha: cómo quieres jugar
  const B=tmBtns(), cx=B[0].x+B[0].w/2; g.fillStyle='#ffffff0d'; rr(B[0].x-24,y+62,B[0].w+48,h-108,18); g.fill();
  if(done){ outlined('¿Cómo quieres jugar?',cx,y+104,27,C.sun,'#1c120c','center',6); const rec=save.tbest&&save.tbest[L.id];
    wrapText('Ya has superado este mundo. Con reloj se guarda tu marca'+(GH.best?' y tu fantasma corre a tu lado.':'.'),B[0].w,`800 18px ${FONT_B}`).slice(0,3).forEach((l,i)=>text(l,cx,y+150+i*25,18,'#FFF6DE','center',FONT_B,800));
    text(rec?'Tu récord: '+fmtTime(rec):'Aún no tienes marca',cx,y+238,19,'#FFD166','center',FONT_T); }
  else { outlined('Tu misión',cx,y+104,27,C.sun,'#1c120c','center',6);
    wrapText('Aquí ves todo lo que hay por conseguir en este mundo. Supéralo una vez y podrás jugarlo contrarreloj.',B[0].w,`800 19px ${FONT_B}`).slice(0,5).forEach((l,i)=>text(l,cx,y+164+i*28,19,'#FFF6DE','center',FONT_B,800));
    text('Puedes volver a verlo en la pausa',cx,y+330,16,'#ffffffaa','center'); }
  B.forEach((b,i)=>{ const sel=i===TM.sel%B.length, k=sel?1+Math.sin(gt*6)*0.02:1; g.save(); g.translate(b.x+b.w/2,b.y+b.h/2); g.scale(k,k); if(sel){ g.shadowColor='#FFD166'; g.shadowBlur=18; } drawPlank(-b.w/2,-b.h/2,b.w,b.h); g.shadowBlur=0; outlined(b.t,0,1,23,sel?'#FFF6DE':'#E9D3A8','#3B2416','center',5); g.restore(); });
  { const X=tmX(), cx2=X.x+24, cy=X.y+24; g.fillStyle='#3B2416'; g.beginPath(); g.arc(cx2,cy,24,0,7); g.fill(); g.fillStyle='#E2574C'; g.beginPath(); g.arc(cx2,cy,19,0,7); g.fill(); g.strokeStyle='#FFF6DE'; g.lineWidth=4; g.lineCap='round'; g.beginPath(); g.moveTo(cx2-7,cy-7); g.lineTo(cx2+7,cy+7); g.moveTo(cx2+7,cy-7); g.lineTo(cx2-7,cy+7); g.stroke(); }
  outlined(isTouch?(B.length>1?'Toca cómo quieres jugar  ·  La X roja cierra el panel':'Toca ¡A jugar!  ·  La X roja cierra el panel'):(B.length>1?'↑ ↓ para elegir  ·  E o ESPACIO para aceptar  ·  ESC o la X para cerrar':'E o ESPACIO para empezar  ·  ESC o la X para cerrar'),W/2,y+h+26,16,'#FFF6DE','#3B2416','center',5); }
// ---- fantasma ----
const GH={rec:null,best:null,n:0};
function ghKey(w){ return SAVE_KEY+'-fantasma-'+w; }
function ghLoad(w){ try{ const o=JSON.parse(localStorage.getItem(ghKey(w))||'null'); return o&&o.d&&o.d.length>30?o:null; }catch(e){ return null; } }
function ghStart(){ GH.rec=null; GH.best=null; if(!L||!L.world||L.id==='hub') return; GH.rec=[]; GH.n=0; GH.best=ghLoad(L.world); }
function ghTick(){ tmPoll(); if(!GH.rec||scene!=='play'||!run||!run.timed) return; const i=Math.floor(run.time*15); while(GH.rec.length/3<=i && GH.rec.length<3*15*900) GH.rec.push(Math.round(P.x),Math.round(P.y),(P.face>0?1:0)+(P.onGround?0:2)+(P.swim?4:0)); }
function ghSave(time){ if(!GH.rec||GH.rec.length<90) return false; const old=GH.best; if(old && old.time<=time) return false; try{ localStorage.setItem(ghKey(L.world),JSON.stringify({time:Math.round(time*100)/100,d:GH.rec})); }catch(e){ return false; } return !!old; }
function ghDraw(){ const B=GH.best; if(!B||!run||!run.timed||!L||L.id==='hub') return; const f=run.time*15, i=Math.floor(f), n=B.d.length/3; if(i>=n-1) return; const k=f-i, x=lerp(B.d[i*3],B.d[i*3+3],k)-cam.x, y=lerp(B.d[i*3+1],B.d[i*3+4],k)-cam.y, fl=B.d[i*3+2];
  if(x<-120||x>W+120) return; const im=(fl&4)?IMG.nilo_swim1:((fl&2)?IMG.nilo_jump:IMG['nilo_r'+(Math.floor(gt*12)%8)]); if(!ok(im)) return;
  g.save(); g.globalAlpha=0.34; g.filter='grayscale(1) brightness(1.7)'; spr(im,x+P.w/2,y+P.h+4,(fl&4)?70:92,!(fl&1)); g.restore();
  g.save(); g.globalAlpha=0.7; outlined('Tu mejor tiempo',x+P.w/2,y-22,13,'#DDF6FF','#2B1B4A','center',3); g.restore(); }
{ const sl=startLevel, fw=finishWorld, deb=drawExtrasBack, dh=drawHUD, dr=drawResults, uw=updateWorld;
  startLevel=function(id){ const from=L&&L.id; sl(id); ghStart(); tmEnter(from); };
  updateWorld=function(dt){ uw(dt); ghTick(); };
  drawExtrasBack=function(){ deb(); ghDraw(); };
  drawHUD=function(){ dh(); dailyDraw(); };
  finishWorld=function(){ const w=L.world||'bosque', D=dailyNow(); fw(); const r=run&&run.result; if(!r) return;
    r.timed=!!run.timed; if(run.timed){ const TB=save.tbest||(save.tbest={}); r.tbestOld=TB[w]||null; if(!TB[w]||r.time<TB[w]){ TB[w]=Math.round(r.time*100)/100; r.tbestNew=true; } r.ghostBeat=ghSave(r.time); persist(); }
    if(!D.done && D.w===w){ let okk=false; try{ okk=D.K.ok(r); }catch(e){} if(okk){ save.daily.done=true; save.wallet=(save.wallet||0)+DAILY_GEMS; r.banked=(r.banked||0)+DAILY_GEMS; r.daily=true; persist(); } } };
  drawResults=function(){ dr(); const r=run&&run.result; if(!r) return; let y=30; if(r.daily){ outlined('¡Reto de hoy conseguido!  +'+DAILY_GEMS+' gemas',W/2,y,22,'#BFF5C9',C.ink,'center',6); } if(r.ghostBeat){ outlined('¡Has ganado a tu fantasma!',r.daily?W-190:W/2,r.daily?64:y,r.daily?18:22,'#DDF6FF',C.ink,'center',6); } }; }
