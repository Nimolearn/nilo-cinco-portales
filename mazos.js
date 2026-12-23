// Cartas con efecto: cada mundo tiene un mazo (sus cartas del álbum). Con el mazo completo se activa un efecto para siempre.
const DECKS={
  bosque:  {n:'Curiosidad',  t:'una propina del 10 % de las gemas al acabar cada mundo'},
  lago:    {n:'Imaginación', t:'cada punto de control regala 5 gemas'},
  volcan:  {n:'Valor',       t:'tras un golpe, Nilo aguanta más tiempo sin recibir otro'},
  cumbre:  {n:'Constancia',  t:'empiezas cada mundo con 10 gemas'},
  gruta:   {n:'Ingenio',     t:'la luz de Chispa llega más lejos en la oscuridad'},
  castillo:{n:'Alegría',     t:'cada chispita liberada da 10 gemas más'}
};
function deckOn(w){ if(!DECKS[w]) return false; const qs=QUESTIONS.filter(q=>q.mundo===w); return qs.length>0 && qs.every(q=>save.cards[q.id]); }
{ const sl=startLevel, fw=finishWorld, hp=hurtPlayer, ac=activateCp, da=drawAlbum, fc=(typeof freeCage==='function')?freeCage:null;
  startLevel=function(id){ sl(id); if(!L||L.id==='hub'||!run) return; if(deckOn('cumbre')){ run.bonus=(run.bonus||0)+10; } if(deckOn('gruta') && L.lightR) L.lightR=Math.round(L.lightR*1.2); };
  finishWorld=function(){ const tip=deckOn('bosque')?Math.ceil(((run.gems||0)+(run.bonus||0))*0.1):0; fw(); const r=run&&run.result; if(r && tip>0){ save.wallet=(save.wallet||0)+tip; r.banked=(r.banked||0)+tip; r.tip=tip; persist(); } };
  hurtPlayer=function(fromX,cause){ const h0=P.hearts; const v=cause===undefined?hp(fromX):hp(fromX,cause); if(P.hearts<h0 && P.inv>0 && deckOn('volcan')) P.inv*=1.5; return v; };
  activateCp=function(cp){ const was=cp.on; ac(cp); if(!was && cp.on && deckOn('lago') && run){ run.bonus=(run.bonus||0)+5; run.gemPulse=1; floatText(cp.x,cp.y-56,'+5 gemas del mazo','#9fe6ff'); } };
  if(fc) freeCage=function(c){ fc(c); if(deckOn('castillo')){ save.wallet=(save.wallet||0)+10; persist(); floatText(c.x+c.w/2,c.y-60,'+10 gemas del mazo','#9fe6ff'); } };
  drawAlbum=function(){ da(); if(typeof albumFlip!=='undefined' && albumFlip && albumFlip.t<0.5) return; const w=WORLD_ORDER[albumPage], D=DECKS[w]; if(!D) return; const on=deckOn(w), qs=QUESTIONS.filter(q=>q.mundo===w), n=qs.filter(q=>save.cards[q.id]).length;
    const t=on?('Mazo de la '+D.n+' completo: '+D.t+'.'):('Mazo de la '+D.n+' ('+n+' de '+qs.length+'): complétalo y tendrás '+D.t+'.'); g.save(); g.font=`800 15px ${FONT_T}`; const tw=Math.min(1100,g.measureText(t).width+60); drawPlank(W/2-tw/2,H-64,tw,34); outlined(t,W/2,H-46,15,on?'#BFF5C9':'#FFF6DE','#3B2416','center',4); g.restore(); }; }
