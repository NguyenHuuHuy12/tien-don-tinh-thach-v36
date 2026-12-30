hrDraw(M,g,dt,terr){let m=HRA[M.type];if(!m)return;let h=M.hr;if(!h)return;
 this.hrDeath&&this.hrDeath[M.type]&&(this.hrDeath[M.type]=null);
 if(!m.added){m.root.visible=!1;m.root.rotation.order="YXZ";this.scene.add(m.root);m.added=!0}
 this.hrShow||(this.hrShow={});this.hrShow[M.type]=!0;
 let S=m.st,root=m.root,ground=terr.at(M.x,M.z),yy=ground+py(this,M,dt),sc=BS_S*(M.state==="board"?Ri(wr-.25-(this.boarding.get(M)||0),.06,1):1)*(M.born!==void 0?Ri((g.time-M.born)/.35,.3,1):1);
 dt=Math.min(dt,.05);S.dt=dt;S.t+=dt;
 S.sv=(S.sv||0)+((h.vm||0)-(S.sv||0))*Math.min(1,dt*8);let mv=S.sv>2&&!h.act;S.rw+=((mv?1:0)-S.rw)*Math.min(1,dt*8);
 S.ph+=dt*Math.PI*Math.max(S.sv,2)/(BS_S*.75)*S.rw;
 let by=M.yaw+(h.spinA||0),tw=hrClamp(hrAng(h.aim-by),-1.05,1.05);if(h.act&&h.act.k==="sweep")tw=0;
 S.tw+=(tw-(S.tw||0))*Math.min(1,dt*12);S.pitch+=((h.pitch||0)-(S.pitch||0))*Math.min(1,dt*10);
 let rdy=h.act||h.fireT>0||h.fl>0?1:0;S.ready+=(rdy-S.ready)*Math.min(1,dt*5);
 let ak=h.act?h.act.k:"";S.crouch+=(((ak==="nova"?.55:ak==="gren"||ak==="rain"?.2:0))-(S.crouch||0))*Math.min(1,dt*6);
 S.up=(S.up||0)+(((ak==="nova"&&h.act.t>.25)?1:0)-(S.up||0))*Math.min(1,dt*5);S.pow=(S.pow||0)+(((ak==="nova")?Math.min(1,h.act.t/1.4):0)-(S.pow||0))*Math.min(1,dt*6);
 S.spin+=dt*(h.fl>.2?26:3);if(h.shots!==S.lastShots){S.lastShots=h.shots;S.rec=1}S.rec*=Math.exp(-dt*8);
 root.position.set(M.x,yy,M.z);root.rotation.set(0,by,0);root.scale.setScalar(sc);root.visible=!0;root.updateMatrixWorld(!0);
 hrPoseHero(m,S);
 M.hit>0&&ft()<dt*8&&this.sparks(M.x,yy+BS_S*1.6,M.z,3,12,[4,1.4,.8],.7,.3);
 /* điểm nòng súng (thế giới) để phát hiệu ứng */
 let wq=root.quaternion;S.dirW=(S.dirW||new nt).copy(S.aimDir||new nt(0,0,1)).applyQuaternion(wq);
 S.muz=S.muz||[new nt,new nt];
 if(M.type==="hoa_nguc"){let a=m.B("muzzle.L"),b=m.B("muzzle.R");a.getWorldPosition(S.muz[0]);b.getWorldPosition(S.muz[1]);
  if(h.fl>.2&&this.hrFlame){let big=ak==="sweep",N=dt*(big?330:240)+(S.acc||0);S.acc=N%1;N=Math.floor(N);for(let q=0;q<2;q++)for(let w=0;w<N;w++)this.hrFlame(S.muz[q],big?null:S.dirW,big?HRS.hoa_nguc.sweep.r:HRD.hoa_nguc.reach,big?Math.PI:HRD.hoa_nguc.cone,big,by,S.rw)}
  else if(S.ready>.5&&ft()<dt*6)this.flame(S.muz[ft()<.5?0:1].x,S.muz[0].y,S.muz[0].z,.8,2,.25,[1.6,.5,.08],0,6,0);
  if(ak==="nova"&&h.act.t<1.5){for(let sd of["tank.L","tank.R"]){if(ft()<dt*50){let p=m.B(sd).getWorldPosition(S.v||(S.v=new nt));this.light.emit({x:p.x,y:p.y+BS_S*.4,z:p.z,s0:BS_S*(.5+h.act.t*.8),s1:BS_S*.2,life:.14,r:3,gc:1.2+h.act.t,b:.2})}}}}
 else{let a=m.B("muzzle"),b=m.B("glmuz");a.getWorldPosition(S.muz[0]);b.getWorldPosition(S.muz[1]);
  if(S.ready>.3&&ft()<dt*10)this.light.emit({x:S.muz[1].x,y:S.muz[1].y,z:S.muz[1].z,s0:2.4,s1:.8,life:.2,r:.3,gc:1.6,b:.4});
  if(ak==="rain"&&ft()<dt*30)this.light.emit({x:M.x+(ft()-.5)*8,y:yy+BS_S*2.2+ft()*BS_S,z:M.z+(ft()-.5)*8,s0:4,s1:.5,life:.4,r:.3,gc:2.4,b:.4,vy:10})}
 if(S.rw>.5&&ft()<dt*7)this.puff(M.x+(ft()-.5)*6,ground+1.2,M.z+(ft()-.5)*6,2.5,7,.8,.4,.45,(ft()-.5)*5,2,(ft()-.5)*5);
 S.last=1}
hrFlame(p,dir,reach,cone,ring,by,rw){let u=Math.sqrt(ft()),d=u*reach*.92,x,y,z,vx,vz,vy=(ft()-.5)*5+3;
 if(ring){let a=(this.hrAcc=(this.hrAcc||0)+.7+ft()*.6)%(Math.PI*2);let sx=Math.sin(a),sz=Math.cos(a);x=p.x+sx*d;y=p.y-u*2+(ft()-.5)*6;z=p.z+sz*d;vx=sx*30;vz=sz*30}
 else{let rx=dir.z,rz=-dir.x,l=Math.hypot(rx,rz)||1;rx/=l;rz/=l;let w=(ft()-.5)*2*cone*d*.85,hh=(ft()-.5)*cone*d*.6;x=p.x+dir.x*d+rx*w;z=p.z+dir.z*d+rz*w;y=p.y+dir.y*d+hh;vx=dir.x*(26+ft()*40);vz=dir.z*(26+ft()*40)}
 let s0=2.6+u*7,col=u<.4?[2.6,1.25,.26]:u<.75?[2.1,.7,.08]:[1.5,.36,.05];this.flame(x,y,z,s0,s0*1.7,.26+ft()*.2,col,vx||0,vy,vz||0);
 ft()<.04&&this.sparks(x,y,z,1,18,[3,1.3,.3],.5,.4)}
hrEnd(dt,terr){let G=this.game;
 for(let ty in HRA){let m=HRA[ty];if(m&&m.added&&!(this.hrDeath&&this.hrDeath[ty]))m.root.visible=!!(this.hrShow&&this.hrShow[ty])}
 this.hrShow={};
 if(this.hrDeath)for(let ty in this.hrDeath)this.hrDeath[ty]&&this.hrDeathDraw(ty,dt,terr);
 if(this.hrProj&&this.hrProj.length){let keep=[];for(let p of this.hrProj){p.t+=dt;let u=Math.min(1,p.t/p.T),y=p.a[1]+(p.b[1]-p.a[1])*u+Math.sin(u*Math.PI)*p.arc,x=p.a[0]+(p.b[0]-p.a[0])*u,z=p.a[2]+(p.b[2]-p.a[2])*u;
  this.light.emit({x,y,z,s0:3,s1:.8,life:.3,r:.4,gc:2.6,b:.5});ft()<dt*30&&this.puff(x,y,z,1.2,3.5,.7,.4,.4,0,1,0);if(p.t<p.T)keep.push(p)}this.hrProj=keep}
 if(G&&G.hrPools){for(let p of G.hrPools){p.vt=(p.vt||0)-dt;let gy=terr.at(p.x,p.z);
  if(p.vt<=0){p.vt=.4;this.ring(p.x,p.z,p.r*.45,p.r*1.02,.6,7405363,1.5);this.flash1(p.x,gy+3,p.z,p.r*1.25,[.15,1.1,.25],.42)}
  if(ft()<dt*(14+p.r*.5)){let a=ft()*Math.PI*2,q=Math.sqrt(ft())*p.r*.9;this.light.emit({x:p.x+Math.cos(a)*q,y:gy+.8,z:p.z+Math.sin(a)*q,s0:1.4+ft()*2.4,s1:.3,life:.5+ft()*.6,r:.35,gc:2.3,b:.4,vy:5+ft()*9,drag:1})}}}}
hrDie(t){let m=HRA[t.type];if(!m)return;this.hrDeath||(this.hrDeath={});this.hrDeath[t.type]={t:0,x:t.x,z:t.z,yaw:t.yaw};if(this.hrShow)this.hrShow[t.type]=!1}
hrDeathDraw(ty,dt,terr){let d=this.hrDeath[ty],m=HRA[ty];if(!d||!m)return;d.t+=dt;let k=Math.min(1,d.t/.95),e=k*k*(2-k),root=m.root,gy=terr.at(d.x,d.z);root.visible=d.t<3;root.position.set(d.x,gy-e*BS_S*.25,d.z);root.rotation.set(-e*1.5,d.yaw,0);root.scale.setScalar(BS_S);root.updateMatrixWorld(!0);
 d.t<1.4&&ft()<dt*18&&this.flame(d.x+(ft()-.5)*BS_S*2,gy+BS_S*(.3+ft()*1.2),d.z+(ft()-.5)*BS_S*2,4,12,.5,[3,1.1,.2],0,10,0)}
hrIcon(ty,e=112){let m=HRA[ty];if(!m)return"";let i=this.renderer,o=new Ni;o.environment=this.env;for(let Y of this.lights)o.add(Y.clone());let root=m.root,prev=root.parent;prev&&prev.remove(root);o.add(root);root.visible=!0;root.position.set(0,0,0);root.rotation.order="YXZ";root.rotation.set(0,.62,0);root.scale.setScalar(1);root.updateMatrixWorld(!0);
 let S0=m.st,sv0=Object.assign({},S0);Object.assign(S0,{tw:0,pitch:-.04,ready:1,t:0,ph:0,rw:0,rec:0,spin:0,pow:0,crouch:0,up:0,dt:.016,sv:0,rec:0});hrPoseHero(m,S0);root.updateMatrixWorld(!0);Object.assign(S0,sv0);
let f=ty==="tieu_dung"?4.5:3.9,p=ty==="tieu_dung"?new nt(.45,1.7,.5):new nt(.45,1.45,.35),x=new Ui(-f/2,f/2,f/2,-f/2,.1,400);x.position.set(p.x,p.y+60*Math.sin(.42),p.z+60*Math.cos(.42));x.lookAt(p);let g=new On(e,e,{samples:4}),mc=i.getClearColor(new Lt),ca=i.getClearAlpha(),b=new Uint8Array(e*e*4);i.setClearColor(0,0),i.setRenderTarget(g),i.clear(),i.render(o,x),i.readRenderTargetPixels(g,0,0,e,e,b),i.setRenderTarget(null),i.setClearColor(mc,ca),g.dispose();o.remove(root);prev&&prev.add(root);root.visible=!1;root.rotation.set(0,0,0);
let w=document.createElement("canvas");w.width=w.height=e;let k=w.getContext("2d"),_=k.createImageData(e,e);for(let Y=0;Y<e;Y++)for(let j=0;j<e;j++){let K=((e-1-Y)*e+j)*4,Q=(Y*e+j)*4,ot=b[K+3];for(let tt=0;tt<3;tt++)_.data[Q+tt]=Math.pow(Math.min(1,b[K+tt]/Math.max(1,ot)),1/2.2)*255;_.data[Q+3]=ot}k.putImageData(_,0,0);return w.toDataURL("image/png")}
hrEvent(t,e,n){switch(t.k){
 case"hr_shot":{let m=HRA.tieu_dung,S=m&&m.st,mz=S&&S.muz&&S.muz[0],a=mz&&S.last?[mz.x,mz.y,mz.z]:[t.x,e(t.x,t.z)+BS_S*1.8,t.z],b=[t.tx+(ft()-.5)*1.6,e(t.tx,t.tz)+t.ty,t.tz+(ft()-.5)*1.6],hv=t.heavy;
  this.beam(a,b,hv?.8:.4,hv?.14:.08,hv?10092441:12582847,hv?3:2.4);this.flash1(...a,hv?9:5.5,[3.4,4.4,2.4],.07);this.sparks(...b,hv?9:4,hv?24:14,[2.4,4.2,1.8],.6,.3);hv&&this.ring(t.tx,t.tz,.5,5,.25,10092441,1.4);return!0}
 case"hr_gren":{let m=HRA.tieu_dung,S=m&&m.st,mz=S&&S.muz&&S.muz[1],a=mz&&S.last?[mz.x,mz.y,mz.z]:[t.x,e(t.x,t.z)+BS_S*1.5,t.z];this.hrProj||(this.hrProj=[]);let d=Math.hypot(t.tx-a[0],t.tz-a[2]);this.hrProj.push({a,b:[t.tx,e(t.tx,t.tz)+1,t.tz],t:0,T:t.T,arc:Math.min(46,d*.4)});this.flash1(...a,7,[.6,3.4,1],.1);return!0}
 case"hr_boom":{let x=t.x,z=t.z,r=t.r,y=e(x,z);
  if(t.kind==="bio"){this.flash1(x,y+5,z,r*1.5,[.5,3.4,.9],.35);this.ring(x,z,r*.2,r*1.5,.6,8191546,1.8);this.ring(x,z,r*.1,r*.9,.9,5963578,1.2);this.sparks(x,y+3,z,26,34,[1.2,3.6,.8],1.1,.9);for(let q=0;q<14;q++){let a=q/14*Math.PI*2;this.light.emit({x:x+Math.cos(a)*r*.2,y:y+2,z:z+Math.sin(a)*r*.2,s0:3.5,s1:.6,life:.7,r:.3,gc:2.5,b:.4,vx:Math.cos(a)*r*1.3,vy:14+ft()*10,vz:Math.sin(a)*r*1.3,g:30,drag:.8})}}
  else if(t.kind==="sea"){this.flash1(x,y+6,z,r*1.4,[3.6,1.8,.4],.3);this.ring(x,z,r*.2,r*1.2,.5,16764006,1.5);for(let q=0;q<16;q++){let a=ft()*6.28,d=ft()*r*.9;this.flame(x+Math.cos(a)*d,y+2,z+Math.sin(a)*d,5,13,.6+ft()*.4,[3,1.2,.25],0,16+ft()*14,0)}}
  else{this.flash1(x,y+10,z,r*2.4,[5,3.2,1],.5);this.ring(x,z,r*.2,r*1.8,.9,16764006,2);this.ring(x,z,r*.1,r,1.3,16729088,1.5);this.dustRing(x,z,r*.5,18,.4);for(let q=0;q<70;q++){let a=ft()*6.28,d=Math.sqrt(ft())*r*.8,sp=30+ft()*50;this.flame(x+Math.cos(a)*d*.3,y+3,z+Math.sin(a)*d*.3,6,22,.7+ft()*.6,[3.4,1.3,.2],Math.cos(a)*sp,10+ft()*26,Math.sin(a)*sp)}this.sparks(x,y+6,z,40,60,[4,2,.6],1.2,1);this.jolt&&this.jolt(x,z,2.2)}return!0}
 case"hr_cast":return!0}return!1}
