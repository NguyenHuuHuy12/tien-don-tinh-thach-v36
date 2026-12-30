"""Hỏa lực từng loại quân trước dòng quái (V54): một toán đứng trước nhà chính, quái đúng tỷ lệ của một đợt kéo tới liên tục 60 giây; in tổng máu quái hạ được.
Dùng: python3 tools/kiem_thu/hoa_luc.py [đợt, mặc định 5] [loại,…]
THU='{"xa_thu":{"dmg":34}}' (biến môi trường) thử số khác mà không phải dựng lại; CMD=artillery hoặc infantry để có tướng, mặc định không tướng.   So hai cách: cùng số quặng (900) và cùng số chỗ quân (24).
Thêm chữ "lon" ở cuối: đợt quái lớn (120 con cùng lúc) trước một tuyến chắn không bắn, toán được đo đứng sau tuyến; mỗi loại đúng 3.600 quặng. Dùng để đo pháo binh."""
import sys, os, json, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 5; LOAI=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='lon' else ['xa_thu','ban_tia','ong_phong','cong_binh','phao_thu','xe_tang','phun_lua']
LON='lon' in sys.argv
B=Bai('hoa_luc'); url=may_chu()
JS="""async([loai,W,cach,hat])=>{const {ee,oe,Nt}=__td.bang,C=__td.chung;
 const F={s:20,map:'V05',seed:hat,spW:10,opt:{sight:true,weather:'normal',stock:'vua',diff:1,clearOnBoss:!0,cmd:window.__CMD||null}};
 const g=__td.moc.tao(F);g.mnOn=!1;g.mons.length=0;g.defs.length=0;g.pods.length=0;g.timeToWave=1e9;g.spawnT=1e9;
 // bãi phẳng: chỗ thoáng nhất quanh nhà trong bán kính 220
 const b=g.bases[0],m=g.map;let best=null,bs=-1;for(let i=0;i<72;i++){const a=i*Math.PI/36,r=48,x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;let ok=0;for(let u=-60;u<=60;u+=8)for(let v=-60;v<=60;v+=8)m.ok(x+u,z+v,0)&&Math.abs(g.terrain.baseAt?.(Math.max(1,Math.min(m.W-2,x+u)),Math.max(1,Math.min(m.H-2,z+v)))-g.terrain.baseAt?.(x,z))<3&&ok++;if(ok>bs){bs=ok;best=[x,z,a]}}
 const [X,Z,AG]=best,ca=Math.cos(AG),sa=Math.sin(AG);b.max=b.hp=1e9;const e=ee[loai]||oe[loai],gia=e.cost.reduce((a,c)=>a+c,0)/(e.squad||1),n=Math.max(1,cach==='lon'?Math.round(3600/gia):cach==='quang'?Math.round(900/gia):cach==='cho'?24:+cach);
 const lon=cach==='lon',FR=lon?34:0;if(lon)for(let i=0;i<9;i++){const u=FR,v=(i-4)*13,d=g.spawnDef('xe_tang',X+ca*u-sa*v,Z+sa*u+ca*v);d.max=d.hp=1e9;d.mute=1;d.still=1;d.chan=1;d.yaw=d.aim=Math.atan2(ca,sa);d.post=[d.x,d.z]}
 // xếp hàng: 8 người một hàng
 const gap=e.r*2+1.4;for(let i=0;i<n;i++){const u=-Math.floor(i/8)*gap-(lon?0:0),v=((i%8)-3.5)*gap,d=oe[loai]?(g.raise(loai,X+ca*u-sa*v,Z+sa*u+ca*v),g.works[g.works.length-1]):g.spawnDef(loai,X+ca*u-sa*v,Z+sa*u+ca*v);if(oe[loai]){d.prog=1;continue}d.yaw=d.aim=Math.atan2(ca,sa);d.post=[d.x,d.z]}
 const t=W,k=t/10,L=[['khuyen',t>=2?Math.min(.2,.08+k*.14):0],['no',t>=2?.07:0],['coc',t>=3?.05:0],['giap',t>=3?.055:0],['doi',t>=4?.06:0],['gai',t>=4?.055:0],['te',t>=5?.018:0],['phi',t>=6?.014:0]];
 let s=hat*7919+13;const R=()=>((s=(Math.imul(s,1664525)+1013904223)|0),(s>>>0)/4294967296);const hp=1+.25*(t-1)/9,dm=1+.2*(t-1)/9;
 let ha=0,sinh=0,T0=g.time;const song=new Map();const D0=g.defs.length;
 while(g.time-T0<60&&(oe[loai]||g.defs.some(d=>d.hp>0&&!d.chan))){
  const con=g.mons.filter(q=>q.hp>0).length;
  for(let i=con;i<(lon?120:14+W*4);i++){let q=R(),ty='bo';for(const [o,p] of L){if(q<p){ty=o;break}q-=p}const a=AG+(R()-.5)*1.1,r=(lon?FR+46+R()*60:70+R()*14);const u=g.spawnMon(ty,X+Math.cos(a)*r,Z+Math.sin(a)*r,0,hp,dm);u&&(song.set(u,u.hp),sinh++)}
  g.step(1/30);g.events.length=0;g.wave=0;for(const [q,h] of song)if(q.hp<=0||!g.mons.includes(q)){ha+=h;song.delete(q)}
 }
 return {n,ha:Math.round(ha),t:Math.round(g.time-T0),con:g.defs.filter(d=>d.hp>0&&!d.chan).length,sinh}}"""
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); pg=trang(cx,url,B,'t',(320,200)); cho_mo(pg); pg.evaluate("async()=>{await __td.am.tai('V05');await __td.world('V05');return 1}")
    pg.evaluate("c=>{window.__CMD=c}",os.environ.get('CMD',''))
    pg.evaluate("t=>{for(const k in t)Object.assign(__td.bang.ee[k],t[k])}",json.loads(os.environ.get('THU','{}')))
    for l in LOAI:
        o=[]
        for c in (('lon',) if LON else ('quang','cho')):
            r=[pg.evaluate(JS,[l,W,c,h]) for h in (1,2,3)]; o.append(f"{c}: {r[0]['n']:>3} người, hạ {sum(q['ha'] for q in r)/3/1000:7.1f} nghìn máu, trụ {sum(q['t'] for q in r)/3:4.0f} s, còn {sum(q['con'] for q in r)/3:4.1f}")
        print(f'{l:10}',' | '.join(o),flush=True)
    print(B.loi[:3]); br.close()
