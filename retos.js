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
function dailyDraw(){ if(!L||L.id!=='hub'||scene!=='play') return; const D=dailyNow(); g.save(); g.font=`800 16px ${FONT_T}`; const t=(D.done?'Reto de hoy conseguido  ✓':'Reto de hoy: '+D.text+'  ·  +'+DAILY_GEMS+' gemas'), w=Math.min(760,g.measureText(t).width+56), x=14, y=H-54;
  drawPlank(x,y,w,40); outlined(t,x+w/2,y+20,16,D.done?'#BFF5C9':'#FFF6DE','#3B2416','center',4); g.restore(); }
// ---- fantasma ----
const GH={rec:null,best:null,n:0};
function ghKey(w){ return SAVE_KEY+'-fantasma-'+w; }
function ghLoad(w){ try{ const o=JSON.parse(localStorage.getItem(ghKey(w))||'null'); return o&&o.d&&o.d.length>30?o:null; }catch(e){ return null; } }
function ghStart(){ GH.rec=null; GH.best=null; if(!L||!L.world||L.id==='hub') return; GH.rec=[]; GH.n=0; GH.best=ghLoad(L.world); }
function ghTick(){ if(!GH.rec||scene!=='play'||!run) return; const i=Math.floor(run.time*15); while(GH.rec.length/3<=i && GH.rec.length<3*15*900) GH.rec.push(Math.round(P.x),Math.round(P.y),(P.face>0?1:0)+(P.onGround?0:2)+(P.swim?4:0)); }
function ghSave(time){ if(!GH.rec||GH.rec.length<90) return false; const old=GH.best; if(old && old.time<=time) return false; try{ localStorage.setItem(ghKey(L.world),JSON.stringify({time:Math.round(time*100)/100,d:GH.rec})); }catch(e){ return false; } return !!old; }
function ghDraw(){ const B=GH.best; if(!B||!run||!L||L.id==='hub') return; const f=run.time*15, i=Math.floor(f), n=B.d.length/3; if(i>=n-1) return; const k=f-i, x=lerp(B.d[i*3],B.d[i*3+3],k)-cam.x, y=lerp(B.d[i*3+1],B.d[i*3+4],k)-cam.y, fl=B.d[i*3+2];
  if(x<-120||x>W+120) return; const im=(fl&4)?IMG.nilo_swim1:((fl&2)?IMG.nilo_jump:IMG['nilo_r'+(Math.floor(gt*12)%8)]); if(!ok(im)) return;
  g.save(); g.globalAlpha=0.34; g.filter='grayscale(1) brightness(1.7)'; spr(im,x+P.w/2,y+P.h+4,(fl&4)?70:92,!(fl&1)); g.restore();
  g.save(); g.globalAlpha=0.7; outlined('Tu mejor tiempo',x+P.w/2,y-22,13,'#DDF6FF','#2B1B4A','center',3); g.restore(); }
{ const sl=startLevel, fw=finishWorld, deb=drawExtrasBack, dh=drawHUD, dr=drawResults, uw=updateWorld;
  startLevel=function(id){ sl(id); ghStart(); };
  updateWorld=function(dt){ uw(dt); ghTick(); };
  drawExtrasBack=function(){ deb(); ghDraw(); };
  drawHUD=function(){ dh(); dailyDraw(); };
  finishWorld=function(){ const w=L.world||'bosque', D=dailyNow(); fw(); const r=run&&run.result; if(!r) return;
    r.ghostBeat=ghSave(r.time);
    if(!D.done && D.w===w){ let okk=false; try{ okk=D.K.ok(r); }catch(e){} if(okk){ save.daily.done=true; save.wallet=(save.wallet||0)+DAILY_GEMS; r.banked=(r.banked||0)+DAILY_GEMS; r.daily=true; persist(); } } };
  drawResults=function(){ dr(); const r=run&&run.result; if(!r) return; let y=30; if(r.daily){ outlined('¡Reto de hoy conseguido!  +'+DAILY_GEMS+' gemas',W/2,y,22,'#BFF5C9',C.ink,'center',6); } if(r.ghostBeat){ outlined('¡Has ganado a tu fantasma!',r.daily?W-190:W/2,r.daily?64:y,r.daily?18:22,'#DDF6FF',C.ink,'center',6); } }; }
