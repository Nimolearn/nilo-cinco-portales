"use strict";
// ============================================================
//  PUZLES: una Puerta del Enigma en cada mundo (tecla E).
//   · cuadro   : recomponer un cuadro girando sus piezas (Bosque) o cambiándolas de sitio (Cumbre)
//   · estatuas : empujar las estatuas hasta las losas del sol (Volcán, Gruta)
//   · medallas : colocar los medallones en su pedestal siguiendo el acertijo (Lago, Castillo)
//  Flechas mueven, E actúa, R reinicia, ESC sale. También con ratón o dedo.
//  La primera vez que se resuelve da PUZ_GEMS gemas. Se guarda en save.puz[mundo].
// ============================================================
loadImgs(['puz_door','puz_door_open','puz_statue','puz_plate','puz_plate_on','puz_floor','puz_wall','puz_sol','puz_luna','puz_estrella','puz_llama','puz_pedestal','puz_mano','puz_tubo_i','puz_tubo_l']);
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
  gruta:   {type:'tubos', x:2885, gy:600, title:'Las tuberías de la mina', rounds:[{cols:4,rows:3,extra:1,mix:3},{cols:5,rows:4,extra:3,mix:5},{cols:6,rows:4,extra:5,mix:8}],
            why:'Cada tubo solo tiene dos bocas: si una mira a la roca, la luz no pasa.'},
  castillo:{type:'eco', x:4885, gy:240, title:'El eco de los cristales', rounds:[{cols:2,rows:2,len:4},{cols:3,rows:2,len:5},{cols:3,rows:3,len:6}],
            help:'Mira el orden en que se encienden los cristales y repítelo igual',
            why:'La memoria se entrena: repetir el orden en voz baja ayuda a no perderse.'}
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
function openPuzzle(w){ const D=PUZ[w]; if(!D) return; PZ={w,D,base:D,rd:0,t:0,won:0,sel:0,moves:0,msg:null}; puzSetRound(); puzReset(); scene='puzzle'; if(D.type==='eco') Sfx.quiet(); else Sfx.music('puzzle'); Sfx.play('portal'); }   /* en el eco no hay música de fondo: solo se oyen las notas */
function puzR(){ return PZ.D; }
function puzReset(){ puzReset0(); PZ.fail=0; { const mn=puzMin(); PZ.max=mn+(PUZ[PZ.w].type==='tubos'?Math.max(6,Math.ceil(mn*0.6)):4); }   /* las tuberías dan más margen: cada giro de más cuesta varios para deshacerlo */ if(PUZ[PZ.w].type==='rueda'){ PZ.best=PZ.max-2; PZ.max=0; } /* la rueda no tiene límite: se prueba sin perder */ }
function puzReset0(){ const D=PZ.D; PZ.moves=0; PZ.sel=0; PZ.hold=-1;
  if(D.type==='cuadro'){ const n=D.cols*D.rows; if(!PZ.pic) PZ.pic=puzPicture(PZ.w,D.cols,D.rows); PZ.rot=[]; PZ.ord=[];
    for(let i=0;i<n;i++){ PZ.rot.push(0); PZ.ord.push(i); }
    if(D.mode==='mixto'){ do{ puzShuffle(PZ.ord); }while(PZ.ord.filter((v,i)=>v===i).length>1); do{ for(let i=0;i<n;i++) PZ.rot[i]=Math.random()<0.55?1+Math.floor(Math.random()*3):0; }while(PZ.rot.filter(r=>r).length<Math.floor(n/2)); }
    else if(D.mode==='giro'){ do{ for(let i=0;i<n;i++) PZ.rot[i]=Math.floor(Math.random()*4); }while(PZ.rot.filter(r=>r).length<n-2); }
    else { do{ puzShuffle(PZ.ord); }while(PZ.ord.filter((v,i)=>v===i).length>1); } }
  else if(D.type==='estatuas'||D.type==='hielo'){ PZ.gw=D.map[0].length; PZ.gh=D.map.length; PZ.st=[]; PZ.pl=[]; PZ.wall=[];
    D.map.forEach((row,y)=>[...row].forEach((ch,x)=>{ if(ch==='#') PZ.wall.push(x+','+y); if(ch==='o'||ch==='*') PZ.pl.push({x,y}); if(ch==='S'||ch==='*') PZ.st.push({x,y,ax:x,ay:y}); if(ch==='N') PZ.n={x,y,ax:x,ay:y,face:1}; if(ch==='X') PZ.goal={x,y}; })); }
  else if(D.type==='tubos'){ puzTubosNew(D); }
  else if(D.type==='eco'){ PZ.gw=D.cols; PZ.gh=D.rows; const n=D.cols*D.rows; PZ.seq=[]; for(let k=0;k<D.len;k++){ let v; do{ v=Math.floor(Math.random()*n); }while(k>0 && v===PZ.seq[k-1]); PZ.seq.push(v); } PZ.inp=0; PZ.showT=(PZ.rd||0)>0?-2.4:-0.8; PZ.flash=null; }
  else if(D.type==='luces'){ PZ.gw=D.map[0].length; PZ.gh=D.map.length; PZ.lit=[...D.map.join('')].map(ch=>ch==='o'?1:0); }
  else if(D.type==='minas'){ PZ.gw=D.map[0].length; PZ.gh=D.map.length; PZ.cell=[...D.map.join('')]; PZ.flag=PZ.cell.map(()=>0); PZ.nm=PZ.cell.filter(c=>c==='*').length; }
  else if(D.type==='rueda'){ ruedaReset(D); }
  else { PZ.ord=D.set.slice(); do{ puzShuffle(PZ.ord); }while(PZ.ord.some((v,i)=>v===puzR().sol[i])); } }
function puzLitMask(i){ const w=PZ.gw, h=PZ.gh, x=i%w, y=Math.floor(i/w); let m=1<<i; if(x>0) m|=1<<(i-1); if(x<w-1) m|=1<<(i+1); if(y>0) m|=1<<(i-w); if(y<h-1) m|=1<<(i+w); return m; }
function puzMinLuces(){ const n=PZ.gw*PZ.gh, full=(1<<n)-1; let st=0; PZ.lit.forEach((v,i)=>{ if(v) st|=1<<i; }); const need=st^full, masks=[]; for(let i=0;i<n;i++) masks.push(puzLitMask(i)); let best=n;
  for(let m=0;m<(1<<n);m++){ let c=0, t=0; for(let i=0;i<n;i++) if(m>>i&1){ c++; if(c>=best) break; t^=masks[i]; } if(c<best && t===need) best=c; } return best; }
// Movimientos: cada puzle deja los mínimos necesarios más cuatro (las tuberías, más de seis). Si se acaban, no se ha conseguido.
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
// Tuberías: 0 arriba, 1 derecha, 2 abajo, 3 izquierda. Recta 'I' une r y r+2; codo 'L' une r y r+1.
const TUB_D=[[0,-1],[1,0],[0,1],[-1,0]];
function tubEnds(c){ return c.k==='I'?[c.r%2,(c.r%2+2)%4]:[c.r%4,(c.r+1)%4]; }
function puzTubosNew(D){ const W2=D.cols, H2=D.rows; PZ.gw=W2; PZ.gh=H2; let path=null;
  for(let tries=0;tries<400 && !path;tries++){ const sr=Math.floor(Math.random()*H2), er=Math.floor(Math.random()*H2), seen=new Set(), st=[[0,sr]]; seen.add('0,'+sr); let guard=0;
    const go=(x,y)=>{ if(guard++>4000) return false; if(x===W2-1 && y===er && st.length>=W2+D.extra) return true; const ds=puzShuffle([0,1,2,3]); for(const d of ds){ const nx=x+TUB_D[d][0], ny=y+TUB_D[d][1]; if(nx<0||ny<0||nx>=W2||ny>=H2||seen.has(nx+','+ny)) continue; seen.add(nx+','+ny); st.push([nx,ny]); if(go(nx,ny)) return true; st.pop(); seen.delete(nx+','+ny); } return false; };
    if(go(0,sr)){ path=st.slice(); PZ.sr=sr; PZ.er=er; } }
  PZ.tub=[]; for(let i=0;i<W2*H2;i++) PZ.tub.push({k:Math.random()<0.5?'I':'L',r:Math.floor(Math.random()*4),need:-1});
  const mixSet=new Set(puzShuffle(path.map((c,n)=>n)).slice(0,D.mix||path.length));
  let min=0; path.forEach((c,n)=>{ const mix=mixSet.has(n); const pv=n?path[n-1]:[-1,c[1]], nx=n<path.length-1?path[n+1]:[W2,c[1]]; const din=TUB_D.findIndex(d=>d[0]===pv[0]-c[0]&&d[1]===pv[1]-c[1]), dout=TUB_D.findIndex(d=>d[0]===nx[0]-c[0]&&d[1]===nx[1]-c[1]); const t=PZ.tub[c[1]*W2+c[0]];
    if((din+2)%4===dout){ t.k='I'; t.need=din%2; t.r=mix?(t.need+1)%2:t.need; if(mix) min+=1; } else { t.k='L'; t.need=((din+1)%4===dout)?din:dout; const off=mix?1+Math.floor(Math.random()*2):0; t.r=(t.need+4-off)%4; min+=off; } });
  PZ.tmin=min; PZ.ballT=0; PZ.flow=[]; }
function puzTubosFlow(){ const W2=PZ.gw, H2=PZ.gh, out=[]; let x=0, y=PZ.sr, from=3; PZ.linked=false;
  for(let n=0;n<W2*H2+2;n++){ if(x===W2 && y===PZ.er){ PZ.linked=true; break; } if(x<0||y<0||x>=W2||y>=H2) break; const c=PZ.tub[y*W2+x], e=tubEnds(c); if(!e.includes(from)) break; out.push(y*W2+x); const to=e[0]===from?e[1]:e[0]; x+=TUB_D[to][0]; y+=TUB_D[to][1]; from=(to+2)%4; }
  PZ.flow=out; return out; }
function puzMin(){ const D=PZ.D;
  if(D.type==='rueda') return ruedaMin(D,PZ.ru);
  if(D.type==='tubos') return PZ.tmin;
  if(D.type==='eco') return PZ.seq.length;
  if(D.type==='luces') return puzMinLuces();
  if(D.type==='minas') return PZ.nm;
  if(D.type==='hielo') return puzMinIce();
  if(D.type==='cuadro') return (D.mode==='giro'?0:puzCycles(PZ.ord,PZ.ord.map((v,i)=>i))) + PZ.rot.reduce((a,r)=>a+(4-r)%4,0);
  if(D.type==='estatuas') return puzMinSoko();
  return puzCycles(PZ.ord,puzR().sol); }
function puzSolved(){ const D=PZ.D;
  if(D.type==='rueda') return PZ.ru.win && !PZ.ru.busy;
  if(D.type==='tubos') return PZ.linked && PZ.ballT>=PZ.flow.length+1;
  if(D.type==='eco') return PZ.inp>=PZ.seq.length;
  if(D.type==='luces') return PZ.lit.every(v=>v);
  if(D.type==='minas') return PZ.cell.every((c,i)=>(c==='*')===!!PZ.flag[i]);
  if(D.type==='hielo') return PZ.n.x===PZ.goal.x && PZ.n.y===PZ.goal.y && Math.abs(PZ.n.ax-PZ.n.x)+Math.abs(PZ.n.ay-PZ.n.y)<0.05;
  if(D.type==='cuadro') return PZ.rot.every(r=>r%4===0) && PZ.ord.every((v,i)=>v===i);
  if(D.type==='estatuas') return PZ.pl.every(p=>PZ.st.some(s=>s.x===p.x&&s.y===p.y));
  return PZ.ord.every((v,i)=>v===puzR().sol[i]); }
function puzWin(){ PZ.won=0.001; Sfx.play('win'); const first=!puzDone(PZ.w); if(first){ (save.puz||(save.puz={}))[PZ.w]=1; save.wallet=(save.wallet||0)+PUZ_GEMS; persist(); } PZ.first=first; }
// rejilla de cada tipo, en pantalla
function puzGrid(){ const D=PZ.D; if(D.type==='rueda') return {T:1,x0:0,y0:0,cols:1,rows:1}; if(D.type==='cuadro'){ const T=D.cols<=2?180:(D.cols===3?(D.rows===2?160:140):132); return {T,x0:640-D.cols*T/2,y0:372-D.rows*T/2,cols:D.cols,rows:D.rows}; }
  if(D.type==='estatuas'||D.type==='hielo'||D.type==='luces'||D.type==='minas'||D.type==='eco'||D.type==='tubos'){ const T=Math.min((D.type==='luces'||D.type==='eco')?130:84,Math.floor(430/PZ.gh)); return {T,x0:640-PZ.gw*T/2,y0:372-PZ.gh*T/2,cols:PZ.gw,rows:PZ.gh}; }
  const n=D.set.length, T=150; return {T,x0:640-n*T/2,y0:372,cols:n,rows:1}; }
function puzMoveNilo(dx,dy){ const n=PZ.n, tx=n.x+dx, ty=n.y+dy; if(dx) n.face=dx; if(PZ.wall.includes(tx+','+ty)) return false;
  const s=PZ.st.find(s=>s.x===tx&&s.y===ty);
  if(s){ const bx=tx+dx, by=ty+dy; if(PZ.wall.includes(bx+','+by) || PZ.st.some(o=>o.x===bx&&o.y===by)){ Sfx.play('ko'); return false; } s.x=bx; s.y=by; Sfx.play('stone'); if(PZ.pl.some(p=>p.x===bx&&p.y===by)) Sfx.play('check'); }
  n.x=tx; n.y=ty; PZ.moves++; return true; }
function puzAct(i){ const D=PZ.D;
  if(D.type==='tubos'){ if(PZ.linked) return; const c=PZ.tub[i]; c.r=(c.r+1)%4; PZ.spin={i,t:1}; PZ.moves++; Sfx.play('select'); puzTubosFlow(); if(PZ.linked) Sfx.play('power'); return; }
  if(D.type==='eco'){ PZ.moves++; if(i===PZ.seq[PZ.inp]){ PZ.inp++; PZ.flash={i,t:0.35,ok:true}; ecoNote(i); } else { ecoNote(i); PZ.inp=0; PZ.moves=0; PZ.flash={i,t:0.5,ok:false}; PZ.showT=-0.9; Sfx.play('ko'); PZ.msg='Ese no era. Mira otra vez el orden'; } return; }   /* fallar no gasta intentos: se repite el orden */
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
  if(D.type==='tubos'){ puzTubosFlow(); if(PZ.linked){ PZ.ballT+=dt*7; } else PZ.ballT=0; }
  if(D.type==='eco'){ if(PZ.flash){ PZ.flash.t-=dt; if(PZ.flash.t<=0) PZ.flash=null; } if(PZ.showT!=null){ const k0=Math.floor(PZ.showT/0.7); PZ.showT+=dt; const k1=Math.floor(PZ.showT/0.7); if(k1!==k0 && k1>=0 && k1<PZ.seq.length) ecoNote(PZ.seq[k1]); if(PZ.showT>=PZ.seq.length*0.7+0.2){ PZ.showT=null; PZ.msg=null; } click=null; return; } }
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
  else if(D.type==='rueda'){ ruedaInput(dt); }
  else { const n=G.cols*G.rows; let s=PZ.sel; if(pressed.left && s%G.cols>0) s--; if(pressed.right && s%G.cols<G.cols-1) s++; if(pressed.up && s>=G.cols) s-=G.cols; if(pressed.down && s<n-G.cols) s+=G.cols; if(s!==PZ.sel){ PZ.sel=s; Sfx.play('select'); }
    if(pressed.act||pressed.jump) puzAct(PZ.sel);
    if(click){ const hh=D.type==='medallas'?G.T+80:G.T, yy=D.type==='medallas'?G.y0-90:G.y0; const cx=Math.floor((click.x-G.x0)/G.T), cy=Math.floor((click.y-yy)/hh); if(cx>=0&&cx<G.cols&&cy>=0&&cy<G.rows){ PZ.sel=cy*G.cols+cx; puzAct(PZ.sel); } } }
  if(puzSolved()){ if(D.rounds && (PZ.rd||0)<D.rounds.length-1){ PZ.rd=(PZ.rd||0)+1; PZ.next=2.4; Sfx.play('power'); puzSetRound(); puzReset(); } else puzWin(); }
  else if(PZ.max && PZ.moves>=PZ.max && !PZ.fail && !(D.type==='tubos' && PZ.linked) && !(D.type==='rueda' && PZ.ru.busy) && !(D.type==='hielo' && Math.abs(PZ.n.ax-PZ.n.x)+Math.abs(PZ.n.ay-PZ.n.y)>0.05)){ PZ.fail=0.001; PZ.hold=-1; Sfx.play('ko'); } }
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
    outlined(D.help+'  ·  '+(isTouch?'OK':'E'),640,624,19,C.cream,'#2a2233','center',5); }
  else if(D.type==='hielo'){ const T=G.T, wi=IMG.cumbre_block, n=PZ.n;
    for(let y=0;y<G.rows;y++) for(let x=0;x<G.cols;x++){ const px=G.x0+x*T, py=G.y0+y*T, q=ok(wi)?Math.min(wi.naturalWidth,wi.naturalHeight):0; if(q) g.drawImage(wi,0,0,q,q,px,py,T,T); else if(ok(IMG.puz_floor)) g.drawImage(IMG.puz_floor,px,py,T,T);
      if(PZ.wall.includes(x+','+y) && ok(IMG.puz_wall)){ g.drawImage(IMG.puz_wall,px,py,T,T); g.fillStyle='rgba(120,170,230,0.28)'; g.fillRect(px,py,T,T); } }
    { const im=IMG.puz_plate_on, p=PZ.goal, pu=1+Math.sin(gt*4)*0.05; if(ok(im)) g.drawImage(im,G.x0+p.x*T+T/2-(T-6)*pu/2,G.y0+p.y*T+T/2-(T-10)*pu/2,(T-6)*pu,(T-10)*pu); }
    const mv=Math.abs(n.ax-n.x)+Math.abs(n.ay-n.y)>0.05; spr(mv&&ok(IMG.nilo_roll)?IMG.nilo_roll:IMG.nilo_idle,G.x0+n.ax*T+T/2,G.y0+n.ay*T+T-6,T*(mv?0.8:1.05),n.face<0);
    outlined('Nilo resbala hasta chocar. Llévalo a parar justo sobre la losa del sol',640,624,19,C.cream,'#2a2233','center',5); }
  else if(D.type==='tubos'){ const T=G.T, flow=PZ.flow||[], pI=IMG.puz_tubo_i, pL=IMG.puz_tubo_l;
    const pipe=(cx,cy,k,r,lit,ang)=>{ g.save(); g.translate(cx,cy); g.rotate((ang!=null?ang:r)*Math.PI/2); const im=k==='I'?pI:pL; if(lit){ g.shadowColor='#9AE6FF'; g.shadowBlur=18; }
      if(ok(im)){ if(!lit) g.filter='brightness(0.8) saturate(0.7)'; g.drawImage(im,-T/2,-T/2,T,T); }
      else { g.lineCap='butt'; g.lineJoin='round'; const path=()=>{ g.beginPath(); if(k==='I'){ g.moveTo(0,-T/2); g.lineTo(0,T/2); } else { g.moveTo(0,-T/2); g.quadraticCurveTo(0,0,T/2,0); } }; path(); g.strokeStyle='#17122a'; g.lineWidth=T*0.42; g.stroke(); path(); g.strokeStyle=lit?'#6FD3F5':'#7d7896'; g.lineWidth=T*0.30; g.stroke(); path(); g.strokeStyle=lit?'#D8F6FF':'#b9b4cf'; g.lineWidth=T*0.08; g.stroke(); }
      g.restore(); };
    for(let i=0;i<G.cols*G.rows;i++){ const px=G.x0+(i%G.cols)*T, py=G.y0+Math.floor(i/G.cols)*T, c=PZ.tub[i]; if(ok(IMG.puz_floor)) g.drawImage(IMG.puz_floor,px,py,T,T); g.fillStyle='rgba(30,20,70,0.45)'; g.fillRect(px,py,T,T); const sp=(PZ.spin&&PZ.spin.i===i)?c.r-PZ.spin.t:null; pipe(px+T/2,py+T/2,c.k,c.r,flow.includes(i),sp); }
    { const sy=G.y0+PZ.sr*T+T/2, ey=G.y0+PZ.er*T+T/2; pipe(G.x0-T/2,sy,'I',1,true); pipe(G.x0+G.cols*T+T/2,ey,'I',1,PZ.linked); if(ok(IMG.chispa)) spr(IMG.chispa,G.x0-T-6,sy+22,44); if(ok(IMG.gruta_crystal)){ g.save(); if(PZ.linked){ g.shadowColor='#E7C6FF'; g.shadowBlur=26; } else g.filter='brightness(0.45)'; spr(IMG.gruta_crystal,G.x0+G.cols*T+T+34,ey+34,78); g.restore(); }
      outlined('Entrada',G.x0-T/2,sy-T/2-6,15,'#9AE6FF','#2a2233','center',4); outlined('Salida',G.x0+G.cols*T+T/2,ey-T/2-6,15,'#E7C6FF','#2a2233','center',4); }
    if(PZ.linked){ const n=flow.length, t=Math.min(PZ.ballT,n+0.99), k=Math.floor(t), f=t-k, pos=(q)=>{ if(q<0) return [G.x0-T/2,G.y0+PZ.sr*T+T/2]; if(q>=n) return [G.x0+G.cols*T+T/2,G.y0+PZ.er*T+T/2]; const i=flow[q]; return [G.x0+(i%G.cols)*T+T/2,G.y0+Math.floor(i/G.cols)*T+T/2]; }, a=pos(k-1), b=pos(k), bx=a[0]+(b[0]-a[0])*f, by=a[1]+(b[1]-a[1])*f; const gl=g.createRadialGradient(bx,by,2,bx,by,26); gl.addColorStop(0,'#FFFFFF'); gl.addColorStop(0.4,'#9AE6FF'); gl.addColorStop(1,'#9AE6FF00'); g.fillStyle=gl; g.fillRect(bx-28,by-28,56,56); }
    else if(!PZ.won){ const i=PZ.sel, x=G.x0+(i%G.cols)*T, y=G.y0+Math.floor(i/G.cols)*T; puzGlow(x+2,y+2,T-4,T-4,'#FFD86B'); if(ok(IMG.puz_mano)) spr(IMG.puz_mano,x+T-20,y+30+Math.sin(gt*6)*4,46); }
    outlined('Gira cada tubo con E hasta unir la entrada con la salida: la luz azul te dice hasta dónde llega',640,624,18,C.cream,'#2a2233','center',5); }
  else if(D.type==='eco'){ const T=G.T, cr=IMG.gruta_crystal, showing=PZ.showT!=null, k=showing?Math.floor(PZ.showT/0.7):-1, litI=(showing && k>=0 && k<PZ.seq.length && (PZ.showT-k*0.7)<0.5)?PZ.seq[k]:-1;
    for(let i=0;i<G.cols*G.rows;i++){ const px=G.x0+(i%G.cols)*T, py=G.y0+Math.floor(i/G.cols)*T, fl=PZ.flash&&PZ.flash.i===i, on=litI===i || (fl&&PZ.flash.ok) || PZ.won>0; if(ok(IMG.puz_floor)) g.drawImage(IMG.puz_floor,px,py,T,T); g.fillStyle=(fl&&!PZ.flash.ok)?'rgba(190,40,40,0.55)':(on?'rgba(120,80,190,0.25)':'rgba(20,14,50,0.62)'); g.fillRect(px,py,T,T);
      if(ok(cr)){ g.save(); const hue=i*58; if(on){ g.filter='hue-rotate('+hue+'deg)'; g.shadowColor='#F3E0FF'; g.shadowBlur=30; } else g.filter='hue-rotate('+hue+'deg) brightness(0.62) saturate(0.8)'; spr(cr,px+T/2,py+T-10,T*0.78*(on?1.1:1)); g.restore(); }
      /* cada cristal lleva su nota escrita, y suelta una ♪ cuando suena */
      { const nm=ECO_NOTAS[i%ECO_NOTAS.length]; drawPlank(px+T/2-34,py+6,68,30); outlined('♪ '+nm,px+T/2,py+22,16,on?'#FFE066':'#FFF6DE','#3B2416','center',4);
        if(on){ const u=(gt*1.6)%1; g.globalAlpha=1-u; outlined('♪',px+T-26+Math.sin(u*6)*8,py+44-u*46,30,'#FFE066','#3B2416','center',5); g.globalAlpha=1; } } }
    if(!PZ.won && !showing){ const i=PZ.sel, x=G.x0+(i%G.cols)*T, y=G.y0+Math.floor(i/G.cols)*T; puzGlow(x+2,y+2,T-4,T-4,'#FFD86B'); if(ok(IMG.puz_mano)) spr(IMG.puz_mano,x+T-24,y+36+Math.sin(gt*6)*4,52); }
    outlined(showing?(PZ.msg||'Mira bien en qué orden se encienden los cristales...'):'Ahora tócalos tú en el mismo orden (E)  ·  llevas '+PZ.inp+' de '+PZ.seq.length,640,624,20,showing?'#FFE9A8':C.cream,'#2a2233','center',5); }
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
  else if(D.type==='rueda'){ ruedaDraw(); }
  else { const T=G.T, n=G.cols;
    puzR().clues.forEach((c,i)=>outlined(c,640,160+i*30,19,'#FFF6DE','#2a2233','center',5));
    for(let i=0;i<n;i++){ const cx=G.x0+i*T+T/2, by=G.y0+215, lift=(PZ.hold===i)?-22+Math.sin(gt*8)*3:0; if(ok(IMG.puz_pedestal)) spr(IMG.puz_pedestal,cx,by,150);
      const im=IMG['puz_'+PZ.ord[i]]; if(ok(im)){ if(PZ.won>0 || PZ.hold===i){ g.save(); g.shadowColor=PZ.won>0?'#8DE08A':'#FFD86B'; g.shadowBlur=24; spr(im,cx,by-112+lift,92); g.restore(); } else spr(im,cx,by-112+lift,92); }
      text(PUZ_NAME[PZ.ord[i]],cx,by+18,17,'#FFE9A8','center',FONT_T); }
    if(!PZ.won){ const cx=G.x0+PZ.sel*T+T/2; if(ok(IMG.puz_mano)) spr(IMG.puz_mano,cx,G.y0-8+Math.sin(gt*6)*5,58); }
    outlined(PZ.hold<0?'Elige un medallón con E y después el sitio donde va':'Ahora elige con qué medallón lo cambias',640,624,19,C.cream,'#2a2233','center',5); }
  if(PZ.base.rounds) outlined('Nivel '+((PZ.rd||0)+1)+' de '+PZ.base.rounds.length,196,134,18,'#FFF6DE','#2a2233','center',5);
  if(PZ.next>0){ PZ.next-=1/60; g.globalAlpha=clamp(PZ.next*2,0,1); g.fillStyle='rgba(18,15,51,0.5)'; g.fillRect(0,268,W,64); outlined('¡Nivel superado! Vamos con el siguiente.',640,300,30,'#8DE08A','#17181f','center',7); g.globalAlpha=1; }
  if(!PZ.max && PZ.best) outlined('Movimientos: '+PZ.moves+'  ·  se puede en '+PZ.best,196,108,18,'#FFE9A8','#2a2233','center',6);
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

/* cada cristal del eco tiene su nota (escala pentatónica) */
const ECO_NOTAS=['Do','Re','Mi','Sol','La','Do+','Re+','Mi+','Sol+'];
function ecoNote(i){ const N=[262,294,330,392,440,523,587,659,784], f=N[i%N.length]; Sfx.unlock(); Sfx.tone(f,0.55,'triangle',0.42,0,0,null,true); Sfx.tone(f*2,0.4,'sine',0.14,0,0,null,true); }   /* nota limpia y larga; suena aunque los efectos estén apagados, porque el puzle va de oír */
