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
  b.gnd(X+1340,300); b.check(X+1400); b.block(X+1540,G-70,100,70); b.sign(X+1450,'Agárrate a la barra: ← → avanzas, ↓ te sueltas. Espera a que suba cada serpiente');
  lv.bar={x0:X+1550,x1:X+2520,y:G-196,on:false,cd:0,sw:0};
  lv.solids.push({x:X+1550-170,y:G-196-168-900,w:2520-1550+340,h:900,nodraw:true});   /* el techo es sólido */
  lv.snakes=[X+1810,X+1990,X+2170,X+2350].map((x,i)=>({x,per:2.6,ph:i*0.75,t:0,k:0}));   /* cuatro, desfasadas: no se pasa de corrido, hay que esperar el hueco */
  b.gemRow(X+1700,G-150,3,60); b.gemRow(X+1990,G-150,2,50); b.gemRow(X+2200,G-150,2,50); b.gemRow(X+2420,G-150,2,50);
  // 3) cerrojos de pitidos
  b.gnd(X+2540,2800); b.check(X+2610); b.sign(X+2700,'Cerrojos de pitidos: pi, pi, pi en rojo... y pulsa W justo en el pi VERDE');
  lv.locks=[[X+2900,3,0.5],[X+3120,4,0.4],[X+3340,2,0.32],[X+3560,5,0.28]].map((d,i)=>({x:d[0],n:d[1],iv:d[2],t:0,open:0,done:false,boom:0,solid:null,i}));
  lv.locks.forEach(k=>{ k.solid={x:k.x,y:G-330,w:44,h:330,nodraw:true}; lv.solids.push(k.solid); });
  b.gemRow(X+2960,G-60,3,44); b.gemRow(X+3180,G-60,3,44); b.gemRow(X+3400,G-60,3,44);
  // 4) palanca y muro que avanza: hasta la antesala (X+3400 = suelo viejo desplazado)
  b.check(X+4190); b.sign(X+4450,'La palanca abre la reja... y despierta al muro. ¡Corre!');
  lv.lever={x:X+4330,on:false,t:0}; lv.wall={x:X+4070,x0:X+4070,on:false,v:150};
  /* el muro es de piedra de verdad: no se atraviesa; una escalera de bloques sube hasta su almena y se baja por el otro lado */
  lv.wall.solid={x:X+4070-120,y:G-420,w:175,h:420,nodraw:true}; lv.solids.push(lv.wall.solid); b.block(X+4070-450,G-120,110,120); b.block(X+4070-340,G-240,110,240); b.block(X+4070-230,G-360,110,360); b.gemRow(X+4070-110,G-470,3,44);
  lv.gate2={x:X+5240,open:0,solid:{x:X+5240,y:G-330,w:44,h:330,nodraw:true}}; lv.solids.push(lv.gate2.solid);
  [X+4580,X+4820,X+5060].forEach((x,i)=>b.haz('crusher',x,G-340,110,150,{travel:190,per:1.9,ph:i*0.63,k:0}));   /* carrera más larga: prensa, respiro con gemas, prensa */
  b.gemRow(X+4706,G-60,2,40); b.gemRow(X+4946,G-60,2,40); b.gemRow(X+5160,G-60,2,36);
  // 5) la escalinata vieja: bloques miedosos que se sueltan del gancho
  b.sign(3730,'Los bloques miedosos se sueltan del gancho: pasa cuando acaben de caer');
  lv.falls=[[3940,480,0],[4140,360,1.1],[4330,240,2.2]].map(d=>({x:d[0],gy:d[1],ph:d[2],t:0,y:0,vy:0,st:'hang',a:1}));
  const pt=lv.tick; lv.tick=(dt,pb,pc)=>{ if(pt) pt(dt,pb,pc); castillo2Tick(lv,dt,G); };
  if(typeof momiasBuild==='function') momiasBuild(lv,b,G,X+5340);   /* 6) la cripta de las momias, entre la reja y el salón del trono */
  const df=lv.drawFront; lv.drawFront=()=>{ if(df) df(); castillo2Draw(lv,G); };
  const orr=lv.onReset; lv.onReset=(soft)=>{ if(orr) orr(soft); lv.bar.on=false; lv.wall.on=false; lv.wall.x=lv.wall.x0; if(lv.gate2.open<1){ lv.lever.on=false; lv.gate2.open=0; lv.gate2.solid.y=G-330; } lv.locks.forEach(k=>{ k.t=0; k.boom=0; }); };
}
const FALL={s:74,drop:330,per:3.4};
function c2Falls(lv,dt){ const pb={x:P.x,y:P.y,w:P.w,h:P.h};
  for(const f of lv.falls){ f.t+=dt; const top=f.gy-FALL.drop-FALL.s;
    if(f.st==='hang'){ f.y=top; f.a=Math.min(1,f.a+dt*2.5); if((f.t+f.ph)%FALL.per>FALL.per-0.9){ f.st='warn'; f.w=0.9; } }
    else if(f.st==='warn'){ f.w-=dt; if(f.w<=0){ f.st='fall'; f.vy=0; } }
    else if(f.st==='fall'){ f.vy+=PHYS.grav*dt; f.y+=f.vy*dt; if(f.y>=f.gy-FALL.s){ f.y=f.gy-FALL.s; f.st='land'; f.w=0.7; if(Math.abs(f.x-(P.x+P.w/2))<700){ Sfx.play('stone'); addShake(5); } burst(f.x,f.gy,12,'#b9bccb',220,0.5,5,700); }
      else if(P.inv<=0 && ov(pb,{x:f.x-FALL.s/2+8,y:f.y+8,w:FALL.s-16,h:FALL.s-8})) hurtPlayer(f.x,'enemy'); }
    else if(f.st==='land'){ f.w-=dt; if(f.w<0.35) f.a=Math.max(0,f.w/0.35); if(f.w<=0){ f.st='hang'; f.a=0; burst(f.x,f.gy-30,10,'#8d91a3',180,0.5,5,500); } } } }
function c2DrawFalls(lv){ const im=IMG.c2_fall, hk=IMG.gancho; if(!ok(im)) return;
  for(const f of lv.falls){ const x=f.x-cam.x; if(x<-120||x>W+120) continue; const top=f.gy-FALL.drop-FALL.s-cam.y;
    // cadena y gancho del techo
    g.strokeStyle='#17181f'; g.lineWidth=7; g.setLineDash([10,7]); g.beginPath(); g.moveTo(x,top-58); g.lineTo(x,top-700); g.stroke(); g.strokeStyle='#8d91a3'; g.lineWidth=3.5; g.beginPath(); g.moveTo(x,top-58); g.lineTo(x,top-700); g.stroke(); g.setLineDash([]);
    if(ok(hk)) g.drawImage(hk,x-19,top-66,38,70);
    if(f.st==='warn'||f.st==='fall'){ const gy=f.gy-cam.y, k=f.st==='warn'?clamp(1-f.w/0.9,0,1)*0.55:0.55+0.45*clamp((f.y-(f.gy-FALL.drop-FALL.s))/FALL.drop,0,1), rw=20+30*k;   /* sombra del bloque: crece y se oscurece según se acerca */
      g.save(); g.translate(x,gy-2); g.scale(1,0.24); const sg=g.createRadialGradient(0,0,2,0,0,rw); sg.addColorStop(0,`rgba(12,10,22,${0.25+0.5*k})`); sg.addColorStop(0.7,`rgba(12,10,22,${0.18+0.3*k})`); sg.addColorStop(1,'rgba(12,10,22,0)'); g.fillStyle=sg; g.beginPath(); g.arc(0,0,rw,0,7); g.fill(); g.restore();
      if(f.st==='warn'){ for(let i=0;i<5;i++){ const ph=(gt*1.9+i*0.37+f.ph)%1, px=x+Math.sin(i*12.9+f.x)*26, py=top+FALL.s+ph*(gy-top-FALL.s); g.fillStyle=`rgba(185,188,203,${0.9*(1-ph*0.5)})`; g.beginPath(); g.arc(px,py,2.2+(i%3),0,7); g.fill(); } g.fillStyle='rgba(200,202,214,0.35)'; for(let i=0;i<3;i++){ const ph=(gt*1.3+i*0.33)%1; g.beginPath(); g.arc(x-18+i*18,top+FALL.s+6+ph*26,7*(1-ph)+3,0,7); g.fill(); } } }
    const sh=f.st==='warn'?Math.sin(gt*50)*3:0, sq=f.st==='land'&&f.w>0.55?0.86:1; g.globalAlpha=f.a; g.drawImage(im,x-FALL.s/2+sh-(1/sq-1)*FALL.s/2,f.y-cam.y+FALL.s*(1-sq),FALL.s/sq,FALL.s*sq); g.globalAlpha=1; } }
function c2Beep(f){ if(Sfx.tone) Sfx.tone(f,0.09,'sine',0.14); }
function castillo2Tick(lv,dt,G){ const px=P.x+P.w/2; if(lv.falls) c2Falls(lv,dt);
  // ---- barra del techo ----
  const br=lv.bar; br.cd=Math.max(0,br.cd-dt);
  if(!br.on && br.cd<=0 && !P.onGround && px>br.x0 && px<br.x1 && P.y<br.y+22 && P.y>br.y-34 && P.vy<520){ br.on=true; Sfx.play('check'); }
  if(br.on){ if(keys.down || pressed.jump || px<br.x0-6 || px>br.x1+6 || P.onGround){ br.on=false; br.cd=0.45; if(pressed.jump) P.vy=-380; }
    else { P.y=br.y+2; P.vy=0; P.vx=clamp(P.vx,-150,150); P.gliding=true; P.rolling=0; br.sw+=Math.abs(P.vx)*dt*0.03; P.safe=null; } }
  for(const s of lv.snakes){ s.t+=dt; const c=(s.t+s.ph)%s.per; // 0-0.6 aviso, 0.6-0.85 baja, 0.85-1.35 abajo, luego sube
    let k=0; if(c>0.6 && c<0.85) k=(c-0.6)/0.25; else if(c>=0.85 && c<1.75) k=1; else if(c>=1.75 && c<2.15) k=1-(c-1.75)/0.4; { const w0=s.warn; s.warn=c>0.1&&c<=0.6; if(s.warn && !w0 && Math.abs(P.x-s.x)<620) Sfx.play('hiss'); }
    if(k===1 && s.k<1 && Math.abs(s.x-px)<620) Sfx.play('ko'); s.k=k;
    if(k>0.55 && Math.abs(px-s.x)<34 && P.y<br.y+150*k && P.y+P.h>br.y-20){ const was=br.on; br.on=false; br.cd=0.6; if(P.inv<=0) hurtPlayer(s.x,'enemy'); else if(was){ P.vx=(px<s.x?-1:1)*240; P.vy=120; } }   /* aunque parpadees tras un golpe, la serpiente te suelta de la barra */ }
  // ---- cerrojos de pitidos ----
  for(const k of lv.locks){ if(k.done){ if(k.open<1){ k.open=Math.min(1,k.open+dt*2.2); k.solid.y=G-330+k.open*340; if(k.open>=1) k.solid.h=0; } continue; }
    const near=px>k.x-230 && px<k.x+10 && Math.abs((P.y+P.h)-G)<120; k.near=near; if(k.boom>0){ k.boom-=dt; continue; }
    if(!near){ k.t=0; k.step=-1; continue; }
    const cyc=k.n*k.iv+0.62+0.5; k.t+=dt; const c=k.t%cyc; const step=c<k.n*k.iv?Math.floor(c/k.iv):(c<k.n*k.iv+0.62?k.n:k.n+1);
    if(step!==k.step){ k.step=step; if(step<k.n) c2Beep(420); else if(step===k.n) c2Beep(880); }
    k.green=step===k.n; k.lit=step<k.n && (c%k.iv)<k.iv*0.55;
    if(pressed.up){ if(k.green){ k.done=true; Sfx.play('ok'); Sfx.play('stone'); addShake(6); floatText(k.x,G-200,'¡Cerrojo abierto!','#8DE08A'); burst(k.x+22,G-170,18,'#8DE08A',260); }
      else { k.boom=0.9; k.t=0; k.step=-1; Sfx.play('stone'); addShake(10); burst(k.x-10,G-150,22,'#FF5A4A',320); hurtPlayer(k.x+40,'enemy'); floatText(k.x-40,G-210,'¡En rojo no! Espera al verde',C.cream); } } }
  // ---- palanca, reja y muro ----
  const lev=lv.lever, w=lv.wall, gt2=lv.gate2; w.solid.x=w.x-120; lev.near=Math.abs(px-lev.x)<60 && Math.abs((P.y+P.h)-G)<60;
  if(lev.near && pressed.act && !lev.on){ lev.on=true; w.on=true; w.x=w.x0; Sfx.play('stone'); addShake(8); banner={title:'¡CORRE!',sub:'El muro avanza y las prensas no esperan',t:1.6}; }
  if(lev.on && gt2.open<1){ gt2.open=Math.min(1,gt2.open+dt*1.4); gt2.solid.y=G-330+gt2.open*340; if(gt2.open>=1) gt2.solid.h=0; }
  if(w.on){ w.x+=w.v*dt; if(Math.random()<0.5) parts.push({x:w.x+70,y:G-rnd(0,20),vx:rnd(20,120),vy:rnd(-160,-40),life:0.5,max:0.5,color:'#b9bccb',size:rnd(3,7),grav:500});
    if(px<w.x+78 && P.x>w.x0-200){ w.on=false; w.x=w.x0; lev.on=false; gt2.open=0; gt2.solid.y=G-330; gt2.solid.h=330; addShake(14); Sfx.play('stone'); hurtPlayer(px+60,'enemy'); if(scene==='play'){ P.reset(lev.x-120,G-60); P.inv=1.2; floatText(P.x,P.y-40,'El muro te alcanzó. Otra vez',C.cream); } }
    else if(w.x>gt2.x-90){ w.on=false; addShake(10); Sfx.play('stone'); } }
}
function c2Stone(x,y,w,h,r){ const gr=g.createLinearGradient(x,y,x+w,y+h); gr.addColorStop(0,'#b9bccb'); gr.addColorStop(0.5,'#8d91a3'); gr.addColorStop(1,'#5e6172'); g.fillStyle=gr; g.strokeStyle='#23252e'; g.lineWidth=5; rr(x,y,w,h,r); g.fill(); g.stroke();
  g.save(); rr(x,y,w,h,r); g.clip(); g.strokeStyle='#23252e55'; g.lineWidth=2.5; const bh=46; for(let yy=y+bh,row=0; yy<y+h; yy+=bh,row++){ g.beginPath(); g.moveTo(x,yy+((row*7)%5)); g.lineTo(x+w,yy+((row*3)%4)); g.stroke(); for(let xx=x+(row%2?24:50); xx<x+w; xx+=58){ g.beginPath(); g.moveTo(xx,yy-bh); g.lineTo(xx+3,yy); g.stroke(); } }
  g.fillStyle='#ffffff22'; g.fillRect(x+5,y+4,Math.max(4,w*0.16),h); g.restore(); }
function c2Iron(x1,y1,x2,y2,w){ g.lineCap='round'; g.strokeStyle='#17181f'; g.lineWidth=w+5; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); const gr=g.createLinearGradient(x1,y1-w,x1,y1+w); gr.addColorStop(0,'#a9adbd'); gr.addColorStop(1,'#565a6b'); g.strokeStyle=gr; g.lineWidth=w; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.strokeStyle='#ffffff55'; g.lineWidth=Math.max(1.5,w*0.2); g.beginPath(); g.moveTo(x1,y1-w*0.22); g.lineTo(x2,y2-w*0.22); g.stroke(); g.lineCap='butt'; }
function c2Snake(x,y,len,warn){ // serpiente pintada que baja del techo (cabeza abajo)
  const im=IMG.c2_snake; if(!ok(im)) return; const w=68, h=w*im.naturalHeight/im.naturalWidth;
  g.save(); g.translate(x,y); g.rotate(Math.sin(gt*3+x)*(warn?0.03:0.07)); g.drawImage(im,-w/2,len+46-h,w,h); g.restore(); }
function castillo2Draw(lv,G){ const gy=G-cam.y; if(lv.falls) c2DrawFalls(lv);
  // barra del techo: cadenas, barra y argollas
  { const br=lv.bar, x0=br.x0-cam.x, x1=br.x1-cam.x, y=br.y-cam.y; if(x1>-60 && x0<W+60){ const CH=IMG.c3_chain, BR=IMG.c3_bar, RG=IMG.c3_ring, GA=IMG.c3_gargola;
      /* techo de piedra del que cuelga todo: sillares, cornisa y sombra bajo ella */
      const cy0=y-168, cl=br.x0-170-cam.x, cr=br.x1+170-cam.x, BL=IMG.castillo_block;
      if(cy0>0){ g.save(); g.beginPath(); g.rect(cl,-4,cr-cl,cy0+4); g.clip();
        if(ok(BL)){ g.filter='brightness(0.62) saturate(0.8)'; const o=((br.x0-170)%120+120)%120; for(let ty=cy0-120; ty>-124; ty-=120) for(let tx=cl-o+((Math.round((cy0-ty)/120)%2)?60:0)-120; tx<cr+120; tx+=120) g.drawImage(BL,tx,ty,121,121); g.filter='none'; } else { g.fillStyle='#3a3d4c'; g.fillRect(cl,0,cr-cl,cy0); }
        const sh=g.createLinearGradient(0,cy0-70,0,cy0); sh.addColorStop(0,'rgba(10,10,22,0)'); sh.addColorStop(1,'rgba(10,10,22,0.55)'); g.fillStyle=sh; g.fillRect(cl,cy0-70,cr-cl,70); g.restore();
        g.fillStyle='#23252e'; g.fillRect(cl-6,cy0-10,cr-cl+12,14); g.fillStyle='#6b6f82'; g.fillRect(cl-6,cy0-10,cr-cl+12,4);
        const dn=g.createLinearGradient(0,cy0+4,0,cy0+46); dn.addColorStop(0,'rgba(10,10,22,0.4)'); dn.addColorStop(1,'rgba(10,10,22,0)'); g.fillStyle=dn; g.fillRect(cl,cy0+4,cr-cl,42); }
      /* cadenas pintadas que bajan del techo */
      if(ok(CH)) for(let x=br.x0+60; x<br.x1; x+=220){ const sx=x-cam.x; if(sx<-30||sx>W+30) continue; for(let cy=y-10-78; cy>cy0-80; cy-=74){ g.save(); g.beginPath(); g.rect(sx-12,Math.max(cy,cy0),24,82); g.clip(); g.drawImage(CH,sx-8,cy,16,82); g.restore(); } }
      /* barra de hierro por tramos: cada abrazadera cae sobre una argolla */
      if(ok(BR)){ g.save(); g.beginPath(); g.rect(x0-8,y-30,x1-x0+16,60); g.clip(); for(let x=br.x0-50; x<br.x1; x+=110){ const sx=x-cam.x; if(sx<-140||sx>W+20) continue; g.drawImage(BR,sx-6,y-16,122,31); } g.restore(); } else c2Iron(x0,y,x1,y,13);
      if(ok(RG)) for(let x=br.x0+60; x<br.x1; x+=110){ const sx=x-cam.x; if(sx<-40||sx>W+40) continue; g.drawImage(RG,sx-17,y-8,34,44); }
      for(const s of lv.snakes){ const sx=s.x-cam.x; if(sx<-110||sx>W+110) continue; const top=y-70, sh=s.warn?Math.sin(gt*40)*2.5:0;   /* gárgola del techo: la serpiente sale de su boca */
        if(ok(GA)) g.drawImage(GA,sx-78+sh,top-100,156,127); else { g.fillStyle='#0d0e14'; g.beginPath(); g.ellipse(sx,top,36,17,0,0,7); g.fill(); }
        if(s.warn){ g.fillStyle='rgba(255,236,150,'+(0.6+0.4*Math.sin(gt*20))+')'; g.beginPath(); g.arc(sx-17+sh,top-52,5,0,7); g.arc(sx+17+sh,top-52,5,0,7); g.fill(); g.globalAlpha=0.6+0.4*Math.sin(gt*20); outlined('!',sx,top+52,30,'#FF5A4A','#23252e','center',6); g.globalAlpha=1; }
        if(s.k>0){ g.save(); g.beginPath(); g.rect(sx-70,top+2,140,400); g.clip(); c2Snake(sx,top-10,30+150*s.k,false); g.restore(); if(ok(GA)){ g.save(); g.beginPath(); g.rect(sx-78,top-100,156,96); g.clip(); g.drawImage(GA,sx-78,top-100,156,127); g.restore(); } } }
      if(!br.on && Math.abs((P.x+P.w/2)-br.x0)<240 && P.x+P.w/2<br.x0+40) hint((br.x0+60)-cam.x,y-34,'Salta para agarrarte'); } }
  // cerrojos de pitidos: columna pintada que se hunde y caja con dos lámparas
  for(const k of lv.locks){ const x=k.x-cam.x; if(x<-200||x>W+200) continue; const drop=k.open*340;
    if(ok(IMG.c2_col)){ g.save(); g.beginPath(); g.rect(x-40,gy-350,124,350); g.clip(); g.drawImage(IMG.c2_col,x+22-52,gy-342+drop,104,342); g.restore(); }
    const bx=x-92, by=gy-236; if(!k.done||k.open<1){ g.globalAlpha=1-k.open; const ox=bx-4, oy=by-32; if(ok(IMG.c2_box)) g.drawImage(IMG.c2_box,ox,oy,92,124);
      const lamp=(cx,cy,r,col,on)=>{ if(!on) return; g.save(); g.globalCompositeOperation='lighter'; const gl=g.createRadialGradient(cx,cy,1,cx,cy,r*3); gl.addColorStop(0,col+'ee'); gl.addColorStop(0.35,col+'88'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(cx,cy,r*3,0,7); g.fill(); g.restore(); };
      lamp(ox+25.5,oy+13,12,'#FF5A4A',k.boom>0?Math.floor(gt*20)%2===0:(k.near&&k.lit)); lamp(ox+64,oy+13,12,'#7BE07B',k.near&&k.green&&!(k.boom>0));
      for(let i=0;i<k.n;i++){ const on=(k.near&&k.step>i)||(k.near&&k.step===i&&k.lit), cx=ox+46+(i-(k.n-1)/2)*11, cy=oy+58; g.fillStyle='#17181f'; g.beginPath(); g.arc(cx,cy,4.6,0,7); g.fill(); g.fillStyle=on?'#FF5A4A':'#4a4d5e'; g.beginPath(); g.arc(cx,cy,3.2,0,7); g.fill(); }
      g.globalAlpha=1;
      if(k.near && !(k.boom>0)){ const pu=1+(k.green?Math.sin(gt*30)*0.12:0), ks=46*pu; g.fillStyle=k.green?'#7BE07B':'#FFF6DE'; g.strokeStyle='#1F1B5C'; g.lineWidth=4; rr(bx+42-ks/2,by-68-ks/2,ks,ks,9); g.fill(); g.stroke(); text(isTouch?'▲':'W',bx+42,by-68,26,'#1F1B5C','center',FONT_T); if(k.green) outlined('¡AHORA!',bx+42,by-108,20,'#7BE07B','#17181f','center',5); } } }
  // palanca: la barra gira dentro de su base de piedra
  { const lev=lv.lever, x=lev.x-cam.x; if(x>-100&&x<W+100){ const a=lev.on?0.8:-0.8; if(ok(IMG.c2_lever)){ g.save(); g.translate(x,gy-22); g.rotate(a); g.drawImage(IMG.c2_lever,-11.5,-86,23,92); g.restore(); } if(ok(IMG.c2_base)) g.drawImage(IMG.c2_base,x-36,gy-60,72,64); if(lev.near&&!lev.on) hint(x,gy-128,'Tecla E: tirar de la palanca'); } }
  // reja del final: sube hasta esconderse tras el capitel
  { const gt2=lv.gate2, x=gt2.x-cam.x; if(x>-100&&x<W+100){ const up=gt2.open*330; if(ok(IMG.c2_gate)){ g.save(); g.beginPath(); g.rect(x-40,gy-350,124,350); g.clip(); g.drawImage(IMG.c2_gate,x+22-48,gy-340-up,96,340); g.restore(); }
      if(ok(IMG.c2_col)){ const im=IMG.c2_col; g.drawImage(im,0,0,im.naturalWidth,78,x+22-56,gy-384,112,48); } } }
  // el muro que avanza: dormido hasta que se tira de la palanca
  { const w=lv.wall, im=w.on?IMG.c2_wall_angry:IMG.c2_wall_sleep, x=w.x-cam.x-80; if(ok(im) && x>-320&&x<W+80){ const sh=w.on?Math.sin(gt*46)*2:0, hh=440, ww=hh*im.naturalWidth/im.naturalHeight; g.drawImage(im,x-45+sh,gy-hh+4,ww,hh);
      if(!w.on){ const ex=x+38, ey=gy-250; g.globalAlpha=0.8; for(let i=0;i<3;i++) text('z',ex+62+i*13,ey-50-i*15-((gt*14+i*9)%18),15+i*4,'#e9e6ff','center',FONT_T); g.globalAlpha=1; } } }
}
loadImgs(['c2_wall_sleep','c2_wall_angry','c2_snake','c2_col','c2_gate','c2_box','c2_lever','c2_base','c2_fall','gancho','c3_bar','c3_ring','c3_gargola','c3_chain','c3_lever','c3_slab']);
window.__c2={C2};
