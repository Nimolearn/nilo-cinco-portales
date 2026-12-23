// Bajos: una palanca en la superficie abre una trampilla. Debajo hay una sala, un túnel bajo que solo se pasa gateando
// y una cámara con gemas (zona secreta). Se dibuja con la roca y el suelo pintados de la Gruta, como las cuevas secretas.
// Tabla por mundo: x de la sala (borde izquierdo) y, si hace falta, dónde va la palanca respecto a ella (por defecto -110).
const BAJOS={ bosque:{x:1800,lever:0,sign:[1740,-34]}, gruta:{x:230,lever:260}, castillo:{x:1180,lever:190} };   /* ojo: nunca dentro de una persecución (el tronco del Bosque va de 6320 a 7640) */
const BJ={CR:46, RW:260, RH:150, TW:220, TH:46, CW:200, CH:112, SH:96};
function bajoPlace(){ const D=L&&BAJOS[L.world]; L.bajo=null; if(!D||!L.solids) return; const BW=BJ.RW+BJ.TW+BJ.CW, x0=D.x, x1=x0+BW;
  const S=L.solids.find(s=>!s.kind && s.h>=300 && s.x<=x0-40 && s.x+s.w>=x1+40); if(!S) return; const G=S.y, sx=x0+43, fy=G+BJ.CR+BJ.RH;
  if(D.sign) for(const sg of (L.signs||[])) if(Math.abs(sg.x-D.sign[0])<4) sg.x+=D.sign[1];   /* aparta un letrero que pilla justo donde va la palanca */
  L.solids.splice(L.solids.indexOf(S),1);
  const mk=(x,y,w,h,e)=>{ const o=Object.assign({x,y,w,h,nodraw:true},e); L.solids.push(o); return o; };
  mk(S.x,G,x0-S.x,S.h); mk(x1,G,S.x+S.w-x1,S.h); mk(x0,G,sx-x0,BJ.CR); mk(sx+BJ.SH,G,x1-sx-BJ.SH,BJ.CR); mk(x0,fy,BW,S.h-(fy-G));
  mk(x0+BJ.RW,G+BJ.CR,BJ.TW,BJ.RH-BJ.TH); mk(x0+BJ.RW+BJ.TW,G+BJ.CR,BJ.CW,BJ.RH-BJ.CH);
  const lid=mk(sx,G,BJ.SH,BJ.CR,{lid:true});
  L.plats.push({x:x0+16,y:G+BJ.CR+76,w:150,h:18});
  const B=L.bajo={G,x0,x1,sx,fy,lid,open:false,k:0,ghost:{x:S.x,y:S.y,w:S.w,h:S.h},lever:{x:x0+(D.lever||-110),on:false,near:false},off:0,camK:0}; let extra=0;
  for(let i=0;i<4;i++){ L.gems.push({x:x0+BJ.RW+34+i*50,y:fy-20,got:false,t:i*0.3}); extra++; }
  for(let i=0;i<4;i++){ L.gems.push({x:x0+BJ.RW+BJ.TW+34+(i%2)*46,y:fy-30-Math.floor(i/2)*38,got:false,t:i*0.3}); extra++; }
  if(typeof hidChestAdd==='function'){ B.hc=hidChestAdd(x1-84,fy,'bajo'); B.hc.hide=true; }
  L.totalGems=(L.totalGems||0)+extra;
  L.secretZones.push({x:x0+BJ.RW+BJ.TW+20,y:fy-BJ.CH,w:BJ.CW-40,h:BJ.CH,id:'bajo'});
  if(L.dark && L.lights){ const r=(L.lights[0]&&L.lights[0].r)||230; L.lights.push({x:x0+130,y:fy-60,r,on:false,t:0,bajo:true}); L.lights.push({x:x0+BJ.RW+BJ.TW+100,y:fy-50,r,on:false,t:0,bajo:true}); } }
function bajoUpdate(dt){ const B=L&&L.bajo; if(!B||scene!=='play') return; const lv=B.lever, px=P.x+P.w/2;
  lv.near=Math.abs(px-lv.x)<60 && Math.abs((P.y+P.h)-B.G)<60;
  if(lv.near && !lv.on && pressed.act){ delete pressed.act; lv.on=true; B.open=true; if(B.hc) B.hc.hide=false; const i=L.solids.indexOf(B.lid); if(i>=0) L.solids.splice(i,1); if(L.lights) for(const l of L.lights) if(l.bajo) l.on=true;
    const cx=B.sx+BJ.SH/2; Sfx.play('open'); Sfx.play('slam'); addShake(8); burst(cx,B.G+6,22,'#b9a58f',300,0.6,5,800); banner={title:'¡Se abre una trampilla!',sub:'Baja y gatea por el túnel: mantén ↓ y camina',t:3.4}; }
  if(B.open && B.k<1) B.k=Math.min(1,B.k+dt*3); }
function bajoCarve(x,yt){ g.beginPath(); g.rect(x,yt,BJ.RW,BJ.RH+2); g.rect(x+BJ.RW-1,yt+BJ.RH-BJ.TH,BJ.TW+2,BJ.TH+2); g.rect(x+BJ.RW+BJ.TW,yt+BJ.RH-BJ.CH,BJ.CW,BJ.CH+2); }
function bajoDrawBack(){ const B=L&&L.bajo; if(!B) return; drawGround(B.ghost,L.palette);
  const x=B.x0-cam.x, gy=B.G-cam.y, yt=gy+BJ.CR, fyS=B.fy-cam.y, sx=B.sx-cam.x, BW=BJ.RW+BJ.TW+BJ.CW; if(x>W+160||x+BW<-160) return;
  g.save();
  if(B.open || P.y+P.h>B.G+20){
    bajoCarve(x,yt); g.fillStyle='#17101f'; g.fill(); g.save(); bajoCarve(x,yt); g.clip();
    { const bt=IMG.gruta_block; if(ok(bt)){ const bw=bt.naturalWidth, bh=bt.naturalHeight; for(let yy=yt-10;yy<fyS+10;yy+=bh-1) for(let xx=x-10;xx<x+BW+10;xx+=bw-1) g.drawImage(bt,Math.round(xx),Math.round(yy)); g.fillStyle='rgba(16,10,24,0.62)'; g.fillRect(x-10,yt-10,BW+20,BJ.RH+20); }
      const sd=g.createLinearGradient(0,yt,0,yt+60); sd.addColorStop(0,'rgba(0,0,0,0.55)'); sd.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=sd; g.fillRect(x,yt,BW,60);
      /* el túnel bajo, más oscuro: se nota que hay que agacharse */ g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(x+BJ.RW,fyS-BJ.TH,BJ.TW,BJ.TH);
      for(const [ex,d] of [[x,1],[x+BW,-1]]){ const eg=g.createLinearGradient(ex,0,ex+d*50,0); eg.addColorStop(0,'rgba(0,0,0,0.6)'); eg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=eg; g.fillRect(d>0?ex:ex-50,yt,50,BJ.RH); }
      const cxC=x+BJ.RW+BJ.TW+BJ.CW/2, cl=g.createRadialGradient(cxC,fyS-40,6,cxC,fyS-40,150); cl.addColorStop(0,'rgba(255,216,107,0.34)'); cl.addColorStop(1,'rgba(255,216,107,0)'); g.fillStyle=cl; g.fillRect(x+BJ.RW+BJ.TW,fyS-BJ.CH,BJ.CW,BJ.CH);
      if(B.open){ const lg=g.createLinearGradient(0,yt,0,fyS); lg.addColorStop(0,'rgba(255,246,222,0.30)'); lg.addColorStop(1,'rgba(255,246,222,0)'); g.fillStyle=lg; g.beginPath(); g.moveTo(sx+6,yt); g.lineTo(sx+BJ.SH-6,yt); g.lineTo(sx+BJ.SH+44,fyS); g.lineTo(sx-44,fyS); g.fill(); }
      const cr=IMG.gruta_crystal; if(ok(cr)){ for(const [ox,hh,fl] of [[232,40,false],[BJ.RW+BJ.TW+24,46,true],[BW-26,54,false]]) spr(cr,x+ox,fyS+4,hh,fl); }
      const gf=IMG.gruta_ground; if(ok(gf)){ const k=0.5, fw=gf.naturalWidth*k, fh=gf.naturalHeight*k; for(let xx=x-20;xx<x+BW+20;xx+=fw-1) g.drawImage(gf,Math.round(xx),Math.round(fyS-30),fw,fh); } }
    g.restore(); }
  if(B.open){ /* boca de la trampilla, con la roca pintada del mundo */
    const hb=yt+8, hp=()=>{ g.beginPath(); g.moveTo(sx-2,gy-2); g.lineTo(sx+6,gy+12); g.lineTo(sx+1,gy+24); g.lineTo(sx+8,gy+36); g.lineTo(sx+3,hb); g.lineTo(sx+BJ.SH-3,hb); g.lineTo(sx+BJ.SH-9,gy+38); g.lineTo(sx+BJ.SH-2,gy+26); g.lineTo(sx+BJ.SH-7,gy+13); g.lineTo(sx+BJ.SH+2,gy-2); g.closePath(); };
    g.fillStyle='#17101f'; hp(); g.fill(); g.save(); hp(); g.clip(); const bt=worldArt('block')||worldArt('deep'); if(ok(bt)){ const bw=bt.naturalWidth, bh=bt.naturalHeight, bx=Math.floor((sx-10+cam.x)/bw)*bw-cam.x, by=Math.floor((gy-10+cam.y)/bh)*bh-cam.y; for(let yy=by;yy<hb+4;yy+=bh-1) for(let xx=bx;xx<sx+BJ.SH+10;xx+=bw-1) g.drawImage(bt,Math.round(xx),Math.round(yy)); const dk=g.createLinearGradient(0,gy-4,0,hb); dk.addColorStop(0,'rgba(12,8,16,0.50)'); dk.addColorStop(1,'rgba(12,8,16,0.88)'); g.fillStyle=dk; g.fillRect(sx-10,gy-10,BJ.SH+20,BJ.CR+30); } g.restore(); }
  /* trampilla de madera: cerrada tapa el hueco; abierta queda levantada a un lado */
  { const im=IMG[L.world+'_crate']||IMG.crate, a=-B.k*1.25; g.save(); g.translate(sx,gy+4); g.rotate(a); if(ok(im)) g.drawImage(im,0,-14,BJ.SH,20); else { g.fillStyle='#8B5A2B'; g.fillRect(0,-14,BJ.SH,20); } g.restore(); }
  /* palanca pintada */
  { const lv=B.lever, lx=lv.x-cam.x, im=IMG.c3_lever; if(ok(im)){ const h=92, w=h*im.naturalWidth/im.naturalHeight; g.save(); g.translate(lx,gy+6); if(lv.on) g.scale(-1,1); g.drawImage(im,-w/2,-h,w,h); g.restore(); }
    if(lv.near && !lv.on) PASO_H.push([lx,gy-130,isTouch?'Pulsa el botón de acción: tirar de la palanca':'Tecla E: tirar de la palanca']);
    else if(B.open && P.y+P.h>B.G+60 && P.x<B.x0+BJ.RW-10 && P.x>B.x0+150 && !P.crouch) PASO_H.push([x+BJ.RW-20,fyS-150,'Mantén ↓ y camina para gatear por el túnel']); }
  g.restore(); }
{ const sl=startLevel, uw=updateWorld, uc=updateCamera, deb=drawExtrasBack;
  startLevel=function(id){ sl(id); try{ bajoPlace(); }catch(e){ console.error(e); } };
  updateWorld=function(dt){ uw(dt); bajoUpdate(dt); };
  updateCamera=function(dt){ const B=L&&L.bajo; if(!B){ uc(dt); return; } cam.y-=B.off; uc(dt); const inC=P.y+P.h>B.G+30 && P.x+P.w>B.x0-20 && P.x<B.x1+20; B.camK=lerp(B.camK,inC?1:0,dt*4); B.off=B.camK*170; cam.y+=B.off; };
  drawExtrasBack=function(){ bajoDrawBack(); deb(); }; }
