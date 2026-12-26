// Глобальный финал шести миров рубежа и сохраняемое созвездие ребёнка.
'use strict';

const CONSTELLATION_NAMES = ['Созвездие друзей', 'Драконья радуга', 'Звёздное сердце', 'Облачное чудо'];
const CONSTELLATION_FRIENDS = ['topotuniya', 'lentosvetiya', 'puhoviya', 'chasoviya', 'mertsaniya', 'ehoniya'];

const Constellation = {
  data() { return S.data.constellation; },
  available() { return STARFRONTIER_PLANETS.every(p => Starfrontier.data(p.id).finale); },
  shapePoints(shape) {
    if (shape === 'crown') return [[440,370],[500,205],[585,320],[640,175],[695,320],[780,205]].concat([[840,370]]).slice(0,6);
    if (shape === 'spiral') return [[450,350],[490,230],[620,170],[770,220],[820,350],[670,445]];
    return [[640,445],[475,330],[465,205],[585,185],[640,270],[695,185]].concat([[815,205],[805,330]]).slice(0,6);
  },
  // Шесть точек: у сердца последняя линия замыкается в выразительный силуэт.
  heartPoints() { return [[640,450],[465,325],[470,195],[590,190],[640,275],[695,190]]; },
  points(shape) {
    if (shape === 'heart') return [[640,450],[460,325],[470,195],[590,185],[640,270],[810,195]];
    if (shape === 'crown') return [[450,390],[470,200],[585,315],[640,170],[695,315],[810,200]];
    return [[445,355],[485,225],[620,165],[770,215],[825,350],[665,450]];
  },
  setShape(scene, shape) {
    const d = this.data(); d.shape = shape;
    const pts = this.points(shape); scene.stars = pts.map((p, i) => ({ x: p[0], y: p[1], color: d.stars[i].color }));
    d.stars = scene.stars.map(s => ({ x: s.x, y: s.y, color: s.color }));
    if (d.completed) S.save(); Sound.chime(1.1);
  },
  cycleName(scene) {
    const d = this.data(); d.name = CONSTELLATION_NAMES[(CONSTELLATION_NAMES.indexOf(d.name) + 1) % CONSTELLATION_NAMES.length];
    scene.nameBtn.label = d.name; if (d.completed) S.save(); Sound.pop(1.15);
  },
  saveStars(scene) {
    const d = this.data(); d.stars = scene.stars.map(s => ({ x: M.clamp(s.x,360,920), y: M.clamp(s.y,145,510), color: s.color })); S.save();
  },
  draw(ctx, x, y, scale, t, data, withFriends) {
    const d = data || this.data(); if (!d || !d.stars || d.stars.length < 6) return;
    ctx.save(); ctx.translate(x - 640 * scale, y - 320 * scale); ctx.scale(scale, scale);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); d.stars.forEach((s, i) => i ? ctx.lineTo(s.x,s.y) : ctx.moveTo(s.x,s.y));
    ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(126,232,255,0.1)'; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(210,248,255,0.72)'; ctx.stroke();
    d.stars.forEach((s, i) => {
      const pulse = 1 + Math.sin(t * 2.4 + i) * 0.06;
      ctx.save(); ctx.globalAlpha = 0.24; Art.ell(ctx,s.x,s.y,54*pulse,54*pulse); ctx.fillStyle = Art.rg(ctx,s.x,s.y,54,s.color,'rgba(255,255,255,0)',0,0); ctx.fill(); ctx.restore();
      Art.roundStar(ctx,s.x,s.y,25*pulse,s.color,'#ffffff');
    });
    if (withFriends) CONSTELLATION_FRIENDS.forEach((id, i) => { const s = d.stars[i]; Starfrontier.drawCharacter(ctx,id,s.x,s.y+85,0.16,t+i,{happy:true,solid:true}); });
    ctx.restore();
  },
};

G.scenes.constellationAwaken = {
  enter() {
    if (!Constellation.available()) { G.go('map'); return; }
    Constellation.data().seen = true; S.save();
    UI.add(this,{x:G.view.x0+70,y:70,r:46,icon:'map',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;},onTap:()=>G.go('map')});
    UI.add(this,{x:640,y:625,w:370,h:70,label:'Создать созвездие',icon:'constellation',iconX:-145,fontSize:25,color:'#ff7eb6',pulse:true,onTap:()=>G.go('friendsConstellation')});
    Voice.say('Шесть друзей откликнулись вместе! Теперь из их огней можно создать собственное созвездие.');
  },
  draw(ctx) {
    const t=G.t,v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1); g.addColorStop(0,'#080626'); g.addColorStop(1,'#392263'); ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0); Art.stars(ctx,6201,170,t);
    UI.text(ctx,'Все шесть огней откликнулись!',640,70,38,'#fff3c0','center',true);
    for(let i=0;i<6;i++){
      const a=-Math.PI/2+i*Math.PI/3+t*(Depth.reduced?0:0.08),x=640+Math.cos(a)*225,y=325+Math.sin(a)*145,c=SF_COLORS[i];
      ctx.save();ctx.globalAlpha=0.22;Art.ell(ctx,x,y,75,75);ctx.fillStyle=Art.rg(ctx,x,y,75,c,'rgba(255,255,255,0)',0,0);ctx.fill();ctx.restore();Art.roundStar(ctx,x,y,29,c,'#ffffff');
      DeepGames.path(ctx,[[x,y],[640,325]],c,3,[6,10]);
    }
    Art.roundStar(ctx,640,325,70+Math.sin(t*3)*5,'#fff3a0','#ffffff');
    CONSTELLATION_FRIENDS.forEach((id,i)=>Starfrontier.drawCharacter(ctx,id,185+i*182,555,0.27,t+i,{happy:true,solid:true}));
    UI.text(ctx,'Один общий праздник • Одно твоё созвездие',640,500,23,'#d8f5ff','center',false);
  },
};

G.scenes.friendsConstellation = {
  enter() {
    if (!Constellation.available()) { G.go('map'); return; }
    const d=Constellation.data(); this.phase=d.completed?7:0; this.drag=null; this.links=[]; this.threadK=0; this.energy=0; this.gearAngle=0; this.mirrors=[0,0,0]; this.mirrorGoal=[1,2,1]; this.echo={x:640,y:500}; this.echoWave=0; this.found=Array(6).fill(false); this.celebrated=d.completed; this.partyTimer=0;
    this.islands=[{x:220,y:470,sx:220,sy:470,tx:360,ty:390,placed:false},{x:640,y:515,sx:640,sy:515,tx:640,ty:435,placed:false},{x:1060,y:470,sx:1060,sy:470,tx:920,ty:390,placed:false}];
    this.stars=d.stars.map(s=>({x:s.x,y:s.y,color:s.color}));
    this.hoops=[[420,355],[485,330],[550,350],[610,400],[700,395],[760,340],[825,330],[880,360]];
    UI.add(this,{x:G.view.x0+70,y:70,r:46,icon:'map',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;},onTap:()=>{if(this.phase>=6&&Constellation.data().completed)Constellation.saveStars(this);G.go('map');}});
    this.shapeBtns=['heart','crown','spiral'].map((shape,i)=>UI.add(this,{x:1090,y:175+i*70,w:240,h:56,label:shape==='heart'?'Сердце':shape==='crown'?'Корона':'Спираль',fontSize:22,color:SF_COLORS[i],onTap:()=>{Constellation.setShape(this,shape);this.syncUI();}}));
    this.nameBtn=UI.add(this,{x:1090,y:395,w:250,h:70,label:d.name,fontSize:18,color:'#b07cff',onTap:()=>Constellation.cycleName(this)});
    this.celebrateBtn=UI.add(this,{x:1090,y:505,w:250,h:68,label:'Праздник!',icon:'star',iconX:-88,fontSize:25,color:'#ff7eb6',pulse:true,onTap:()=>this.celebrate()});
    this.galaxyBtn=UI.add(this,{x:1060,y:630,w:340,h:64,label:'Живая галактика',icon:'galaxy',iconX:-130,fontSize:24,color:'#41d982',pulse:true,onTap:()=>G.go('livingGalaxySlots')});
    this.editBtn=UI.add(this,{x:1090,y:505,w:250,h:62,label:'Изменить звёзды',fontSize:21,color:'#7ee8ff',onTap:()=>{this.phase=6;this.celebrated=false;this.syncUI();}});
    this.syncUI(); Voice.say(d.completed?'Твоё созвездие сияет на карте. Можно изменить звёзды или отправиться в Живую галактику!':'Друзья собрались вместе. Помоги каждому — и создай своё созвездие!');
  },
  syncUI() {
    const edit=this.phase===6,done=this.phase===7;
    for(const b of this.shapeBtns)b.hidden=!edit; this.nameBtn.hidden=!edit; this.celebrateBtn.hidden=!edit; this.galaxyBtn.hidden=!done; this.editBtn.hidden=!done;
    for(const b of this.shapeBtns)b.pulse=edit&&Constellation.data().shape===['heart','crown','spiral'][this.shapeBtns.indexOf(b)];
  },
  advance() {
    this.drag=null; this.phase++; Sound.chime(1.2); G.burst(640,350,{kind:'star',n:30,colors:SF_COLORS,speed:230});
    if(this.phase===5)this.stars=Constellation.points(Constellation.data().shape).map((p,i)=>({x:p[0],y:p[1],color:SF_COLORS[i]}));
    if(this.phase===6){this.nameBtn.label=Constellation.data().name;this.syncUI();Voice.say('Теперь расставь звёзды, выбери форму и имя. Нажимай на название, чтобы его изменить.');}
  },
  celebrate() {
    const d=Constellation.data(),first=!d.completed; Constellation.saveStars(this); d.name=CONSTELLATION_NAMES.includes(this.nameBtn.label)?this.nameBtn.label:d.name; d.completed=true;d.seen=true;d.celebrations++;
    if(first)stat('constellationDone'); Ach.check();S.save();this.phase=7;this.celebrated=true;this.syncUI();Sound.win();G.burst(640,330,{kind:'confetti',n:130,colors:SF_COLORS,speed:390});Voice.say(d.name+' сияет! Оно сохранено на карте и в Книге приключений. А теперь можно построить собственную Живую галактику!');
  },
  down(x,y) {
    const p=this.phase;
    if(p===0){this.islands.forEach((o,i)=>{if(!o.placed&&Math.hypot(x-o.x,y-o.y)<85)this.drag={kind:'island',i};});}
    else if(p===1){const pair=[[0,1],[1,2]][this.links.length];if(!pair)return;for(const from of pair){const o=this.islands[from];if(Math.hypot(x-o.x,y-o.y)<85){this.drag={kind:'bridge',from,x,y};break;}}}
    else if(p===2){const target=this.threadK===0?this.islands[0]:this.hoops[this.threadK-1],tx=target.x==null?target[0]:target.x,ty=target.y==null?target[1]:target.y;if(Math.hypot(x-tx,y-ty)<105){this.drag={kind:'thread'};this.move(x,y);}}
    else if(p===3&&Math.hypot(x-640,y-335)<115)this.drag={kind:'gear',a:Math.atan2(y-335,x-640)};
    else if(p===4){[480,640,800].forEach((mx,i)=>{if(Math.hypot(x-mx,y-270)<68){this.mirrors[i]=(this.mirrors[i]+1)%4;Sound.pop(0.9+i*0.12);if(this.mirrors.every((a,j)=>a===this.mirrorGoal[j]))G.wait(0.7,()=>{if(G.scene===this&&this.phase===4)this.advance();});}});}
    else if(p===5&&x>250&&x<1030&&y>130&&y<555){this.drag={kind:'echo'};this.echo.x=x;this.echo.y=y;}
    else if(p===6){let best=55;for(let i=0;i<this.stars.length;i++){const s=this.stars[i],dd=Math.hypot(x-s.x,y-s.y);if(dd<best){best=dd;this.drag={kind:'star',i};}}}
  },
  move(x,y) {
    const d=this.drag;if(!d)return;
    if(d.kind==='island'){const o=this.islands[d.i];o.x=M.clamp(x,130,1150);o.y=M.clamp(y,170,535);}
    else if(d.kind==='bridge'){d.x=x;d.y=y;}
    else if(d.kind==='thread'){
      const h=this.hoops[this.threadK];if(h&&Math.hypot(x-h[0],y-h[1])<58){this.threadK++;Sound.pop(0.85+this.threadK*0.045);G.burst(h[0],h[1],{kind:'dot',n:5,colors:['#ff9ad5','#ffffff'],speed:80});if(this.threadK>=this.hoops.length){this.drag=null;G.wait(0.5,()=>{if(G.scene===this&&this.phase===2)this.advance();});}}
    } else if(d.kind==='gear'){
      const a=Math.atan2(y-335,x-640),delta=DeepGames.angleDiff(a,d.a);d.a=a;this.gearAngle+=delta;this.energy=M.clamp(this.energy+Math.abs(delta)/(Math.PI*3),0,1);
      if(this.energy>=1){this.drag=null;G.wait(0.5,()=>{if(G.scene===this&&this.phase===3)this.advance();});}
    } else if(d.kind==='echo'){this.echo.x=M.clamp(x,270,1010);this.echo.y=M.clamp(y,145,535);}
    else if(d.kind==='star'){const s=this.stars[d.i];s.x=M.clamp(x,360,920);s.y=M.clamp(y,145,510);}
  },
  up(x,y) {
    const d=this.drag;if(!d)return;
    if(d.kind==='island'){const o=this.islands[d.i];if(Math.hypot(o.x-o.tx,o.y-o.ty)<100){o.x=o.tx;o.y=o.ty;o.placed=true;DeepGames.pop(o.x,o.y,'#ffd23f',12);if(this.islands.every(q=>q.placed))G.wait(0.5,()=>{if(G.scene===this&&this.phase===0)this.advance();});}else{o.x=o.sx;o.y=o.sy;Sound.boing();}}
    else if(d.kind==='bridge'){
      const pair=[[0,1],[1,2]][this.links.length],to=this.islands.findIndex(o=>Math.hypot(x-o.x,y-o.y)<90);
      if(pair&&to===pair[0]&&d.from===pair[1]||pair&&to===pair[1]&&d.from===pair[0]){this.links.push(pair.slice());DeepGames.pop((this.islands[pair[0]].x+this.islands[pair[1]].x)/2,370,'#7ee8ff',15);if(this.links.length===2)G.wait(0.5,()=>{if(G.scene===this&&this.phase===1)this.advance();});}else Sound.boing();
    } else if(d.kind==='star'&&Constellation.data().completed)Constellation.saveStars(this);
    this.drag=null;
  },
  update(dt) {
    if(this.phase===5){
      const prev=this.echoWave;this.echoWave+=dt*(Depth.reduced?115:185);if(this.echoWave>520)this.echoWave=0;
      this.stars.forEach((s,i)=>{if(this.found[i])return;const dist=Math.hypot(s.x-this.echo.x,s.y-this.echo.y);if(dist<62||(dist>=prev-24&&dist<=this.echoWave+24&&this.echoWave>=prev)){this.found[i]=true;DeepGames.pop(s.x,s.y,s.color,14);}});
      if(this.found.every(Boolean))G.wait(0.8,()=>{if(G.scene===this&&this.phase===5)this.advance();});
    }
    if(this.phase===7){this.partyTimer-=dt;if(this.partyTimer<=0){this.partyTimer=Depth.reduced?3:1.25;const i=Math.floor(G.t*2)%6;G.burst(400+(i*173)%500,180+(i%3)*70,{kind:'confetti',n:18,colors:SF_COLORS,speed:170,g:90});}}
  },
  island(ctx,o,i,ghost) {
    ctx.save();if(ghost)ctx.globalAlpha=0.3;const bob=this.islands&&this.islands.every(q=>q.placed)&&this.phase>=3?Math.sin(G.t*1.7+i)*5:0;ctx.translate(o.x,o.y+bob);
    Art.ell(ctx,0,28,85,25,'rgba(5,8,35,0.35)');
    ctx.beginPath();ctx.moveTo(-78,0);ctx.quadraticCurveTo(-60,75,0,105);ctx.quadraticCurveTo(60,75,78,0);ctx.closePath();ctx.fillStyle=ghost?'rgba(184,255,240,0.16)':'#575178';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=ghost?'#b8fff0':'#9992bc';ctx.stroke();
    Art.ell(ctx,0,0,82,30,ghost?'rgba(184,255,240,0.12)':['#71966e','#658e84','#80709c'][i%3]);ctx.lineWidth=4;ctx.strokeStyle=ghost?'#b8fff0':'#b8fff0';ctx.stroke();
    if(!ghost){for(let k=0;k<5;k++)Art.ell(ctx,-50+k*25,-5+Math.sin(k*2)*8,12,7,k%2?'#8fd49a':'#9fc28a');}
    ctx.restore();
  },
  bridge(ctx,a,b,thread,k) {
    const mx=(a.x+b.x)/2,my=Math.min(a.y,b.y)-70-(thread?12:0),phase=this.phase>=3?Math.sin(G.t*2+k)*8:0;
    ctx.save();ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y-12);ctx.quadraticCurveTo(mx,my+phase,b.x,b.y-12);ctx.lineWidth=thread?9:18;ctx.strokeStyle=thread?'rgba(255,154,213,0.85)':'#72cfea';ctx.stroke();
    if(!thread){ctx.lineWidth=5;ctx.strokeStyle='#e9fcff';ctx.setLineDash([18,14]);ctx.stroke();}
    ctx.restore();
  },
  draw(ctx) {
    const t=G.t,v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#070622');g.addColorStop(0.62,'#24154c');g.addColorStop(1,'#54346d');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);Art.stars(ctx,9127,170,t);
    ctx.save();ctx.globalAlpha=0.16;Art.ell(ctx,640,350,470,300);ctx.fillStyle=Art.rg(ctx,640,350,470,'#8f6cf2','rgba(30,10,70,0)',0,0);ctx.fill();ctx.restore();
    if(this.phase>=6){
      Constellation.draw(ctx,640,320,1,t,{stars:this.stars},this.phase===7);
      UI.text(ctx,this.phase===7?Constellation.data().name:'Создай своё созвездие',640,48,38,'#fff3c0','center',true);
      UI.text(ctx,this.phase===7?'Сохранено на карте и в Книге приключений':'Перетаскивай звёзды • Название меняется касанием',640,95,21,'#d8f5ff','center',false);
      if(this.phase===6){Art.rr(ctx,945,120,290,440,28);ctx.fillStyle='rgba(17,12,51,0.55)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(184,255,240,0.35)';ctx.stroke();}
      return;
    }
    const hints=['Перетащи три острова в сияющие силуэты','Проведи лентой между соседними островами','Проведи нить через все розовые кольца','Покрути большую шестерёнку','Поверни зеркала и проведи луч до конца','Веди эхо по небу и найди шесть звёзд'];
    UI.text(ctx,'Созвездие друзей',640,42,36,'#fff3c0','center',true);UI.text(ctx,hints[this.phase],640,91,22,'#ffffff','center',false);
    CONSTELLATION_FRIENDS.forEach((id,i)=>{const x=455+i*74;ctx.save();ctx.globalAlpha=i<=this.phase?1:0.28;Art.ell(ctx,x,125,25,25,SF_COLORS[i]);Art.roundStar(ctx,x,125,i<this.phase?11:8,i<this.phase?'#ffffff':'#776c94','#2a1650');ctx.restore();});
    if(this.phase===0)for(let i=0;i<3;i++){const o=this.islands[i];this.island(ctx,{x:o.tx,y:o.ty},i,true);}
    if(this.phase>=1){const pairs=this.phase===1?this.links:[[0,1],[1,2]];for(let i=0;i<pairs.length;i++){const p=pairs[i];this.bridge(ctx,this.islands[p[0]],this.islands[p[1]],false,i);}}
    if(this.phase>=2){
      this.bridge(ctx,this.islands[0],this.islands[1],true,0);this.bridge(ctx,this.islands[1],this.islands[2],true,1);
      if(this.phase===2){const pts=[[this.islands[0].x,this.islands[0].y-15]].concat(this.hoops.slice(0,this.threadK));DeepGames.path(ctx,pts,'#fff0fa',7);this.hoops.forEach((h,i)=>{if(i<this.threadK)return;ctx.save();ctx.globalAlpha=i===this.threadK?1:0.45;ctx.beginPath();ctx.arc(h[0],h[1],27+(i===this.threadK?Math.sin(t*4)*4:0),0,Math.PI*2);ctx.lineWidth=6;ctx.strokeStyle=i===this.threadK?'#ffffff':'#ff9ad5';ctx.stroke();ctx.restore();});}
    }
    this.islands.forEach((o,i)=>this.island(ctx,o,i,false));
    if(this.phase===1&&this.drag&&this.drag.kind==='bridge'){const a=this.islands[this.drag.from];DeepGames.path(ctx,[[a.x,a.y],[this.drag.x,this.drag.y]],'#ffffff',10,[16,12]);}
    if(this.phase>=3){DeepGames.gear(ctx,640,335,82,'#d6a85e',this.gearAngle+t*(this.energy>=1?0.45:0),14);UI.progress(ctx,560,430,160,18,this.energy,'#ffd23f');}
    if(this.phase>=4){
      const pts=[[275,350],[480,270],[640,270],[800,270],[1015,350]];DeepGames.path(ctx,pts,'rgba(255,243,160,0.22)',8,[8,12]);let good=0;while(good<3&&this.mirrors[good]===this.mirrorGoal[good])good++;DeepGames.path(ctx,pts.slice(0,good+2),'#fff3a0',9);
      [480,640,800].forEach((x,i)=>{ctx.save();ctx.translate(x,270);ctx.rotate((this.mirrors[i]-this.mirrorGoal[i])*Math.PI/4);Art.ell(ctx,0,0,53,53,'rgba(184,255,240,0.12)');DeepGames.path(ctx,[[-34,0],[34,0]],'#d8f5ff',12);Art.sparkle(ctx,0,0,18,'#ffffff');ctx.restore();});Art.roundStar(ctx,1015,350,38,good===3?'#fff3a0':'#6c638d','#ffffff');
    }
    if(this.phase===5){
      this.stars.forEach((s,i)=>{ctx.save();ctx.globalAlpha=this.found[i]?1:0.12;Art.roundStar(ctx,s.x,s.y,this.found[i]?27:18,this.found[i]?s.color:'#a9a0c2','#ffffff');ctx.restore();});
      ctx.save();ctx.globalAlpha=0.65;ctx.beginPath();ctx.arc(this.echo.x,this.echo.y,Math.max(1,this.echoWave),0,Math.PI*2);ctx.lineWidth=7;ctx.strokeStyle='#b8fff0';ctx.stroke();ctx.globalAlpha=0.3;ctx.beginPath();ctx.arc(this.echo.x,this.echo.y,Math.max(1,this.echoWave-55),0,Math.PI*2);ctx.lineWidth=4;ctx.stroke();ctx.restore();DeepGames.knob(ctx,this.echo.x,this.echo.y,'#b8fff0',t,28);
    }
    const id=CONSTELLATION_FRIENDS[this.phase];Starfrontier.drawCharacter(ctx,id,135,585,id==='lentosvetiya'?0.38:0.46,t,{happy:true,solid:true});
    if(!this.drag){if(this.phase===0){const o=this.islands.find(q=>!q.placed);if(o)DeepGames.hand(ctx,[o.x,o.y],[o.tx,o.ty],t);}else if(this.phase===1){const p=[[0,1],[1,2]][this.links.length];if(p)DeepGames.hand(ctx,[this.islands[p[0]].x,this.islands[p[0]].y],[this.islands[p[1]].x,this.islands[p[1]].y],t);}else if(this.phase===2){const h=this.hoops[this.threadK],a=this.threadK?this.hoops[this.threadK-1]:[this.islands[0].x,this.islands[0].y];if(h)DeepGames.hand(ctx,a,h,t);}else if(this.phase===3)DeepGames.circleHand(ctx,640,335,108,t);else if(this.phase===4){const i=this.mirrors.findIndex((a,j)=>a!==this.mirrorGoal[j]);if(i>=0)DeepGames.hand(ctx,[[480,640,800][i],315],[[480,640,800][i],250],t);}else if(this.phase===5)DeepGames.hand(ctx,[this.echo.x,this.echo.y],[this.echo.x+150,this.echo.y-90],t);}
  },
  exit(){if(this.phase>=6&&Constellation.data().completed)Constellation.saveStars(this);},
};
