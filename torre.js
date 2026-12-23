/* La torre del Sr. Aburrido: tres asaltos en tres pisos. Entre asalto y asalto huye hacia arriba y Nilo sube
   saltando de pared en pared por el hueco (el salto de pared va incluido aquí, sin comprarlo) con una araña detrás.
   Asalto 1: pisarle la chistera dormido. Asalto 2: devolverle sus bolas de papel con un giro. Asalto 3: derribar su torre de libros rodando. */
const TOR={FH:500, SW:230};
function torreBuild(lv,b,G){ const B=lv.boss, aL=B.arenaL, aR=B.arenaR, FH=TOR.FH, g2=G-FH, g3=G-2*FH, sx0=aL+20, sx1=aL+250;
  b.block(aL-40,g3-420,60,(G-110)-(g3-420));                     /* pared izquierda del hueco */
  b.block(sx1,g2,50,FH-120); b.block(sx1,g3,50,FH-120); b.block(sx1,g3-420,50,300);   /* pared derecha, con un paso a cada piso */
  b.block(aL-40,g3-460,340,40);                                    /* tapa del hueco */
  b.block(sx1+50,g2,aR-sx1-50,40); b.block(sx1+50,g3,aR-sx1-50,40);   /* suelos de los pisos 2 y 3 */
  b.block(aR,g3-700,240,(-500)-(g3-700));                          /* la pared del fondo sigue hacia arriba */
  b.plat(sx0,g2,TOR.SW); b.plat(sx0,g3,TOR.SW);                    /* rellanos: se atraviesan desde abajo */
  lv.tor={lids:[b.block(sx0,g2+60,TOR.SW,20,{nodraw:true}), b.block(sx0,g3+60,TOR.SW,20,{nodraw:true})]};
  lv.freeClaw=aL-60;
  B.tor={g:[G,g2,g3], aL0:aL, climb:null, spider:null, balls:[], tx:0, arrived:0};
  const rs=B.reset; B.reset=(bb)=>{ if(rs) rs(bb); bb.x=(bb.arenaL+bb.arenaR)/2+200; bb.y=bb.gy-300; bb.tor.balls=[]; if(bb.tor.spider) bb.tor.spider.y=bb.tor.g[bb.tor.climb.to-2]+120; }; }
function torHit(b,x,y,txt){ b.hitT=0.7; b.hp--; Sfx.play('stomp'); addShake(12); burst(x,y,30,'#FF7BD5',320); floatText(x,y-40,txt,C.sun); if(b.hp<=0){ b.shots=[]; b.marks=[]; b.tor.balls=[]; bossPhaseEnd(); return true; } return false; }
function torBalls(b,dt){ const T=b.tor, gy=b.gy, pcx=P.x+P.w/2, pcy=P.y+P.h/2;
  for(let i=T.balls.length-1;i>=0;i--){ const s=T.balls[i]; s.t+=dt; s.rot+=dt*(s.ret?16:6);
    if(s.ret){ s.x+=s.vx*dt; s.y+=s.vy*dt; if(Math.hypot(s.x-b.x,s.y-(b.y-20))<95){ T.balls.splice(i,1); if(b.hitT<=0 && torHit(b,s.x,s.y,'¡Deberes devueltos!')) return; continue; } if(s.t>3) T.balls.splice(i,1); continue; }
    s.vy+=1300*dt; s.x+=s.vx*dt; s.y+=s.vy*dt;
    if(s.y>gy-16){ if(s.b>0){ s.y=gy-16; s.vy=-Math.abs(s.vy)*0.62; s.b--; } else { burst(s.x,gy-10,8,'#e9ebf5',160); T.balls.splice(i,1); continue; } }
    if(s.x<b.arenaL-20||s.x>b.arenaR+20){ T.balls.splice(i,1); continue; }
    const d=Math.hypot(s.x-pcx,s.y-pcy);
    if(d<74 && (P.spin>0||P.rolling>0)){ const ax=b.x-s.x, ay=(b.y-20)-s.y, n=Math.hypot(ax,ay)||1; s.ret=true; s.t=0; s.vx=ax/n*880; s.vy=ay/n*880; Sfx.play('stomp'); burst(s.x,s.y,14,C.sun,260); floatText(s.x,s.y-30,'¡De vuelta!',C.sun); continue; }
    if(d<36){ hurtPlayer(s.x,'boss'); burst(s.x,s.y,8,'#e9ebf5',160); T.balls.splice(i,1); } } }
{ const K=BOSS.castillo, th=K.think, wk=K.weak, bd=K.body, dr=K.draw;
  K.tip='Tres asaltos: písale la chistera cuando se duerma, devuélvele sus bolas de papel con un giro (X) y derriba su torre de libros rodando (R).';
  K.stun=function(b,dt){ const T=b.tor; if(!T||b.phase>=3||T.arrived===b.phase) return;
    if(!T.climb){ const to=b.phase+1, lid=L.tor.lids[to-2], k=L.solids.indexOf(lid); if(k>=0) L.solids.splice(k,1); lid.gone=gt; L.camTop=Math.min(L.camTop,-950);
      if(!T.plug && P.x>T.aL0+24){ T.plug=true; L.solids.push({x:T.aL0-40,y:T.g[0]-110,w:60,h:110,kind:'block'}); }   /* cierra el paso bajo la pared izquierda */
      b.arenaL=T.aL0;   /* el muro del combate se aparta: hay que poder volver al hueco */ T.climb={to,t:0}; T.balls=[]; b.shots=[]; b.marks=[]; T.spider={y:T.g[to-2]+120,x:T.aL0+135,t:-2.6,hitT:0};
      banner={title:'¡Se escapa hacia arriba!',sub:'Sube por el hueco de la izquierda saltando de pared en pared',t:3.4}; Sfx.play('boss'); burst(T.aL0+135,lid.y,24,'#e9ebf5',260,0.6,5,300); }
    const c=T.climb, gy=T.g[c.to-1], s=T.spider; c.t+=dt; b.t=Math.max(b.t,0.4); b.y=lerp(b.y,gy-300,dt*1.6); b.x=lerp(b.x,(T.aL0+300+b.arenaR)/2+150,dt);
    s.t+=dt; if(s.t>0) s.y=Math.max(gy+40,s.y-(save.diff===0?55:(save.diff===2?105:80))*dt); s.x=T.aL0+135+Math.sin(gt*1.7)*62;
    if(s.hitT>0) s.hitT-=dt; else if(s.t>0 && Math.abs(P.x+P.w/2-s.x)<46 && Math.abs(P.y+P.h/2-s.y)<46 && P.inv<=0){ hurtPlayer(s.x,'boss'); s.y+=190; s.hitT=1; }
    if(P.onGround && Math.abs(P.y+P.h-gy)<8 && P.x>T.aL0+262){ T.arrived=b.phase; T.climb=null; T.spider=null; L.solids.push({x:T.aL0+20,y:gy,w:230,h:40,kind:'block'});   /* suelo en el hueco: desde este piso ya no se cae al de abajo */ b.gy=gy; b.arenaL=T.aL0+300; if(P.x<T.aL0+306){ P.x=T.aL0+306; P.vx=0; }   /* dentro de la sala, por delante del muro del combate */ L.cp={x:T.aL0+400,y:gy-60}; b.t=0.25; b.k=0; Sfx.play('check'); floatText(P.x,P.y-40,c.to===2?'¡Segundo piso!':'¡Último piso!',C.cream); } };
  K.think=function(b,dt,speed,pb){ const T=b.tor; if(!T||b.phase===1) return th.call(this,b,dt,speed,pb); const gy=b.gy, px=P.x+P.w/2; b.face=px<b.x?-1:1;
    if(b.phase===2){ torBalls(b,dt); if(b.dead||b.state==='stun') return;
      if(b.state==='idle'){ b.y=lerp(b.y,gy-250+Math.sin(b.at*2)*14,dt*3); b.x=clamp(lerp(b.x,px+(b.x>px?340:-340),dt*0.9),b.arenaL+110,b.arenaR-110); if(b.t<=0){ b.state='rain'; b.n=save.diff===2?3:2; b.t=0.45; } }
      else if(b.state==='rain'){ if(b.t<=0){ if(b.n>0){ b.n--; b.t=0.8/speed; const d=px<b.x?-1:1, dist=Math.abs(px-b.x); T.balls.push({x:b.x+d*60,y:b.y-30,vx:d*clamp(dist*0.75,170,420),vy:-430,t:0,rot:0,b:2}); Sfx.play('ko'); } else { b.state='idle'; b.t=1.7/speed; } } }
      else { b.state='idle'; b.t=1; }
      return; }
    /* asalto 3: subido a su torre de libros, que cambia de lado tras cada golpe */
    if(!T.tx) T.tx=b.arenaR-220; b.x=lerp(b.x,T.tx,dt*3.2); b.y=lerp(b.y,gy-330,dt*4);
    for(let i=b.marks.length-1;i>=0;i--){ const m=b.marks[i]; m.t-=dt; if(m.t<=0){ b.shots.push({x:m.x,y:gy-470,vx:0,vy:500*speed,t:0,r:17,land:gy-10,col:'#d9dbe6',paper:true,onLand:s=>burst(s.x,gy,8,'#d9dbe6',200,0.4,4,500)}); b.marks.splice(i,1); } }
    if(Math.abs(b.x-T.tx)>30) return;
    if(b.state==='idle'){ if(b.t<=0){ b.k=(b.k||0)+1; b.state='rain'; if(b.k%2){ b.t=1.5/speed; const n=save.diff===0?2:3; for(let i=0;i<n;i++) b.marks.push({x:clamp(px+(i-(n-1)/2)*160+rnd(-30,30),b.arenaL+40,b.arenaR-40),t:0.8+i*0.2}); Sfx.play('ko'); }
        else { b.t=1.7/speed; const d=px<T.tx?-1:1; b.shots.push({x:T.tx+d*90,y:gy-20,vx:d*330*speed,vy:0,t:0,r:20,life:3.4,col:'#b9bccb',wave:true}); Sfx.play('slam'); addShake(6); } } }
    else if(b.t<=0){ b.state='idle'; b.t=0.9/speed; } };
  K.weak=function(b){ const T=b.tor; if(!T||b.phase===1) return wk.call(this,b); if(b.phase===2) return null; return (T.tx && Math.abs(b.x-T.tx)<30) ? {x:T.tx-64,y:b.gy-120,w:128,h:120} : null; };
  K.body=function(b){ const T=b.tor; if(!T||b.phase===1) return bd.call(this,b); if(b.phase===2) return null; return (T.tx && Math.abs(b.x-T.tx)<30) ? {x:T.tx-52,y:b.gy-110,w:104,h:110} : null; };
  K.onHit=function(b){ const T=b.tor; if(!T||b.phase!==3) return; burst(T.tx,b.gy-120,40,'#d9dbe6',380,0.8,6,600); T.tx = T.tx>(b.arenaL+b.arenaR)/2 ? b.arenaL+220 : b.arenaR-220; b.state='idle'; b.t=1.4; b.marks=[]; };
  K.draw=function(b,x,y){ const T=b.tor;
    if(T){ const gyS=b.gy-cam.y, ga=g.globalAlpha; g.globalAlpha=1;
      /* telarañas que tapan el hueco hasta que toca subir */
      for(const lid of L.tor.lids){ const lx=lid.x-cam.x, ly=lid.y-cam.y, a=lid.gone?Math.max(0,1-(gt-lid.gone)/0.5):1; if(a<=0||ly<-80||ly>H+80) continue; g.globalAlpha=a; const im=IMG.tor_web; if(ok(im)){ for(let k=0;k<2;k++) g.drawImage(im,lx+k*TOR.SW/2,ly-46,TOR.SW/2,TOR.SW/2*0.8); } g.globalAlpha=1; }
      if(T.climb){ const c=T.climb, s=T.spider, sy=s.y-cam.y; let sx=s.x-cam.x;
        if(s.t>0){ const sw=Math.sin(gt*2.1)*10, sx0=sx; /* cuelga de un hilo de seda que se mece, con hebras a las paredes */ g.save(); g.lineCap='round'; g.strokeStyle='rgba(240,240,250,0.55)'; g.lineWidth=1.6; g.beginPath(); g.moveTo(sx0,sy-640); g.quadraticCurveTo(sx0-sw*1.6,sy-320,sx0+sw,sy-30); g.stroke(); g.strokeStyle='rgba(240,240,250,0.3)'; g.lineWidth=1.1; for(const d of [-1,1]){ g.beginPath(); g.moveTo(sx0+d*132,sy-150-d*24); g.quadraticCurveTo(sx0+d*60,sy-40+Math.sin(gt*2.1+d)*8,sx0+sw+d*20,sy-10); g.stroke(); } g.restore(); sx+=sw; const im=(Math.floor(gt*7)%2)?IMG.tor_spider1:IMG.tor_spider0; if(ok(im)){ const h=96, w=h*im.naturalWidth/im.naturalHeight; g.save(); g.translate(sx,sy); g.rotate(sw*0.012); g.drawImage(im,-w/2,-h/2,w,h); g.restore(); } }
        else if(s.t>-1.4) hint(T.aL0+135-cam.x,T.g[c.to-2]-cam.y-40,'¡Una araña sube detrás de ti!');
        const hy=clamp(P.y-cam.y-120,90,H-200); if(P.y+P.h>T.g[c.to-1]+20 || P.x<T.aL0+262) hint(T.aL0+135-cam.x,hy,P.x<T.aL0+300?'Solo ESPACIO: salto, salto, salto. Nilo cruza solo de pared a pared':'Entra en el hueco y trepa'); }
      if(b.phase===3 && T.tx && !b.dead && b.state!=='stun'){ const im=IMG.tor_books, tx=b.x-cam.x, sh=b.hitT>0?Math.sin(gt*50)*5:0; if(ok(im)){ const h=270, w=h*im.naturalWidth/im.naturalHeight; g.drawImage(im,tx-w/2+sh,gyS-h+6,w,h); } if(Math.abs(b.x-T.tx)<30) hint(tx,gyS-150,'Rueda (R) contra la torre de libros'); }
      for(const s of T.balls){ const im=IMG.tor_ball, bx=s.x-cam.x, by=s.y-cam.y; g.save(); g.translate(bx,by); g.rotate(s.rot); if(s.ret){ g.shadowColor='#FFD166'; g.shadowBlur=18; } if(ok(im)) g.drawImage(im,-24,-24,48,48); g.restore(); }
      if(b.phase===2 && !b.dead && b.state!=='stun' && scene==='play') hint(P.x+P.w/2-cam.x,P.y-cam.y-70,'Gira (X) cuando te llegue una bola y se la devuelves'); g.globalAlpha=ga; }
    dr.call(this,b,x,y); }; }
loadImgs(['tor_spider0','tor_spider1','tor_web','tor_books','tor_ball','tor_col']);
