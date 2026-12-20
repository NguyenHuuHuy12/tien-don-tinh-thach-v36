bsInit(n){n.bs={core:new BatSon(BSD,this.bsD||BS_DMG),clip:null,t:0,i:0,f:0,yawLock:n.yaw,ox:n.x,oz:n.z,dashL:0,dashP:0,v:0,log:[],last4:null,dodge:0,fleeing:!1,stuckT:0,giveUp:0,giveId:0,castN:[0,0,0,0,0,0,0,0,0,0,0,0,0,0],hits:0,kills:0,E:null,idleT:0}}
bsCancel(n){let b=n.bs;b&&b.core.active&&(b.core.cancel(),b.clip=null,b.dodge=0,b.dashL=0)}
bsEnemies(n,R){let out=[];this.mhash.each(n.x,n.z,R,m=>{if(m.hp<=0||m.gone||m.under||m.alt>5)return;let f=Nt[m.type];if(f.den||f.static||!this.canSee(m))return;At(m.x-n.x,m.z-n.z)<=R&&out.push(m)});return out}
bsLoc(n,m,yaw){let S=BS_S,sn=Math.sin(yaw),cs=Math.cos(yaw),dx=m.x-n.x,dz=m.z-n.z;return[(dx*cs-dz*sn)/S,(dx*sn+dz*cs)/S]}
bsDashLimit(n,yaw){let S=BS_S,L=4.4*S,sn=Math.sin(yaw),cs=Math.cos(yaw),c=n.cls,q=0;for(;q<L;q+=3){if(!this.map.ok(n.x+sn*(q+3),n.z+cs*(q+3),c))break}let lim=Math.min(L,q);this.mhash.each(n.x+sn*L*.5,n.z+cs*L*.5,L*.5+30,m=>{let f=Nt[m.type];if(m.hp<=0||m.alt>5||!(f.big||f.boss||f.titan||f.den||f.static)||m.under)return;let dx=m.x-n.x,dz=m.z-n.z,p=dx*sn+dz*cs,pe=Math.abs(dx*cs-dz*sn);if(p>0&&pe<m.r+n.r*.7)lim=Math.min(lim,Math.max(0,p-m.r-n.r*.7-2))});return lim}
bsObs(n,E,b){let S=BS_S,yaw=n.yaw,sn=Math.sin(yaw),cs=Math.cos(yaw),T=this.time,o={near:0,sectors:0,leader:!1,escorts:0,holdUlt:!1,manualUlt:!1,telegraph:!1,recentHeavyHit:!1,clearLane:!1,blockers:0,externalMovement:!0,allyThreat:!1,explosiveRisk:!1,pouncing:!1,lifted:!1,leaderInReach:!1,bigInReach:!1,bothSides:!1,inReach:!1},quad=[0,0,0,0],L=0,R=0,lNear=null,escN=0,lFar=null,lFarD=1e9,bigNear=!1,heavy=0;
for(let k of b.log)T-k[0]<.8&&(heavy+=k[1]);
for(let m of E){let f=Nt[m.type];if(T<(b.ignSm||0)&&!(f.special||f.boss||f.titan||f.big))continue;let dx=m.x-n.x,dz=m.z-n.z,lx=(dx*cs-dz*sn)/S,lz=(dx*sn+dz*cs)/S,d=Math.hypot(lx,lz),rm=Math.max(m.r/S,.5),edge=d-rm,ang=Math.atan2(lx,lz),big=f.big||f.boss||f.titan,still=Math.hypot(m.vx||0,m.vz||0)<2.5||m.attacking;
if(edge<=3.4){o.near++;quad[Math.floor((((ang%(Math.PI*2))+Math.PI*2)%(Math.PI*2))/(Math.PI/2))%4]=1;if(f.special)lNear=lNear||m;else escN++}
if(edge<=2.6&&lz>-.3){lx>.3?L++:lx<-.3&&R++}
if(lz>0&&Math.abs(ang)<=.75&&edge<=2.5)o.inReach=!0;
if(lz>0&&Math.abs(ang)<=.5&&edge<=2.7&&big&&still)o.bigInReach=!0;
if(lz>0&&Math.abs(ang)<=.5&&edge<=2.7&&f.special)o.leaderInReach=!0;
if(f.special&&edge>3.4&&lz>2&&Math.abs(ang)<.6&&d<=16&&d<lFarD){lFar=m;lFarD=d}
if(big&&lz>0&&Math.abs(ang)<.9&&edge<=3.2)bigNear=!0;
if(f.leap&&m.leap&&m.leap.t<.4&&m.leap.u!==n){let[ex,ez]=this.bsLoc(n,{x:m.leap.x1,z:m.leap.z1},yaw);Math.hypot(ex,ez)<=3.4+rm&&ez>-.5&&(o.pouncing=!0)}
if(!f.big&&lz>0&&Math.abs(ang)<.6&&edge<=1.9){let near=!1;this.dhash.each(m.x,m.z,30,a=>{a!==n&&(a.type==="cong_binh"||a.type==="xa_thu")&&At(a.x-m.x,a.z-m.z)<a.r+m.r+12&&(near=!0)});if(near){o.allyThreat=!0;if(f.boom){let any=!1;this.dhash.each(m.x,m.z,f.boom.r+34,a=>{a!==n&&a.hp>0&&At(a.x-m.x,a.z-m.z)<f.boom.r+34&&(any=!0)});any&&(o.explosiveRisk=!0)}}}
if(f.special&&m.cast&&m.cast.t<=.45&&m.cast.t>=.3&&edge<=7&&m.cast.r<=24&&At(n.x-m.cast.tx,n.z-m.cast.tz)<=m.cast.r+n.r)o.telegraph=!0}
o.near>=0&&(o.sectors=quad[0]+quad[1]+quad[2]+quad[3]);
if(L&&R)o.bothSides=!0;
if(lNear){o.leader=!0;o.escorts=escN}else if(lFar){o.leader=!0;o.escorts=0;
 let[fx,fz]=this.bsLoc(n,lFar,yaw),d=Math.hypot(fx,fz),ux=fx/d,uz=fz/d,blk=0,bad=!1;for(let m of E){if(m===lFar)continue;let f=Nt[m.type],[lx,lz]=this.bsLoc(n,m,yaw),p=lx*ux+lz*uz,q=Math.abs(lx*uz-lz*ux),rm=Math.max(m.r/S,.5);if(p<.3||p>Math.min(4.8,d))continue;if(f.big||f.boss||f.titan){q<1.8+rm&&(bad=!0)}else q<1.4+rm*.5&&blk++}
 o.blockers=blk;o.clearLane=!bad&&blk<=14&&this.bsDashLimit(n,yaw+Math.atan2(fx,fz))>=3.3*S;b.laneYaw=yaw+Math.atan2(fx,fz)}
o.recentHeavyHit=bigNear&&heavy>=n.max*.015;
if(b.last4&&T-b.last4.t<1.3){let m=b.last4.m;if(m.hp>0&&!m.gone){let[lx,lz]=this.bsLoc(n,m,yaw);Math.hypot(lx,lz)-m.r/S<=3.0&&lz>0&&(o.lifted=!0)}}
return o}
bsStartCast(n,b,i,yawLock){let clip=b.core.start(i,this.time);if(!clip)return!1;b.clip=clip;b.t=0;b.f=0;b.i=i;b.h0=b.hits;b.yawLock=yawLock;n.yaw=yawLock;n.aim=yawLock;b.ox=n.x;b.oz=n.z;b.dashL=i===10||i===1?this.bsDashLimit(n,yawLock):0;b.dashP=0;b.dodge=0;b.castN[i]++;b.v=0;b.dmgFlag=!1;this.events.push({k:"bs_cast",id:n.id,i,x:n.x,z:n.z,yaw:yawLock});return!0}
bsTargets(n,b){let S=BS_S,yaw=b.yawLock,E=b.E||[],out=[];for(let m of E){if(m.hp<=0||m.gone)continue;let f=Nt[m.type],[lx,lz]=this.bsLoc(n,m,yaw),plate=f.plate||1;out.push({id:m.id,x:lx,z:lz,y:0,r:Math.max(m.r/S,.5),h:Math.max(f.h/S,.4),armor:Math.min(.85,1-plate),big:!!(f.big||f.boss||f.titan),boss:!!(f.boss||f.titan),flying:m.alt>5,dead:!1,m})}return out}
bsHitFx(n,b,ev,m){let S=BS_S,yaw=b.yawLock,sn=Math.sin(yaw),cs=Math.cos(yaw),px=ev.p[0],pz=ev.p[2],wx=n.x+S*(px*cs+pz*sn),wz=n.z+S*(-px*sn+pz*cs),heavy=ev.i===13&&ev.k>0||ev.i===11&&ev.k===2||ev.i===1||ev.i===10||ev.i===12&&ev.k===2;this.events.push({k:"bs_hit",x:wx,z:wz,y:ev.p[1]*S,i:ev.i,kk:ev.k,heavy,big:!!(m&&(Nt[m.type].big||Nt[m.type].boss))})}
bsPush(n,m,dirx,dirz,cells){let f=Nt[m.type];if(f.big||f.boss||f.titan||m.hp<=0||m.den)return;let d=cells*BS_S,l=Math.hypot(dirx,dirz)||1,ux=dirx/l,uz=dirz/l;for(let q=0;q<4;q++)this.move(m,ux,uz,d/4);m.stunU=Math.max(m.stunU||0,this.time+.45);m.vx=m.vz=0;m.attacking=!1;m.leap=null;m.atk=0;this.events.push({k:"bs_shove",x:m.x,z:m.z,dx:ux,dz:uz,r:m.r})}
bsEmit(n,b,ev){let m=ev.t?ev.t.m:null;if(!m)return;
m=(b.byId||(b.byId=new Map)).get(ev.id)||m;if(!m||m.hp<=0)return;
let was=m.hp;this.damage(m,ev.damage*this.mul(n.type,"dmg"),{src:n});b.hits++;m.hp<=0&&was>0&&b.kills++;
this.bsHitFx(n,b,ev,m);
let i=ev.i,k=ev.k,S=BS_S,sn=Math.sin(b.yawLock),cs=Math.cos(b.yawLock),[lx]=this.bsLoc(n,m,b.yawLock);
if(!ev.canDisplace)return;
if(i===1||i===10)this.bsPush(n,m,lx>=0?cs:-cs,lx>=0?-sn:sn,2);
else if(i===4){let was=m.leap;this.bsPush(n,m,cs,-sn,2);b.last4={m,t:this.time};m.leapCd=Math.max(m.leapCd||0,3)}
else if(i===7&&k===0){let dx=m.x-n.x,dz=m.z-n.z;this.bsPush(n,m,dx,dz,1)}
else if(i===9){let boom=Nt[m.type].boom,near=!1;if(boom)this.dhash.each(m.x+sn*3*S,m.z+cs*3*S,boom.r+30,a=>{a!==n&&a.hp>0&&(near=!0)});near||this.bsPush(n,m,sn,cs,3)}
else if(i===12&&k===1)this.bsPush(n,m,cs,-sn,2);
else if(i===13&&k===1){let dx=m.x-n.x,dz=m.z-n.z;this.bsPush(n,m,dx,dz,2)}
if(i===12&&k===0&&!(Nt[m.type].boss||Nt[m.type].titan)&&m.cast){m.cast=null;m.gap=Math.max(m.gap||0,2.5);swMiss(this,m);this.events.push({k:"bs_interrupt",x:m.x,z:m.z})}}
bsFocus(n,E,b){let best=null,bs=1e9,T=this.time;for(let m of E){let f=Nt[m.type],d=At(m.x-n.x,m.z-n.z),c=f.special?d*.35:f.boss||f.titan?d*.8:d;if(b.giveUp>T&&b.giveId===m.id)continue;if(T<(b.ignSm||0)&&!(f.special||f.boss||f.titan||f.big))continue;if(c<bs){bs=c;best=m}}return best}
bsMoveTo(n,b,tx,tz,spd,dt,stopD){let dx=tx-n.x,dz=tz-n.z,d=At(dx,dz);if(d<=stopD)return 0;let T=this.time,c=n.cls&&this.map.ok(n.x,n.z,n.cls)?n.cls:0,step=Math.min(d-stopD,spd*dt),pick=null;
if(this.map.line(n.x,n.z,tx,tz,c))pick=[dx/d,dz/d];else{if(!b.fl||T-b.flT>1.2||At(b.flx-tx,b.flz-tz)>25||b.flc!==c){let p=this.map.nearestOk(tx,tz,c,40);b.fl=p?this.map.flow(p[0],p[1],{cls:c,maxDist:260}):null;b.flT=T;b.flx=tx;b.flz=tz;b.flc=c}let h=b.fl?this.map.steer(b.fl,n.x,n.z):null;h&&(pick=h)}
if(!pick){let ux=dx/d,uz=dz/d;for(let k of[0,.5,-.5,1,-1,1.5,-1.5]){let a=Math.atan2(ux,uz)+k*.6,hx=Math.sin(a),hz=Math.cos(a);if(this.map.ok(n.x+hx*(n.r*.8+step),n.z+hz*(n.r*.8+step),c)){pick=[hx,hz];break}}}
if(!pick)return 0;let x0=n.x,z0=n.z;this.move(n,pick[0],pick[1],step);n.yaw=Zn(n.yaw,Math.atan2(pick[0],pick[1]),dt*9);n.aim=n.yaw;n.walking=.15;n.anim+=dt;let mv=At(n.x-x0,n.z-z0);return mv/dt}
stepBatSon(n,i,dt,o){let b=n.bs;if(!b)return!1;let T=this.time,S=BS_S;b.vm=b.px===void 0?0:At(n.x-b.px,n.z-b.pz)/Math.max(dt,.001);b.px=n.x;b.pz=n.z;
for(;b.log.length&&T-b.log[0][0]>1;)b.log.shift();
if(n.state==="board"){this.bsCancel(n);return!1}
let core=b.core;
if(core.active){let a=core.active,sk=a.skill;b.t+=dt;b.f=Math.min(Math.round(sk.sec*60),Math.floor(b.t*60+1e-6));
 n.yaw=b.yawLock;n.aim=b.yawLock;n.walking=0;
 if(b.i===12)b.dodge=b.f>=12&&b.f<=30?1:0;
 if(b.dashL>0){let fr=Math.min(b.f,BSD.rootz.length-1),dz=Math.min(BSD.rootz[fr],4.4)*S;dz=Math.min(dz,b.dashL);let d=dz-b.dashP;if(d>.01){let x0=n.x,z0=n.z;this.move(n,Math.sin(b.yawLock),Math.cos(b.yawLock),d);let mv=At(n.x-x0,n.z-z0);b.dashP+=mv>d*.3?d:d;mv<d*.3&&(b.dashL=0);n.x!==x0||n.z!==z0?(n.walking=.15):0;this.events.length<4e4&&Math.random()<.35&&this.events.push({k:"bs_dust",x:n.x,z:n.z,r:n.r})}}
 b.E=this.bsEnemies(n,BS_REACH*S*2+70);b.byId=null;let list=this.bsTargets(n,b);b.byId=new Map(list.map(t=>[t.id,t.m]));
 core.tick(T-0,()=>list.map(t=>({...t})),ev=>{let t=list.find(q=>q.id===ev.id);ev.t=t;this.bsEmit(n,b,ev)});
 if(!core.active){let ci=b.i;if(b.hits===b.h0&&ci!==13){b.whiff=(b.whiff||0)+1;b.whiff>=2&&(core.cd[core.key(ci)]=Math.max(core.cd[core.key(ci)]||0,T+1.5+Math.min(b.whiff,6)*.7)),b.whiff>=3&&(b.ignSm=T+4)}else b.whiff=0;b.clip=null;b.dodge=0;b.dashL=0;b.idleT=0}
 return!0}
b.v=0;b.E=this.bsEnemies(n,150);let E=b.E;
let near=E.length?this.bsFocus(n,E,b):null,hpFrac=n.hp/n.max;
if(n.state==="move"){
 if(!o&&near){let obs=this.bsObs(n,E,b),sk=core.choose(obs,T);if(sk&&this.bsAim(n,E,b,obs,sk,dt))return!0}
 return!1}
let spd=ee.bat_son.speed*this.mul(n.type,"spd")*this.map.slow(n.x,n.z)*this.weather.speedK(n)*(n.slowT>0?n.slowK:1)*this.mudK(n);
if(hpFrac<.22)b.fleeing=!0;else if(hpFrac>.5)b.fleeing=!1;
let cornered=!1;
if(!o&&near){let obs=this.bsObs(n,E,b),sk=core.choose(obs,T);if(sk){let r=this.bsAim(n,E,b,obs,sk,dt);if(r)return!0;cornered=!0}else cornered=obs.near>0}
if(b.fleeing&&!cornered){let rs=this.works.filter(w=>w.type==="sua_chua"&&w.prog>=1&&w.packing===void 0&&w.hp>0).sort((a,c)=>At(a.x-n.x,a.z-n.z)-At(c.x-n.x,c.z-n.z))[0],px=rs?rs.x:n.post[0],pz=rs?rs.z:n.post[1];b.v=this.bsMoveTo(n,b,px,pz,spd*1.05,dt,rs?rs.r+n.r+6:8);return!0}
if(near&&!b.fleeing){let f=Nt[near.type],d=At(near.x-n.x,near.z-n.z),leash=At(near.x-n.post[0],near.z-n.post[1]);
 if(f.special||leash<190||d<60){let stop=BS_REACH*S*.78+near.r;if(d>stop){let mv=this.bsMoveTo(n,b,near.x,near.z,spd,dt,stop);b.v=mv;if(mv<spd*.2){b.stuckT+=dt;b.stuckT>2.2&&(b.giveUp=T+4,b.giveId=near.id,b.stuckT=0)}else b.stuckT=0}else{n.yaw=Zn(n.yaw,Math.atan2(near.x-n.x,near.z-n.z),dt*10);n.aim=n.yaw;n.walking=0}
 return!0}}
let pd=At(n.post[0]-n.x,n.post[1]-n.z);if(pd>8){b.v=this.bsMoveTo(n,b,n.post[0],n.post[1],spd*.9,dt,4);return!0}
n.walking=0;return!0}
bsAim(n,E,b,obs,sk,dt){let want=n.yaw;if(sk===10||sk===1){want=b.laneYaw??n.yaw}let dif=uc(want-n.yaw);if(Math.abs(dif)>.22){n.yaw=Zn(n.yaw,want,dt*11);n.aim=n.yaw;n.walking=0;return!0}return this.bsStartCast(n,b,sk,n.yaw)}

countUnit(t){return this.everyUnit().filter(u=>u.type===t&&u.hp>0).length+this.pods.filter(p=>!p.done&&p.kind==="unit"&&p.type===t&&!p.carry).length}
