// Secretos bajo el suelo: una losa agrietada casi invisible. Se rompe con el culetazo (↓ en el aire; en el Lago, con el torpedo).
// Debajo hay una cueva con un cofre del tesoro: una skin que no se vende en la forja. Solo aparecen en el mapa de secretos del final.
// save.secrets[mundo+'_cueva'] = true cuando se abre el cofre.
const SEC = {
  bosque:  {x:2930, prize:{kind:'skin', id:'musgo'}},
  lago:    {x:1830, prize:{kind:'cskin',id:'c_perla'}},
  volcan:  {x:110, prize:{kind:'skin', id:'dorado'}},
  cumbre:  {x:1250, prize:{kind:'cskin',id:'c_aurora'}},
  gruta:   {x:1330, prize:{kind:'skin', id:'cristal'}},
  castillo:{x:3030, prize:{kind:'skin', id:'tinta'}}
};
const SEC_W=440, SEC_SH=96, SEC_CR=46, SEC_H=184;
// skins secretas: no se compran, se encuentran
[ {id:'musgo', name:'Skin: zorro de musgo', desc:'Puesta en el Bosque, no te hacen daño.', kind:'skin', filter:'hue-rotate(72deg) saturate(1.05)', from:'bosque'},
  {id:'dorado',name:'Skin: zorro dorado',   desc:'Puesta en el Volcán, no te hacen daño.',     kind:'skin', filter:'hue-rotate(14deg) saturate(1.7) brightness(1.18)', from:'volcan'},
  {id:'tinta', name:'Skin: zorro de tinta', desc:'Puesta en el Castillo, no te hacen daño.', kind:'skin', filter:'grayscale(1) contrast(1.15) brightness(0.95)', from:'castillo'},
  {id:'cristal',name:'Skin: zorro de cristal', desc:'Puesta en la Gruta, no te hacen daño.', kind:'skin', filter:'hue-rotate(248deg) saturate(1.25) brightness(1.08)', from:'gruta'},
  {id:'c_perla', name:'Chispa: perla',  desc:'Puesta en el Lago, el aire te dura el doble.', kind:'cskin', filter:'saturate(0.15) brightness(1.3)', from:'lago'},
  {id:'c_aurora',name:'Chispa: aurora', desc:'Puesta en la Cumbre, no resbalas y el viento empuja la mitad.', kind:'cskin', filter:'hue-rotate(215deg) saturate(1.3)', from:'cumbre'}
].forEach(it=>{ it.price=0; it.secret=true; SHOP.push(it); if(it.kind==='skin') SKINF[it.id]=it.filter; else CSKINF[it.id]=it.filter; });
if(typeof SMAP!=='undefined') for(const w in SEC) if(SMAP[w]) SMAP[w].z.push(['cueva',SEC[w].x,'Cueva del suelo agrietado',(w==='lago'?'Lanza el torpedo (R) contra':'Da un culetazo (↓ en el aire) sobre')+' la losa agrietada del suelo. Abajo espera un cofre con una skin que no se vende.']);

/* La cueva solo se abre con el mundo ya superado (así tiene mérito). En la versión de prueba está siempre activa para poder revisarla. */
function secActive(){ return !!(window.NILO_PRUEBA || (save.orbs&&save.orbs[L.world])); }
/* La skin secreta de un mundo, puesta en ese mundo, evita los golpes de bichos y trampas (las caídas siguen contando). */
function secShield(){ const D=L&&L.id!=='hub'&&SEC[L.world]; if(!D) return false; return D.prize.kind==='skin' && save.skin===D.prize.id; }
/* Las Chispas secretas no repiten la protección del zorro: dan una ayuda propia de su mundo (Jero, 23/12). */
function chPerk(w){ const D=L&&L.id!=='hub'&&L.world===w&&SEC[w]; return !!(D && D.prize.kind==='cskin' && save.cskin===D.prize.id); }
function secPlace(){ const D=L&&SEC[L.world]; if(!D||!L.solids) return; const x0=D.x, x1=D.x+SEC_W;
  const S=L.solids.find(s=>!s.kind && s.h>=300 && s.x<=x0-40 && s.x+s.w>=x1+40); if(!S) return; const G=S.y, sx=x0+SEC_W/2-SEC_SH/2, fy=G+SEC_CR+SEC_H;
  L.solids.splice(L.solids.indexOf(S),1);
  const mk=(x,y,w,h,e)=>{ const o=Object.assign({x,y,w,h,nodraw:true},e); L.solids.push(o); return o; };
  mk(S.x,G,x0-S.x,S.h); mk(x1,G,S.x+S.w-x1,S.h); mk(x0,G,sx-x0,SEC_CR); mk(sx+SEC_SH,G,x1-sx-SEC_SH,SEC_CR); mk(x0,fy,SEC_W,S.h-(fy-G));
  const lid=mk(sx,G,SEC_SH,SEC_CR,{lid:true});
  const step={x:sx-36,y:G+SEC_CR+78,w:168,h:18}; L.plats.push(step);
  L.sec={D,G,x0,x1,sx,fy,lid,open:false,ghost:{x:S.x,y:S.y,w:S.w,h:S.h},chest:{x:x0+34,y:fy-58,w:78,h:58,open:false,t:0},off:0,camK:0,gems:[]};
  if(L.dark && L.lights) L.lights.push({x:x0+250,y:fy-44,r:(L.lights[0]&&L.lights[0].r)||230,on:false,t:0,sec:true});
  for(let i=0;i<5;i++){ const gm={x:x1-60-i*40,y:fy-36-(i%2)*26,t:i*0.4,got:false,sec:true}; L.gems.push(gm); L.sec.gems.push(gm); } }
function secBreak(){ const S=L.sec; if(S.open) return; S.open=true; if(L.lights) for(const l of L.lights) if(l.sec) l.on=true; const k=L.solids.indexOf(S.lid); if(k>=0) L.solids.splice(k,1); const cx=S.sx+SEC_SH/2;
  burst(cx,S.G+10,34,'#b9a58f',380,0.7,6,900); burst(cx,S.G,16,'#FFF6DE',260,0.4,4,0); addShake(16); Sfx.play('crate'); Sfx.play('slam'); floatText(cx,S.G-60,'¡El suelo se ha roto!',C.sun); }
function secPrize(){ const S=L.sec, D=S.D, key=L.world+'_cueva', had=!!(save.secrets&&save.secrets[key]); S.chest.open=true; S.chest.t=0; (save.secrets=save.secrets||{})[key]=true; run.secret=true;
  const cx=S.chest.x+S.chest.w/2, cy=S.chest.y; Sfx.play('open'); Sfx.play('win'); addShake(8); flash=0.25; burst(cx,cy,30,'#FFD86B',340,0.7,5,500);
  const it=SHOP.find(i=>i.id===D.prize.id);
  if(had){ run.bonus=(run.bonus||0)+10; run.gemPulse=1; floatText(cx,cy-50,'+10 gemas',C.sun); }
  else { if(D.prize.kind==='skin'){ save.skins[it.id]=true; save.skin=it.id; } else { (save.cskins||(save.cskins={}))[it.id]=true; save.cskin=it.id; }
    banner={title:'¡SECRETO ENCONTRADO!',sub:it.name.replace('Skin: ','Nueva skin: ').replace('Chispa: ','Nuevo color de Chispa: ')+'. Con ella puesta, en este mundo no te hacen daño.',t:4.2}; floatText(cx,cy-50,'¡Zona secreta!',C.mint); }
  persist(); }
function secUpdate(pound0){ const S=L&&L.sec; if(!S||scene!=='play') return; const pb={x:P.x,y:P.y,w:P.w,h:P.h};
  if(!S.open){ const over=P.x+P.w/2>S.sx-12 && P.x+P.w/2<S.sx+SEC_SH+12;
    if(!secActive()){ if(pound0 && !P.pound && over && Math.abs(P.y+P.h-S.G)<60 && !(S.tease>gt)){ S.tease=gt+4; floatText(P.x+P.w/2,P.y-40,'Suena a hueco... Vuelve cuando superes este mundo',C.cream); Sfx.play('ko'); } }
    else
    if(pound0 && !P.pound && over && Math.abs(P.y+P.h-S.G)<60) secBreak();
    else if(P.swim && P.rolling>0 && ov({x:P.x-8,y:P.y-8,w:P.w+16,h:P.h+16},S.lid)) secBreak();
    else if(P.onGround && over && Math.abs(P.y+P.h-S.G)<3 && Math.abs(P.vx)>20 && Math.random()<0.25) parts.push({x:P.x+P.w/2+rnd(-20,20),y:S.G,vx:rnd(-30,30),vy:rnd(-90,-30),life:0.4,max:0.4,color:'#d8cdbf',size:rnd(2,4),grav:400}); }
  S.chest.t+=1/60; if(!S.chest.open && ov(pb,S.chest)) secPrize(); }
// ---- dibujo ----
function secRoom(x,y,w,h){ const n=14; g.beginPath(); for(let i=0;i<=n;i++){ const k=i/n; g.lineTo(x+k*w, y+Math.sin(i*2.7)*5+ (i%2?4:0)); } for(let i=0;i<=5;i++){ const k=i/5; g.lineTo(x+w-Math.sin(i*1.9)*5-(i%2?4:0), y+k*h); } g.lineTo(x+w,y+h); g.lineTo(x,y+h); for(let i=5;i>=0;i--){ const k=i/5; g.lineTo(x+Math.sin(i*2.3)*5+(i%2?4:0), y+k*h); } g.closePath(); }
// Mapa de secretos (se compra a Piskis en el Mercado): señal que lleva a la cueva escondida del mundo
function secMapDraw(){ const S=L&&L.sec; if(!S || !secActive() || !(typeof mapaHas==='function'?mapaHas(L.world):(save.up&&save.up.mapa)) || S.open || (save.secrets&&save.secrets[L.world+'_cueva'])) return; const wx=S.sx+SEC_SH/2, sx=wx-cam.x, sy=S.G-cam.y, pu=1+Math.sin(gt*5)*0.08;
  if(sx>60 && sx<W-60 && sy>80 && sy<H-20){ g.save(); const gl=g.createRadialGradient(sx,sy-10,2,sx,sy-10,70); gl.addColorStop(0,'rgba(255,224,138,0.75)'); gl.addColorStop(1,'rgba(255,224,138,0)'); g.fillStyle=gl; g.fillRect(sx-70,sy-80,140,140); g.restore(); hint(sx,sy-210,L.world==='lago'?'Secreto del mapa: lanza el torpedo (R) contra esta losa':'Secreto del mapa: rompe esta losa con un culetazo (salta y ↓)'); }
  else { const left=sx<W/2, x=left?86:W-86, y=250, d=Math.round(Math.abs(wx-(P.x+P.w/2))/40); drawPlank(x-78,y-22,156,44); if(ok(IMG.hud_chest)) spr(IMG.hud_chest,x+(left?44:-44),y+14,28); outlined((left?'← ':'')+'Secreto'+(left?'':' →'),x+(left?-12:12),y-5,15,'#FFF6DE','#3B2416','center',4); outlined('a '+d+' pasos',x+(left?-12:12),y+11,12,'#FFE9A8','#3B2416','center',3); } }
function secDrawBack(){ const S=L&&L.sec; if(!S) return; drawGround(S.ghost,L.palette);
  const x=S.x0-cam.x, yt=S.G+SEC_CR-cam.y, w=SEC_W, sx=S.sx-cam.x, gy=S.G-cam.y; if(x>W+80||x+w<-80) return;
  g.save(); g.lineJoin='round';
  if(S.open || P.y+P.h>S.G+20){ // la cueva
    secRoom(x,yt,w,SEC_H+2); const gr=g.createLinearGradient(0,yt,0,yt+SEC_H); gr.addColorStop(0,'#17101f'); gr.addColorStop(1,'#2a1f33'); g.fillStyle=gr; g.fill();
    /* pared de roca pintada (la de la Gruta), oscurecida, y suelo de cueva pintado */
    { g.save(); secRoom(x,yt,w,SEC_H+2); g.clip(); const bt=IMG.gruta_block; if(ok(bt)){ const bw=bt.naturalWidth, bh=bt.naturalHeight; for(let yy=yt-10;yy<yt+SEC_H+10;yy+=bh-1) for(let xx=x-10;xx<x+w+10;xx+=bw-1) g.drawImage(bt,Math.round(xx),Math.round(yy)); g.fillStyle='rgba(16,10,24,0.62)'; g.fillRect(x-10,yt-10,w+20,SEC_H+20); }
      const sd=g.createLinearGradient(0,yt,0,yt+60); sd.addColorStop(0,'rgba(0,0,0,0.55)'); sd.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=sd; g.fillRect(x,yt,w,60);
      for(const [ex,d] of [[x,1],[x+w,-1]]){ const eg=g.createLinearGradient(ex,0,ex+d*50,0); eg.addColorStop(0,'rgba(0,0,0,0.6)'); eg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=eg; g.fillRect(d>0?ex:ex-50,yt,50,SEC_H); }
      const gf=IMG.gruta_ground; if(ok(gf)){ const k=0.5, fw=gf.naturalWidth*k, fh=gf.naturalHeight*k, fy0=S.fy-cam.y-30; for(let xx=x-20;xx<x+w+20;xx+=fw-1) g.drawImage(gf,Math.round(xx),Math.round(fy0),fw,fh); }
      g.restore(); }
    g.save(); secRoom(x,yt,w,SEC_H+2); g.clip();
    g.fillStyle='rgba(255,255,255,0.035)'; for(let i=0;i<9;i++){ const bx=x+((i*97)%w), by=yt+20+((i*53)%(SEC_H-50)); g.beginPath(); g.ellipse(bx,by,26+(i*7)%18,12+(i*5)%8,0.3*i,0,7); g.fill(); }
    const cl=g.createRadialGradient(S.chest.x+39-cam.x,S.fy-40-cam.y,6,S.chest.x+39-cam.x,S.fy-40-cam.y,170); cl.addColorStop(0,'rgba(255,216,107,0.42)'); cl.addColorStop(1,'rgba(255,216,107,0)'); g.fillStyle=cl; g.fillRect(x,yt,w,SEC_H);
    if(S.open){ const lg=g.createLinearGradient(0,yt,0,yt+SEC_H); lg.addColorStop(0,'rgba(255,246,222,0.30)'); lg.addColorStop(1,'rgba(255,246,222,0)'); g.fillStyle=lg; g.beginPath(); g.moveTo(sx+6,yt); g.lineTo(sx+SEC_SH-6,yt); g.lineTo(sx+SEC_SH+50,yt+SEC_H); g.lineTo(sx-50,yt+SEC_H); g.fill(); }
    const cr=IMG.gruta_crystal; if(ok(cr)){ for(const [ox,hh,fl] of [[150,54,false],[248,40,true],[402,48,false]]){ const cx=x+ox, cy=S.fy-cam.y+4; const gl=g.createRadialGradient(cx,cy-hh*0.5,3,cx,cy-hh*0.5,60); gl.addColorStop(0,'rgba(201,178,255,0.35)'); gl.addColorStop(1,'rgba(201,178,255,0)'); g.fillStyle=gl; g.fillRect(cx-60,cy-hh-40,120,hh+60); spr(cr,cx,cy,hh,fl); } }
    g.restore();
    if(S.open){ /* boca de la caída: hueco irregular en la tierra, sin contorno, con sombra y raíces */
      const hb=gy+SEC_CR+8, hp=()=>{ g.beginPath(); g.moveTo(sx-2,gy-2); g.lineTo(sx+6,gy+12); g.lineTo(sx+1,gy+24); g.lineTo(sx+8,gy+36); g.lineTo(sx+3,hb); g.lineTo(sx+SEC_SH-3,hb); g.lineTo(sx+SEC_SH-9,gy+38); g.lineTo(sx+SEC_SH-2,gy+26); g.lineTo(sx+SEC_SH-7,gy+13); g.lineTo(sx+SEC_SH+2,gy-2); g.closePath(); };
      const hg=g.createLinearGradient(0,gy-4,0,hb); hg.addColorStop(0,'#3a2418'); hg.addColorStop(0.45,'#20141a'); hg.addColorStop(1,'#17101f'); g.fillStyle=hg; hp(); g.fill();
      g.save(); hp(); g.clip(); { const bt=worldArt('block')||worldArt('deep'); if(ok(bt)){ const bw=bt.naturalWidth, bh=bt.naturalHeight, bx=Math.floor((sx-10+cam.x)/bw)*bw-cam.x, by=Math.floor((gy-10+cam.y)/bh)*bh-cam.y; for(let yy=by;yy<hb+4;yy+=bh-1) for(let xx=bx;xx<sx+SEC_SH+10;xx+=bw-1) g.drawImage(bt,Math.round(xx),Math.round(yy)); const dk=g.createLinearGradient(0,gy-4,0,hb); dk.addColorStop(0,'rgba(12,8,16,0.50)'); dk.addColorStop(1,'rgba(12,8,16,0.88)'); g.fillStyle=dk; g.fillRect(sx-10,gy-10,SEC_SH+20,SEC_CR+30); } } for(const [ex,d] of [[sx,1],[sx+SEC_SH,-1]]){ const eg=g.createLinearGradient(ex,0,ex+d*22,0); eg.addColorStop(0,'rgba(0,0,0,0.55)'); eg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=eg; g.fillRect(d>0?ex:ex-22,gy-6,22,SEC_CR+20); } g.restore();
      if(L.world==='bosque'){ g.lineCap='round'; g.strokeStyle='#5b3a22'; g.lineWidth=3; g.beginPath(); g.moveTo(sx+5,gy+6); g.quadraticCurveTo(sx+20,gy+16,sx+14,gy+32); g.moveTo(sx+SEC_SH-6,gy+8); g.quadraticCurveTo(sx+SEC_SH-22,gy+20,sx+SEC_SH-16,gy+40); g.stroke(); g.lineWidth=2; g.beginPath(); g.moveTo(sx+12,gy+18); g.quadraticCurveTo(sx+26,gy+22,sx+24,gy+34); g.stroke(); } }
    // cofre del tesoro
    const C2=S.chest, im=C2.open&&ok(IMG.chest_open)?IMG.chest_open:IMG.chest, bob=C2.open?0:Math.sin(gt*3)*2; if(!spr(im,C2.x+C2.w/2-cam.x,S.fy-cam.y+4,C2.open?92:76,false,1,1+(C2.open?0:Math.sin(gt*3)*0.02))){ g.fillStyle='#C98A3C'; rr(C2.x-cam.x,C2.y-cam.y+bob,C2.w,C2.h,8); g.fill(); }
    if(!C2.open){ for(let i=0;i<3;i++){ const t=(gt*0.8+i/3)%1; g.globalAlpha=1-t; drawStar(C2.x+C2.w/2-cam.x+Math.sin(i*2.1+gt)*34,C2.y-cam.y-t*46,5); } g.globalAlpha=1; } }
  if(!S.open && secActive()){ // la losa: grietas finas, casi no se ven
    g.lineCap='round'; const cr=()=>{ g.beginPath(); g.moveTo(sx+18,gy+3); g.lineTo(sx+34,gy+13); g.lineTo(sx+28,gy+25); g.lineTo(sx+47,gy+34); g.moveTo(sx+34,gy+13); g.lineTo(sx+58,gy+9); g.lineTo(sx+74,gy+17); g.moveTo(sx+58,gy+9); g.lineTo(sx+64,gy+2); g.moveTo(sx+47,gy+34); g.lineTo(sx+66,gy+38); };
    g.strokeStyle='rgba(20,12,10,0.55)'; g.lineWidth=3; cr(); g.stroke(); g.strokeStyle='rgba(255,246,222,0.18)'; g.lineWidth=1; g.translate(1,1.5); cr(); g.stroke(); }
  g.restore(); }
// ---- enganches ----
{ const sl=startLevel, up=updatePlayer, uc=updateCamera, deb=drawExtrasBack;
  startLevel=function(id){ sl(id); try{ secPlace(); }catch(e){ console.error(e); } };
  updatePlayer=function(dt){ const p0=P.pound; up(dt); secUpdate(p0); };
  updateCamera=function(dt){ const S=L&&L.sec; if(!S){ uc(dt); return; } cam.y-=S.off; uc(dt); const inC=P.y+P.h>S.G+30 && P.x+P.w>S.x0-20 && P.x<S.x1+20; S.camK=lerp(S.camK,inC?1:0,dt*4); S.off=S.camK*170; cam.y+=S.off; };
  drawExtrasBack=function(){ secDrawBack(); deb(); }; }

{ const dh=drawHUD; drawHUD=function(){ dh(); if(scene==='play') secMapDraw(); }; }

loadImgs(['bosque_deep']);

{ const hp=hurtPlayer; hurtPlayer=function(fromX,cause){ if(P.inv>0) return hp.apply(this,arguments);
    if(secShield()){ P.inv=0.9; if(!(P.shT>gt)){ P.shT=gt+1.5; floatText(P.x+P.w/2,P.y-34,'¡Tu skin secreta te protege!',C.mint); Sfx.play('select'); } burst(P.x+P.w/2,P.y+P.h/2,10,'#BFF5DD',220,0.4,4,0); return; }
    return hp.apply(this,arguments); }; }
