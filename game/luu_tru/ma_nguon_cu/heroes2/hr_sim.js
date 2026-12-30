hrInit(n){n.hr={t:0,act:null,cd:n.type==="hoa_nguc"?{nova:this.time+25}:{},vm:0,fleeing:!1,stuckT:0,giveUp:0,giveId:0,aim:n.yaw,pitch:0,pitchT:0,fl:0,spinA:0,shots:0,fireT:0,hits:0,kills:0,E:null,nextShot:0,idleT:0,mode:0}}
hrEnemies(n,R,fly){let out=[];this.mhash.each(n.x,n.z,R,m=>{if(m.hp<=0||m.gone||m.under)return;if(m.alt>5&&!fly)return;let f=Nt[m.type];if(f.den||f.static||!this.canSee(m))return;At(m.x-n.x,m.z-n.z)<=R&&out.push(m)});return out}
hrFocus(n,E,h){let best=null,bs=1e9,T=this.time;for(let m of E){let f=Nt[m.type],d=At(m.x-n.x,m.z-n.z),c=f.special?d*.35:f.boss||f.titan?d*.8:d;if(h.giveUp>T&&h.giveId===m.id)continue;if(c<bs){bs=c;best=m}}return best}
hrDmg(n,m,a,o){let h=n.hr;a*=this.mul(n.type,"dmg");m.meltT>this.time&&(a*=1.3);let was=m.hp;this.damage(m,a,{src:n,direct:!!(o&&o.direct),pct:o&&o.pct});h.hits++;m.hp<=0&&was>0&&h.kills++;return a}
hrBurn(m){m.hp>0&&!Nt[m.type].special&&(m.burnT=Math.max(m.burnT||0,mm))}
hrCount(E,x,z,R){let c=0;for(let m of E)At(m.x-x,m.z-z)<=R&&c++;return c}
hrChoose(n,h,E,near){let T=this.time,k=n.type,S=HRS[k],hp=n.hp/n.max,c=h.cd,rd=s=>!(c[s]>T);
 let d=At(near.x-n.x,near.z-n.z),f=Nt[near.type],sp=E.some(m=>Nt[m.type].special&&At(m.x-n.x,m.z-n.z)<80);
 if(k==="hoa_nguc"){let c80=this.hrCount(E,n.x,n.z,80),c60=this.hrCount(E,n.x,n.z,60),c50=this.hrCount(E,n.x,n.z,50);
  if(rd("nova")&&(c80>=14||sp&&c80>=5||hp<.45&&c60>=7))return"nova";
  if(rd("sweep")&&(c50>=7||c50>=4&&E.some(m=>Nt[m.type].big&&At(m.x-n.x,m.z-n.z)<40)))return"sweep";
  if(rd("sea")&&d<=96&&d>=38&&(this.hrCount(E,near.x,near.z,36)>=6||f.special||f.boss||f.titan))return"sea";
  if(rd("flame")&&d-near.r*.4<=HRD.hoa_nguc.reach*.92)return"flame";return null}
 let c110=this.hrCount(E,n.x,n.z,110);
 if(rd("rain")&&(c110>=16||(f.boss||f.titan||sp)&&c110>=6))return"rain";
 if(rd("gren")){let b=this.hrCluster(n,E,130);if(b&&(b.c>=4||(f.special||f.big)&&d<=130))return"gren"}
 if(rd("burst")&&(f.special||f.boss||f.titan||f.big)&&d<=140)return"burst";return null}
hrCluster(n,E,R){let best=null,bc=0;for(let m of E){if(m.alt>5)continue;let d=At(m.x-n.x,m.z-n.z);if(d>R||d<28)continue;let c=this.hrCount(E,m.x,m.z,26);if(c>bc){bc=c;best={x:m.x,z:m.z,c}}}return best}
hrStart(n,h,k,near,E){let S=HRS[n.type][k],T=this.time;h.act={k,t:0,done:0,step:0,tid:near.id,tx:near.x,tz:near.z};h.cd[k]=T+S.cd+S.dur;h.pitchT=0;
 let yaw=Math.atan2(near.x-n.x,near.z-n.z);h.aim=yaw;n.aim=yaw;
 if(k==="gren"){let b=this.hrCluster(n,E,130)||{x:near.x,z:near.z};h.act.tx=b.x;h.act.tz=b.z;h.aim=n.aim=Math.atan2(b.x-n.x,b.z-n.z)}
 if(k==="rain"){let cx=0,cz=0,c=0;for(let m of E)if(m.alt<=5&&At(m.x-n.x,m.z-n.z)<=130){cx+=m.x;cz+=m.z;c++}c?(h.act.tx=cx/c,h.act.tz=cz/c):0;h.aim=n.aim=Math.atan2(h.act.tx-n.x,h.act.tz-n.z)}
 this.events.push({k:"hr_cast",id:n.id,x:n.x,z:n.z,sk:k,type:n.type})}
hrAct(n,h,E,near,dt){let a=h.act,S=HRS[n.type][a.k],T=this.time,k=a.k;a.t+=dt;n.walking=0;h.v=0;
 let tgt=near&&a.k!=="gren"&&a.k!=="rain"&&a.k!=="sea"&&a.k!=="nova"?near:null;
 if(tgt){let ya=Math.atan2(tgt.x-n.x,tgt.z-n.z);h.aim=Zn(h.aim,ya,dt*9);n.aim=h.aim}
 n.yaw=Zn(n.yaw,h.aim,dt*7);
 let dir=h.aim,reach=HRD.hoa_nguc.reach;
 if(k==="flame"){if(a.t>=S.wind){h.fl=1;h.pitchT=-.05;a.tk=(a.tk||0)+dt;if(a.tk>=.1){a.tk=0;this.hrFlameTick(n,h,dir,reach,HRD.hoa_nguc.cone,S.dps*.1,!1)}if((a.snd=(a.snd||0)-dt)<=0){a.snd=.45;this.events.push({k:"hr_flame",x:n.x,z:n.z})}}}
 else if(k==="sweep"){let u=Math.max(0,(a.t-S.wind)/(S.dur-S.wind));h.spinA=Math.min(1,u)*Math.PI*3.2;if(a.t>=S.wind){h.fl=1;h.pitchT=-.02;a.tk=(a.tk||0)+dt;if(a.tk>=.14){a.tk=0;this.hrFlameTick(n,h,0,S.r,0,S.dps*.14,!0)}if((a.snd=(a.snd||0)-dt)<=0){a.snd=.45;this.events.push({k:"hr_flame",x:n.x,z:n.z})}}}
 else if(k==="sea"){h.pitchT=-.3;if(a.t>=S.wind&&!a.done){a.done=1;for(let q=0;q<7;q++){let an=h.aim+(q-3)*.30,d=34+(q%2)*30+Math.abs(q-3)*4,x=n.x+Math.sin(an)*d,z=n.z+Math.cos(an)*d,p=this.map.nearestOk(x,z,0,16);p&&(x=p[0],z=p[1]);this.fires.push({x,z,r:24,t:0,dur:9,dps:600,nb:1});this.events.push({k:"hr_boom",kind:"sea",x,z,r:24,d:q*.06})}}}
 else if(k==="nova"){h.pitchT=1.2;if(a.t>=S.wind&&!a.done){a.done=1;this.hrNova(n,h,S)}}
 else if(k==="burst"){h.pitchT=-.03;let m=this.hrTarget(a,E,near);if(m){let ya=Math.atan2(m.x-n.x,m.z-n.z);h.aim=Zn(h.aim,ya,dt*12);n.aim=h.aim}
  if(a.t>=S.wind){let due=Math.floor((a.t-S.wind)/.12)+1;while(a.step<Math.min(S.n,due)&&m){a.step++;this.hrShotAt(n,h,m,S.dmg,!0)}}}
 else if(k==="gren"){h.pitchT=.6;if(a.t>=S.wind&&!a.done){a.done=1;this.hrLob(n,h,a.tx,a.tz,S,1)}}
 else if(k==="rain"){h.pitchT=.65;if(a.t>=S.wind){let due=Math.floor((a.t-S.wind)/.22)+1;while(a.step<Math.min(S.n,due)){let q=a.step++,an=q*2.4+.5,d=q?S.r*.9:0;this.hrLob(n,h,a.tx+Math.sin(an)*d,a.tz+Math.cos(an)*d,S,q===0?1:.6)}}}
 if(a.t>=S.dur){h.act=null;h.fl=0;h.spinA=0;h.pitchT=0}}
hrTarget(a,E,near){let m=E.find(q=>q.id===a.tid&&q.hp>0&&!q.gone);return m||near}
hrFlameTick(n,h,dir,reach,cone,dmg,ring){let sn=Math.sin(dir),cs=Math.cos(dir),T=this.time;this.mhash.each(n.x,n.z,reach+10,m=>{if(m.hp<=0||m.alt>5||m.under)return;let f=Nt[m.type];if(f.den)return;let dx=m.x-n.x,dz=m.z-n.z,d=At(dx,dz)-m.r*.5;if(d>reach)return;if(!ring){let ang=Math.abs(uc(Math.atan2(dx,dz)-dir)),lim=cone+Math.atan2(m.r,Math.max(d,6));if(ang>lim)return}
 this.hrDmg(n,m,dmg,{direct:!0});this.hrBurn(m)})}
hrNova(n,h,S){let R=S.r,x=n.x,z=n.z;this.mhash.each(x,z,R+10,m=>{if(m.hp<=0||m.alt>5||m.under)return;let f=Nt[m.type];if(f.den)return;let d=At(m.x-x,m.z-z)-m.r*.5;if(d>R)return;let k=1-.5*d/R;this.hrDmg(n,m,S.dmg*k,{pct:1});this.hrBurn(m);if(!(f.big||f.boss||f.titan||f.den)){let l=Math.max(1,At(m.x-x,m.z-z));this.move(m,(m.x-x)/l,(m.z-z)/l,6*k)}});
 this.fires.push({x,z,r:R*.55,t:0,dur:6,dps:300,nb:1});this.events.push({k:"hr_boom",kind:"nova",x,z,r:R,d:0})}
hrShotAt(n,h,m,dmg,heavy){this.hrDmg(n,m,dmg,{direct:!0});h.shots++;h.fireT=1.4;this.events.push({k:"hr_shot",id:n.id,tx:m.x,tz:m.z,ty:Nt[m.type].h*.6+(m.alt||0),heavy:!!heavy,x:n.x,z:n.z})}
hrLob(n,h,tx,tz,S,imp){let T=this.time;h.shots++;h.fireT=1.4;this.hrPend||(this.hrPend=[]);this.hrPend.push({at:T+S.T,x:tx,z:tz,r:S.r,life:S.life,imp:S.imp*imp,src:n});this.events.push({k:"hr_gren",id:n.id,x:n.x,z:n.z,tx,tz,T:S.T})}
hrZones(dt){let T=this.time;if(this.hrPend&&this.hrPend.length){let keep=[];for(let p of this.hrPend){if(T<p.at){keep.push(p);continue}let n=p.src;this.mhash.each(p.x,p.z,p.r+6,m=>{if(m.hp<=0||m.alt>5||m.under||Nt[m.type].den)return;if(At(m.x-p.x,m.z-p.z)-m.r*.5<p.r*.6){n.hp>0&&n.hr?this.hrDmg(n,m,p.imp,{direct:!0}):this.damage(m,p.imp);m.meltT=T+3}});
 this.hrPools||(this.hrPools=[]);this.hrPools.push({x:p.x,z:p.z,r:p.r,t:0,dur:p.life,tk:0});this.events.push({k:"hr_boom",kind:"bio",x:p.x,z:p.z,r:p.r,d:0})}this.hrPend=keep}
 if(this.hrPools&&this.hrPools.length){for(let p of this.hrPools){p.t+=dt;p.tk+=dt;if(p.tk<.25)continue;let tk=p.tk;p.tk=0;this.mhash.each(p.x,p.z,p.r+6,m=>{if(m.hp<=0||m.alt>5||m.under)return;let f=Nt[m.type];if(f.den)return;if(At(m.x-p.x,m.z-p.z)-m.r*.4>=p.r)return;let pc=f.special?.004:f.big?.03:.055;this.damage(m,m.max*pc*tk,{pct:tk});m.meltT=T+2.5})}this.hrPools=this.hrPools.filter(p=>p.t<p.dur)}}
stepHero(n,i,dt,o){let h=n.hr;if(!h)return!1;let T=this.time,D=HRD[n.type];h.vm=h.px===void 0?0:At(n.x-h.px,n.z-h.pz)/Math.max(dt,.001);h.px=n.x;h.pz=n.z;
 if(n.state==="board"){h.act=null;h.fl=0;h.spinA=0;return!1}
 h.fl=Math.max(0,h.fl-dt*4);h.fireT=Math.max(0,h.fireT-dt);h.pitch+=((h.pitchT||0)-h.pitch)*Math.min(1,dt*9);
 let E=this.hrEnemies(n,D.sense,D.fly),near=E.length?this.hrFocus(n,E,h):null;h.E=E;
 if(h.act){this.hrAct(n,h,E,near,dt);return!0}
 let spd=ee[n.type].speed*this.mul(n.type,"spd")*this.map.slow(n.x,n.z)*this.weather.speedK(n)*(n.slowT>0?n.slowK:1)*this.mudK(n);
 let hpFrac=n.hp/n.max,basic=n.type==="tieu_dung";
 if(n.state==="move"){if(!o&&near&&basic){let d=At(near.x-n.x,near.z-n.z);if(d<=D.range){h.aim=Zn(h.aim,Math.atan2(near.x-n.x,near.z-n.z),dt*10);n.aim=h.aim;h.pitchT=-.03;this.hrBasic(n,h,near,d)}}return!1}
 if(hpFrac<.22)h.fleeing=!0;else if(hpFrac>.5)h.fleeing=!1;
 let cornered=!1;
 if(!o&&near){let k=this.hrChoose(n,h,E,near);if(k){this.hrStart(n,h,k,near,E);return!0}}
 if(h.fleeing&&!cornered){let rs=this.works.filter(w=>w.type==="sua_chua"&&w.prog>=1&&w.packing===void 0&&w.hp>0).sort((a,c)=>At(a.x-n.x,a.z-n.z)-At(c.x-n.x,c.z-n.z))[0],px=rs?rs.x:n.post[0],pz=rs?rs.z:n.post[1];
  if(!o&&near&&basic){let d=At(near.x-n.x,near.z-n.z);d<=D.range&&this.hrBasic(n,h,near,d)}
  h.v=this.bsMoveTo(n,h,px,pz,spd*1.05,dt,rs?rs.r+n.r+6:8);return!0}
 if(near){let d=At(near.x-n.x,near.z-n.z),leash=At(near.x-n.post[0],near.z-n.post[1]),f=Nt[near.type];
  let fyaw=Math.atan2(near.x-n.x,near.z-n.z);h.aim=Zn(h.aim,fyaw,dt*10);n.aim=h.aim;
  if(basic){
   if(!o&&d<=D.range){h.pitchT=-.03;this.hrBasic(n,h,near,d)}
   let close=0,cx=0,cz=0;for(let m of E){let dd=At(m.x-n.x,m.z-n.z);if(dd<D.min){close++;cx+=n.x-m.x;cz+=n.z-m.z}}
   if(close>=2&&!(f.boss||f.titan&&d<30)){let l=Math.hypot(cx,cz)||1,tx=n.x+cx/l*40,tz=n.z+cz/l*40;h.v=this.bsMoveTo(n,h,tx,tz,spd,dt,2);n.aim=h.aim;if(h.v<spd*.2){h.stuckT+=dt}return!0}
   if(f.special||leash<200||d<70){if(d>D.max){let mv=this.bsMoveTo(n,h,near.x,near.z,spd,dt,D.max-14);h.v=mv;n.aim=h.aim;if(mv<spd*.2){h.stuckT+=dt;h.stuckT>2.2&&(h.giveUp=T+4,h.giveId=near.id,h.stuckT=0)}else h.stuckT=0}else{n.yaw=Zn(n.yaw,fyaw,dt*6);n.walking=0;h.v=0}return!0}}
  else{
   if(f.special||leash<190||d<70){let stop=D.reach*.7+near.r*.5;if(d>stop){let mv=this.bsMoveTo(n,h,near.x,near.z,spd,dt,stop);h.v=mv;n.aim=h.aim;if(mv<spd*.2){h.stuckT+=dt;h.stuckT>2.2&&(h.giveUp=T+4,h.giveId=near.id,h.stuckT=0)}else h.stuckT=0}else{n.yaw=Zn(n.yaw,fyaw,dt*8);n.walking=0;h.v=0}return!0}}}
 let pd=At(n.post[0]-n.x,n.post[1]-n.z);if(pd>8){h.v=this.bsMoveTo(n,h,n.post[0],n.post[1],spd*.9,dt,4);h.aim=n.yaw;n.aim=n.yaw;h.pitchT=0;return!0}
 n.walking=0;h.v=0;h.pitchT=0;h.aim=Zn(h.aim,n.yaw,dt*4);return!0}
hrBasic(n,h,m,d){let T=this.time,D=HRD[n.type];if(T<h.nextShot)return;h.nextShot=T+D.rof*(.9+this.rnd()*.2);this.hrShotAt(n,h,m,D.shotDmg,!1)}
