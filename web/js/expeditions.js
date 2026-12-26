// Ракетные экспедиции: единый цикл ангар → сборка → полёт → помощь героям → новая деталь.
'use strict';

const EXPEDITION_MISSIONS = [
  {id:'nyam',planet:'nyam',title:'Сладкий сигнал',heroes:['dark','light'],problem:'Дракоша и Пушок готовят праздник для друзей. Помоги им закончить приготовления!',games:['cake','sling'],duration:18,reward:{kind:'special',value:'fins',name:'Крылья',description:'С крыльями ракета слушается пальца гораздо легче.'}},
  {id:'water',planet:'water',title:'Жемчужный маршрут',heroes:['bulk'],requires:{special:'fins'},problem:'Бульк хочет вернуть жемчужинки в подводный сад. До Акварии летим с новыми крыльями!',games:['dive','shells'],duration:22,reward:{kind:'tank',value:'large',name:'Большой бак',description:'Больше энергии для дальней экспедиции в Робоград.'}},
  {id:'robo',planet:'robo',title:'Город без света',heroes:['vintik'],requires:{tank:'large'},problem:'Винтик ждёт помощи: роботы остановились, а городские провода перепутались.',games:['robot','wires'],duration:26,reward:{kind:'special',value:'shield',name:'Защитный модуль',description:'Щит бережёт энергию ракеты при столкновении с облаками.'}},
  {id:'fire',planet:'fire',title:'Безопасный огонь',heroes:['ugolek'],requires:{special:'shield'},problem:'Уголёк хочет потушить опасную лаву и разжечь добрый костёр для друзей.',games:['lava','campfire'],duration:24,reward:{kind:'hull',value:'heavy',name:'Жаропрочный корпус',description:'Крепкий корпус даёт ракете дополнительную защиту.'}},
  {id:'wind',planet:'wind',title:'Ветер для друзей',heroes:['veter'],requires:{hull:'heavy'},problem:'Ветерок запутал воздушные змеи и кораблики. Помоги вернуть им добрый ветер!',games:['kite','sail'],duration:24,reward:{kind:'engine',value:'liquid',name:'Жидкостный двигатель',description:'Новый двигатель помогает ракете лететь быстрее.'}},
  {id:'ice',planet:'ice',title:'Снежный праздник',heroes:['snezhok'],requires:{engine:'liquid'},problem:'Снежок готовит праздник: нужен снеговик и безопасная дорога для пингвинов.',games:['snowman','floes'],duration:25,reward:{kind:'hull',value:'light',name:'Лёгкий корпус',description:'С лёгким корпусом ракета ещё лучше слушается пальца.'}},
  {id:'rainbow',planet:'rainbow',title:'Потерянные краски',heroes:['raduzhok'],requires:{hull:'light'},problem:'Радужок потерял цвета. Верни краски радуге и разложи их по баночкам!',games:['rainbowpaint','colorjars'],duration:25,reward:{kind:'hull',value:'rainbow',name:'Радужный корпус',description:'Радужная ракета замечает звёзды издалека.'}},
  {id:'jungle',planet:'jungle',title:'Праздник в джунглях',heroes:['listik'],requires:{hull:'rainbow'},problem:'Листик зовёт друзей домой: покачайся на лианах и помоги с бананами!',games:['vines','bananas'],duration:26,reward:{kind:'tank',value:'giant',name:'Огромный бак',description:'Целых семь единиц энергии для дальних перелётов.'}},
  {id:'flower',planet:'flower',title:'Цветы для Медка',heroes:['medok'],requires:{tank:'giant'},problem:'Медок хочет разбудить цветы и собрать букет для пчёлок.',games:['bee','bouquet'],duration:26,reward:{kind:'capsule',value:'garden',name:'Садовая капсула',description:'Садовая капсула получает от каждой звезды больше энергии.'}},
  {id:'sand',planet:'sand',title:'Тайны каравана',heroes:['finik'],requires:{capsule:'garden'},problem:'Финик ищет древние находки и потерянные узоры каравана.',games:['dig','pattern'],duration:27,reward:{kind:'engine',value:'vacuum',name:'Космический двигатель',description:'Даже без энергии ракета уверенно продолжает путь.'}},
  {id:'shroom',planet:'shroom',title:'Светящийся лес',heroes:['svetlyachok'],requires:{engine:'vacuum'},problem:'Светлячок зажигает лес: собери огоньки и помоги друзьям на грибных холмах.',games:['fireflies','shroomjump'],duration:27,reward:{kind:'capsule',value:'lantern',name:'Лунная капсула',description:'Лунный свет даёт ракете дополнительную энергию.'}},
  {id:'night',planet:'night',title:'Друзья в темноте',heroes:['tenek'],requires:{capsule:'lantern'},problem:'Тенёк ищет друзей в темноте. Посвети фонариком и разбуди совушек!',games:['flashlight','owls'],duration:28,reward:{kind:'engine',value:'star',name:'Звёздный двигатель',description:'Самый быстрый двигатель с ярким звёздным пламенем.'}}
];

const EXPEDITION_SECTORS=[
  {title:'Первые маршруты',missions:['nyam','water','robo']},
  {title:'Планеты стихий',missions:['fire','wind','ice']},
  {title:'Живые миры',missions:['rainbow','jungle','flower']},
  {title:'Дальний свет',missions:['sand','shroom','night']}
];

const Expeditions={
  data(){return S.data.expeditions;},
  mission(id){return EXPEDITION_MISSIONS.find(m=>m.id===(id||this.data().selected))||EXPEDITION_MISSIONS[0];},
  index(id){return EXPEDITION_MISSIONS.findIndex(m=>m.id===(id||this.data().selected));},
  unlocked(id){const i=this.index(id);return i===0||this.data().completed.includes(id)||this.data().completed.includes(EXPEDITION_MISSIONS[i-1].id);},
  next(){return EXPEDITION_MISSIONS.find(m=>!this.data().completed.includes(m.id))||EXPEDITION_MISSIONS[EXPEDITION_MISSIONS.length-1];},
  select(id){if(!this.unlocked(id))return false;this.data().selected=id;S.save();return true;},
  migrateLegacy(){
    const d=this.data();if(d.legacyMigrated)return;
    for(const m of EXPEDITION_MISSIONS)if(PS(m.planet).beacon){if(!d.completed.includes(m.id))d.completed.push(m.id);if(!d.rewards.includes(m.id))d.rewards.push(m.id);this.unlockReward(m);}
    d.legacyMigrated=true;d.selected=this.next().id;S.save();
  },
  rocketDesign(){
    const d=this.data().design,parts={};
    if(d.engine)parts.s1engine=d.engine;if(d.tank)parts.s1tank=d.tank;if(d.hull)parts.s1hull=d.hull;
    if(d.capsule)parts.capsule=d.capsule;if(d.special==='fins')parts.s1aux='fins';if(d.special==='shield')parts.shield='standard';
    parts.guidance='precision';return{parts,extras:[],nextExtra:1};
  },
  requiredIssue(){
    const d=this.data().design,m=this.mission(),names={engine:'двигатель',tank:'бак',hull:'корпус',capsule:'капсулу'};
    for(const kind of ['engine','tank','hull','capsule'])if(!d[kind])return{kind,text:'Перетащи на ракету '+names[kind]+'.'};
    if(m.requires)for(const kind of Object.keys(m.requires))if(d[kind]!==m.requires[kind]){
      const name=this.partName(kind,m.requires[kind]);
      return{kind,text:'Для этого маршрута нужна деталь: '+name+'. Перетащи её на ракету.'};
    }
    return null;
  },
  install(kind,value){
    if(!this.data().unlocked[kind]||!this.data().unlocked[kind].includes(value))return false;
    this.data().design[kind]=value;S.save();Sound.snap();return true;
  },
  cyclePalette(scene,kind){
    const values=this.data().unlocked[kind]||[];if(values.length<2){Sound.pop(1);return;}
    const cur=scene.palette[kind]||values[0];scene.palette[kind]=values[(values.indexOf(cur)+1)%values.length];Sound.pop(1.08);
  },
  arrive(id){this.data().run={id,stage:0};S.data.planet=this.mission(id).planet;PS(S.data.planet).visited=true;S.save();},
  miniGameActive(key){const r=this.data().run,m=r&&this.mission(r.id);return!!(m&&m.games[r.stage]===key);},
  inMission(){return!!this.data().run;},
  winMiniGame(scene){
    const r=this.data().run;if(!r)return;r.stage=Math.min(2,r.stage+1);S.save();
    scene.again.hidden=true;
    scene.expeditionNext=UI.add(scene,{x:640,y:150,w:340,h:68,clean:true,label:r.stage>=2?'Получить деталь':'Продолжить',icon:'next',iconX:-125,fontSize:24,color:'#ffd23f',textColor:'#25324a',pulse:true,onTap:()=>this.continueAfterGame()});
  },
  continueAfterGame(){const r=this.data().run;if(!r){G.go('expeditionHangar');return;}G.go(r.stage>=2?'expeditionReward':'expeditionMission',{id:r.id});},
  unlockReward(m){const list=this.data().unlocked[m.reward.kind];if(!list.includes(m.reward.value))list.push(m.reward.value);},
  claimReward(id){
    const d=this.data(),m=this.mission(id);if(!d.completed.includes(m.id))d.completed.push(m.id);if(!d.rewards.includes(m.id))d.rewards.push(m.id);
    this.unlockReward(m);d.run=null;const next=this.next();d.selected=next.id;S.save();
  },
  partIcon(ctx,kind,value,x,y,s){
    if(kind==='special'){if(value==='fins')RocketArt.part(ctx,'aux','fins',x,y,s);else if(value==='shield')RocketArt.part(ctx,'shield','standard',x,y,s);return;}
    RocketArt.part(ctx,kind,value,x,y,s);
  },
  partName(kind,value){
    const names={'special:fins':'Крылья','special:shield':'Щит','tank:small':'Бак','tank:large':'Большой бак','tank:giant':'Огромный бак','engine:solid':'Двигатель','engine:liquid':'Жидкостный двигатель','engine:vacuum':'Космический двигатель','engine:star':'Звёздный двигатель','hull:standard':'Корпус','hull:heavy':'Жаропрочный корпус','hull:light':'Лёгкий корпус','hull:rainbow':'Радужный корпус','capsule:crew':'Капсула','capsule:garden':'Садовая капсула','capsule:lantern':'Лунная капсула'};
    return names[kind+':'+value]||{engine:'Двигатель',tank:'Бак',hull:'Корпус',capsule:'Капсула'}[kind]||kind;
  },
  paletteName(kind,value){
    const names={'special:fins':'Крылья','special:shield':'Щит','engine:solid':'Двигатель','engine:liquid':'Жидкостный','engine:vacuum':'Космический','engine:star':'Звёздный','tank:small':'Бак','tank:large':'Большой бак','tank:giant':'Огромный бак','hull:standard':'Корпус','hull:heavy':'Жаропрочный','hull:light':'Лёгкий','hull:rainbow':'Радужный','capsule:crew':'Капсула','capsule:garden':'Садовая','capsule:lantern':'Лунная'};
    return names[kind+':'+value]||this.partName(kind,value);
  },
  space(ctx,seed){
    const v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#091326');g.addColorStop(1,'#1c3049');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);
    ctx.save();ctx.globalAlpha=0.45;Art.stars(ctx,seed||733,55,G.t);ctx.restore();
  },
  planetBackdrop(ctx,mission){
    const pd=PLANET_BY_ID[mission.planet],v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,pd.sky[0]);g.addColorStop(1,pd.sky[1]);ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);
    ctx.save();ctx.globalAlpha=0.22;Art.stars(ctx,120+Expeditions.index(mission.id),28,G.t);ctx.restore();
    Art.ell(ctx,640,790,940,300,pd.ground[1]);Art.ell(ctx,640,835,980,280,pd.ground[0]);
  },
  button(scene,o){return UI.add(scene,Object.assign({clean:true},o));},
  back(scene,target){return this.button(scene,{x:G.view.x0+64,y:60,r:38,icon:'back',color:'#344b68',place:b=>{b.x=G.view.x0+64;},onTap:()=>G.go(target)});}
};

G.scenes.expeditionHangar={
  enter(){
    const d=Expeditions.data(),next=Expeditions.next();if(!Expeditions.unlocked(d.selected))d.selected=next.id;
    Expeditions.button(this,{x:640,y:650,w:310,h:70,label:'К экспедиции',icon:'next',iconX:-116,fontSize:26,color:'#ffd23f',textColor:'#25324a',onTap:()=>G.go('expeditionMap')});
    Expeditions.button(this,{x:1080,y:650,w:270,h:56,label:'Свободная сборка',fontSize:19,color:'#344b68',onTap:()=>G.go('impossibleWorkshop',{returnScene:'expeditionHangar'})});
    Expeditions.button(this,{x:G.view.x1-64,y:60,r:38,icon:'memory',color:'#344b68',place:b=>{b.x=G.view.x1-64;},onTap:()=>G.go('adventures')});
    Voice.say('Это наш ангар. Здесь живут ракета и все её детали. Выбирай экспедицию!');
  },
  down(x,y){if(x>430&&x<850&&y>130&&y<575){Expeditions.select(Expeditions.data().selected);G.go('expeditionBuild');}},
  draw(ctx){
    const t=G.t,v=G.view,d=Expeditions.data(),m=Expeditions.mission(),friend=m.heroes[0],g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#0d192c');g.addColorStop(1,'#263e52');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);
    Art.rr(ctx,390,85,500,500,80);ctx.fillStyle='#081427';ctx.fill();ctx.save();ctx.globalAlpha=0.35;Art.stars(ctx,818,35,t);ctx.restore();
    ctx.fillStyle='#314e60';ctx.fillRect(v.x0,575,v.x1-v.x0,145);ctx.fillStyle='#456679';ctx.fillRect(370,575,540,14);
    const design=Expeditions.rocketDesign(),empty=!Object.keys(design.parts).some(k=>k!=='guidance');if(empty){ctx.save();ctx.globalAlpha=0.2;RocketArt.rocket(ctx,{parts:{s1engine:'solid',s1tank:'small',s1hull:'standard',capsule:'crew'}},1,640,560,1.28,{});ctx.restore();}else RocketArt.rocket(ctx,design,1,640,560,1.28,{});
    Art.astronaut(ctx,250,600,0.92,{t,anim:'wave',at:t});Art.dragon(ctx,1050,595,0.53,{kind:friend,t,happy:true,look:-1});
    UI.text(ctx,'Ангар',65,45,30,'#f4f7fb','left',false);UI.text(ctx,m.title,65,84,18,'#a9c3d8','left',false);
    if(empty){Art.rr(ctx,475,105,330,48,24);ctx.fillStyle='rgba(255,255,255,0.92)';ctx.fill();UI.text(ctx,'Коснись ракеты и собери её',640,130,18,'#30445d','center',false);}
  }
};

G.scenes.expeditionMap={
  enter(){
    Expeditions.back(this,'expeditionHangar');this.pos=[[300,410],[640,285],[980,410]];this.sector=Math.max(0,Math.floor(Expeditions.index()/3));
    const turn=dir=>{this.sector=(this.sector+dir+EXPEDITION_SECTORS.length)%EXPEDITION_SECTORS.length;Sound.pop(1+dir*.08);};
    Expeditions.button(this,{x:74,y:380,r:43,icon:'back',color:'#344b68',onTap:()=>turn(-1)});
    Expeditions.button(this,{x:1206,y:380,r:43,icon:'next',color:'#344b68',onTap:()=>turn(1)});
    Voice.say('Выбери планету. Стрелки открывают другие сектора галактики.');
  },
  down(x,y){
    const ids=EXPEDITION_SECTORS[this.sector].missions;
    for(let i=0;i<ids.length;i++){const id=ids[i],[px,py]=this.pos[i];if(Math.hypot(x-px,y-py)<110){if(Expeditions.unlocked(id)){Expeditions.select(id);G.go('expeditionBuild');}else Sound.boing();return;}}
  },
  draw(ctx){
    const t=G.t,sector=EXPEDITION_SECTORS[this.sector];Expeditions.space(ctx,918+this.sector);UI.text(ctx,sector.title,640,52,32,'#f4f7fb','center',false);UI.text(ctx,'Сектор '+(this.sector+1)+' из '+EXPEDITION_SECTORS.length,640,90,17,'#a9c3d8','center',false);
    ctx.save();ctx.beginPath();ctx.moveTo(300,410);ctx.quadraticCurveTo(450,240,640,285);ctx.quadraticCurveTo(830,240,980,410);ctx.lineWidth=4;ctx.setLineDash([7,13]);ctx.strokeStyle='rgba(169,195,216,0.32)';ctx.stroke();ctx.restore();
    sector.missions.forEach((id,i)=>{
      const m=Expeditions.mission(id),pd=PLANET_BY_ID[m.planet],[x,y]=this.pos[i],open=Expeditions.unlocked(id),done=Expeditions.data().completed.includes(id),selected=Expeditions.data().selected===id;
      ctx.save();if(!open)ctx.globalAlpha=0.35;if(selected&&open){ctx.beginPath();ctx.arc(x,y,91+Math.sin(t*3)*4,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle='#ffd23f';ctx.stroke();}
      Depth.planet(ctx,x,y,67,pd.sky[2],pd.ground[1],null,t);if(open)Art.dragon(ctx,x+56,y+55,0.16,{kind:m.heroes[0],t,happy:done});else Art.icon(ctx,'lock',x,y,0.8,t);ctx.restore();
      UI.text(ctx,pd.name,x,y+112,23,open?'#f4f7fb':'#71869c','center',false);UI.text(ctx,done?'Деталь получена':open?m.title:'Маршрут закрыт',x,y+142,15,done?'#7ee8c1':'#a9c3d8','center',false);
    });
    for(let i=0;i<EXPEDITION_SECTORS.length;i++)Art.ell(ctx,610+i*20,610,5,5,i===this.sector?'#ffd23f':'#344b68');
    UI.text(ctx,'Коснись планеты — затем подготовь ракету',640,665,18,'#a9c3d8','center',false);
  }
};


G.scenes.expeditionBuild={
  enter(){
    const d=Expeditions.data();this.mission=Expeditions.mission();this.drag=null;this.message='';this.missing=null;this.palette={};
    this.kinds=['engine','tank','hull','capsule'];if(d.unlocked.special.length)this.kinds.push('special');
    for(const kind of this.kinds)this.palette[kind]=d.design[kind]||d.unlocked[kind][0];
    if(this.mission.requires)for(const kind of Object.keys(this.mission.requires))this.palette[kind]=this.mission.requires[kind];
    Expeditions.back(this,'expeditionMap');
    Expeditions.button(this,{x:1080,y:60,w:240,h:64,label:'Пуск',icon:'next',iconX:-80,fontSize:27,color:'#ffd23f',textColor:'#25324a',onTap:()=>this.tryLaunch()});
    Voice.say('Подготовим ракету к экспедиции. Перетащи детали на неё. Если всё готово — нажимай пуск!');
  },
  paletteX(i){return 640-(this.kinds.length-1)*116/2+i*116;},
  paletteAt(x,y){if(y<607||y>714)return-1;for(let i=0;i<this.kinds.length;i++)if(Math.abs(x-this.paletteX(i))<53)return i;return-1;},
  down(x,y){const i=this.paletteAt(x,y);if(i<0)return;const kind=this.kinds[i];this.drag={kind,value:this.palette[kind],x,y,sx:x,sy:y,moved:false};},
  move(x,y){if(!this.drag)return;this.drag.x=x;this.drag.y=y;if(Math.hypot(x-this.drag.sx,y-this.drag.sy)>8)this.drag.moved=true;},
  up(x,y){const d=this.drag;if(!d)return;this.drag=null;if(!d.moved){Expeditions.cyclePalette(this,d.kind);return;}if(x>420&&x<860&&y>130&&y<580){if(Expeditions.install(d.kind,d.value)){this.message='';this.missing=null;G.burst(x,y,{kind:'star',n:8,colors:['#ffd23f','#7ee8ff'],speed:80});}}else Sound.boing();},
  tryLaunch(){const issue=Expeditions.requiredIssue();if(issue){this.message=issue.text;this.missing=issue.kind;Sound.boing();Voice.say(issue.text);return;}G.go('expeditionFlight');},
  draw(ctx){
    const t=G.t,v=G.view,d=Expeditions.data(),m=this.mission,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#101d31');g.addColorStop(1,'#29475b');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);
    ctx.save();ctx.globalAlpha=0.2;Art.stars(ctx,331,38,t);ctx.restore();
    UI.text(ctx,m.title,640,38,28,'#f4f7fb','center',false);UI.text(ctx,PLANET_BY_ID[m.planet].name+' • подготовка ракеты',640,76,16,'#a9c3d8','center',false);
    const req=m.requires&&Object.keys(m.requires)[0],goal=req?'Нужно: '+Expeditions.partName(req,m.requires[req]):'Четыре основные детали';
    Art.rr(ctx,55,145,285,122,24);ctx.fillStyle='rgba(8,20,39,0.66)';ctx.fill();UI.text(ctx,'Цель экспедиции',198,175,17,'#a9c3d8','center',false);UI.wrap(ctx,goal,198,220,245,18,'#f4f7fb',25);
    ctx.fillStyle='#3b5a6c';ctx.fillRect(420,560,440,18);ctx.fillStyle='#547386';ctx.fillRect(460,578,16,25);ctx.fillRect(804,578,16,25);
    if(this.drag&&this.drag.moved){ctx.beginPath();ctx.ellipse(640,360,180,240,0,0,Math.PI*2);ctx.fillStyle='rgba(255,210,63,0.08)';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='rgba(255,210,63,0.6)';ctx.stroke();}
    const design=Expeditions.rocketDesign(),empty=!d.design.engine&&!d.design.tank&&!d.design.hull&&!d.design.capsule;
    if(empty){ctx.save();ctx.globalAlpha=0.2;RocketArt.rocket(ctx,{parts:{s1engine:'solid',s1tank:'small',s1hull:'standard',capsule:'crew'}},1,640,555,1.28,{});ctx.restore();}else RocketArt.rocket(ctx,design,1,640,555,1.28,{});
    Art.astronaut(ctx,1060,590,0.82,{t,anim:'salute',at:t});
    if(empty)DeepGames.hand(ctx,[this.paletteX(0),640],[640,455],t);
    if(this.message){Art.rr(ctx,390,574,500,36,18);ctx.fillStyle='rgba(255,244,211,0.96)';ctx.fill();UI.text(ctx,this.message,640,593,16,'#704b3c','center',false);}
    for(let i=0;i<this.kinds.length;i++){
      const kind=this.kinds[i],x=this.paletteX(i),value=this.palette[kind],active=this.drag&&this.drag.kind===kind,missing=this.missing===kind;
      Art.rr(ctx,x-52,613,104,96,20);ctx.fillStyle=active?'#536f86':'#243b54';ctx.fill();if(missing){ctx.lineWidth=4;ctx.strokeStyle='#ffd23f';ctx.stroke();}
      Expeditions.partIcon(ctx,kind,value,x,649,0.61);UI.text(ctx,Expeditions.paletteName(kind,value),x,696,12,'#f4f7fb','center',false);
      if(d.unlocked[kind].length>1){for(let k=0;k<d.unlocked[kind].length;k++)Art.ell(ctx,x+(k-(d.unlocked[kind].length-1)/2)*12,621,3,3,d.unlocked[kind][k]===value?'#ffd23f':'#71869c');}
    }
    if(this.drag&&this.drag.moved)Expeditions.partIcon(ctx,this.drag.kind,this.drag.value,this.drag.x,this.drag.y,0.9);
  }
};

G.scenes.expeditionFlight={
  enter(){
    this.mission=Expeditions.mission();this.elapsed=0;this.duration=this.mission.duration;this.ship={x:290,y:360,targetY:360,wobble:0};this.items=[];this.spawnT=0.45;this.spawned=0;
    const d=Expeditions.data().design;this.maxEnergy=(d.tank==='giant'?7:d.tank==='large'?5:3)+(d.capsule==='lantern'?1:0);this.energy=this.maxEnergy;this.shield=(d.special==='shield'?2:0)+(d.hull==='heavy'?1:0);this.fins=d.special==='fins';this.agility=(this.fins?7:4)+(d.hull==='light'?2:0);this.starRadius=d.hull==='rainbow'?100:72;this.starEnergy=d.capsule==='garden'?2:1;this.engine=d.engine;this.finished=false;this.landing=0;this.arrived=false;this.lowSaid=false;
    Expeditions.back(this,'expeditionBuild');Expeditions.data().flights++;S.save();Sound.rumble(0.7);Voice.say('Пуск! Веди пальцем по экрану, и ракета полетит следом. Собирай звёзды и облетай облака.');
  },
  down(x,y){this.ship.targetY=M.clamp(y,170,545);},move(x,y){this.ship.targetY=M.clamp(y,170,545);},
  spawn(){const n=this.spawned++,type=n%3===2?'cloud':'star';this.items.push({type,x:1340,y:185+(n*137)%345,got:false,hit:false,phase:n});},
  update(dt){
    const s=this.ship;s.wobble=Math.max(0,s.wobble-dt*1.5);s.y=M.lerp(s.y,s.targetY,Math.min(1,dt*this.agility));
    if(this.finished){this.landing+=dt;s.x=M.lerp(290,760,M.clamp(this.landing/2.4,0,1));if(this.landing>2.4&&!this.arrived){this.arrived=true;Expeditions.arrive(this.mission.id);G.go('expeditionMission',{id:this.mission.id});}return;}
    this.elapsed+=dt;this.spawnT-=dt;if(this.spawnT<=0){this.spawn();this.spawnT=1.25;}
    const speed=this.energy>0?(this.engine==='star'?250:this.engine==='liquid'?240:225):(this.engine==='vacuum'?195:155);
    for(const q of this.items){q.x-=speed*dt;if(q.got)continue;const dist=Math.hypot(q.x-s.x,q.y-s.y);
      if(q.type==='star'&&dist<this.starRadius){q.got=true;this.energy=Math.min(this.maxEnergy,this.energy+this.starEnergy);Sound.chime(1.15);G.burst(q.x,q.y,{kind:'star',n:8,colors:['#ffd23f'],speed:75});}
      else if(q.type==='cloud'&&!q.hit&&dist<82){q.hit=true;if(this.shield>0)this.shield--;else this.energy=Math.max(0,this.energy-1);s.wobble=0.45;Sound.bump();}
    }
    this.items=this.items.filter(q=>q.x>-130&&!q.got);
    if(this.energy===0&&!this.lowSaid){this.lowSaid=true;Voice.say('Энергия кончилась, но драконы помогают ракете. Мы всё равно долетим!');}
    if(this.elapsed>=this.duration){this.finished=true;this.items=[];Sound.whoosh();Voice.say('Вижу планету! Готовимся к мягкой посадке.');}
  },
  draw(ctx){
    const t=G.t,m=this.mission,p=M.clamp(this.elapsed/this.duration,0,1),pd=PLANET_BY_ID[m.planet];Expeditions.space(ctx,441);
    const r=45+p*75;ctx.save();ctx.globalAlpha=0.4+p*0.6;Depth.planet(ctx,1030,350,r,pd.sky[2],pd.ground[1],null,t);ctx.restore();
    for(const q of this.items){if(q.type==='star'){Art.roundStar(ctx,q.x,q.y,22,'#ffd23f','#fff3a0');}else{ctx.save();ctx.globalAlpha=q.hit?0.35:0.88;Art.ell(ctx,q.x-25,q.y+5,42,28,'#a9b7d2');Art.ell(ctx,q.x+18,q.y,48,35,'#c1cbe0');Art.ell(ctx,q.x,q.y-20,38,35,'#d8deed');ctx.restore();}}
    const s=this.ship;RocketArt.rocket(ctx,Expeditions.rocketDesign(),1,s.x,s.y,0.66,{angle:Math.PI/2+Math.sin(t*24)*s.wobble,flame:true});
    Art.rr(ctx,390,34,500,14,7);ctx.fillStyle='#263e55';ctx.fill();Art.rr(ctx,390,34,500*p,14,7);ctx.fillStyle='#ffd23f';ctx.fill();
    UI.text(ctx,m.title,150,45,18,'#d7e4ef','left',false);for(let i=0;i<this.maxEnergy;i++)Art.ell(ctx,1050+i*27,48,9,9,i<this.energy?'#7ee8c1':'#344b68');
    if(this.shield>0)UI.text(ctx,'Щит '+this.shield,1120,82,15,'#b8fff0','center',false);
    if(this.elapsed<4)UI.text(ctx,'Веди пальцем — ракета летит следом',640,650,20,'#d7e4ef','center',false);
  }
};


G.scenes.expeditionMission={
  enter(args){
    const d=Expeditions.data(),id=args&&args.id||(d.run&&d.run.id)||d.selected;if(!d.run||d.run.id!==id)d.run={id,stage:0};
    this.mission=Expeditions.mission(id);S.data.planet=this.mission.planet;PS(S.data.planet).visited=true;S.save();
    Expeditions.back(this,'expeditionMap');const r=d.run;
    this.playBtn=Expeditions.button(this,{x:640,y:650,w:300,h:68,label:r.stage>=2?'Награда':'Помочь',icon:'next',iconX:-100,fontSize:26,color:'#ffd23f',textColor:'#25324a',onTap:()=>this.play()});
    Voice.say(this.mission.problem);
  },
  play(){const r=Expeditions.data().run;if(!r)return;if(r.stage>=2){G.go('expeditionReward',{id:this.mission.id});return;}G.go(this.mission.games[r.stage]);},
  draw(ctx){
    const t=G.t,m=this.mission,r=Expeditions.data().run,pd=PLANET_BY_ID[m.planet];Expeditions.planetBackdrop(ctx,m);
    Art.astronaut(ctx,360,610,0.88,{t,anim:r.stage>=2?'cheer':'wave',at:t});
    m.heroes.forEach((id,i)=>Art.dragon(ctx,m.heroes.length>1?850+i*190:960,600,0.62,{kind:id,t:t+i,happy:r.stage>i,look:-1}));
    Art.rr(ctx,230,32,820,120,28);ctx.fillStyle='rgba(10,23,43,0.78)';ctx.fill();UI.text(ctx,m.title,640,62,27,'#f4f7fb','center',false);UI.wrap(ctx,m.problem,640,108,750,18,'#d7e4ef',24);
    const games=m.games.map(key=>pd.games.find(g=>g.scene===key)).filter(Boolean);
    games.forEach((game,i)=>{const x=500+i*180,y=510,done=r.stage>i,current=r.stage===i;ctx.beginPath();ctx.arc(x,y,current?51+Math.sin(t*4)*3:46,0,Math.PI*2);ctx.fillStyle=done?'#5bbf9c':current?'#ffd23f':'#344b68';ctx.fill();if(done)Art.icon(ctx,'check',x,y,0.9,t);else Art.icon(ctx,game.icon,x,y,0.9,t);if(current)UI.text(ctx,game.title,x,y+72,16,'#ffffff','center',false);});
    if(r.stage>0)for(let i=0;i<r.stage*3;i++)Art.sparkle(ctx,520+i*65,430+Math.sin(t+i)*12,8,'#fff3a0');
  }
};

G.scenes.expeditionReward={
  enter(args){
    const d=Expeditions.data(),id=(d.run&&d.run.id)||(args&&args.id)||d.selected;this.mission=Expeditions.mission(id);S.data.planet=this.mission.planet;Expeditions.claimReward(id);
    Expeditions.button(this,{x:640,y:640,w:300,h:68,label:'В ангар',icon:'home',iconX:-96,fontSize:26,color:'#ffd23f',textColor:'#25324a',onTap:()=>G.go('expeditionHangar')});
    Sound.magic();G.burst(640,290,{kind:'star',n:36,colors:['#ffd23f','#7ee8ff','#ff9ad5'],speed:190});Voice.say('Новая деталь: '+this.mission.reward.name+'! '+this.mission.reward.description);
  },
  draw(ctx){
    const t=G.t,m=this.mission,reward=m.reward;Expeditions.planetBackdrop(ctx,m);
    m.heroes.forEach((id,i)=>Art.dragon(ctx,m.heroes.length>1?290+i*180:320,620,0.48,{kind:id,t:t+i,happy:true,look:1}));Art.astronaut(ctx,1030,615,0.8,{t,anim:'cheer',at:t});
    Art.rr(ctx,405,95,470,390,40);ctx.fillStyle='rgba(10,23,43,0.8)';ctx.fill();
    UI.text(ctx,'Новая деталь!',640,135,31,'#fff3c0','center',false);ctx.save();ctx.translate(640,280);ctx.scale(1+Math.sin(t*3)*0.025,1+Math.sin(t*3)*0.025);Expeditions.partIcon(ctx,reward.kind,reward.value,0,0,1.65);ctx.restore();
    UI.text(ctx,reward.name,640,395,28,'#ffffff','center',false);UI.wrap(ctx,reward.description,640,452,570,19,'#d7e4ef',25);
  }
};
