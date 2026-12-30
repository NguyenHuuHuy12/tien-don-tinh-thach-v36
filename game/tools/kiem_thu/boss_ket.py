"""Từng Boss và quái đặc biệt đi một mình từ nhiều ổ về căn cứ ở từng khu, không có ai cản: có con nào không tới được không (tới nghĩa là vào trong 175 ô, vì nhiều con đứng xa mà bắn).
Dùng: python3 -I boss_ket.py <kiem_thu.html?an> [chỗ đặt căn cứ: 0,1800,2700,3600] [số điểm xuất phát mỗi loại: 4]"""
import sys, json
from playwright.sync_api import sync_playwright
CHO = [int(q) for q in (sys.argv[2] if len(sys.argv) > 2 else '0,1800,2700,3600').split(',')]; SO = int(sys.argv[3]) if len(sys.argv) > 3 else 4
JS = """([oDau,so])=>{const H=Math.hypot,dt=1/30,ra=[];let toi=0,chet=0;__td.setManual(true);
 const T=Object.keys(__td.bang.Nt).filter(k=>/^b0[1-4]$|^s\\d\\d$/.test(k));
 __td.start(30);const g=__td.game,b=g.bases[0];for(let i=0;i<30;i++)g.step(dt);
 if(oDau){const q=(g.points.length>2?g.points.slice():[[54,300],[2208,328],[3092,292],[4024,300],[4920,304]].map(([x,z])=>({x,z}))).sort((a,c)=>Math.abs(a.x-oDau)-Math.abs(c.x-oDau))[0];g.bases.length=1;Object.assign(b,{x:q.x,z:q.z,state:'deployed',point:-1});g.fields.clear();g.want.clear();g.fjob=null}
 const N=g.data.nests.filter(n=>!n.boss&&n.x>b.x+150&&n.x<b.x+1900);
 for(const t of T)for(let k=0;k<so;k++){const n=N[Math.floor((k+.5)/so*N.length)];g.mons=g.mons.filter(m=>m.den);g.queue.length=0;const m=g.spawnMon(t,n.x-12,n.z,0,1,1);if(!m)continue;const d0=H(m.x-b.x,m.z-b.z);let ok=0,q=[m.x,m.z,g.time],dung=0;
   const het=g.time+90+d0/4;while(g.time<het&&m.hp>0){g.timeToWave=1e6;b.hp=b.max;g.defs.length=0;g.works.length=0;g.step(dt);g.events.length=0;m.hp=m.max;
     for(const o of g.mons)if(o!==m&&!o.den)o.hp=0;
     if(H(m.x-b.x,m.z-b.z)<175){ok=1;break}if(H(m.x-q[0],m.z-q[1])>3||m.under||m.leap)q=[m.x,m.z,g.time];else dung=Math.max(dung,g.time-q[2])}
   ok?toi++:m.hp>0?0:chet++;(!ok||dung>12)&&ra.push([t,Math.round(n.x),Math.round(n.z),'→',Math.round(m.x),Math.round(m.z),ok?'tới':'KHÔNG TỚI','đứng im lâu nhất '+dung.toFixed(0)+' giây']);m.hp=0}
 return {can:[Math.round(b.x),Math.round(b.z)],loai:T.length,luot:T.length*so,toi,chet,ra}}"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 640, 'height': 380}); pg.set_default_timeout(1800000); pg.on('pageerror', lambda e: print('LỖI', str(e)[:300]))
    pg.goto('file://' + sys.argv[1], wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    for c in CHO:
        r = pg.evaluate(JS, [c, SO]); print(f"căn cứ {r['can']}: {r['loai']} loại, {r['luot']} lượt · tới nơi {r['toi']} · chết dọc đường {r['chet']}", flush=True)
        for q in r['ra'][:14]: print('   ', *q)
    br.close()
