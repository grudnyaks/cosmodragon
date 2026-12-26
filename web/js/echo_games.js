// Эхония: сонар, резонанс, отражённые маршруты, задержанное эхо и световые волны.
'use strict';
(function(){
  const ID=BAT_PLANET.id,D=DeepGames,C='#b8fff0',V='#b07cff',GOLD='#fff3a0',PINK='#ff9ad5',GREEN='#41d982';
  const game=(key,mode,title,def)=>D.game(key,ID,mode,title,def,(ctx,t)=>icon(ctx,key,t));
  function bat(ctx,x,y,s,t,happy){D.character(ctx,ID,x,y,s,t,{happy});}
  function rings(ctx,x,y,n,color,t){for(let i=0;i<n;i++){ctx.beginPath();ctx.arc(x,y,16+i*12+Math.sin(t*3+i)*2,-0.8,0.8);ctx.lineWidth=4;ctx.strokeStyle=color;ctx.stroke();}}
  function icon(ctx,key,t){
    if(key==='echorings'){bat(ctx,-15,30,0.17,t,false);rings(ctx,5,-8,2,C,t);}
    else if(key==='echostones'){D.rock(ctx,-12,0,25,V);rings(ctx,5,0,2,GOLD,t);}
    else if(key==='echopath'){D.path(ctx,[[-35,25],[0,-25],[35,25]],C,6);Art.roundStar(ctx,35,25,9,GOLD,'#fff');}
    else if(key==='echovoice'){const p=[];for(let i=0;i<=24;i++)p.push([-36+i*3,Math.sin(i/24*Math.PI*4)*22]);D.path(ctx,p,C,6);}
    else if(key==='echolights'){bat(ctx,-15,25,0.16,t,false);ctx.save();ctx.globalAlpha=0.45;bat(ctx,22,25,0.16,t,false);ctx.restore();}
    else if(key==='echodoors'){D.path(ctx,[[-35,0],[0,0],[30,-25]],C,6);D.path(ctx,[[0,0],[30,25]],V,6);Art.ell(ctx,0,0,10,10,GOLD);}
    else{for(let j=0;j<2;j++){const p=[];for(let i=0;i<=24;i++)p.push([-36+i*3,-16+j*30+Math.sin(i/24*Math.PI*2+j)*15]);D.path(ctx,p,j?V:C,5);}}
  }

  game('echorings','echoSonar','Свет в темноте',{
    init(){this.pos=[165,400];this.drag=false;this.wave=0;this.radius=0;this.crystals=[[450,220],[820,485],[1100,230]].map(q=>({x:q[0],y:q[1],done:false,reveal:0}));this.rocks=[[400,380,65],[700,250,70],[930,390,70]];},
    down(x,y){if(D.dist(x,y,this.pos[0],this.pos[1])<105)this.drag=true;},
    move(x,y){if(!this.drag)return;const p=[D.clamp(x,80,1200),D.clamp(y,140,590)];if(this.rocks.some(r=>D.dist(p[0],p[1],r[0],r[1])<r[2]+40)){Sound.boing();return;}this.pos=p;for(const c of this.crystals)if(!c.done&&D.dist(p[0],p[1],c.x,c.y)<62){c.done=true;this.score++;D.pop(c.x,c.y,C,18);if(this.score===3)this.win('Сонар нашёл все кристаллы!');}},
    up(){this.drag=false;},
    tick(dt){this.wave+=dt;const cycle=this.wave%1.35;this.radius=cycle/1.35*470;for(const c of this.crystals){c.reveal=Math.max(0,c.reveal-dt);const d=D.dist(this.pos[0],this.pos[1],c.x,c.y);if(Math.abs(d-this.radius)<28)c.reveal=2.6;}},
    render(ctx,t){D.header(ctx,this,this.score/3);ctx.save();ctx.fillStyle='rgba(5,8,28,0.4)';ctx.fillRect(70,110,1140,500);ctx.restore();for(const r of this.rocks)D.rock(ctx,r[0],r[1],r[2],'#414563');for(const c of this.crystals)if(!c.done){ctx.save();ctx.globalAlpha=c.reveal>0?Math.min(1,c.reveal):0.08;D.flame(ctx,c.x,c.y,28,C,t,true);ctx.restore();}for(let i=0;i<3;i++){ctx.save();ctx.globalAlpha=(1-this.radius/470)*(0.5-i*0.12);ctx.beginPath();ctx.arc(this.pos[0],this.pos[1],Math.max(0,this.radius-i*28),0,Math.PI*2);ctx.lineWidth=6;ctx.strokeStyle=i%2?V:C;ctx.stroke();ctx.restore();}bat(ctx,this.pos[0],this.pos[1]+45,0.42,t,this.won);if(!this.score&&!this.drag)D.hand(ctx,this.pos,[450,220],t);}
  });

  game('echostones','echoResonanceSum','Сложи резонанс',{
    init(){this.targets=[3,5,7];this.caves=[300,640,980].map((x,i)=>({x,y:245,target:this.targets[i],done:false}));const vals=[1,2,2,3,3,4];this.items=vals.map((v,i)=>({v,x:220+i*170,y:555,cave:-1,color:[C,V,GOLD,PINK,GREEN,'#7ee8ff'][i]}));this.drag=-1;},
    down(x,y){let best=60;this.drag=-1;this.items.forEach((o,i)=>{if(o.cave>=0&&this.caves[o.cave].done)return;const d=D.dist(x,y,o.x,o.y);if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,90,1190);o.y=D.clamp(y,150,585);}},
    up(){if(this.drag<0)return;const o=this.items[this.drag];this.drag=-1;let best=145,chosen=-1;this.caves.forEach((c,i)=>{if(c.done)return;const d=D.dist(o.x,o.y,c.x,410);if(d<best){best=d;chosen=i;}});o.cave=chosen;if(chosen>=0){const inCave=this.items.filter(v=>v.cave===chosen),idx=inCave.indexOf(o);o.x=this.caves[chosen].x+(idx?55:-55);o.y=410;if(inCave.length>2){o.cave=-1;o.y=555;}else if(inCave.length===2&&inCave.reduce((n,v)=>n+v.v,0)===this.caves[chosen].target){this.caves[chosen].done=true;this.score++;D.pop(this.caves[chosen].x,300,GOLD,20);if(this.score===3)this.win('Все гроты звучат!');}}else o.y=555;},
    render(ctx,t){D.header(ctx,this,this.score/3);for(const c of this.caves){D.rock(ctx,c.x,c.y,75,c.done?GOLD:'#555373');rings(ctx,c.x,c.y,c.target,c.done?GOLD:C,t);ctx.save();ctx.setLineDash([6,8]);Art.rr(ctx,c.x-125,350,250,120,25);ctx.lineWidth=4;ctx.strokeStyle=c.done?GREEN:'rgba(255,255,255,0.35)';ctx.stroke();ctx.restore();}for(const o of this.items){D.rock(ctx,o.x,o.y,35+o.v*3,o.color);rings(ctx,o.x,o.y,o.v,'#ffffff',t);}if(!this.score&&this.drag<0)D.hand(ctx,[this.items[0].x,this.items[0].y],[245,410],t);}
  });

  game('echopath','echoBounce','Отрази голос',{
    init(){this.rounds=[{to:[1100,210],b:[640,125]},{to:[1050,510],b:[640,590]},{to:[1110,350],b:[930,125]}];this.index=0;this.stage=0;this.trail=[];this.drawing=false;},
    down(x,y){if(this.index<3&&D.dist(x,y,145,350)<90){this.drawing=true;this.stage=0;this.trail=[[145,350]];}},
    move(x,y){if(!this.drawing)return;const r=this.rounds[this.index],last=this.trail[this.trail.length-1];if(D.dist(x,y,last[0],last[1])>10)this.trail.push([x,y]);if(this.stage===0&&D.dist(x,y,r.b[0],r.b[1])<70){this.stage=1;D.pop(r.b[0],r.b[1],C,12);}else if(this.stage===1&&D.dist(x,y,r.to[0],r.to[1])<70){this.drawing=false;this.index++;this.score=this.index;D.pop(r.to[0],r.to[1],GOLD,18);if(this.index===3)this.win('Три ответа вернулись!');else{this.stage=0;this.trail=[];} }},
    up(){this.drawing=false;this.trail=[];this.stage=0;},
    render(ctx,t){D.header(ctx,this,this.index/3);D.path(ctx,[[90,120],[1190,120]],V,12);D.path(ctx,[[90,595],[1190,595]],V,12);D.flame(ctx,145,350,25,C,t,true);if(this.index<3){const r=this.rounds[this.index];D.path(ctx,[[145,350],r.b,r.to],'rgba(255,255,255,0.35)',5,[7,9]);D.flame(ctx,r.to[0],r.to[1],25,GOLD,t,true);D.knob(ctx,r.b[0],r.b[1],C,t,25);if(this.trail.length>1)D.path(ctx,this.trail,C,9);if(!this.index&&!this.drawing)D.hand(ctx,[145,350],r.b,t);}for(let i=0;i<this.index;i++)D.flame(ctx,this.rounds[i].to[0],this.rounds[i].to[1],20,GOLD,t,true);}
  });

  game('echovoice','echoAmplitude','Настрой силу голоса',{
    init(){this.xs=[340,640,940];this.want=[45,85,125];this.amp=[110,40,75];this.drag=-1;this.stable=0;},
    down(px,py){let best=85;this.drag=-1;this.xs.forEach((x,i)=>{const d=D.dist(px,py,x,350-this.amp[i]);if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0)this.amp[this.drag]=D.clamp(Math.abs(y-350),30,140);},
    up(){this.drag=-1;},
    tick(dt){const ok=this.amp.map((a,i)=>Math.abs(a-this.want[i])<10);this.score=ok.filter(Boolean).length;this.stable=ok.every(Boolean)?this.stable+dt:0;if(this.stable>0.75)this.win('Каждый кристалл отвечает!');},
    render(ctx,t){D.header(ctx,this,this.score/3);for(let i=0;i<3;i++){const x=this.xs[i],ok=Math.abs(this.amp[i]-this.want[i])<10;for(const target of [true,false]){const a=target?this.want[i]:this.amp[i],pts=[];for(let j=0;j<=40;j++)pts.push([x-125+j*6.25,350+Math.sin(j/40*Math.PI*4)*a]);D.path(ctx,pts,target?'rgba(65,217,130,0.45)':ok?GOLD:C,target?4:7,target?[5,7]:null);}D.knob(ctx,x,350-this.amp[i],ok?GOLD:C,t,20);D.flame(ctx,x,540,28,ok?GOLD:V,t,ok);}if(!this.score&&this.drag<0)D.hand(ctx,[this.xs[0],350-this.amp[0]],[this.xs[0],350-this.want[0]],t);}
  });

  game('echolights','echoDelayedTwin','Догони ответ',{
    init(){this.pos=[180,360];this.drag=false;this.time=0;this.hist=[];this.echo=[180,360];this.stars=[[400,220],[650,480],[850,230],[1050,440]].map(q=>({x:q[0],y:q[1],seen:false,done:false}));},
    down(x,y){if(D.dist(x,y,this.pos[0],this.pos[1])<105)this.drag=true;},
    move(x,y){if(this.drag)this.pos=[D.clamp(x,85,1195),D.clamp(y,145,580)];},
    up(){this.drag=false;},
    tick(dt){this.time+=dt;this.hist.push({t:this.time,x:this.pos[0],y:this.pos[1]});if(this.hist.length>240)this.hist.shift();const target=this.time-1.25;let h=this.hist[0];for(const q of this.hist){if(q.t>target)break;h=q;}this.echo=[h.x,h.y];for(const s of this.stars){if(D.dist(this.pos[0],this.pos[1],s.x,s.y)<62)s.seen=true;if(s.seen&&!s.done&&D.dist(this.echo[0],this.echo[1],s.x,s.y)<58){s.done=true;this.score++;D.pop(s.x,s.y,C,16);if(this.score===4)this.win('Каждый ответ догнал свою искру!');}}},
    render(ctx,t){D.header(ctx,this,this.score/4);D.path(ctx,this.hist.filter((q,i)=>i%8===0).map(q=>[q.x,q.y]),'rgba(184,255,240,0.2)',4,[5,9]);for(const s of this.stars)D.flame(ctx,s.x,s.y,25,s.done?GOLD:s.seen?C:'#65617c',t,true);ctx.save();ctx.globalAlpha=0.42;bat(ctx,this.echo[0],this.echo[1]+42,0.4,t,this.won);ctx.restore();bat(ctx,this.pos[0],this.pos[1]+42,0.42,t,this.won);if(!this.score&&!this.drag)D.hand(ctx,this.pos,[400,220],t);}
  });

  game('echodoors','echoSplitNetwork','Один голос — две двери',{
    init(){this.nodes=[{x:420,y:220,want:0.25,a:1.1},{x:420,y:480,want:-0.25,a:0.65},{x:740,y:350,want:0,a:0.9}];this.drag=-1;this.stable=0;},
    down(x,y){let best=105;this.drag=-1;this.nodes.forEach((o,i)=>{const h=[o.x+Math.cos(o.a)*70,o.y+Math.sin(o.a)*70],d=Math.min(D.dist(x,y,h[0],h[1]),D.dist(x,y,o.x,o.y));if(d<best){best=d;this.drag=i;}});},
    move(x,y){if(this.drag>=0){const o=this.nodes[this.drag];o.a=Math.atan2(y-o.y,x-o.x);}},
    up(){this.drag=-1;},
    tick(dt){const ok=this.nodes.map(o=>Math.abs(D.angleDiff(o.a,o.want))<0.1);this.score=ok.filter(Boolean).length+(ok.every(Boolean)?1:0);this.stable=ok.every(Boolean)?this.stable+dt:0;if(this.stable>0.8)this.win('Обе двери открылись одним голосом!');},
    render(ctx,t){D.header(ctx,this,this.score/4);const ok=this.nodes.map(o=>Math.abs(D.angleDiff(o.a,o.want))<0.1),all=ok.every(Boolean);D.flame(ctx,140,350,25,C,t,true);D.path(ctx,[[140,350],[this.nodes[0].x,this.nodes[0].y]],ok[0]?C:'#53516f',8);D.path(ctx,[[140,350],[this.nodes[1].x,this.nodes[1].y]],ok[1]?C:'#53516f',8);D.path(ctx,[[420,220],[740,350]],ok[0]?V:'#53516f',7);D.path(ctx,[[420,480],[740,350]],ok[1]?V:'#53516f',7);D.path(ctx,[[740,350],[1100,220]],all?GOLD:'#53516f',8);D.path(ctx,[[740,350],[1100,480]],all?GOLD:'#53516f',8);this.nodes.forEach((o,i)=>{Art.ell(ctx,o.x,o.y,52,52,ok[i]?C:'#5b5878');ctx.lineWidth=6;ctx.strokeStyle=ok[i]?GOLD:V;ctx.stroke();D.path(ctx,[[o.x,o.y],[o.x+Math.cos(o.want)*70,o.y+Math.sin(o.want)*70]],GREEN,4,[5,7]);D.path(ctx,[[o.x,o.y],[o.x+Math.cos(o.a)*70,o.y+Math.sin(o.a)*70]],'#ffffff',7);D.knob(ctx,o.x+Math.cos(o.a)*70,o.y+Math.sin(o.a)*70,C,t,16);});D.flame(ctx,1100,220,30,all?GOLD:'#65617c',t,all);D.flame(ctx,1100,480,30,all?GOLD:'#65617c',t,all);if(!this.score&&this.drag<0){const o=this.nodes[0];D.hand(ctx,[o.x+Math.cos(o.a)*70,o.y+Math.sin(o.a)*70],[o.x+Math.cos(o.want)*70,o.y+Math.sin(o.want)*70],t);}}
  });

  game('echosong','echoWaveContinuity','Соедини световую песню',{
    init(){this.off=[-80,60,-40,90,-20];this.drag=-1;this.startY=0;this.startOff=0;this.stable=0;},
    down(x,y){let best=85;this.drag=-1;for(let i=0;i<5;i++){const cx=240+i*200,d=D.dist(x,y,cx,350+this.off[i]);if(d<best){best=d;this.drag=i;}}if(this.drag>=0){this.startY=y;this.startOff=this.off[this.drag];}},
    move(x,y){if(this.drag>=0)this.off[this.drag]=D.clamp(this.startOff+y-this.startY,-140,140);},
    up(){this.drag=-1;},
    tick(dt){const joined=this.off.slice(0,-1).map((v,i)=>Math.abs(v-this.off[i+1])<10);this.score=joined.filter(Boolean).length;this.stable=joined.every(Boolean)?this.stable+dt:0;if(this.stable>0.8)this.win('Песня стала одной непрерывной волной!');},
    wave(i){const pts=[],cx=240+i*200;for(let j=0;j<=24;j++)pts.push([cx-100+j*200/24,350+this.off[i]+Math.sin(j/24*Math.PI*2)*32]);return pts;},
    render(ctx,t){D.header(ctx,this,this.score/4);D.path(ctx,[[140,350],[1140,350]],'rgba(255,255,255,0.18)',4,[6,9]);for(let i=0;i<5;i++){D.path(ctx,this.wave(i),[C,V,GOLD,PINK,GREEN][i],9);D.knob(ctx,240+i*200,350+this.off[i],'#ffffff',t,18);}for(let i=0;i<4;i++){const a=this.wave(i).slice(-1)[0],b=this.wave(i+1)[0],ok=Math.abs(this.off[i]-this.off[i+1])<10;if(!ok){ctx.beginPath();ctx.arc((a[0]+b[0])/2,(a[1]+b[1])/2,25+Math.sin(t*6)*4,0,Math.PI*2);ctx.lineWidth=6;ctx.strokeStyle=PINK;ctx.stroke();}}if(!this.score&&this.drag<0)D.hand(ctx,[240,350+this.off[0]],[240,350+this.off[1]],t);}
  });

  // Финал Эхонии: настроить три резонатора, позвать их и вернуть каждый ответ Эхе.
  G.scenes[Starfrontier.finaleScene(ID)]={
    enter(){this.replay=Starfrontier.data(ID).finale;this.phase=this.replay?3:0;const q=[[330,230],[640,175],[950,230]];this.items=q.map((p,i)=>({tx:p[0],ty:p[1],x:350+i*290,y:570,sx:350+i*290,sy:570,called:this.replay,done:this.replay,placed:this.replay,color:[C,V,GOLD][i]}));if(this.replay)this.items.forEach(o=>{o.x=o.tx;o.y=o.ty;});this.drag=-1;this.batPos=[640,430];this.dragBat=false;this.echoDrag=-1;D.nextButton(this,ID,this.replay);if(this.replay)Voice.say(SF_CONFIG[ID].finale);},
    down(x,y){if(this.phase===0)this.drag=this.items.findIndex(o=>!o.placed&&D.dist(x,y,o.x,o.y)<75);else if(this.phase===1&&D.dist(x,y,this.batPos[0],this.batPos[1])<110)this.dragBat=true;else if(this.phase===2)this.echoDrag=this.items.findIndex(o=>!o.done&&D.dist(x,y,o.tx,o.ty)<85);},
    move(x,y){if(this.phase===0&&this.drag>=0){const o=this.items[this.drag];o.x=D.clamp(x,90,1190);o.y=D.clamp(y,145,590);}else if(this.phase===1&&this.dragBat)this.batPos=[D.clamp(x,90,1190),D.clamp(y,145,580)];},
    up(x,y){if(this.phase===0&&this.drag>=0){const o=this.items[this.drag];this.drag=-1;if(D.dist(o.x,o.y,o.tx,o.ty)<70){o.x=o.tx;o.y=o.ty;o.placed=true;D.pop(o.x,o.y,o.color,16);if(this.items.every(v=>v.placed)){this.phase=1;Sound.magic();}}else{o.x=o.sx;o.y=o.sy;Sound.boing();}}else if(this.phase===1&&this.dragBat){this.dragBat=false;const o=this.items.find(v=>!v.called&&D.dist(this.batPos[0],this.batPos[1],v.tx,v.ty)<85);if(o){o.called=true;D.pop(o.tx,o.ty,o.color,20);this.batPos=[640,430];if(this.items.every(v=>v.called)){this.phase=2;Sound.magic();}}else this.batPos=[640,430];}else if(this.phase===2&&this.echoDrag>=0){const o=this.items[this.echoDrag];this.echoDrag=-1;if(D.dist(x,y,640,430)<100){o.done=true;D.pop(640,430,o.color,18);if(this.items.every(v=>v.done)){this.phase=3;D.complete(this,ID,[C,V,GOLD,PINK]);}}else Sound.boing();}},
    draw(ctx){const t=G.t;World.bg(ctx,t,{noDecor:true,noBeacon:true});const placed=this.items.filter(o=>o.placed).length,k=this.phase===0?placed/9:this.phase===1?(3+this.items.filter(o=>o.called).length)/9:this.phase===2?(6+this.items.filter(o=>o.done).length)/9:1;D.header(ctx,this,k,'Песня всех пещер',C);for(const o of this.items){if(this.phase===0){ctx.save();ctx.setLineDash([7,8]);ctx.beginPath();ctx.arc(o.tx,o.ty,62,0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle=o.color;ctx.stroke();ctx.restore();}D.rock(ctx,o.x,o.y,43,o.color);if(o.placed)rings(ctx,o.tx,o.ty,2+(o.called?1:0),o.color,t);if(this.phase===2&&!o.done){D.path(ctx,[[o.tx,o.ty],[640,430]],o.color,5,[7,9]);D.knob(ctx,o.tx,o.ty,o.color,t,50);}if(o.done)D.flame(ctx,o.tx,o.ty,24,GOLD,t,true);}
      bat(ctx,this.batPos[0],this.batPos[1]+45,0.52,t,this.phase===3);if(this.phase===0&&this.drag<0){const o=this.items.find(v=>!v.placed);if(o)D.hand(ctx,[o.x,o.y],[o.tx,o.ty],t);}else if(this.phase===1&&!this.dragBat){const o=this.items.find(v=>!v.called);if(o)D.hand(ctx,this.batPos,[o.tx,o.ty],t);}else if(this.phase===2&&this.echoDrag<0){const o=this.items.find(v=>!v.done);if(o)D.hand(ctx,[o.tx,o.ty],[640,430],t);}
    }
  };
})();
