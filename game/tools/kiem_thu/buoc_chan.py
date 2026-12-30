"""Dáng đi giáp nặng (src/render/giap-nang.js): bàn chân trụ không trượt, chân không rời khớp, thân không giật ở mọi kiểu di chuyển (chạy, quay đầu gấp, dừng, chạy lại);
tạm dừng thì đứng yên; khung hình rất thưa không hỏng khớp; vẽ không đụng vào trận đấu; đo thời gian CPU cho 200 lính."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
LINH='xa_thu ong_phong ban_tia cong_binh phao_thu'.split(); SM='praetor inferno atlas'.split()
NAP=r"""()=>{const g=__td.game,v=__td.view,m=g.map,T=g.terrain;__td.setManual(true);v.skip=true;H.clear();for(let i=0;i<4&&v.fog.level;i++)document.querySelector('#haze').click();
 /* hành lang đủ phẳng, dài 90 */
 let P=null;for(let z=60;z<400&&!P;z+=6)for(let x=120;x<520&&!P;x+=6){let ok=1,h=T.at(x,z);for(let i=0;i<=90&&ok;i+=5)for(let j=-8;j<=8&&ok;j+=4)if(m.codeAt(x+i,z+j)!==0||Math.abs(T.at(x+i,z+j)-h)>1.5)ok=0;ok&&(P=[x,z])}
 window.P=P;
 /* điểm tựa của một bàn chân: gót và mũi, cùng chỗ của khớp cổ chân tính theo ống chân và theo bàn chân */
 window.CHAN=(d)=>{const r=v.rig[d.type],o=[];if(r&&r.b.gn){const b=r.b,D=r.gnD,u=Array.from(r.use);for(const [f,k,s] of [[0,'ftL','shL'],[1,'ftR','shR']]){const c=b.gn.chan[f],R=(n)=>{const q=u.indexOf(b.names.indexOf(n))*12;return D.subarray(q,q+12)},X=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]],F=R(k),S=R(s),K=c.K,A=c.A;
    o.push({mui:X(F,A[0]-K[0],-K[1],A[2]+c.mui-K[2]),got:X(F,A[0]-K[0],-K[1],A[2]+c.got-K[2]),ho:Math.hypot(...X(F,...c.KA).map((q,i)=>q-X(S,...c.KA)[i]))/b.scale,s:b.scale})}
   const q=u.indexOf(b.names.indexOf('head'))*12;o.dau=[D[q+3],D[q+7],D[q+11]];return o}
  let R=null;v.scene.traverse(n=>{if(!R&&n.isBone&&/Hips$/.test(n.name)){let a=n;while(a.parent&&a.parent!==v.scene)a=a.parent;if(a.visible&&Math.abs(a.position.x-d.x)<12&&Math.abs(a.position.z-d.z)<12)R=a}});if(!R)return null;R.updateMatrixWorld(true);const B={};R.traverse(n=>{n.isBone&&(B[n.name.replace(/^mixamorig[_:]?/,'')]=n)});const W=(n)=>{const e=B[n].matrixWorld.elements;return [e[12],e[13],e[14]]},s=R.scale.x;
  for(const t of ['Left','Right'])o.push({mui:W(t+'ToeBase'),got:W(t+'Foot'),ho:0,s});o.dau=W('Head');return o};
 for(const k in v.rig){const r=v.rig[k];if(!r.b||!r.b.gn)continue;const c=r.pushGn;r.pushGn=function(G){c.call(this,G);this.gnD=this.jt.data.slice((this.n-1)*this.jt.w,this.n*this.jt.w)}}
 return P}"""
DI=r"""([t,hz])=>{const g=__td.game,v=__td.view,[x,z]=P;g.defs.length=g.mons.length=0;const d=g.spawnDef(t,x+20,z);d.x=x+20;d.z=z;d.yaw=d.aim=1.57;d.born=undefined;H.cam(x+40,z,8);
 const q={truot:0,ho:0,giat:0,nan:0,n:0,buoc:0,chay:0,bay:0,qd:0};let cu=null,datCu=[0,0],vt=null,ox=d.x,oz=d.z;const h=1/hz;
 const ve=()=>{v.draw(g,h);const L=CHAN(d),G=v.gnXem(d);if(!L){q.nan++;return}for(const c of [...L.flatMap(c=>[...c.mui,...c.got]),...L.dau])Number.isFinite(c)||q.nan++;
  for(let f=0;f<2;f++){const F=G.ch[f];q.ho=Math.max(q.ho,L[f].ho);if(cu&&F.dat&&datCu[f]){const m=(k)=>Math.hypot(L[f][k][0]-cu[f][k][0],L[f][k][2]-cu[f][k][2])/L[f].s;q.truot=Math.max(q.truot,Math.min(m('mui'),m('got')))}F.dat&&!datCu[f]&&q.buoc++;datCu[f]=F.dat}
  G.ch[0].dat||G.ch[1].dat||q.bay++;q.chay=Math.max(q.chay,G.chay);
  if(cu){const w=L.dau.map((c,i)=>c-cu.dau[i]);if(vt)q.giat=Math.max(q.giat,Math.hypot(...w.map((c,i)=>c-vt[i]))/L[0].s);vt=w}cu=L;q.n++};
 /* mô phỏng 30 Hz; hz = 60: vẽ hai lần mỗi bước, vị trí ở giữa hai bước nội suy như vòng lặp thật */
 const chay=(n,X,Z)=>{X!==undefined&&g.issue({k:'move',ids:[d.id],x:x+X,z:z+Z,src:'t'});for(let i=0;i<n;i++){const a=d.x,b=d.z;g.step(1/30);g.events.length=0;const e=d.x,f=d.z;q.qd+=Math.hypot(e-a,f-b);if(hz===60){d.x=(a+e)/2;d.z=(b+f)/2;ve();d.x=e;d.z=f}ve()}};
 chay(60,60,0);chay(40,20,0);chay(25,60,4);chay(25,20,-4);chay(75);chay(30,24,2);chay(40);const G=v.gnXem(d),s=L0=>JSON.stringify([G.x,G.z,G.y,G.p,G.ph,G.ch]);const a=s();for(let i=0;i<5;i++)v.draw(g,0);q.dung=a===s();q.ghim=G.di?1:0;return q}"""
def bai(b):
    J,ok=b.J,b.ok; b.moi(); p=J(NAP); print('  chỗ thử',p); ok('bản đồ có hành lang phẳng để thử',bool(p)); K={}
    for t in LINH+SM:
        b.cho("()=>true"); K[t]=J(DI,[t,60]); print('   ',t,{k:round(v,3) if isinstance(v,float) else v for k,v in K[t].items()})
    ok('không có tọa độ hỏng',all(K[t]['nan']==0 for t in K),{t:K[t]['nan'] for t in K if K[t]['nan']})
    ok('bàn chân trụ không trượt: dưới 3,5 cm mỗi khung với lính, 10 cm với SM kể cả lúc quay đầu gấp',all(K[t]['truot']<(.035 if t in LINH else .1) for t in K),{t:round(K[t]['truot'],3) for t in K})
    ok('ống chân và bàn chân không rời nhau',all(K[t]['ho']<.03 for t in LINH),{t:round(K[t]['ho'],3) for t in LINH})
    ok('đầu và thân không giật',all(K[t]['giat']<.16 for t in K),{t:round(K[t]['giat'],3) for t in K})
    ok('hành quân thì lính chạy, Pháo Thủ Nặng luôn bước',all(K[t]['chay']>.8 for t in LINH[:4]) and K['phao_thu']['chay']<.1 and K['phao_thu']['bay']==0,{t:round(K[t]['chay'],2) for t in K})
    ok('số bước khớp quãng đường: mỗi bước dài 2 đến 10 ô',all(2<K[t]['qd']/K[t]['buoc']<10 for t in K),{t:round(K[t]['qd']/K[t]['buoc'],1) for t in K})
    ok('dừng hẳn thì đứng yên, tạm dừng giữ nguyên tư thế',all(K[t]['ghim']==0 and K[t]['dung'] for t in K))
    r={t:J(DI,[t,30]) for t in ('xa_thu','praetor')}; ok('30 khung một giây vẫn không trượt',all(q['nan']==0 and q['truot']<.12 for q in r.values()),{t:round(q['truot'],3) for t,q in r.items()})
    r=J(r"""()=>{const g=__td.game,v=__td.view,[x,z]=P;g.defs.length=g.mons.length=0;const D=['xa_thu','phao_thu','praetor'].map((t,i)=>{const d=g.spawnDef(t,x+10+i*8,z);d.born=undefined;return d});H.cam(x+40,z,8);g.issue({k:'move',ids:D.map(d=>d.id),x:x+80,z,src:'t'});let ok=1;for(let i=0;i<20;i++){for(let k=0;k<9;k++)g.step(1/30);g.events.length=0;v.draw(g,.3);for(const d of D){const L=CHAN(d);if(!L||![...L.dau,...L[0].mui,...L[1].mui].every(Number.isFinite)||Math.hypot(L.dau[0]-d.x,L.dau[2]-d.z)>9)ok=0}}return ok}"""); ok('máy chỉ ra 3 khung một giây: khớp vẫn đúng, thân không rời con quân',r==1)
    r=J(r"""()=>{const g=__td.game,v=__td.view,[x,z]=P;g.defs.length=g.mons.length=0;H.put('xa_thu',x+20,z,4);H.put('phao_thu',x+30,z,1);H.put('praetor',x+36,z,1);H.mon('giap',x+60,z,1);const S=()=>g.time+'|'+g.seed+'|'+g.res.join()+'|'+[...g.defs,...g.mons].map(d=>JSON.stringify([d.type,d.x,d.z,d.yaw,d.aim,d.hp,d.cd,Object.keys(d).length])).join();v.draw(g,.02);const a=S();for(let i=0;i<30;i++)v.draw(g,.04);return a===S()}"""); ok('vẽ bước chân không ghi gì vào trận đấu',r)
    r=J(r"""()=>{const g=__td.game,v=__td.view,[x,z]=P,T=['xa_thu','xa_thu','xa_thu','ong_phong','ban_tia','cong_binh','phao_thu'];g.defs.length=g.mons.length=0;const D=[];for(let i=0;i<200;i++){const d=g.spawnDef(T[i%7],x+(i%20)*4,z-20+Math.floor(i/20)*4);d.born=undefined;d.state='move';D.push(d)}const o=[];for(let k=0;k<6;k++){const t=performance.now();for(let j=0;j<40;j++){v.frame++;v.time+=1/60;for(const n in v.rig)v.rig[n].n=0;for(const d of D){d.x+=.2;v.gnDraw(d,1/60,g.terrain,1,null,'walk',0)}}o.push((performance.now()-t)/40);for(const d of D)d.x-=8}g.defs.length=0;return Math.min(...o)}"""); ok('200 lính cùng chạy: dưới 4 ms CPU mỗi khung trên máy thử',r<4,f'{r:.2f} ms')
if __name__=='__main__': C.chay('bước chân giáp nặng',bai,(900,560))
