"""Thợ Sửa tự bắn (V54): vừa vá vừa bắn, đúng nhịp, đúng tầm, quái bay, trong Lô Cốt, nâng cấp vũ khí; sát thương từng phát của ba loại súng còn lại.
Dùng: python3 tools/kiem_thu/tho_sua_ban.py [ảnh]   ảnh: chụp thêm một khung lúc đang bắn vào thư mục ảnh thử"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
b=Bai('tho_sua_ban'); url=may_chu()
TAO="""async()=>{await __td.am.tai('V05');await __td.world('V05');const {ee,Nt}=__td.bang;
 const F={s:20,map:'V05',seed:3,spW:10,opt:{sight:true,weather:'normal',stock:'vua',diff:1,clearOnBoss:!0,cmd:'artillery'}};
 window.__moi=()=>{const g=window.__g=__td.moc.tao(F);g.mnOn=!1;g.mons.length=g.defs.length=g.pods.length=0;g.timeToWave=1e9;g.spawnT=1e9;const b=g.bases[0];
  let q=null;for(let i=0;i<72&&!q;i++){const a=i*Math.PI/36;let ok=1;for(let r=30;r<=80&&ok;r+=5)ok=g.map.ok(b.x+Math.cos(a)*r,b.z+Math.sin(a)*r,0)&&Math.abs(g.terrain.baseAt(b.x+Math.cos(a)*r,b.z+Math.sin(a)*r)-g.terrain.baseAt(b.x+Math.cos(a)*40,b.z+Math.sin(a)*40))<2;ok&&(q=[Math.cos(a),Math.sin(a)])}
  window.__q=(r,t=0)=>[b.x+q[0]*r-q[1]*t,b.z+q[1]*r+q[0]*t];return g};
 // quái đứng im ở chỗ đặt: khóa vị trí mỗi bước
 window.__quai=(ty,r,t=0,hp=1)=>{const m=__g.spawnMon(ty,...__q(r,t),0,hp,0);m.__p=[m.x,m.z];return m};
 window.__di=(s)=>{const g=__g,ev=[];for(let i=0;i<Math.round(s*30);i++){for(const m of g.mons)m.__p&&([m.x,m.z]=m.__p);g.step(1/30);for(const e of g.events)(e.k==='cat'||e.k==='heal'||e.k==='shot'||e.k==='snipe'||e.k==='plasma')&&ev.push(e.k);g.events.length=0;g.wave=0}return ev.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{})};
 window.__ngu=(ty,r,t=0)=>{const d=__g.spawnDef(ty,...__q(r,t));d.post=[d.x,d.z];d.still=1;return d};return 1}"""
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(viewport={'width':1533,'height':709}); pg=trang(cx,url,b,'t'); cho_mo(pg); J=pg.evaluate; J(TAO)
    G=J("()=>{const e=__td.bang.ee;return [e.cong_binh.gun,e.cong_binh.dmg,e.xa_thu.dmg,e.ban_tia.dmg,e.ong_phong.dmg]}"); g=G[0]
    r=J("()=>{__moi();__ngu('cong_binh',40);const m=__quai('cu',64),h=m.hp,e=__di(6);return [h-m.hp,e]}")
    n=r[1].get('cat',0); b.ok('không có ai cần vá: bắn đúng nhịp, đúng sát thương',9<=n<=11 and abs(r[0]-n*g['dmg'])<1,r)
    r=J("()=>{__moi();__ngu('cong_binh',40);const x=__ngu('xe_tang',34,8);x.hp=x.max*.3;x.mute=1;const m=__quai('cu',64),h=m.hp,h0=x.hp,e=__di(5);return [h-m.hp,x.hp-h0,e]}")
    b.ok('có người bị thương: vá và bắn cùng lúc',r[0]>=g['dmg']*7 and r[1]>=G[1]*4 and r[2].get('heal',0)>=8,r)
    r=J("()=>{__moi();__ngu('cong_binh',40);const m=__quai('cu',40+__td.bang.ee.cong_binh.gun.range+14),h=m.hp,e=__di(3);return [h-m.hp,e]}"); b.ok('ngoài tầm: không bắn',r[0]==0,r)
    r=J("()=>{__moi();__ngu('cong_binh',40);const m=__quai('phi',58),h=m.hp;m.shield=0;const e=__di(3);return [h-m.hp,e]}"); b.ok('quái bay trong tầm: bắn được, giáp vẫn giảm sát thương',0<r[0]<g['dmg']*6,r)
    r=J("()=>{__moi();__g.up.dmg=2;__ngu('cong_binh',40);const m=__quai('cu',64),h=m.hp,e=__di(3);return [h-m.hp,e]}"); n=r[1].get('cat',0); b.ok('nâng cấp vũ khí bậc 2: mạnh gấp 1,5',n>3 and abs(r[0]-n*g['dmg']*1.5)<1,r)
    for ty,dm,k in (('xa_thu',G[2],'shot'),('ban_tia',G[3],'snipe')):
        r=J("([ty])=>{__moi();__ngu(ty,40);const m=__quai('cu',66),h=m.hp,e=__di(4);return [h-m.hp,e]}",[ty]); n=r[1].get(k,0); b.ok(f'{ty}: mỗi phát {dm}',n>=2 and abs(r[0]-n*dm)<1,r)
    r=J("()=>{__moi();__ngu('ong_phong',40);const m=__quai('cu',66),h=m.hp,e=__di(4);return [h-m.hp,e]}"); n=r[1].get('plasma',0); b.ok('ong_phong: gấp 3 lên quái to',n>=1 and r[0]>=G[4]*3*(n-1) and abs(r[0]/(G[4]*3)-round(r[0]/(G[4]*3)))<.01,r)
    r=J("()=>{__moi();__ngu('ban_tia',40);const m=__quai('bo',66);__di(3);return m.hp}"); b.ok('Bắn Tỉa hạ bọ thường bằng một phát',r<=0,r)
    # Lô Cốt: thợ ngồi trong vẫn vá và bắn
    r=J("""()=>{const g=__moi();g.res&&(g.res=g.res.map?g.res.map(()=>9999):g.res);const q=__q(46);const er=g.build('lo_cot',q[0],q[1]);for(let i=0;i<40&&!g.works.some(w=>w.type==='lo_cot');i++)__di(.5);const w=g.works.find(w=>w.type==='lo_cot');if(!w)return ['không xây được',er];w.prog=1;w.gunT=1e9;
      const d=__ngu('cong_binh',46);d.lc=w.id;d.lcN=0;w.disarm=99;const m=__quai('cu',74),h=m.hp,e=__di(4);return [d.lc===w.id,h-m.hp,e]}"""); b.ok('trong Lô Cốt vẫn bắn',r[0] is True and r[2].get('cat',0)>3,r)
    k=b.ket(); br.close(); sys.exit(k)
