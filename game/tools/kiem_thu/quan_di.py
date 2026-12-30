"""Quân ta đi từ điểm ngẫu nhiên tới điểm ngẫu nhiên trên bản đồ Thử thách, không có quái. Đếm con nào đang đi mà đứng một chỗ quá 4 giây.
Dùng: python3 -I quan_di.py <trang> [hạt giống: 1,2] [số quân mỗi lượt] [giây]"""
import sys, json, collections
from playwright.sync_api import sync_playwright
path = sys.argv[1]; HAT = [int(q) for q in (sys.argv[2] if len(sys.argv) > 2 else '1,2').split(',')]; SO = int(sys.argv[3]) if len(sys.argv) > 3 else 150; GIAY = int(sys.argv[4]) if len(sys.argv) > 4 else 60
JS = """([hat,so,giay])=>{let s=(hat*7919+17)|0;const R=()=>((s=(Math.imul(s,1664525)+1013904223)|0),(s>>>0)/4294967296);Math.random=R;
  __td.setManual(true);__td.start(30);const g=__td.game,M=g.map,H=Math.hypot,dt=1/30;for(let i=0;i<30;i++)g.step(dt);g.events.length=0;g.defs.length=0;g.mons.length=0;
  const LO=['xa_thu','xa_thu','ong_phong','cong_binh','phao_thu','xe_tang','phao','ten_lua','phong_khong','phun_lua','praetor'],con=[];
  for(let k=0;k<so;k++){const t=LO[k%LO.length];let p=null;for(let i=0;i<40&&!p;i++){const x=20+R()*(M.W-40),z=15+R()*(M.H-30),u0=t==='praetor'||t==='phao'||t==='xe_tang'||t==='ten_lua'?1:0;p=M.ok(x,z,u0)?[x,z]:null}if(!p)continue;
    const u=g.spawnDef(t,p[0],p[1],null);if(!u)continue;u.__d=null;for(let i=0;i<20&&!u.__d;i++){const a=R()*6.283,d=80+R()*320,x=p[0]+Math.cos(a)*d,z=p[1]+Math.sin(a)*d;if(x<10||z<10||x>M.W-10||z>M.H-10||!M.ok(x,z,u.cls))continue;if(g.order(new Set([u.id]),x,z)&&u.state==='move')u.__d=[x,z]}u.__d&&con.push(u)}
  const ket=[];let toi=0;
  for(let k=0;k<giay*30;k++){g.timeToWave=1e6;g.mons.length=0;g.step(dt);g.events.length=0;const t=g.time;for(const u of con){if(u.__x||u.hp<=0)continue;if(u.state!=='move'){u.__x=1;toi++;continue}const q=u.__q||(u.__q=[u.x,u.z,t]);if(H(u.x-q[0],u.z-q[1])>1.5){u.__k&&(u.__k.ra=+(t-u.__k.t).toFixed(1),u.__k=null);u.__q=[u.x,u.z,t];continue}
      if(t-q[2]>4&&!u.__k){u.__k={t:+t.toFixed(1),loai:u.type,cls:u.cls,x:+u.x.toFixed(1),z:+u.z.toFixed(1),toi:u.__d.map(v=>Math.round(v)),ok:[0,1,2].map(c=>M.ok(u.x,u.z,c)?1:0).join(''),ra:null};ket.push(u.__k)}}}
  return {so:con.length,toi,ket}}"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 640, 'height': 380}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('LỖI', e))
    pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000); tong = collections.Counter()
    for h in HAT:
        r = pg.evaluate(JS, [h, SO, GIAY]); print(f"hạt {h}: {r['so']} quân đi · tới nơi {r['toi']} · lượt kẹt quá 4 giây {len(r['ket'])} · chưa thoát {sum(1 for q in r['ket'] if q['ra'] is None)}", flush=True)
        tong['quan'] += r['so']; tong['toi'] += r['toi']; tong['ket'] += len(r['ket'])
        for q in r['ket'][:10]: print('  ', json.dumps(q, ensure_ascii=False))
    print('TỔNG', dict(tong)); br.close()
