"use strict";
// ============================================================
//  EXTRAS: carrera a lomos de Témpano (el jabalí de hielo),
//  vista desde atrás, en la Cumbre Helada.
// ============================================================
loadImgs(['ride_run','ride_jump','ride_rock','ride_log','ride_pine','ride_gap','ride_snowman','tempano','tempano_sit','alud_muro']);

// ---------------- recorrido (siempre el mismo: se puede aprender) ----------------
const RIDE_LEN = 1500, RIDE_F = 7, RIDE_HY = 318, RIDE_GY = 640, RIDE_LW = 300;
const RIDE_COURSE = (()=>{ let s=20261223; const rn=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; }; const pick=a=>a[Math.floor(rn()*a.length)];
  const obs=[], gems=[]; let z=150, last='', n=0;
  const gemLine=(z0,x,k)=>{ for(let i=0;i<k;i++) gems.push({z:z0+i*5,x,y:0}); };
  const gemArc=(z0,x)=>{ for(let i=0;i<5;i++) gems.push({z:z0-10+i*5,x,y:[0.5,1.1,1.4,1.1,0.5][i]}); };
  while(z < RIDE_LEN-90){ const hard = z>RIDE_LEN*0.5; let kinds=['one','one','two','two','log','gap','snow']; if(hard) kinds=kinds.concat(['two','log','gap','zig']);
    let k=pick(kinds); if(k===last) k=pick(kinds); last=k; n++;
    if(k==='one'){ const l=pick([-1,0,1]); obs.push({z,x:l,kind:'rock'}); gemLine(z-10,pick([-1,0,1].filter(v=>v!==l)),4); }
    else if(k==='two'){ const free=pick([-1,0,1]); [-1,0,1].filter(v=>v!==free).forEach((l,i)=>obs.push({z,x:l,kind:i?'rock':'pine'})); gemLine(z-12,free,5); }
    else if(k==='snow'){ const l=pick([-1,0,1]); obs.push({z,x:l,kind:'snowman'}); obs.push({z:z+16,x:-l||pick([-1,1]),kind:'rock'}); }
    else if(k==='zig'){ const a=pick([-1,1]); obs.push({z,x:a,kind:'rock'}); obs.push({z,x:0,kind:'pine'}); obs.push({z:z+24,x:-a,kind:'rock'}); obs.push({z:z+24,x:0,kind:'snowman'}); gemLine(z-6,-a,3); gemLine(z+18,a,3); z+=20; }
    else if(k==='log'){ obs.push({z,x:0,kind:'log',wide:true}); gemArc(z,pick([-1,0,1])); }
    else if(k==='gap'){ obs.push({z,x:0,kind:'gap',wide:true}); gemArc(z,pick([-1,0,1])); }
    z += (hard?52:62) + Math.floor(rn()*14); }
  // pinos de la cuneta
  const side=[]; for(let zz=20; zz<RIDE_LEN+160; zz+=11){ side.push({z:zz+rn()*5,x:-(2.7+rn()*1.6),s:0.8+rn()*0.5}); side.push({z:zz+5+rn()*5,x:2.7+rn()*1.6,s:0.8+rn()*0.5}); }
  return {obs,gems,side}; })();
const RIDE_GEMS = RIDE_COURSE.gems.length;

let ride = null;
function startRide(){ if(ride) return; ride = {z:0, x:0, vx:0, y:0, vy:0, speed:16, t:0, inv:0, face:-1, parts:[], shake:0, end:0, danger:0, dead:0, bob:0};
  L.rideGot = L.rideGot || {}; L.cp={x:5300,y:L.ground-60}; RIDE_COURSE.obs.forEach(o=>{ o.hit=null; }); scene='ride'; Sfx.music('chase'); Sfx.play('slam'); banner={title:'¡AVALANCHA!',sub:'Témpano, el jabalí de hielo, te lleva: esquiva y salta',t:2.4}; }
function rideProj(d){ const p=RIDE_F/(RIDE_F+d); return p; }
function rideCurve(z){ return Math.sin(z*0.011)*0.9 + Math.sin(z*0.027+1)*0.45; }
function rideX(xw, d, p){ const c=(rideCurve(ride.z+d)-rideCurve(ride.z))*d*0.05; return W/2 + (xw + c - ride.x*0.72)*RIDE_LW*p; }
function endRide(ok){ const r=ride; ride=null; scene='play'; Sfx.music(L.music||'forest');
  if(ok){ L.rideDone=true; rideAfter(); P.reset(7580, L.ground-60); P.vy=-520; P.face=1; flash=1; P.hearts=Math.max(1,P.hearts); cam.x=clamp(P.x-W*0.35,0,L.w-W); L.cp={x:7580,y:L.ground-60}; floatText(P.x+20,P.y-70,'¡Gracias, Témpano!',C.cream); Sfx.play('win'); }
  else { loseLife(); } }
// continuidad: al acabar, el alud tapa el camino de vuelta y Témpano se queda descansando
function rideAfter(){ if(L.rideWall) return; const G=L.ground; L.rideWall={x:7090,y:G-1200,w:300,h:1200+1700,nodraw:true}; L.solids.push(L.rideWall); L.camL=Math.max(L.camL||0,0);
  const prev=L.drawFront; L.drawFront=()=>{ if(prev) prev(); const G=L.ground, wx=7090-cam.x, wy=G-cam.y; if(wx>W+200||wx<-900) return;
    const im=IMG.alud_muro; if(ok(im)){ const hh=400, ww=hh*im.naturalWidth/im.naturalHeight; const sw=im.naturalWidth-7, sh=im.naturalHeight, w2=ww*sw/im.naturalWidth; g.drawImage(im,0,0,sw,sh,wx+401-w2*2,wy+8-hh,w2,hh); g.save(); g.translate(wx+400-w2*2+w2*2,wy+8); g.scale(-1,1); g.drawImage(im,0,0,sw,sh,0,-hh,w2,hh); g.restore(); }
    const wv=IMG.cumbre_alud; if(ok(wv)){ const hh=560, ww=hh*wv.naturalWidth/wv.naturalHeight; g.drawImage(wv,wx+70-ww,wy-hh+30,ww,hh); }
    const rest=(L.rideRest||0)>4 && Math.abs(P.x-7480)>260, t=rest&&ok(IMG.tempano_sit)?IMG.tempano_sit:IMG.tempano; if(ok(t)) spr(t,7475-cam.x,wy+6+(rest?0:Math.abs(Math.sin(gt*5))*-3),rest?104:128,false);
    if(Math.random()<0.2) parts.push({x:7300+rnd(-30,60),y:G-rnd(60,300),vx:rnd(20,70),vy:rnd(-20,30),life:0.8,max:0.8,color:'#ffffffcc',size:rnd(3,6),grav:120}); };
  const pt=L.tick; L.tick=(dt,a,b)=>{ if(pt) pt(dt,a,b); L.rideRest=(L.rideRest||0)+dt; if(P.x<7400 && !L.rideSaid && L.rideRest>1){ L.rideSaid=true; floatText(7420,L.ground-200,'El alud ha tapado el camino',C.cream); } }; }
function updateRide(dt){ const r=ride; if(pressed.pause && r.end<=0 && r.dead<=0){ r.paused=!r.paused; Sfx.play('check'); } if(r.paused){ if(pressed.act){ r.paused=false; ride=null; scene='play'; Sfx.music(L.music||'forest'); startLevel('hub'); } return; } r.t+=dt; if(window.NILO_PRUEBA) P.hearts=P.maxHearts;
  if(r.dead>0){ r.dead-=dt; r.speed=lerp(r.speed,0,dt*4); r.z+=r.speed*dt; if(r.dead<=0) endRide(false); return; }
  const vmax = 36 + 10*clamp(r.z/RIDE_LEN,0,1); r.speed = Math.min(vmax, r.speed + dt*(r.speed<vmax*0.7?16:5)); r.z += r.speed*dt;
  // dirección
  const dir=(keys.right?1:0)-(keys.left?1:0); r.vx = lerp(r.vx, dir*2.7, dt*(dir?9:12)); r.x = clamp(r.x + r.vx*dt, -1.3, 1.3); if(dir) r.face=dir; if(Math.abs(r.x)>=1.3) r.vx=0;
  // salto
  if((pressed.jump||pressed.up) && r.y<=0 && r.end<=0){ r.vy=11.6; r.y=0.01; Sfx.play('jump'); }
  if(r.y>0){ r.vy-=27*dt; r.y+=r.vy*dt; if(r.y<=0){ r.y=0; r.vy=0; r.shake=4; for(let i=0;i<8;i++) r.parts.push({x:rnd(-60,60),y:0,vx:rnd(-160,160),vy:rnd(-260,-80),life:0.5,s:rnd(4,9)}); } }
  r.bob += dt*r.speed*0.42; if(r.inv>0) r.inv-=dt; if(r.shake>0) r.shake=Math.max(0,r.shake-dt*20); r.danger=Math.max(0,r.danger-dt*0.12);
  if(r.y<=0 && Math.random()<0.6) r.parts.push({x:rnd(-50,50),y:0,vx:rnd(-90,90)-r.vx*40,vy:rnd(-150,-40),life:0.4,s:rnd(3,7)});
  for(const p of r.parts){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=700*dt; p.life-=dt; } r.parts=r.parts.filter(p=>p.life>0);
  P.x = lerp(5420, 7500, clamp(r.z/RIDE_LEN,0,1));   // para la barra de progreso
  if(run) run.time += dt;
  // gemas
  RIDE_COURSE.gems.forEach((gm,i)=>{ if(L.rideGot[i]) return; const d=gm.z-r.z; if(d<1.4 && d>-1.4 && Math.abs(gm.x-r.x)<0.55 && Math.abs(gm.y-r.y)<0.75){ L.rideGot[i]=true; run && run.gems++; if(run) run.gemPulse=1; Sfx.play('gem'); } });
  // obstáculos
  if(r.end<=0) for(const o of RIDE_COURSE.obs){ const d=o.z-r.z; if(d>1.5||d<-1.5||o.hit===r) continue;
    const touch = o.wide ? (o.kind==='gap' ? r.y<0.12 : r.y<0.8) : (Math.abs(o.x-r.x)<0.6 && r.y<(o.kind==='pine'?3:0.95));
    if(touch && r.inv<=0){ o.hit=r; if(!window.NILO_PRUEBA) P.hearts--; r.inv=1.3; r.speed*=0.45; r.shake=14; r.danger=Math.min(1,r.danger+0.4); Sfx.play('hurt'); flash=0.2; noteDeath('chase');
      if(o.kind==='gap'){ r.vy=7; r.y=0.01; } if(P.hearts<=0){ r.dead=0.9; Sfx.play('slam'); return; } } }
  // meta
  if(r.z>=RIDE_LEN && r.end<=0){ r.end=0.01; banner={title:'¡A SALVO!',sub:'El alud se queda atrás',t:1.6}; Sfx.play('check'); }
  if(r.end>0){ r.end+=dt; if(r.end>1.5) endRide(true); } }

function drawRide(){ const r=ride, hy=RIDE_HY, sh=r.shake?rnd(-r.shake,r.shake):0;
  g.save(); g.translate(sh, r.shake?rnd(-r.shake,r.shake)*0.6:0);
  // cielo y montañas
  const bg=IMG.cumbre_bg; if(ok(bg)){ const px=-(r.x*26 + rideCurve(r.z)*60); g.drawImage(bg, -90+px, -150, W+180, H*0.95); } else { g.fillStyle='#bcd8f0'; g.fillRect(0,0,W,H); }
  // suelo: bandas de nieve que vienen hacia ti
  const sg=g.createLinearGradient(0,hy,0,H); sg.addColorStop(0,'#c5d9ec'); sg.addColorStop(0.25,'#dbe9f5'); sg.addColorStop(1,'#f4f9fd'); g.fillStyle=sg; g.fillRect(-40,hy,W+80,H-hy+40);
  const dMin=-2.6, step=(d)=> d<8?1:(d<30?2:4); const yOf=d=>hy+(RIDE_GY-hy)*rideProj(d);
  let d=120; while(d>dMin){ const d2=Math.max(dMin,d-step(d)); const p1=rideProj(d), p2=rideProj(d2), y1=yOf(d), y2=yOf(d2); const band=Math.floor((r.z+d)/7)%2===0;
    const xl1=rideX(-1.85,d,p1), xr1=rideX(1.85,d,p1), xl2=rideX(-1.85,d2,p2), xr2=rideX(1.85,d2,p2);
    // cuneta
    g.fillStyle=band?'#cddfef':'#c2d6e9'; g.fillRect(-40,y1,W+80,y2-y1+1);
    // pista
    g.fillStyle=band?'#f6fbff':'#e6f0f9'; g.beginPath(); g.moveTo(xl1,y1); g.lineTo(xr1,y1); g.lineTo(xr2,y2+1); g.lineTo(xl2,y2+1); g.closePath(); g.fill();
    // bordes de nieve apilada
    g.fillStyle='#a9c5de'; const bw1=22*p1, bw2=22*p2; g.beginPath(); g.moveTo(xl1-bw1,y1); g.lineTo(xl1,y1); g.lineTo(xl2,y2+1); g.lineTo(xl2-bw2,y2+1); g.fill(); g.beginPath(); g.moveTo(xr1,y1); g.lineTo(xr1+bw1,y1); g.lineTo(xr2+bw2,y2+1); g.lineTo(xr2,y2+1); g.fill();
    // marcas de carril (huellas)
    if(band && d<70){ g.fillStyle='#d3e3f1'; for(const lx of [-0.5,0.5]){ const a=rideX(lx,d,p1), b=rideX(lx,d2,p2), w1=5*p1, w2=5*p2; g.beginPath(); g.moveTo(a-w1,y1); g.lineTo(a+w1,y1); g.lineTo(b+w2,y2+1); g.lineTo(b-w2,y2+1); g.fill(); } }
    d=d2; }
  // bruma del horizonte
  const fg=g.createLinearGradient(0,hy-30,0,hy+70); fg.addColorStop(0,'#eaf3fb00'); fg.addColorStop(0.45,'#eaf3fbee'); fg.addColorStop(1,'#eaf3fb00'); g.fillStyle=fg; g.fillRect(-40,hy-30,W+80,100);
  // objetos, de lejos a cerca
  const list=[];
  for(const s of RIDE_COURSE.side){ const dd=s.z-r.z; if(dd>-2.2 && dd<110) list.push({d:dd,x:s.x,kind:'pine',s:s.s,side:true}); }
  for(const o of RIDE_COURSE.obs){ const dd=o.z-r.z; if(dd>-2.4 && dd<110) list.push({d:dd,x:o.x,kind:o.kind,wide:o.wide,s:1}); }
  RIDE_COURSE.gems.forEach((gm,i)=>{ if(L.rideGot[i]) return; const dd=gm.z-r.z; if(dd>-2 && dd<90) list.push({d:dd,x:gm.x,kind:'gem',y:gm.y}); });
  list.push({d:0,kind:'player'}); list.sort((a,b)=>b.d-a.d);
  const SZ={rock:210,pine:430,snowman:230,log:200,gap:150};
  for(const o of list){ if(o.kind==='player'){ drawRider(); continue; }
    const p=rideProj(o.d), x=rideX(o.x||0,o.d,p), y=yOf(o.d); g.globalAlpha=clamp((112-o.d)/22,0,1)*(o.d<-1?clamp((o.d+2.4)/1.2,0,1):1);
    if(o.kind==='gem'){ const yy=y-(60+o.y*150)*p, hh=58*p; g.fillStyle='rgba(60,90,130,0.18)'; g.beginPath(); g.ellipse(x,y,22*p,7*p,0,0,7); g.fill(); if(ok(IMG.gem)){ const w=hh*IMG.gem.naturalWidth/IMG.gem.naturalHeight; g.drawImage(IMG.gem,x-w/2,yy-hh/2+Math.sin(gt*5+o.d)*4*p,w,hh); } else { g.fillStyle=C.sun; g.beginPath(); g.arc(x,yy,16*p,0,7); g.fill(); } }
    else if(o.kind==='gap'){ const im=IMG.ride_gap, ww=RIDE_LW*3.9*p, hh=ww*0.2; if(ok(im)) g.drawImage(im,x-ww/2,y-hh*0.5,ww,hh); else { g.fillStyle='#1c3350'; g.beginPath(); g.ellipse(x,y,ww/2,hh/2,0,0,7); g.fill(); } }
    else if(o.kind==='log'){ const im=IMG.ride_log, ww=RIDE_LW*3.8*p, hh=128*p, pw=ww/3*1.08; g.fillStyle='rgba(60,90,130,0.25)'; g.beginPath(); g.ellipse(x,y,ww*0.5,12*p,0,0,7); g.fill(); if(ok(im)){ for(let k=-1;k<=1;k++) g.drawImage(im,x+k*ww/3-pw/2,y-hh*0.9+(k?4*p:0),pw,hh); } else { g.fillStyle='#6E4A32'; g.fillRect(x-ww/2,y-60*p,ww,60*p); } }
    else { const im=IMG['ride_'+o.kind], hh=SZ[o.kind]*p*(o.s||1); g.fillStyle='rgba(60,90,130,0.25)'; g.beginPath(); g.ellipse(x,y,hh*0.32,hh*0.07,0,0,7); g.fill(); if(!spr(im,x,y+hh*0.03,hh)){ g.fillStyle=o.kind==='pine'?'#2f6b4f':'#8fc0e8'; g.beginPath(); g.moveTo(x,y-hh); g.lineTo(x+hh*0.3,y); g.lineTo(x-hh*0.3,y); g.fill(); } }
    if(o.wide && o.d>6 && o.d<46 && r.end<=0){ g.globalAlpha=0.6+0.4*Math.sin(gt*16); outlined('¡SALTA!',x,y-(o.kind==='gap'?70:130)*p-20,22+26*p,'#fff','#2c4f73','center',6); }
    g.globalAlpha=1; }
  // el alud pisándote los talones
  { const k=clamp(0.25+r.danger*0.75+(r.dead>0?1:0),0,1.4), hgt=70+150*k; const ag=g.createLinearGradient(0,H-hgt,0,H); ag.addColorStop(0,'#ffffff00'); ag.addColorStop(1,'#ffffff'); g.fillStyle=ag; g.fillRect(-40,H-hgt,W+80,hgt+40);
    g.fillStyle='#ffffffcc'; for(let i=0;i<9;i++){ const a=gt*3+i*1.9; g.beginPath(); g.arc(i*160+Math.sin(a)*30, H+24-k*40+Math.cos(a*1.3)*10, 70+(i%3)*18, 0, 7); g.fill(); } }
  // nieve que pasa
  g.strokeStyle='#ffffffbb'; g.lineWidth=2.5; g.lineCap='round'; for(let i=0;i<22;i++){ const t=((gt*1.6+i/22+(i*0.37)%1)%1), a=(i*2.399)%6.283, rr0=60+t*t*760, x=W/2+Math.cos(a)*rr0*1.25, y=hy+40+Math.sin(a)*rr0*0.75; g.globalAlpha=t*0.8; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*24*t,y+Math.sin(a)*14*t); g.stroke(); } g.globalAlpha=1; g.lineCap='butt';
  g.restore();
  drawHUD(); drawBanner();
  if(r.t<5 && r.t>2.2){ g.globalAlpha=clamp((5-r.t)*2,0,1)*clamp((r.t-2.2)*3,0,1); g.fillStyle='#1F1B5Cdd'; rr(W/2-300,104,600,46,23); g.fill(); text(isTouch?'◀ ▶ para esquivar  ·  botón de salto para troncos y grietas':'← → para esquivar  ·  ESPACIO para saltar troncos y grietas',W/2,127,18,C.cream,'center'); g.globalAlpha=1; }
  if(r.end>0){ g.fillStyle='rgba(255,255,255,'+clamp((r.end-0.5)/0.9,0,1)+')'; g.fillRect(0,0,W,H); }
  if(r.paused){ g.fillStyle='rgba(20,18,60,0.62)'; g.fillRect(0,0,W,H); outlined('PAUSA',W/2,H/2-40,64,'#FFF6DE','#1F1B5C'); text(isTouch?'Toca ☰ para seguir':'ESC para seguir  ·  E para volver a la plaza',W/2,H/2+30,22,C.cream,'center'); }
  drawSoundBtns(); }
function drawRider(){ const r=ride, x=rideX(r.x,0,1), y=RIDE_GY; const air=r.y>0, im=air&&ok(IMG.ride_jump)?IMG.ride_jump:IMG.ride_run, hh=236*(1+clamp(r.y,0,2.5)*0.05);
  g.fillStyle='rgba(50,80,120,0.3)'; g.beginPath(); g.ellipse(x,y+4,86*(1-clamp(r.y/3,0,0.5)),18*(1-clamp(r.y/3,0,0.5)),0,0,7); g.fill();
  for(const p of r.parts){ g.globalAlpha=clamp(p.life*2.5,0,1); g.fillStyle='#fff'; g.beginPath(); g.arc(x+p.x,y+p.y,p.s,0,7); g.fill(); } g.globalAlpha=1;
  if(r.inv>0 && Math.floor(gt*18)%2===0 && r.dead<=0) return;
  const bob=air?0:Math.abs(Math.sin(r.bob))*-9, rot=r.vx*0.07 + (r.dead>0?(0.9-r.dead)*1.6:0);
  g.save(); g.filter=SKINF[save.skin]||'none'; if(!spr(im,x,y+10+bob-r.y*118,hh,r.face>0,1+(air?0:Math.sin(r.bob*2)*0.02),1-(air?0:Math.sin(r.bob*2)*0.02),rot)){ g.fillStyle='#F08A24'; g.beginPath(); g.arc(x,y-70-r.y*118,46,0,7); g.fill(); } g.restore(); }

// ---------------- enganche con el bucle del juego ----------------
function extrasUpdate(dt){ if(scene==='ride'){ if(!ride){ scene='play'; return false; } updateRide(dt); return true; } return false; }
function extrasRender(){ if(scene==='ride' && ride){ drawRide(); return true; } return false; }
window.__extras = {get ride(){return ride;}, startRide, RIDE_COURSE, RIDE_LEN};
