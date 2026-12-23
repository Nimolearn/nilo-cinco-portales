// Mundos espejo: al tener el orbe de un mundo, la tecla G delante de su portal lo abre del revés (lo de la derecha, a la izquierda).
// Se dibuja el mundo normal y se voltea la imagen; los textos se pintan ya volteados para que se lean bien. La primera vez da 30 gemas.
const MIR={on:false,world:null,draw:false}, MIR_GEMS=30;
KEYMAP.KeyG='mirror';
{ // textos legibles dentro del mundo volteado
  for(const fn of ['fillText','strokeText']){ const o=g[fn].bind(g); g[fn]=function(t,x,y,mw){ if(!MIR.draw) return mw===undefined?o(t,x,y):o(t,x,y,mw);
    const w=g.measureText(t).width, al=g.textAlign, cx=(al==='center')?x:((al==='right'||al==='end')?x-w/2:x+w/2); g.save(); g.translate(cx,0); g.scale(-1,1); g.translate(-cx,0); o(t,x,y); g.restore(); }; } }
function mirPortal(){ if(!L||L.id!=='hub'||!L.portals) return null; return (save.ended && L.portals.find(p=>p.near && save.orbs[p.world])) || null; }   // los mundos espejo se abren al acabar el juego entero
function mirHint(){ if(scene!=='play') return; const p=mirPortal(); if(!p) return; const done=!!(save.mirror&&save.mirror[p.world]); const t=(done?'Mundo espejo  ✓':'Mundo espejo')+'  ·  tecla G', x=clamp(p.x+p.w/2-cam.x,150,W-150), y=H-96;
  g.save(); drawPlank(x-140,y-19,280,38); outlined(t,x,y+1,15,done?'#BFF5C9':'#FFF6DE','#3B2416','center',4); g.restore(); MIR.hit={x:x-140,y:y-19,w:280,h:38}; }
{ const sl=startLevel, up=update, dw=drawWorld, dh=drawHUD, fw=finishWorld, dr=drawResults;
  startLevel=function(id){ if(id!==MIR.world){ MIR.on=false; MIR.world=null; } sl(id); if(MIR.on && L && L.id!=='hub'){ banner={title:'MUNDO ESPEJO',sub:'Todo está del revés. ¡Acábalo y gana '+MIR_GEMS+' gemas!',t:2.8}; } };
  update=function(dt){
    if(scene==='play' && L && L.id==='hub'){ const p=mirPortal(), h=MIR.hit; const tap=p && h && click && click.x>=h.x && click.x<=h.x+h.w && click.y>=h.y && click.y<=h.y+h.h;
      if(p && (pressed.mirror||tap)){ click=null; MIR.world=p.world; MIR.on=true; Sfx.play('portal'); flash=0.5; startLevel(p.world); return; } if(!p) MIR.hit=null; }
    const sw=MIR.on && scene==='play' && L && L.id!=='hub';
    const swap=()=>{ let t=keys.left; keys.left=keys.right; keys.right=t; t=pressed.left; pressed.left=pressed.right; pressed.right=t; if(!pressed.left) delete pressed.left; if(!pressed.right) delete pressed.right; if(!keys.left) keys.left=false; if(!keys.right) keys.right=false; };
    if(sw) swap(); try{ up(dt); } finally { if(sw) swap(); } };
  drawWorld=function(){ if(!(MIR.on && L && L.id!=='hub')){ dw(); return; } MIR.draw=true; try{ dw(); } finally { MIR.draw=false; }
    g.save(); g.setTransform(-1,0,0,1,cv.width,0); g.globalAlpha=1; g.filter='none'; g.globalCompositeOperation='copy'; g.drawImage(cv,0,0); g.restore(); g.setTransform(RS,0,0,RS,0,0); };
  drawHUD=function(){ dh(); mirHint(); if(MIR.on && L && L.id!=='hub' && scene==='play'){ outlined('Mundo espejo',W/2,H-22,15,'#DDF6FF','#2B1B4A','center',4); } };
  finishWorld=function(){ const w=L.world||'bosque', on=MIR.on; fw(); const r=run&&run.result; if(!r||!on) return; r.mirror=true; const M=save.mirror||(save.mirror={});
    if(!M[w]){ M[w]=true; save.wallet=(save.wallet||0)+MIR_GEMS; r.banked=(r.banked||0)+MIR_GEMS; r.mirrorNew=true; } persist(); };
  drawResults=function(){ dr(); const r=run&&run.result; if(r&&r.mirror) outlined(r.mirrorNew?'¡Mundo espejo superado!  +'+MIR_GEMS+' gemas':'Mundo espejo superado',190,64,18,'#DDF6FF',C.ink,'center',6); }; }
