// Бесконечная творческая песочница: три сохраняемые галактики и живые связи.
'use strict';

const GALAXY_TIMES = ['morning','day','night'];
const GALAXY_TOOLS = [
  ['move','Двигать'],['island','Остров'],['house','Дом'],['bridge','Мост'],['thread','Нить'],['gear','Шестерёнка'],
  ['lamp','Свет'],['flower','Цветок'],['cloud','Облако'],['echo','Эхо'],['star','Звезда'],['erase','Ластик']
];

const LivingGalaxy = {
  root() { return S.data.galaxy; },
  slot(i) { const r=this.root();return r.slots[M.clamp(i==null?r.active:i,0,2)]; },
  select(i) { const r=this.root();r.active=M.clamp(i,0,2);this.slot().plays++;S.save(); },
  cycleTime() { const d=this.slot();d.time=GALAXY_TIMES[(GALAXY_TIMES.indexOf(d.time)+1)%3];S.save(); },
  markCreated() {
    const d=this.slot(),r=this.root();d.created=true;
    if(!r.created){r.created=1;stat('galaxyCreated');}else r.created=Math.min(1000000,r.created+1);
  },
  add(kind,x,y) {
    const d=this.slot(),objects=d.objects,allowed=GALAXY_TOOLS.some(t=>t[0]===kind)&&!['move','bridge','thread','erase'].includes(kind);if(!allowed)return null;
    const count=objects.filter(o=>o.kind===kind).length,max=kind==='island'?12:kind==='cloud'?8:16;if(objects.length>=60||count>=max){Sound.boing();return null;}
    const o={id:d.nextId++,kind,x:M.clamp(x,85,1195),y:M.clamp(y,kind==='island'?285:135,kind==='island'?535:kind==='star'||kind==='cloud'?365:555),variant:(d.nextId+this.root().created)%6,phase:d.nextId*0.73};
    if(!['island','star','cloud'].includes(kind)){const island=this.nearestIsland(o.x,o.y,155,d);if(!island){Sound.boing();return null;}o.y=island.y-52;}
    objects.push(o);this.markCreated();Ach.check();S.save();Sound.pop(kind==='star'?1.35:0.9+objects.length%5*0.05);return o;
  },
  nearestIsland(x,y,radius,d) { let best=null,bd=radius||1e9;for(const o of (d||this.slot()).objects){if(o.kind!=='island')continue;const dd=Math.hypot(x-o.x,y-o.y);if(dd<bd){bd=dd;best=o;}}return best; },
  object(id,d) { return (d||this.slot()).objects.find(o=>o.id===Number(id)); },
  linkExists(a,b,kind,d) { return (d||this.slot()).links.some(l=>l.kind===kind&&(l.a===a&&l.b===b||l.a===b&&l.b===a)); },
  addLink(a,b,kind) {
    const d=this.slot();if(a===b||d.links.length>=36||this.linkExists(a,b,kind,d)){Sound.boing();return null;}
    const l={kind,a,b};d.links.push(l);this.markCreated();Ach.check();S.save();Sound.chime(kind==='thread'?1.25:1.05);return l;
  },
  eraseObject(id) { const d=this.slot(),i=d.objects.findIndex(o=>o.id===id);if(i<0)return false;d.objects.splice(i,1);d.links=d.links.filter(l=>l.a!==id&&l.b!==id);S.save();Sound.pop(0.65);return true; },
  eraseLink(a,b,kind) { const d=this.slot(),i=d.links.findIndex(l=>l.kind===kind&&(l.a===a&&l.b===b||l.a===b&&l.b===a));if(i<0)return false;d.links.splice(i,1);S.save();Sound.pop(0.65);return true; },
  islandNearObject(o,d) { return this.nearestIsland(o.x,o.y+45,165,d); },
  linkMechanical(link,d) {
    const a=this.object(link.a,d),b=this.object(link.b,d);if(!a||!b)return false;
    return (d||this.slot()).objects.some(o=>o.kind==='gear'&&(Math.hypot(o.x-a.x,o.y+45-a.y)<185||Math.hypot(o.x-b.x,o.y+45-b.y)<185));
  },
  hasWind(d) { return (d||this.slot()).objects.some(o=>o.kind==='cloud'); },
  litFlower(f,d) { return (d||this.slot()).objects.some(o=>o.kind==='lamp'&&Math.hypot(o.x-f.x,o.y-f.y)<190); },
  systemInfo(scene) {
    const d=this.slot(),links=d.links,mechanical=links.some(l=>this.linkMechanical(l,d)),wind=links.some(l=>l.kind==='thread')&&this.hasWind(d),light=d.objects.some(o=>o.kind==='flower'&&this.litFlower(o,d)),echo=!!(scene&&scene.revealed&&scene.revealed.size);
    return {mechanical,wind,light,echo,score:[mechanical,wind,light,echo].filter(Boolean).length};
  },
  checkSystems(scene) { const d=this.slot(),info=this.systemInfo(scene);if(info.score>=3&&!d.systems){d.systems=1;stat('galaxySystem');Ach.check();S.save();}return info; },
  quad(link,k,d) {
    const a=this.object(link.a,d),b=this.object(link.b,d);if(!a||!b)return null;const lift=this.linkMechanical(link,d)?Math.sin(G.t*2+link.a)*20:0,mx=(a.x+b.x)/2,my=Math.min(a.y,b.y)-70+lift,q=1-k;
    return {x:q*q*a.x+2*q*k*mx+k*k*b.x,y:q*q*(a.y-10)+2*q*k*my+k*k*(b.y-10)};
  },
  toolIcon(ctx,kind,color) {
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.fillStyle=color;ctx.lineWidth=4;
    if(kind==='island'){Art.ell(ctx,0,5,29,11,color);ctx.beginPath();ctx.moveTo(-25,8);ctx.lineTo(0,31);ctx.lineTo(25,8);ctx.closePath();ctx.fill();ctx.stroke();}
    else if(kind==='house'){ctx.fillRect(-21,-2,42,28);ctx.beginPath();ctx.moveTo(-28,-2);ctx.lineTo(0,-28);ctx.lineTo(28,-2);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff3a0';ctx.fillRect(-6,9,12,17);}
    else if(kind==='bridge'||kind==='thread'){ctx.beginPath();ctx.moveTo(-29,15);ctx.quadraticCurveTo(0,-28,29,15);ctx.strokeStyle=color;ctx.lineWidth=kind==='bridge'?10:6;ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-29,15,6,0,7);ctx.arc(29,15,6,0,7);ctx.fill();}
    else if(kind==='gear')DeepGames.gear(ctx,0,0,27,color,0,10);
    else if(kind==='lamp'){Art.ell(ctx,0,-3,18,25,color);ctx.stroke();DeepGames.path(ctx,[[0,22],[0,34]],'#fff',5);Art.sparkle(ctx,0,-5,31,'#fff3a0');}
    else if(kind==='flower'){for(let i=0;i<6;i++){const a=i*Math.PI/3;Art.ell(ctx,Math.cos(a)*15,Math.sin(a)*15-4,11,8,color,a);}Art.ell(ctx,0,-4,8,8,'#fff3a0');DeepGames.path(ctx,[[0,8],[0,31]],'#8dff9a',5);}
    else if(kind==='cloud')DeepGames.cloud(ctx,0,7,0.43,color,1);
    else if(kind==='echo'){Art.heart(ctx,-12,5,10,color);for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-5,3,15+i*10,-0.8,0.8);ctx.strokeStyle=i%2?'#fff':color;ctx.lineWidth=4;ctx.stroke();}}
    else if(kind==='star')Art.roundStar(ctx,0,0,28,color,'#fff');
    else if(kind==='erase'){ctx.save();ctx.rotate(-0.5);Art.rr(ctx,-23,-13,46,27,6);ctx.fillStyle=color;ctx.fill();ctx.stroke();ctx.restore();}
    else{Art.icon(ctx,'move',0,0,0.8,G.t);}
    ctx.restore();
  },
};

G.scenes.livingGalaxySlots = {
  enter() {
    if(!Constellation.data().completed){G.go('map');return;}
    UI.add(this,{x:G.view.x0+70,y:70,r:46,icon:'back',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;},onTap:()=>G.go('sandboxHub')});
    Voice.say('Здесь живут три твои галактики. Выбирай любую — всё построенное сохраняется.');
  },
  down(x,y) { if(y<180||y>570)return;[350,640,930].forEach((cx,i)=>{if(Math.abs(x-cx)<135){LivingGalaxy.select(i);G.go('livingGalaxy');}}); },
  thumbnail(ctx,d,cx,cy) {
    const objs=d.objects.slice(0,24),sx=0.19,sy=0.22;ctx.save();ctx.beginPath();ctx.rect(cx-125,cy-105,250,205);ctx.clip();ctx.translate(cx-640*sx,cy-340*sy);ctx.scale(sx,sy);
    for(const l of d.links){const a=LivingGalaxy.object(l.a,d),b=LivingGalaxy.object(l.b,d);if(a&&b)DeepGames.path(ctx,[[a.x,a.y],[b.x,b.y]],l.kind==='thread'?'#ff9ad5':'#7ee8ff',18);}
    for(const o of objs){if(o.kind==='island'){Art.ell(ctx,o.x,o.y,80,34,'#7ea57c');ctx.beginPath();ctx.moveTo(o.x-65,o.y);ctx.lineTo(o.x,o.y+105);ctx.lineTo(o.x+65,o.y);ctx.closePath();ctx.fillStyle='#5c537c';ctx.fill();}else if(o.kind==='star')Art.roundStar(ctx,o.x,o.y,30,'#fff3a0','#fff');else Art.ell(ctx,o.x,o.y,30,30,{'house':'#ff9a70','gear':'#ffd23f','lamp':'#fff3a0','flower':'#ff7eb6','cloud':'#ffffff','echo':'#b8fff0'}[o.kind]||'#fff');}
    ctx.restore();if(!objs.length){LivingGalaxy.toolIcon(ctx,'island','#8fd49a');}
  },
  draw(ctx) {
    const t=G.t,v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#080625');g.addColorStop(1,'#42265f');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);Art.stars(ctx,7712,160,t);
    UI.text(ctx,'Твои живые галактики',640,65,40,'#fff3c0','center',true);UI.text(ctx,'Три мира • Всё сохраняется',640,112,22,'#d8f5ff','center',false);
    [350,640,930].forEach((x,i)=>{const d=LivingGalaxy.slot(i),active=LivingGalaxy.root().active===i;Art.rr(ctx,x-140,175,280,370,30);ctx.fillStyle='rgba(255,252,238,0.95)';ctx.fill();ctx.lineWidth=active?8:5;ctx.strokeStyle=active?'#ffd23f':SF_COLORS[i];ctx.stroke();Art.rr(ctx,x-125,195,250,205,22);ctx.fillStyle='#17113d';ctx.fill();this.thumbnail(ctx,d,x,295);UI.text(ctx,d.name,x,435,27,'#4b3168','center',false);UI.text(ctx,d.objects.length?d.objects.length+' объектов • '+d.links.length+' связей':'Новый пустой мир',x,478,18,'#725581','center',false);UI.text(ctx,active?'Продолжить':'Открыть',x,518,20,'#8f6cf2','center',true);});
    UI.text(ctx,'Коснись галактики, чтобы строить и смотреть, как она живёт',640,615,22,'#fff3c0','center',false);
  },
};

G.scenes.livingGalaxy = {
  enter() {
    if(!Constellation.data().completed){G.go('map');return;}
    this.tool='island';this.drag=null;this.pendingIsland=null;this.hover={x:640,y:350};this.revealed=new Set();this.observe=false;this.emptyPulse=0;
    UI.add(this,{x:G.view.x0+70,y:65,r:43,icon:'map',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;b.y=65;},onTap:()=>{S.save();G.go('map');}});
    UI.add(this,{x:220,y:65,w:210,h:56,label:'3 галактики',icon:'galaxy',iconX:-76,fontSize:21,color:'#b07cff',onTap:()=>{S.save();G.go('livingGalaxySlots');}});
    this.timeBtn=UI.add(this,{x:470,y:65,w:150,h:56,label:'',fontSize:22,color:'#ff9a3c',onTap:()=>{LivingGalaxy.cycleTime();this.syncUI();Sound.chime(1.1);}});
    this.observeBtn=UI.add(this,{x:685,y:65,w:205,h:56,label:'Наблюдать',icon:'eye',iconX:-72,fontSize:21,color:'#41d982',onTap:()=>{this.observe=!this.observe;this.drag=null;this.pendingIsland=null;this.syncUI();}});
    this.tools=GALAXY_TOOLS.map((def,i)=>UI.add(this,{x:94+i*99.2,y:659,r:39,color:i===1?'#41d982':i===11?'#ff9a70':'#66558f',draw:(ctx,b)=>{LivingGalaxy.toolIcon(ctx,def[0],b.pulse?'#fff3a0':SF_COLORS[i%6]);UI.text(ctx,def[1],0,51,12,'#ffffff','center',true);},onTap:()=>{this.tool=def[0];this.pendingIsland=null;this.drag=null;this.syncUI();Sound.pop(1);}}));
    this.syncUI();Voice.say('Это твоя Живая галактика. Выбирай деталь внизу и касайся мира. Соединяй механизмы, свет, облака и эхо — всё оживёт!');
  },
  syncUI() {
    const d=LivingGalaxy.slot();this.timeBtn.label=d.time==='morning'?'Утро':d.time==='day'?'День':'Ночь';this.observeBtn.label=this.observe?'Строить':'Наблюдать';this.observeBtn.icon=this.observe?'move':'eye';
    for(let i=0;i<this.tools.length;i++){this.tools[i].hidden=this.observe;this.tools[i].pulse=!this.observe&&GALAXY_TOOLS[i][0]===this.tool;}
  },
  hint() {
    if(this.observe)return 'Мир живёт сам • Касайся деталей и слушай';
    return {move:'Перетаскивай детали',island:'Коснись места для нового острова',house:'Дом ставится на остров',bridge:'Выбери два острова для моста',thread:'Выбери два острова для нити',gear:'Шестерёнка оживляет соседний мост',lamp:'Свет будит цветы рядом',flower:'Цветок раскрывается от света',cloud:'Облако несёт пушинки по нитям',echo:'Эхо проявляет спящие звёзды',star:'Спящая звезда ждёт эхо',erase:'Коснись детали или связи'}[this.tool];
  },
  hitObject(x,y) { const objs=LivingGalaxy.slot().objects;for(let i=objs.length-1;i>=0;i--){const o=objs[i],r=o.kind==='island'?78:o.kind==='cloud'?65:48;if(Math.hypot(x-o.x,y-o.y)<r)return o;}return null; },
  hitLink(x,y) { const d=LivingGalaxy.slot();let best=null,bd=30;for(const l of d.links){for(let i=0;i<=16;i++){const p=LivingGalaxy.quad(l,i/16,d);if(!p)continue;const dd=Math.hypot(x-p.x,y-p.y);if(dd<bd){bd=dd;best=l;}}}return best; },
  down(x,y) {
    if(y<125||y>590)return;this.hover={x,y};const d=LivingGalaxy.slot();
    if(this.observe){const o=this.hitObject(x,y);if(o){Sound.chime(0.9+o.variant*0.07);G.burst(o.x,o.y,{kind:o.kind==='flower'?'heart':'star',n:8,colors:[SF_COLORS[o.variant%6],'#ffffff'],speed:100});}return;}
    if(this.tool==='erase'){const o=this.hitObject(x,y);if(o){LivingGalaxy.eraseObject(o.id);this.revealed.delete(o.id);return;}const l=this.hitLink(x,y);if(l)LivingGalaxy.eraseLink(l.a,l.b,l.kind);return;}
    if(this.tool==='bridge'||this.tool==='thread'){
      const island=LivingGalaxy.nearestIsland(x,y,85,d);if(!island){Sound.boing();return;}
      if(this.pendingIsland==null){this.pendingIsland=island.id;Sound.pop(1);}else if(this.pendingIsland!==island.id){LivingGalaxy.addLink(this.pendingIsland,island.id,this.tool);this.pendingIsland=null;this.checkSystemsAfter();}return;
    }
    if(this.tool==='move'){const o=this.hitObject(x,y);if(o)this.drag={id:o.id,dx:o.x-x,dy:o.y-y};return;}
    const o=LivingGalaxy.add(this.tool,x,y);if(o){G.burst(o.x,o.y,{kind:o.kind==='flower'?'heart':'star',n:10,colors:[SF_COLORS[o.variant%6],'#ffffff'],speed:120});this.checkSystemsAfter();}
  },
  move(x,y) {
    this.hover={x,y};if(!this.drag)return;const o=LivingGalaxy.object(this.drag.id);if(!o)return;o.x=M.clamp(x+this.drag.dx,85,1195);o.y=M.clamp(y+this.drag.dy,o.kind==='island'?285:135,o.kind==='island'?535:o.kind==='star'||o.kind==='cloud'?365:555);
  },
  up() { if(this.drag){const o=LivingGalaxy.object(this.drag.id);if(o&&!['island','star','cloud'].includes(o.kind)){const island=LivingGalaxy.nearestIsland(o.x,o.y+45,165);if(island)o.y=island.y-52;}this.drag=null;S.save();this.checkSystemsAfter();} },
  checkSystemsAfter() { LivingGalaxy.checkSystems(this); },
  update() {
    const d=LivingGalaxy.slot();
    for(const e of d.objects){if(e.kind!=='echo')continue;const radius=(G.t*(Depth.reduced?45:90)+e.phase*35)%280;for(const s of d.objects){if(s.kind!=='star'||this.revealed.has(s.id))continue;const dist=Math.hypot(s.x-e.x,s.y-e.y);if(Math.abs(dist-radius)<16||dist<45){this.revealed.add(s.id);DeepGames.pop(s.x,s.y,'#fff3a0',10);}}}
    if(!d.systems&&LivingGalaxy.systemInfo(this).score>=3)LivingGalaxy.checkSystems(this);
  },
  drawBackground(ctx) {
    const d=LivingGalaxy.slot(),v=G.view,t=G.t,colors=d.time==='night'?['#05051d','#27164b']:d.time==='morning'?['#302052','#d87886']:['#15345f','#62a9bd'],g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);
    ctx.save();ctx.globalAlpha=d.time==='day'?0.22:0.85;Art.stars(ctx,5519,145,t);ctx.restore();
    const orbX=d.time==='morning'?220:d.time==='day'?640:1050,orbY=d.time==='day'?170:190;ctx.save();ctx.globalAlpha=0.2;Art.ell(ctx,orbX,orbY,100,100);ctx.fillStyle=Art.rg(ctx,orbX,orbY,100,d.time==='night'?'#b8fff0':'#fff3a0','rgba(255,255,255,0)',0,0);ctx.fill();ctx.restore();Art.ell(ctx,orbX,orbY,d.time==='night'?35:43,d.time==='night'?35:43,d.time==='night'?'#d8f5ff':'#fff3a0');
    for(let i=0;i<4;i++){ctx.save();ctx.globalAlpha=0.08;DeepGames.cloud(ctx,170+i*330+Math.sin(t*0.12+i)*30,220+(i%2)*65,0.8,'#ffffff',1);ctx.restore();}
  },
  drawLink(ctx,l) {
    const d=LivingGalaxy.slot(),a=LivingGalaxy.object(l.a,d),b=LivingGalaxy.object(l.b,d);if(!a||!b)return;const active=LivingGalaxy.linkMechanical(l,d),wind=l.kind==='thread'&&LivingGalaxy.hasWind(d),pts=[];for(let i=0;i<=20;i++){const p=LivingGalaxy.quad(l,i/20,d);pts.push([p.x,p.y]);}
    DeepGames.path(ctx,pts,l.kind==='thread'?'rgba(255,154,213,0.9)':'#75d5e8',l.kind==='thread'?7:15);
    if(l.kind==='bridge'){DeepGames.path(ctx,pts,'#efffff',3,[12,13]);if(active){const k=(G.t*0.24+l.a*0.17)%1,p=LivingGalaxy.quad(l,k,d);Art.ell(ctx,p.x,p.y-5,16,10,'#ffd23f');Art.roundStar(ctx,p.x,p.y-10,7,'#ffffff','#8f6cf2');}}
    else if(wind){for(let j=0;j<3;j++){const k=(G.t*0.12+j/3+l.a*0.07)%1,p=LivingGalaxy.quad(l,k,d);DeepGames.cloud(ctx,p.x,p.y-8,0.12,'#fff8fc',0.9);}}
    if((active||wind)&&l.a%2===0){const k=(G.t*0.1+l.a*0.13)%1,p=LivingGalaxy.quad(l,k,d),id=CONSTELLATION_FRIENDS[(l.a+l.b)%6];Starfrontier.drawCharacter(ctx,id,p.x,p.y+13,0.105,G.t,{happy:true,solid:true});}
  },
  drawObject(ctx,o,info) {
    const t=G.t,d=LivingGalaxy.slot(),x=o.x,y=o.y,c=SF_COLORS[o.variant%6];
    if(o.kind==='island'){
      ctx.save();ctx.translate(x,y+Math.sin(t*1.2+o.phase)*3);Art.ell(ctx,0,35,72,18,'rgba(10,10,35,0.25)');ctx.beginPath();ctx.moveTo(-65,0);ctx.quadraticCurveTo(-48,66,0,96);ctx.quadraticCurveTo(48,66,65,0);ctx.closePath();ctx.fillStyle='#5c547d';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#9289ad';ctx.stroke();Art.ell(ctx,0,0,70,27,['#79a77e','#779b91','#897aa1'][o.variant%3]);ctx.lineWidth=3;ctx.strokeStyle='#b8fff0';ctx.stroke();for(let i=0;i<4;i++)Art.ell(ctx,-42+i*28,-4+Math.sin(i*2)*7,11,6,'#a8cf91');ctx.restore();return;
    }
    if(o.kind==='star'){const revealed=this.revealed.has(o.id);ctx.save();ctx.globalAlpha=revealed?1:0.14;if(revealed){ctx.globalAlpha=0.22;Art.ell(ctx,x,y,50,50);ctx.fillStyle=Art.rg(ctx,x,y,50,c,'rgba(255,255,255,0)',0,0);ctx.fill();ctx.globalAlpha=1;}Art.roundStar(ctx,x,y,revealed?23:15,revealed?c:'#b3acc8','#ffffff');ctx.restore();return;}
    if(o.kind==='cloud'){DeepGames.cloud(ctx,x+Math.sin(t*0.4+o.phase)*24,y,0.55,'#fff8fc',d.time==='night'?0.65:0.9);return;}
    if(o.kind==='gear'){const active=d.links.some(l=>LivingGalaxy.linkMechanical(l,d)&&(Math.abs(LivingGalaxy.object(l.a,d).x-x)<185||Math.abs(LivingGalaxy.object(l.b,d).x-x)<185));DeepGames.gear(ctx,x,y,34,'#d8ad63',active?t*1.3+o.phase:o.phase,12);return;}
    if(o.kind==='lamp'){ctx.save();ctx.globalAlpha=d.time==='day'?0.28:0.65;Art.ell(ctx,x,y-5,85,85);ctx.fillStyle=Art.rg(ctx,x,y-5,85,'#fff3a0','rgba(255,255,255,0)',0,0);ctx.fill();ctx.restore();DeepGames.path(ctx,[[x,y+30],[x,y+48]],'#b7a98c',7);Art.roundStar(ctx,x,y,25,'#fff3a0','#ffffff');return;}
    if(o.kind==='flower'){
      const lit=LivingGalaxy.litFlower(o,d),s=lit?1+Math.sin(t*2+o.phase)*0.06:0.7;ctx.save();ctx.translate(x,y+25);ctx.scale(s,s);DeepGames.path(ctx,[[0,20],[0,-18]],'#6cd98c',6);for(let i=0;i<6;i++){const a=i*Math.PI/3;Art.ell(ctx,Math.cos(a)*15,-22+Math.sin(a)*15,12,8,lit?c:'#8d829e',a);}Art.ell(ctx,0,-22,8,8,lit?'#fff3a0':'#766d88');if(lit)Art.sparkle(ctx,10,-35,8,'#ffffff');ctx.restore();return;
    }
    if(o.kind==='echo'){
      const radius=(t*(Depth.reduced?45:90)+o.phase*35)%280;ctx.save();ctx.globalAlpha=0.42;ctx.beginPath();ctx.arc(x,y,Math.max(2,radius),0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle='#b8fff0';ctx.stroke();ctx.restore();Art.heart(ctx,x,y,19,'#b8fff0');for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(x+7,y,30+i*16,-0.75,0.75);ctx.lineWidth=4;ctx.strokeStyle=i?'#b07cff':'#ffffff';ctx.stroke();}return;
    }
    if(o.kind==='house'){
      const lit=d.objects.some(l=>l.kind==='lamp'&&Math.hypot(l.x-x,l.y-y)<220);Art.rr(ctx,x-35,y-30,70,65,9);ctx.fillStyle=['#e8908e','#79b8c9','#b497d0'][o.variant%3];ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#fff0df';ctx.stroke();ctx.beginPath();ctx.moveTo(x-45,y-28);ctx.lineTo(x,y-66);ctx.lineTo(x+45,y-28);ctx.closePath();ctx.fillStyle='#654d78';ctx.fill();ctx.stroke();Art.rr(ctx,x-10,y+3,20,32,6);ctx.fillStyle='#4e4167';ctx.fill();Art.rr(ctx,x+14,y-17,15,17,4);ctx.fillStyle=lit?'#fff3a0':'#7a82a0';ctx.fill();if(lit&&d.time==='night')Art.sparkle(ctx,x+22,y-9,13,'#fff3a0');return;
    }
  },
  draw(ctx) {
    const d=LivingGalaxy.slot(),t=G.t,info=LivingGalaxy.systemInfo(this);this.drawBackground(ctx);
    ctx.save();if(this.observe&&!Depth.reduced)ctx.translate(Math.sin(t*0.18)*8,Math.cos(t*0.15)*4);
    for(const l of d.links)this.drawLink(ctx,l);
    for(const o of d.objects.filter(o=>o.kind==='island'))this.drawObject(ctx,o,info);
    for(const o of d.objects.filter(o=>o.kind!=='island'))this.drawObject(ctx,o,info);
    if(this.pendingIsland!=null){const a=LivingGalaxy.object(this.pendingIsland);if(a){DeepGames.path(ctx,[[a.x,a.y],[this.hover.x,this.hover.y]],this.tool==='thread'?'#ff9ad5':'#ffffff',7,[9,10]);Art.sparkle(ctx,a.x,a.y,75,'#ffffff');}}
    ctx.restore();
    if(!d.objects.length){ctx.save();ctx.globalAlpha=0.45;Art.ell(ctx,640,380,90,32,'#b8fff0');ctx.beginPath();ctx.moveTo(575,380);ctx.lineTo(640,485);ctx.lineTo(705,380);ctx.closePath();ctx.fillStyle='#8d829e';ctx.fill();ctx.restore();DeepGames.hand(ctx,[142,620],[640,365],t);UI.text(ctx,'Выбери остров внизу — и коснись этого места',640,520,24,'#ffffff','center',true);}
    UI.text(ctx,d.name,640,28,29,'#fff3c0','center',true);
    const labels=[['⚙',info.mechanical],['☁',info.wind],['✿',info.light],['★',info.echo]];labels.forEach((q,i)=>{ctx.save();ctx.globalAlpha=q[1]?1:0.25;Art.ell(ctx,940+i*60,70,23,23,q[1]?SF_COLORS[i]:'#5a5370');UI.text(ctx,q[0],940+i*60,70,22,'#ffffff','center',false);ctx.restore();});UI.text(ctx,info.score+' / 4 живых связи',1050,108,16,'#ffffff','center',false);
    if(!this.observe){Art.rr(ctx,32,609,1216,105,28);ctx.fillStyle='rgba(17,11,45,0.82)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(184,255,240,0.28)';ctx.stroke();UI.text(ctx,this.hint(),640,605,18,'#ffffff','center',true);}else UI.text(ctx,this.hint(),640,650,25,'#fff3c0','center',true);
    UI.text(ctx,d.objects.length+' / 60  •  '+d.links.length+' / 36  •  сохранено',1130,595,15,'#d8f5ff','center',false);
  },
  exit(){S.save();},
};
