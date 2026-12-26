// Мерцания: две формы Мерцая, силуэты, отражения, свет и физический туман.
'use strict';
(function () {
  const ID = GHOST_PLANET.id, D = DeepGames, C = '#b8fff0', V = '#d8baff', GOLD = '#fff3a0', PINK = '#ff9ad5';
  const game = (key, mode, title, def) => D.game(key, ID, mode, title, def, (ctx, t) => icon(ctx, key, t));
  function ghost(ctx, x, y, s, t, solid, happy) { D.character(ctx, ID, x, y, s, t, { solid: solid !== false, happy, glow: true }); }
  function formButton(ctx, sc, t) {
    const x = 145, y = 585; Art.ell(ctx, x, y, 58, 58, sc.solid ? '#fff3a0' : '#615b94'); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    if (sc.solid) Art.heart(ctx, x, y, 28, '#ff9ad5'); else { Art.roundStar(ctx, x, y, 29, C, '#ffffff'); ctx.save(); ctx.globalAlpha = 0.45; Art.ell(ctx, x, y, 43, 43, C); ctx.restore(); }
    D.knob(ctx, x, y, sc.solid ? GOLD : C, t, 65);
  }
  function icon(ctx, key, t) {
    if (key === 'ghostwisps') { ghost(ctx, -12, 30, 0.19, t, false); D.path(ctx, [[5,-25],[30,-25]], C, 7, [4,5]); Art.roundStar(ctx, 28, -23, 10, GOLD, '#fff'); }
    else if (key === 'ghostkeys') { ctx.save(); ctx.setLineDash([5,5]); Art.ell(ctx, 0, 0, 32, 38); ctx.strokeStyle = C; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); for (const x of [-22,22]) Art.ell(ctx, x, 0, 8, 8, GOLD); }
    else if (key === 'ghostpath') { Art.rr(ctx, -33, -18, 38, 36, 8); ctx.fillStyle = C; ctx.fill(); D.path(ctx, [[3,0],[29,0]], GOLD, 8); Art.ell(ctx, 20, 0, 9, 9, GOLD); }
    else if (key === 'ghostforms') { ghost(ctx, -22, 28, 0.16, t, true); ghost(ctx, 27, 28, 0.16, t, false); D.path(ctx, [[-5,-10],[12,-10]], V, 5, [3,4]); }
    else if (key === 'ghostlights') { D.path(ctx, [[-35,-25],[0,10],[34,-25]], GOLD, 6); D.path(ctx, [[-10,-15],[18,20]], C, 8); Art.roundStar(ctx, 34, -25, 9, GOLD, '#fff'); }
    else if (key === 'ghostdoors') { D.cloud(ctx, 0, 0, 0.42, '#ddd5ef'); Art.roundStar(ctx, 0, 0, 13, GOLD, '#fff'); }
    else { Art.ell(ctx, 0, 0, 21, 21, GOLD); for (let i=0;i<6;i++){const a=i*Math.PI/3; D.path(ctx, [[Math.cos(a)*27,Math.sin(a)*27],[Math.cos(a)*39,Math.sin(a)*39]], GOLD, 7);} }
  }

  game('ghostwisps', 'ghostPhaseRun', 'Свет сквозь стены', {
    init() { this.pos = [165, 390]; this.solid = false; this.drag = false; this.blocked = false; this.walls = [{x:390,y:245,w:34,h:355},{x:720,y:105,w:34,h:345},{x:970,y:300,w:34,h:290}]; this.wisps = [[510,195],[835,505],[1110,205]].map((q,i)=>({x:q[0],y:q[1],done:false,i})); },
    down(x,y) { if (D.dist(x,y,145,585)<75) { this.solid=!this.solid; Sound.pop(this.solid?1.25:0.8); return; } if (D.dist(x,y,this.pos[0],this.pos[1])<100) this.drag=true; },
    move(x,y) {
      if (!this.drag) return; const nx=D.clamp(x,80,1200), ny=D.clamp(y,135,600); this.blocked=false;
      if (this.solid && this.walls.some(w=>nx>w.x-42&&nx<w.x+w.w+42&&ny>w.y-45&&ny<w.y+w.h+45)) { this.blocked=true; Sound.boing(); return; }
      this.pos=[nx,ny];
      for (const w of this.wisps) if (!w.done && this.solid && D.dist(nx,ny,w.x,w.y)<68) { w.done=true; this.score++; D.pop(w.x,w.y,GOLD,18); if(this.score===3)this.win('Все огоньки свободны!'); }
    },
    up() { this.drag=false; },
    render(ctx,t) {
      D.header(ctx,this,this.score/3); formButton(ctx,this,t);
      for(const w of this.walls){ Art.rr(ctx,w.x,w.y,w.w,w.h,15);ctx.fillStyle='rgba(80,79,130,0.78)';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=C;ctx.stroke();for(let y=w.y+25;y<w.y+w.h;y+=55)Art.roundStar(ctx,w.x+w.w/2,y,8,V,'#fff'); }
      for(const w of this.wisps)if(!w.done)D.flame(ctx,w.x,w.y,25,GOLD,t,true);
      ghost(ctx,this.pos[0],this.pos[1],0.43,t,this.solid,this.won);
      if(this.blocked){ctx.beginPath();ctx.arc(this.pos[0],this.pos[1],75+Math.sin(t*8)*5,0,Math.PI*2);ctx.lineWidth=7;ctx.strokeStyle=PINK;ctx.stroke();}
      if(!this.score&&!this.drag)D.hand(ctx,this.pos,this.wisps[0]&&[this.wisps[0].x,this.wisps[0].y],t);
    }
  });

  game('ghostkeys', 'ghostSculpt', 'Оживи силуэты', {
    init() { this.targets=[[125,75,130,85],[80,140,95,125],[140,105,70,135]]; this.index=0; this.r=[100,100,100,100]; this.drag=-1; this.stable=0; },
    point(i,r) { const a=-Math.PI/2+i*Math.PI/2;return [640+Math.cos(a)*(r==null?this.r[i]:r),350+Math.sin(a)*(r==null?this.r[i]:r)]; },
    down(x,y) { let best=55;this.drag=-1;for(let i=0;i<4;i++){const p=this.point(i),d=D.dist(x,y,p[0],p[1]);if(d<best){best=d;this.drag=i;}} },
    move(x,y) { if(this.drag>=0)this.r[this.drag]=D.clamp(D.dist(x,y,640,350),55,155); },
    up() { this.drag=-1; },
    tick(dt) { if(this.index>=3)return;const target=this.targets[this.index],ok=this.r.every((r,i)=>Math.abs(r-target[i])<11);this.stable=ok?this.stable+dt:0;if(this.stable>0.55){this.index++;this.score=this.index;D.pop(640,350,C,24);if(this.index===3)this.win('Три силуэта ожили!');else{this.r=[100,100,100,100];this.stable=0;}} },
    shape(ctx,rs,color,width,dash) { const pts=rs.map((r,i)=>this.point(i,r));ctx.save();ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<=4;i++){const p=pts[i%4];ctx.lineTo(p[0],p[1]);}ctx.closePath();ctx.fillStyle='rgba(184,255,240,0.16)';ctx.fill();ctx.lineWidth=width;ctx.strokeStyle=color;if(dash)ctx.setLineDash(dash);ctx.stroke();ctx.restore(); },
    render(ctx,t) { D.header(ctx,this,this.index/3);if(this.index<3){this.shape(ctx,this.targets[this.index],'rgba(255,243,160,0.7)',5,[8,9]);this.shape(ctx,this.r,C,9);for(let i=0;i<4;i++){const p=this.point(i);D.knob(ctx,p[0],p[1],GOLD,t,20);}ghost(ctx,640,480,0.45,t,false,this.index>0);if(this.index===0&&this.drag<0)D.hand(ctx,this.point(0),this.point(0,this.targets[0][0]),t);}else ghost(ctx,640,470,0.65,t,true,true); }
  });

  game('ghostpath', 'ghostKeyPhase', 'Ключи за дверями', {
    init() { this.keys=[0,1,2].map(i=>({x:220,y:205+i*160,solid:true,done:false}));this.drag=-1;this.moved=false;this.start=null; },
    down(x,y) { this.drag=this.keys.findIndex(k=>!k.done&&D.dist(x,y,k.x,k.y)<65);if(this.drag>=0){this.moved=false;this.start=[x,y];} },
    move(x,y) { if(this.drag<0)return;const k=this.keys[this.drag],ox=k.x;k.y=D.clamp(y,135,590);let nx=D.clamp(x,100,1170);if(k.solid&&((ox<570&&nx>535)||(ox>570&&nx<605))&&Math.abs(nx-ox)>0)nx=ox<570?525:615;k.x=nx;if(this.start&&D.dist(x,y,this.start[0],this.start[1])>9)this.moved=true; },
    up(x,y) { if(this.drag<0)return;const k=this.keys[this.drag],i=this.drag;this.drag=-1;if(!this.moved){k.solid=!k.solid;Sound.pop(k.solid?1.2:0.8);return;}if(k.solid&&D.dist(k.x,k.y,1040,205+i*160)<90){k.done=true;k.x=1040;k.y=205+i*160;this.score++;D.pop(k.x,k.y,GOLD,18);if(this.score===3)this.win('Все двери открыты!');} },
    drawKey(ctx,k,t) { ctx.save();if(!k.solid)ctx.globalAlpha=0.48;Art.rr(ctx,k.x-38,k.y-25,58,50,10);ctx.fillStyle=C;ctx.fill();D.path(ctx,[[k.x+15,k.y],[k.x+55,k.y]],GOLD,12);Art.ell(ctx,k.x+42,k.y,11,11,GOLD);ctx.restore(); },
    render(ctx,t) { D.header(ctx,this,this.score/3);for(let i=0;i<3;i++){const y=205+i*160;Art.rr(ctx,565,y-64,38,128,12);ctx.fillStyle='#5a5789';ctx.fill();for(let j=-1;j<=1;j++)D.path(ctx,[[570+j*12,y-52],[570+j*12,y+52]],V,5);ctx.save();ctx.setLineDash([7,7]);Art.rr(ctx,990,y-55,100,110,20);ctx.lineWidth=5;ctx.strokeStyle=GOLD;ctx.stroke();ctx.restore();Art.heart(ctx,1040,y,22,PINK);}for(const k of this.keys)this.drawKey(ctx,k,t);if(!this.score&&this.drag<0)D.hand(ctx,[this.keys[0].x,this.keys[0].y],[1040,205],t); }
  });

  game('ghostforms', 'ghostTwins', 'Два Мерцая', {
    init() { this.pos=[220,470];this.drag=false;this.pairs=[[[380,205],[900,205]],[[565,430],[715,430]],[[275,305],[1005,305]]].map(p=>({l:p[0],r:p[1],done:false}));this.rocks=[[640,300,68],[640,535,55]]; },
    reflection() { return [1280-this.pos[0],this.pos[1]]; },
    down(x,y) { if(D.dist(x,y,this.pos[0],this.pos[1])<105)this.drag=true; },
    move(x,y) { if(!this.drag)return;const p=[D.clamp(x,90,1190),D.clamp(y,145,585)],r=[1280-p[0],p[1]];if(this.rocks.some(q=>D.dist(p[0],p[1],q[0],q[1])<q[2]+45||D.dist(r[0],r[1],q[0],q[1])<q[2]+45)){Sound.boing();return;}this.pos=p;for(const pair of this.pairs)if(!pair.done&&D.dist(p[0],p[1],pair.l[0],pair.l[1])<62&&D.dist(r[0],r[1],pair.r[0],pair.r[1])<62){pair.done=true;this.score++;D.pop(pair.l[0],pair.l[1],V,14);D.pop(pair.r[0],pair.r[1],C,14);if(this.score===3)this.win('Обе формы нашли друзей!');} },
    up(){this.drag=false;},
    render(ctx,t){D.header(ctx,this,this.score/3);for(const q of this.rocks)D.rock(ctx,q[0],q[1],q[2],'#57547f');const r=this.reflection();D.path(ctx,[this.pos,r],'rgba(216,186,255,0.3)',4,[7,10]);for(const p of this.pairs)if(!p.done){D.flame(ctx,p.l[0],p.l[1],22,V,t,true);D.flame(ctx,p.r[0],p.r[1],22,C,t,true);}ghost(ctx,r[0],r[1],0.42,t,false,this.won);ghost(ctx,this.pos[0],this.pos[1],0.42,t,true,this.won);if(!this.score&&!this.drag)D.hand(ctx,this.pos,this.pairs[0].l,t);}
  });

  game('ghostlights', 'ghostMirrors', 'Зеркала рассвета', {
    init() { const q=[{s:[120,180],m:[410,230],to:[1020,170],in:0},{s:[610,610],m:[650,390],to:[1090,375],in:-Math.PI/2},{s:[120,520],m:[390,475],to:[1010,555],in:0}];this.items=q.map((v,i)=>{const out=Math.atan2(v.to[1]-v.m[1],v.to[0]-v.m[0]),want=(v.in+out)/2;return Object.assign(v,{out,want,a:want+0.55*(i%2?1:-1),lit:false});});this.drag=-1;this.stable=0; },
    down(x,y){let best=95;this.drag=-1;this.items.forEach((o,i)=>{const h=[o.m[0]+Math.cos(o.a)*75,o.m[1]+Math.sin(o.a)*75],d=Math.min(D.dist(x,y,h[0],h[1]),D.dist(x,y,o.m[0],o.m[1]));if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0){const o=this.items[this.drag];o.a=Math.atan2(y-o.m[1],x-o.m[0]);}},
    up(){this.drag=-1;},
    tick(dt){this.items.forEach(o=>{o.lit=Math.abs(D.angleDiff(2*o.a-o.in,o.out))<0.075;});const ok=this.items.every(o=>o.lit);this.stable=ok?this.stable+dt:0;this.score=this.items.filter(o=>o.lit).length;if(this.stable>0.8)this.win('Три луча зажгли рассвет!');},
    render(ctx,t){D.header(ctx,this,this.items.filter(o=>o.lit).length/3);for(const o of this.items){D.flame(ctx,o.s[0],o.s[1],20,GOLD,t,true);D.path(ctx,[o.s,o.m],GOLD,6);D.path(ctx,[o.m,o.to],'rgba(255,243,160,0.35)',4,[7,9]);const a=2*o.a-o.in,end=o.lit?o.to:[o.m[0]+Math.cos(a)*270,o.m[1]+Math.sin(a)*270];D.path(ctx,[o.m,end],o.lit?'#ffffff':C,o.lit?10:6);D.flame(ctx,o.to[0],o.to[1],24,o.lit?GOLD:'#77718e',t,o.lit);D.path(ctx,[[o.m[0]-Math.sin(o.a)*48,o.m[1]+Math.cos(o.a)*48],[o.m[0]+Math.sin(o.a)*48,o.m[1]-Math.cos(o.a)*48]],V,12);const h=[o.m[0]+Math.cos(o.a)*75,o.m[1]+Math.sin(o.a)*75];D.knob(ctx,h[0],h[1],C,t,18);}if(this.drag<0&&this.score<3){const o=this.items[0],h=[o.m[0]+Math.cos(o.a)*75,o.m[1]+Math.sin(o.a)*75],w=[o.m[0]+Math.cos(o.want)*75,o.m[1]+Math.sin(o.want)*75];D.hand(ctx,h,w,t);}}
  });

  game('ghostdoors', 'ghostPushClouds', 'Растолкай туман', {
    init(){this.pos=[640,565];this.solid=false;this.drag=false;this.clouds=[[510,290],[770,290],[510,455],[770,455]].map(q=>({x:q[0],y:q[1],vx:0,vy:0,clear:false}));},
    down(x,y){if(D.dist(x,y,145,585)<75){this.solid=!this.solid;Sound.pop(this.solid?1.25:0.8);return;}if(D.dist(x,y,this.pos[0],this.pos[1])<110)this.drag=true;},
    move(x,y){if(!this.drag)return;const old=this.pos.slice(),p=[D.clamp(x,85,1195),D.clamp(y,140,590)];this.pos=p;if(this.solid)for(const c of this.clouds){if(c.clear)continue;const d=D.dist(p[0],p[1],c.x,c.y);if(d<105){const nx=(c.x-p[0])/(d||1),ny=(c.y-p[1])/(d||1);c.x=p[0]+nx*110;c.y=p[1]+ny*110;c.vx=(p[0]-old[0])*4+nx*85;c.vy=(p[1]-old[1])*4+ny*85;}}},
    up(){this.drag=false;},
    tick(dt){for(const c of this.clouds){c.x=D.clamp(c.x+c.vx*dt,90,1190);c.y=D.clamp(c.y+c.vy*dt,135,570);c.vx*=Math.pow(0.06,dt);c.vy*=Math.pow(0.06,dt);if(!c.clear&&D.dist(c.x,c.y,640,355)>315){c.clear=true;this.score++;D.pop(c.x,c.y,GOLD,16);if(this.score===4)this.win('Рассветное окно свободно!');}}},
    render(ctx,t){D.header(ctx,this,this.score/4);formButton(ctx,this,t);Art.ell(ctx,640,355,150,150,'rgba(255,243,160,0.22)');Art.roundStar(ctx,640,355,95,GOLD,'#ffffff');for(const c of this.clouds)if(!c.clear)D.cloud(ctx,c.x,c.y,0.82,'#aaa5c4',0.9);ghost(ctx,this.pos[0],this.pos[1],0.42,t,this.solid,this.won);if(!this.score&&!this.drag)D.hand(ctx,this.pos,[640,455],t);}
  });

  game('ghostdawn', 'ghostMosaic', 'Собери лучи', {
    init(){this.cx=640;this.cy=330;this.items=Array.from({length:6},(_,i)=>{const a=-Math.PI/2+i*Math.PI/3;return{x:220+i*170,y:555,sx:220+i*170,sy:555,tx:640+Math.cos(a)*150,ty:330+Math.sin(a)*150,a,len:42+i%3*10,done:false};});this.drag=-1;},
    down(x,y){let best=65;this.drag=-1;this.items.forEach((o,i)=>{if(!o.done){const d=D.dist(x,y,o.x,o.y);if(d<best){best=d;this.drag=i;}}});},
    move(x,y){if(this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,70,1210);o.y=D.clamp(y,135,590);}},
    up(){if(this.drag<0)return;const o=this.items[this.drag];this.drag=-1;if(D.dist(o.x,o.y,o.tx,o.ty)<62){o.done=true;o.x=o.tx;o.y=o.ty;this.score++;D.pop(o.x,o.y,GOLD,14);if(this.score===6)this.win('Рассветный узор собран!');}else{o.x=o.sx;o.y=o.sy;Sound.boing();}},
    ray(ctx,o,ghosted){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.a+Math.PI/2);if(ghosted)ctx.globalAlpha=0.32;ctx.beginPath();ctx.moveTo(-15,20);ctx.lineTo(0,-o.len);ctx.lineTo(15,20);ctx.closePath();ctx.fillStyle=ghosted?'#ffffff':GOLD;ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#ffffff';ctx.stroke();ctx.restore();},
    render(ctx,t){D.header(ctx,this,this.score/6);for(const o of this.items)if(!o.done)this.ray(ctx,Object.assign({},o,{x:o.tx,y:o.ty}),true);Art.ell(ctx,640,330,85+this.score*3,85+this.score*3,this.score===6?GOLD:'#77718e');for(const o of this.items)this.ray(ctx,o,false);if(!this.score&&this.drag<0)D.hand(ctx,[this.items[0].sx,this.items[0].sy],[this.items[0].tx,this.items[0].ty],t);}
  });

  // Финал Мерцании: расчистить небо, направить три луча и поднять солнце.
  G.scenes[Starfrontier.finaleScene(ID)] = {
    enter(){
      this.replay=Starfrontier.data(ID).finale;this.phase=this.replay?3:0;
      this.clouds=[[500,330],[640,285],[780,345]].map(q=>({x:q[0],y:q[1],done:this.replay}));this.dragCloud=-1;
      const q=[{s:[130,170],m:[355,285],in:0},{s:[640,610],m:[640,400],in:-Math.PI/2},{s:[1150,170],m:[925,285],in:Math.PI}];
      this.mirrors=q.map((v,i)=>{const to=[640,350],out=Math.atan2(to[1]-v.m[1],to[0]-v.m[0]),want=(v.in+out)/2;return Object.assign(v,{to,out,want,a:this.replay?want:want+0.45*(i%2?1:-1),lit:this.replay});});this.dragMirror=-1;this.stable=0;this.sunY=this.replay?180:515;this.dragSun=false;D.nextButton(this,ID,this.replay);if(this.replay)Voice.say(SF_CONFIG[ID].finale);
    },
    down(x,y){
      if(this.phase===0){this.dragCloud=this.clouds.findIndex(c=>!c.done&&D.dist(x,y,c.x,c.y)<90);}
      else if(this.phase===1){let best=90;this.dragMirror=-1;this.mirrors.forEach((o,i)=>{const h=[o.m[0]+Math.cos(o.a)*70,o.m[1]+Math.sin(o.a)*70],d=Math.min(D.dist(x,y,h[0],h[1]),D.dist(x,y,o.m[0],o.m[1]));if(d<best){best=d;this.dragMirror=i;}});}
      else if(this.phase===2&&D.dist(x,y,640,this.sunY)<115)this.dragSun=true;
    },
    move(x,y){
      if(this.dragCloud>=0&&this.phase===0){const c=this.clouds[this.dragCloud];c.x=D.clamp(x,90,1190);c.y=D.clamp(y,145,570);}
      if(this.dragMirror>=0&&this.phase===1){const o=this.mirrors[this.dragMirror];o.a=Math.atan2(y-o.m[1],x-o.m[0]);}
      if(this.dragSun&&this.phase===2)this.sunY=D.clamp(y,175,520);
    },
    up(){
      if(this.dragCloud>=0){const c=this.clouds[this.dragCloud];this.dragCloud=-1;if(D.dist(c.x,c.y,640,350)>190){c.done=true;D.pop(c.x,c.y,GOLD,18);if(this.clouds.every(v=>v.done)){this.phase=1;Sound.magic();}}}
      this.dragMirror=-1;
      if(this.dragSun){this.dragSun=false;if(this.sunY<=205){this.sunY=180;this.phase=3;D.complete(this,ID,[C,V,GOLD]);}}
    },
    update(dt){if(this.phase===1){this.mirrors.forEach(o=>o.lit=Math.abs(D.angleDiff(2*o.a-o.in,o.out))<0.07);this.stable=this.mirrors.every(o=>o.lit)?this.stable+dt:0;if(this.stable>0.75){this.phase=2;Sound.magic();}}},
    draw(ctx){
      const t=G.t;World.bg(ctx,t,{noDecor:true,noBeacon:true});const k=this.phase===0?this.clouds.filter(c=>c.done).length/9:this.phase===1?(3+this.mirrors.filter(o=>o.lit).length)/9:this.phase===2?2/3+(515-this.sunY)/335/3:1;D.header(ctx,this,k,'Верни рассвет',C);
      ctx.save();ctx.globalAlpha=0.2+(515-this.sunY)/335*0.35;Art.ell(ctx,640,350,210,210,GOLD);ctx.restore();
      if(this.phase===0){Art.roundStar(ctx,640,350,105,'#827d9c','#fff');for(const c of this.clouds)if(!c.done)D.cloud(ctx,c.x,c.y,0.9,'#aaa5c4',0.95);if(this.dragCloud<0){const c=this.clouds.find(v=>!v.done);if(c)D.hand(ctx,[c.x,c.y],[c.x+220,c.y+90],t);}}
      else {for(const o of this.mirrors){D.flame(ctx,o.s[0],o.s[1],18,GOLD,t,true);D.path(ctx,[o.s,o.m],GOLD,5);const a=2*o.a-o.in,end=this.phase>=2||o.lit?o.to:[o.m[0]+Math.cos(a)*210,o.m[1]+Math.sin(a)*210];D.path(ctx,[o.m,end],o.lit||this.phase>=2?'#ffffff':C,7);D.path(ctx,[[o.m[0]-Math.sin(o.a)*43,o.m[1]+Math.cos(o.a)*43],[o.m[0]+Math.sin(o.a)*43,o.m[1]-Math.cos(o.a)*43]],V,11);if(this.phase===1){const h=[o.m[0]+Math.cos(o.a)*70,o.m[1]+Math.sin(o.a)*70];D.knob(ctx,h[0],h[1],C,t,17);}}D.flame(ctx,640,350,40,GOLD,t,this.phase>=1);}
      Art.ell(ctx,640,this.sunY,82,82,this.phase===3?GOLD:'#ffcf70');for(let i=0;i<10;i++){const a=i*Math.PI/5;D.path(ctx,[[640+Math.cos(a)*96,this.sunY+Math.sin(a)*96],[640+Math.cos(a)*125,this.sunY+Math.sin(a)*125]],GOLD,7);}
      ghost(ctx,210,560,0.55,t,this.phase===3,this.phase===3);ghost(ctx,1080,540,0.43,t,false,this.phase===3);
      if(this.phase===2&&!this.dragSun)D.hand(ctx,[640,this.sunY],[640,180],t);
    }
  };
})();
