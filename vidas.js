/* Corazones para recuperar vida. Pocos: uno flotando tras cada tercer punto de guardado (después de un tramo duro)
   y, de vez en cuando, uno que suelta un bicho al vencerlo (solo si te falta vida). Con la vida llena valen 3 gemas. */
const VIDA={every:3, killEvery:7};
function vidasPlace(){ if(!L||L.id==='hub'||!L.checkpoints) return; L.vidas=[]; L.vidaKills=0;
  const cps=L.checkpoints.slice().sort((a,b)=>a.x-b.x); const idx=[]; for(let i=VIDA.every-1;i<cps.length;i+=VIDA.every) idx.push(i); if(!idx.length && cps.length) idx.push(cps.length-1);
  for(const i of idx){ const c=cps[i]; const gy=(c.gy!==undefined?c.gy:(c.y!==undefined?c.y+90:L.ground)); L.vidas.push({x:c.x+95,y:gy-120,t:i,got:false}); } }
function vidasUpdate(dt){ if(!L||!L.vidas) return; const pb={x:P.x,y:P.y,w:P.w,h:P.h};
  for(const v of L.vidas){ if(v.got) continue; v.t+=dt; if(v.vy!==undefined){ v.vy+=900*dt; v.y+=v.vy*dt; if(v.y>=v.fy){ v.y=v.fy; delete v.vy; } }
    if(ov(pb,{x:v.x-24,y:v.y-24,w:48,h:48})){ v.got=true; Sfx.play('heart'); burst(v.x,v.y,22,'#FF6B7A',280,0.6,5,300);
      if(P.hearts<P.maxHearts && !window.NILO_PRUEBA){ P.hearts++; floatText(v.x,v.y-40,'+1 corazón',C.coral); } else { for(let i=0;i<3;i++) spawnGemPop(v.x+rnd(-20,20),v.y,true); floatText(v.x,v.y-40,'Vida llena: +3 gemas',C.sun); } } } }
function vidasDraw(){ if(!L||!L.vidas) return; const im=IMG.hud_heart;
  for(const v of L.vidas){ if(v.got) continue; const x=v.x-cam.x, y=v.y-cam.y+Math.sin(v.t*3)*6; if(x<-60||x>W+60) continue; const s=44*(1+Math.sin(v.t*6)*0.06);
    const gl=g.createRadialGradient(x,y,4,x,y,46); gl.addColorStop(0,'rgba(255,120,140,0.55)'); gl.addColorStop(1,'rgba(255,120,140,0)'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,46,0,7); g.fill();
    if(ok(im)) g.drawImage(im,x-s/2,y-s/2,s,s); if(Math.abs(P.x+P.w/2-v.x)<170 && !v.told){ hint(x,y-46,'Corazón: recupera una vida'); if(Math.abs(P.x+P.w/2-v.x)<40) v.told=true; } } }
/* Cajas con corazón: solo en puntos muy concretos donde se recibe mucho daño (antes de la mina y del jabalí)
   y una que suelta cada guardián al cambiar de fase. Se rompen como cualquier caja. */
const VIDA_CRATES={ gruta:[[3085,600]], cumbre:[[5360,600]] };
function vidaCrate(x,gy){ const c={x:x-23,y:gy-46,w:46,h:46,alive:true,gems:0,heart:true}; L.crates.push(c); return c; }
function vidaCratesPlace(){ if(!L||!L.crates) return; for(const d of (VIDA_CRATES[L.world]||[])) vidaCrate(d[0],d[1]); L.vidaPh=1; }
function vidaBoss(){ const b=L&&L.boss; if(!b||b.dead||b.state==='sleep'){ if(L) L.vidaPh=(b&&b.phase)||1; return; }
  if((b.phase||1)>(L.vidaPh||1)){ L.vidaPh=b.phase; if(P.hearts<P.maxHearts || window.NILO_PRUEBA){ const gy=b.gy||L.ground, mid=(b.arenaL+b.arenaR)/2, x=(b.x>mid)?b.arenaL+380:b.arenaR-170;   /* lejos de donde reaparece Nilo (arenaL+90 a +130) */ vidaCrate(x,gy); burst(x,gy-23,18,'#FF6B7A',260,0.5,5,300); Sfx.play('crate'); floatText(x,gy-90,'¡Una caja con corazón!',C.coral); } } }
{ const sl=startLevel, uw=updateWorld, df=drawExtrasFront, ke=killEnemy, bc=breakCrate, dc=drawCrate;
  breakCrate=function(c){ const was=c.alive; bc(c); if(was && c.heart && L.vidas){ L.vidas.push({x:c.x+23,y:c.y,fy:c.y+12,vy:-340,t:0,got:false}); } };
  drawCrate=function(c){ dc(c); if(c.alive && c.heart){ const x=c.x-cam.x+c.w/2, y=c.y-cam.y+c.h/2, s=26*(1+Math.sin(gt*5)*0.08), im=IMG.hud_heart; if(x<-60||x>W+60) return; const gl=g.createRadialGradient(x,y,4,x,y,44); gl.addColorStop(0,'rgba(255,120,140,0.5)'); gl.addColorStop(1,'rgba(255,120,140,0)'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,44,0,7); g.fill(); if(ok(im)) g.drawImage(im,x-s/2,y-s/2,s,s); if(Math.abs(P.x+P.w/2-(c.x+23))<150) hint(x,y-112,'Caja con corazón: rómpela'); } };
  startLevel=function(id){ sl(id); vidasPlace(); vidaCratesPlace(); };
  updateWorld=function(dt){ uw(dt); vidasUpdate(dt); vidaBoss(); };
  drawExtrasFront=function(){ df(); vidasDraw(); };
  killEnemy=function(e){ const was=e.alive; ke(e); if(was && !e.alive && L && L.vidas && !(L.boss && L.boss.state!=='sleep')){ L.vidaKills++; if(L.vidaKills%VIDA.killEvery===0 && (P.hearts<P.maxHearts || window.NILO_PRUEBA)){ const fy=e.y+e.h-30; L.vidas.push({x:e.x+e.w/2,y:fy-10,fy,vy:-380,t:0,got:false}); floatText(e.x+e.w/2,e.y-50,'¡Soltó un corazón!',C.coral); } } }; }
