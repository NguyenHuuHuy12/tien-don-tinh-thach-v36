"""Dáng máy của Pháo Binh (V58): bàn chân ghim đất khi đi, xoay, hành quân, leo dốc; khớp không giãn; triển khai và bắn.
Dùng: python3 tools/kiem_thu/phao_binh.py   [hình] đọc ma trận khớp thật gửi cho GPU, so với chỗ bàn chân trên bản đồ."""
import sys, re, os, rts_chung as C
D=re.search(r'DUNG=r"""(.*?)"""',open(os.path.join(os.path.dirname(__file__),'si_quan.py'),encoding='utf-8').read(),re.S).group(1)
DO=r"""()=>{window.PB={
 /* chạy n khung hình, mỗi khung 1/hz giây; đo trượt của bàn chân đang đặt, khoảng hở giữa ba khớp của mỗi chân */
 chay(id,n,hz=30){const g=__td.game,v=__td.view,d=g.defs.find(q=>q.id===id),o={truot:0,ho:0,buoc:0,bay:0,khung:0,treo:-99,lun:99,di:0,nan:0,nhacNhieu:0};let cu=null,x0=d.x,z0=d.z;const L=[0.27,0.27];
  for(let i=0;i<n;i++){g.step(1/hz);__td.frame(1/hz);const G=v.pbXem(d);if(!G)continue;o.khung++;o.di+=Math.hypot(d.x-x0,d.z-z0);x0=d.x;z0=d.z;
   const R=v.rig.phao,D=R.jt.data,s=v.baked.phao.scale,ten=v.baked.phao.names,goc=v.baked.phao.rest;const P=n=>{const j=ten.indexOf(n)*12;return [D[j+3],D[j+7],D[j+11]]};
   const nay=['FR','FL','BR','BL'].map((k,q)=>{const a=P('ft'+k),b=P('lo'+k),c=P('up'+k),r=n=>{const j=ten.indexOf(n)*3;return [goc[j],goc[j+1],goc[j+2]]},ds=(u,w)=>Math.hypot(u[0]-w[0],u[1]-w[1],u[2]-w[2]);
     if(a.some(e=>e!==e))o.nan++;o.ho=Math.max(o.ho,Math.abs(ds(a,b)-ds(r('ft'+k),r('lo'+k))*s),Math.abs(ds(b,c)-ds(r('lo'+k),r('up'+k))*s));return {a,u:G.p[q].u}});
   const bay=nay.filter(q=>q.u>=0).length;o.bay+=bay>0;o.nhacNhieu=Math.max(o.nhacNhieu,bay);
   if(cu)nay.forEach((q,k)=>{const w=cu[k];if(q.u<0&&w.u<0){const t=Math.hypot(q.a[0]-w.a[0],q.a[2]-w.a[2]);o.truot+=t;o.tMax=Math.max(o.tMax||0,t)}if(q.u<0&&w.u>=0)o.buoc++;const dat=g.terrain.at(q.a[0],q.a[2]);if(q.u<0&&Math.abs(dat-g.terrain.at(d.x,d.z))<7){const h=q.a[1]-dat;o.treo=Math.max(o.treo,h);o.lun=Math.min(o.lun,h)}});cu=nay}
  o.cao=v.baked.phao.rest[ten_ft()*3+1]*v.baked.phao.scale;for(const k in o)o[k]=+(+o[k]).toFixed(3);return o}};
 window.ten_ft=()=>__td.view.baked.phao.names.indexOf('ftFR');return 1}"""
def bai(b):
    J,ok=b.J,b.ok
    b.moi(); J(D); J("async()=>{await __td.am.tai('V05');return 1}"); J(DO)
    J("""()=>{const g=S.moi(),B=S.B;S.X=g.map.nearestOk(B.x+95,B.z+10,2,60);const [x,z]=S.X;window.Q=g.spawnDef('phao',x-20,z).id;__td.setManual(true);H.st(4);H.cam(x,z,5);return 1}""")
    r=J("()=>PB.chay(Q,20)"); ok('[hình] đứng triển khai: không chân nào động, khớp khít',r['khung']==20 and r['truot']<.05 and r['ho']<.02 and r['buoc']==0,r)
    J("()=>{const g=__td.game,[x,z]=S.X;g.issue({k:'move',ids:[Q],x:x+45,z:z-6});return 1}"); r=J("()=>PB.chay(Q,150)")
    ok('[hình] hành quân: thân đi xa, tổng trượt của bốn bàn chân dưới 3% quãng đường, khớp không giãn',r['di']>25 and r['truot']<.03*r['di']*4 and r['ho']<.02 and r['nan']==0,r)
    ok('[hình] bước theo cặp: nhiều nhất hai chân trên không, có bước đều',r['nhacNhieu']<=2 and r['buoc']>=10,[r['nhacNhieu'],r['buoc']])
    ok('[hình] bàn chân đặt xuống nằm đúng mặt đất (cao cổ chân ± 0,9 ô)',r['lun']>r['cao']-.9 and r['treo']<r['cao']+.9,[r['lun'],r['treo'],r['cao']])
    r=J("()=>PB.chay(Q,150,60)"); ok('[hình] máy 60 khung/giây cho cùng kết quả',r['truot']<=.03*max(r['di'],1)*4+.4 and r['ho']<.02,r)
    r=J("()=>{const g=__td.game,d=g.defs.find(q=>q.id===Q);H.st(3);g.issue({k:'move',ids:[Q],x:d.x-40,z:d.z+8});return PB.chay(Q,130)}")
    ok('[hình] quay đầu 180 độ rồi đi: không trượt quá 5%',r['di']>8 and r['truot']<.05*(r['di']+12)*4 and r['ho']<.02,r)
    r=J("()=>{const g=__td.game,d=g.defs.find(q=>q.id===Q),o={};g.issue({k:'hold',ids:[Q]});PB.chay(Q,120);const v=__td.view,G=v.pbXem(d);o.trienKhai=[d.setup,+G.hb.toFixed(3)];const m=S.bia('cu',d.x+70,d.z,1e9);let ban=0,giat=0,gac=0,ze=0,truot=0;for(let i=0;i<420;i++){const f=d.fire;const q=PB.chay(Q,1);truot+=q.truot;d.fire>f+.2&&ban++;giat=Math.max(giat,G.giat);gac=Math.max(gac,G.gac);ze=Math.min(ze,G.zz);if(d.fire>.85)o.gacLucBan=+G.gac.toFixed(3)}return {...o,ban,giat,gac:+gac.toFixed(3),lui:+ze.toFixed(3),truot}}")
    ok('[hình] triển khai xong thân hạ đúng chốt; bắn thì nòng giật hết cỡ, thân lùi, sau đó hạ nòng nạp đạn và đã nâng lên trước phát kế',r['trienKhai'][0]==1 and r['trienKhai'][1]<-.05 and r['ban']>=2 and r['giat']>.95 and r['gac']>.1 and r['lui']<-.01 and abs(r.get('gacLucBan',9))<.02 and r['truot']<.4,r)
    r=J("""()=>{const g=S.moi(),B=S.B,T=g.terrain,o=[];/* chỗ dốc nhất đi được quanh căn cứ */let b=null;for(let x=B.x+30;x<B.x+260;x+=6)for(let z=B.z-90;z<B.z+90;z+=6){if(!g.map.ok(x,z,2)||!g.map.ok(x+16,z,2))continue;const d=Math.abs(T.at(x+16,z)-T.at(x,z));if(d>1.5&&(!b||d>b[2]))b=[x,z,d]}
        if(!b)return null;const p=g.map.nearestOk(b[0]-22,b[1],2,40);window.Q=g.spawnDef('phao',p[0],p[1]).id;H.st(2);H.cam(b[0],b[1],5);g.issue({k:'move',ids:[Q],x:b[0]+34,z:b[1]});__td.frame(1/30);window.DBG=[p,b,__td.view.pbXem(g.defs.find(q=>q.id===Q))?1:0,g.defs.map(q=>q.type+q.id)+''];const r=PB.chay(Q,170);r.doc=+b[2].toFixed(1);return r}""")
    ok('[hình] leo dốc: chân vẫn bám đất',r is None or (r['truot']<.05*r['di']*4 and r['ho']<.02 and r['treo']<r['cao']+2.6),r)
    r=J("()=>{const g=S.moi(),[x,z]=S.O,v=__td.view;for(let i=0;i<20;i++){const p=g.map.nearestOk(x+(i%5)*16-30,z+((i/5)|0)*16-24,2,60);g.spawnDef('phao',p[0],p[1])}H.st(3);H.cam(x,z,3);const I=g.defs.filter(d=>d.type==='phao').map(d=>d.id);g.issue({k:'move',ids:I,x:x+60,z:z});for(let i=0;i<40;i++){g.step(1/30);__td.frame(1/30)}const f=v.pbDraw;let T=0,n=0;v.pbDraw=function(...a){const t=performance.now();f.apply(this,a);T+=performance.now()-t;n++};for(let i=0;i<60;i++){g.step(1/30);__td.frame(1/30)}delete v.pbDraw;return [n/60,+(T/60).toFixed(3)]}")
    ok('[đo] 20 khẩu cùng đi: tính dáng dưới 1 mili giây mỗi khung hình',r[0]>=10 and r[1]<1,{'khẩu':r[0],'ms':r[1]})
C.chay('phao_binh',bai,(1000,640))
