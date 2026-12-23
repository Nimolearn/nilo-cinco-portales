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
  TM.w=w; TM.timed=false; run.timed=false; TM.pend=!!save.orbs[w]; }
function tmPoll(){ if(!TM.pend||scene!=='play'||!L||L.id!==TM.w) return; TM.pend=false; TM.sel=0; TM.t=0; TM.bn=banner; banner=null; scene='timeask'; }
function tmBoss(){ return !!(atajosOn() && L && L.boss && !L.boss.dead); }   /* con el juego acabado, atajo al guardián */
function tmBtns(){ return tmBoss()? [{x:W/2-385,y:402,w:250,h:58,t:'Sí, con reloj'},{x:W/2-125,y:402,w:250,h:58,t:'No, a mi ritmo'},{x:W/2+135,y:402,w:250,h:58,t:'Ir al guardián'}] : [{x:W/2-250,y:402,w:240,h:58,t:'Sí, con reloj'},{x:W/2+10,y:402,w:240,h:58,t:'No, a mi ritmo'}]; }
function tmGoBoss(){ const b=L.boss, y=(b.cpY===undefined?L.ground-60:b.cpY); L.cp={x:b.arenaL+90,y}; L.safe=false; P.safe=null; P.reset(L.cp.x,L.cp.y); if(L.chase) L.chase.active=false; cam.x=clamp(P.x-W/2,0,Math.max(0,(L.w||99999)-W)); banner={title:'Directo al guardián',sub:(b.name||''),t:2}; }
function tmAnswer(yes){ if(yes==='boss'){ TM.timed=false; run.timed=false; run.time=0; scene='play'; TM.bn=null; Sfx.play('portal'); flash=0.4; tmGoBoss(); return; } TM.timed=!!yes; run.timed=!!yes; run.time=0; scene='play'; banner=yes?{title:'¡Contrarreloj!',sub:GH.best?'Gana a tu fantasma':'Marca tu primer tiempo',t:2.2}:TM.bn; TM.bn=null; Sfx.play(yes?'power':'select'); if(yes) Sfx.music(L.music||'forest'); }
function updateTimeAsk(dt){ TM.t+=dt; if(pressed.left||pressed.right){ const n=tmBtns().length; TM.sel=(TM.sel+(pressed.right?1:n-1))%n; Sfx.play('select'); }
  if(TM.t>0.25 && (pressed.act||pressed.jump)){ tmAnswer(TM.sel===2?'boss':TM.sel===0); return; } if(pressed.pause){ tmAnswer(false); return; }
  if(click){ const B=tmBtns(); for(let i=0;i<B.length;i++) if(hit(B[i].x,B[i].y,B[i].w,B[i].h)){ click=null; tmAnswer(i===2?'boss':i===0); return; } } }
function drawTimeAsk(){ g.fillStyle='#120f33aa'; g.fillRect(0,0,W,H); const im=IMG['ui_scroll_'+L.world]||IMG.ui_scroll, pw=820, ph=ok(im)?pw*im.naturalHeight/im.naturalWidth:350, px=W/2-pw/2, py=H/2-ph/2-10;
  if(ok(im)) g.drawImage(im,px,py,pw,ph); else { g.fillStyle='#F3E2B8'; rr(px,py,pw,ph,24); g.fill(); }
  text('¿Quieres jugar con tiempo?',W/2,py+ph*0.27,34,'#3B2416','center',FONT_T);
  const rec=save.tbest&&save.tbest[L.id];
  text('Ya has superado '+WORLDS[L.id].name+'. Con reloj se guarda tu marca.',W/2,py+ph*0.42,19,'#5a3a22','center');
  text(rec?('Tu récord: '+fmtTime(rec)+(GH.best?'  ·  tu fantasma correrá a tu lado':'')):'La próxima vez con reloj correrá a tu lado tu fantasma.',W/2,py+ph*0.51,18,'#7a5230','center');
  tmBtns().forEach((b,i)=>{ const sel=i===TM.sel, k=sel?1+Math.sin(gt*6)*0.02:1; g.save(); g.translate(b.x+b.w/2,b.y+b.h/2); g.scale(k,k); if(sel){ g.shadowColor='#FFD166'; g.shadowBlur=18; } drawPlank(-b.w/2,-b.h/2,b.w,b.h); g.shadowBlur=0; outlined(b.t,0,1,21,sel?'#FFF6DE':'#E9D3A8','#3B2416','center',5); g.restore(); });
  outlined('← → para elegir  ·  E o ESPACIO para aceptar',W/2,py+ph+16,16,'#FFF6DE','#3B2416','center',5); }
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
