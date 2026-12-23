"use strict";
// ============================================================
//  PUZLES: una Puerta del Enigma en cada mundo (tecla E).
//   · cuadro   : recomponer un cuadro girando sus piezas (Bosque) o cambiándolas de sitio (Cumbre)
//   · estatuas : empujar las estatuas hasta las losas del sol (Volcán, Gruta)
//   · medallas : colocar los medallones en su pedestal siguiendo el acertijo (Lago, Castillo)
//  Flechas mueven, E actúa, R reinicia, ESC sale. También con ratón o dedo.
//  La primera vez que se resuelve da PUZ_GEMS gemas. Se guarda en save.puz[mundo].
// ============================================================
loadImgs(['puz_door','puz_door_open','puz_statue','puz_plate','puz_plate_on','puz_floor','puz_wall','puz_sol','puz_luna','puz_estrella','puz_llama','puz_pedestal','puz_mano']);
const PUZ_GEMS=40;
const PUZ = {
  // Cada puerta tiene tres niveles seguidos, de fácil a difícil. Las gemas se ganan al superar el tercero.
  bosque:  {type:'cuadro', mode:'mixto', x:5380, gy:600, title:'El cuadro de La Zarza', help:'Elige una pieza y luego otra para cambiarlas. Pulsa dos veces la misma para girarla', rounds:[{cols:2,rows:2},{cols:3,rows:2},{cols:3,rows:3}]},
  lago:    {type:'medallas', x:4330, gy:600, title:'Los medallones del lago', rounds:[
            {set:['sol','luna','estrella'], sol:['luna','estrella','sol'], clues:['La luna y el sol no se pueden ni ver: nunca están juntos.','La estrella queda a la izquierda del sol.'],
             why:'Luna y sol solo caben separados en las puntas. La estrella va en medio y el sol a su derecha.'},
            {set:['sol','luna','estrella','llama'], sol:['sol','estrella','llama','luna'], clues:['La luna y el sol no se pueden ni ver: se ponen lo más lejos que pueden.','La estrella siempre va pegada al sol.','La llama queda a la derecha de la estrella.'],
             why:'Sol y luna van en las puntas. La estrella se pega al sol y la llama queda a su derecha.'},
            {set:['sol','luna','estrella','llama'], sol:['llama','sol','luna','estrella'], clues:['La llama abre la fila.','La luna y la estrella van juntas, la luna primero.','El sol no toca a la estrella.'],
             why:'La llama va primera. Luna y estrella van juntas al final, para que el sol no toque a la estrella.'}]},
  volcan:  {type:'estatuas', x:2392, gy:600, title:'Los zorros de piedra', rounds:[
            {map:['#######','#..o..#','#.S.S.#','#N...o#','#######']},
            {map:['#######','#.....#','#....##','#.S.SN#','#..oo.#','#######']},
            {map:['########','#oo.No.#','#.S.S.##','#...S..#','#...#..#','########']}]},
  cumbre:  {type:'hielo', x:3180, gy:600, title:'El laberinto de hielo', rounds:[
            {map:['#########','##..#...#','#.......#','##X.....#','#.#.N...#','#.......#','#########']},
            {map:['##########','#...#....#','#.#..#.#.#','#.....#.X#','#.......##','##......N#','#........#','##########']},
            {map:['###########','#....X.#..#','#......#..#','##.#..#...#','#........##','#..#......#','#.N.#...#.#','###########']}]},
  gruta:   {type:'luces', x:2885, gy:600, title:'Los cristales dormidos', rounds:[
            {map:['..o','.o.','o..']},
            {map:['.oo','o.o','o..']},
            {map:['.o.o','.o.o','o...','o.oo']}],
            why:'Cada cristal despierta o duerme a sus vecinos: el orden no importa, solo cuáles tocas.'},
  castillo:{type:'minas', x:4885, gy:240, title:'Las losas de las serpientes', rounds:[
            {map:['11?0','*?1?','1?2*','??*2']},
            {map:['1**?','?232','???*','0122','?1*?']},
            {map:['???1*','1?2?2','?**2*','2*4?1','?2*10']}],
            why:'Cada número cuenta las serpientes que tocan su losa. Cruzando dos números se sabe dónde están.'}
};
const PUZ_NAME={sol:'Sol',luna:'Luna',estrella:'Estrella',llama:'Llama'};
let PZ=null;
function puzDone(w){ return !!(save.puz && save.puz[w]); }
function placePuzDoor(){ if(!L) return; L.puzDoor=null; const D=PUZ[L.world]; if(!D || !ok(IMG.puz_door)) return; L.puzDoor={x:D.x,gy:D.gy,near:false}; }
function puzShuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function puzPicture(w,cols,rows){ const T=150, c=document.createElement('canvas'); c.width=cols*T; c.height=rows*T; const x=c.getContext('2d');
  const bg=(w==='bosque')?IMG.bg:IMG[w+'_bg']; if(ok(bg)){ const k=Math.max(c.width/bg.naturalWidth,c.height/bg.naturalHeight), dw=bg.naturalWidth*k, dh=bg.naturalHeight*k; x.drawImage(bg,(c.width-dw)/2,(c.height-dh)/2,dw,dh); } else { x.fillStyle='#3a5a4a'; x.fillRect(0,0,c.width,c.height); }
  const bs=(w==='bosque')?IMG.boss:IMG['b_'+w]; if(ok(bs)){ const hh=c.height*0.82, ww=hh*bs.naturalWidth/bs.naturalHeight; x.drawImage(bs,c.width*0.5-ww/2,c.height-hh-8,ww,hh); }
  const ni=IMG.nilo_win||IMG.nilo_idle; if(ok(ni)){ const hh=c.height*0.36, ww=hh*ni.naturalWidth/ni.naturalHeight; x.drawImage(ni,c.width*0.12-ww/2+20,c.height-hh-10,ww,hh); }
  return c; }
function puzSetRound(){ const B=PZ.base; PZ.D=Object.assign({},B,(B.rounds||[{}])[PZ.rd||0]); PZ.pic=null; }
function openPuzzle(w){ const D=PUZ[w]; if(!D) return; PZ={w,D,base:D,rd:0,t:0,won:0,sel:0,moves:0,msg:null}; puzSetRound(); puzReset(); scene='puzzle'; Sfx.music('puzzle'); Sfx.play('portal'); }
function puzR(){ return PZ.D; }
function puzReset(){ puzReset0(); PZ.fail=0; PZ.max=puzMin()+2; }
function puzReset0(){ const D=PZ.D; PZ.moves=0; PZ.sel=0; PZ.hold=-1;
  if(D.type==='cuadro'){ const n=D.cols*D.rows; if(!PZ.pic) PZ.pic=puzPicture(PZ.w,D.cols,D.rows); PZ.rot=[]; PZ.ord=[];
    for(let i=0;i<n;i++){ PZ.rot.push(0); PZ.ord.push(i); }
    if(D.mode==='mixto'){ do{ puzShuffle(PZ.ord); }while(PZ.ord.filter((v,i)=>v===i).length>1); do{ for(let i=0;i<n;i++) PZ.rot[i]=Math.random()<0.55?1+Math.floor(Math.random()*3):0; }while(PZ.rot.filter(r=>r).length<Math.floor(n/2)); }
    else if(D.mode==='giro'){ do{ for(let i=0;i<n;i++) PZ.rot[i]=Math.floor(Math.random()*4); }while(PZ.rot.filter(r=>r).length<n-2); }
    else { do{ puzShuffle(PZ.ord); }while(PZ.ord.filter((v,i)=>v===i).length>1); } }
  else if(D.type==='estatuas'||D.type==='hielo'){ PZ.gw=D.map[0].length; PZ.gh=D.map.length; PZ.st=[]; PZ.pl=[]; PZ.wall=[];
    D.map.forEach((row,y)=>[...row].forEach((ch,x)=>{ if(ch==='#') PZ.wall.push(x+','+y); if(ch==='o'||ch==='*') PZ.pl.push({x,y}); if(ch==='S'||ch==='*') PZ.st.push({x,y,ax:x,ay:y}); if(ch==='N') PZ.n={x,y,ax:x,ay:y,face:1}; if(ch==='X') PZ.goal={x,y}; })); }
  else if(D.type==='luces'){ PZ.gw=D.map[0].length; PZ.gh=D.map.length; PZ.lit=[...D.map.join('')].map(ch=>ch==='o'?1:0); }
  else if(D.type==='minas'){ PZ.gw=D.map[0].length; PZ.gh=D.map.length; PZ.cell=[...D.map.join('')]; PZ.flag=PZ.cell.map(()=>0); PZ.nm=PZ.cell.filter(c=>c==='*').length; }
  else { PZ.ord=D.set.slice(); do{ puzShuffle(PZ.ord); }while(PZ.ord.some((v,i)=>v===puzR().sol[i])); } }
function puzLitMask(i){ const w=PZ.gw, h=PZ.gh, x=i%w, y=Math.floor(i/w); let m=1<<i; if(x>0) m|=1<<(i-1); if(x<w-1) m|=1<<(i+1); if(y>0) m|=1<<(i-w); if(y<h-1) m|=1<<(i+w); return m; }
function puzMinLuces(){ const n=PZ.gw*PZ.gh, full=(1<<n)-1; let st=0; PZ.lit.forEach((v,i)=>{ if(v) st|=1<<i; }); const need=st^full, masks=[]; for(let i=0;i<n;i++) masks.push(puzLitMask(i)); let best=n;
  for(let m=0;m<(1<<n);m++){ let c=0, t=0; for(let i=0;i<n;i++) if(m>>i&1){ c++; if(c>=best) break; t^=masks[i]; } if(c<best && t===need) best=c; } return best; }
// Movimientos justos: cada puzle deja los mínimos necesarios más dos. Si se acaban, no se ha conseguido.
function puzCycles(ord,goal){ const n=ord.length, seen=[]; let c=0; for(let i=0;i<n;i++){ if(seen[i]) continue; c++; let j=i; while(!seen[j]){ seen[j]=1; j=goal.indexOf(ord[j]); } } return n-c; }
function puzMinSoko(){ const key=(n,st)=>n.x+','+n.y+'|'+st.map(o=>o.x+','+o.y).sort().join(';'); const goal=st=>PZ.pl.every(p=>st.some(o=>o.x===p.x&&o.y===p.y));
  let q=[{n:{x:PZ.n.x,y:PZ.n.y},st:PZ.st.map(o=>({x:o.x,y:o.y})),d:0}]; const seen=new Set([key(q[0].n,q[0].st)]);
  for(let h=0;h<q.length && h<400000;h++){ const c=q[h]; if(goal(c.st)) return c.d;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const tx=c.n.x+dx, ty=c.n.y+dy; if(PZ.wall.includes(tx+','+ty)) continue; let st=c.st; const k=st.findIndex(o=>o.x===tx&&o.y===ty);
      if(k>=0){ const bx=tx+dx, by=ty+dy; if(PZ.wall.includes(bx+','+by) || st.some(o=>o.x===bx&&o.y===by)) continue; st=st.map((o,i)=>i===k?{x:bx,y:by}:o); }
      const kk=key({x:tx,y:ty},st); if(seen.has(kk)) continue; seen.add(kk); q.push({n:{x:tx,y:ty},st,d:c.d+1}); } }
  return 30; }
function puzSlide(x,y,dx,dy){ while(!PZ.wall.includes((x+dx)+','+(y+dy))){ x+=dx; y+=dy; } return {x,y}; }
function puzMinIce(){ const q=[{x:PZ.n.x,y:PZ.n.y,d:0}], seen=new Set([PZ.n.x+','+PZ.n.y]);
  for(let h=0;h<q.length;h++){ const c=q[h]; if(c.x===PZ.goal.x&&c.y===PZ.goal.y) return c.d; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const t=puzSlide(c.x,c.y,dx,dy), k=t.x+','+t.y; if(seen.has(k)) continue; seen.add(k); q.push({x:t.x,y:t.y,d:c.d+1}); } }
  return 20; }
function puzMin(){ const D=PZ.D;
  if(D.type==='luces') return puzMinLuces();
  if(D.type==='minas') return PZ.nm;
  if(D.type==='hielo') return puzMinIce();
  if(D.type==='cuadro') return (D.mode==='giro'?0:puzCycles(PZ.ord,PZ.ord.map((v,i)=>i))) + PZ.rot.reduce((a,r)=>a+(4-r)%4,0);
  if(D.type==='estatuas') return puzMinSoko();
  return puzCycles(PZ.ord,puzR().sol); }
function puzSolved(){ const D=PZ.D;
  if(D.type==='luces') return PZ.lit.every(v=>v);
  if(D.type==='minas') return PZ.cell.every((c,i)=>(c==='*')===!!PZ.flag[i]);
  if(D.type==='hielo') return PZ.n.x===PZ.goal.x && PZ.n.y===PZ.goal.y && Math.abs(PZ.n.ax-PZ.n.x)+Math.abs(PZ.n.ay-PZ.n.y)<0.05;
  if(D.type==='cuadro') return PZ.rot.every(r=>r%4===0) && PZ.ord.every((v,i)=>v===i);
  if(D.type==='estatuas') return PZ.pl.every(p=>PZ.st.some(s=>s.x===p.x&&s.y===p.y));
  return PZ.ord.every((v,i)=>v===puzR().sol[i]); }
function puzWin(){ PZ.won=0.001; Sfx.play('win'); const first=!puzDone(PZ.w); if(first){ (save.puz||(save.puz={}))[PZ.w]=1; save.wallet=(save.wallet||0)+PUZ_GEMS; persist(); } PZ.first=first; }
// rejilla de cada tipo, en pantalla
function puzGrid(){ const D=PZ.D; if(D.type==='cuadro'){ const T=D.cols<=2?180:(D.cols===3?(D.rows===2?160:140):132); return {T,x0:640-D.cols*T/2,y0:372-D.rows*T/2,cols:D.cols,rows:D.rows}; }
  if(D.type==='estatuas'||D.type==='hielo'||D.type==='luces'||D.type==='minas'){ const T=Math.min(D.type==='luces'?104:84,Math.floor(430/PZ.gh)); return {T,x0:640-PZ.gw*T/2,y0:372-PZ.gh*T/2,cols:PZ.gw,rows:PZ.gh}; }
  const n=D.set.length, T=150; return {T,x0:640-n*T/2,y0:372,cols:n,rows:1}; }
function puzMoveNilo(dx,dy){ const n=PZ.n, tx=n.x+dx, ty=n.y+dy; if(dx) n.face=dx; if(PZ.wall.includes(tx+','+ty)) return false;
  const s=PZ.st.find(s=>s.x===tx&&s.y===ty);
  if(s){ const bx=tx+dx, by=ty+dy; if(PZ.wall.includes(bx+','+by) || PZ.st.some(o=>o.x===bx&&o.y===by)){ Sfx.play('ko'); return false; } s.x=bx; s.y=by; Sfx.play('crate'); if(PZ.pl.some(p=>p.x===bx&&p.y===by)) Sfx.play('check'); }
  n.x=tx; n.y=ty; PZ.moves++; return true; }
function puzAct(i){ const D=PZ.D;
  if(D.type==='luces'){ const m=puzLitMask(i); PZ.lit=PZ.lit.map((v,k)=>(m>>k&1)?1-v:v); PZ.moves++; PZ.spin={i,t:1}; Sfx.play('check'); return; }
  if(D.type==='minas'){ if(/[0-9]/.test(PZ.cell[i])){ Sfx.play('ko'); return; } PZ.flag[i]=PZ.flag[i]?0:1; PZ.moves++; Sfx.play(PZ.flag[i]?'crate':'select'); return; }
  if(D.type==='cuadro'){ if(D.mode==='giro'){ PZ.rot[i]=(PZ.rot[i]+1)%4; PZ.spin={i,t:1}; PZ.moves++; Sfx.play('select'); }
    else if(PZ.hold<0){ PZ.hold=i; Sfx.play('select'); } else { if(PZ.hold!==i){ const h=PZ.hold; [PZ.ord[i],PZ.ord[h]]=[PZ.ord[h],PZ.ord[i]]; [PZ.rot[i],PZ.rot[h]]=[PZ.rot[h],PZ.rot[i]]; PZ.moves++; Sfx.play('crate'); } else if(D.mode==='mixto'){ PZ.rot[i]=(PZ.rot[i]+1)%4; PZ.spin={i,t:1}; PZ.moves++; Sfx.play('select'); } PZ.hold=-1; } }
  else if(D.type==='medallas'){ if(PZ.hold<0){ PZ.hold=i; Sfx.play('select'); } else { if(PZ.hold!==i){ [PZ.ord[i],PZ.ord[PZ.hold]]=[PZ.ord[PZ.hold],PZ.ord[i]]; PZ.moves++; Sfx.play('crate'); } PZ.hold=-1; } } }
function updatePuzzle(dt){ const D=PZ.D; PZ.t+=dt; if(PZ.spin){ PZ.spin.t-=dt*5; if(PZ.spin.t<=0) PZ.spin=null; }
  if(PZ.won>0){ PZ.won+=dt; if(PZ.won>0.8 && (pressed.act||pressed.jump||pressed.pause||click)){ click=null; scene='play'; PZ=null; Sfx.music(L.music||'forest'); } return; }
  if(PZ.fail>0){ PZ.fail+=dt; if(PZ.fail>0.8 && (pressed.act||pressed.jump||pressed.pause||click)){ click=null; scene='play'; PZ=null; Sfx.music(L.music||'forest'); } return; }
  if(pressed.pause || (click&&hit(1010,84,110,44))){ click=null; scene='play'; PZ=null; Sfx.music(L.music||'forest'); Sfx.play('select'); return; }
  if(pressed.roll || (click&&hit(880,84,120,44))){ click=null; puzReset(); Sfx.play('select'); return; }
  const G=puzGrid();
  if(D.type==='hielo'){ let dx=0,dy=0; const n=PZ.n, still=Math.abs(n.ax-n.x)+Math.abs(n.ay-n.y)<0.05;
    if(pressed.left) dx=-1; else if(pressed.right) dx=1; else if(pressed.up) dy=-1; else if(pressed.down) dy=1;
    if(click && !dx && !dy){ const cx=Math.floor((click.x-G.x0)/G.T), cy=Math.floor((click.y-G.y0)/G.T), ddx=cx-n.x, ddy=cy-n.y; if(Math.abs(ddx)>Math.abs(ddy)) dx=Math.sign(ddx); else if(ddy) dy=Math.sign(ddy); }
    if((dx||dy) && still){ if(dx) n.face=dx; const t=puzSlide(n.x,n.y,dx,dy); if(t.x!==n.x||t.y!==n.y){ n.x=t.x; n.y=t.y; PZ.moves++; Sfx.play('roll'); } else Sfx.play('ko'); }
    const sp=dt*14, ex=n.x-n.ax, ey=n.y-n.ay; n.ax+=Math.sign(ex)*Math.min(Math.abs(ex),sp); n.ay+=Math.sign(ey)*Math.min(Math.abs(ey),sp);
    if(Math.abs(ex)+Math.abs(ey)>0 && Math.abs(n.x-n.ax)+Math.abs(n.y-n.ay)<0.001) Sfx.play('step'); }
  else if(D.type==='estatuas'){ let dx=0,dy=0; if(pressed.left) dx=-1; else if(pressed.right) dx=1; else if(pressed.up) dy=-1; else if(pressed.down) dy=1;
    if(click && !dx && !dy){ const cx=Math.floor((click.x-G.x0)/G.T), cy=Math.floor((click.y-G.y0)/G.T), ddx=cx-PZ.n.x, ddy=cy-PZ.n.y; if(Math.abs(ddx)>Math.abs(ddy)) dx=Math.sign(ddx); else if(ddy) dy=Math.sign(ddy); }
    if(dx||dy) puzMoveNilo(dx,dy);
    for(const o of PZ.st.concat([PZ.n])){ o.ax+=(o.x-o.ax)*Math.min(1,dt*18); o.ay+=(o.y-o.ay)*Math.min(1,dt*18); } }
  else { const n=G.cols*G.rows; let s=PZ.sel; if(pressed.left && s%G.cols>0) s--; if(pressed.right && s%G.cols<G.cols-1) s++; if(pressed.up && s>=G.cols) s-=G.cols; if(pressed.down && s<n-G.cols) s+=G.cols; if(s!==PZ.sel){ PZ.sel=s; Sfx.play('select'); }
    if(pressed.act||pressed.jump) puzAct(PZ.sel);
    if(click){ const hh=D.type==='medallas'?G.T+80:G.T, yy=D.type==='medallas'?G.y0-90:G.y0; const cx=Math.floor((click.x-G.x0)/G.T), cy=Math.floor((click.y-yy)/hh); if(cx>=0&&cx<G.cols&&cy>=0&&cy<G.rows){ PZ.sel=cy*G.cols+cx; puzAct(PZ.sel); } } }
  if(puzSolved()){ if(D.rounds && (PZ.rd||0)<D.rounds.length-1){ PZ.rd=(PZ.rd||0)+1; PZ.next=2.4; Sfx.play('power'); puzSetRound(); puzReset(); } else puzWin(); }
  else if(PZ.max && PZ.moves>=PZ.max && !PZ.fail && !(D.type==='hielo' && Math.abs(PZ.n.ax-PZ.n.x)+Math.abs(PZ.n.ay-PZ.n.y)>0.05)){ PZ.fail=0.001; PZ.hold=-1; Sfx.play('ko'); } }
function puzGlow(x,y,w,h,col){ g.save(); g.shadowColor=col; g.shadowBlur=18; g.strokeStyle=col; g.lineWidth=5; rr(x,y,w,h,10); g.stroke(); g.restore(); }
function puzBtn(x,y,w,t){ if(ok(IMG.ui_plank)) g.drawImage(IMG.ui_plank,x,y,w,44); text(t,x+w/2,y+22,15,C.cream,'center',FONT_T); }
function drawPuzzle(){ if(!PZ) return; const D=PZ.D, G=puzGrid(); g.fillStyle='#120f33d0'; g.fillRect(0,0,W,H);
  if(ok(IMG.puz_panel)) g.drawImage(IMG.puz_panel,100,40,1080,650);
  else { const sc=IMG['ui_scroll_'+PZ.w]||IMG.ui_scroll; if(ok(sc)){ const hh=640, ww=hh*sc.naturalWidth/sc.naturalHeight; g.drawImage(sc,640-ww/2,45,ww,hh); } }
  outlined(D.title,640,104,30,'#FFE9A8','#2a2233','center',7);
  puzBtn(880,84,120,'R · Reiniciar'); puzBtn(1010,84,110,'ESC · Salir');
  if(D.type==='cuadro'){ const T=G.T, S=150;
    for(let i=0;i<G.cols*G.rows;i++){ const cx=G.x0+(i%G.cols)*T+T/2, cy=G.y0+Math.floor(i/G.cols)*T+T/2, src=PZ.ord[i]; let a=PZ.rot[i]*Math.PI/2; if(PZ.spin&&PZ.spin.i===i) a-=PZ.spin.t*Math.PI/2;
      const lift=(PZ.hold===i)?-8:0; g.save(); g.translate(cx,cy+lift); g.rotate(a); g.drawImage(PZ.pic,(src%G.cols)*S,Math.floor(src/G.cols)*S,S,S,-T/2+2,-T/2+2,T-4,T-4); g.restore();
      if(PZ.hold===i) puzGlow(cx-T/2+2,cy-T/2+2+lift,T-4,T-4,'#8DE08A'); }
    if(!PZ.won){ const i=PZ.sel, x=G.x0+(i%G.cols)*T, y=G.y0+Math.floor(i/G.cols)*T; puzGlow(x+2,y+2,T-4,T-4,'#FFD86B'); if(ok(IMG.puz_mano)) spr(IMG.puz_mano,x+T-26,y+34+Math.sin(gt*6)*4,54); }
    outlined(D.help+'  ·  E',640,624,19,C.cream,'#2a2233','center',5); }
  else if(D.type==='hielo'){ const T=G.T, wi=IMG.cumbre_block, n=PZ.n;
    for(let y=0;y<G.rows;y++) for(let x=0;x<G.cols;x++){ const px=G.x0+x*T, py=G.y0+y*T, q=ok(wi)?Math.min(wi.naturalWidth,wi.naturalHeight):0; if(q) g.drawImage(wi,0,0,q,q,px,py,T,T); else if(ok(IMG.puz_floor)) g.drawImage(IMG.puz_floor,px,py,T,T);
      if(PZ.wall.includes(x+','+y) && ok(IMG.puz_wall)){ g.drawImage(IMG.puz_wall,px,py,T,T); g.fillStyle='rgba(120,170,230,0.28)'; g.fillRect(px,py,T,T); } }
    { const im=IMG.puz_plate_on, p=PZ.goal, pu=1+Math.sin(gt*4)*0.05; if(ok(im)) g.drawImage(im,G.x0+p.x*T+T/2-(T-6)*pu/2,G.y0+p.y*T+T/2-(T-10)*pu/2,(T-6)*pu,(T-10)*pu); }
    const mv=Math.abs(n.ax-n.x)+Math.abs(n.ay-n.y)>0.05; spr(mv&&ok(IMG.nilo_roll)?IMG.nilo_roll:IMG.nilo_idle,G.x0+n.ax*T+T/2,G.y0+n.ay*T+T-6,T*(mv?0.8:1.05),n.face<0);
    outlined('Nilo resbala hasta chocar. Llévalo a parar justo sobre la losa del sol',640,624,19,C.cream,'#2a2233','center',5); }
  else if(D.type==='luces'){ const T=G.T, cr=IMG.gruta_crystal;
    for(let i=0;i<G.cols*G.rows;i++){ const px=G.x0+(i%G.cols)*T, py=G.y0+Math.floor(i/G.cols)*T, on=PZ.lit[i]; if(ok(IMG.puz_floor)) g.drawImage(IMG.puz_floor,px,py,T,T); g.fillStyle=on?'rgba(120,80,190,0.30)':'rgba(20,14,50,0.62)'; g.fillRect(px,py,T,T);
      if(ok(cr)){ g.save(); if(on){ g.shadowColor='#E7C6FF'; g.shadowBlur=22+Math.sin(gt*5+i)*6; } else { g.filter='grayscale(0.85) brightness(0.42)'; } const k=(PZ.spin&&PZ.spin.i===i)?1+PZ.spin.t*0.15:1; spr(cr,px+T/2,py+T-8,T*0.78*k); g.restore(); } }
    if(!PZ.won){ const i=PZ.sel, m=puzLitMask(i), pu=0.55+0.45*Math.abs(Math.sin(gt*4)); for(let k=0;k<G.cols*G.rows;k++) if((m>>k&1) && k!==i){ const x=G.x0+(k%G.cols)*T, y=G.y0+Math.floor(k/G.cols)*T; g.save(); g.globalAlpha=pu; g.setLineDash([10,7]); g.strokeStyle='#9AD8FF'; g.lineWidth=4; rr(x+5,y+5,T-10,T-10,10); g.stroke(); g.restore(); }
      const x=G.x0+(i%G.cols)*T, y=G.y0+Math.floor(i/G.cols)*T; puzGlow(x+2,y+2,T-4,T-4,'#FFD86B'); if(ok(IMG.puz_mano)) spr(IMG.puz_mano,x+T-22,y+34+Math.sin(gt*6)*4,50); }
    outlined('Al tocar un cristal (E) cambian él y sus vecinos de arriba, abajo y los lados: los del borde azul',640,612,18,C.cream,'#2a2233','center',5);
    outlined('El encendido se apaga y el apagado se enciende. Déjalos todos encendidos',640,638,18,'#FFE9A8','#2a2233','center',5); }
  else if(D.type==='minas'){ const T=G.T, left=PZ.nm-PZ.flag.filter(v=>v).length;
    for(let i=0;i<G.cols*G.rows;i++){ const px=G.x0+(i%G.cols)*T, py=G.y0+Math.floor(i/G.cols)*T, c=PZ.cell[i], num=/[0-9]/.test(c);
      if(num){ if(ok(IMG.puz_floor)) g.drawImage(IMG.puz_floor,px,py,T,T); outlined(c,px+T/2,py+T/2+2,T*0.46,['#BFF5C0','#9AD8FF','#FFE08A','#FFB37A','#FF8A8A'][Math.min(4,+c)],'#2a2233','center',6); }
      else { if(ok(IMG.puz_wall)) g.drawImage(IMG.puz_wall,px,py,T,T); if(PZ.flag[i]){ if(ok(IMG.c2_snake)){ g.save(); g.shadowColor='#FF8A8A'; g.shadowBlur=14; const sn=IMG.c2_snake, k=Math.min((T-14)/sn.naturalWidth,(T-14)/sn.naturalHeight); g.drawImage(sn,px+T/2-sn.naturalWidth*k/2,py+T/2-sn.naturalHeight*k/2,sn.naturalWidth*k,sn.naturalHeight*k); g.restore(); } else outlined('S',px+T/2,py+T/2,T*0.5,'#FF8A8A','#2a2233','center',6); } } }
    if(!PZ.won){ const i=PZ.sel, x=G.x0+(i%G.cols)*T, y=G.y0+Math.floor(i/G.cols)*T; puzGlow(x+2,y+2,T-4,T-4,'#FFD86B'); if(ok(IMG.puz_mano)) spr(IMG.puz_mano,x+T-20,y+30+Math.sin(gt*6)*4,46); }
    outlined('Serpientes por marcar: '+Math.max(0,left),1070,150,18,'#FFE9A8','#2a2233','center',5);
    outlined('Cada número dice cuántas serpientes tocan su losa, también en diagonal. Marca con E dónde se esconden',640,624,18,C.cream,'#2a2233','center',5); }
  else if(D.type==='estatuas'){ const T=G.T;
    for(let y=0;y<G.rows;y++) for(let x=0;x<G.cols;x++){ const im=PZ.wall.includes(x+','+y)?IMG.puz_wall:IMG.puz_floor; if(ok(im)) g.drawImage(im,G.x0+x*T,G.y0+y*T,T,T); }
    for(const p of PZ.pl){ const on=PZ.st.some(s=>s.x===p.x&&s.y===p.y), im=on?IMG.puz_plate_on:IMG.puz_plate; if(ok(im)) g.drawImage(im,G.x0+p.x*T+3,G.y0+p.y*T+5,T-6,T-10); }
    const things=PZ.st.map(s=>({o:s,k:'s'})).concat([{o:PZ.n,k:'n'}]).sort((a,b)=>a.o.ay-b.o.ay);
    for(const th of things){ const px=G.x0+th.o.ax*T+T/2, py=G.y0+th.o.ay*T+T-6; if(th.k==='s') spr(IMG.puz_statue,px,py,T*1.35); else spr(IMG.nilo_idle,px,py,T*1.05,th.o.face<0); }
    outlined('Empuja cada zorro de piedra hasta una losa del sol',640,624,19,C.cream,'#2a2233','center',5); }
  else { const T=G.T, n=G.cols;
    puzR().clues.forEach((c,i)=>outlined(c,640,160+i*30,19,'#FFF6DE','#2a2233','center',5));
    for(let i=0;i<n;i++){ const cx=G.x0+i*T+T/2, by=G.y0+215, lift=(PZ.hold===i)?-22+Math.sin(gt*8)*3:0; if(ok(IMG.puz_pedestal)) spr(IMG.puz_pedestal,cx,by,150);
      const im=IMG['puz_'+PZ.ord[i]]; if(ok(im)){ if(PZ.won>0 || PZ.hold===i){ g.save(); g.shadowColor=PZ.won>0?'#8DE08A':'#FFD86B'; g.shadowBlur=24; spr(im,cx,by-112+lift,92); g.restore(); } else spr(im,cx,by-112+lift,92); }
      text(PUZ_NAME[PZ.ord[i]],cx,by+18,17,'#FFE9A8','center',FONT_T); }
    if(!PZ.won){ const cx=G.x0+PZ.sel*T+T/2; if(ok(IMG.puz_mano)) spr(IMG.puz_mano,cx,G.y0-8+Math.sin(gt*6)*5,58); }
    outlined(PZ.hold<0?'Elige un medallón con E y después el sitio donde va':'Ahora elige con qué medallón lo cambias',640,624,19,C.cream,'#2a2233','center',5); }
  if(PZ.base.rounds) outlined('Nivel '+((PZ.rd||0)+1)+' de '+PZ.base.rounds.length,196,134,18,'#FFF6DE','#2a2233','center',5);
  if(PZ.next>0){ PZ.next-=1/60; g.globalAlpha=clamp(PZ.next*2,0,1); g.fillStyle='rgba(18,15,51,0.5)'; g.fillRect(0,268,W,64); outlined('¡Nivel superado! Vamos con el siguiente.',640,300,30,'#8DE08A','#17181f','center',7); g.globalAlpha=1; }
  if(PZ.max){ const left=PZ.max-PZ.moves; outlined('Movimientos: '+PZ.moves+' de '+PZ.max,196,108,20,left<=2?'#FF9A8A':'#FFE9A8','#2a2233','center',6); }
  if(PZ.fail>0){ const k=clamp(PZ.fail*3,0,1); g.fillStyle=`rgba(18,15,51,${0.6*k})`; g.fillRect(0,250,W,200); outlined('Sin movimientos',640,322,50*k,'#FF9A8A','#17181f','center',9); outlined('Esta vez no ha salido. Vuelve a entrar por la puerta para intentarlo otra vez.',640,380,21,C.cream,'#17181f','center',6); if(PZ.fail>0.8) outlined('Pulsa E para salir',640,424,18,'#FFE9A8','#17181f','center',5); }
  if(PZ.won>0){ const k=clamp(PZ.won*3,0,1); g.fillStyle=`rgba(18,15,51,${0.55*k})`; g.fillRect(0,250,W,200); outlined('¡Enigma resuelto!',640,320,52*k,'#8DE08A','#17181f','center',9); outlined(PZ.first?'+'+PUZ_GEMS+' gemas para la forja':'Ya lo tenías resuelto: esta vez era por gusto',640,380,24,C.cream,'#17181f','center',6); if(puzR().why && PZ.won>0.5) outlined(puzR().why,640,474,18,'#FFF6DE','#17181f','center',5); if(PZ.won>0.8) outlined('Pulsa E para seguir',640,424,18,'#FFE9A8','#17181f','center',5); } }
function updatePuzDoor(){ const d=L&&L.puzDoor; if(!d) return; d.near=Math.abs(P.x+P.w/2-d.x)<(P.swim?80:56) && (P.swim ? (P.y+P.h>d.gy-190 && P.y<d.gy+10) : (Math.abs((P.y+P.h)-d.gy)<30 && P.onGround)); if(d.near && pressed.act && scene==='play' && !(run&&run.timed)){ pressed.act=false; openPuzzle(L.world); } }   // con reloj la puerta está cerrada
function drawPuzDoor(){ const d=L&&L.puzDoor; if(!d) return; const x=d.x-cam.x, y=d.gy-cam.y; if(x<-200||x>W+200) return; const done=puzDone(L.world);
  spr(done?IMG.puz_door_open:IMG.puz_door,x,y+4,168); if(d.near) hint(x,y-190,(run&&run.timed)?'Cerrada mientras corre el reloj':(done?'Tecla E: repetir el enigma':'Tecla E: Puerta del Enigma')); }
{ const sl=startLevel, uw=updateWorld, deb=drawExtrasBack;
  startLevel=function(id){ sl(id); placePuzDoor(); };
  updateWorld=function(dt){ uw(dt); updatePuzDoor(); };
  drawExtrasBack=function(){ deb(); drawPuzDoor(); }; }
