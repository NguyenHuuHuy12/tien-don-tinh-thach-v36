"""Quân ta đi qua khu nhà đông đúc quanh căn cứ (đủ loại nhà to, trụ, xưởng Titan), không có quái. Đếm con đang đi mà đứng một chỗ quá 4 giây.
Dùng: python3 -I quan_quanh_nha.py <trang> [hạt giống: 1,2,3] [số quân mỗi lượt] [giây]"""
import sys, json, collections
from playwright.sync_api import sync_playwright
path = sys.argv[1]; HAT = [int(q) for q in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3').split(',')]; SO = int(sys.argv[3]) if len(sys.argv) > 3 else 120; GIAY = int(sys.argv[4]) if len(sys.argv) > 4 else 60
JS = """([hat,so,giay])=>{let s=(hat*7919+17)|0;const R=()=>((s=(Math.imul(s,1664525)+1013904223)|0),(s>>>0)/4294967296);Math.random=R;
  __td.setManual(true);__td.start(30);const g=__td.game,M=g.map,H=Math.hypot,dt=1/30;g.mnOn=!!g.sup;g.res=[1e6,1e6,1e6];for(let i=0;i<30*14;i++)g.step(dt);g.events.length=0;g.defs=g.defs.filter(d=>d.type==='tho_mo');g.mons.length=0;
  const B=g.bases[0],oe=__td.bang.oe,xay=[];
  for(const t of ['nha_titan','nha_linh','nha_may','nghien_cuu','nha_khai_thac','nha_khai_thac','sua_chua','sieu_phao','tru','tru','tru','tru','quan_sat']){if(!oe[t])continue;let q=null;for(let k=0;k<4000&&!q;k++){const x=20+R()*340,z=30+R()*540;if(!g.spot(t,x,z))q=[x,z]}if(!q)continue;g.raise(t,q[0],q[1]);const w=g.works[g.works.length-1];w&&(w.prog=1,w.on=!1,xay.push(t))}
  for(let i=0;i<30;i++)g.step(dt);g.events.length=0;
  const LO=['xa_thu','xa_thu','ong_phong','cong_binh','phao_thu','xe_tang','phao','ten_lua','phong_khong','phun_lua','praetor'],con=[];
  const trong=(x,z,r)=>!g.works.some(w=>H(w.x-x,w.z-z)<w.r+r+2)&&!g.bases.some(b=>H(b.x-x,b.z-z)<(g.sup?36:12)+r+2);
  for(let k=0;k<so;k++){const t=LO[k%LO.length],u0=['praetor','phao','xe_tang','ten_lua'].includes(t)?1:0;let p=null;for(let i=0;i<80&&!p;i++){const x=12+R()*380,z=20+R()*560;p=M.ok(x,z,u0)&&trong(x,z,5)?[x,z]:null}if(!p)continue;
    const u=g.spawnDef(t,p[0],p[1],null);if(!u)continue;u.__d=null;for(let i=0;i<40&&!u.__d;i++){const x=12+R()*380,z=20+R()*560;if(H(x-p[0],z-p[1])<90||!M.ok(x,z,u.cls)||!trong(x,z,5))continue;if(g.order(new Set([u.id]),x,z)&&u.state==='move')u.__d=[x,z]}u.__d&&con.push(u)}
  const ket=[];let toi=0,xuyen=0;
  for(let k=0;k<giay*30;k++){g.timeToWave=1e6;g.mons.length=0;g.step(dt);g.events.length=0;const t=g.time;for(const u of con){if(u.__x||u.hp<=0)continue;if(u.thru>t&&!u.__t)(u.__t=1,xuyen++);u.__l=(u.__l||0)+(u.__a!==undefined?H(u.x-u.__a,u.z-u.__b):(u.__t0=t,u.__s=H(u.x-u.__d[0],u.z-u.__d[1]),0));u.__a=u.x;u.__b=u.z;if(u.state!=='move'){u.__x=1;toi++;continue}const q=u.__q||(u.__q=[u.x,u.z,t]);if(H(u.x-q[0],u.z-q[1])>1.5){u.__k&&(u.__k.ra=+(t-u.__k.t).toFixed(1),u.__k=null);u.__q=[u.x,u.z,t];continue}
      if(t-q[2]>4&&!u.__k){const n=g.works.map(w=>[w.type,+(H(w.x-u.x,w.z-u.z)-w.r).toFixed(1)]).sort((a,b)=>a[1]-b[1])[0];u.__k={t:+t.toFixed(1),loai:u.type,cls:u.cls,x:+u.x.toFixed(1),z:+u.z.toFixed(1),toi:u.__d.map(v=>Math.round(v)),gan:n,can_cu:+(H(B.x-u.x,B.z-u.z)).toFixed(0),ra:null};ket.push(u.__k)}}}
  const chua=con.filter(u=>!u.__x&&u.hp>0).map(u=>({loai:u.type,o:[Math.round(u.x),Math.round(u.z)],toi:u.__d.map(v=>Math.round(v)),cach:Math.round(H(u.x-u.__d[0],u.z-u.__d[1])),thang:Math.round(u.__s),da_di:Math.round(u.__l)}));
  return {so:con.length,toi,ket,xuyen,xay,chua}}"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 640, 'height': 380}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('LỖI', e, (e.stack or '')[:500]))
    pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000); tong = collections.Counter()
    for h in HAT:
        r = pg.evaluate(JS, [h, SO, GIAY]); print(f"hạt {h}: {len(r['xay'])} nhà · {r['so']} quân đi · tới nơi {r['toi']} · lượt kẹt quá 4 giây {len(r['ket'])} · chưa thoát {sum(1 for q in r['ket'] if q['ra'] is None)} · phải lách xuyên nhà {r['xuyen']}", flush=True)
        tong['quan'] += r['so']; tong['toi'] += r['toi']; tong['ket'] += len(r['ket'])
        for q in r['ket'][:10]: print('  ', json.dumps(q, ensure_ascii=False))
        for q in r['chua'][:14]: print('   chưa tới:', json.dumps(q, ensure_ascii=False))
    print('TỔNG', dict(tong)); br.close()
