// Часовия: суточные циклы, зубчатые передачи, маятники, программы и ритмы.
'use strict';
(function(){
  const ID=TURTLE_PLANET.id,D=DeepGames,GOLD='#ffd23f',BLUE='#7ee8ff',PINK='#ff9ad5',GREEN='#41d982';
  const game=(key,mode,title,def)=>D.game(key,ID,mode,title,def,(ctx,t)=>icon(ctx,key,t));
  function turtle(ctx,x,y,s,t,happy){D.character(ctx,ID,x,y,s,t,{happy});}
  function icon(ctx,key,t){
    if(key==='turtledawns'){Art.ell(ctx,0,0,27,27,'#615c78');Art.ell(ctx,0,-28,12,12,GOLD);D.path(ctx,[[0,0],[20,15]],'#fff',6);}
    else if(key==='turtlegears'){D.gear(ctx,-13,0,24,GOLD,t,10);D.gear(ctx,22,12,18,BLUE,-t,9);}
    else if(key==='turtlepath'){for(const r of [34,23,12]){ctx.beginPath();ctx.arc(0,0,r,0.35,Math.PI*1.75);ctx.lineWidth=6;ctx.strokeStyle=r===23?PINK:BLUE;ctx.stroke();}}
    else if(key==='turtlependulum'){D.path(ctx,[[-22,-30],[0,22],[24,-30]],'#fff',5);Art.ell(ctx,0,24,12,12,GOLD);}
    else if(key==='turtleminutes'){D.arrow(ctx,-17,10,'right',GREEN,0.65);D.arrow(ctx,16,-10,'up',BLUE,0.65);}
    else if(key==='turtlehands'){Art.ell(ctx,0,0,33,33,'#fff2c4');D.path(ctx,[[0,0],[0,-27]],GOLD,6);D.path(ctx,[[0,0],[25,14]],PINK,5);}
    else{for(let i=0;i<3;i++){Art.ell(ctx,-25+i*25,-8+i%2*12,10,14,[GOLD,BLUE,PINK][i]);D.path(ctx,[[-25+i*25,-30],[-25+i*25,-20]],'#fff',4);}}
  }

  game('turtledawns','turtleDayDial','Крути день',{
    init(){this.targets=[-Math.PI/2,0,Math.PI/2,Math.PI];this.index=0;this.a=0.65;this.drag=false;this.center=[640,345];this.r=190;},
    pos(a){return[640+Math.cos(a==null?this.a:a)*190,345+Math.sin(a==null?this.a:a)*190];},
    down(x,y){const p=this.pos();if(D.dist(x,y,p[0],p[1])<90)this.drag=true;},
    move(x,y){if(this.drag)this.a=Math.atan2(y-345,x-640);},
    up(){if(!this.drag)return;this.drag=false;if(this.index<4&&Math.abs(D.angleDiff(this.a,this.targets[this.index]))<0.3){this.index++;this.score=this.index;D.pop(640,345,GOLD,18);if(this.index===4)this.win('Все части дня на месте!');else Sound.magic();}},
    render(ctx,t){D.header(ctx,this,this.index/4);Art.ell(ctx,640,345,145,145,'rgba(45,59,87,0.72)');for(let i=0;i<12;i++){const a=i*Math.PI/6;Art.ell(ctx,640+Math.cos(a)*126,345+Math.sin(a)*126,5,5,i%3?BLUE:GOLD);}if(this.index<4){const a=this.targets[this.index],p=this.pos(a);ctx.save();ctx.setLineDash([8,9]);ctx.beginPath();ctx.arc(640,345,190,a-0.3,a+0.3);ctx.lineWidth=12;ctx.strokeStyle=GREEN;ctx.stroke();ctx.restore();if(this.index===0)Art.roundStar(ctx,p[0],p[1],24,GOLD,'#fff');else if(this.index===1)Art.ell(ctx,p[0],p[1],26,26,GOLD);else if(this.index===2)Art.heart(ctx,p[0],p[1],25,PINK);else{Art.ell(ctx,p[0],p[1],25,25,'#d8baff');Art.ell(ctx,p[0]+10,p[1]-8,20,20,'#615c78');}}const p=this.pos();Art.ell(ctx,p[0],p[1],34,34,GOLD);D.knob(ctx,p[0],p[1],'#fff',t,40);turtle(ctx,640,490,0.55,t,this.won);if(!this.index&&!this.drag)D.circleHand(ctx,640,345,190,t,this.a);}
  });

  game('turtlegears','turtleGearTrain','Соедини механизм',{
    init(){this.driver={x:160,y:350,r:85};this.output={x:1075,y:350,r:90};const rs=[80,90,85,90],xs=[340,525,705,890];this.items=rs.map((r,i)=>({r,tx:xs[i],ty:350,x:285+i*225,y:565,sx:285+i*225,sy:565,done:false,color:[GOLD,BLUE,PINK,GREEN][i]}));this.drag=-1;this.chain=[];this.stable=0;this.rot=0;},
    nodes(){return[this.driver].concat(this.items,[this.output]);},
    down(x,y){let best=75;this.drag=-1;this.items.forEach((o,i)=>{const d=D.dist(x,y,o.x,o.y);if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,80,1200);o.y=D.clamp(y,145,585);}},
    up(){this.drag=-1;},
    tick(dt){const n=this.nodes();this.chain=n.slice(0,-1).map((o,i)=>Math.abs(D.dist(o.x,o.y,n[i+1].x,n[i+1].y)-(o.r+n[i+1].r))<29);const ok=this.chain.every(Boolean);this.stable=ok?this.stable+dt:0;this.score=this.chain.filter(Boolean).length;if(ok)this.rot+=dt*1.7;if(this.stable>0.8)this.win('Весь механизм вращается!');},
    render(ctx,t){D.header(ctx,this,this.score/5);D.gear(ctx,this.driver.x,this.driver.y,this.driver.r,GOLD,this.rot,14);D.gear(ctx,this.output.x,this.output.y,this.output.r,this.chain.every(Boolean)?GREEN:'#77768a',-this.rot*0.9,14);for(const o of this.items){ctx.save();ctx.setLineDash([7,8]);ctx.beginPath();ctx.arc(o.tx,o.ty,o.r,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,0.25)';ctx.stroke();ctx.restore();}const n=this.nodes();for(let i=0;i<this.chain.length;i++)if(this.chain[i])D.path(ctx,[[n[i].x,n[i].y],[n[i+1].x,n[i+1].y]],GREEN,8);this.items.forEach((o,i)=>D.gear(ctx,o.x,o.y,o.r,o.color,this.rot*(i%2?1:-1),12));if(!this.score&&this.drag<0)D.hand(ctx,[this.items[0].x,this.items[0].y],[this.items[0].tx,this.items[0].ty],t);}
  });

  game('turtlepath','turtleRingMaze','Кольца неба',{
    init(){this.rs=[220,155,90];this.want=[0.2,2.3,4.4];this.a=[1.4,0.4,2.2];this.drag=-1;this.last=0;this.stable=0;},
    down(x,y){const r=D.dist(x,y,640,350);let best=45;this.drag=-1;this.rs.forEach((q,i)=>{const d=Math.abs(r-q);if(d<best){best=d;this.drag=i;}});this.last=Math.atan2(y-350,x-640);},
    move(x,y){if(this.drag>=0){const a=Math.atan2(y-350,x-640);this.a[this.drag]+=D.angleDiff(a,this.last);this.last=a;}},
    up(){this.drag=-1;},
    tick(dt){const lit=this.rs.map((r,i)=>Math.abs(D.angleDiff(this.a[i],this.want[i]))<0.11);this.score=lit.filter(Boolean).length;this.stable=lit.every(Boolean)?this.stable+dt:0;if(this.stable>0.75)this.win('Путь через все кольца открыт!');},
    render(ctx,t){D.header(ctx,this,this.score/3);for(let i=0;i<3;i++){const r=this.rs[i],a=this.a[i],ok=Math.abs(D.angleDiff(a,this.want[i]))<0.11;ctx.beginPath();ctx.arc(640,350,r,a+0.26,a+Math.PI*2-0.26);ctx.lineWidth=25;ctx.strokeStyle=ok?GREEN:[BLUE,PINK,GOLD][i];ctx.stroke();ctx.save();ctx.setLineDash([6,8]);ctx.beginPath();ctx.arc(640,350,r,this.want[i]-0.28,this.want[i]+0.28);ctx.lineWidth=7;ctx.strokeStyle='#ffffff';ctx.stroke();ctx.restore();const h=[640+Math.cos(a)*r,350+Math.sin(a)*r];D.knob(ctx,h[0],h[1],'#fff',t,17);}D.path(ctx,[[860,350],[640,350],[640,260]],'rgba(255,243,160,0.45)',5,[6,8]);turtle(ctx,640,365,0.32,t,this.won);if(!this.score&&this.drag<0)D.circleHand(ctx,640,350,220,t,this.a[0]);}
  });

  game('turtlependulum','turtlePendulumCatch','Поймай тихий такт',{
    init(){this.ps=[{x:340,len:225,p:0.3,s:1.35},{x:640,len:260,p:2.1,s:1.12},{x:940,len:295,p:4.2,s:0.94}];this.active=0;this.cupX=640;this.drag=false;this.armed=[true,true,true];},
    bob(i){const o=this.ps[i];return[o.x+Math.sin(o.p)*135,150+Math.cos(o.p)*o.len];},
    down(x,y){if(D.dist(x,y,this.cupX,555)<110)this.drag=true;},
    move(x){if(this.drag)this.cupX=D.clamp(x,150,1130);},
    up(){this.drag=false;},
    tick(dt){if(this.active>=6)return;this.ps.forEach((o,i)=>{o.p+=dt*o.s;const near=Math.cos(o.p)>0.982;if(!near)this.armed[i]=true;});const i=this.active%3,o=this.ps[i],b=this.bob(i),near=Math.cos(o.p)>0.982;if(near&&this.armed[i]){this.armed[i]=false;if(Math.abs(this.cupX-b[0])<82){this.active++;this.score=this.active;D.pop(b[0],b[1],GOLD,18);if(this.active===6)this.win('Шесть тихих тактов пойманы!');else Sound.magic();}}},
    render(ctx,t){D.header(ctx,this,this.active/6);this.ps.forEach((o,i)=>{const b=this.bob(i),active=this.active<6&&this.active%3===i;ctx.save();ctx.globalAlpha=active?1:0.45;D.path(ctx,[[o.x,140],b],active?GOLD:'#b8b4c9',6);Art.ell(ctx,o.x,140,16,16,'#fff2c4');Art.ell(ctx,b[0],b[1],active?32:25,active?32:25,active?GOLD:[BLUE,PINK,GREEN][i]);ctx.beginPath();ctx.arc(o.x,140,o.len,Math.PI/2-0.55,Math.PI/2+0.55);ctx.lineWidth=3;ctx.setLineDash([6,10]);ctx.strokeStyle='rgba(255,255,255,0.25)';ctx.stroke();ctx.restore();});ctx.beginPath();ctx.moveTo(this.cupX-90,520);ctx.quadraticCurveTo(this.cupX-75,610,this.cupX,610);ctx.quadraticCurveTo(this.cupX+75,610,this.cupX+90,520);ctx.closePath();ctx.fillStyle=BLUE;ctx.fill();ctx.lineWidth=6;ctx.strokeStyle='#ffffff';ctx.stroke();if(!this.active&&!this.drag)D.hand(ctx,[this.cupX,555],[340,555],t);}
  });

  game('turtleminutes','turtleProgram','Шаг за шагом',{
    init(){this.solution=['right','right','up','right','up','right','right'];this.slots=Array(7).fill(null);this.dragType=null;this.dragPos=null;this.running=false;this.step=0;this.timer=0;this.pos=[190,480];this.goal=[865,260];this.obstacles=[[325,370],[460,260],[730,370]];},
    sources(){return[{type:'right',x:350,y:590},{type:'up',x:550,y:590},{type:'left',x:750,y:590}];},
    down(x,y){if(D.dist(x,y,1110,575)<75&&this.slots.every(Boolean)){this.running=true;this.step=0;this.timer=0;this.pos=[190,480];return;}const s=this.sources().find(o=>D.dist(x,y,o.x,o.y)<65);if(s){this.dragType=s.type;this.dragPos=[x,y];return;}for(let i=0;i<7;i++)if(D.dist(x,y,170+i*145,135)<52){this.slots[i]=null;this.running=false;this.step=0;this.pos=[190,480];}},
    move(x,y){if(this.dragType)this.dragPos=[x,y];},
    up(x,y){if(!this.dragType)return;let best=70,chosen=-1;for(let i=0;i<7;i++){const d=D.dist(x,y,170+i*145,135);if(d<best){best=d;chosen=i;}}if(chosen>=0)this.slots[chosen]=this.dragType;this.dragType=null;this.dragPos=null;},
    tick(dt){if(!this.running)return;this.timer+=dt;if(this.timer<0.48)return;this.timer=0;const d=this.slots[this.step];if(!d){this.running=false;return;}let nx=this.pos[0]+(d==='right'?135:d==='left'?-135:0),ny=this.pos[1]+(d==='up'?-110:d==='down'?110:0);if(nx<100||nx>1170||ny<200||ny>520||this.obstacles.some(q=>D.dist(nx,ny,q[0],q[1])<45)){this.running=false;Sound.boing();return;}this.pos=[nx,ny];this.step++;this.score=this.step;Sound.pop(0.8+this.step*0.05);if(this.step===7){this.running=false;if(D.dist(nx,ny,this.goal[0],this.goal[1])<35)this.win('Темпа добралась без спешки!');else Sound.boing();}},
    render(ctx,t){D.header(ctx,this,this.step/7);for(let i=0;i<7;i++){Art.rr(ctx,120+i*145,90,100,90,20);ctx.fillStyle='rgba(30,45,70,0.5)';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=this.slots[i]?GREEN:'rgba(255,255,255,0.3)';ctx.stroke();if(this.slots[i])D.arrow(ctx,170+i*145,135,this.slots[i],GOLD,0.8);}let ghost=[190,480];const trail=[ghost];for(const d of this.solution){ghost=[ghost[0]+(d==='right'?135:d==='left'?-135:0),ghost[1]+(d==='up'?-110:0)];trail.push(ghost);}D.path(ctx,trail,'rgba(255,255,255,0.3)',5,[7,10]);for(const q of this.obstacles)D.rock(ctx,q[0],q[1],35,'#646578');D.flame(ctx,this.goal[0],this.goal[1],25,GREEN,t,true);turtle(ctx,this.pos[0],this.pos[1]+35,0.26,t,this.won);for(const s of this.sources()){Art.ell(ctx,s.x,s.y,50,50,'rgba(30,45,70,0.65)');D.arrow(ctx,s.x,s.y,s.type,s.type==='right'?GOLD:s.type==='up'?BLUE:PINK,0.9);}Art.ell(ctx,1110,575,58,58,this.slots.every(Boolean)?GREEN:'#696b7d');D.arrow(ctx,1110,575,'right','#ffffff',0.9);if(this.dragType&&this.dragPos)D.arrow(ctx,this.dragPos[0],this.dragPos[1],this.dragType,'#ffffff',1);if(!this.score&&!this.dragType)D.hand(ctx,[350,590],[170,135],t);}
  });

  game('turtlehands','turtleRatios','Связанные стрелки',{
    init(){this.items=[{x:330,r:2,want:0.4,a:1.25},{x:640,r:-1,want:1.8,a:0.9},{x:950,r:3,want:3,a:3.8}].map(o=>Object.assign(o,{y:350,done:false,stable:0}));this.drag=-1;},
    down(x,y){let best=130;this.drag=-1;this.items.forEach((o,i)=>{if(o.done)return;const h=[o.x+Math.cos(o.a)*105,o.y+Math.sin(o.a)*105],d=Math.min(D.dist(x,y,h[0],h[1]),D.dist(x,y,o.x,o.y));if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0){const o=this.items[this.drag];o.a=Math.atan2(y-o.y,x-o.x);}},
    up(){this.drag=-1;},
    tick(dt){for(const o of this.items){if(o.done)continue;const ok=Math.abs(D.angleDiff(o.a,o.want))<0.11&&Math.abs(D.angleDiff(o.a*o.r,o.want*o.r))<0.11;o.stable=ok?o.stable+dt:0;if(o.stable>0.45){o.done=true;this.score++;D.pop(o.x,o.y,GOLD,16);if(this.score===3)this.win('Все часы согласованы!');}}},
    render(ctx,t){D.header(ctx,this,this.score/3);for(const o of this.items){Art.ell(ctx,o.x,o.y,112,112,o.done?'#658e7c':'#fff2c4');ctx.lineWidth=6;ctx.strokeStyle=o.done?GREEN:'#66556d';ctx.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;Art.ell(ctx,o.x+Math.cos(a)*94,o.y+Math.sin(a)*94,4,4,'#9a7653');}D.path(ctx,[[o.x,o.y],[o.x+Math.cos(o.want)*105,o.y+Math.sin(o.want)*105]],'rgba(65,217,130,0.45)',4,[5,7]);D.path(ctx,[[o.x,o.y],[o.x+Math.cos(o.want*o.r)*65,o.y+Math.sin(o.want*o.r)*65]],'rgba(65,217,130,0.45)',4,[5,7]);D.path(ctx,[[o.x,o.y],[o.x+Math.cos(o.a)*105,o.y+Math.sin(o.a)*105]],GOLD,9);D.path(ctx,[[o.x,o.y],[o.x+Math.cos(o.a*o.r)*65,o.y+Math.sin(o.a*o.r)*65]],PINK,7);Art.ell(ctx,o.x,o.y,12,12,'#66556d');if(!o.done)D.knob(ctx,o.x+Math.cos(o.a)*105,o.y+Math.sin(o.a)*105,GOLD,t,17);}if(!this.score&&this.drag<0){const o=this.items[0];D.hand(ctx,[o.x+Math.cos(o.a)*105,o.y+Math.sin(o.a)*105],[o.x+Math.cos(o.want)*105,o.y+Math.sin(o.want)*105],t);}}
  });

  game('turtlechorus','turtleBellTimeline','Хор без суеты',{
    init(){this.xs=[300,535,770,1005];this.want=[190,280,370,460];this.ys=[460,190,460,190];this.drag=-1;this.stable=0;},
    down(px,py){let best=65;this.drag=-1;this.xs.forEach((x,i)=>{const d=D.dist(px,py,x,this.ys[i]);if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0)this.ys[this.drag]=D.clamp(y,165,490);},
    up(){this.drag=-1;},
    tick(dt){const ok=this.ys.map((y,i)=>Math.abs(y-this.want[i])<12);this.score=ok.filter(Boolean).length;this.stable=ok.every(Boolean)?this.stable+dt:0;if(this.stable>0.8)this.win('Каждый колокол звучит вовремя!');},
    render(ctx,t){D.header(ctx,this,this.score/4);D.path(ctx,[[190,550],[1090,550]],'rgba(255,255,255,0.35)',6);for(let i=0;i<4;i++){const x=this.xs[i],y=this.ys[i],ok=Math.abs(y-this.want[i])<12;D.path(ctx,[[x,135],[x,530]],'rgba(255,255,255,0.18)',3);D.path(ctx,[[x-35,this.want[i]],[x+35,this.want[i]]],GREEN,5,[6,7]);D.path(ctx,[[x,y+28],[x,y+45]],'#ffffff',5);Art.ell(ctx,x,y,36,44,ok?GOLD:[GOLD,BLUE,PINK,GREEN][i]);Art.ell(ctx,x,y+35,45,13,'#8b6b72');D.knob(ctx,x,y,'#ffffff',t,48);const phase=(t*0.45+y/500)%1;ctx.save();ctx.globalAlpha=1-phase;ctx.beginPath();ctx.arc(x,550,18+phase*45,0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle=[GOLD,BLUE,PINK,GREEN][i];ctx.stroke();ctx.restore();}if(!this.score&&this.drag<0)D.hand(ctx,[this.xs[0],this.ys[0]],[this.xs[0],this.want[0]],t);}
  });

  // Финал Часовии: собрать сердце часов, выставить рассвет и провести солнце через сутки.
  G.scenes[Starfrontier.finaleScene(ID)]={
    enter(){this.replay=Starfrontier.data(ID).finale;this.phase=this.replay?3:0;this.items=[{x:300,y:560,tx:480,ty:350,r:70,c:GOLD},{x:640,y:560,tx:640,ty:350,r:85,c:BLUE},{x:980,y:560,tx:800,ty:350,r:70,c:PINK}].map(o=>Object.assign(o,{done:this.replay}));if(this.replay)this.items.forEach(o=>{o.x=o.tx;o.y=o.ty;});this.drag=-1;this.a=this.replay?-Math.PI/2:0.55;this.want=-Math.PI/2;this.stable=0;this.trace=false;this.last=-Math.PI/2;this.progress=this.replay?Math.PI*2:0;this.rot=0;D.nextButton(this,ID,this.replay);if(this.replay)Voice.say(SF_CONFIG[ID].finale);},
    down(x,y){if(this.phase===0){this.drag=this.items.findIndex(o=>!o.done&&D.dist(x,y,o.x,o.y)<85);}else if(this.phase===1){const h=[640+Math.cos(this.a)*180,350+Math.sin(this.a)*180];if(D.dist(x,y,h[0],h[1])<100||D.dist(x,y,640,350)<100)this.drag=10;}else if(this.phase===2){const p=[640+Math.cos(this.a)*220,350+Math.sin(this.a)*220];if(D.dist(x,y,p[0],p[1])<100){this.trace=true;this.last=Math.atan2(y-350,x-640);}}},
    move(x,y){if(this.phase===0&&this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,100,1180);o.y=D.clamp(y,160,585);}else if(this.phase===1&&this.drag===10)this.a=Math.atan2(y-350,x-640);else if(this.phase===2&&this.trace){const a=Math.atan2(y-350,x-640),d=D.angleDiff(a,this.last);if(Math.abs(d)<0.35&&Math.abs(D.dist(x,y,640,350)-220)<85){this.a+=d;this.progress+=Math.abs(d);if(this.progress>=Math.PI*1.94){this.phase=3;D.complete(this,ID,[GOLD,BLUE,PINK,GREEN]);}}this.last=a;}},
    up(){if(this.phase===0&&this.drag>=0){const o=this.items[this.drag];this.drag=-1;if(D.dist(o.x,o.y,o.tx,o.ty)<70){o.done=true;o.x=o.tx;o.y=o.ty;D.pop(o.x,o.y,o.c,18);if(this.items.every(v=>v.done)){this.phase=1;Sound.magic();}}else{o.x=o.tx+(o.tx-640)*1.5;o.y=560;}}this.drag=-1;this.trace=false;},
    update(dt){if(this.phase===0&&this.items.every(o=>o.done))this.rot+=dt*1.8;if(this.phase===1){this.stable=Math.abs(D.angleDiff(this.a,this.want))<0.11?this.stable+dt:0;if(this.stable>0.65){this.phase=2;this.a=-Math.PI/2;this.last=-Math.PI/2;Sound.magic();}}},
    draw(ctx){const t=G.t;World.bg(ctx,t,{noDecor:true,noBeacon:true});const k=this.phase===0?this.items.filter(o=>o.done).length/5:this.phase===1?0.65:this.phase===2?0.7+this.progress/(Math.PI*2)*0.3:1;D.header(ctx,this,k,'Большой день Часовии',GOLD);Art.ell(ctx,640,350,245,245,'rgba(45,58,83,0.55)');for(let i=0;i<12;i++){const a=i*Math.PI/6;Art.ell(ctx,640+Math.cos(a)*230,350+Math.sin(a)*230,6,6,i%3?BLUE:GOLD);}for(const o of this.items)D.gear(ctx,o.x,o.y,o.r,o.c,this.rot*(o.r===85?-1:1),12);if(this.phase===1){D.path(ctx,[[640,350],[640+Math.cos(this.want)*180,350+Math.sin(this.want)*180]],GREEN,6,[7,9]);D.path(ctx,[[640,350],[640+Math.cos(this.a)*180,350+Math.sin(this.a)*180]],GOLD,11);D.path(ctx,[[640,350],[640+Math.cos(this.a*-2)*110,350+Math.sin(this.a*-2)*110]],PINK,8);D.knob(ctx,640+Math.cos(this.a)*180,350+Math.sin(this.a)*180,'#fff',t,22);}
      if(this.phase>=2){ctx.beginPath();ctx.arc(640,350,220,-Math.PI/2,-Math.PI/2+this.progress);ctx.lineWidth=10;ctx.strokeStyle=GOLD;ctx.stroke();const p=[640+Math.cos(this.a)*220,350+Math.sin(this.a)*220];Art.ell(ctx,p[0],p[1],38,38,GOLD);D.knob(ctx,p[0],p[1],'#fff',t,45);for(let i=0;i<5;i++){const open=this.progress>i*1.15;D.cloud(ctx,280+i*180,565,0.35,open?'#fff8fc':'#8d8a9f',1);if(open)Art.roundStar(ctx,280+i*180,520,17,[GOLD,BLUE,PINK,GREEN,'#d8baff'][i],'#fff');}if(this.phase===2&&!this.trace)D.circleHand(ctx,640,350,220,t,this.a);}
      turtle(ctx,190,565,0.52,t,this.phase===3);turtle(ctx,1080,565,0.43,t,this.phase===3);
    }
  };
})();
