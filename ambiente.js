// Sonido de ambiente por mundo: viento en la Cumbre Helada (arrecia con las rachas y en la carrera del jabalí)
// y oleaje en el Lago Espejo (va y viene despacio, como la marea; bajo el agua se oye apagado).
{ const up0=update; let wv=0, sv=0;
  update=function(dt){ up0(dt); let w=0, s=0; const id=L&&L.id, live=(scene==='play'||scene==='ride'||scene==='modal'||scene==='dialog');
    if(live && id==='cumbre'){ w=0.35; if(scene==='ride') w=0.8; else if(L.zones) for(const z of L.zones) if(z.kind==='wind' && Math.abs(z.x+z.w/2-(P.x+P.w/2))<z.w/2+700) w=Math.max(w,0.35+0.65*(z.k||0)); w*=0.85+0.15*Math.sin(gt*0.7); }
    if(live && id==='lago'){ const swell=0.5+0.5*Math.sin(gt*0.75); s=(0.25+0.75*swell*swell)*(P.swim?0.35:1); }
    wv=lerp(wv,w,Math.min(1,dt*3)); sv=lerp(sv,s,Math.min(1,dt*3)); Sfx.amb('wind',wv*0.9); Sfx.amb('sea',sv*0.28); }; }
