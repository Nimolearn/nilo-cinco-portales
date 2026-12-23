"use strict";
// ============================================================
//  CASTILLO GRIS, tramo nuevo (entre la galería y la antesala):
//  1) losas que se hunden, 2) la barra del techo con serpientes,
//  3) cerrojos de pitidos (W en el verde), 4) el muro que avanza.
// ============================================================
const C2 = { x0:5900 };
function castilloExtra(lv,b,G){ const X=C2.x0;
  // 1) losas que se hunden: hay que encadenar los saltos sin pararse
  b.gnd(X,230); b.check(X+90); b.sign(X+170,'Estas losas se hunden al pisarlas: ¡no te pares!');
  const sl=[[300,560,96],[440,500,96],[580,560,90],[715,470,90],[850,540,84],[975,450,84],[1100,520,84]];
  sl.forEach((s,i)=>{ b.crumble(X+s[0],s[1],s[2]); b.gem(X+s[0]+s[2]/2,s[1]-70); });
  b.blink(X+1230,470,100,2.4,0,0.62);
  // 2) la barra del techo
  b.gnd(X+1370,270); b.check(X+1440); b.block(X+1540,G-70,100,70); b.sign(X+1530,'Salta y agárrate a la barra. ← → avanzas, ↓ te sueltas. Cuidado con lo que baja del techo');
  lv.bar={x0:X+1550,x1:X+2520,y:G-196,on:false,cd:0,sw:0};
  lv.snakes=[X+1900,X+2110,X+2330].map((x,i)=>({x,per:2.5-i*0.2,ph:i*0.9,t:0,k:0}));
  b.gemRow(X+1700,G-150,3,60); b.gemRow(X+1990,G-150,2,50); b.gemRow(X+2200,G-150,2,50); b.gemRow(X+2420,G-150,2,50);
  // 3) cerrojos de pitidos
  b.gnd(X+2540,2100); b.check(X+2610); b.sign(X+2700,'Cerrojos de pitidos: pi, pi, pi en rojo... y pulsa W justo en el pi VERDE');
  lv.locks=[[X+2900,3,0.5],[X+3120,4,0.4],[X+3340,2,0.32],[X+3560,5,0.28]].map((d,i)=>({x:d[0],n:d[1],iv:d[2],t:0,open:0,done:false,boom:0,solid:null,i}));
  lv.locks.forEach(k=>{ k.solid={x:k.x,y:G-330,w:44,h:330,nodraw:true}; lv.solids.push(k.solid); });
  b.gemRow(X+2960,G-60,3,44); b.gemRow(X+3180,G-60,3,44); b.gemRow(X+3400,G-60,3,44);
  // 4) palanca y muro que avanza: hasta la antesala (X+3400 = suelo viejo desplazado)
  b.check(X+3840); b.sign(X+3910,'La palanca abre la reja... y despierta al muro. ¡Corre!');
  lv.lever={x:X+4000,on:false,t:0}; lv.wall={x:X+3700,x0:X+3700,on:false,v:150};
  lv.gate2={x:X+4540,open:0,solid:{x:X+4540,y:G-330,w:44,h:330,nodraw:true}}; lv.solids.push(lv.gate2.solid);
  [X+4130,X+4290,X+4450].forEach((x,i)=>b.haz('crusher',x,G-340,110,150,{travel:190,per:1.9,ph:i*0.63,k:0}));
  b.gemRow(X+4060,G-60,2,36); b.gemRow(X+4226,G-60,2,36); b.gemRow(X+4386,G-60,2,36);
  const pt=lv.tick; lv.tick=(dt,pb,pc)=>{ if(pt) pt(dt,pb,pc); castillo2Tick(lv,dt,G); };
  const df=lv.drawFront; lv.drawFront=()=>{ if(df) df(); castillo2Draw(lv,G); };
  const orr=lv.onReset; lv.onReset=(soft)=>{ if(orr) orr(soft); lv.bar.on=false; lv.wall.on=false; lv.wall.x=lv.wall.x0; if(lv.gate2.open<1){ lv.lever.on=false; lv.gate2.open=0; lv.gate2.solid.y=G-330; } lv.locks.forEach(k=>{ k.t=0; k.boom=0; }); };
}
function c2Beep(f){ if(Sfx.tone) Sfx.tone(f,0.09,'sine',0.14); }
function castillo2Tick(lv,dt,G){ const px=P.x+P.w/2;
  // ---- barra del techo ----
  const br=lv.bar; br.cd=Math.max(0,br.cd-dt);
  if(!br.on && br.cd<=0 && !P.onGround && px>br.x0 && px<br.x1 && P.y<br.y+22 && P.y>br.y-34 && P.vy<520){ br.on=true; Sfx.play('check'); }
  if(br.on){ if(keys.down || pressed.jump || px<br.x0-6 || px>br.x1+6 || P.onGround){ br.on=false; br.cd=0.45; if(pressed.jump) P.vy=-380; }
    else { P.y=br.y+2; P.vy=0; P.vx=clamp(P.vx,-150,150); P.gliding=true; P.rolling=0; br.sw+=Math.abs(P.vx)*dt*0.03; P.safe=null; } }
  for(const s of lv.snakes){ s.t+=dt; const c=(s.t+s.ph)%s.per; // 0-0.6 aviso, 0.6-0.85 baja, 0.85-1.35 abajo, luego sube
    let k=0; if(c>0.6 && c<0.85) k=(c-0.6)/0.25; else if(c>=0.85 && c<1.35) k=1; else if(c>=1.35 && c<1.75) k=1-(c-1.35)/0.4; s.warn=c>0.1&&c<=0.6;
    if(k===1 && s.k<1 && Math.abs(s.x-px)<620) Sfx.play('ko'); s.k=k;
    if(k>0.55 && Math.abs(px-s.x)<34 && P.y<br.y+150*k && P.y+P.h>br.y-20 && P.inv<=0){ br.on=false; br.cd=0.6; hurtPlayer(s.x,'enemy'); } }
  // ---- cerrojos de pitidos ----
  for(const k of lv.locks){ if(k.done){ if(k.open<1){ k.open=Math.min(1,k.open+dt*2.2); k.solid.y=G-330+k.open*340; if(k.open>=1) k.solid.h=0; } continue; }
    const near=px>k.x-230 && px<k.x+10 && Math.abs((P.y+P.h)-G)<120; k.near=near; if(k.boom>0){ k.boom-=dt; continue; }
    if(!near){ k.t=0; k.step=-1; continue; }
    const cyc=k.n*k.iv+0.62+0.5; k.t+=dt; const c=k.t%cyc; const step=c<k.n*k.iv?Math.floor(c/k.iv):(c<k.n*k.iv+0.62?k.n:k.n+1);
    if(step!==k.step){ k.step=step; if(step<k.n) c2Beep(420); else if(step===k.n) c2Beep(880); }
    k.green=step===k.n; k.lit=step<k.n && (c%k.iv)<k.iv*0.55;
    if(pressed.up){ if(k.green){ k.done=true; Sfx.play('ok'); Sfx.play('slam'); addShake(6); floatText(k.x,G-200,'¡Cerrojo abierto!','#8DE08A'); burst(k.x+22,G-170,18,'#8DE08A',260); }
      else { k.boom=0.9; k.t=0; k.step=-1; Sfx.play('slam'); addShake(10); burst(k.x-10,G-150,22,'#FF5A4A',320); hurtPlayer(k.x+40,'enemy'); floatText(k.x-40,G-210,'¡En rojo no! Espera al verde',C.cream); } } }
  // ---- palanca, reja y muro ----
  const lev=lv.lever, w=lv.wall, gt2=lv.gate2; lev.near=Math.abs(px-lev.x)<60 && Math.abs((P.y+P.h)-G)<60;
  if(lev.near && pressed.act && !lev.on){ lev.on=true; w.on=true; w.x=w.x0; Sfx.play('slam'); addShake(8); banner={title:'¡CORRE!',sub:'El muro avanza y las prensas no esperan',t:1.6}; }
  if(lev.on && gt2.open<1){ gt2.open=Math.min(1,gt2.open+dt*1.4); gt2.solid.y=G-330+gt2.open*340; if(gt2.open>=1) gt2.solid.h=0; }
  if(w.on){ w.x+=w.v*dt; if(Math.random()<0.5) parts.push({x:w.x+70,y:G-rnd(0,20),vx:rnd(20,120),vy:rnd(-160,-40),life:0.5,max:0.5,color:'#b9bccb',size:rnd(3,7),grav:500});
    if(px<w.x+78 && P.x>w.x0-200){ w.on=false; w.x=w.x0; lev.on=false; gt2.open=0; gt2.solid.y=G-330; gt2.solid.h=330; addShake(14); Sfx.play('slam'); hurtPlayer(px+60,'enemy'); if(scene==='play'){ P.reset(lev.x-120,G-60); P.inv=1.2; floatText(P.x,P.y-40,'El muro te alcanzó. Otra vez',C.cream); } }
    else if(w.x>gt2.x-90){ w.on=false; addShake(10); Sfx.play('slam'); } }
}
function c2Stone(x,y,w,h,r){ const gr=g.createLinearGradient(x,y,x+w,y+h); gr.addColorStop(0,'#b9bccb'); gr.addColorStop(0.5,'#8d91a3'); gr.addColorStop(1,'#5e6172'); g.fillStyle=gr; g.strokeStyle='#23252e'; g.lineWidth=5; rr(x,y,w,h,r); g.fill(); g.stroke();
  g.save(); rr(x,y,w,h,r); g.clip(); g.strokeStyle='#23252e55'; g.lineWidth=2.5; const bh=46; for(let yy=y+bh,row=0; yy<y+h; yy+=bh,row++){ g.beginPath(); g.moveTo(x,yy+((row*7)%5)); g.lineTo(x+w,yy+((row*3)%4)); g.stroke(); for(let xx=x+(row%2?24:50); xx<x+w; xx+=58){ g.beginPath(); g.moveTo(xx,yy-bh); g.lineTo(xx+3,yy); g.stroke(); } }
  g.fillStyle='#ffffff22'; g.fillRect(x+5,y+4,Math.max(4,w*0.16),h); g.restore(); }
function c2Iron(x1,y1,x2,y2,w){ g.lineCap='round'; g.strokeStyle='#17181f'; g.lineWidth=w+5; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); const gr=g.createLinearGradient(x1,y1-w,x1,y1+w); gr.addColorStop(0,'#a9adbd'); gr.addColorStop(1,'#565a6b'); g.strokeStyle=gr; g.lineWidth=w; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.strokeStyle='#ffffff55'; g.lineWidth=Math.max(1.5,w*0.2); g.beginPath(); g.moveTo(x1,y1-w*0.22); g.lineTo(x2,y2-w*0.22); g.stroke(); g.lineCap='butt'; }
function c2Snake(x,y,len,warn){ // serpiente de piedra y hierro que baja del techo
  const sway=Math.sin(gt*5+x)*(warn?5:9); g.lineCap='round'; g.lineJoin='round';
  const path=()=>{ g.beginPath(); g.moveTo(x,y-30); for(let i=1;i<=8;i++){ const t=i/8; g.lineTo(x+Math.sin(t*4.2+gt*3)*10*t+sway*t,y-30+(len+30)*t); } };
  g.strokeStyle='#17181f'; g.lineWidth=31; path(); g.stroke(); const gr=g.createLinearGradient(x-14,0,x+14,0); gr.addColorStop(0,'#7fbf6a'); gr.addColorStop(0.5,'#4f9a4a'); gr.addColorStop(1,'#2f6b3a'); g.strokeStyle=gr; g.lineWidth=24; path(); g.stroke();
  g.strokeStyle='#d9e89a'; g.lineWidth=5; g.setLineDash([5,15]); path(); g.stroke(); g.setLineDash([]);
  const hx=x+Math.sin(4.2+gt*3)*10+sway, hy=y+len; g.fillStyle='#4f9a4a'; g.strokeStyle='#17181f'; g.lineWidth=4.5; g.beginPath(); g.ellipse(hx,hy+10,23,20,0,0,7); g.fill(); g.stroke();
  g.fillStyle='#fff6c9'; g.beginPath(); g.ellipse(hx-9,hy+6,6.5,7.5,0,0,7); g.ellipse(hx+9,hy+6,6.5,7.5,0,0,7); g.fill(); g.stroke(); g.fillStyle='#17181f'; g.beginPath(); g.ellipse(hx-8,hy+8,2,4.5,0,0,7); g.ellipse(hx+10,hy+8,2,4.5,0,0,7); g.fill();
  g.strokeStyle='#17181f'; g.lineWidth=4; g.beginPath(); g.moveTo(hx-17,hy-4); g.lineTo(hx-3,hy+1); g.moveTo(hx+17,hy-4); g.lineTo(hx+3,hy+1); g.stroke();
  g.strokeStyle='#E0245E'; g.lineWidth=3.5; g.beginPath(); g.moveTo(hx,hy+28); g.lineTo(hx,hy+38+Math.sin(gt*16)*3); g.lineTo(hx-5,hy+45); g.moveTo(hx,hy+38); g.lineTo(hx+5,hy+45); g.stroke(); g.lineCap='butt'; }
function castillo2Draw(lv,G){ const gy=G-cam.y;
  // barra del techo: cadenas, barra y argollas
  { const br=lv.bar, x0=br.x0-cam.x, x1=br.x1-cam.x, y=br.y-cam.y; if(x1>-60 && x0<W+60){ for(let x=br.x0+20; x<br.x1; x+=170){ const sx=x-cam.x; g.strokeStyle='#17181f'; g.lineWidth=7; g.setLineDash([10,7]); g.beginPath(); g.moveTo(sx,y-8); g.lineTo(sx,y-600); g.stroke(); g.strokeStyle='#8d91a3'; g.lineWidth=3.5; g.beginPath(); g.moveTo(sx,y-8); g.lineTo(sx,y-600); g.stroke(); g.setLineDash([]); }
      c2Iron(x0,y,x1,y,13); for(let x=br.x0+60; x<br.x1; x+=110){ const sx=x-cam.x; g.strokeStyle='#17181f'; g.lineWidth=6; g.beginPath(); g.arc(sx,y+13,11,0,7); g.stroke(); g.strokeStyle='#c9a24a'; g.lineWidth=3; g.beginPath(); g.arc(sx,y+13,11,0,7); g.stroke(); }
      for(const s of lv.snakes){ const sx=s.x-cam.x; if(sx<-80||sx>W+80) continue; const top=y-70; // agujero en el techo
        g.fillStyle='#0d0e14'; g.strokeStyle='#23252e'; g.lineWidth=5; g.beginPath(); g.ellipse(sx,top,36,17,0,0,7); g.fill(); g.stroke(); g.strokeStyle='#8d91a3'; g.lineWidth=3; g.beginPath(); g.ellipse(sx,top-2,40,20,0,Math.PI,0); g.stroke();
        if(s.warn){ const sh=Math.sin(gt*40)*3; g.fillStyle='#fff6c9'; g.beginPath(); g.ellipse(sx-9+sh,top+2,5,4,0,0,7); g.ellipse(sx+9+sh,top+2,5,4,0,0,7); g.fill(); g.globalAlpha=0.6+0.4*Math.sin(gt*20); outlined('!',sx,top+42,30,'#FF5A4A','#23252e','center',6); g.globalAlpha=1; }
        if(s.k>0){ g.save(); g.beginPath(); g.rect(sx-70,top,140,400); g.clip(); c2Snake(sx,top,20+150*s.k,false); g.restore(); } }
      if(!br.on && Math.abs((P.x+P.w/2)-br.x0)<240 && P.x+P.w/2<br.x0+40) hint((br.x0+60)-cam.x,y-34,'Salta para agarrarte'); } }
  // cerrojos de pitidos
  for(const k of lv.locks){ const x=k.x-cam.x; if(x<-200||x>W+200) continue; const drop=k.open*340; g.save(); g.beginPath(); g.rect(x-30,gy-340,110,340); g.clip(); c2Stone(x,gy-330+drop,44,330,8);
      for(let i=0;i<3;i++) c2Iron(x-4,gy-290+i*110+drop,x+48,gy-290+i*110+drop,9); g.restore();
    // caja del cerrojo con sus luces
    const bx=x-92, by=gy-236; if(!k.done||k.open<1){ g.globalAlpha=1-k.open; const gr=g.createLinearGradient(0,by,0,by+92); gr.addColorStop(0,'#4a4d5e'); gr.addColorStop(1,'#2a2c38'); g.fillStyle=gr; g.strokeStyle='#17181f'; g.lineWidth=5; rr(bx,by,84,92,12); g.fill(); g.stroke(); g.strokeStyle='#c9a24a'; g.lineWidth=3; rr(bx+5,by+5,74,82,9); g.stroke();
      const lamp=(cx,cy,r,col,on)=>{ if(on){ const gl=g.createRadialGradient(cx,cy,1,cx,cy,r*3.2); gl.addColorStop(0,col+'cc'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(cx,cy,r*3.2,0,7); g.fill(); } g.fillStyle=on?col:'#1c1d26'; g.strokeStyle='#17181f'; g.lineWidth=3.5; g.beginPath(); g.arc(cx,cy,r,0,7); g.fill(); g.stroke(); g.fillStyle='#ffffff'+(on?'cc':'22'); g.beginPath(); g.arc(cx-r*0.3,cy-r*0.35,r*0.28,0,7); g.fill(); };
      lamp(bx+26,by+30,13,'#FF5A4A',k.boom>0?Math.floor(gt*20)%2===0:(k.near&&k.lit)); lamp(bx+58,by+30,13,'#7BE07B',k.near&&k.green&&!(k.boom>0));
      for(let i=0;i<k.n;i++){ g.fillStyle=(k.near&&k.step>i)||(k.near&&k.step===i&&k.lit)?'#FF5A4A':'#1c1d26'; g.beginPath(); g.arc(bx+42+(i-(k.n-1)/2)*12,by+62,4,0,7); g.fill(); }
      text('W',bx+42,by+79,13,'#c9a24a','center',FONT_T); g.globalAlpha=1;
      if(k.near && !(k.boom>0)){ const pu=1+(k.green?Math.sin(gt*30)*0.12:0), ks=46*pu; g.fillStyle=k.green?'#7BE07B':'#FFF6DE'; g.strokeStyle='#1F1B5C'; g.lineWidth=4; rr(bx+42-ks/2,by-58-ks/2,ks,ks,9); g.fill(); g.stroke(); text('W',bx+42,by-58,26,'#1F1B5C','center',FONT_T); if(k.green) outlined('¡AHORA!',bx+42,by-98,20,'#7BE07B','#17181f','center',5); } } }
  // palanca
  { const lev=lv.lever, x=lev.x-cam.x; if(x>-100&&x<W+100){ c2Stone(x-26,gy-26,52,26,6); const a=lev.on?0.75:-0.75; g.save(); g.translate(x,gy-24); g.rotate(a); c2Iron(0,0,0,-62,9); g.fillStyle='#E0245E'; g.strokeStyle='#17181f'; g.lineWidth=4; g.beginPath(); g.arc(0,-66,12,0,7); g.fill(); g.stroke(); g.fillStyle='#ffffff88'; g.beginPath(); g.arc(-4,-70,3.5,0,7); g.fill(); g.restore(); if(lev.near&&!lev.on) hint(x,gy-128,'Tecla E: tirar de la palanca'); } }
  // reja del final
  { const gt2=lv.gate2, x=gt2.x-cam.x; if(x>-100&&x<W+100){ g.save(); g.beginPath(); g.rect(x-20,gy-340,90,340); g.clip(); const up=gt2.open*330; for(let i=0;i<4;i++) c2Iron(x+4+i*12,gy-330-up,x+4+i*12,gy-6-up,7); c2Iron(x-4,gy-300-up,x+48,gy-300-up,9); c2Iron(x-4,gy-120-up,x+48,gy-120-up,9); g.restore(); c2Stone(x-12,gy-372,68,44,8); } }
  // el muro que avanza: piedra con cara enfadada y pinchos de hierro
  { const w=lv.wall; if(w.on || true){ const x=w.x-cam.x-80; if(x>-260&&x<W+60){ const sh=w.on?Math.sin(gt*46)*2:0; c2Stone(x+sh,gy-420,150,420,12);
      for(let i=0;i<6;i++){ const yy=gy-366+i*66, cx=x+150+sh; const gr=g.createRadialGradient(cx+6,yy-8,2,cx+8,yy,30); gr.addColorStop(0,'#e3e6f2'); gr.addColorStop(0.5,'#8d91a3'); gr.addColorStop(1,'#3d4050'); g.fillStyle=gr; g.strokeStyle='#17181f'; g.lineWidth=4.5; g.beginPath(); g.ellipse(cx,yy,30,25,0,-Math.PI/2,Math.PI/2); g.closePath(); g.fill(); g.stroke(); g.fillStyle='#c9a24a'; g.beginPath(); g.arc(cx+12,yy,5,0,7); g.fill(); g.stroke(); }
      const ex=x+78+sh, ey=gy-250; g.fillStyle='#17181f'; g.beginPath(); g.ellipse(ex-28,ey,15,w.on?13:4,0,0,7); g.ellipse(ex+28,ey,15,w.on?13:4,0,0,7); g.fill(); if(w.on){ g.fillStyle='#FF5A4A'; g.beginPath(); g.arc(ex-26,ey+1,6,0,7); g.arc(ex+30,ey+1,6,0,7); g.fill(); }
      g.strokeStyle='#17181f'; g.lineWidth=7; g.lineCap='round'; g.beginPath(); g.moveTo(ex-48,ey-26); g.lineTo(ex-12,ey-(w.on?12:22)); g.moveTo(ex+48,ey-26); g.lineTo(ex+12,ey-(w.on?12:22)); g.stroke(); g.beginPath(); if(w.on){ g.moveTo(ex-30,ey+52); g.lineTo(ex-15,ey+40); g.lineTo(ex,ey+52); g.lineTo(ex+15,ey+40); g.lineTo(ex+30,ey+52); } else { g.moveTo(ex-22,ey+46); g.lineTo(ex+22,ey+46); } g.stroke(); g.lineCap='butt';
      if(!w.on){ g.globalAlpha=0.8; for(let i=0;i<3;i++) text('z',ex+50+i*13,ey-50-i*15-((gt*14+i*9)%18),15+i*4,'#e9e6ff','center',FONT_T); g.globalAlpha=1; } } } }
}
window.__c2={C2};
