"""Chân Titan T-35 và hồi chiêu: đo từng khung vẽ ở 60 khung/giây khi mô phỏng chạy 30 bước/giây. Không dựng hình, không chuột."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
DO=r"""async()=>{await __td.titan.load();const v=__td.view,o={};
const moi=()=>{const g=__td.moc.tao({s:10,seed:4321,spW:10,opt:{sight:true,weather:'tat',stock:'vua',diff:1,clearOnBoss:true,cmd:'artillery'}});g.mnOn=!0;g.timeToWave=1e9;for(let i=0;i<30;i++)g.step(1/30);g.mons=[];return g};
const da=(q,r)=>2*Math.acos(Math.min(1,Math.abs(q.x*r.x+q.y*r.y+q.z*r.z+q.w*r.w)))*57.3;
const chay=(T,dau,luc)=>{const g=moi(),b=g.bases[0],n=g.spawnDef('titan',b.x+330,b.z);dau&&dau(g,n);const pre={},S={truot:0,khop:0,to:0,xoay:0,buoc:0,di:0,khung:0};let py=n.yaw,px=n.x,pz=n.z;
 for(let i=0;i<T*60;i++){if(i%2===0){luc&&luc(g,n,i/60);g.step(1/30);for(const e of g.events)if(e.k==='tt_step')S.buoc++;g.events.length=0;for(const q of g.bases)q.hp=q.max;n.hp=n.max}
  v.ttDraw(n,g,1/60,g.terrain);const m=__td.titan.model;m.root.updateMatrixWorld(true);
  for(const s of ['L','R']){const e=m.by['Ankle_'+s].matrixWorld.elements,G=n.tt.gait,pl=G&&G.sw!==(s==='R'?0:1),p=pre[s],kn=m.by['Knee_'+s].quaternion,fe=m.by['Femur_'+s].quaternion;
   if(p&&i>60&&!n.tt.act){if(p.pl&&pl)S.truot=Math.max(S.truot,Math.hypot(e[12]-p.x,e[14]-p.z));const c=Math.max(da(kn,p.k),da(fe,p.f));S.khop=Math.max(S.khop,c);S.khung++;c>9&&S.to++}
   pre[s]={pl:pl&&!n.tt.act,x:e[12],z:e[14],k:kn.clone(),f:fe.clone()}}
  i>60&&i%2===0&&(S.xoay=Math.max(S.xoay,Math.abs(Math.atan2(Math.sin(n.yaw-py),Math.cos(n.yaw-py)))*30*57.3));i%2===0&&(py=n.yaw,S.di+=Math.hypot(n.x-px,n.z-pz),px=n.x,pz=n.z)}return S};
o.di=chay(22,(g,n)=>g.order(new Set([n.id]),n.x+60,n.z),(g,n,s)=>{if(Math.abs(s-12)<1e-6)g.order(new Set([n.id]),n.x,n.z+45)});
o.danh=chay(16,(g,n)=>{for(let i=0;i<40;i++){const a=i*0.157;g.spawnMon(['bo','giap'][i%2],n.x+Math.cos(a)*40,n.z+Math.sin(a)*40,0,10,1)}},(g,n,s)=>{for(const u of g.mons)u.hp>0&&u.hp<u.max*.3&&(u.hp=u.max)});
/* hồi chiêu cú đấm plasma: trận thường và Phòng thử (đang bật ô bỏ hồi chiêu của tướng) */
const F=(sb)=>{const g=moi(),b=g.bases[0],n=g.spawnDef('titan',b.x+330,b.z);if(sb)g.sandbox={god:!0,nocd:!0,ttnocd:!1,freeze:!1,waves:!1};{const m=g.spawnMon('b01',n.x+40,n.z,0,10,1);m.max=m.hp=1e9;m.ttSlowK=0;m.ttSlowU=1e12}const L=[];let a=null;
 for(let i=0;i<30*70;i++){g.step(1/30);g.events.length=0;n.hp=n.max;const k=n.tt.act&&n.tt.act.k;k!==a&&k==='F'&&L.push(+(i/30).toFixed(1));a=k}return L};
o.F=F(0);o.Fs=F(1);return o}"""
def bai(b):
    r=b.J(DO)
    for k,t in (('di','đi và rẽ'),('danh','đứng giữa bầy')):
        S=r[k]; b.ok(f'{t}: bàn chân trụ không trượt',S['truot']<.05,f"trượt lớn nhất {S['truot']:.3f} ô mỗi khung"); b.ok(f'{t}: khớp gối và đùi không nhảy',S['khop']<14,f"đổi nhiều nhất {S['khop']:.1f} độ một khung (bản cũ 38 độ)"); b.ok(f'{t}: thân xoay chậm như vật nặng',S['xoay']<40,f"{S['xoay']:.0f} độ mỗi giây (bản cũ 205)")
    b.ok('đi thì có bước chân',r['di']['buoc']>=8 and r['di']['di']>40,f"{r['di']['buoc']} bước, {r['di']['di']:.0f} ô")
    for k,t in (('F','trận thường'),('Fs','Phòng thử')):
        L=r[k]; d=[round(y-x,1) for x,y in zip(L,L[1:])]; b.ok(f'cú đấm plasma có hồi chiêu ở {t}',len(L)>=2 and min(d)>=29.5,f'ra đòn ở giây {L}')
if __name__=='__main__': C.chay('Chân T-35 và hồi chiêu',bai,(600,360))
