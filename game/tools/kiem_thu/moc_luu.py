"""Thử mốc lưu giữa màn chiến dịch (src/app/checkpoint.js).
Dùng: python3 -I moc_luu.py <phần> [màn: 1..12, cách nhau dấu phẩy]
  so    mỗi màn: thả đủ loại quân, công trình, quái, dựng tường, nổ hố, chạy một lúc rồi chụp mốc; mở lại và chạy tiếp cả hai bản cùng số giây,
        so từng con số của hai trận (phải trùng tuyệt đối). Chạy qua cùng phép chép mà IndexedDB dùng (structuredClone).
  trang chơi bằng giao diện: tới mốc thật của màn, TẢI LẠI TRANG, bấm thẻ màn, Chơi tiếp từ mốc, thua, chơi lại từ mốc, thắng, mốc biến mất, thưởng không trả hai lần.
  hong  (thêm chữ kho ở cuối để thử riêng phần không có kho) kho hỏng, mốc của bản khác, trình duyệt không cho ghi: game vẫn vào được và báo đúng.
Biến BAN đổi thư mục game (mặc định là kho này)."""
import sys, json, time, os, pathlib, tempfile
from playwright.sync_api import sync_playwright
HIEN=pathlib.Path(__file__).resolve().parent; BAN=os.environ.get('BAN',str(HIEN.parents[1]))
phan=sys.argv[1] if len(sys.argv)>1 else 'so'; man=[int(x)-1 for x in (sys.argv[2] if len(sys.argv)>2 else '1,2,3,4,5,6,7,8,9,10,11,12').split(',')]
CO=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']; loi=[]; hong=0
def dat(ok,ten,them=''):
    global hong
    hong+=not ok; print(('ĐẠT  ' if ok else 'HỎNG ')+ten+(' · '+str(them) if them!='' else ''),flush=True)
def mo(pg):
    pg.goto('file://'+BAN+'/kiem_thu.html?an',wait_until='commit'); pg.wait_for_function('window.__td!==undefined',timeout=600000); pg.mouse.click(600,300)
def nghe(pg):
    pg.on('pageerror',lambda e:loi.append(str(e)+' | '+(e.stack or '')[:600])); pg.on('console',lambda m:m.type=='error' and loi.append('console: '+m.text[:300]))
def danh_sach(pg,i):
    pg.evaluate("()=>{const p=JSON.parse(localStorage.getItem('tdtt_camp')||'{}');p.all=1;localStorage.setItem('tdtt_camp',JSON.stringify(p));const s=document.querySelector('#goCamp');document.querySelector('#stCamp').hidden&&s.click();return 1}"); pg.wait_for_timeout(200)
    pg.evaluate("(c)=>{document.querySelector('#campTabs [data-ch=\"'+c+'\"]').click();return 1}",2 if i>5 else 1); pg.wait_for_timeout(150)
def the(pg,i): return pg.evaluate("(i)=>document.querySelector('#campGrid [data-i=\"'+i+'\"] em').textContent",i)
def vao(pg,i,tuong='infantry'):
    danh_sach(pg,i); pg.evaluate("(i)=>{document.querySelector('#campGrid [data-i=\"'+i+'\"]').click();return 1}",i); pg.wait_for_timeout(200)
    pg.evaluate("(k)=>{let q=document.querySelector('#campCmd');if(!q.hidden){q.querySelector('[data-a=new]')?.click();q.querySelector('[data-k='+k+']')?.click()}return 1}",tuong)
    pg.wait_for_function("(i)=>__td.game.camp&&__td.game.camp.mi===i&&document.querySelector('#start').hidden",arg=i,timeout=240000); pg.wait_for_timeout(500)
    for _ in range(4):
        if pg.evaluate("()=>__td.game.camp.phase")!='intro': break
        pg.evaluate("()=>{const b=document.querySelector('#campDlg .skip');b&&!b.hidden?b.click():document.querySelector('#campDlg .next.main,#campDlg .cs-card .next')?.click();return 1}"); pg.wait_for_timeout(500)
SO=r"""(A)=>{const g=__td.game,C=g.camp,M=__td.tune.CAMP_DATA[C.mi],B=g.bases[0],dt=1/30,out={};
 const chay=(q,s)=>{for(let i=0;i<s*30;i++){q.step(dt);q.events.length=0}};
 g.rnd();
 /* vào giữa màn để đủ trạng thái của kịch bản */
 const toi=Math.min(M.waves.length,A.dot);C.wi=toi-2;C.phase='wave';g.campNext();
 g.res=[9e4,9e4,9e4];
 /* đủ mọi loại */
 let n=0;for(const t of __td.bang.nang)n+=0;
 const quanh=(r,k,m)=>[B.x+Math.cos(k/m*6.283)*r,B.z+Math.sin(k/m*6.283)*r];
 const quan=Object.keys(__td.bang.ee).filter(t=>t!=='sm');quan.forEach((t,k)=>{const [x,z]=quanh(70,k,quan.length);try{g.spawnDef(t,x,z)}catch(e){(out.boQua=out.boQua||[]).push(t+': '+e.message)}});
 const nha=Object.keys(__td.bang.oe);let xay=0;nha.forEach((t,k)=>{for(let r=60;r<200;r+=9)for(let a=0;a<12;a++){const [x,z]=quanh(r,a+k*.37,12);if(!g.build(t,x,z)){xay++;return}}});
 const quai=Object.keys(__td.bang.Nt).filter(t=>t!=='o_quai');quai.forEach((t,k)=>{const [x,z]=quanh(120,k,quai.length),p=g.map.nearestOk(x,z,2,60)||[x,z];try{const m=g.spawnMon(t,p[0],p[1]);if(m){m.hp=m.max=m.last=m.max*40;C.mons.push(m)}}catch(e){(out.boQua=out.boQua||[]).push(t+': '+e.message)}});
 g.strike.charges=3;g.strikeAt(B.x+110,B.z+20);g.steelRain&&g.steelRain(B.x+60,B.z+40);
 g.terrain.crater(B.x+90,B.z+50,9);g.map.crush(B.x+100,B.z-50,14);
 chay(g,A.truoc);
 /* như lúc chơi: đợi con đang gồng chiêu nổ xong */
 for(let i=0;i<360&&g.mons.some(m=>m.cast&&m.hp>0);i++)chay(g,1/30);
 out.dot=toi;out.xay=xay;out.nhaTong=nha.length;out.tuong=(g.walls||[]).length;
 /* chụp */
 let t=performance.now();const rec=__td.moc.chup(g,'thử');out.msChup=Math.round(performance.now()-t);out.bad=rec.bad;
 t=performance.now();const kho=structuredClone(rec);out.msChep=Math.round(performance.now()-t);
 /* cỡ dữ liệu */
 {const s=new Set();let b=0,o=0;const f=(v)=>{if(v===null||typeof v!=='object'||s.has(v))return;s.add(v);o++;if(ArrayBuffer.isView(v)){b+=v.byteLength;return}if(v instanceof Map){for(const [k,w] of v){f(k);f(w)}return}if(v instanceof Set){for(const w of v)f(w);return}for(const k of Object.keys(v))f(v[k])};f(rec);out.khoi=o;out.MB=+(b/1e6).toFixed(1)}
 /* sau mốc: trận gốc dựng thêm tường và hố, bản mở lại không được dính */
 t=performance.now();const h=__td.moc.mo(kho);out.msMo=Math.round(performance.now()-t);
 const khac=(P,Q)=>{const memo=new Map(),r=[];const f=(a,b,p)=>{if(r.length>=12)return;if(Object.is(a,b))return;if(a===null||b===null||typeof a!=='object'||typeof b!=='object'){r.push(p+': '+String(a).slice(0,40)+' | '+String(b).slice(0,40));return}
   if(memo.get(a)===b)return;memo.set(a,b);if(ArrayBuffer.isView(a)){if(a.length!==b.length){r.push(p+' dài khác');return}let k=0,i0=-1;for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i])){k++;i0<0&&(i0=i)}k&&r.push(p+`[${i0}] lệch ${k} ô: ${a[i0]} | ${b[i0]}`);return}
   if(a instanceof Map){if(a.size!==b.size){r.push(p+' cỡ '+a.size+' | '+b.size);return}const x=[...a],y=[...b];x.forEach((e,i)=>{f(e[0],y[i][0],p+'.khóa'+i);f(e[1],y[i][1],p+'.'+(typeof e[0]==='object'?i:e[0]))});return}
   if(a instanceof Set){const x=[...a],y=[...b];if(x.length!==y.length){r.push(p+' cỡ '+x.length+' | '+y.length);return}x.forEach((e,i)=>f(e,y[i],p+'#'+i));return}
   const K=new Set([...Object.keys(a),...Object.keys(b)]);for(const k of K)k in a?k in b?f(a[k],b[k],p+'.'+k):r.push(p+'.'+k+' thiếu ở bản mở lại'):r.push(p+'.'+k+' thừa ở bản mở lại')};f(P,Q,'');return r};
 out.gong=g.mons.filter(m=>m.cast).length;
 const goi=(q)=>{const r=__td.moc.chup(q,'so');delete r.at;delete r.g.rainWC;return r};
 out.ngay=khac(goi(g),goi(h));
 /* bản đồ: ô đi được và giá đi phải trùng */
 const bd=(q)=>({l:q.map.grids,c:q.map.coarse,p:q.map.coarseCost,h:q.terrain.h,b:q.terrain.base,v:q.map.blocked||0});out.banDo=khac(bd(g),bd(h));
 g.mhash.build(g.mons);g.dhash.build(g.defs);h.mhash.build(h.mons);h.dhash.build(h.defs);
 /* lời nhắc đã nghe thì lưu vào tiến trình người chơi, không thuộc trận: trả lại như trước khi chạy bản thứ hai */
 const nho=localStorage.getItem('tdtt_camp');chay(g,A.sau);localStorage.setItem('tdtt_camp',nho);chay(h,A.sau);out.sauLech=khac(goi(g),goi(h));out.banDoSau=khac(bd(g),bd(h));
 out.con=[g.defs.length,g.mons.length,h.defs.length,h.mons.length,+g.time.toFixed(1),+h.time.toFixed(1)];
 return out}"""
def phan_so(p):
    br=p.chromium.launch(args=CO); pg=br.new_page(viewport={'width':900,'height':560}); nghe(pg); mo(pg)
    pg.wait_for_function("()=>__td.titan.model&&__td.titan36.model",timeout=240000)
    for i in man:
        t0=time.time(); vao(pg,i); pg.evaluate("()=>{__td.setManual(true);return 1}")
        r=pg.evaluate(SO,{'dot':[5,5,6,7,9,13,5,5,6,7,9,13][i],'truoc':10,'sau':10})
        dat(r['bad']==0 and not r['ngay'] and not r['banDo'] and not r['sauLech'] and not r['banDoSau'],f'màn {i+1}, đợt {r["dot"]}',f'{r["khoi"]} khối, {r["MB"]} MB · chụp {r["msChup"]} ms, chép {r["msChep"]} ms, mở {r["msMo"]} ms · quân, quái {r["con"]} · tường {r["tuong"]} · xây {r["xay"]}/{r["nhaTong"]} · còn gồng {r["gong"]} · {time.time()-t0:.0f}s')
        for k in ('boQua','ngay','banDo','sauLech','banDoSau'):
            if r.get(k): print('    ',k,json.dumps(r[k],ensure_ascii=False)[:1500])
        pg.evaluate("()=>{__td.setManual(false);document.querySelector('#quit').click();return 1}"); pg.wait_for_timeout(200)
    br.close()
TOM="""()=>{const g=__td.game,C=g.camp;let b=0;const q=g.map.blocked;if(q)for(let i=0;i<q.length;i++)b+=q[i]>0;let h=0;for(const v of g.terrain.h)h+=v;let o=0;for(const v of g.map.grids[0])o+=v;
 return {man:C.id,dot:C.wi+1,pha:C.phase,quang:g.res.map(v=>+v.toFixed(3)),quan:g.defs.length,nha:g.works.length,quai:g.mons.length,ha:g.kills,gio:+g.time.toFixed(3),tuong:b,oDi:o,dat:+h.toFixed(2),tuongChiHuy:g.cmd}}"""
def anh(pg,ten):
    d=os.environ.get('RA'); d and (os.makedirs(d,exist_ok=True),pg.screenshot(path=f'{d}/{ten}.jpg',type='jpeg',quality=86,timeout=240000))
def toi_moc(pg,n):
    """hết đợt n bằng cách hạ quái của đợt, chờ mô phỏng tự xin lưu mốc rồi trả lại cho vòng lặp thật của game"""
    r=pg.evaluate("""(n)=>{__td.setManual(true);const g=__td.game,C=g.camp;C.wi=n-1;C.phase='wave';C.waveT=0;C.pend.length=0;
     for(let i=0;i<30*400&&!C.wantCp;i++){for(const m of C.mons)m.hp>0&&g.damage(m,m.max*50+1e6);if(i%90===0&&i>300&&C.phase==='wave'){C.phase='prep';C.wi=n-2;g.campNext&&0;C.wi=n-1;C.phase='wave';window.__ep=1;C.latch=!0}g.step(1/30)}
     return {xin:C.wantCp,pha:C.phase,wi:C.wi+1}}""",n)
    return r
def cho_luu(pg):
    pg.evaluate("()=>{window.__ln='';__td.setManual(false);return 1}")
    pg.wait_for_function("()=>/Đã lưu mốc/.test(document.querySelector('#toast').textContent)",timeout=60000)
    t=pg.evaluate("()=>{__td.setManual(true);return document.querySelector('#toast').textContent}"); return t
def thua(pg):
    pg.evaluate("()=>{__td.setManual(false);__td.game.hitBase(__td.game.bases[0],1e12);return 1}"); pg.wait_for_function("()=>{const d=document.querySelector('#campDlg');return d&&!d.hidden}",timeout=60000); bo_thoai(pg)
def bo_thoai(pg):
    for _ in range(30):
        if pg.evaluate("()=>!!document.querySelector('#campDlg .cs-sum')"): return
        pg.evaluate("()=>{const b=document.querySelector('#campDlg .skip');b&&!b.hidden?b.click():document.querySelector('#campDlg .next')?.click();return 1}"); pg.wait_for_timeout(300)
def bam_moc(pg):
    pg.evaluate("()=>{__td.setManual(true);window.__cu=__td.game;document.querySelector('#campDlg [data-a=cp]').click();return 1}"); pg.wait_for_function("()=>__td.game!==window.__cu",timeout=60000); pg.wait_for_timeout(300)
def giong(a,b,bo=()): return {k:[a[k],b[k]] for k in a if k not in bo and a[k]!=b[k]}
def phan_trang(p):
    br=p.chromium.launch(args=CO); cx=br.new_context(viewport={'width':1366,'height':768}); pg=cx.new_page(); nghe(pg); mo(pg)
    for i in man:
        t0=time.time(); vao(pg,i,'artillery'); cp=pg.evaluate("(i)=>__td.tune.CAMP_S[__td.tune.CAMP_DATA[i].id].cpAfter[0]",i); r=toi_moc(pg,cp)
        dat(r['xin']==cp,f'màn {i+1}: hết đợt {cp} thì mô phỏng xin lưu mốc',r); bao=cho_luu(pg); S0=pg.evaluate("()=>window.__s0||0") ; print('    báo:',bao)
        # chụp trạng thái đúng lúc lưu: đọc lại từ kho, mở thử ngoài giao diện
        pg.wait_for_timeout(200)
        S0=pg.evaluate("""async()=>{const id=__td.game.camp.id,db=await new Promise((k,l)=>{const q=indexedDB.open('tdtt');q.onsuccess=()=>k(q.result);q.onerror=()=>l(q.error)}),rec=await new Promise((k,l)=>{const q=db.transaction('moc').objectStore('moc').get(id);q.onsuccess=()=>k(q.result);q.onerror=()=>l(q.error)});db.close();const G=rec.g;
          return {man:G.camp.id,dot:G.camp.wi+1,pha:G.camp.phase,quang:G.res.map(v=>+v.toFixed(3)),quan:G.defs.length,nha:G.works.length,quai:G.mons.length,ha:G.kills,gio:+G.time.toFixed(3)}}""")
        # sau mốc: dựng tường, nổ hố, nghiền đá, mất quân rồi thua
        o0=pg.evaluate(TOM)
        w=pg.evaluate("""()=>{const g=__td.game,b=g.bases[0];g.raiseWall(b.x+70,b.z,0,40,30);g.raiseWall(b.x+90,b.z+30,1,40,30);g.terrain.crater(b.x+60,b.z+40,9);g.defs.length&&(g.defs[0].hp=0);g.step(1/30);return g.walls.length}"""); o1=pg.evaluate(TOM)
        dat(w>0 and o1['tuong']>o0['tuong'],'    sau mốc có thêm tường và hố',f"{w} đoạn tường, ô bị chặn {o0['tuong']} → {o1['tuong']}, tổng cao mặt đất {o0['dat']} → {o1['dat']}")
        thua(pg); anh(pg,f'm{i+1:02d}_thua'); bam_moc(pg); a=pg.evaluate(TOM); d=giong(S0,a); dat(not d,'    thua rồi chơi lại từ mốc: đúng trạng thái lúc lưu',d or {k:a[k] for k in ('dot','pha','quang','quan','nha')})
        dat(a['tuong']==o0['tuong'] and a['dat']==o0['dat'] and a['oDi']==o0['oDi'],'    tường, hố sinh sau mốc không còn sót',f"ô bị chặn {a['tuong']}, mặt đất {a['dat']}, ô đi được {a['oDi']} (lúc lưu {o0['oDi']})")
        # tải lại trang
        pr0=pg.evaluate("()=>localStorage.getItem('tdtt_camp')"); mo(pg); dat(pg.evaluate("()=>localStorage.getItem('tdtt_camp')")==pr0,'    tải lại trang: tiến trình chiến dịch còn nguyên')
        pg.wait_for_timeout(400); chu=pg.evaluate("()=>document.querySelector('#campCount').textContent"); danh_sach(pg,i); t=the(pg,i); dat('Chơi tiếp từ mốc' in t,'    thẻ màn mời chơi tiếp',t+' | nút Chiến dịch: '+chu); anh(pg,f'm{i+1:02d}_the_man')
        pg.click(f'#campGrid [data-i="{i}"]'); pg.wait_for_timeout(250); hoi=pg.evaluate("()=>document.querySelector('#campCmd').innerText.replace(/\\n+/g,' / ')"); dat('Chơi lại từ đầu' in hoi,'    bảng hỏi',hoi); anh(pg,f'm{i+1:02d}_hoi')
        pg.evaluate("()=>{__td.setManual(true);return 1}"); pg.click('#campCmd [data-a=cp]'); pg.wait_for_function("(i)=>__td.game.camp&&__td.game.camp.mi===i",arg=i,timeout=240000); pg.wait_for_timeout(400)
        b=pg.evaluate(TOM); d=giong(a,b); dat(not d,'    mở lại sau khi tải trang: trùng mọi con số',d or {k:b[k] for k in ('dot','quang','quan','gio','tuongChiHuy')})
        # chơi tiếp bằng vòng lặp thật
        pg.evaluate("()=>{__td.setManual(false);return 1}"); pg.wait_for_timeout(3500); c=pg.evaluate(TOM); f=pg.evaluate("()=>({f:document.querySelector('#strike').textContent.trim(),muc:document.querySelector('#campObj').innerText.replace(/\\n+/g,' / ').slice(0,120),an:document.querySelector('#start').hidden,trang:__td.game.state})")
        dat(c['gio']>b['gio'] and f['an'] and f['trang']=='play' and f['muc'],'    chạy tiếp bằng vòng lặp thật',f"{b['gio']} → {c['gio']} giây · ô F: {f['f']} · {f['muc']}"); anh(pg,f'm{i+1:02d}_choi_tiep')
        # thắng: mốc biến mất, tiến trình ghi đúng một lần
        pg.evaluate("()=>{__td.game.state='won';__td.game.events.push({k:'won'});return 1}"); pg.wait_for_function("()=>{const d=document.querySelector('#campDlg');return d&&!d.hidden}",timeout=60000); bo_thoai(pg)
        q=pg.evaluate("()=>({moc:!!document.querySelector('#campDlg [data-a=cp]'),won:JSON.parse(localStorage.getItem('tdtt_camp')).won})"); pg.evaluate("()=>document.querySelector('#campDlg [data-a=home]').click()"); pg.wait_for_timeout(600); t=the(pg,i); dat(not q['moc'] and 'mốc' not in t and q['won'],'    thắng màn: hết mời mốc',f"{t} · {q['won']}")
        mo(pg); pg.wait_for_timeout(400); danh_sach(pg,i); t=the(pg,i); dat('Đã thắng' in t,'    tải lại sau khi thắng: mốc đã xóa khỏi kho',f'{t} · {time.time()-t0:.0f}s')
    br.close()
def phan_hong(p):
    br=p.chromium.launch(args=CO); i=man[0]
    ghi="""async(o)=>{const db=await new Promise((k,l)=>{const q=indexedDB.open('tdtt',1);q.onupgradeneeded=()=>{for(const s of ['moc','ds'])q.result.objectStoreNames.contains(s)||q.result.createObjectStore(s)};q.onsuccess=()=>k(q.result);q.onerror=()=>l(q.error)});
      await new Promise((k,l)=>{const t=db.transaction(['moc','ds'],'readwrite');t.objectStore('moc').put(o.rec,o.ds.id);t.objectStore('ds').put(o.ds,o.ds.id);t.oncomplete=k;t.onerror=()=>l(t.error)});db.close();return 1}"""
    doc="""async()=>{const db=await new Promise((k,l)=>{const q=indexedDB.open('tdtt');q.onsuccess=()=>k(q.result);q.onerror=()=>l(q.error)});const r=await new Promise((k)=>{const q=db.transaction('moc').objectStore('moc').getAllKeys();q.onsuccess=()=>k(q.result)});db.close();return r}"""
    cp=[4,5,4,5,5,5,4,3,4,5,5,5][i]
    if len(sys.argv)>3 and sys.argv[3]=='kho': return khong_kho(br,i,cp)
    cx=br.new_context(viewport={'width':1366,'height':768}); pg=cx.new_page(); nghe(pg); mo(pg); id_=pg.evaluate("(i)=>__td.tune.CAMP_DATA[i].id",i)
    # 1. mốc của bản khác
    pg.evaluate(ghi,{'rec':{'ver':0,'id':id_},'ds':{'ver':0,'id':id_,'mi':i,'label':'cũ','at':1}}); mo(pg); pg.wait_for_timeout(400); danh_sach(pg,i); t=the(pg,i)
    dat('mốc' not in t and id_ in pg.evaluate(doc),'mốc của bản khác: không mời mở, không tự xóa',t)
    # 2. mốc rách
    pg.evaluate(ghi,{'rec':{'ver':1,'id':id_,'mi':i,'cmd':'infantry','label':'rách','log':[],'g':{'camp':{'cp0':{'seed':5,'log':0}},'defs':[{'~k':['Nt','khong_co']}]}},'ds':{'ver':1,'id':id_,'mi':i,'label':'rách','at':1}}); mo(pg); pg.wait_for_timeout(400); danh_sach(pg,i)
    pg.click(f'#campGrid [data-i="{i}"]'); pg.wait_for_timeout(250); pg.click('#campCmd [data-a=cp]'); pg.wait_for_function("()=>/Không mở được mốc/.test(document.querySelector('#campWait')?.textContent||'')",timeout=60000)
    r=pg.evaluate("()=>({start:document.querySelector('#start').hidden,camp:document.querySelector('#stCamp').hidden,hud:document.querySelector('#hud').hidden})"); dat(not r['start'] and not r['camp'] and r['hud'],'mốc rách: báo rõ và ở lại danh sách màn',pg.evaluate("()=>document.querySelector('#campWait').textContent"))
    vao(pg,i); dat(pg.evaluate("()=>__td.game.camp.phase")!='intro','    vẫn chơi lại từ đầu được')
    # 3. mốc mới ghi đè mốc rách
    toi_moc(pg,cp); b=cho_luu(pg); mo(pg); danh_sach(pg,i); t0=time.time()
    while 'sau đợt' not in the(pg,i) and time.time()-t0<10: pg.wait_for_timeout(100) # danh sách màn đọc kho không đồng bộ, máy bận thì thẻ hiện chậm
    t=the(pg,i); dat('sau đợt' in t,'    mốc mới thay được mốc rách',f'{b} → {t} · thẻ hiện sau {time.time()-t0:.1f} giây'); br.close()
def khong_kho(br,i,cp):
    """trình duyệt không cho dùng kho"""
    cx=br.new_context(viewport={'width':1366,'height':768}); cx.add_init_script("Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('bị chặn','SecurityError')}})"); pg=cx.new_page(); nghe(pg); mo(pg); vao(pg,i); toi_moc(pg,cp); b=cho_luu(pg)
    dat('đóng trang' in b,'không có kho: báo mốc chỉ giữ tới lúc đóng trang',b); thua(pg); bam_moc(pg); dat(pg.evaluate("()=>__td.game.state==='play'&&__td.game.camp.wi")>=cp-1,'    vẫn chơi lại từ mốc trong phiên này',pg.evaluate(TOM)); br.close()
with sync_playwright() as p:
    {'so':phan_so,'trang':phan_trang,'hong':phan_hong}[phan](p)
for e in loi[:8]: print('LỖI',e)
print('hỏng',hong,'· lỗi trang',len(loi)); sys.exit(1 if hong or loi else 0)
