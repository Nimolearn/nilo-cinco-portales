const WJ_VX=560;   /* velocidad del cruce de pared a pared */
// Movimientos nuevos. Garras de pared (forja): Nilo se agarra a la pared al caer, resbala despacio y salta desde ella.
// No se puede saltar dos veces seguidas desde el mismo lado: hay que alternar paredes o tocar el suelo.
/* Ya no se compra en la forja (Jero, 23/12): es una habilidad de Nilo desde el principio. A quien la compró se le devuelven sus 100 gemas. */
{ const mb=moveBody, up=updatePlayer, si=shopIcon;
  moveBody=function(b,dt,opts){ if(b===P && opts){ const ow=opts.onWall; opts.onWall=(s)=>{ if(s.alive===undefined && s.h>=70) P._wall={dir:Math.sign(P.vx)||P.face,t:gt}; if(ow) ow(s); }; } mb(b,dt,opts); };
  updatePlayer=function(dt){ if(save.up && save.up.claw && !save.clawBack){ save.clawBack=true; delete save.up.claw; save.wallet=(save.wallet||0)+100; persist(); if(L && L.id==='hub') floatText(P.x+P.w/2,P.y-60,'El salto de pared ya es tuyo siempre: +100 gemas de vuelta',C.cream); }
    const claw=L && L.id!=='hub' && !P.swim && !P.cartOn; let lock=null;
    if(P.onGround){ P._wallLast=0; P._wjC=false; }
    /* Fácil (Jero, 23/12): tras un salto de pared Nilo cruza solo hasta la de enfrente y se queda agarrado; cada pulsación de salto lo manda a la otra. Si pulsas en pleno vuelo, salta nada más tocar. */
    if(claw && !P.onGround && L.solids){ const d=P._wjC?P._wjDir:(keys.right?1:(keys.left?-1:0)); if(d){ for(const w of L.solids){ if(w.h<70 || w.alive!==undefined || P.y+P.h<w.y+6 || P.y>w.y+w.h-6) continue; const gap=d>0?w.x-(P.x+P.w):P.x-(w.x+w.w); if(gap>=-4 && gap<=22){ P._wall={dir:d,t:gt}; break; } } } }   /* basta con estar pegado a la pared (a un palmo), no hace falta empujarla */
    const atWall=P._wall && gt-P._wall.t<0.2;
    if(P._wjC && !P.onGround && pressed.jump && !(atWall && P._wallLast!==P._wall.dir)){ P._wjBuf=gt; delete pressed.jump; }
    if(P._wjC && atWall && P._wallLast!==P._wall.dir && gt-(P._wjBuf||-9)<0.45){ pressed.jump=true; P._wjBuf=-9; }
    if(claw && P._wall && gt-P._wall.t<0.2 && !P.onGround && (P.coyote||0)<=0 && pressed.jump && P._wallLast!==P._wall.dir && !P.pound && !(P.rolling>0)){ const d=P._wall.dir;
      P._wallLast=d; P._wjT=0.2; P._wjC=true; P._wjS=gt; P._wjH=0; P._wjDir=-d; P.vy=-PHYS.jump*0.96; P.vx=-d*WJ_VX; P.face=-d; P.sx=0.72; P.sy=1.32; P.flipT=0; P.jumpBuf=0; delete pressed.jump; P._wall=null;
      Sfx.play('jump'); burst(P.x+P.w/2+d*P.w/2,P.y+P.h*0.6,10,'#FFF6DE',200,0.3,4,0); floatText(P.x+P.w/2,P.y-26,'¡Salto de pared!',C.cream); }
    if(P._wjT>0){ P._wjT-=dt; lock=[keys.left,keys.right]; keys.left=keys.right=false; }
    const kj=keys.jump; if(P._wjC && !P.onGround && P.vy<0) keys.jump=true;   /* un toque basta: el salto de pared no se acorta al soltar */
    up(dt); keys.jump=kj;
    if(P._wjC && !P.onGround && !P.swim && P.vy<0) P.vy-=PHYS.grav*0.22*dt;   /* vuelo más flotante: cada salto gana altura de sobra */
    if(lock){ keys.left=lock[0]; keys.right=lock[1]; if(P._wjT>0 && !P.onGround) P.vx=P._wjDir*WJ_VX; }
    if(P._wjC && !(P._wjT>0)){ const hit=P._wall && P._wall.dir===P._wjDir && gt-P._wall.t<0.06; if(P.onGround || P.swim || (!hit && gt-P._wjS>1.1) || (P._wjDir>0?keys.left:keys.right)) P._wjC=false; else { P.vx=P._wjDir*WJ_VX; P.face=P._wjDir; if(hit){ if(!P._wjH) P._wjH=gt; if(P.vy>0){ P.vy=Math.min(P.vy,(gt-P._wjH<1.6)?70:520); P.wallSlide=0.1; P.face=-P._wjDir; }   /* agarrado resbala despacio, mirando hacia fuera, listo para el siguiente salto */   /* se agarra un instante; si no saltas, cae con su peso normal (Jero, 23/12) */ } } }
    if(claw && P._wall && gt-P._wall.t<0.05 && !P.onGround && P.vy>170 && !P.pound && ((P._wall.dir>0&&keys.right)||(P._wall.dir<0&&keys.left))){ P.vy=170; P.face=P._wall.dir; P.wallSlide=0.1;
      if(Math.random()<0.5) parts.push({x:P.x+P.w/2+P._wall.dir*P.w/2,y:P.y+P.h*0.3+rnd(-8,8),vx:-P._wall.dir*rnd(10,50),vy:rnd(-60,-10),life:0.3,max:0.3,color:'#e9dfd0',size:rnd(2,4),grav:300}); }
    if(P.wallSlide>0) P.wallSlide-=dt; };
  shopIcon=function(it,x,y){ if(it.icon!=='claw'){ si(it,x,y); return; } g.save(); const bl=IMG.castillo_block; if(ok(bl)){ g.save(); g.beginPath(); rr(x+18,y-40,34,84,8); g.clip(); g.drawImage(bl,x+10,y-44,60,92); g.restore(); g.strokeStyle='#2B1B4A'; g.lineWidth=3; rr(x+18,y-40,34,84,8); g.stroke(); }
    spr(IMG.nilo_jump,x-6,y+36,66,false,1,1,0.25); g.strokeStyle='#FFF6DE'; g.lineWidth=3; g.lineCap='round'; for(let k=0;k<3;k++){ g.beginPath(); g.moveTo(x+24+k*8,y-30); g.lineTo(x+20+k*8,y-12); g.stroke(); } g.restore(); }; }

// Bordes: si Nilo se queda quieto con el centro del cuerpo ya fuera del suelo, resbala y cae (antes se quedaba de pie en el aire).
{ const up1=update;
  update=function(dt){ up1(dt); if(scene!=='play' || !L || !P.onGround || P.swim || P.cartOn || P.rolling>0 || P.hang || (P.grace>0)) return;
    const fy=P.y+P.h, sup=px=>{ const t=r=>r && px>=r.x && px<=r.x+r.w && Math.abs(r.y-fy)<8; for(const r of L.solids) if(t(r)) return true; const ex=[]; if(L.plats) for(const r of L.plats) ex.push(r); if(typeof extraPlats==='function') extraPlats(ex); if(L.crates) for(const c of L.crates) if(!c.broken) ex.push(c); for(const r of ex) if(t(r)) return true; return false; };
    if(P.standOn && P.standOn.vx) return; const cx=P.x+P.w/2; if(sup(cx)) return; const l=sup(P.x+3), r=sup(P.x+P.w-3); if(l&&r) return; if(l!==r) P._slip=l?1:-1; pushX(P,(P._slip||P.face||1)*170*dt); }; }


// Hueco de la torre del Sr. Aburrido (Jero, 23/12): ahí solo cuenta el ESPACIO. Sin flechas, sin planeo y sin doble salto: salto, salto, salto.
{ const up2=updatePlayer; updatePlayer=function(dt){ const T=L&&L.boss&&L.boss.tor, sh=T&&T.climb&&P.x>T.aL0+10&&P.x<T.aL0+262&&!P.onGround&&!P.dead;
    if(!sh){ up2(dt); return; }
    if(!P._wjC){ P._wjC=true; P._wjDir=-1; P._wjH=0; P._wallLast=0; } P._wjS=gt; if(P.vy>=0) P._wallLast=0;   /* cayendo o agarrado, cualquier pared vale para volver a saltar: nunca se queda pillado */
    const kl=keys.left, kr=keys.right, kj=keys.jump; keys.left=keys.right=false; if(P.vy>=0) keys.jump=false;
    up2(dt); keys.left=kl; keys.right=kr; keys.jump=kj; P.gliding=false; }; }
