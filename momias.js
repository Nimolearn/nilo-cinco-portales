// La cripta de las momias (Castillo): las momias solo avanzan cuando NO las miras, y cada vez más deprisa.
// Si te giras hacia ellas se quedan quietas tapándose los ojos. Tres toques y se repite el tramo.
const MOM={len:3000, base:110, max:480, acc:130, hitW:40};
function momiasBuild(lv,b,G,M0){ /* M0 = inicio del tramo (suelo propio, con fosos y bloques que obligan a saltar) */
  b.gnd(M0,760); b.gnd(M0+880,640); b.gnd(M0+1660,720); b.gnd(M0+2500,540);
  b.check(M0+230); b.sign(M0+380,'Aquí se hace de noche. Las momias solo se mueven cuando NO las miras: trepan los bloques y saltan los fosos. Tres toques y vuelves a empezar');
  b.block(M0+540,G-70,100,70); b.block(M0+1130,G-90,110,90); b.plat(M0+1330,G-170,120); b.block(M0+1900,G-80,100,80); b.block(M0+2120,G-130,110,130); b.plat(M0+2395,G-90,90);
  b.gemRow(M0+440,G-60,2,40); b.gemRow(M0+560,G-130,2,40); b.gemRow(M0+790,G-150,2,40); b.gemRow(M0+960,G-60,3,44); b.gemRow(M0+1350,G-230,3,40); b.gemRow(M0+1560,G-150,2,40); b.gemRow(M0+1720,G-60,3,44); b.gemRow(M0+2140,G-190,2,40); b.gemRow(M0+2600,G-60,5,46);
  lv.momias={x0:M0+440, x1:M0+2760, G, on:false, done:false, hits:0, list:[], blocks:[[540,100,70],[1130,110,90],[1900,100,80],[2120,110,130]].map(k=>({x:M0+k[0],w:k[1],h:k[2]})), sarc:[[-260,760,60],[880,1520,925],[1660,2380,1705]].map(z=>({x:M0+z[2],l:M0+z[0],r:M0+z[1],open:false})), t:0, inv:0, dk:0, zones:[[-260,760],[880,1520],[1660,2380],[2500,3040]].map(z=>({l:M0+z[0]+26,r:M0+z[1]-26}))};   /* cada tramo entre fosos tiene su sarcófago: las momias saltan los bloques pero no cruzan un foso */
  const pt=lv.tick; lv.tick=(dt,pb,pc)=>{ if(pt) pt(dt,pb,pc); momiasTick(lv,dt); };
  const df=lv.drawFront; lv.drawFront=()=>{ if(df) df(); momiasDraw(lv); };
  const orr=lv.onReset; lv.onReset=(soft)=>{ if(orr) orr(soft); const m=lv.momias; if(!m.done){ m.on=false; m.list=[]; m.hits=0; m.sarc.forEach(s=>s.open=false); } }; }
function momiasSpawn(m,x,z){ m.list.push({x,v:MOM.base,st:'walk',t:Math.random()*3,a:0,look:0,l:z.l+26,r:z.r-26,h:0}); }
function momiasH(m,x){ for(const k of m.blocks) if(x>k.x-22 && x<k.x+k.w+22) return k.h; return 0; }
function momiasTick(lv,dt){ const m=lv.momias; if(!m) return; m.dk+=clamp((m.on&&!m.done?1:0)-m.dk,-dt*0.8,dt*0.7); { const nt=m.on&&!m.done; if(MOM_MUS && nt!==!!m.mus && !(L.boss&&L.boss.state!=='sleep')){ m.mus=nt; Sfx.music(nt?'momias':(L.music||'castillo')); } }   /* música tétrica mientras dura la noche */ if(m.done) return; const px=P.x+P.w/2, G=m.G; m.t+=dt; if(m.inv>0) m.inv-=dt;
  if(!m.on){ if(px>m.x0 && px<m.x1){ m.on=true; m.hits=0; m.list=[]; m.sarc[0].open=true; momiasSpawn(m,m.sarc[0].x,m.sarc[0]); momiasSpawn(m,m.sarc[0].x-150,m.sarc[0]); Sfx.play('slam'); addShake(6); banner={title:'¡Las momias despiertan!',sub:'Se hace de noche. Mira hacia ellas para pararlas',t:2.8}; } return; }
  /* sarcófagos del camino */
  for(let i=1;i<m.sarc.length;i++){ const s=m.sarc[i]; if(!s.open && px>s.x+150 && px<s.r+60){ s.open=true; momiasSpawn(m,s.x,s); Sfx.play('ko'); floatText(s.x,G-190,'¡Otra momia!','#FFE9A8'); }   /* salen SIEMPRE por detrás, cuando ya has pasado su sarcófago */ }
  for(const o of m.list){ o.t+=dt; o.a=Math.min(1,o.a+dt*2.5); { const th=momiasH(m,o.x); o.h+=clamp(th-o.h,-420*dt,520*dt); } const dx=px-o.x, seen=(dx>0?P.face<0:P.face>0) && Math.abs(dx)<760;
    if(o.st==='dust') continue;
    if(o.j){ o.j.t+=dt/o.j.d; const k=Math.min(1,o.j.t); o.x=o.j.x0+(o.j.x1-o.j.x0)*k; o.jy=Math.sin(k*Math.PI)*150; if(k>=1){ o.j=null; o.jy=0; o.v=MOM.base; Sfx.play('slam'); addShake(4); burst(o.x,G-6,8,'#E9DFC4',160,0.4,4,260); } }
    else     if(seen){ o.look=Math.min(1,o.look+dt*6); o.v=Math.max(MOM.base,o.v-320*dt); }
    else { o.look=Math.max(0,o.look-dt*4); o.v=Math.min(MOM.max*(typeof save!=='undefined'&&save.diff===0?0.8:1),o.v+MOM.acc*dt); if(o.look<=0){ const nx=clamp(o.x+Math.sign(dx)*o.v*dt,o.l,o.r); o.stuck=(nx===o.x); if(o.stuck) o.v=MOM.base; o.x=nx;
        if(o.stuck && Math.abs(dx)>90){ const d=Math.sign(dx), z=m.zones.find(q=>d>0?(q.l>o.r+60&&q.l<o.r+320):(q.r<o.l-60&&q.r>o.l-320)); if(z){ o.wait=(o.wait||0)+dt; if(o.wait>0.45){ o.wait=0; o.j={x0:o.x,x1:d>0?z.l+14:z.r-14,t:0,d:0.7}; o.l=z.l; o.r=z.r; o.stuck=false; Sfx.play('hiss'); } } } else o.wait=0; } }   /* en el borde de un foso se agachan un momento y SALTAN al otro lado */   /* andan por el suelo: en el borde de un foso o ante un bloque se quedan ahí */
    if(m.inv<=0 && P.inv<=0 && Math.abs(dx)<MOM.hitW && P.y+P.h>G-o.h-(o.jy||0)-110 && P.y<G-o.h-(o.jy||0)){ m.hits++; m.inv=1.4; P.inv=1.4; P.vx=Math.sign(dx||1)*520; P.vy=-420; addShake(9); Sfx.play('hurt');
      for(const q of m.list){ if(q.j) continue; q.x=clamp(q.x-Math.sign(px-q.x)*330,q.l,q.r); q.v=MOM.base; }
      if(m.hits>=3){ banner={title:'¡Te atraparon!',sub:'Vuelve a intentarlo: no les des la espalda mucho rato',t:2.6}; m.on=false; m.list=[]; m.hits=0; m.sarc.forEach(s=>s.open=false); P.reset(m.x0-200,G-60); P.inv=1.2; return; }
      else floatText(P.x,P.y-50,m.hits===1?'¡Te han rozado! Quedan 2':'¡Cuidado! Queda 1','#FFE9A8'); } }
  if(px>m.x1){ m.done=true; m.on=false; for(const o of m.list){ o.st='dust'; o.t=0; burst(o.x,G-50,16,'#E9DFC4',240,0.6,5,300); } Sfx.play('win'); banner={title:'¡A salvo!',sub:'La luz deshace a las momias',t:2.6}; for(let i=0;i<10;i++) spawnGemPop(px+rnd(-60,60),G-80,true); } }
function momiasDraw(lv){ const m=lv.momias; if(!m) return; const G=m.G, gy=G-cam.y;
  for(const s of m.sarc){ const x=s.x-cam.x; if(x<-140||x>W+140) continue; const im=IMG.mom_sarc; if(ok(im)){ const h=168, w=h*im.naturalWidth/im.naturalHeight; g.drawImage(im,x-w/2,gy-h+4,w,h); } }
  for(const o of m.list){ const x=o.x-cam.x; if(x<-160||x>W+160) continue; const dir=(P.x+P.w/2)>=o.x?1:-1;
    let im; if(o.st==='dust'){ im=IMG.mom_dust; g.globalAlpha=Math.max(0,1-o.t/1.2); } else if(o.look>0.5){ im=IMG.mom_shy; g.globalAlpha=o.a; } else { im=(!o.stuck&&Math.floor(o.t*(3+o.v/70))%2)?IMG.mom_w1:IMG.mom_w0; g.globalAlpha=o.a; }
    if(ok(im)){ const h=118, bob=(o.look>0.5||o.stuck)?0:Math.abs(Math.sin(o.t*(3+o.v/70)*Math.PI))*-5; g.fillStyle='rgba(10,8,20,0.3)'; g.beginPath(); g.ellipse(x,gy-2-o.h,34-(o.jy||0)*0.1,8,0,0,7); g.fill(); spr(im,x,gy-o.h-(o.jy||0)+bob,h,dir<0); o._d=[im,bob,dir,h]; }
    g.globalAlpha=1;
    if(o.st!=='dust' && o.look<=0 && o.v>MOM.base+120){ g.globalAlpha=0.5; for(let i=1;i<=3;i++){ g.fillStyle='#E9DFC4'; g.fillRect(x-dir*(30+i*16),gy-40-i*14,12,3); } g.globalAlpha=1; } }
  /* la noche de la cripta: solo se ve un círculo alrededor de Nilo; de las momias quedan los ojos amarillos */
  if(m.dk>0.01){ const nx=P.x+P.w/2-cam.x, ny=P.y+P.h/2-cam.y, gr=g.createRadialGradient(nx,ny,110,nx,ny,430); gr.addColorStop(0,'rgba(5,4,14,0)'); gr.addColorStop(1,'rgba(5,4,14,'+(0.95*m.dk)+')'); g.fillStyle=gr; g.fillRect(0,0,W,H); }
  /* puerta de luz del final */
  { const x=m.x1-cam.x; if(x>-200&&x<W+200){ const gl=g.createLinearGradient(x-90,0,x+90,0); gl.addColorStop(0,'rgba(255,236,170,0)'); gl.addColorStop(0.5,'rgba(255,236,170,'+(m.done?0.25:0.55+0.15*Math.sin(gt*3))+')'); gl.addColorStop(1,'rgba(255,236,170,0)'); g.fillStyle=gl; g.fillRect(x-90,0,180,gy);   /* de techo a suelo: antes se cortaba a media altura */ } }
  /* los ojos son los del propio dibujo de la momia, vueltos a pintar por encima de la oscuridad: así van siempre pegados al cuerpo */
  if(m.dk>0.01) for(const o of m.list){ if(o.st==='dust'||o.look>0.5||!o._d) continue; const x=o.x-cam.x; if(x<-160||x>W+160) continue; const [im,bob,dir,h]=o._d, fy=gy-o.h-(o.jy||0)+bob;
    g.save(); g.globalAlpha=m.dk; g.beginPath(); g.ellipse(x-2*dir,fy-h*0.765,h*0.2,h*0.062,0,0,7); g.clip(); spr(im,x,fy,h,dir<0); g.restore(); }
  if(m.on && !m.done && scene==='play' && !(L.boss && L.boss.state!=='sleep')){ drawPlank(W/2-110,92,220,44); outlined('Momias',W/2-70,115,17,'#FFF6DE','#3B2416','left',4); for(let i=0;i<3;i++){ const im=i<3-m.hits?IMG.hud_heart:IMG.hud_heart_empty; if(ok(im)) g.drawImage(im,W/2+4+i*32,100,28,28); } } }
loadImgs(['mom_w0','mom_w1','mom_shy','mom_dust','mom_sarc']);

let MOM_MUS=false; try{ fetch('assets/music_momias.mp3',{method:'HEAD'}).then(r=>{ if(r.ok){ Sfx.addFile('momias','assets/music_momias.mp3'); MOM_MUS=true; } }).catch(()=>{}); }catch(e){}
