// Пуховия: облачная лепка, плетение, физика клубков, ветер и стёганые мосты.
'use strict';
(function(){
  const ID=SHEEP_PLANET.id,D=DeepGames,PINK='#ff9ad5',WHITE='#fff8fc',BLUE='#7ee8ff',GOLD='#fff3a0',GREEN='#41d982';
  const game=(key,mode,title,def)=>D.game(key,ID,mode,title,def,(ctx,t)=>icon(ctx,key,t));
  function sheep(ctx,x,y,s,t,happy){D.character(ctx,ID,x,y,s,t,{happy});}
  function icon(ctx,key,t){
    if(key==='sheepclouds')D.cloud(ctx,0,0,0.45,WHITE);
    else if(key==='sheepblankets'){for(let i=0;i<4;i++)D.path(ctx,[[-32,-25+i*17],[32,-25+i*17]],i%2?PINK:BLUE,7);for(let i=0;i<3;i++)D.path(ctx,[[-22+i*22,-35],[-22+i*22,35]],GOLD,4);}
    else if(key==='sheeppath'){D.path(ctx,[[-32,-15],[32,15]],'#fff',8);D.cloud(ctx,0,-5,0.22,PINK);}
    else if(key==='sheepwool'){D.cloud(ctx,-13,4,0.25,WHITE);D.cloud(ctx,18,-8,0.32,PINK);}
    else if(key==='sheepcatch'){D.cloud(ctx,-18,-15,0.2,WHITE);D.path(ctx,[[-18,5],[-5,20],[24,15],[30,-20]],BLUE,5,[4,5]);}
    else if(key==='sheeplooms'){for(let i=0;i<3;i++)D.path(ctx,[[-25+i*25,-35],[0,-5+i*8],[-25+i*25,35]],[PINK,BLUE,GOLD][i],7);}
    else{Art.rr(ctx,-35,-25,70,50,12);ctx.fillStyle=PINK;ctx.fill();D.path(ctx,[[-28,-15],[28,15]],'#fff',5,[4,5]);D.path(ctx,[[-28,15],[28,-15]],GOLD,5,[4,5]);}
  }

  game('sheepclouds','sheepCloudCoverage','Слепи облачный дом',{
    init(){this.puffs=[[480,330],[560,280],[650,270],[740,290],[800,350],[650,390],[540,390]].map((q,i)=>({x:180+i*150,y:565,sx:180+i*150,sy:565,tx:q[0],ty:q[1],r:72,placed:false}));this.samples=[];for(let y=250;y<=410;y+=40)for(let x=470;x<=810;x+=42)if(((x-640)/205)**2+((y-330)/105)**2<1)this.samples.push([x,y]);this.drag=-1;this.covered=0;},
    down(x,y){let best=75;this.drag=-1;this.puffs.forEach((p,i)=>{const d=D.dist(x,y,p.x,p.y);if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0){const p=this.puffs[this.drag];p.x=D.clamp(x,90,1190);p.y=D.clamp(y,150,585);}},
    up(){if(this.drag<0)return;const p=this.puffs[this.drag];this.drag=-1;p.placed=((p.x-640)/250)**2+((p.y-340)/160)**2<1.15;if(!p.placed){p.x=p.sx;p.y=p.sy;Sound.boing();}else{D.pop(p.x,p.y,WHITE,8,'dot');}this.covered=this.samples.filter(q=>this.puffs.some(p=>p.placed&&D.dist(q[0],q[1],p.x,p.y)<p.r*0.92)).length;this.score=this.covered;if(this.covered/this.samples.length>=0.85)this.win('Облачный дом мягкий и просторный!');},
    render(ctx,t){D.header(ctx,this,this.covered/this.samples.length);ctx.save();ctx.setLineDash([8,9]);D.cloud(ctx,640,330,1.45,'rgba(255,255,255,0.12)',0.8);ctx.lineWidth=5;ctx.strokeStyle='rgba(255,255,255,0.6)';ctx.stroke();ctx.restore();for(const p of this.puffs)D.cloud(ctx,p.x,p.y,0.62,p.placed?WHITE:'#e4d3e8',1);for(const q of this.samples){const on=this.puffs.some(p=>p.placed&&D.dist(q[0],q[1],p.x,p.y)<p.r*0.92);if(on)Art.ell(ctx,q[0],q[1],4,4,PINK);}if(!this.covered&&this.drag<0)D.hand(ctx,[this.puffs[0].sx,this.puffs[0].sy],[this.puffs[0].tx,this.puffs[0].ty],t);}
  });

  game('sheepblankets','sheepWeave','Сплети плед',{
    init(){this.rows=[230,320,410,500].map((y,i)=>({base:y,y,x:160,step:0,done:false,color:i%2?PINK:BLUE}));this.drag=-1;},
    gates(row){return Array.from({length:6},(_,j)=>[330+j*125,row.base+(j%2?28:-28)*(this.rows.indexOf(row)%2?-1:1)]);},
    down(x,y){this.drag=this.rows.findIndex(r=>!r.done&&D.dist(x,y,r.x,r.y)<70);},
    move(x,y){if(this.drag<0)return;const r=this.rows[this.drag],gates=this.gates(r),q=gates[r.step];r.x=D.clamp(x,150,1150);r.y=D.clamp(y,r.base-45,r.base+45);if(q&&D.dist(x,y,q[0],q[1])<48){r.step++;Sound.pop(0.8+r.step*0.06);D.pop(q[0],q[1],r.color,5,'dot');}if(r.step===6&&x>1050){r.done=true;r.x=1100;this.score++;D.pop(1100,r.y,GOLD,14);this.drag=-1;if(this.score===4)this.win('Четыре полосы сплетены!');}},
    up(){this.drag=-1;},
    render(ctx,t){D.header(ctx,this,this.score/4);for(let j=0;j<7;j++)D.path(ctx,[[285+j*125,175],[285+j*125,550]],'rgba(255,243,160,0.5)',7);for(const r of this.rows){const gates=this.gates(r);D.path(ctx,[[160,r.y]].concat(gates,[[1110,r.y]]),'rgba(255,255,255,0.25)',4,[6,9]);if(r.done)D.path(ctx,[[160,r.y],[1100,r.y]],r.color,20);else{D.path(ctx,[[120,r.y],[r.x,r.y]],r.color,16);D.cloud(ctx,r.x,r.y,0.23,r.color);}gates.forEach((q,j)=>{if(j>=r.step){Art.ell(ctx,q[0],q[1],12,12,j===r.step?GOLD:'#77718e');}});}if(!this.score&&this.drag<0){const r=this.rows[0],q=this.gates(r)[0];D.hand(ctx,[r.x,r.y],q,t);}}
  });

  game('sheeppath','sheepTiltPhysics','Покатись, клубок',{
    init(){this.targets=[-1,1,-1,1];this.index=0;this.angle=0;this.u=0;this.v=0;this.drag=false;},
    handle(){return[1060,350+Math.sin(this.angle)*165];},
    down(x,y){const h=this.handle();if(D.dist(x,y,h[0],h[1])<120||D.dist(x,y,640,350)<100)this.drag=true;},
    move(x,y){if(this.drag)this.angle=D.clamp((y-350)/300,-0.55,0.55);},
    up(){this.drag=false;},
    tick(dt){if(this.index>=4)return;this.v+=Math.sin(this.angle)*2.4*dt;this.v*=Math.pow(0.45,dt);this.u+=this.v*dt;if(Math.abs(this.u)>=1){const side=this.u>0?1:-1;if(side===this.targets[this.index]){this.index++;this.score=this.index;D.pop(side>0?1080:200,350,GOLD,18);if(this.index===4)this.win('Все клубки в своих домах!');}else Sound.boing();this.u=0;this.v=0;}},
    render(ctx,t){D.header(ctx,this,this.index/4);ctx.save();ctx.translate(640,350);ctx.rotate(this.angle);D.path(ctx,[[-450,0],[450,0]],'#ffffff',28);D.path(ctx,[[-450,-4],[450,-4]],PINK,10);ctx.restore();D.rock(ctx,640,455,45,'#77658e');const x=640+this.u*430,y=350+Math.sin(this.angle)*this.u*165-48;D.cloud(ctx,x,y,0.42,this.index%2?PINK:WHITE);for(const side of [-1,1]){D.cloud(ctx,640+side*510,430,0.55,side===this.targets[Math.min(this.index,3)]?GOLD:'#9d8cac',1);}const h=this.handle();D.knob(ctx,h[0],h[1],GOLD,t,25);if(!this.index&&!this.drag)D.hand(ctx,h,[1060,500],t);}
  });

  game('sheepwool','sheepMerge','Собери большие клубки',{
    init(){this.items=Array.from({length:9},(_,i)=>({x:280+(i%5)*180,y:i<5?250:455,size:1,done:false,color:[WHITE,PINK,BLUE][i%3]}));this.drag=-1;},
    down(x,y){let best=65;this.drag=-1;this.items.forEach((o,i)=>{if(!o.done){const d=D.dist(x,y,o.x,o.y);if(d<best){best=d;this.drag=i;}}});},
    move(x,y){if(this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,90,1190);o.y=D.clamp(y,150,570);}},
    up(){if(this.drag<0)return;const a=this.items[this.drag];this.drag=-1;let best=80,b=null;for(const o of this.items)if(o!==a&&!o.done){const d=D.dist(a.x,a.y,o.x,o.y);if(d<best){best=d;b=o;}}if(b&&a.size+b.size<=3){a.size+=b.size;a.x=b.x;a.y=b.y;this.items.splice(this.items.indexOf(b),1);D.pop(a.x,a.y,a.color,14);if(a.size===3){a.done=true;this.score++;if(this.score===3)this.win('Три больших облачных клубка готовы!');}}else Sound.boing();},
    render(ctx,t){D.header(ctx,this,this.score/3);for(const o of this.items){D.cloud(ctx,o.x,o.y,0.28+o.size*0.13,o.done?GOLD:o.color,1);for(let j=0;j<o.size;j++)Art.roundStar(ctx,o.x+(j-(o.size-1)/2)*18,o.y,7,'#ffffff','#ffffff');}if(!this.score&&this.drag<0)D.hand(ctx,[this.items[0].x,this.items[0].y],[this.items[1].x,this.items[1].y],t);}
  });

  game('sheepcatch','sheepWindPaths','Проведи ветер',{
    init(){this.homes=[[230,510],[510,510],[790,510],[1070,510]];this.items=this.homes.map((h,i)=>({x:220+i*275,y:190+(i%2)*55,home:i,done:false,path:null,T:0,color:[PINK,BLUE,GOLD,GREEN][i]}));this.rocks=[[410,345,48],[700,330,52],[925,370,44]];this.drag=-1;this.trail=[];},
    down(x,y){this.drag=this.items.findIndex(p=>!p.done&&!p.path&&D.dist(x,y,p.x,p.y)<75);if(this.drag>=0)this.trail=[[x,y]];},
    move(x,y){if(this.drag<0)return;const last=this.trail[this.trail.length-1];if(D.dist(x,y,last[0],last[1])>12)this.trail.push([x,y]);},
    up(x,y){if(this.drag<0)return;const p=this.items[this.drag],h=this.homes[p.home];this.drag=-1;this.trail.push([x,y]);const blocked=this.rocks.some(r=>this.trail.some(q=>D.dist(q[0],q[1],r[0],r[1])<r[2]+25));if(D.dist(x,y,h[0],h[1])<85&&!blocked&&this.trail.length>4){p.path=this.trail.slice();p.T=0;}else{Sound.boing();}this.trail=[];},
    tick(dt){for(const p of this.items){if(!p.path||p.done)continue;p.T+=dt*0.72;if(p.T>=1){p.path=null;p.done=true;p.x=this.homes[p.home][0];p.y=this.homes[p.home][1];this.score++;D.pop(p.x,p.y,p.color,16);if(this.score===4)this.win('Все пушинки прилетели домой!');continue;}const f=p.T*(p.path.length-1),i=Math.min(p.path.length-2,Math.floor(f)),u=f-i,a=p.path[i],b=p.path[i+1];p.x=a[0]+(b[0]-a[0])*u;p.y=a[1]+(b[1]-a[1])*u;}},
    render(ctx,t){D.header(ctx,this,this.score/4);for(const r of this.rocks)D.rock(ctx,r[0],r[1],r[2],'#8c78a0');this.homes.forEach((h,i)=>{D.cloud(ctx,h[0],h[1]+25,0.55,'#d7bfdc');Art.roundStar(ctx,h[0],h[1]-20,15,this.items[i].color,'#fff');});for(const p of this.items){if(p.path)D.path(ctx,p.path,'rgba(255,255,255,0.35)',5,[7,10]);D.cloud(ctx,p.x,p.y,0.35,p.done?GOLD:p.color);}if(this.trail.length>1)D.path(ctx,this.trail,'#ffffff',7);if(!this.score&&this.drag<0)D.hand(ctx,[this.items[0].x,this.items[0].y],this.homes[0],t);}
  });

  game('sheeplooms','sheepBraid','Сплети косичку',{
    init(){this.order=[0,1,2];this.colors=[PINK,BLUE,GOLD];this.moves=['L','R','L','R','R','L'];this.step=0;this.drag=-1;this.history=[];},
    pos(i){return[480+this.order.indexOf(i)*160,210];},
    down(x,y){for(const i of this.order){const p=this.pos(i),side=this.order.indexOf(i);if((side===0||side===2)&&D.dist(x,y,p[0],p[1])<75)this.drag=i;}},
    move(x,y){},
    up(x,y){if(this.drag<0)return;const id=this.drag,side=this.order.indexOf(id)===0?'L':'R';this.drag=-1;if(D.dist(x,y,640,410)<115&&side===this.moves[this.step]){if(side==='L'){const a=this.order[0];this.order[0]=this.order[1];this.order[1]=a;}else{const a=this.order[2];this.order[2]=this.order[1];this.order[1]=a;}this.history.push({side,step:this.step});this.step++;this.score=this.step;D.pop(640,410,this.colors[id],14);if(this.step===6)this.win('Облачная косичка готова!');}else Sound.boing();},
    render(ctx,t){D.header(ctx,this,this.step/6);for(const i of this.order){const p=this.pos(i);D.path(ctx,[p,[640,410],[480+this.order.indexOf(i)*160,560]],this.colors[i],20);D.cloud(ctx,p[0],p[1],0.28,this.colors[i]);}for(const h of this.history){const y=290+h.step*38;D.path(ctx,h.side==='L'?[[500,y],[700,y+35]]:[[780,y],[580,y+35]],'rgba(255,255,255,0.45)',7);}if(this.step<6){const side=this.moves[this.step],i=side==='L'?this.order[0]:this.order[2],p=this.pos(i);D.knob(ctx,p[0],p[1],GOLD,t,42);if(this.drag<0)D.hand(ctx,p,[640,410],t);}}
  });

  function patchShape(ctx,x,y,type,color,ghost){ctx.save();ctx.translate(x,y);if(ghost)ctx.globalAlpha=0.3;ctx.beginPath();const n=type===0?4:type===1?3:type===2?6:8;for(let i=0;i<n;i++){const a=-Math.PI/4+i*Math.PI*2/n,r=type===3?48:55,px=Math.cos(a)*r,py=Math.sin(a)*r;if(!i)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#ffffff';if(ghost)ctx.setLineDash([6,7]);ctx.stroke();ctx.restore();}
  game('sheepfestival','sheepPatchBridge','Зашей мост',{
    init(){const q=[[360,330],[560,330],[760,330],[960,330]];this.items=q.map((p,i)=>({tx:p[0],ty:p[1],x:300+i*220,y:555,sx:300+i*220,sy:555,type:i,color:[PINK,BLUE,GOLD,GREEN][i],done:false}));this.phase=0;this.drag=-1;this.seams=[[[460,330],[560,330]],[[660,330],[760,330]],[[860,330],[960,330]]].map(s=>({a:s[0],b:s[1],done:false}));this.stitch=-1;},
    down(x,y){if(this.phase===0){this.drag=this.items.findIndex(o=>!o.done&&D.dist(x,y,o.x,o.y)<70);}else{this.stitch=this.seams.findIndex(s=>!s.done&&D.dist(x,y,s.a[0],s.a[1])<65);}},
    move(x,y){if(this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,80,1200);o.y=D.clamp(y,150,590);}},
    up(x,y){if(this.phase===0&&this.drag>=0){const o=this.items[this.drag];this.drag=-1;if(D.dist(o.x,o.y,o.tx,o.ty)<65){o.done=true;o.x=o.tx;o.y=o.ty;this.score++;D.pop(o.x,o.y,o.color,12);if(this.items.every(v=>v.done)){this.phase=1;Sound.magic();}}else{o.x=o.sx;o.y=o.sy;Sound.boing();}}else if(this.phase===1&&this.stitch>=0){const s=this.seams[this.stitch],i=this.stitch;this.stitch=-1;if(D.dist(x,y,s.b[0],s.b[1])<70){s.done=true;this.score++;D.pop(s.b[0],s.b[1],GOLD,12);if(this.seams.every(v=>v.done))this.win('Мост зашит и выдержит праздник!');}else Sound.boing();}},
    render(ctx,t){D.header(ctx,this,this.score/7);D.path(ctx,[[220,390],[1100,390]],'#8e739b',24);for(const o of this.items)if(!o.done)patchShape(ctx,o.tx,o.ty,o.type,'#ffffff',true);for(const o of this.items)patchShape(ctx,o.x,o.y,o.type,o.color,false);if(this.phase===1)for(const s of this.seams){D.path(ctx,[s.a,s.b],s.done?GOLD:'rgba(255,255,255,0.4)',s.done?9:5,s.done?null:[5,7]);if(!s.done)D.knob(ctx,s.a[0],s.a[1],PINK,t,18);}if(this.phase===1&&this.stitch<0){const s=this.seams.find(v=>!v.done);if(s)D.hand(ctx,s.a,s.b,t);}else if(!this.score&&this.drag<0)D.hand(ctx,[this.items[0].sx,this.items[0].sy],[this.items[0].tx,this.items[0].ty],t);}
  });

  // Финал Пуховии: установить клубки, сплести три нити и провести гостей по мосту.
  G.scenes[Starfrontier.finaleScene(ID)]={
    enter(){this.replay=Starfrontier.data(ID).finale;this.phase=this.replay?3:0;const ys=[235,355,475];this.items=ys.map((y,i)=>({x:350+i*300,y:585,sx:350+i*300,sy:585,tx:210,ty:y,color:[PINK,BLUE,GOLD][i],done:this.replay,step:this.replay?3:0,woven:this.replay}));if(this.replay)this.items.forEach(o=>{o.x=o.tx;o.y=o.ty;});this.drag=-1;this.thread=-1;this.walk=this.replay?[1,1,1]:[0,0,0];D.nextButton(this,ID,this.replay);if(this.replay)Voice.say(SF_CONFIG[ID].finale);},
    gates(o){return[[470,o.ty-30],[690,o.ty+30],[900,o.ty-25]];},
    down(x,y){if(this.phase===0)this.drag=this.items.findIndex(o=>!o.done&&D.dist(x,y,o.x,o.y)<80);else if(this.phase===1)this.thread=this.items.findIndex(o=>!o.woven&&D.dist(x,y,o.tx,o.ty)<85);},
    move(x,y){if(this.phase===0&&this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,90,1190);o.y=D.clamp(y,145,590);}else if(this.phase===1&&this.thread>=0){const o=this.items[this.thread],q=this.gates(o)[o.step];if(q&&D.dist(x,y,q[0],q[1])<65){o.step++;D.pop(q[0],q[1],o.color,8);}if(o.step===3&&x>1020){o.woven=true;D.pop(1080,o.ty,GOLD,16);this.thread=-1;if(this.items.every(v=>v.woven)){this.phase=2;Sound.magic();}}}},
    up(){if(this.phase===0&&this.drag>=0){const o=this.items[this.drag];this.drag=-1;if(D.dist(o.x,o.y,o.tx,o.ty)<85){o.done=true;o.x=o.tx;o.y=o.ty;D.pop(o.x,o.y,o.color,16);if(this.items.every(v=>v.done)){this.phase=1;Sound.magic();}}else{o.x=o.sx;o.y=o.sy;Sound.boing();}}this.drag=-1;this.thread=-1;},
    update(dt){if(this.phase===2){for(let i=0;i<3;i++)if(this.walk[i]<1&&this.walk.slice(0,i).every(v=>v>0.25))this.walk[i]=Math.min(1,this.walk[i]+dt*(0.25+i*0.025));if(this.walk.every(v=>v>=1)){this.phase=3;D.complete(this,ID,[PINK,BLUE,GOLD,WHITE]);}}},
    draw(ctx){const t=G.t;World.bg(ctx,t,{noDecor:true,noBeacon:true});const k=this.phase===0?this.items.filter(o=>o.done).length/8:this.phase===1?(3+this.items.filter(o=>o.woven).length)/8:this.phase===2?0.75+this.walk.reduce((a,b)=>a+b,0)/12:1;D.header(ctx,this,k,'Праздничный мост',PINK);D.cloud(ctx,150,365,0.85,WHITE);D.cloud(ctx,1130,365,0.85,WHITE);for(const o of this.items){if(this.phase===0){ctx.save();ctx.setLineDash([7,8]);ctx.beginPath();ctx.arc(o.tx,o.ty,55,0,Math.PI*2);ctx.strokeStyle=o.color;ctx.lineWidth=5;ctx.stroke();ctx.restore();}D.cloud(ctx,o.x,o.y,0.36,o.done?o.color:'#d3bfd9');if(this.phase>=1){const pts=[[o.tx,o.ty]].concat(this.gates(o).slice(0,o.step),[[o.woven?1080:o.tx,o.ty]]);D.path(ctx,pts,o.color,18);if(this.phase===1&&!o.woven){const q=this.gates(o)[o.step];if(q)D.knob(ctx,q[0],q[1],GOLD,t,20);}}}
      if(this.phase>=2){for(let i=0;i<3;i++){const u=this.walk[i],x=210+870*u,y=this.items[i].ty-45;D.cloud(ctx,x,y,0.24,this.items[i].color);Art.roundStar(ctx,x,y-20,10,'#ffffff','#ffffff');}}
      sheep(ctx,150,570,0.52,t,this.phase===3);sheep(ctx,1120,570,0.44,t,this.phase===3);if(this.phase===0&&this.drag<0){const o=this.items.find(v=>!v.done);if(o)D.hand(ctx,[o.x,o.y],[o.tx,o.ty],t);}else if(this.phase===1&&this.thread<0){const o=this.items.find(v=>!v.woven);if(o)D.hand(ctx,[o.tx,o.ty],this.gates(o)[o.step],t);}
    }
  };
})();
