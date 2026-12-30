"""Chơi thử trọn trận Thử thách theo từng tướng (V58), ghi số liệu từng đợt, sát thương theo nguồn, mua, mất, chiêu.
Dùng: python3 tools/kiem_thu/sau_tran.py <tay|may> <artillery|infantry|construction> <bản đồ> <hạt> <số đợt> <tệp json> [mức khó 1|2]
 - tay: vào trận từ sảnh, mọi lệnh đi qua giao diện (bấm nút, thẻ quân, phím, chuột trên bản đồ); người chơi giả chỉ quyết định làm gì. Việc nào chưa có đường bấm thì gọi thẳng và đếm riêng.
 - may: người chơi giả gọi lệnh trong trận, không vẽ hình.
Đồng hồ trận tua nhanh giữa hai lần xét; không sửa máu, tài nguyên hay đợt quái."""
import sys, os, json, time, pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent)); import rts_chung as C
from playwright.sync_api import sync_playwright
KIEU,CMD,BD,HAT,W,LUU=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]; KHO=int(sys.argv[7]) if len(sys.argv)>7 else 1
HAN=float(os.environ.get('HAN','5400')); ANH=os.environ.get('ANH','')
DO=r"""(tay)=>{const g=window.__G=__td.game,{ee,Nt}=__td.bang;const K=window.__K={hang:[],st:{},sch:{},hch:{},mua:{},mat:{},matct:{},xay:{},chih:0,min:1,quai:0,bao:[],sm:new Set(),sd:new Set(),bd:{},t0:performance.now()};
 const T=(o,k,v)=>o[k]=(o[k]||0)+v;
 const d0=g.damage;g.damage=function(t,e,o){const s=(o&&o.src)||this.atk,a=t.hp+(t.shield||0),r=d0.call(this,t,e,o),v=Math.max(0,a-Math.max(0,t.hp)-(t.shield||0));if(a>0){const n=s?(s.rainK?'mua_thep_'+s.type:s.type):K.cur||(o&&o.pct?'lua_chay':'khac');T(K.st,n,v);if(Nt[t.type]&&Nt[t.type].special){T(K.sch,n,v);if(t.hp<=0&&!t.__c){t.__c=1;T(K.hch,n,1)}}}return r};
 /* nguồn không có người bắn: bom rải thảm, Pháo kích, Tia Năng Lượng, lửa cháy */
 const b0=g.blast;g.blast=function(t){const c=K.cur;K.cur=t.bomb?'rai_tham':t.kind==='strike'?'phao_kich':'';const r=b0.call(this,t);K.cur=c;return r};
 const t0=g.tiaNo;g.tiaNo=function(q){const S=this.mons.filter(m=>m.hp>0).map(m=>[m,m.hp]),r=t0.call(this,q);for(const[m,h]of S){const v=h-Math.max(0,m.hp);if(v>0){T(K.st,'tia_nang_luong',v);if(Nt[m.type]&&Nt[m.type].special){T(K.sch,'tia_nang_luong',v);if(m.hp<=0&&!m.__c){m.__c=1;T(K.hch,'tia_nang_luong',1)}}}}return r};
 const s0=g.step;let i=0;g.step=function(dt){const r=s0.call(this,dt);i++;
  for(const e of this.events){if(e.__d)continue;e.__d=1;if(e.k==='wave'){window.__B&&(__B.S.aim={t:g.time,m:e.aim||[]});const q={};for(const d of g.defs)d.hp>0&&T(q,d.type,1);const w={};for(const d of g.works)d.hp>0&&d.prog>=1&&T(w,d.type,1);
    K.hang.push({w:e.n,t:Math.round(g.time),q:e.count,mo:g.mines.filter(m=>m.held).length,ton:g.res.map(Math.round),thu:[0,1,2].map(r=>+g.income(r).toFixed(1)),cho:g.armyCount(),nha:+(g.bases[0].hp/g.bases[0].max).toFixed(2),min:+K.min.toFixed(2),quan:q,ct:w,mat:Object.values(K.mat).reduce((a,b)=>a+b,0),diet:g.kills,quai:Math.round(K.quai)});K.min=1}
   if(e.k==='down')T(ee[e.type]?K.mat:K.matct,e.type,1);tay||__td.cb.ghi(g,e);if(e.k==='cmddead'||e.k==='swdeath')K.chih++}
  if(!tay&&i%15===0){const b=__td.cb.xet(g);b&&K.bao.push([g.wave,Math.round(g.time),b.k,b.n,b.con])}
  if(i%30===0){for(const m of g.mons)if(!m.den&&!K.sm.has(m.id)){K.sm.add(m.id);K.quai+=m.max||m.hp}for(const d of g.defs)if(!K.sd.has(d.id)){K.sd.add(d.id);T(d.rainK?K.bd:K.mua,d.type,1)}for(const w of g.works)if(!K.sd.has('w'+w.id)){K.sd.add('w'+w.id);T(K.xay,w.type,1);(K.wl||=new Map).set(w.id,w)}if(K.wl)for(const[a,w]of K.wl)w.hp<=0&&(K.wl.delete(a),T(K.matct,w.type,1));const b=g.bases[0],h=b.hp/b.max;h<K.min&&(K.min=h)}
  return r};
 const Q=window.__Q=[];let P=g;
 if(tay){const day=(o)=>Q.push(o);const I={
   drop:(t,x,z)=>{const y=g.canDrop(t)||(t.startsWith('titan')?'':g.dropWhy(t,x,z));return y||(day({k:'drop',t,x,z}),'')},tyMake:(t)=>{const y=g.tyWhy(t);return y||(day({k:'drop',t}),'')},
   build:(t,x,z)=>{const y=g.canBuild(t)||g.spot(t,x,z);return y||(day({k:'build',t,x,z}),'')},tgBuild:(a,b,c,d)=>{const p=g.tgPlan(a,b,c,d);return p.n?(day({k:'tuong',a,b,c,d}),''):p.why||'x'},
   order:(I,x,z)=>{day({k:'order',ids:[...I],x,z})},strikeAt:(x,z)=>(day({k:'F',x,z}),!0),steelRain:(x,z)=>(day({k:'F',x,z}),''),tiaBan:(x,z)=>(day({k:'F',x,z}),''),carpetAt:(a,b)=>(day({k:'tham',a,b}),!0),
   upgrade:(u)=>(day({k:'nang',u}),''),research:(r)=>(day({k:'thang',f:'research',a:[r]}),''),smSan:(I,n)=>(day({k:'san',ids:[...I]}),{}),sqVao:(I,id)=>(day({k:'vao',id:[...I][0],to:id}),{}),cardPick:(c)=>(day({k:'the',c}),''),lcCall:(id)=>(day({k:'thang',f:'lcCall',a:[id]}),'')};
  P=new Proxy(g,{get:(t,p)=>{if(I[p])return I[p];const v=t[p];return typeof v==='function'?v.bind(t):v},set:(t,p,v)=>(t[p]=v,!0)})}
 window.__B=__BTT(P,0,-1);
 /* máy thử không có card đồ họa: chỉ vẽ thật khi chụp ảnh; chọn quân và ngắm chỗ tính bằng phép chiếu nên không cần khung hình */
 const v=__td.view,rd=v.renderer.render;window.__ve=(b)=>{v.renderer.render=b?rd:()=>{};return 1};return 1}"""
CHAY=r"""([giay,tay])=>{const g=__G,K=__K,t0=performance.now();const n=Math.round(giay*30);let i=0;for(;i<n&&g.state==='play';i++){tay?__td.step(1):(g.step(1/30),g.events.length=0,(window.__i=(window.__i||0)+1)%60===0&&__B.act());if(performance.now()-t0>20000)break}
 if(tay&&g.state==='play'){__Q.length=0;__B.act()}const b=g.bases[0];return {st:g.state,w:g.wave,t:Math.round(g.time),q:g.mons.filter(m=>m.hp>0&&!m.den).length,cho:g.armyCount(),nha:+(b.hp/b.max).toFixed(2),Q:tay?__Q.slice():[],ton:g.res.map(Math.round)}}"""
KET=r"""()=>{const K=__K,g=__G,S=__B.S;return {hang:K.hang,bao:K.bao,st:K.st,sch:K.sch,hch:K.hch,mua:K.mua,mat:K.mat,matct:K.matct,xay:K.xay,bd:K.bd,chih:K.chih,quai:Math.round(K.quai),F:S.F||0,the:S.the||0,nc:S.nc||0,nang:S.nang||0,titan:S.titan||0,t:Math.round(g.time),w:g.wave,tt:g.state,kills:g.kills,lost:g.lost,con:g.mons.filter(m=>m.hp>0&&!m.den).length,quan:g.defs.reduce((a,d)=>(d.hp>0&&(a[d.type]=(a[d.type]||0)+1),a),{}),nha:g.bases[0].hp/g.bases[0].max}}"""
class Tay:
    """đôi tay: đổi một ý định thành cú bấm thật; đếm bấm trúng, bấm trượt, gọi thẳng"""
    def __init__(s,pg): s.pg=pg; s.dem={}; s.truot={}; s.lenh={}; s.thang={}; s.vd=[]
    def J(s,f,*a): return s.pg.evaluate(f,*a)
    def ui(s): s.J("()=>{__td.frame(1/60);__td.updateUI();return 1}")
    def chup(s,ten):
        s.J("()=>{__ve(1);__td.frame(1/60);__td.view.cx+=.5;__td.frame(1/60);__td.updateUI();__td.drawMini();return 1}"); s.pg.screenshot(path=ten,type='jpeg',quality=82); s.J("()=>__ve(0)")
    def cong(s,k,ok,vi=''):
        o=s.dem if ok else s.truot; o[k]=o.get(k,0)+1
        if not ok and sum(1 for a in s.vd if a[0]==k)<8: s.vd.append([k,vi])
    def bao(s): return str(s.J("()=>[...document.querySelectorAll('#toast,.toast')].map(e=>e.textContent).join(' | ')"))[:90]
    def cam(s,x,z,k=7): s.J("([x,z,k])=>{H.cam(x,z,k);__td.frame(1/60);return 1}",[x,z,k])
    def man(s,x,z,h=.3): return s.J("([x,z,h])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z)+h,z)}",[x,z,h])
    def bo(s):
        for _ in range(3):
            if not s.J("()=>!!(__td.mode||__td.sel.size||document.querySelector('#bar').classList.contains('open'))"): return
            s.pg.keyboard.press('Escape')
    def bang(s,p,nut):
        s.mo=0
        if s.pg.locator(nut).count()==0: return False
        for _ in range(3):
            if s.pg.locator(nut).is_visible(): break
            s.pg.click(f'#rtTools [data-p="{p}"]',timeout=4000); s.pg.wait_for_timeout(60)
        else:
            if not s.pg.locator(nut).is_visible():
                if len(s.vd)<40: s.vd.append(['bảng '+p,nut+' '+str(s.J("(n)=>{const e=document.querySelector(n),b=document.querySelector('#bar');return [b&&b.className,e&&e.className,e&&e.hidden,e&&getComputedStyle(e).display,e&&e.parentElement.id+'.'+e.parentElement.className,document.querySelector('#cards').hidden]}",nut))])
                return False
        if s.pg.locator(nut).is_disabled() or 'off' in (s.pg.locator(nut).get_attribute('class') or '').split(): s.mo=1; return False
        try: s.pg.click(nut,timeout=3000); return True
        except Exception as e: s.vd.append([nut,str(e)[:300]]); return False
    def lam(s,q):
        k=q['k']; J=s.J
        try:
            if k=='drop':
                a=J("()=>[__G.res.slice(),__G.pods.length,JSON.stringify(__G.works.map(w=>w.jobs&&w.jobs.length))]"); s.ui()
                if not s.bang('quan','#d_'+q['t']): return s.cong('thả quân: thẻ mờ vì chưa đủ quặng hoặc chỗ' if s.mo else 'thả quân',False,q['t'])
                if 'x' in q: s.cam(q['x'],q['z']); p=s.man(q['x'],q['z']); s.pg.mouse.move(*p); s.pg.mouse.click(*p)
                b=J("()=>[__G.res.slice(),__G.pods.length,JSON.stringify(__G.works.map(w=>w.jobs&&w.jobs.length))]"); s.cong('thả quân' if 'x' in q else 'lắp Titan',a!=b,q['t']+' '+str(J("()=>document.querySelector('#toast,.toast')?.textContent||''"))[:80]); s.bo()
            elif k=='build':
                a=J("()=>__G.works.length+__G.pods.length+(__G.falls?__G.falls.length:0)"); r=J("()=>__G.res[0]"); s.ui()
                if not s.bang('xay','#w_'+q['t']): return s.cong('xây: thẻ mờ vì chưa đủ quặng' if s.mo else 'xây',False,q['t'])
                s.cam(q['x'],q['z']); p=s.man(q['x'],q['z']); ok=False
                # như người chơi: chỗ đó đỏ thì nhích chuột sang bên rồi bấm lại
                for dx,dy in ((0,0),(26,0),(-26,0),(0,22),(0,-22),(52,18),(-52,-18),(60,-40),(-60,40)):
                    s.pg.mouse.move(p[0]+dx,p[1]+dy); s.pg.mouse.click(p[0]+dx,p[1]+dy); ok=J("()=>__G.res[0]")<r-5
                    if ok: break
                    vi=s.bao()
                s.cong('xây',ok,q['t']+('' if ok else ' '+vi)); s.bo()
            elif k=='tuong':
                a=J("()=>__G.tg.length"); s.ui()
                if not s.bang('xay','#w_tuong'): return s.cong('xây tường',False,'không thấy thẻ')
                s.cam((q['a']+q['c'])/2,(q['b']+q['d'])/2,5); p=s.man(q['a'],q['b']); e=s.man(q['c'],q['d']); s.pg.mouse.move(*p); s.pg.mouse.down(); s.pg.mouse.move((p[0]+e[0])/2,(p[1]+e[1])/2); s.pg.mouse.move(*e); s.pg.mouse.up(); s.cong('xây tường',J("()=>__G.tg.length")>a); s.bo()
            elif k=='F':
                a=J("()=>[__G.strike.charges,__G.rainCd||0,__G.tiaCd||0]"); s.bo(); s.pg.keyboard.press('f'); s.cam(q['x'],q['z']); p=s.man(q['x'],q['z']); s.pg.mouse.move(*p); s.pg.mouse.click(*p); b=J("()=>[__G.strike.charges,__G.rainCd||0,__G.tiaCd||0]"); s.cong('chiêu F',a!=b,str([a,b]))
                if a!=b and ANH: s.J("()=>{for(let i=0;i<75;i++)__td.step(1);return 1}"); s.chup(f"{ANH}/{CMD}_F{s.dem.get('chiêu F')}.jpg")
                s.bo()
            elif k=='tham': a=J("()=>__G.carpet.charges"); s.bo(); s.pg.keyboard.press('Shift+KeyF'); s.ui(); ok=J("()=>__G.carpet.charges")<a; s.cong('rải thảm',ok); s.bo()
            elif k=='nang': a=J("()=>__G.res[0]"); s.ui(); ok=s.bang('cap','#u_'+q['u']); s.cong('nâng cấp: thẻ mờ vì chưa đủ quặng' if s.mo else 'nâng cấp',ok and J("()=>__G.res[0]")<a,q['u']+' '+s.bao()); s.bo()
            elif k=='order':
                s.bo(); L=J("""([I,x,z])=>{const S=new Set(I),V=new Map();for(const d of __G.defs)if(S.has(d.id)&&d.hp>0){const n=d.sq?'t'+d.sq:d.id;V.has(n)||V.set(n,[]);V.get(n).push(d)}return [...V.values()].map(a=>{const c=a[a.length>>1];return [c.id,c.x,c.z,a.length]}).sort((p,q)=>q[3]-p[3]).slice(0,4)}""",[q['ids'],q['x'],q['z']])
                if not L: return
                s.cam(L[0][1],L[0][2]); n=0
                for i,(id,x,z,m) in enumerate(L):
                    p=J("(i)=>H.scr(i)",id)
                    if not(60<p[0]<W0-60 and 70<p[1]<H0-150): continue
                    if n: s.pg.keyboard.down('Shift')
                    s.pg.mouse.click(*p); s.pg.keyboard.up('Shift') if n else None; n+=1
                if J("()=>__td.sel.size")==0: return s.cong('điều quân',False,'chọn trượt')
                o=J("()=>__G.rts?__G.rts.seq:0"); s.cam(q['x'],q['z']); p=s.man(q['x'],q['z']); s.pg.mouse.click(p[0],p[1],button='right'); kk=J("()=>{const o=__G.rts&&__G.rts.ord;return o&&o.length?o[o.length-1].k:''}"); s.lenh[kk]=s.lenh.get(kk,0)+1; s.cong('điều quân',J("()=>__G.rts?__G.rts.seq:0")>o,'lệnh không vào'); s.bo()
            elif k=='san':
                s.bo(); L=J("(I)=>I.filter(i=>H.d(i)&&!H.d(i).fall)",q['ids'])
                if not L: return
                p=J("(i)=>{const d=H.d(i);H.cam(d.x,d.z,8);__td.frame(1/60);return H.scr(i)}",L[0]); s.pg.mouse.click(*p); s.pg.keyboard.press('Shift+Slash'); s.cong('Săn chỉ huy',J("(i)=>!!(H.d(i)&&H.d(i).san)",L[0])); s.bo()
            elif k=='vao':
                s.bo(); p=J("(i)=>{const d=H.d(i);if(!d)return null;H.cam(d.x,d.z,10);__td.frame(1/60);return H.scr(i)}",q['id'])
                if not p: return
                s.pg.mouse.click(*p); s.ui(); t=s.pg.locator('[data-c=vao]')
                if t.count()!=1: s.cong('sĩ quan vào tổ',False,'không thấy nút Vào tổ'); return s.bo()
                t.click(); p=J("(i)=>{const d=H.d(i);if(!d)return null;H.cam(d.x,d.z,10);__td.frame(1/60);return H.scr(i)}",q['to']); p and s.pg.mouse.click(*p); s.cong('sĩ quan vào tổ',J("(i)=>!!(H.d(i)&&H.d(i).sq)",q['id'])); s.bo()
            elif k=='the':
                s.ui()
                if s.pg.locator('#cards').is_hidden():
                    if s.pg.locator('#cardBtn').is_visible(): s.bo(); s.pg.click('#cardBtn',timeout=3000)
                s.pg.wait_for_timeout(600); b=s.pg.locator(f'#cards [data-id="{q["c"]}"]'); b.click(timeout=3000) if b.count() else None; s.cong('chọn thẻ',J("()=>!(__G.card&&__G.card.ask)"))
            else: J("(q)=>{__G[q.f](...q.a);return 1}",q); s.thang[q['f']]=s.thang.get(q['f'],0)+1
        except Exception as e:
            s.cong(k,False,str(e)[:110]); s.pg.keyboard.up('Shift')
            try: s.bo()
            except Exception: pass
W0,H0=1533,709
with sync_playwright() as p:
    t0=time.time(); tay=KIEU=='tay'; br=p.chromium.launch(**C.CO); pg=br.new_page(viewport={'width':W0,'height':H0} if tay else {'width':320,'height':200}); pg.set_default_timeout(300000); loi=[]; pg.on('pageerror',lambda e:loi.append(str(e)[:200]+' @ '+(e.stack or '')[:300])); pg.on('console',lambda m:m.type=='error' and loi.append('console: '+m.text[:200]))
    pg.goto('file://'+C.BAN+'/kiem_thu.html?an',wait_until='commit'); pg.wait_for_function('window.__td!==undefined && window.__sanSang',timeout=600000); pg.mouse.click(160,100); pg.wait_for_timeout(300)
    pg.evaluate(C.HJS); pg.evaluate("()=>{localStorage.setItem('tdtt_rtsbiet','1');localStorage.setItem('tdtt_bocuc','rts');document.getElementById('rtHello')?.remove();return 1}"); pg.add_script_tag(path=str(C.GOC/'tools/kiem_thu/bot_tuong.js')); pg.evaluate("async(b)=>{await __td.am.tai(b);return 1}",BD)
    if tay:
        pg.click('#goChal'); pg.wait_for_timeout(500); pg.click(f'#cmdPick .cmd-card[data-k={CMD}]'); pg.evaluate("(b)=>{__td.am.chon(b);return 1}",BD); pg.click(f'#modes [data-n="{W}"]'); pg.click(f'#diff [data-k="{KHO}"]'); pg.evaluate("()=>{const v=__td.view;v.resize(innerWidth,innerHeight,.4);return 1}"); pg.click('#play'); pg.wait_for_function("()=>!document.querySelector('#hud').hidden && __td.game && __td.game.state==='play'",timeout=300000); pg.wait_for_timeout(1500); pg.evaluate("()=>{__td.setManual(true);return 1}")
    else: pg.evaluate("([d,b,k,c,h])=>{__td.setManual(true);__td.start(d,b);const g=__td.game;g.cmd=c;g.diff=k;g.seed=h;return 1}",[W,BD,KHO,CMD,HAT])
    print('vào trận',pg.evaluate("()=>[__td.game.cmd,__td.game.diff,__td.game.data.id||__td.game.map.id,__td.game.seed]"),round(time.time()-t0),flush=True); pg.evaluate(DO,tay); tay and pg.evaluate('()=>__ve(0)'); T=Tay(pg); wc=-1; k=None; r={'q':0}; bp=0
    while True:
        r=pg.evaluate(CHAY,[(4 if r['q'] else 7) if tay else 30,tay])
        if tay and r['st']=='play':
            L=r['Q']; uu={'F':0,'the':1,'tham':2,'drop':3,'build':4,'tuong':5,'vao':6,'san':7,'nang':8,'thang':9,'order':10}; L.sort(key=lambda q:uu[q['k']]); n=0
            for q in L:
                if q['k']=='order':
                    n+=1
                    if n>5: continue
                T.lam(q)
        bp+=1
        if tay and bp%15==0: print('     ',r['t'],'giây trận ·',r['q'],'quái ·',r['cho'],'quân ·',round(time.time()-t0),'giây thật',flush=True)
        if r['w']!=wc:
            wc=r['w']; print('  ',{a:b for a,b in r.items() if a!='Q'},round(time.time()-t0),T.dem,T.truot,flush=True)
            if tay and ANH: pg.evaluate("()=>{const b=__G.bases[0];H.cam(b.x+50,b.z,4.2);return 1}"); T.chup(f'{ANH}/{CMD}_dot{wc:02d}.jpg')
            k=pg.evaluate(KET); json.dump({'kieu':KIEU,'cmd':CMD,'bd':BD,'hat':HAT,'kho':KHO,'max':W,'bam':T.dem,'truot':T.truot,'thang':T.thang,'lenh':T.lenh,'vd':T.vd,'loi':loi[:6],**k},open(LUU,'w'),ensure_ascii=False)
        if r['st']!='play' or time.time()-t0>HAN: break
    k=pg.evaluate(KET); json.dump({'kieu':KIEU,'cmd':CMD,'bd':BD,'hat':HAT,'kho':KHO,'max':W,'giay':round(time.time()-t0),'bam':T.dem,'truot':T.truot,'thang':T.thang,'lenh':T.lenh,'vd':T.vd,'loi':loi[:6],**k},open(LUU,'w'),ensure_ascii=False)
    if tay and ANH: pg.evaluate("()=>{__ve(1);__td.setManual(false);return 1}"); pg.wait_for_timeout(4000); pg.screenshot(path=f'{ANH}/{CMD}_ket.jpg',type='jpeg',quality=85)
    print('KẾT',KIEU,CMD,BD,k['tt'],'đợt',k['w'],'giây trận',k['t'],'diệt',k['kills'],'mất',k['lost'],'căn cứ',round(k['nha'],2),'F',k['F'],'bấm',T.dem,'trượt',T.truot,'thẳng',T.thang,'lỗi',loi[:3],round(time.time()-t0),flush=True); br.close()
