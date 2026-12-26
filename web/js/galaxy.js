// Орбитальная лаборатория: построение планетной системы и N-body испытание.
'use strict';

const GALAXY_MU=220;
const GALAXY_BODY={star:{name:'Звезда',mass:1000,r:34},rocky:{name:'Каменная планета',mass:20,r:15},gas:{name:'Газовый гигант',mass:45,r:24},moon:{name:'Луна',mass:0.3,r:8},blackhole:{name:'Чёрная дыра',mass:1500,r:30},belt:{name:'Пояс астероидов',mass:0,r:22},asteroid:{name:'Астероид',mass:0.001,r:7}};
const GALAXY_TOOLS=[['move','Двигать'],['star','Звезда'],['rocky','Планета'],['gas','Гигант'],['moon','Луна'],['belt','Астероиды'],['blackhole','Чёрная дыра'],['water','Вода'],['atmosphere','Воздух'],['orbit','Скорость'],['erase','Ластик']];

const GalaxyArt={
  face(ctx,r,t,variant,dark){
    const eye=dark?'#ffffff':'#29304b',pupil=dark?'#151329':'#ffffff',blink=((t+variant*0.71)%4.3)<0.13,y=-r*0.08;
    for(const side of [-1,1]){if(blink){DeepGames.path(ctx,[[side*r*0.32-r*0.1,y],[side*r*0.32+r*0.1,y]],eye,Math.max(2,r*0.08));}else{Art.ell(ctx,side*r*0.32,y,r*0.16,r*0.21,eye);Art.ell(ctx,side*r*0.32+r*0.035,y+r*0.035,r*0.065,r*0.09,pupil);}}
    ctx.beginPath();ctx.arc(0,r*0.17,r*0.26,0.18,Math.PI-0.18);ctx.lineWidth=Math.max(2,r*0.07);ctx.strokeStyle=eye;ctx.stroke();
  },
  body(ctx,o,x,y,t,scale){
    const d=GALAXY_BODY[o.kind]||GALAXY_BODY.asteroid,r=d.r*(scale||1);ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
    if(o.kind==='star'){
      ctx.save();ctx.rotate(t*0.06);for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(-r*0.13,-r*0.85);ctx.lineTo(0,-r*(1.3+0.08*Math.sin(t*2+i)));ctx.lineTo(r*0.13,-r*0.85);ctx.fillStyle='#ffb339';ctx.fill();}ctx.restore();ctx.globalAlpha=0.22;Art.ell(ctx,0,0,r*2.1,r*2.1);ctx.fillStyle=Art.rg(ctx,0,0,r*2.1,'#fff3a0','rgba(255,154,60,0)',0,0);ctx.fill();ctx.globalAlpha=1;Art.ell(ctx,0,0,r,r,'#ffd76a');ctx.lineWidth=3;ctx.strokeStyle='#f39a38';ctx.stroke();Art.ell(ctx,-r*0.3,-r*0.35,r*0.22,r*0.15,'rgba(255,255,255,0.38)');this.face(ctx,r,t,o.variant||0,false);
    }else if(o.kind==='blackhole'){
      ctx.save();ctx.rotate(-0.22+Math.sin(t*0.4)*0.03);for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(0,0,r*(1.75-i*0.15),r*(0.55-i*0.05),0,0,Math.PI*2);ctx.lineWidth=Math.max(3,r*0.16);ctx.strokeStyle=['#ffad42','#ff7eb6','#b07cff','#7ee8ff'][i];ctx.globalAlpha=0.85-i*0.12;ctx.stroke();}ctx.restore();ctx.globalAlpha=1;Art.ell(ctx,0,0,r*0.92,r*0.92,'#050510');ctx.lineWidth=3;ctx.strokeStyle='#6d4e9e';ctx.stroke();this.face(ctx,r*0.85,t,o.variant||0,true);for(let i=0;i<3;i++)Art.sparkle(ctx,Math.cos(t+i*2.1)*r*1.7,Math.sin(t*0.7+i*2.1)*r*0.7,4,'#fff3a0');
    }else if(o.kind==='gas'){
      ctx.save();ctx.rotate(-0.25);ctx.scale(1,0.28);ctx.beginPath();ctx.arc(0,0,r*1.6,0,Math.PI*2);ctx.lineWidth=7;ctx.strokeStyle='#f4d59b';ctx.stroke();ctx.restore();Art.ell(ctx,0,0,r,r,'#d5a9d9');ctx.save();ctx.beginPath();ctx.arc(0,0,r-1,0,Math.PI*2);ctx.clip();for(let i=-4;i<=4;i++){ctx.fillStyle=i%2?'#a875bc':'#edc8df';ctx.fillRect(-r,i*r/4,r*2,r/8);}ctx.restore();ctx.lineWidth=3;ctx.strokeStyle='#79578e';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();this.face(ctx,r,t,o.variant||0,false);
    }else if(o.kind==='asteroid'){
      ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=r*(0.82+0.17*Math.sin(i*3.7+(o.variant||0)));const px=Math.cos(a)*rr,py=Math.sin(a)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle=['#a58b7a','#8794a5','#b39a75'][o.variant%3];ctx.fill();ctx.lineWidth=Math.max(1.5,r*0.16);ctx.strokeStyle='#514c60';ctx.stroke();Art.ell(ctx,-r*0.25,-r*0.2,r*0.18,r*0.13,'rgba(255,255,255,0.25)');if(r>6)this.face(ctx,r*0.75,t,o.variant||0,false);
    }else{
      Art.ell(ctx,0,0,r,r,o.kind==='moon'?'#b9b8ca':o.water?'#398dc1':['#ad7d67','#8b9b78','#a889b7'][o.variant%3]);ctx.lineWidth=3;ctx.strokeStyle=o.kind==='moon'?'#69677e':'#4d6370';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.save();ctx.globalAlpha=0.4;for(let i=0;i<4;i++)Art.ell(ctx,Math.cos(i*2.1+o.variant)*r*0.5,Math.sin(i*1.7)*r*0.46,r*0.2,r*0.14,o.water?'#9ee85f':'#66566d');ctx.restore();Art.ell(ctx,-r*0.32,-r*0.38,r*0.19,r*0.12,'rgba(255,255,255,0.35)');this.face(ctx,r,t,o.variant||0,false);
    }
    if(o.atmosphere){ctx.beginPath();ctx.arc(0,0,r+5,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle='rgba(126,232,255,0.85)';ctx.stroke();}ctx.restore();
  },
  belt(ctx,o,t){ctx.save();ctx.globalAlpha=0.35;ctx.beginPath();ctx.arc(o.x,o.y,o.radius,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle='#ffd76a';ctx.setLineDash([5,9]);ctx.stroke();ctx.restore();for(let i=0;i<18;i++){const a=i*Math.PI*2/18+t*0.035*(o.orbit||1),rr=o.radius+Math.sin(i*2.3)*7;GalaxyArt.body(ctx,{kind:'asteroid',variant:i%6},o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr,t,0.7+(i%3)*0.12);}}
};

const LivingGalaxy={
  root(){return S.data.galaxy;},slot(i){const r=this.root();return r.slots[M.clamp(i==null?r.active:i,0,2)];},sys(d){return(d||this.slot()).system;},select(i){this.root().active=M.clamp(i,0,2);S.save();},
  object(id,d){return this.sys(d).bodies.find(o=>o.id===Number(id));},nearest(kind,x,y,d,radius){let best=null,bd=radius||1e9;for(const o of this.sys(d).bodies){if(o.kind==='belt'||kind&&!kind.includes(o.kind))continue;const dd=Math.hypot(o.x-x,o.y-y);if(dd<bd){bd=dd;best=o;}}return best;},
  markCreated(){const d=this.slot(),r=this.root();d.created=true;if(!r.created){r.created=1;stat('galaxyCreated');}Ach.check();},
  add(kind,x,y){
    const s=this.sys(),allowed=['star','rocky','gas','moon','blackhole','belt'];if(!allowed.includes(kind)||s.bodies.length>=24)return null;
    const max=kind==='star'?2:kind==='blackhole'?1:kind==='belt'?2:kind==='moon'?6:8;if(s.bodies.filter(o=>o.kind===kind).length>=max){Sound.boing();return null;}
    x=M.clamp(x,90,1190);y=M.clamp(y,145,565);
    if(kind==='belt'){
      const host=this.nearest(['star','blackhole'],x,y,null,500);if(!host){Sound.boing();Voice.say('Пояс астероидов должен окружать звезду или чёрную дыру.');return null;}
      if(s.bodies.some(o=>o.kind==='belt'&&o.hostId===host.id)){Sound.boing();return null;}
      const o={id:s.nextId++,kind,x:host.x,y:host.y,hostId:host.id,radius:M.clamp(Math.hypot(x-host.x,y-host.y),100,380),orbit:1,water:false,atmosphere:false,variant:s.nextId%6};s.bodies.push(o);this.markCreated();S.save();Sound.chime(0.9);return o;
    }
    if(this.nearest(null,x,y,null,55)){Sound.boing();return null;}
    const host=kind==='moon'?this.nearest(['rocky','gas'],x,y,null,180):null;if(kind==='moon'&&!host){Sound.boing();Voice.say('Луну нужно поставить рядом с планетой.');return null;}
    const o={id:s.nextId++,kind,x,y,orbit:1,water:false,atmosphere:false,variant:s.nextId%6,hostId:host?host.id:0};s.bodies.push(o);this.markCreated();S.save();Sound.pop(kind==='star'||kind==='blackhole'?1.35:1);return o;
  },
  example(){
    const s=this.sys();s.bodies=[
      {id:1,kind:'star',x:640,y:345,orbit:1,water:false,atmosphere:false,variant:0,hostId:0},
      {id:2,kind:'rocky',x:865,y:345,orbit:1,water:true,atmosphere:true,variant:1,hostId:1},
      {id:3,kind:'moon',x:865,y:380,orbit:1,water:false,atmosphere:false,variant:2,hostId:2},
      {id:4,kind:'gas',x:395,y:345,orbit:1,water:false,atmosphere:false,variant:3,hostId:1},
      {id:5,kind:'belt',x:640,y:345,orbit:1,water:false,atmosphere:false,variant:4,hostId:1,radius:150}
    ];s.nextId=6;this.markCreated();S.save();Sound.magic();
  },
  erase(id){const s=this.sys(),i=s.bodies.findIndex(o=>o.id===id);if(i<0)return false;s.bodies.splice(i,1);S.save();Sound.pop(0.65);return true;},
  toggle(id,kind){const o=this.object(id);if(!o||!['rocky','gas'].includes(o.kind))return false;if(kind==='water'&&o.kind==='rocky')o.water=!o.water;else if(kind==='atmosphere')o.atmosphere=!o.atmosphere;else return false;this.markCreated();S.save();Sound.chime(1.15);return true;},
  cycleOrbit(id){const o=this.object(id);if(!o||o.kind==='star'||o.kind==='blackhole')return false;const values=[0.55,1,1.45];o.orbit=values[(values.indexOf(o.orbit)+1)%values.length];S.save();Sound.pop(1+o.orbit*0.1);return true;},
  initialBodies(){
    const s=this.sys(),raw=s.bodies.map(o=>Object.assign({},o)),out=raw.filter(o=>o.kind!=='belt').map(o=>({body:o,x:o.x,y:o.y,vx:0,vy:0,ax:0,ay:0,alive:true,escaped:false,trail:[]}));
    for(const q of out){
      if(q.body.kind==='star'||q.body.kind==='blackhole')continue;let host=null;
      if(q.body.hostId)host=raw.find(o=>o.id===q.body.hostId);
      if(q.body.kind==='moon')host=host&&['rocky','gas'].includes(host.kind)?host:this.nearest(['rocky','gas'],q.body.x,q.body.y,null,180);
      else host=host&&['star','blackhole'].includes(host.kind)?host:this.nearest(['star','blackhole'],q.body.x,q.body.y,null,1000);
      if(!host){q.vx=28;q.vy=-12;continue;}const hq=out.find(v=>v.body.id===host.id),dx=q.body.x-host.x,dy=q.body.y-host.y,r=Math.max(25,Math.hypot(dx,dy)),v=Math.sqrt(GALAXY_MU*GALAXY_BODY[host.kind].mass/r)*q.body.orbit,a=Math.atan2(dy,dx);q.body.hostId=host.id;q.vx=(hq?hq.vx:0)-Math.sin(a)*v;q.vy=(hq?hq.vy:0)+Math.cos(a)*v;
    }
    for(const belt of raw.filter(o=>o.kind==='belt')){
      const host=raw.find(o=>o.id===belt.hostId)||this.nearest(['star','blackhole'],belt.x,belt.y,null,500);if(!host)continue;const hq=out.find(v=>v.body.id===host.id);if(!hq)continue;
      for(let i=0;i<16;i++){const a=i*Math.PI*2/16,r=belt.radius+Math.sin(i*2.3)*5,v=Math.sqrt(GALAXY_MU*GALAXY_BODY[host.kind].mass/r)*belt.orbit,body={id:-belt.id*100-i,kind:'asteroid',variant:i%6,orbit:belt.orbit,hostId:host.id,beltId:belt.id};out.push({body,x:host.x+Math.cos(a)*r,y:host.y+Math.sin(a)*r,vx:hq.vx-Math.sin(a)*v,vy:hq.vy+Math.cos(a)*v,ax:0,ay:0,alive:true,escaped:false,trail:[]});}
    }
    return out;
  },
  start(scene){const s=this.sys(),bodies=s.bodies;scene.sim=[];scene.running=false;if(!bodies.length){scene.result={ok:false,text:'Система пуста. Поставь звезду и планету — или открой готовый пример.'};Sound.boing();return;}if(!bodies.some(o=>o.kind==='star'||o.kind==='blackhole')){scene.result={ok:false,text:'Нужна звезда или чёрная дыра: они удерживают планеты гравитацией.'};Sound.boing();return;}if(!bodies.some(o=>o.kind==='rocky'||o.kind==='gas')){scene.result={ok:false,text:'Добавь планету. Луны и астероиды будут вращаться рядом с ней и звездой.'};Sound.boing();return;}scene.sim=this.initialBodies();scene.time=0;scene.running=true;scene.result=null;s.launches++;dSave();Sound.whoosh();Voice.say('Время запущено. Луны кружатся вокруг планет, астероиды — вокруг звезды. Чёрная дыра тоже притягивает всё вокруг.');},
  stop(scene){scene.running=false;},
  fail(scene,text){scene.running=false;scene.result={ok:false,text};Sound.boing();Voice.say(text);},
  finish(scene){const s=this.sys();scene.running=false;const alive=scene.sim.filter(q=>q.alive&&!q.escaped&&!['star','blackhole','asteroid'].includes(q.body.kind));let habitable=false;for(const q of alive){if(q.body.kind!=='rocky'||!q.body.water||!q.body.atmosphere)continue;const star=this.nearest(['star'],q.body.x,q.body.y,null,1000),host=scene.sim.find(v=>v.body.id===(star&&star.id));if(host){const r=Math.hypot(q.x-host.x,q.y-host.y);if(r>=165&&r<=350)habitable=true;}}
    const text=habitable?'Живая планета, её луна и астероиды выдержали проверку временем!':'Орбиты устойчивы! Для живого мира каменной планете нужны вода, воздух и зелёная зона звезды.';scene.result={ok:true,text,habitable};s.stable++;s.bestOrbit=Math.max(s.bestOrbit,Math.round(scene.time));this.slot().systems=1;if((S.data.stats.galaxySystem||0)<1)stat('galaxySystem');Ach.check();dSave();Sound.win();G.burst(640,340,{kind:'star',n:70,colors:SF_COLORS,speed:240});Voice.say(text);},
  update(scene,dt){if(!scene.running)return;let remain=Math.min(dt,0.06)*5;while(remain>0&&scene.running){const h=Math.min(1/60,remain);this.step(scene,h);remain-=h;}},
  step(scene,h){
    scene.time+=h;const sim=scene.sim;for(const q of sim){q.ax=0;q.ay=0;}
    for(let i=0;i<sim.length;i++){const a=sim[i];if(!a.alive)continue;for(let j=i+1;j<sim.length;j++){const b=sim[j];if(!b.alive)continue;const dx=b.x-a.x,dy=b.y-a.y,r2=dx*dx+dy*dy,r=Math.max(8,Math.sqrt(r2)),force=GALAXY_MU/(r2*r);a.ax+=dx*force*GALAXY_BODY[b.body.kind].mass;a.ay+=dy*force*GALAXY_BODY[b.body.kind].mass;b.ax-=dx*force*GALAXY_BODY[a.body.kind].mass;b.ay-=dy*force*GALAXY_BODY[a.body.kind].mass;}}
    // Луны и камни пояса движутся вместе с хозяином и дополнительно обращаются вокруг него.
    // Так движение массивного центрального тела не отрывает локальные орбиты из-за суммирования малых сил.
    for(const q of sim){if(!q.alive||!['moon','asteroid'].includes(q.body.kind)||!q.body.hostId)continue;const host=sim.find(v=>v.alive&&v.body.id===q.body.hostId);if(!host)continue;const dx=host.x-q.x,dy=host.y-q.y,r2=dx*dx+dy*dy,r=Math.max(8,Math.sqrt(r2)),force=GALAXY_MU*GALAXY_BODY[host.body.kind].mass/(r2*r);q.ax=host.ax+dx*force;q.ay=host.ay+dy*force;}
    for(const q of sim){if(!q.alive)continue;q.vx+=q.ax*h;q.vy+=q.ay*h;q.x+=q.vx*h;q.y+=q.vy*h;if(!['star','blackhole'].includes(q.body.kind)&&scene.time%0.18<h&&(q.body.kind!=='asteroid'||q.body.id%4===0)){q.trail.push([q.x,q.y]);if(q.trail.length>(q.body.kind==='asteroid'?70:150))q.trail.shift();}}
    for(let i=0;i<sim.length;i++){const a=sim[i];if(!a.alive)continue;for(let j=i+1;j<sim.length;j++){const b=sim[j];if(!b.alive||(a.body.kind==='asteroid'&&b.body.kind==='asteroid'))continue;const rr=GALAXY_BODY[a.body.kind].r+GALAXY_BODY[b.body.kind].r;if(Math.hypot(a.x-b.x,a.y-b.y)<rr*0.82){
      if(['star','blackhole'].includes(a.body.kind)||['star','blackhole'].includes(b.body.kind)){const source=['star','blackhole'].includes(a.body.kind)?a:b,other=source===a?b:a;if(other.body.kind==='asteroid'){other.alive=false;continue;}return this.fail(scene,source.body.kind==='blackhole'?'Чёрная дыра притянула и поглотила небесное тело. Увеличь расстояние или орбитальную скорость.':'Планета упала на звезду: орбита была слишком близкой или медленной.');}
      if(a.body.kind==='asteroid'||b.body.kind==='asteroid'){const rock=a.body.kind==='asteroid'?a:b;rock.alive=false;continue;}
      if(a.body.kind==='moon'||b.body.kind==='moon')return this.fail(scene,'Луна столкнулась с планетой. Поставь её чуть дальше от поверхности.');
      return this.fail(scene,'Две планеты столкнулись. Разведи их орбиты дальше друг от друга.');
    }}}
    for(const q of sim)if(q.alive&&!['star','blackhole'].includes(q.body.kind)&&(q.x<-100||q.x>1380||q.y<-100||q.y>850)){q.escaped=true;if(q.body.kind==='asteroid'){q.alive=false;continue;}return this.fail(scene,q.body.kind==='moon'?'Луна оторвалась от планеты и улетела. Уменьши её скорость или выбери устойчивую орбиту.':'Планета улетела из системы: скорость выше устойчивой орбитальной.');}
    if(scene.time>=75)return this.finish(scene);
  },
  systemInfo(scene){const ok=!!(scene&&scene.result&&scene.result.ok);return{mechanical:ok,wind:ok,light:ok,echo:ok,score:ok?4:0};},
  toolIcon(ctx,kind,color){if(kind==='belt'){GalaxyArt.belt(ctx,{x:0,y:0,radius:31,orbit:1},0);return;}if(GALAXY_BODY[kind]){GalaxyArt.body(ctx,{kind,variant:2,water:kind==='rocky'},0,0,G.t,kind==='blackhole'?0.68:0.8);return;}if(kind==='water'){Art.ell(ctx,0,5,24,30,'#4fb7ff');Art.ell(ctx,-8,-3,6,10,'rgba(255,255,255,0.5)');}else if(kind==='atmosphere'){for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,5,13+i*9,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle='#b8fff0';ctx.stroke();}}else if(kind==='orbit'){ctx.beginPath();ctx.ellipse(0,0,34,20,-0.3,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle=color;ctx.stroke();Art.roundStar(ctx,25,-13,9,'#fff3a0','#fff');}else if(kind==='erase'){ctx.save();ctx.rotate(-0.5);Art.rr(ctx,-23,-13,46,27,6);ctx.fillStyle=color;ctx.fill();ctx.restore();}else Art.icon(ctx,'move',0,0,0.8,G.t);}
};
function dSave(){S.save();}

G.scenes.livingGalaxySlots={
  enter(){if(!Constellation.data().completed){G.go('map');return;}UI.add(this,{x:G.view.x0+70,y:70,r:46,icon:'back',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;},onTap:()=>G.go('sandboxHub')});Voice.say('Выбирай планетную систему. Поставь тела, задай скорости и проверь орбиты временем.');},
  down(x,y){if(y<180||y>570)return;[350,640,930].forEach((cx,i)=>{if(Math.abs(x-cx)<135){LivingGalaxy.select(i);G.go('livingGalaxy');}});},
  draw(ctx){const t=G.t,v=G.view,g=ctx.createLinearGradient(0,v.y0,0,v.y1);g.addColorStop(0,'#050821');g.addColorStop(1,'#352452');ctx.fillStyle=g;ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);Art.stars(ctx,7712,160,t);UI.text(ctx,'Орбитальная лаборатория',640,65,40,'#fff3c0','center',true);UI.text(ctx,'Три системы • Гравитация вместо декораций',640,112,22,'#d8f5ff','center',false);
    [350,640,930].forEach((x,i)=>{const d=LivingGalaxy.slot(i),s=LivingGalaxy.sys(d),active=LivingGalaxy.root().active===i;Art.rr(ctx,x-140,175,280,370,30);ctx.fillStyle='rgba(255,252,238,0.95)';ctx.fill();ctx.lineWidth=active?8:5;ctx.strokeStyle=active?'#ffd23f':SF_COLORS[i];ctx.stroke();Art.rr(ctx,x-125,195,250,205,22);ctx.fillStyle='#090c29';ctx.fill();ctx.save();ctx.beginPath();ctx.rect(x-125,195,250,205);ctx.clip();for(const o of s.bodies){const px=x+(o.x-640)*0.18,py=298+(o.y-350)*0.3;if(o.kind==='belt')GalaxyArt.belt(ctx,{x:px,y:py,radius:o.radius*0.18,orbit:o.orbit},t);else GalaxyArt.body(ctx,o,px,py,t,0.52);}if(!s.bodies.length){GalaxyArt.body(ctx,{kind:'star',variant:0},x,295,t,0.8);ctx.save();ctx.globalAlpha=0.4;ctx.beginPath();ctx.ellipse(x,295,95,45,0,0,Math.PI*2);ctx.strokeStyle='#7ee8ff';ctx.stroke();ctx.restore();}ctx.restore();UI.text(ctx,d.name,x,435,27,'#4b3168','center',false);UI.text(ctx,s.bodies.length?s.bodies.length+' тел • '+s.stable+' проверок':'Новая пустая система',x,478,18,'#725581','center',false);UI.text(ctx,active?'Продолжить':'Открыть',x,518,20,'#8f6cf2','center',true);});UI.text(ctx,'Строй систему • Запускай время • Исправляй орбиты',640,615,22,'#fff3c0','center',false);}
};

G.scenes.livingGalaxy={
  enter(){
    if(!Constellation.data().completed){G.go('map');return;}this.tool='star';this.drag=null;this.hover={x:640,y:350};this.running=false;this.result=null;this.sim=[];this.time=0;
    UI.add(this,{x:G.view.x0+70,y:65,r:43,icon:'back',color:'#8f6cf2',place:b=>{b.x=G.view.x0+70;b.y=65;},onTap:()=>{S.save();G.go('sandboxHub');}});
    UI.add(this,{x:220,y:65,w:215,h:56,label:'3 системы',icon:'galaxy',iconX:-76,fontSize:21,color:'#b07cff',onTap:()=>{S.save();G.go('livingGalaxySlots');}});
    this.exampleBtn=UI.add(this,{x:650,y:65,w:260,h:56,label:'Готовый пример',icon:'star',iconX:-98,fontSize:20,color:'#8f6cf2',onTap:()=>{if(!this.running){LivingGalaxy.example();this.result=null;this.sim=[];this.time=0;this.syncUI();}}});
    this.runBtn=UI.add(this,{x:1080,y:65,w:250,h:62,label:'Запустить время',icon:'next',iconX:-98,fontSize:22,color:'#41d982',pulse:true,onTap:()=>{if(this.running){LivingGalaxy.stop(this);}else LivingGalaxy.start(this);this.syncUI();}});
    this.tools=GALAXY_TOOLS.map((def,i)=>UI.add(this,{x:90+i*108,y:657,r:37,color:def[0]==='erase'?'#ff9a70':'#66558f',draw:(ctx,b)=>{LivingGalaxy.toolIcon(ctx,def[0],b.pulse?'#fff3a0':SF_COLORS[i%6]);UI.text(ctx,def[1],0,48,11,'#ffffff','center',true);},onTap:()=>{this.tool=def[0];this.drag=null;this.syncUI();Sound.pop(1);}}));this.syncUI();Voice.say('Открой готовый пример или построй свою систему. Добавляй планеты, луны, пояс астероидов и чёрную дыру. Запускай время и смотри на орбиты.');
  },
  syncUI(){this.runBtn.label=this.running?'Стоп':'Запустить время';this.runBtn.icon=this.running?'replay':'next';this.runBtn.pulse=!this.running;this.exampleBtn.hidden=this.running;for(let i=0;i<this.tools.length;i++){this.tools[i].hidden=this.running;this.tools[i].pulse=!this.running&&GALAXY_TOOLS[i][0]===this.tool;}},
  hit(x,y){const b=LivingGalaxy.sys().bodies;for(let i=b.length-1;i>=0;i--){const o=b[i];if(o.kind==='belt'){if(Math.abs(Math.hypot(x-o.x,y-o.y)-o.radius)<32)return o;}else if(Math.hypot(x-o.x,y-o.y)<GALAXY_BODY[o.kind].r+25)return o;}return null;},
  down(x,y){
    if(this.running||y<125||y>590)return;const hit=this.hit(x,y);
    if(this.tool==='erase'){if(hit){LivingGalaxy.erase(hit.id);this.result=null;}return;}
    if(this.tool==='move'){if(hit)this.drag={id:hit.id,dx:hit.x-x,dy:hit.y-y,kind:hit.kind};return;}
    if(this.tool==='orbit'){if(hit)LivingGalaxy.cycleOrbit(hit.id);else Sound.boing();this.result=null;return;}
    if(this.tool==='water'||this.tool==='atmosphere'){if(hit)LivingGalaxy.toggle(hit.id,this.tool);else Sound.boing();this.result=null;return;}
    const o=LivingGalaxy.add(this.tool,x,y);if(o){G.burst(o.kind==='belt'?x:o.x,o.kind==='belt'?y:o.y,{kind:'star',n:12,colors:['#fff3a0','#7ee8ff'],speed:100});this.result=null;}
  },
  move(x,y){
    this.hover={x,y};if(!this.drag)return;const o=LivingGalaxy.object(this.drag.id);if(!o)return;
    if(o.kind==='belt'){const host=LivingGalaxy.object(o.hostId);if(host)o.radius=M.clamp(Math.hypot(x-host.x,y-host.y),90,400);return;}
    o.x=M.clamp(x+this.drag.dx,90,1190);o.y=M.clamp(y+this.drag.dy,145,565);
    if(o.kind==='star'||o.kind==='blackhole')for(const b of LivingGalaxy.sys().bodies)if(b.kind==='belt'&&b.hostId===o.id){b.x=o.x;b.y=o.y;}
    if(o.kind==='moon'){const host=LivingGalaxy.nearest(['rocky','gas'],o.x,o.y,null,180);o.hostId=host?host.id:0;}
  },
  up(){if(this.drag){this.drag=null;S.save();this.result=null;}},
  update(dt){LivingGalaxy.update(this,dt);this.runBtn.label=this.running?'Стоп':'Запустить время';},
  hint(){if(this.running)return 'Орбиты под наблюдением • '+Math.floor(this.time)+' / 75 секунд';if(this.result)return this.result.text;return{move:'Двигай тела и луны • кольцо пояса меняется перетаскиванием',star:'Звезда удерживает планеты и согревает живой мир',rocky:'Каменная планета может стать живым миром',gas:'Полосатый гигант притягивает соседей сильнее',moon:'Поставь луну рядом с планетой — она будет её спутником',belt:'Коснись орбиты вокруг звезды: появится пояс из 16 астероидов',blackhole:'Чёрная дыра очень массивная и поглощает приблизившиеся тела',water:'Коснись каменной планеты: появятся океаны',atmosphere:'Коснись планеты: появится воздушная оболочка',orbit:'Касайся тела: медленно • ровно • быстро',erase:'Убери небесное тело или пояс'}[this.tool];},
  draw(ctx){
    const d=LivingGalaxy.slot(),s=LivingGalaxy.sys(d),t=G.t,v=G.view;ctx.fillStyle='#04071d';ctx.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);Art.stars(ctx,5519,160,t);
    if(!this.running)for(const star of s.bodies.filter(o=>o.kind==='star')){ctx.save();ctx.globalAlpha=0.16;ctx.beginPath();ctx.arc(star.x,star.y,350,0,Math.PI*2);ctx.arc(star.x,star.y,165,0,Math.PI*2,true);ctx.fillStyle='#41d982';ctx.fill('evenodd');ctx.restore();for(const o of s.bodies){if(['star','blackhole','belt'].includes(o.kind)||o===star)continue;const r=Math.hypot(o.x-star.x,o.y-star.y);if(r<500){ctx.save();ctx.globalAlpha=0.2;ctx.beginPath();ctx.arc(star.x,star.y,r,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle='#d8f5ff';ctx.stroke();ctx.restore();}}}
    if(!this.running)for(const moon of s.bodies.filter(o=>o.kind==='moon')){const host=LivingGalaxy.object(moon.hostId);if(host){ctx.save();ctx.globalAlpha=0.45;ctx.beginPath();ctx.arc(host.x,host.y,Math.hypot(moon.x-host.x,moon.y-host.y),0,Math.PI*2);ctx.lineWidth=2;ctx.setLineDash([4,6]);ctx.strokeStyle='#ff9ad5';ctx.stroke();ctx.restore();}}
    for(const q of this.sim)if(q.trail.length>1)DeepGames.path(ctx,q.trail,q.body.kind==='asteroid'?'rgba(255,215,106,0.18)':'rgba(126,232,255,0.32)',q.body.kind==='asteroid'?2:3);
    if(this.running||this.result&&this.sim.length){for(const q of this.sim)if(q.alive&&!q.escaped)GalaxyArt.body(ctx,q.body,q.x,q.y,t,1);}else{
      for(const o of s.bodies.filter(o=>o.kind==='belt')){GalaxyArt.belt(ctx,o,t);UI.text(ctx,'Пояс',o.x,o.y-o.radius-14,13,'#ffd76a','center',true);}
      for(const o of s.bodies){if(o.kind==='belt')continue;GalaxyArt.body(ctx,o,o.x,o.y,t,1);if(o.kind!=='star'&&o.kind!=='blackhole'){const label=o.orbit===1?'Ровно':o.orbit===0.55?'Медленно':'Быстро';UI.text(ctx,label,o.x,o.y+GALAXY_BODY[o.kind].r+22,13,o.orbit===1?'#8dff9a':o.orbit===0.55?'#ffd76a':'#ff9a70','center',true);}if(o.water||o.atmosphere)UI.text(ctx,(o.water?'Вода':'')+(o.water&&o.atmosphere?' • ':'')+(o.atmosphere?'Воздух':''),o.x,o.y-GALAXY_BODY[o.kind].r-16,12,'#b8fff0','center',false);}
    }
    Art.dragon(ctx,125,265,0.23,{kind:'kosmik',t,happy:true,flying:true,lift:35,look:1});Art.dragon(ctx,1160,255,0.22,{kind:'luchik',t:t+1,happy:true,flying:true,lift:45,look:-1});
    UI.text(ctx,d.name,640,28,29,'#fff3c0','center',true);UI.text(ctx,s.bodies.length+' объектов • '+s.stable+' устойчивых проверок',640,102,17,'#d8f5ff','center',false);
    if(!s.bodies.length){GalaxyArt.body(ctx,{kind:'star',variant:0},640,345,t,1.2);DeepGames.hand(ctx,[90,620],[640,345],t);UI.text(ctx,'Открой готовый пример — или поставь звезду и планету',640,500,23,'#ffffff','center',true);}
    if(this.result){Art.rr(ctx,265,480,750,105,24);ctx.fillStyle=this.result.ok?'rgba(24,84,72,0.94)':'rgba(85,40,72,0.94)';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=this.result.ok?'#8dff9a':'#ff9a70';ctx.stroke();UI.wrap(ctx,this.result.text,640,520,690,21,'#ffffff',28);}else if(!this.running){Art.rr(ctx,160,592,960,36,18);ctx.fillStyle='rgba(17,11,45,0.85)';ctx.fill();UI.text(ctx,this.hint(),640,616,16,'#ffffff','center',false);}else{Art.rr(ctx,430,594,420,16,8);ctx.fillStyle='#272043';ctx.fill();Art.rr(ctx,430,594,420*M.clamp(this.time/75,0,1),16,8);ctx.fillStyle='#8dff9a';ctx.fill();UI.text(ctx,this.hint(),640,625,19,'#fff3c0','center',true);}
  },
  exit(){LivingGalaxy.stop(this);S.save();},
};
