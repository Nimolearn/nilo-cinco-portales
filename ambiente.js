// Sonido de ambiente por mundo: viento en la Cumbre Helada (arrecia con las rachas y en la carrera del jabalí)
// y oleaje en el Lago Espejo (va y viene despacio, como la marea; bajo el agua se oye apagado).
{ const up0=update; let wv=0, sv=0, fv=0, lvv=0;
  update=function(dt){ up0(dt); let w=0, s=0; const id=L&&L.id, live=(scene==='play'||scene==='ride'||scene==='modal'||scene==='dialog');
    if(live && id==='cumbre'){ w=0.35; if(scene==='ride') w=0.8; else if(L.zones) for(const z of L.zones) if(z.kind==='wind' && Math.abs(z.x+z.w/2-(P.x+P.w/2))<z.w/2+700) w=Math.max(w,0.35+0.65*(z.k||0)); w*=0.85+0.15*Math.sin(gt*0.7); }
    if(live && id==='lago'){ const swell=0.5+0.5*Math.sin(gt*0.75); s=(0.25+0.75*swell*swell)*(P.swim?0.35:1); }
    /* Volcán y demás: cada grieta de fuego sisea flojito al avisar y ruge al salir; la lava burbujea grave, y más cuando sube */
    let f=0, lv=0; if(live && L.hazards){ const px=P.x+P.w/2, py=P.y+P.h/2; for(const z of L.hazards){ if(z.kind==='jet'){ const d=Math.hypot(z.x+z.w/2-px,z.y+z.h-py), near=clamp(1-d/760,0,1); if(near>0) f=Math.max(f,near*(z.on?1:(z.warn?0.16:0))); if(z.on && !z._on && near>0.15) Sfx.play('fwoomp'); z._on=z.on; }
        else if(z.kind==='lava'){ const d=Math.hypot(clamp(px,z.x,z.x+z.w)-px,z.y-py); lv=Math.max(lv,0.45*clamp(1-d/600,0,1)); } }
      const R=L.riseObj; if(R && R.active && !R.done) lv=Math.max(lv,0.6+0.4*clamp(1-(R.y-py)/700,0,1)); }
    fv=lerp(fv,f,Math.min(1,dt*(f>fv?16:5))); lvv=lerp(lvv,lv*(0.85+0.15*Math.sin(gt*5.3)*Math.sin(gt*1.7)),Math.min(1,dt*3)); Sfx.amb('fire',fv*(0.75+0.5*Math.random())*0.9); if(fv>0.08 && Math.random()<dt*(6+34*fv)) Sfx.play('crack'); Sfx.amb('lava',lvv*0.8);
    wv=lerp(wv,w,Math.min(1,dt*3)); sv=lerp(sv,s,Math.min(1,dt*3)); Sfx.amb('wind',wv*0.65); Sfx.amb('sea',sv*0.2); }; }

// Voces: cada bicho suena a lo suyo al avisar de su ataque y al caer; los guardianes rugen al despertar,
// suenan al saltar o embestir, al lanzar cosas y sueltan su "ay" de monstruo cuando reciben.
{ const k0=killEnemy; killEnemy=function(e){ const was=e&&e.alive; k0(e); if(was && !e.alive) Sfx.mon(e.skin||e.type||'def','die'); };
  const up2=update; const MOVE=['leap','up','crash','slam','charge','roll','curl','down','crouch'], THROW=['throw','rain','ink','snow','aim','peek'], DIZZY=['dizzy','stun','tired','yawn'];
  update=function(dt){ up2(dt); if(!L) return; { const b=L.boss; if(b && b.state){ const h=(b.hitT||0)>0; if(h && !b._h) Sfx.mon('boss:'+L.id,'hit'); b._h=h; } }   /* el quejido suena aunque el golpe abra una pregunta */
    if(scene!=='play') return;
    if(L.enemies) for(const e of L.enemies){ if(!e.alive){ e._w=false; continue; } const w=!!e.warn; if(w && !e._w && Math.abs(e.x-P.x)<640 && Math.abs(e.y-P.y)<420) Sfx.mon(e.skin||e.type||'def','atk'); e._w=w; }
    const b=L.boss; if(b && b.state){ const id='boss:'+L.id; if(b.state!==b._s){ const s=b.state, was=b._s; b._s=s; if(was==='sleep'||s==='intro') Sfx.mon(id,'roar'); else if(MOVE.includes(s)) Sfx.mon(id,'move'); else if(THROW.includes(s)) Sfx.mon(id,'throw'); else if(DIZZY.includes(s)) Sfx.mon(id,'dizzy'); }
      } }; }

// Volumen: dos barras en la pausa (música y efectos), de 0 a 10. Se guardan con la partida.
const VOLB=[{k:'volM',t:'Música',y:472},{k:'volS',t:'Efectos de sonido',y:556}];
function volGet(k){ const v=save && save[k]; return (typeof v==='number')?v:6; }
function volApply(){ Sfx.setVol(volGet('volM')/6,volGet('volS')/6); }
function volSet(k,v){ save[k]=Math.max(0,Math.min(10,v)); persist(); volApply(); if(k==='volS') Sfx.play('gem'); }
{ const up3=update; let ap=false;
  update=function(dt){ if(!ap && typeof save!=='undefined' && save){ ap=true; volApply(); }
    if(scene==='pause' && click){ for(const B of VOLB){ const v=volGet(B.k); if(hit(72,B.y+26,40,40)){ volSet(B.k,v-1); click=null; break; } if(hit(396,B.y+26,40,40)){ volSet(B.k,v+1); click=null; break; } if(hit(118,B.y+26,272,40)){ volSet(B.k,Math.max(1,Math.min(10,Math.ceil((click.x-118)/27.2)))); click=null; break; } } }
    up3(dt); };
  const dp=drawPause; drawPause=function(){ dp(); text('Volumen',254,440,22,C.sun,'center',FONT_T);
    for(const B of VOLB){ const v=volGet(B.k); text(B.t,254,B.y+8,17,C.cream,'center',FONT_B,800);
      for(const [x,ch] of [[72,'−'],[396,'+']]){ g.fillStyle=C.cream; rr(x,B.y+26,40,40,12); g.fill(); text(ch,x+20,B.y+46,26,C.ink,'center',FONT_T); }
      for(let i=0;i<10;i++){ g.fillStyle=i<v?C.sun:'#ffffff2e'; rr(120+i*27.2,B.y+32,21,28,6); g.fill(); } }
    text('Pulsa − o +, o toca la barra',254,640,14,'#cfc8ee','center',FONT_B,700); }; }

// Voz de Nilo al empezar a planear ("¡Wii!"), como mucho una vez cada 2 s.
{ const upW=update; let was=false, last=-9; update=function(dt){ upW(dt); const gl=scene==='play' && !!P.gliding; if(gl && !was && gt-last>2){ last=gt; Sfx.play('wii'); } was=gl; }; }

// Contrarreloj: cada mundo tiene su propia música de carrera (assets/music_contra_<mundo>.mp3). Solo suena con el reloj puesto.
{ const CONTRA={}; for(const w of ['bosque','lago','volcan','cumbre','gruta','castillo']){ try{ fetch('assets/music_contra_'+w+'.mp3',{method:'HEAD'}).then(r=>{ if(r.ok){ Sfx.addFile('contra_'+w,'assets/music_contra_'+w+'.mp3'); CONTRA[w]=true; } }).catch(()=>{}); }catch(e){} }
  const om=Sfx.music; Sfx.music=function(n){ if(typeof run!=='undefined' && run && run.timed && L && L.id!=='hub' && n===(L.music||'forest') && CONTRA[L.world]) n='contra_'+L.world; return om.call(Sfx,n); }; }

// Tragón, el pez que persigue en el Lago: gruñe mientras dura la persecución.
{ const upT=update; let nx=0; update=function(dt){ upT(dt); if(scene==='play' && L && L.id==='lago' && L.chase && L.chase.active && !L.chase.done && gt>nx){ nx=gt+2.4; Sfx.play('tragon'); } }; }
// Mina: traqueteo de vagoneta todo el viaje. Jabalí: un gruñido de vez en cuando mientras lo cabalgas.
{ const upM=update; let mv=0, jt=2;
  update=function(dt){ upM(dt); mv=lerp(mv,scene==='mina'?0.7:0,Math.min(1,dt*4)); Sfx.amb('mine',mv);
    if(scene==='ride'){ jt-=dt; if(jt<=0){ jt=3+Math.random()*3; Sfx.rec(Math.random()<0.5?'jabali':'jabali2') || Sfx.rec('jabali'); } } else jt=1.2; }; }
