// Мастерская невозможных машин: направленные связи и настоящая цепная реакция.
'use strict';

const MACHINE_KINDS = ['gear','domino','spring','fan','bell','rocket','lamp','balloon'];
const MACHINE_TOOLS = [['move','Двигать'],['gear','Шестерёнка'],['domino','Домино'],['spring','Пружина'],['fan','Ветер'],['bell','Колокол'],['rocket','Ракета'],['lamp','Свет'],['balloon','Шарик'],['link','Связь'],['erase','Ластик']];

const MachineArt = {
  draw(ctx,o,age,t,icon) {
    const active=age>=0&&age<4,k=active?Math.min(1,age):0,c=SF_COLORS[o.variant%6];ctx.save();ctx.translate(o.x,o.y);if(icon)ctx.scale(0.82,0.82);
    if(!icon){ctx.save();ctx.globalAlpha=active?0.32:0.12;Art.ell(ctx,0,5,61,61);ctx.fillStyle=Art.rg(ctx,0,5,61,c,'rgba(255,255,255,0)',0,0);ctx.fill();ctx.restore();Art.ell(ctx,0,38,48,14,'rgba(8,8,30,0.32)');}
    if(o.kind==='starter'){
      Art.ell(ctx,0,13,48,25,'#633753');Art.ell(ctx,0,active?3:-5,40,25,active?'#ffb1c8':'#ff5f88');ctx.lineWidth=5;ctx.strokeStyle='#fff0f5';ctx.stroke();if(!icon)UI.text(ctx,'ПУСК',0,65,16,'#ffffff','center',true);
    }else if(o.kind==='gear')DeepGames.gear(ctx,0,0,42,'#d6a85e',active?age*4:0,14);
    else if(o.kind==='domino'){
      for(let i=0;i<3;i++){const tip=active?Math.max(0,Math.min(1,age*2-i*0.35)):0;ctx.save();ctx.translate(-27+i*27,18);ctx.rotate(tip*1.15);Art.rr(ctx,-9,-48,18,52,5);ctx.fillStyle=SF_COLORS[(o.variant+i)%6];ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();Art.ell(ctx,0,-34,3,3,'#fff');Art.ell(ctx,0,-14,3,3,'#fff');ctx.restore();}
    }else if(o.kind==='spring'){
      const jump=active?Math.sin(Math.min(1,age*1.2)*Math.PI)*95:0;ctx.beginPath();for(let i=0;i<=18;i++){const y=30-i*4,x=(i%2?-1:1)*18;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.lineWidth=6;ctx.strokeStyle='#b8fff0';ctx.stroke();Art.ell(ctx,0,-35-jump,19,19,c);Art.sparkle(ctx,5,-43-jump,7,'#ffffff');
    }else if(o.kind==='fan'){
      Art.ell(ctx,0,0,47,47,'rgba(184,255,240,0.12)');ctx.lineWidth=5;ctx.strokeStyle='#b8fff0';ctx.stroke();ctx.save();ctx.rotate(active?age*8:0);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(38,-28,33,9);ctx.quadraticCurveTo(17,25,0,0);ctx.fillStyle=c;ctx.fill();}ctx.restore();Art.ell(ctx,0,0,9,9,'#fff3a0');if(active)for(let i=0;i<3;i++)DeepGames.path(ctx,[[52, -20+i*20],[72+Math.sin(t*5+i)*8,-20+i*20]],'#d8f5ff',3);
    }else if(o.kind==='bell'){
      ctx.save();ctx.rotate(active?Math.sin(age*16)*0.18*Math.max(0,1-age/3):0);ctx.beginPath();ctx.moveTo(-39,24);ctx.quadraticCurveTo(-28,-35,0,-43);ctx.quadraticCurveTo(28,-35,39,24);ctx.closePath();ctx.fillStyle='#ffd23f';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#fff3c0';ctx.stroke();Art.ell(ctx,0,28,44,10,'#e8a64f');Art.ell(ctx,0,35,8,8,'#fff3a0');ctx.restore();if(active)for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(0,0,58+i*16,-0.8,0.8);ctx.lineWidth=4;ctx.strokeStyle='#fff3a0';ctx.stroke();}
    }else if(o.kind==='rocket'){
      const lift=active?Math.max(0,age-0.25)*75:0;ctx.translate(0,-lift);ctx.beginPath();ctx.moveTo(0,-55);ctx.quadraticCurveTo(35,-25,27,25);ctx.lineTo(-27,25);ctx.quadraticCurveTo(-35,-25,0,-55);ctx.fillStyle='#e8f4ff';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#7ee8ff';ctx.stroke();Art.ell(ctx,0,-17,12,15,'#7ee8ff');ctx.beginPath();ctx.moveTo(-25,5);ctx.lineTo(-42,32);ctx.lineTo(-20,25);ctx.moveTo(25,5);ctx.lineTo(42,32);ctx.lineTo(20,25);ctx.fillStyle=c;ctx.fill();if(active){ctx.beginPath();ctx.moveTo(-12,28);ctx.lineTo(0,65+Math.sin(t*12)*8);ctx.lineTo(12,28);ctx.fillStyle='#ffd23f';ctx.fill();}
    }else if(o.kind==='lamp'){
      if(active){ctx.save();ctx.globalAlpha=0.5;Art.ell(ctx,0,0,90,90);ctx.fillStyle=Art.rg(ctx,0,0,90,c,'rgba(255,255,255,0)',0,0);ctx.fill();ctx.restore();}Art.ell(ctx,0,-4,31,38,active?c:'#716a86');ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke();DeepGames.path(ctx,[[-13,30],[-13,44],[13,44],[13,30]],'#c3b7df',6);if(active)Art.sparkle(ctx,0,-5,45,'#ffffff');
    }else if(o.kind==='balloon'){
      const lift=active?age*42:0;ctx.translate(0,-lift);Art.ell(ctx,0,-17,34,43,c);ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();ctx.beginPath();ctx.moveTo(0,26);ctx.quadraticCurveTo(18,44,-5,65);ctx.lineWidth=3;ctx.strokeStyle='#fff0df';ctx.stroke();Art.ell(ctx,-10,-30,9,14,'rgba(255,255,255,0.45)',-0.4);
    }
    ctx.restore();
  },
};

const Workshop = {
  root(){return S.data.workshop;},slot(i){const r=this.root();return r.slots[M.clamp(i==null?r.active:i,0,2)];},
  select(i){this.root().active=M.clamp(i,0,2);S.save();},
  part(id,d){if(Number(id)===0)return{id:0,kind:'starter',x:95,y:355,variant:0};return(d||this.slot()).parts.find(o=>o.id===Number(id));},
  markCreated(){const d=this.slot(),r=this.root();d.created=true;if(!r.created){r.created=1;stat('workshopCreated');}else r.created=Math.min(1000000,r.created+1);},
  add(kind,x,y){const d=this.slot();if(!MACHINE_KINDS.includes(kind)||d.parts.length>=40||d.parts.filter(o=>o.kind===kind).length>=10){Sound.boing();return null;}x=M.clamp(Math.round(x/25)*25,175,1125);y=M.clamp(Math.round(y/25)*25,155,550);if(d.parts.some(o=>Math.hypot(o.x-x,o.y-y)<58)){Sound.boing();return null;}const o={id:d.nextId++,kind,x,y,variant:d.nextId%6,phase:d.nextId*0.73};d.parts.push(o);this.markCreated();Ach.check();S.save();Sound.pop(0.9+d.parts.length%5*0.05);return o;},
  addLink(a,b){const d=this.slot();a=Number(a);b=Number(b);if(a===b||!(a===0||this.part(a,d))||!this.part(b,d)||d.links.length>=64||d.links.some(l=>l.a===a&&l.b===b)||d.links.filter(l=>l.a===a).length>=3){Sound.boing();return null;}d.links.push({a,b});this.markCreated();Ach.check();S.save();Sound.chime(1.05);return d.links[d.links.length-1];},
  erasePart(id){const d=this.slot(),i=d.parts.findIndex(o=>o.id===id);if(i<0)return false;d.parts.splice(i,1);d.links=d.links.filter(l=>l.a!==id&&l.b!==id);S.save();Sound.pop(0.65);return true;},
  eraseLink(a,b){const d=this.slot(),i=d.links.findIndex(l=>l.a===a&&l.b===b);if(i<0)return false;d.links.splice(i,1);S.save();Sound.pop(0.65);return true;},
  outgoing(id,d){return(d||this.slot()).links.filter(l=>l.a===Number(id));},
  point(l,k,d){const a=this.part(l.a,d),b=this.part(l.b,d);if(!a||!b)return null;const q=1-k,mx=(a.x+b.x)/2,my=(a.y+b.y)/2-45;return{x:q*q*a.x+2*q*k*mx+k*k*b.x,y:q*q*a.y+2*q*k*my+k*k*b.y};},
  start(scene){const d=this.slot();this.stop(scene);scene.running=true;scene.finished=false;scene.time=0;scene.runtime={};scene.activated=new Set();scene.chain=0;scene.queue=[];scene.packets=[];d.plays++;this.activate(0,scene);S.save();Sound.rumble(0.4);},
  stop(scene){scene.running=false;if(scene.queue)scene.queue.length=0;if(scene.packets)scene.packets.length=0;},
  activate(id,scene){
    if(!scene.running)return;const d=this.slot(),count=id===0?1:((scene.runtime[id]&&scene.runtime[id].count)||0)+1;if(id!==0&&count>2)return;
    if(id!==0){const p=this.part(id,d);if(!p)return;scene.runtime[id]={age:0,count};if(!scene.activated.has(id)){scene.activated.add(id);scene.chain++;if(scene.chain>d.bestChain)d.bestChain=scene.chain;if(scene.chain>=6&&(S.data.stats.workshopChain||0)<1)stat('workshopChain');G.burst(p.x,p.y,{kind:'star',n:10,colors:[SF_COLORS[p.variant%6],'#ffffff'],speed:120});if(p.kind==='bell')Sound.chime(1.35);else if(p.kind==='spring')Sound.boing();else if(p.kind==='rocket'||p.kind==='fan')Sound.whoosh();else Sound.pop(1+p.kind.length*0.02);}}
    for(const l of this.outgoing(id,d)){const a=this.part(l.a,d),b=this.part(l.b,d);if(!a||!b)continue;const duration=0.32+Math.hypot(b.x-a.x,b.y-a.y)/520;scene.packets.push({a:l.a,b:l.b,start:scene.time,duration});scene.queue.push({at:scene.time+duration,to:l.b});}
    Ach.check();S.save();
  },
  update(scene,dt){if(!scene.running)return;scene.time+=dt;for(const k in scene.runtime)scene.runtime[k].age+=dt;for(let i=scene.queue.length-1;i>=0;i--)if(scene.queue[i].at<=scene.time){const id=scene.queue[i].to;scene.queue.splice(i,1);this.activate(id,scene);}for(let i=scene.packets.length-1;i>=0;i--)if(scene.time>scene.packets[i].start+scene.packets[i].duration+0.12)scene.packets.splice(i,1);if(!scene.queue.length&&!scene.packets.length&&scene.time>0.8){scene.running=false;scene.finished=true;S.save();Sound.chime(1.2);}},
};

G.scenes.workshopSlots={
  enter(){if(!Constellation.data().completed){G.go('map');return;}UI.add(this,{x:G.view.x0+70,y:70,r:46,icon:'back',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;},onTap:()=>G.go('sandboxHub')});Voice.say('Выбирай одну из трёх машин. Детали, связи и лучший запуск сохраняются.');},
  down(x,y){if(y<175||y>570)return;[350,640,930].forEach((cx,i)=>{if(Math.abs(x-cx)<135){Workshop.select(i);G.go('impossibleWorkshop');}});},
  draw(ctx){const t=G.t,v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#11102d');g.addColorStop(1,'#483158');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);Art.stars(ctx,8221,110,t);UI.text(ctx,'Мастерская невозможных машин',640,65,38,'#fff3c0','center',true);UI.text(ctx,'Три машины • Детали и связи сохраняются',640,112,21,'#d8f5ff','center',false);
    [350,640,930].forEach((x,i)=>{const d=Workshop.slot(i),active=Workshop.root().active===i;Art.rr(ctx,x-140,175,280,370,30);ctx.fillStyle='rgba(255,252,238,0.96)';ctx.fill();ctx.lineWidth=active?8:5;ctx.strokeStyle=active?'#ffd23f':SF_COLORS[i];ctx.stroke();Art.rr(ctx,x-125,195,250,205,22);ctx.fillStyle='#24213f';ctx.fill();ctx.save();ctx.beginPath();ctx.rect(x-125,195,250,205);ctx.clip();for(const l of d.links.slice(0,20)){const a=Workshop.part(l.a,d),b=Workshop.part(l.b,d);if(a&&b)DeepGames.path(ctx,[[x+(a.x-640)*0.18,300+(a.y-350)*0.18],[x+(b.x-640)*0.18,300+(b.y-350)*0.18]],'#7ee8ff',3);}for(const o of d.parts.slice(0,12)){ctx.save();ctx.translate(x+(o.x-640)*0.18,300+(o.y-350)*0.18);ctx.scale(0.28,0.28);MachineArt.draw(ctx,Object.assign({},o,{x:0,y:0}),999,t,false);ctx.restore();}ctx.restore();if(!d.parts.length)MachineArt.draw(ctx,{kind:'gear',x,y:295,variant:i},999,t,false);UI.text(ctx,d.name,x,435,27,'#4b3168','center',false);UI.text(ctx,d.parts.length?d.parts.length+' деталей • рекорд '+d.bestChain:'Новая пустая машина',x,478,18,'#725581','center',false);UI.text(ctx,active?'Продолжить':'Открыть',x,518,20,'#8f6cf2','center',true);});UI.text(ctx,'Соединяй детали и нажимай «Пуск»',640,615,22,'#fff3c0','center',false);}
};

G.scenes.impossibleWorkshop={
  enter(){if(!Constellation.data().completed){G.go('map');return;}this.tool='gear';this.drag=null;this.pending=null;this.hover={x:640,y:350};this.running=false;this.finished=false;this.time=0;this.runtime={};this.activated=new Set();this.chain=0;this.queue=[];this.packets=[];
    UI.add(this,{x:G.view.x0+70,y:65,r:43,icon:'back',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;b.y=65;},onTap:()=>{Workshop.stop(this);S.save();G.go('sandboxHub');}});
    UI.add(this,{x:225,y:65,w:215,h:56,label:'3 машины',icon:'tower',iconX:-75,fontSize:21,color:'#b07cff',onTap:()=>{Workshop.stop(this);S.save();G.go('workshopSlots');}});
    this.runBtn=UI.add(this,{x:1090,y:65,w:240,h:62,label:'Пуск',icon:'next',iconX:-82,fontSize:25,color:'#41d982',pulse:true,onTap:()=>{if(this.running){Workshop.stop(this);}else Workshop.start(this);this.syncUI();}});
    this.tools=MACHINE_TOOLS.map((def,i)=>UI.add(this,{x:137+i*100.5,y:659,r:39,color:def[0]==='erase'?'#ff9a70':'#66558f',draw:(ctx,b)=>{MachineArt.draw(ctx,{kind:def[0]==='move'||def[0]==='link'||def[0]==='erase'?'gear':def[0],x:0,y:0,variant:i},999,G.t,true);if(def[0]==='move')Art.icon(ctx,'move',0,0,0.8,G.t);else if(def[0]==='link'){Art.ell(ctx,0,0,31,31,'#514675');DeepGames.path(ctx,[[-22,12],[20,-12]],'#b8fff0',6);Art.ell(ctx,-22,12,6,6,'#fff');Art.ell(ctx,20,-12,6,6,'#fff');}else if(def[0]==='erase'){ctx.save();ctx.rotate(-0.5);Art.rr(ctx,-24,-13,48,27,6);ctx.fillStyle='#ff9a70';ctx.fill();ctx.restore();}UI.text(ctx,def[1],0,51,12,'#fff','center',true);},onTap:()=>{if(this.running)return;this.tool=def[0];this.pending=null;this.drag=null;this.syncUI();Sound.pop(1);}}));this.syncUI();Voice.say('Поставь детали и соедини их стрелками. Большая красная кнопка запускает энергию по твоей машине!');
  },
  syncUI(){this.runBtn.label=this.running?'Стоп':'Пуск';this.runBtn.icon=this.running?'replay':'next';this.runBtn.pulse=!this.running;for(let i=0;i<this.tools.length;i++){this.tools[i].hidden=this.running;this.tools[i].pulse=!this.running&&MACHINE_TOOLS[i][0]===this.tool;}},
  hint(){if(this.running)return 'Энергия идёт по стрелкам • Сработало: '+this.chain;return{move:'Перетаскивай детали',gear:'Поставь шестерёнку на стол',domino:'Домино передаёт толчок дальше',spring:'Пружина подбрасывает шар',fan:'Вентилятор создаёт ветер',bell:'Колокол звенит при энергии',rocket:'Ракета взлетает при запуске',lamp:'Лампа загорается от энергии',balloon:'Шарик поднимается вверх',link:'Коснись начала, затем конца стрелки',erase:'Коснись детали или стрелки'}[this.tool];},
  hit(x,y){if(Math.hypot(x-95,y-355)<65)return Workshop.part(0);const d=Workshop.slot();for(let i=d.parts.length-1;i>=0;i--)if(Math.hypot(x-d.parts[i].x,y-d.parts[i].y)<62)return d.parts[i];return null;},
  hitLink(x,y){const d=Workshop.slot();let best=null,bd=26;for(const l of d.links)for(let i=0;i<=14;i++){const p=Workshop.point(l,i/14,d);if(p){const dd=Math.hypot(x-p.x,y-p.y);if(dd<bd){bd=dd;best=l;}}}return best;},
  down(x,y){if(this.running||y<125||y>590)return;this.hover={x,y};if(this.tool==='erase'){const o=this.hit(x,y);if(o&&o.id!==0){Workshop.erasePart(o.id);delete this.runtime[o.id];return;}const l=this.hitLink(x,y);if(l)Workshop.eraseLink(l.a,l.b);return;}if(this.tool==='link'){const o=this.hit(x,y);if(!o){Sound.boing();return;}if(this.pending==null){this.pending=o.id;Sound.pop(1);}else if(this.pending!==o.id){Workshop.addLink(this.pending,o.id);this.pending=null;}return;}if(this.tool==='move'){const o=this.hit(x,y);if(o&&o.id!==0)this.drag={id:o.id,dx:o.x-x,dy:o.y-y};return;}const o=Workshop.add(this.tool,x,y);if(o){this.runtime[o.id]={age:0.15,count:0};G.burst(o.x,o.y,{kind:'star',n:8,colors:[SF_COLORS[o.variant],'#fff'],speed:90});}},
  move(x,y){this.hover={x,y};if(!this.drag)return;const o=Workshop.part(this.drag.id);if(!o)return;o.x=M.clamp(x+this.drag.dx,175,1125);o.y=M.clamp(y+this.drag.dy,155,550);},
  up(){if(this.drag){const o=Workshop.part(this.drag.id);if(o){o.x=M.clamp(Math.round(o.x/25)*25,175,1125);o.y=M.clamp(Math.round(o.y/25)*25,155,550);}this.drag=null;S.save();}},
  update(dt){Workshop.update(this,dt);this.runBtn.label=this.running?'Стоп':'Пуск';for(const b of this.tools)b.hidden=this.running;},
  drawLink(ctx,l){const d=Workshop.slot(),pts=[];for(let i=0;i<=18;i++){const p=Workshop.point(l,i/18,d);if(p)pts.push([p.x,p.y]);}DeepGames.path(ctx,pts,'rgba(126,232,255,0.52)',7);const p=Workshop.point(l,0.82,d),q=Workshop.point(l,0.88,d);if(p&&q){const a=Math.atan2(q.y-p.y,q.x-p.x);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(a);DeepGames.path(ctx,[[-12,-8],[0,0],[-12,8]],'#b8fff0',4);ctx.restore();}},
  draw(ctx){const d=Workshop.slot(),t=G.t,v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#161333');g.addColorStop(1,'#4c355d');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);Art.stars(ctx,9921,80,t);Art.rr(ctx,55,125,1170,455,32);ctx.fillStyle='rgba(40,34,67,0.88)';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#8c7094';ctx.stroke();ctx.save();ctx.globalAlpha=0.12;for(let x=100;x<1200;x+=50)DeepGames.path(ctx,[[x,145],[x,555]],'#d8f5ff',2);for(let y=150;y<560;y+=50)DeepGames.path(ctx,[[75,y],[1205,y]],'#d8f5ff',2);ctx.restore();
    for(const l of d.links)this.drawLink(ctx,l);for(const p of this.packets){const k=M.clamp((this.time-p.start)/p.duration,0,1),q=Workshop.point(p,k,d);if(q){ctx.save();ctx.globalAlpha=0.25;Art.ell(ctx,q.x,q.y,30,30,'#fff3a0');ctx.restore();Art.roundStar(ctx,q.x,q.y,13,'#fff3a0','#fff');}}
    MachineArt.draw(ctx,Workshop.part(0),this.running?0:999,t,false);for(const o of d.parts)MachineArt.draw(ctx,o,this.runtime[o.id]?this.runtime[o.id].age:999,t,false);
    if(this.pending!=null){const a=Workshop.part(this.pending);if(a){DeepGames.path(ctx,[[a.x,a.y],[this.hover.x,this.hover.y]],'#fff3a0',7,[8,9]);Art.sparkle(ctx,a.x,a.y,65,'#fff3a0');}}
    UI.text(ctx,d.name,640,28,29,'#fff3c0','center',true);UI.text(ctx,this.running?'Цепь: '+this.chain+' / '+d.parts.length:'Рекорд: '+d.bestChain+' • '+d.parts.length+' / 40 деталей',640,92,19,'#fff','center',false);
    if(!d.parts.length){MachineArt.draw(ctx,{kind:'gear',x:430,y:350,variant:0},0,t,false);DeepGames.hand(ctx,[235,620],[430,350],t);UI.text(ctx,'Поставь деталь, затем соедини её с красной кнопкой',700,510,22,'#fff','center',true);}
    if(!this.running){Art.rr(ctx,32,609,1216,105,28);ctx.fillStyle='rgba(17,11,45,0.85)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(184,255,240,0.28)';ctx.stroke();UI.text(ctx,this.hint(),640,605,18,'#fff','center',true);}else UI.text(ctx,this.hint(),640,645,26,'#fff3c0','center',true);
  },
  exit(){Workshop.stop(this);S.save();},
};
