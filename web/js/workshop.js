// Ракетная мастерская: сборка ступеней и численное испытание полёта.
'use strict';

const ROCKET_DATA={
  engine:{solid:{name:'Твёрдый',mass:800,thrust:190000,flow:160,color:'#ff9a3c'},liquid:{name:'Жидкостный',mass:1100,thrust:150000,flow:75,color:'#7ee8ff'},vacuum:{name:'Космический',mass:600,thrust:100000,flow:45,color:'#b07cff'},star:{name:'Звёздный',mass:500,thrust:120000,flow:40,color:'#ffd23f'}},
  tank:{small:{name:'Малый бак',fuel:900,dry:200},medium:{name:'Средний бак',fuel:1600,dry:350},large:{name:'Большой бак',fuel:2600,dry:550},giant:{name:'Огромный бак',fuel:3400,dry:650}},
  hull:{light:{name:'Лёгкий',mass:250,q:120000,cd:0.3,color:'#c8e8f0'},standard:{name:'Прочный',mass:550,q:260000,cd:0.4,color:'#e8f2f5'},heavy:{name:'Тяжёлый',mass:950,q:400000,cd:0.5,color:'#9eb3c2'},rainbow:{name:'Радужный',mass:400,q:300000,cd:0.35,color:'#e78bd8'}},
  capsule:{crew:{name:'Капсула',mass:800},probe:{name:'Зонд',mass:350},garden:{name:'Садовая капсула',mass:800},lantern:{name:'Лунная капсула',mass:800}},guidance:{basic:{name:'Гироскоп',mass:100},precision:{name:'Автопилот',mass:150}}
};
const ROCKET_CYCLES={engine:['solid','liquid','vacuum'],tank:['small','medium','large'],hull:['light','standard','heavy'],capsule:['crew','probe'],guidance:['basic','precision']};
const ROCKET_PALETTE=[
  ['engine','Двигатель'],['tank','Бак'],['hull','Корпус'],['capsule','Капсула'],
  ['guidance','Управление'],['shield','Щит'],['parachute','Парашют'],['fins','Крылья'],
  ['separator','Стык'],['anvil','Наковальня'],['balloon','Шарик'],['duck','Уточка']
];
const ROCKET_EXTRA={anvil:{mass:1800,drag:0.05},balloon:{mass:30,drag:0.14,lift:5200},duck:{mass:80,drag:0.2,wobble:0.045}};

const RocketArt={
  extra(ctx,kind,x,y,s){
    ctx.save();ctx.translate(x,y);ctx.scale(s||1,s||1);ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=4;ctx.strokeStyle='#30354c';
    if(kind==='anvil'){
      ctx.beginPath();ctx.moveTo(-38,-18);ctx.lineTo(24,-18);ctx.quadraticCurveTo(45,-17,48,-30);ctx.quadraticCurveTo(25,-29,12,-25);ctx.lineTo(-38,-25);ctx.closePath();ctx.fillStyle='#65758b';ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-17,-18);ctx.lineTo(-10,5);ctx.lineTo(-27,24);ctx.lineTo(29,24);ctx.lineTo(12,5);ctx.lineTo(17,-18);ctx.closePath();ctx.fillStyle='#8294a9';ctx.fill();ctx.stroke();
      DeepGames.path(ctx,[[-28,-17],[18,-17]],'#c9d8e5',4);Art.ell(ctx,-12,-9,5,5,'#fff');Art.ell(ctx,8,-9,5,5,'#fff');Art.ell(ctx,-11,-8,2,3,'#22273a');Art.ell(ctx,9,-8,2,3,'#22273a');
    }else if(kind==='balloon'){
      DeepGames.path(ctx,[[0,25],[-8,45],[5,64]],'#e8f4ff',2);Art.ell(ctx,0,-4,30,38,'#ff78b8');ctx.stroke();Art.ell(ctx,-10,-17,8,13,'rgba(255,255,255,0.55)');ctx.beginPath();ctx.moveTo(-6,32);ctx.lineTo(0,25);ctx.lineTo(6,32);ctx.fillStyle='#d94f91';ctx.fill();Art.ell(ctx,-9,-1,4,6,'#342b4d');Art.ell(ctx,9,-1,4,6,'#342b4d');ctx.beginPath();ctx.arc(0,7,9,0.15,Math.PI-0.15);ctx.strokeStyle='#7d2959';ctx.lineWidth=3;ctx.stroke();
    }else{
      Art.ell(ctx,0,7,34,25,'#ffd93e');ctx.stroke();Art.ell(ctx,18,-13,22,22,'#ffe66a');ctx.stroke();Art.ell(ctx,23,-17,4,5,'#24273b');Art.ell(ctx,-12,2,12,9,'#fff1a0');ctx.beginPath();ctx.moveTo(34,-11);ctx.lineTo(55,-4);ctx.lineTo(34,1);ctx.closePath();ctx.fillStyle='#ff9138';ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(12,-7,9,0.2,1.7);ctx.strokeStyle='#8b5a25';ctx.lineWidth=3;ctx.stroke();
    }
    ctx.restore();
  },
  part(ctx,key,value,x,y,s){
    if(['anvil','balloon','duck'].includes(key)){this.extra(ctx,key,x,y,s);return;}
    ctx.save();ctx.translate(x,y);ctx.scale(s||1,s||1);ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=4;ctx.strokeStyle='#34445d';ctx.fillStyle=value?'#8ba5bb':'#514b70';
    if(key==='engine'){
      const color=value?ROCKET_DATA.engine[value].color:'#777089';ctx.beginPath();ctx.moveTo(-22,-25);ctx.lineTo(22,-25);ctx.lineTo(14,3);ctx.lineTo(30,30);ctx.lineTo(-30,30);ctx.lineTo(-14,3);ctx.closePath();ctx.fill();ctx.stroke();Art.rr(ctx,-23,-23,46,13,5);ctx.fillStyle=color;ctx.fill();ctx.stroke();DeepGames.path(ctx,[[-20,21],[20,21]],'#c9d8e5',4);if(value){ctx.beginPath();ctx.moveTo(-10,31);ctx.quadraticCurveTo(0,55,10,31);ctx.fillStyle='#ff9a3c';ctx.fill();ctx.beginPath();ctx.moveTo(-4,31);ctx.quadraticCurveTo(0,45,4,31);ctx.fillStyle='#fff3a0';ctx.fill();}
    }else if(key==='tank'){
      const color=value==='giant'?'#b07cff':value==='large'?'#ffad42':value==='medium'?'#61d9f5':'#91f0cf';Art.rr(ctx,-27,-34,54,68,22);ctx.fillStyle=value?color:'#514b70';ctx.fill();ctx.stroke();Art.rr(ctx,-18,-25,12,43,6);ctx.fillStyle='rgba(255,255,255,0.45)';ctx.fill();DeepGames.path(ctx,[[-26,-9],[26,-9]],'#ffffff',4);DeepGames.path(ctx,[[-26,15],[26,15]],'#55728c',3);Art.ell(ctx,17,-24,4,4,'#fff3a0');
    }else if(key==='hull'){
      const color=value?ROCKET_DATA.hull[value].color:'#514b70';Art.rr(ctx,-28,-35,56,70,10);ctx.fillStyle=color;ctx.fill();ctx.stroke();Art.rr(ctx,-19,-27,13,48,6);ctx.fillStyle='rgba(255,255,255,0.45)';ctx.fill();for(let i=-1;i<=1;i++)DeepGames.path(ctx,[[-26,i*20],[26,i*20]],'#718aa0',2);for(const xx of [-18,18])for(const yy of [-25,25])Art.ell(ctx,xx,yy,3,3,'#fff3a0');if(value==='rainbow'){['#ff8ab8','#ffd23f','#7ee8ff'].forEach((c,i)=>Art.ell(ctx,8,-18+i*18,6,6,c));}
    }else if(key==='aux'||key==='fins'||key==='separator'){
      if(key==='fins'||value==='fins'){ctx.fillStyle='#ff776d';for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*8,-25);ctx.lineTo(side*37,29);ctx.lineTo(side*7,15);ctx.closePath();ctx.fill();ctx.stroke();}DeepGames.path(ctx,[[-15,-20],[15,-20]],'#fff3a0',6);}else{Art.rr(ctx,-34,-14,68,28,8);ctx.fillStyle='#6f628d';ctx.fill();ctx.stroke();for(let i=-2;i<=2;i++)Art.ell(ctx,i*13,0,5,5,'#fff3a0');}
    }else if(key==='capsule'){
      ctx.beginPath();ctx.moveTo(0,-40);ctx.quadraticCurveTo(33,-12,28,30);ctx.lineTo(-28,30);ctx.quadraticCurveTo(-33,-12,0,-40);ctx.closePath();ctx.fillStyle=value==='probe'?'#f4c95d':value==='garden'?'#a8edc5':value==='lantern'?'#625ea8':'#f4f8ff';ctx.fill();ctx.stroke();Art.ell(ctx,0,-5,14,15,value==='lantern'?'#fff3a0':'#62c9ec');ctx.stroke();Art.ell(ctx,-5,-10,5,6,'#fff');if(value==='probe'){DeepGames.path(ctx,[[0,-40],[0,-54]],'#56677f',3);Art.roundStar(ctx,0,-58,7,'#fff3a0','#fff');}else{Art.ell(ctx,-5,-3,2,3,'#26334a');Art.ell(ctx,5,-3,2,3,'#26334a');ctx.beginPath();ctx.arc(0,1,6,0.2,Math.PI-0.2);ctx.lineWidth=2;ctx.stroke();}
    }else if(key==='guidance'){
      Art.ell(ctx,0,0,29,29,value==='precision'?'#8d72db':'#5bc6c8');ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,35,13,-0.5,0,Math.PI*2);ctx.strokeStyle='#fff3a0';ctx.lineWidth=5;ctx.stroke();Art.ell(ctx,-8,-3,4,5,'#fff');Art.ell(ctx,8,-3,4,5,'#fff');Art.ell(ctx,-8,-2,2,3,'#28344b');Art.ell(ctx,8,-2,2,3,'#28344b');Art.roundStar(ctx,0,10,7,'#fff3a0','#fff');
    }else if(key==='shield'){
      ctx.beginPath();ctx.moveTo(-34,12);ctx.quadraticCurveTo(0,-32,34,12);ctx.lineTo(26,28);ctx.lineTo(-26,28);ctx.closePath();ctx.fillStyle='#d77b50';ctx.fill();ctx.stroke();for(let i=-2;i<=2;i++)DeepGames.path(ctx,[[i*11,-1],[i*11,20]],'#ffc18d',3);
    }else if(key==='parachute'){
      ctx.beginPath();ctx.arc(0,0,34,Math.PI,0);ctx.lineTo(0,5);ctx.closePath();ctx.fillStyle='#ff91ca';ctx.fill();ctx.stroke();DeepGames.path(ctx,[[-33,0],[-12,34],[0,5],[12,34],[33,0]],'#f4f8ff',3);DeepGames.path(ctx,[[0,-32],[0,4]],'#fff3a0',3);
    }
    ctx.restore();
  },
  rocket(ctx,design,active,x,base,scale,opt){
    opt=opt||{};const p=design.parts||{},extras=design.extras||[];ctx.save();ctx.translate(x,base);ctx.rotate(opt.angle||0);ctx.scale(scale,scale);ctx.lineJoin='round';let bottom=0;
    for(let s=active===0?4:active==null?1:active;s<=3;s++){
      const hasCore=p['s'+s+'engine']||p['s'+s+'tank']||p['s'+s+'hull'],hasExtras=extras.some(e=>e.stage===s),present=hasCore||hasExtras;if(!present)continue;const h=s===1?100:s===2?84:70,top=bottom-h,w=s===1?68:s===2?58:49,hull=p['s'+s+'hull'];
      if(hull){const color=ROCKET_DATA.hull[hull].color;Art.rr(ctx,-w/2,top,w,h-4,10);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#425873';ctx.stroke();Art.rr(ctx,-w/2+8,top+8,11,Math.max(18,h-25),5);ctx.fillStyle='rgba(255,255,255,0.42)';ctx.fill();for(let yy=top+20;yy<bottom-8;yy+=25)DeepGames.path(ctx,[[-w/2+3,yy],[w/2-3,yy]],'rgba(67,85,110,0.45)',2);for(const xx of [-w/2+7,w/2-7])Art.ell(ctx,xx,top+12,3,3,'#fff3a0');if(hull==='rainbow'){['#ff8ab8','#ffd23f','#7ee8ff'].forEach((c,i)=>Art.ell(ctx,12,top+24+i*22,5,5,c));}}
      else if(hasCore){ctx.save();ctx.globalAlpha=0.45;ctx.setLineDash([8,7]);ctx.lineWidth=4;ctx.strokeStyle='#ffb38e';ctx.strokeRect(-w/2,top,w,h-4);ctx.restore();}
      if(p['s'+s+'tank']){const tank=p['s'+s+'tank'];ctx.save();ctx.globalAlpha=0.7;Art.rr(ctx,-w/2+5,top+28,w-10,25,8);ctx.fillStyle=tank==='giant'?'#b07cff':tank==='large'?'#ffad42':tank==='medium'?'#61d9f5':'#91f0cf';ctx.fill();ctx.restore();}
      if(p['s'+s+'aux']==='separator'){Art.rr(ctx,-w/2-4,top-6,w+8,12,4);ctx.fillStyle='#615775';ctx.fill();for(let i=-2;i<=2;i++)Art.ell(ctx,i*w/5,top,3,3,'#fff3a0');}
      if(p['s'+s+'aux']==='fins'){ctx.fillStyle='#ff776d';ctx.strokeStyle='#713f54';ctx.lineWidth=3;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w/2,bottom-48);ctx.lineTo(side*(w/2+38),bottom);ctx.lineTo(side*w/2,bottom-9);ctx.closePath();ctx.fill();ctx.stroke();}}
      const eng=p['s'+s+'engine'];if(eng){ctx.beginPath();ctx.moveTo(-16,bottom-5);ctx.lineTo(16,bottom-5);ctx.lineTo(27,bottom+20);ctx.lineTo(-27,bottom+20);ctx.closePath();ctx.fillStyle='#58677c';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#303c52';ctx.stroke();DeepGames.path(ctx,[[-19,bottom+8],[19,bottom+8]],ROCKET_DATA.engine[eng].color,5);}
      extras.filter(e=>e.stage===s).forEach((e,i)=>RocketArt.extra(ctx,e.kind,e.side*(w/2+43),top+35+(i%2)*29,0.62));
      bottom=top;
    }
    if(p.capsule){ctx.beginPath();ctx.moveTo(0,bottom-74);ctx.quadraticCurveTo(37,bottom-34,29,bottom);ctx.lineTo(-29,bottom);ctx.quadraticCurveTo(-37,bottom-34,0,bottom-74);ctx.closePath();ctx.fillStyle=p.capsule==='probe'?'#f4c95d':p.capsule==='garden'?'#a8edc5':p.capsule==='lantern'?'#625ea8':'#f4f8ff';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#425873';ctx.stroke();Art.ell(ctx,0,bottom-35,13,15,p.capsule==='lantern'?'#fff3a0':'#62c9ec');ctx.lineWidth=3;ctx.stroke();Art.ell(ctx,-5,bottom-41,5,6,'rgba(255,255,255,0.65)');if(p.capsule!=='probe'){Art.ell(ctx,-5,bottom-34,2,3,'#28344b');Art.ell(ctx,5,bottom-34,2,3,'#28344b');ctx.beginPath();ctx.arc(0,bottom-29,6,0.2,Math.PI-0.2);ctx.lineWidth=2;ctx.stroke();}if(p.guidance){DeepGames.path(ctx,[[0,bottom-74],[0,bottom-88]],'#5b6c84',3);Art.roundStar(ctx,0,bottom-91,7,p.guidance==='precision'?'#b07cff':'#fff3a0','#fff');}if(p.shield){Art.rr(ctx,-31,bottom-5,62,11,4);ctx.fillStyle='#c96e49';ctx.fill();}bottom-=74;}
    if(opt.flame){const len=55+Math.sin(G.t*27)*13;ctx.save();ctx.globalAlpha=0.9;ctx.beginPath();ctx.moveTo(-19,20);ctx.quadraticCurveTo(0,20+len*1.3,19,20);ctx.fillStyle=p.s1engine==='star'?'#b07cff':'#ff7d38';ctx.fill();ctx.beginPath();ctx.moveTo(-9,20);ctx.quadraticCurveTo(0,20+len,9,20);ctx.fillStyle=p.s1engine==='star'?'#ffd23f':'#fff3a0';ctx.fill();ctx.restore();}
    if(opt.chute){ctx.save();ctx.translate(0,bottom-38);ctx.beginPath();ctx.arc(0,0,67,Math.PI,0);ctx.lineTo(0,7);ctx.closePath();ctx.fillStyle='#ff91ca';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#6f466e';ctx.stroke();DeepGames.path(ctx,[[-66,0],[-21,75],[0,7],[21,75],[66,0]],'#f4f8ff',3);ctx.restore();}
    ctx.restore();
  }
};

const Workshop={
  root(){return S.data.workshop;},slot(i){const r=this.root();return r.slots[M.clamp(i==null?r.active:i,0,2)];},select(i){this.root().active=M.clamp(i,0,2);S.save();},
  markCreated(){const d=this.slot(),r=this.root();d.created=true;if(!r.created){r.created=1;stat('workshopCreated');}Ach.check();},
  install(kind,value,x,y){
    const d=this.slot();d.design.extras=d.design.extras||[];d.design.nextExtra=d.design.nextExtra||1;
    if(['anvil','balloon','duck'].includes(kind)){
      if(d.design.extras.length>=6){Sound.boing();Voice.say('На ракете уже слишком много странных вещей.');return false;}
      const stage=y>=445?1:y>=350?2:3;d.design.extras.push({id:d.design.nextExtra++,kind,stage,side:x<640?-1:1});
    }else if(kind==='fins')d.design.parts.s1aux='fins';
    else if(kind==='separator'){const stage=y>=445?2:y>=350?2:3;d.design.parts['s'+stage+'aux']='separator';}
    else if(['capsule','guidance','shield','parachute'].includes(kind))d.design.parts[kind]=kind==='shield'||kind==='parachute'?'standard':value;
    else{const stage=y>=445?1:y>=350?2:3;d.design.parts['s'+stage+kind]=value;}
    this.markCreated();S.save();Sound.pop(1.12);G.burst(x,y,{kind:'star',n:12,colors:['#fff3a0','#7ee8ff','#ff9ad5'],speed:100});return true;
  },
  cyclePalette(scene,kind){
    if(!ROCKET_CYCLES[kind]){Sound.pop(1);return;}
    const list=ROCKET_CYCLES[kind],cur=scene.palette[kind]||list[0];scene.palette[kind]=list[(list.indexOf(cur)+1)%list.length];Sound.pop(1.08);
  },
  eraseAt(x,y){
    const d=this.slot(),extras=d.design.extras||[];
    for(let i=extras.length-1;i>=0;i--){const e=extras[i],stageY=e.stage===1?485:e.stage===2?390:305,ex=640+e.side*105;if(Math.hypot(x-ex,y-stageY)<85){extras.splice(i,1);S.save();Sound.pop(0.7);return true;}}
    if(y<280){for(const k of ['parachute','shield','guidance','capsule'])if(d.design.parts[k]){delete d.design.parts[k];S.save();Sound.pop(0.7);return true;}}
    const stage=y>=445?1:y>=350?2:3;let found=false;for(const k of ['aux','engine','tank','hull']){const key='s'+stage+k;if(d.design.parts[key]){delete d.design.parts[key];found=true;}}
    for(let i=extras.length-1;i>=0;i--)if(extras[i].stage===stage)extras.splice(i,1);
    if(found){S.save();Sound.pop(0.65);return true;}Sound.boing();return false;
  },
  example(){const d=this.slot();d.design={parts:{s1engine:'solid',s1tank:'large',s1hull:'heavy',s1aux:'fins',s2engine:'liquid',s2tank:'medium',s2hull:'standard',s2aux:'separator',s3engine:'vacuum',s3tank:'small',s3hull:'light',s3aux:'separator',capsule:'probe',guidance:'precision',shield:'standard',parachute:'standard'},extras:[],nextExtra:1};this.markCreated();S.save();Sound.magic();},
  stages(d,active){const out=[];if(active===0)return out;for(let s=active==null?1:active;s<=3;s++){const p=d.design.parts,e=p['s'+s+'engine'],t=p['s'+s+'tank'],h=p['s'+s+'hull'];if(e||t||h)out.push({s,e,t,h,aux:p['s'+s+'aux']});}return out;},
  extras(d,active){if(active===0)return[];return(d.design.extras||[]).filter(e=>e.stage>=(active==null?1:active));},
  mass(d,f){const p=d.design.parts,stages=this.stages(d,f?f.active:1);let m=0;for(const s of stages){if(s.e)m+=ROCKET_DATA.engine[s.e].mass;if(s.h)m+=ROCKET_DATA.hull[s.h].mass;if(s.t){const td=ROCKET_DATA.tank[s.t];m+=td.dry+(f&&f.fuel[s.s]!=null?f.fuel[s.s]:td.fuel);}if(s.aux)m+=s.aux==='fins'?100:90;}for(const e of this.extras(d,f?f.active:1))m+=ROCKET_EXTRA[e.kind].mass;if(p.capsule)m+=ROCKET_DATA.capsule[p.capsule].mass;if(p.guidance)m+=ROCKET_DATA.guidance[p.guidance].mass;if(p.shield)m+=250;if(p.parachute)m+=90;return Math.max(100,m);},
  metrics(d){const stages=this.stages(d,1),hasParts=Object.keys(d.design.parts).length+(d.design.extras||[]).length>0,mass=hasParts?this.mass(d):0,bottom=stages[0],thrust=bottom&&bottom.e?ROCKET_DATA.engine[bottom.e].thrust*(bottom.e==='vacuum'?0.42:1):0;return{mass,thrust,twr:thrust/(Math.max(100,mass)*9.81),stages:stages.length};},
  start(scene){const d=this.slot(),stages=this.stages(d,1),p=d.design.parts;scene.result=null;scene.debris=[];scene.flight={active:stages.length?stages[0].s:1,fuel:{},spent:{},alt:0,x:0,vx:0,vy:0,angle:0,omega:0,time:0,maxAlt:0,camera:0,thrust:0,q:0,chute:false,failed:false};for(const s of stages)if(s.t)scene.flight.fuel[s.s]=ROCKET_DATA.tank[s.t].fuel;scene.running=true;d.flights++;this.markCreated();S.save();Sound.rumble(0.7);
    if(!stages.length)return this.fail(scene,'На стенде пока нет ракеты.','empty');
    if(!p.capsule)return this.fail(scene,'Без капсулы или зонда нечего отправлять.','capsule');
    const b=stages[0];if(!b.e)return this.fail(scene,'На первой ступени нет двигателя. Ракета осталась на стенде.','engine');
    if(!b.t)return this.fail(scene,'Двигателю нечем питаться: нужен топливный бак.','tank');
    Voice.say('Пуск! Следим за тягой, скоростью и ступенями.');},
  fail(scene,text,code){const f=scene.flight;scene.running=false;scene.result={ok:false,text,code};if(f)f.failed=true;scene.debris=[];if(f&&f.maxAlt>30){for(let i=0;i<7;i++)scene.debris.push({x:f.x+(i-3)*8,y:f.alt,vx:(i-3)*22+Math.sin(i)*15,vy:f.vy*0.35+(i%3)*20,a:i,va:(i%2?1:-1)*(0.8+i*0.12)});}Sound.boing();Voice.say(text);S.save();scene.syncUI&&scene.syncUI();},
  success(scene,text){const f=scene.flight,d=this.slot();scene.running=false;scene.result={ok:true,text,code:'success'};d.successes++;d.bestAltitude=Math.max(d.bestAltitude,Math.round(f.maxAlt));if((S.data.stats.workshopChain||0)<1)stat('workshopChain');Ach.check();S.save();Sound.win();G.burst(640,300,{kind:'confetti',n:90,colors:SF_COLORS,speed:280});Voice.say(text);scene.syncUI&&scene.syncUI();},
  separate(scene,next){const f=scene.flight,d=this.slot(),cur=this.stages(d,f.active)[0];if(!cur)return;scene.debris.push({x:f.x,y:f.alt,vx:f.vx-18,vy:f.vy-12,a:f.angle,va:-0.8,stage:cur.s,design:JSON.parse(JSON.stringify(d.design))});if(next&&next.aux!=='separator')return this.fail(scene,'Стык без разделителя: отработавшая ступень не отделилась.','separator');if(next){f.active=next.s;Sound.whoosh();G.burst(340,410,{kind:'star',n:18,colors:['#fff3a0','#ff9a3c']});}else f.active=0;},
  update(scene,dt){const f=scene.flight;if(!f)return;for(const q of scene.debris){q.vy-=9.81*dt*3;q.x+=q.vx*dt*3;q.y=Math.max(0,q.y+q.vy*dt*3);q.a+=q.va*dt*3;}if(!scene.running)return;let remain=Math.min(dt,0.06)*(f.active?4:16);while(remain>0&&scene.running){const h=Math.min(1/60,remain);this.step(scene,h);remain-=h;}},
  step(scene,h){const f=scene.flight,d=this.slot(),p=d.design.parts;f.time+=h;const stages=this.stages(d,f.active==null?1:f.active),cur=stages[0],next=stages[1];let thrust=0;
    if(f.active&&cur){if(!cur.h&&f.time>0.65)return this.fail(scene,'Открытые баки и двигатель разрушились: ступени нужен корпус.','hull');const ed=cur.e&&ROCKET_DATA.engine[cur.e],fuel=cur.t?(f.fuel[cur.s]||0):0;
      if(ed&&fuel>0){thrust=ed.thrust*(cur.e==='vacuum'?M.lerp(0.42,1,M.clamp(f.alt/18000,0,1)):1);const used=Math.min(fuel,ed.flow*h);f.fuel[cur.s]-=used;if(f.fuel[cur.s]<=0){f.spent[cur.s]=true;}}
      else if(cur.e&&f.spent[cur.s])return this.separate(scene,next);
    }
    const mass=this.mass(d,f),g=9.81*Math.pow(6371000/(6371000+Math.max(0,f.alt)),2),rho=1.225*Math.exp(-Math.max(0,f.alt)/8500),speed=Math.hypot(f.vx,f.vy),extras=this.extras(d,f.active),extraDrag=extras.reduce((n,e)=>n+ROCKET_EXTRA[e.kind].drag,0),cd=(cur&&cur.h?ROCKET_DATA.hull[cur.h].cd:0.65)+extraDrag,drag=0.5*rho*cd*0.32*speed*speed,balloonLift=extras.reduce((n,e)=>n+(ROCKET_EXTRA[e.kind].lift||0),0)*rho/1.225;f.q=0.5*rho*speed*speed;
    if(cur&&cur.h&&f.q>ROCKET_DATA.hull[cur.h].q&&speed>100)return this.fail(scene,'Аэродинамическая нагрузка превысила прочность корпуса. Ракета разрушилась.','maxq');
    const guided=!!p.guidance,fins=p.s1aux==='fins',ducks=extras.filter(e=>e.kind==='duck');if(f.active){if(!guided)f.omega+=0.055*h;else if(!fins&&p.guidance!=='precision')f.omega+=0.035*h;else{const target=f.alt>900?0.1:0;f.omega+=(target-f.angle)*1.5*h-f.omega*1.8*h;}for(const e of ducks)f.omega+=Math.sin(f.time*2.7+e.id)*ROCKET_EXTRA.duck.wobble*h;}else f.omega+=0.002*h;
    f.angle+=f.omega*h;if(f.active&&Math.abs(f.angle)>0.8&&f.alt>30)return this.fail(scene,ducks.length?'Резиновые уточки раскачали ракету! Убери их или добавь автопилот и крылья.':fins||guided?'Стабилизация не справилась. Ракета упала на бок.':'Без стабилизаторов и автопилота ракета потеряла управление.','control');
    const ax=(Math.sin(f.angle)*thrust-(speed?f.vx/speed*drag:0))/mass,ay=(Math.cos(f.angle)*thrust+balloonLift-(speed?f.vy/speed*drag:0))/mass-g;f.vx+=ax*h;f.vy+=ay*h;f.x+=f.vx*h;f.alt+=f.vy*h;f.thrust=thrust;f.maxAlt=Math.max(f.maxAlt,f.alt);f.camera=M.lerp(f.camera,Math.max(0,f.alt-900),0.02);
    if(f.alt<=0&&f.vy<0){f.alt=0;if(f.maxAlt<30&&f.time>1.25)return this.fail(scene,'Тяга меньше веса ракеты. Нужен мощнее двигатель или легче конструкция.','thrust');if(f.maxAlt>30){const soft=p.parachute&&f.vy>-11;if(soft)return this.success(scene,'Мягкая посадка! Капсула и зонд целы.');return this.fail(scene,p.parachute?'Скорость посадки оказалась слишком большой.':'Без парашюта капсула разбилась при посадке.','landing');}f.vy=0;}
    if(f.vy<0&&f.maxAlt>16000&&f.alt<10000&&!p.shield)return this.fail(scene,'Без теплозащиты капсула сгорела при возвращении в атмосферу.','shield');
    const deployChute=!!p.parachute&&f.vy<0&&f.alt<5500;if(deployChute&&!f.chute){f.angle=0;f.omega=0;}f.chute=deployChute;if(f.chute){f.angle=M.lerp(f.angle,0,Math.min(1,h*3));f.vy+=Math.max(0,(-f.vy)-7)*h*2.8;f.vx*=Math.max(0,1-h*0.7);}if(f.chute&&f.alt<4500&&f.vy>-11)return this.success(scene,'Парашют раскрылся! Капсула плавно и безопасно возвращается.');
    if(f.alt>=100000)return this.success(scene,'Космос! Ступени сработали, зонд вышел за пределы атмосферы.');
    if(f.time>360)return this.fail(scene,'Зонд потерялся за пределами полигона. Попробуй другую траекторию.','lost');
  },
  stop(scene){scene.running=false;scene.flight=null;scene.debris=[];scene.result=null;scene.syncUI&&scene.syncUI();},
};

// Совместимость общего входа: теперь вместо деталей машин рисуем ракетные модули.
const MachineArt=RocketArt;

function rocketPartLabel(key,value){if(!value)return key==='aux'?'Пусто':'Нет детали';if(key==='engine'||key==='tank'||key==='hull'||key==='capsule'||key==='guidance')return ROCKET_DATA[key][value].name;return{separator:'Разделитель',fins:'Рули',standard:key==='shield'?'Теплозащита':'Парашют'}[value]||value;}

G.scenes.workshopSlots={
  enter(){if(!Constellation.data().completed){G.go('map');return;}UI.add(this,{x:G.view.x0+70,y:70,r:46,icon:'back',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;},onTap:()=>G.go('sandboxHub')});Voice.say('Выбирай один из трёх ракетных проектов. Запускай, находи слабое место и улучшай конструкцию.');},
  down(x,y){if(y<175||y>570)return;[350,640,930].forEach((cx,i)=>{if(Math.abs(x-cx)<135){Workshop.select(i);G.go('impossibleWorkshop');}});},
  draw(ctx){const t=G.t,v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#101a32');g.addColorStop(1,'#493c58');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);Art.stars(ctx,8221,110,t);UI.text(ctx,'Ракетная мастерская',640,65,38,'#fff3c0','center',true);UI.text(ctx,'Три проекта • Настоящие испытания конструкции',640,112,21,'#d8f5ff','center',false);
    [350,640,930].forEach((x,i)=>{const d=Workshop.slot(i),active=Workshop.root().active===i;Art.rr(ctx,x-140,175,280,370,30);ctx.fillStyle='rgba(255,252,238,0.96)';ctx.fill();ctx.lineWidth=active?8:5;ctx.strokeStyle=active?'#ffd23f':SF_COLORS[i];ctx.stroke();Art.rr(ctx,x-125,195,250,205,22);ctx.fillStyle='#182940';ctx.fill();ctx.save();ctx.beginPath();ctx.rect(x-125,195,250,205);ctx.clip();if(Object.keys(d.design.parts).length)RocketArt.rocket(ctx,d.design,1,x,388,0.53,{});else{ctx.save();ctx.globalAlpha=0.35;RocketArt.rocket(ctx,{parts:{s1engine:'liquid',s1tank:'medium',s1hull:'standard',capsule:'probe'}},1,x,388,0.53,{});ctx.restore();}ctx.restore();UI.text(ctx,d.name,x,435,27,'#4b3168','center',false);UI.text(ctx,d.flights?d.successes+' успешных • рекорд '+Math.round(d.bestAltitude/1000)+' км':'Новый ракетный проект',x,478,18,'#725581','center',false);UI.text(ctx,active?'Продолжить':'Открыть',x,518,20,'#8f6cf2','center',true);});UI.text(ctx,'Собери ракету • Нажми «Пуск» • Разберись в причине полёта',640,615,22,'#fff3c0','center',false);}
};

G.scenes.impossibleWorkshop={
  enter(args){
    this.returnScene=args&&args.returnScene||null;if(!Constellation.data().completed&&this.returnScene!=='expeditionHangar'){G.go('map');return;}this.running=false;this.result=null;this.flight=null;this.debris=[];this.eraseMode=false;this.hover={x:640,y:350};this.drag=null;
    this.palette={engine:'solid',tank:'medium',hull:'standard',capsule:'crew',guidance:'basic',shield:'standard',parachute:'standard',fins:'fins',separator:'separator',anvil:'anvil',balloon:'balloon',duck:'duck'};
    UI.add(this,{x:G.view.x0+70,y:65,r:43,icon:'back',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;b.y=65;},onTap:()=>{Workshop.stop(this);S.save();G.go(this.returnScene||'sandboxHub');}});
    UI.add(this,{x:205,y:65,w:185,h:56,label:'3 ракеты',icon:'tower',iconX:-65,fontSize:20,color:'#b07cff',onTap:()=>{Workshop.stop(this);S.save();G.go('workshopSlots');}});
    this.eraseBtn=UI.add(this,{x:410,y:65,w:160,h:56,label:'Ластик',icon:'back',iconX:-56,fontSize:20,color:'#ff9a70',onTap:()=>{this.eraseMode=!this.eraseMode;this.syncUI();}});
    this.exampleBtn=UI.add(this,{x:675,y:65,w:275,h:56,label:'Опытный образец',icon:'star',iconX:-105,fontSize:20,color:'#8f6cf2',onTap:()=>{if(!this.running){Workshop.example();this.result=null;this.flight=null;this.drag=null;this.syncUI();}}});
    this.runBtn=UI.add(this,{x:1090,y:65,w:240,h:62,label:'Пуск',icon:'next',iconX:-82,fontSize:25,color:'#41d982',pulse:true,onTap:()=>{if(this.result){this.result=null;this.flight=null;this.debris=[];}else if(this.running)Workshop.stop(this);else Workshop.start(this);this.drag=null;this.syncUI();}});this.syncUI();Voice.say('Перетаскивай мультяшные детали прямо на ракету. Касание значка меняет вариант детали. Странные вещи тоже влияют на полёт.');
  },
  syncUI(){this.runBtn.label=this.result?'Изменить':this.running?'Стоп':'Пуск';this.runBtn.icon=this.result?'back':this.running?'replay':'next';this.runBtn.pulse=!this.running;this.eraseBtn.color=this.eraseMode?'#ffd23f':'#ff9a70';this.eraseBtn.hidden=this.exampleBtn.hidden=this.running||!!this.flight;},
  paletteX(i){return 65+i*105;},
  paletteAt(x,y){if(y<607||y>711)return-1;for(let i=0;i<ROCKET_PALETTE.length;i++)if(Math.abs(x-this.paletteX(i))<49)return i;return-1;},
  down(x,y){
    if(this.running||this.flight)return;const i=this.paletteAt(x,y);if(i>=0){const kind=ROCKET_PALETTE[i][0];this.drag={kind,value:this.palette[kind],x,y,sx:x,sy:y,moved:false};return;}
    if(this.eraseMode&&x>420&&x<860&&y>145&&y<580){Workshop.eraseAt(x,y);this.result=null;}
  },
  move(x,y){this.hover={x,y};if(!this.drag)return;this.drag.x=x;this.drag.y=y;if(Math.hypot(x-this.drag.sx,y-this.drag.sy)>8)this.drag.moved=true;},
  up(x,y){
    const drag=this.drag;if(!drag)return;this.drag=null;if(!drag.moved){Workshop.cyclePalette(this,drag.kind);return;}
    if(x>420&&x<860&&y>140&&y<580){Workshop.install(drag.kind,drag.value,x,y);this.eraseMode=false;this.syncUI();}else Sound.boing();
  },
  update(dt){Workshop.update(this,dt);this.runBtn.label=this.result?'Изменить':this.running?'Стоп':'Пуск';},
  drawPalette(ctx){
    for(let i=0;i<ROCKET_PALETTE.length;i++){const [kind,label]=ROCKET_PALETTE[i],x=this.paletteX(i),value=this.palette[kind],active=this.drag&&this.drag.kind===kind;Art.rr(ctx,x-47,610,94,94,20);ctx.fillStyle=active?'rgba(255,210,63,0.28)':'rgba(30,40,70,0.94)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=['anvil','balloon','duck'].includes(kind)?'#ff9ad5':active?'#ffd23f':'#667da0';ctx.stroke();const iconKind=kind==='fins'||kind==='separator'?'aux':kind;RocketArt.part(ctx,iconKind,value,x,646,kind==='parachute'?0.66:0.62);UI.text(ctx,label,x,694,12,'#ffffff','center',true);if(ROCKET_CYCLES[kind])UI.text(ctx,rocketPartLabel(kind,value),x,614,10,'#fff3a0','center',false);}
  },
  drawBuild(ctx,d){
    const m=Workshop.metrics(d),t=G.t,v=G.view,g=ctx.createLinearGradient(0,110,0,610);g.addColorStop(0,'#182744');g.addColorStop(1,'#31546a');ctx.fillStyle=g;ctx.fillRect(v.x0,110,v.x1-v.x0,500);Art.stars(ctx,9238,65,t);
    ctx.save();ctx.globalAlpha=0.12;for(let y=170;y<570;y+=55)DeepGames.path(ctx,[[40,y],[1240,y]],'#b8fff0',2);ctx.restore();
    Art.rr(ctx,70,150,285,165,25);ctx.fillStyle='rgba(12,23,48,0.78)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#6c8ba4';ctx.stroke();UI.text(ctx,'Ракетный стенд',212,182,22,'#fff3c0','center',true);UI.text(ctx,m.mass?Math.round(m.mass)+' кг':'Пока пусто',212,222,29,'#ffffff','center',true);const power=!m.thrust?'Ждёт двигатель':m.twr<1?'Тяжеловато!':m.twr<1.35?'Тяга впритык':'Тяги хватает!';UI.text(ctx,power,212,259,20,m.twr>=1.35?'#8dff9a':m.twr<1?'#ffb38e':'#fff3a0','center',true);UI.text(ctx,m.stages+' ступени • '+(d.design.extras||[]).length+' странных',212,291,16,'#d8f5ff','center',false);
    ctx.fillStyle='#263d50';ctx.fillRect(430,560,420,22);ctx.fillStyle='#5f7c8c';ctx.fillRect(465,582,18,24);ctx.fillRect(797,582,18,24);
    if(this.drag&&this.drag.moved){const kind=this.drag.kind,top=['capsule','guidance','shield','parachute'].includes(kind);const zones=top?[[185,280,'Капсула']]:kind==='fins'?[[445,575,'Крылья сюда']]:kind==='separator'?[[350,445,'Стык 2'],[280,350,'Стык 3']]:[[445,575,'Ступень 1'],[350,445,'Ступень 2'],[280,350,'Ступень 3']];for(const z of zones){const hover=this.hover.y>=z[0]&&this.hover.y<z[1];Art.rr(ctx,475,z[0],330,z[1]-z[0]-5,22);ctx.fillStyle=hover?'rgba(255,210,63,0.22)':'rgba(126,232,255,0.09)';ctx.fill();ctx.lineWidth=hover?5:3;ctx.strokeStyle=hover?'#ffd23f':'rgba(126,232,255,0.45)';ctx.stroke();UI.text(ctx,z[2],785,(z[0]+z[1])/2,16,hover?'#fff3a0':'#b8fff0','right',true);}}
    if(!Object.keys(d.design.parts).length&&!(d.design.extras||[]).length){ctx.save();ctx.globalAlpha=0.22;RocketArt.rocket(ctx,{parts:{s1engine:'liquid',s1tank:'medium',s1hull:'standard',s1aux:'fins',s2engine:'liquid',s2tank:'small',s2hull:'light',capsule:'crew'}},1,640,555,1,{});ctx.restore();}
    RocketArt.rocket(ctx,d.design,1,640,555,1,{});
    Art.dragon(ctx,1110,565,0.55,{kind:'luchik',t,happy:true,look:-1});ctx.save();ctx.translate(1110,476);ctx.beginPath();ctx.arc(0,0,38,Math.PI,0);ctx.lineTo(43,5);ctx.lineTo(-43,5);ctx.closePath();ctx.fillStyle='#ffd23f';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#9a6335';ctx.stroke();ctx.restore();
    Art.rr(ctx,900,145,290,92,25);ctx.fillStyle='rgba(255,252,238,0.95)';ctx.fill();UI.wrap(ctx,this.eraseMode?'Коснись ступени, чтобы убрать её детали':'Перетащи деталь на ракету!',1045,179,250,20,'#513d6d',27);
    if(!Object.keys(d.design.parts).length){DeepGames.hand(ctx,[65,630],[640,485],t);UI.text(ctx,'Начни с двигателя, бака и корпуса',640,135,20,'#ffffff','center',true);}
  },
  drawFlight(ctx,d){
    const f=this.flight;if(!f)return;const v=G.view,k=M.clamp(f.alt/70000,0,1),g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,Art.mix('#477db1','#020517',k));g.addColorStop(1,Art.mix('#b8d7df','#101635',k));ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);ctx.save();ctx.globalAlpha=k;Art.stars(ctx,7712,170,G.t);ctx.restore();const scale=M.lerp(0.22,0.025,M.clamp(f.alt/30000,0,1)),ground=565+f.camera*scale;ctx.fillStyle='#425d50';ctx.fillRect(v.x0,ground,v.x1-v.x0,v.y1-ground);ctx.fillStyle='#324454';ctx.fillRect(120,ground-12,250,12);
    const rx=M.clamp(280+f.x*0.025,120,1160),ry=565-(f.alt-f.camera)*scale;if(!f.failed||f.maxAlt<30)RocketArt.rocket(ctx,d.design,f.active==null?1:f.active,rx,ry,0.82,{angle:f.angle,flame:this.running&&f.thrust>0,chute:f.chute});for(const q of this.debris){const x=M.clamp(280+q.x*0.025,50,1230),y=565-(q.y-f.camera)*scale;if(y<-80||y>800)continue;ctx.save();ctx.translate(x,y);ctx.rotate(q.a);ctx.fillStyle='#9eb3c2';ctx.fillRect(-22,-32,44,64);ctx.fillStyle='#ff9a3c';ctx.fillRect(-22,20,44,9);ctx.restore();}
    if(ground<650)Art.dragon(ctx,1050,565,0.32,{kind:'luchik',t:G.t,happy:!!(this.result&&this.result.ok),look:-1});
    Art.rr(ctx,810,105,390,140,24);ctx.fillStyle='rgba(8,15,39,0.8)';ctx.fill();UI.text(ctx,'Высота',850,138,17,'#b8fff0','left',false);UI.text(ctx,(Math.max(0,f.alt)/1000).toFixed(1)+' км',1160,138,27,'#ffffff','right',true);UI.text(ctx,'Скорость',850,178,17,'#b8fff0','left',false);UI.text(ctx,Math.round(Math.hypot(f.vx,f.vy))+' м/с',1160,178,25,'#ffffff','right',true);UI.text(ctx,'Тяга',850,218,17,'#b8fff0','left',false);UI.text(ctx,Math.round(f.thrust/1000)+' кН • ступень '+(f.active||'капсула'),1160,218,20,'#fff3c0','right',true);
    if(this.result){const panelX=rx<640?680:70,center=panelX+275;Art.rr(ctx,panelX,335,550,155,25);ctx.fillStyle=this.result.ok?'rgba(28,91,78,0.94)':'rgba(91,42,65,0.94)';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=this.result.ok?'#8dff9a':'#ff9a70';ctx.stroke();UI.wrap(ctx,this.result.text,center,385,490,23,'#ffffff',31);}
  },
  draw(ctx){const d=Workshop.slot(),v=G.view;ctx.fillStyle='#11152c';ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);if(this.flight)this.drawFlight(ctx,d);else{this.drawBuild(ctx,d);this.drawPalette(ctx);}UI.text(ctx,d.name,640,28,29,'#fff3c0','center',true);if(!this.flight){UI.text(ctx,this.eraseMode?'Ластик: коснись ступени или странной детали':'Тяни на ракету • касание значка меняет вариант',640,592,17,'#d8f5ff','center',false);if(this.drag&&this.drag.moved){ctx.save();ctx.globalAlpha=0.95;RocketArt.part(ctx,this.drag.kind==='fins'||this.drag.kind==='separator'?'aux':this.drag.kind,this.drag.value,this.drag.x,this.drag.y,0.95);ctx.restore();}}else if(!this.result)UI.text(ctx,'Испытание • ускоренное время • физика рассчитывается каждый шаг',640,650,20,'#ffffff','center',true);},
  exit(){Workshop.stop(this);S.save();},
};
