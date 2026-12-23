// Sonido de ambiente por mundo: viento en la Cumbre Helada (arrecia con las rachas y en la carrera del jabalí)
// y oleaje en el Lago Espejo (va y viene despacio, como la marea; bajo el agua se oye apagado).
{ const up0=update; let wv=0, sv=0, fv=0, lvv=0;
  update=function(dt){ up0(dt); let w=0, s=0; const id=L&&L.id, live=(scene==='play'||scene==='ride'||scene==='modal'||scene==='dialog');
    if(live && id==='cumbre'){ w=0.35; if(scene==='ride') w=0.8; else if(L.zones) for(const z of L.zones) if(z.kind==='wind' && Math.abs(z.x+z.w/2-(P.x+P.w/2))<z.w/2+700) w=Math.max(w,0.35+0.65*(z.k||0)); w*=0.85+0.15*Math.sin(gt*0.7); }
    if(live && id==='lago'){ const swell=0.5+0.5*Math.sin(gt*0.75); s=(0.25+0.75*swell*swell)*(P.swim?0.35:1); }
    /* Volcán y demás: cada grieta de fuego sisea flojito al avisar y ruge al salir; la lava burbujea grave, y más cuando sube */
    let f=0, lv=0; if(live && L.hazards){ const px=P.x+P.w/2, py=P.y+P.h/2; for(const z of L.hazards){ if(z.kind==='jet'){ const d=Math.hypot(z.x+z.w/2-px,z.y+z.h-py), near=clamp(1-d/760,0,1); if(near>0) f=Math.max(f,near*(z.on?1:(z.warn?0.16:0))); }
        else if(z.kind==='lava'){ const d=Math.hypot(clamp(px,z.x,z.x+z.w)-px,z.y-py); lv=Math.max(lv,0.45*clamp(1-d/600,0,1)); } }
      const R=L.riseObj; if(R && R.active && !R.done) lv=Math.max(lv,0.6+0.4*clamp(1-(R.y-py)/700,0,1)); }
    fv=lerp(fv,f,Math.min(1,dt*(f>fv?16:5))); lvv=lerp(lvv,lv*(0.85+0.15*Math.sin(gt*5.3)*Math.sin(gt*1.7)),Math.min(1,dt*3)); Sfx.amb('fire',fv*0.75); Sfx.amb('lava',lvv*1.1);
    wv=lerp(wv,w,Math.min(1,dt*3)); sv=lerp(sv,s,Math.min(1,dt*3)); Sfx.amb('wind',wv*0.9); Sfx.amb('sea',sv*0.28); }; }
