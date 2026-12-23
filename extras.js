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
function updateRide(dt){ const r=ride; if(pressed.pause && r.end<=0 && r.dead<=0){ r.paused=!r.paused; Sfx.play('check'); } if(r.paused){ if(pressed.album){ r.paused=false; ride=null; scene='play'; Sfx.music(L.music||'forest'); startLevel('hub'); } return; } r.t+=dt; if(window.NILO_PRUEBA) P.hearts=P.maxHearts;
  if(r.dead>0){ r.dead-=dt; r.speed=lerp(r.speed,0,dt*4); r.z+=r.speed*dt; if(r.dead<=0) endRide(false); return; }
  const vmax = 36 + 10*clamp(r.z/RIDE_LEN,0,1); /* frenar: con ↓ (o S) Témpano clava las pezuñas y baja a algo más de la mitad, para dar tiempo a esquivar */
  const brake=keys.down && r.end<=0, fast=keys.up && !brake && r.end<=0, vtop=brake?vmax*0.58:(fast?vmax*1.2:vmax); r.braking=brake; if(r.speed>vtop) r.speed=Math.max(vtop, r.speed-dt*46); else r.speed = Math.min(vtop, r.speed + dt*(r.speed<vmax*0.7?16:(fast?12:5))); r.z += r.speed*dt;
  if(brake && r.y<=0 && Math.random()<0.7) r.parts.push({x:rnd(-60,60),y:0,vx:rnd(-220,220),vy:rnd(-220,-90),life:0.45,s:rnd(5,10)});
  // dirección
  const dir=(keys.right?1:0)-(keys.left?1:0); r.vx = lerp(r.vx, dir*2.7, dt*(dir?9:12)); r.x = clamp(r.x + r.vx*dt, -1.3, 1.3); if(dir) r.face=dir; if(Math.abs(r.x)>=1.3) r.vx=0;
  // salto
  if((pressed.jump||pressed.up) && r.y<=0 && r.end<=0){ r.vy=11.6; r.y=0.01; Sfx.play('jump'); }
  if(r.y>0){ r.vy-=27*dt; r.y+=r.vy*dt; if(r.y<=0){ r.y=0; r.vy=0; r.shake=4; for(let i=0;i<8;i++) r.parts.push({x:rnd(-60,60),y:0,vx:rnd(-160,160),vy:rnd(-260,-80),life:0.5,s:rnd(4,9)}); } }
  r.bob += dt*r.speed*0.42; if(r.inv>0) r.inv-=dt; if(r.shake>0) r.shake=Math.max(0,r.shake-dt*20); r.danger=lerp(r.danger,(r.hits||0)/3,dt*3);   /* el alud se acerca un tercio con cada tropiezo y ya no se aleja */
  if(r.y<=0 && Math.random()<0.6) r.parts.push({x:rnd(-50,50),y:0,vx:rnd(-90,90)-r.vx*40,vy:rnd(-150,-40),life:0.4,s:rnd(3,7)});
  for(const p of r.parts){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=700*dt; p.life-=dt; } r.parts=r.parts.filter(p=>p.life>0);
  P.x = lerp(5420, 7500, clamp(r.z/RIDE_LEN,0,1));   // para la barra de progreso
  if(run) run.time += dt;
  // gemas
  RIDE_COURSE.gems.forEach((gm,i)=>{ if(L.rideGot[i]) return; const d=gm.z-r.z; if(d<1.4 && d>-1.4 && Math.abs(gm.x-r.x)<0.55 && Math.abs(gm.y-r.y)<0.75){ L.rideGot[i]=true; run && run.gems++; if(run) run.gemPulse=1; Sfx.play('gem'); } });
  // obstáculos
  if(r.end<=0) for(const o of RIDE_COURSE.obs){ const d=o.z-r.z; if(d>1.5||d<-1.5||o.hit===r) continue;
    const touch = o.wide ? (o.kind==='gap' ? r.y<0.12 : r.y<0.8) : (Math.abs(o.x-r.x)<0.6 && r.y<(o.kind==='pine'?3:0.95));
    if(touch && r.inv<=0){ o.hit=r; r.hits=(r.hits||0)+1; r.inv=1.3; r.speed*=0.45; r.shake=14; if(r.hits<3) banner={title:r.hits===1?'¡El alud se acerca!':'¡Lo tienes encima!',sub:r.hits===1?'Primer tropiezo de tres':'Un tropiezo más y te alcanza',t:1.4}; Sfx.play('hurt'); flash=0.2; noteDeath('chase');
      if(o.kind==='gap'){ r.vy=7; r.y=0.01; } if(r.hits>=3){ r.dead=0.9; r.danger=1; Sfx.play('slam'); banner={title:'¡Te alcanzó el alud!',sub:'Tres tropiezos son demasiados',t:1.6}; return; } } }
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
  if(r.end<=0 && r.dead<=0 && !r.paused) drawRideKeys([['↑','Acelera'],['← →','Esquiva'],['↓','Frena'],['ESPACIO','Salta']]);
  if(r.end>0){ g.fillStyle='rgba(255,255,255,'+clamp((r.end-0.5)/0.9,0,1)+')'; g.fillRect(0,0,W,H); }
  if(r.paused){ g.fillStyle='rgba(20,18,60,0.62)'; g.fillRect(0,0,W,H); outlined('PAUSA',W/2,H/2-40,64,'#FFF6DE','#1F1B5C'); text(isTouch?'Toca ☰ para seguir':'ESC para seguir  ·  Q para salir a la plaza',W/2,H/2+30,22,C.cream,'center'); }
  drawSoundBtns(); }
function drawRider(){ const r=ride, x=rideX(r.x,0,1), y=RIDE_GY; const air=r.y>0, im=air&&ok(IMG.ride_jump)?IMG.ride_jump:IMG.ride_run, hh=236*(1+clamp(r.y,0,2.5)*0.05);
  g.fillStyle='rgba(50,80,120,0.3)'; g.beginPath(); g.ellipse(x,y+4,86*(1-clamp(r.y/3,0,0.5)),18*(1-clamp(r.y/3,0,0.5)),0,0,7); g.fill();
  for(const p of r.parts){ g.globalAlpha=clamp(p.life*2.5,0,1); g.fillStyle='#fff'; g.beginPath(); g.arc(x+p.x,y+p.y,p.s,0,7); g.fill(); } g.globalAlpha=1;
  if(r.inv>0 && Math.floor(gt*18)%2===0 && r.dead<=0) return;
  const bob=air?0:Math.abs(Math.sin(r.bob))*-9, rot=r.vx*0.07 + (r.dead>0?(0.9-r.dead)*1.6:0);
  g.save(); g.filter=SKINF[save.skin]||'none'; if(!spr(im,x,y+10+bob-r.y*118,hh,r.face>0,1+(air?0:Math.sin(r.bob*2)*0.02),1-(air?0:Math.sin(r.bob*2)*0.02),rot)){ g.fillStyle='#F08A24'; g.beginPath(); g.arc(x,y-70-r.y*118,46,0,7); g.fill(); } g.restore(); }

// ---------------- enganche con el bucle del juego ----------------
function extrasUpdate(dt){ if(typeof minaUpdateHook==='function' && scene==='mina') return minaUpdateHook(dt); if(scene==='sala'){ if(typeof sala==='undefined'||!sala){ scene='play'; return false; } updateSala(dt); return true; } if(scene==='ride'){ if(!ride){ scene='play'; return false; } updateRide(dt); return true; } return false; }
function extrasRender(){ if(typeof minaRenderHook==='function' && scene==='mina') return minaRenderHook(); if(scene==='sala' && typeof sala!=='undefined' && sala){ drawSala(); return true; } if(scene==='ride' && ride){ drawRide(); return true; } return false; }
window.__extras = {get ride(){return ride;}, startRide, RIDE_COURSE, RIDE_LEN};

// ============================================================
//  GRUTA DE CRISTAL: mina de verdad
//  Nilo va DENTRO de la vagoneta, dianas que cambian la vía
//  y la oscuridad que se acerca si te quedas sin luz.
// ============================================================
loadImgs(['gruta_drop','gruta_ncart','gruta_ncart_low','gruta_rail','gruta_diana','gruta_diana_ok','gruta_sw_red','gruta_sw_green','gruta_cortada']);
HINTS.dark.push('En la vagoneta, pulsa F cuando veas una diana: cambia la vía antes de la barrera.','Si te quedas a oscuras mucho rato, la oscuridad muerde. Despierta luciérnagas.');
function drawCartRider(){ if(!L || !L.cart || !P.cartOn || !ok(IMG.gruta_ncart)) return false;
  const low=P.crouch && ok(IMG.gruta_ncart_low), im=low?IMG.gruta_ncart_low:IMG.gruta_ncart, hh=low?112:146;
  const x=P.x+P.w/2-cam.x, y=P.y+P.h-cam.y+9+(P.onGround?Math.abs(Math.sin(gt*19))*-2.5:0), rot=P.onGround?Math.sin(gt*9)*0.015:clamp(P.vy/2600,-0.16,0.2);
  g.fillStyle='#00000040'; g.beginPath(); g.ellipse(x,P.y+P.h-cam.y+4,52,8,0,0,7); g.fill();
  const a=P.inv>0?(Math.floor(P.inv*14)%2?0.4:1):1; spr(im,x,y,hh,false,1,1,rot,a);
  // luz del farolillo
  const gl=g.createRadialGradient(x+56,y-66,2,x+56,y-66,46); gl.addColorStop(0,'rgba(255,214,120,0.55)'); gl.addColorStop(1,'rgba(255,214,120,0)'); g.fillStyle=gl; g.beginPath(); g.arc(x+56,y-66,46,0,7); g.fill();
  return true; }
function drawDianaCode(hit){ // colgada de (0,0), centro en (0,150)
  g.lineJoin='round'; g.strokeStyle='#2a2238'; g.lineWidth=5; for(let i=0;i<6;i++){ g.beginPath(); g.ellipse(0,8+i*18,5,9,0,0,7); g.stroke(); } g.strokeStyle='#8f8aa6'; g.lineWidth=2.5; for(let i=0;i<6;i++){ g.beginPath(); g.ellipse(0,8+i*18,5,9,0,0,7); g.stroke(); }
  const cy=150, R=44; g.fillStyle='#00000055'; g.beginPath(); g.ellipse(5,cy+6,R,R,0,0,7); g.fill();
  const wood=g.createRadialGradient(-12,cy-14,4,0,cy,R+6); wood.addColorStop(0,'#c99560'); wood.addColorStop(1,'#7a4a26'); g.fillStyle=wood; g.strokeStyle='#2a1a10'; g.lineWidth=5; g.beginPath(); g.arc(0,cy,R+5,0,7); g.fill(); g.stroke();
  const cols=hit?['#eafbe6','#5cc46a','#eafbe6','#2f9a48']:['#fff4e6','#d8433f','#fff4e6','#b3262b']; [R-3,R-13,R-23,R-33].forEach((r,i)=>{ g.fillStyle=cols[i]; g.beginPath(); g.arc(0,cy,r,0,7); g.fill(); g.strokeStyle='#2a1a1055'; g.lineWidth=1.5; g.stroke(); });
  g.strokeStyle='#ffffff66'; g.lineWidth=4; g.beginPath(); g.arc(0,cy,R-8,3.6,4.9); g.stroke();
  if(hit){ g.save(); g.translate(0,cy); g.rotate(-0.5); if(!spr(IMG.hud_acorn,0,14,30)){ g.fillStyle='#C98A5B'; g.beginPath(); g.arc(0,0,9,0,7); g.fill(); } g.restore(); g.strokeStyle='#8DE08A'; g.lineWidth=3; for(let i=0;i<8;i++){ const a=i*0.785+gt*2; g.beginPath(); g.moveTo(Math.cos(a)*(R+10),cy+Math.sin(a)*(R+10)); g.lineTo(Math.cos(a)*(R+20),cy+Math.sin(a)*(R+20)); g.stroke(); } } }
function drawSignalCode(x,gy,green,t){ g.lineJoin='round'; g.lineCap='round'; const col=green?'#6BE38A':'#FF5A4A';
  g.strokeStyle='#2a1a10'; g.lineWidth=13; g.beginPath(); g.moveTo(x,gy); g.lineTo(x,gy-96); g.stroke(); g.strokeStyle='#8a5a34'; g.lineWidth=8; g.beginPath(); g.moveTo(x,gy); g.lineTo(x,gy-96); g.stroke();
  const k=green?clamp(t*5,0,1):0, ang=lerp(-0.7,0.7,k); g.save(); g.translate(x,gy-14); g.rotate(ang); g.strokeStyle='#2a2238'; g.lineWidth=10; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-44); g.stroke(); g.strokeStyle='#8f8aa6'; g.lineWidth=5; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-44); g.stroke(); g.fillStyle='#d8433f'; g.strokeStyle='#2a1a10'; g.lineWidth=3; g.beginPath(); g.arc(0,-48,8,0,7); g.fill(); g.stroke(); g.restore();
  const gl=g.createRadialGradient(x,gy-108,2,x,gy-108,46); gl.addColorStop(0,col+'cc'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(x,gy-108,46,0,7); g.fill();
  g.fillStyle='#3a3350'; g.strokeStyle='#17122a'; g.lineWidth=4; rr(x-13,gy-126,26,34,6); g.fill(); g.stroke(); g.fillStyle=col; g.beginPath(); g.arc(x,gy-109,8.5,0,7); g.fill(); g.fillStyle='#ffffffaa'; g.beginPath(); g.arc(x-3,gy-112,3,0,7); g.fill(); }
function drawBarrierCode(x,gy,away){ g.save(); if(away){ g.translate(x+20,gy-62); g.scale(0.68,0.68); g.globalAlpha=0.55; } else g.translate(x,gy);
  g.lineJoin='round'; const rock=(px,py,r,sd)=>{ const gr=g.createLinearGradient(px,py-r,px,py+r); gr.addColorStop(0,'#8d7bd6'); gr.addColorStop(1,'#3a2f66'); g.fillStyle=gr; g.strokeStyle='#17122a'; g.lineWidth=4; g.beginPath(); for(let i=0;i<7;i++){ const a=i/7*6.283, rr2=r*(0.78+0.3*((Math.sin(sd*7+i*2.3)+1)/2)); const X=px+Math.cos(a)*rr2, Y=py+Math.sin(a)*rr2*0.85; i?g.lineTo(X,Y):g.moveTo(X,Y); } g.closePath(); g.fill(); g.stroke(); g.strokeStyle='#ffffff33'; g.lineWidth=3; g.beginPath(); g.arc(px-r*0.2,py-r*0.25,r*0.45,3.5,4.9); g.stroke(); };
  rock(-34,-22,30,1); rock(30,-26,34,2); rock(0,-62,30,3); rock(62,-16,20,4);
  const plank=(a)=>{ g.save(); g.translate(8,-58); g.rotate(a); g.fillStyle='#a8713f'; g.strokeStyle='#2a1a10'; g.lineWidth=4; rr(-62,-9,124,18,4); g.fill(); g.stroke(); g.strokeStyle='#7a4a26'; g.lineWidth=2; g.beginPath(); g.moveTo(-50,-2); g.lineTo(40,-3); g.stroke(); g.fillStyle='#3a3350'; for(const px of [-50,50]){ g.beginPath(); g.arc(px,0,3.5,0,7); g.fill(); } g.restore(); };
  plank(0.5); plank(-0.5);
  const gl=g.createRadialGradient(8,-108,2,8,-108,40); gl.addColorStop(0,'#FF5A4Acc'); gl.addColorStop(1,'#FF5A4A00'); g.fillStyle=gl; g.beginPath(); g.arc(8,-108,40*(0.85+0.15*Math.sin(gt*8)),0,7); g.fill(); g.fillStyle='#3a3350'; g.strokeStyle='#17122a'; g.lineWidth=4; rr(-3,-122,22,28,5); g.fill(); g.stroke(); g.fillStyle='#FF5A4A'; g.beginPath(); g.arc(8,-108,7,0,7); g.fill();
  g.restore(); }
{ const _mk=makeGruta; makeGruta=function(){ const lv=_mk(), G=600;
  // cambios de vía: {x: barrera, tx/ty: diana}
  lv.sw=[{x:4330,tx:3900,ty:G-240},{x:5020,tx:4680,ty:G-240},{x:5590,tx:5300,ty:G-240}].map(w=>Object.assign(w,{hit:false,broke:false,t:0}));
  lv.arrows=[]; lv.fear=0;
  const pt=lv.tick; lv.tick=(dt,pb,pc)=>{ if(pt) pt(dt,pb,pc);
    // --- dianas ---
    if(P.cartOn){ const tg=lv.sw.find(w=>!w.hit && !w.shot && w.tx>P.x-30 && w.tx-P.x<620);
      if((pressed.fire||pressed.act||pressed.spin)){ if(tg){ tg.shot=true; lv.arrows.push({x:pc.x+20,y:pc.y-30,w:tg,t:0}); Sfx.play('jump'); } }
      for(const w of lv.sw){ if(!w.hit && !w.broke && P.x+P.w>w.x-6 && P.x<w.x+60){ w.broke=true; hurtPlayer(w.x+80,'dark'); addShake(14); Sfx.play('crate'); burst(w.x+30,G-40,26,'#8d7bd6',340,0.6,7,800); floatText(w.x,G-150,'¡Vía cortada! Dispara antes a la diana (F)',C.cream); } } }
    for(const a of lv.arrows){ a.t+=dt*4.2; const k=Math.min(1,a.t); a.cx=lerp(a.x,a.w.tx,k); a.cy=lerp(a.y,a.w.ty,k)-Math.sin(k*Math.PI)*46;
      if(k>=1 && !a.done){ a.done=true; a.w.hit=true; a.w.t=0; Sfx.play('check'); Sfx.play('ok'); burst(a.w.tx,a.w.ty,22,'#8DE08A',300,0.5,5,300); floatText(a.w.tx,a.w.ty-60,'¡Cambio de vía!',C.mint); } }
    lv.arrows=lv.arrows.filter(a=>!a.done); for(const w of lv.sw) w.t+=dt;
    // --- la oscuridad se acerca ---
    const b=L.boss, safe = P.cartOn || (b && b.state!=='sleep') || scene!=='play' || L.lights.some(l=>l.on && Math.hypot(l.x-pc.x,l.y-pc.y)<l.r*1.35);
    if(safe) lv.fear=Math.max(0,lv.fear-dt*1.4); else { lv.fear+=dt/(pw('light')?13:7.5);
      if(lv.fear>0.5 && !lv.fearSaid){ lv.fearSaid=true; floatText(pc.x,pc.y-70,'La oscuridad se acerca... ¡despierta una luciérnaga!',C.cream); Sfx.play('roll'); }
      if(lv.fear>=1){ lv.fear=0.5; lv.fearSaid=false; hurtPlayer(pc.x-P.face*30,'dark'); floatText(pc.x,pc.y-70,'¡La oscuridad muerde!',C.cream); } }
    if(lv.fear<0.2) lv.fearSaid=false; };
  const or=lv.onReset; lv.onReset=(soft)=>{ if(or) or(soft); lv.fear=0; for(const w of lv.sw){ if(w.x>L.cp.x){ w.hit=false; w.shot=false; w.broke=false; } } };
  const df=lv.drawFront; lv.drawFront=()=>{ if(df) df(); const gy=G-cam.y;
    for(const w of lv.sw){ const bx=w.x-cam.x, tx=w.tx-cam.x, ty=w.ty-cam.y; if(bx<-500||tx>W+300) continue;
      // cadena y diana
      const dim=w.hit?IMG.gruta_diana_ok:IMG.gruta_diana, sway=Math.sin(gt*2+w.x)*0.05+(w.hit?Math.sin(w.t*14)*Math.exp(-w.t*3)*0.5:0);
      g.save(); g.translate(tx,ty-150); g.rotate(sway); if(ok(dim)){ const hh=210, ww=hh*dim.naturalWidth/dim.naturalHeight; g.drawImage(dim,-ww/2,0,ww,hh); } else drawDianaCode(w.hit); g.restore();
      if(!w.hit && P.cartOn && w.tx>P.x-30 && w.tx-P.x<620){ const pu=1+Math.sin(gt*10)*0.08; g.fillStyle='#FFF6DE'; g.strokeStyle='#1F1B5C'; g.lineWidth=4; rr(tx-22*pu,ty-128-22*pu,44*pu,44*pu,10); g.fill(); g.stroke(); text(isTouch?'E':'F',tx,ty-127,26,'#1F1B5C','center',FONT_T); }
      // poste de señal
      const si=w.hit?IMG.gruta_sw_green:IMG.gruta_sw_red; if(!(ok(si) && spr(si,bx-110,gy+6,120,false))) drawSignalCode(bx-110,gy,w.hit,w.t);
      // barrera: en tu vía (rojo) o apartada en la vía muerta (verde)
      const ci=IMG.gruta_cortada; if(!w.broke){ if(ok(ci)){ if(w.hit){ g.save(); g.globalAlpha=0.55; spr(ci,bx+60,gy-58,96,false); g.restore(); } else spr(ci,bx+40,gy+8,140,false); } else drawBarrierCode(bx+40,gy,w.hit); }
    }
    for(const a of lv.arrows){ const x=a.cx-cam.x, y=a.cy-cam.y; if(x===undefined||isNaN(x)) continue; g.save(); g.translate(x,y); g.rotate(a.t*9); if(!spr(IMG.hud_acorn,0,12,26)){ g.fillStyle='#C98A5B'; g.beginPath(); g.arc(0,0,8,0,7); g.fill(); } g.restore(); }
  };
  // ojos de la oscuridad alrededor de Nilo
  const ov0=lv.overlay; lv.overlay=()=>{ if(ov0) ov0(); const f=lv.fear; if(f<0.18) return; const cx=P.x+P.w/2-cam.x, cy=P.y+P.h/2-cam.y, R=(L.lightR||230)*(1-0.58*f)*0.56+18;
    for(let i=0;i<9;i++){ const ex=((i*263+71)%1180)+50, ey=((i*197+40)%560)+70; if(Math.hypot(ex-cx,ey-cy)<R*1.9) continue; const al=clamp((f-0.3-i*0.03)*1.8,0,0.9), bl=(Math.sin(gt*0.9+i*1.7)>0.95)?0.15:1, sz=0.6+(i%3)*0.18; if(al<=0) continue;
      g.save(); g.translate(ex,ey); g.scale(sz,sz); g.globalAlpha=al; g.shadowColor='#FFC400'; g.shadowBlur=12; for(const s of [-1,1]){ g.fillStyle='#FFD21F'; g.beginPath(); g.ellipse(s*10,0,7,4.5*bl,s*-0.3,0,7); g.fill(); g.fillStyle='#120a04'; g.beginPath(); g.ellipse(s*10,0,1.5,3.8*bl,0,0,7); g.fill(); } g.restore(); }
    for(let i=0;i<7;i++){ const a=i*0.9+Math.sin(gt*0.7+i)*0.25, x=cx+Math.cos(a)*R*1.25, y=cy+Math.sin(a)*R*0.9, bl=(Math.sin(gt*1.3+i*2.1)>0.93)?0.15:1, al=clamp((f-0.18)*1.6,0,1)*(0.75+0.25*Math.sin(gt*1.6+i));
      g.save(); g.translate(x,y); g.rotate(Math.atan2(cy-y,cx-x)); g.globalAlpha=al; g.shadowColor='#FFC400'; g.shadowBlur=16;
      for(const s of [-1,1]){ g.fillStyle='#FFD21F'; g.beginPath(); g.ellipse(0,s*9,9,5*bl,s*0.35,0,7); g.fill(); g.fillStyle='#120a04'; g.beginPath(); g.ellipse(2.5,s*9,1.8,4.4*bl,0,0,7); g.fill(); } g.restore(); }
    if(f>0.6){ g.fillStyle=`rgba(6,3,14,${(f-0.6)*0.6})`; g.fillRect(0,0,W,H); } };
  return lv; }; }

// Cuadrito de teclas a la derecha en las carreras (jabalí y mina): siempre a la vista, sin tapar el camino.
function drawRideKeys(rows){ if(typeof isTouch!=='undefined' && isTouch) return; const w=232, h=20+rows.length*34, x=W-w-18, y=176;
  g.save(); g.globalAlpha=0.92; g.fillStyle='#1F1B5Ccc'; rr(x,y,w,h,16); g.fill(); g.strokeStyle='#8fb8ffaa'; g.lineWidth=2; rr(x,y,w,h,16); g.stroke(); g.globalAlpha=1;
  rows.forEach((r,i)=>{ const cy=y+27+i*34, kw=r[0].length>3?86:58; g.fillStyle='#FFF6DE'; rr(x+12,cy-13,kw,26,8); g.fill(); text(r[0],x+12+kw/2,cy,r[0].length>3?13:16,'#2a1450','center',FONT_B,800); text(r[1],x+22+kw,cy,16,C.cream,'left',FONT_B,700); }); g.restore(); }
