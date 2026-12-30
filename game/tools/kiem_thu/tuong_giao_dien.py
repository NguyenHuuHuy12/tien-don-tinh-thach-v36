"""Tường phòng thủ và Lô Cốt (V45): thao tác chuột, phím, chạm thật trên trang, ở bố cục RTS và Cổ điển.
Dùng: tuong_giao_dien.py [rts|cu|cham]   (mặc định chạy phần rts; ANH=<thư mục> để lưu ảnh)"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
K=(sys.argv+['rts'])[1]
CANH=r"""async(kieu)=>{localStorage.setItem('tdtt_rtsbiet','1');document.getElementById('rtHello')?.remove();{const e=document.getElementById('bocuc');e.value=kieu==='rts'?'rts':'co_dien';e.onchange({target:e})}await __td.arena('V05',20);const g=__td.game;__td.setManual(true);window.TG={};
 const run=(n)=>{for(let i=0;i<n;i++){g.timeToWave=1e6;g.step(1/30);__td.game.events.length=0}};TG.run=run;run(200);for(const d of g.defs)d.hp=0;for(const m of g.mons)if(!m.den)m.hp=0;run(2);g.queue=[];g.pods=[];g.needSight=false;g.res=[9000,9000,9000];g.oreIn=()=>{};
 /* bãi đất trống rộng nhất gần căn cứ */
 const b=g.bases[0];let best=null;for(let z=20;z<g.map.H-20;z+=6)for(let x=20;x<g.map.W-20;x+=6){const d=Math.hypot(x-b.x,z-b.z);if(d<70||d>170)continue;let r=0;for(;r<46;r+=4){let ok=1;for(let k=0;k<12&&ok;k++){const X=x+Math.cos(k*.524)*r*1.5,Z=z+Math.sin(k*.524)*r*.8;if(!g.map.ok(X,Z,2)||g.mines.some(m=>Math.hypot(m.x-X,m.z-Z)<26)||Math.abs(g.terrain.at(X,Z)-g.terrain.at(x,z))>2.5)ok=0}if(!ok)break}const s=r-d*.05;if(!best||s>best[0])best=[s,x,z,r]}
 TG.o=[best[1],best[2]];const v=__td.view;v.cx=best[1];v.cz=best[2]+6;v.zoom=6.4;__td.frame(1/60);window.scr=(x,z)=>v.toScreen(x,v.heightAt(x,z),z);return {o:TG.o,r:best[3],kieu:document.body.className}}"""
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; e=J(CANH,K); b.moi_=0; b.ui(); print('  ',e); x0,z0=e['o']; S=lambda x,z:J("([x,z])=>scr(x,z)",[x,z])
    res=lambda:J("()=>__td.game.res.map(Math.round)"); tg=lambda:J("()=>__td.game.tg.map(s=>[s.id,+s.x.toFixed(1),+s.z.toFixed(1),+s.L.toFixed(1),+s.prog.toFixed(2),s.hp>0])"); mode=lambda:J("()=>__td.mode"); run=lambda s:(J("(n)=>{TG.run(n);return 1}",int(s*30)),b.ui())
    GT=J("()=>__td.cb.gia('tuong',__td.game)[0]"); GL=J("()=>[...__td.cb.gia('lo_cot',__td.game)]")
    def keo(p,q):
        a,c=S(*p),S(*q); pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,steps=3); pg.mouse.move(*c,steps=3); b.ui()
    if K=='rts': pg.keyboard.press('b')
    else:
        pg.click('#tabs [data-v=xay]') if pg.locator('#tabs [data-v=xay]').is_visible() else None; b.ui(); pg.click('#w_tuong')
    b.ui(); ok('[phím hoặc nút] cầm công cụ tường, thanh hướng dẫn hiện ra',mode()=='b:tuong' and pg.locator('#tgBar').is_visible(),pg.locator('#tgBar').inner_text())
    A,B_=(x0-24,z0-12),(x0+14,z0-14); r0=res(); c0=J("()=>[__td.view.cx,__td.view.cz]"); keo(A,B_); t=pg.locator('#tgBar').inner_text(); b.anh(f'tuong_{K}_1_keo'); ok('[chuột] đang kéo: thanh báo số đoạn và giá, chưa trừ tiền','đoạn' in t and res()==r0,t); pg.mouse.up(); b.ui()
    n=len(tg()); ok('[chuột] thả tay: xây đúng số đoạn, trừ đúng giá, camera đứng yên',n>=3 and r0[0]-res()[0]==GT*n and c0==J("()=>[__td.view.cx,__td.view.cz]"),[n,r0[0]-res()[0]]); ok('vẫn cầm công cụ để vạch tiếp',mode()=='b:tuong')
    end=J("()=>{const s=__td.game.tg.at(-1);return [s.x+s.dx*s.L/2,s.z+s.dz*s.L/2]}"); P1=(x0+26,z0+4); P2=(x0+24,z0+20)
    pg.mouse.click(*S(*end)); b.ui(); n0=len(tg()); pg.mouse.move(*S(*P1)); b.ui(); b.anh(f'tuong_{K}_2_noi'); pg.mouse.click(*S(*P1)); b.ui(); n1=len(tg()); pg.mouse.click(*S(*P2)); b.ui(); n2=len(tg())
    ok('[chuột] bấm từng điểm: nối vào cột cũ rồi xây tiếp không phải bấm lại đầu',n0==n and n1>n0 and n2>n1,[n0,n1,n2]); g=J("()=>{const T=__td.game.tg,E=[];for(const s of T)for(const k of[-1,1])E.push([s.x+k*s.dx*s.L/2,s.z+k*s.dz*s.L/2]);return E.filter(p=>E.filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.1).length<2).length}"); ok('cả dãy liền nhau, chỉ hai đầu hở',g==2,g)
    pg.mouse.click(*S(x0,z0+10),button='right'); b.ui(); m1=mode(); pg.mouse.click(*S(x0,z0+10),button='right'); b.ui(); ok('[chuột phải] lần đầu bỏ đầu đang giữ, lần sau cất công cụ',m1=='b:tuong' and not mode(),[m1,mode()])
    run(6); ok('tường dựng xong hết',all(s[4]==1 for s in tg())); b.anh(f'tuong_{K}_3_xong')
    # chọn, tháo
    Card='#rtCtx' if K=='rts' else '#tgBar'
    def bam(i,dy=2.5): s=J("([i,h])=>{const s=__td.game.tg[i],v=__td.view;return v.toScreen(s.x,v.heightAt(s.x,s.z)+h,s.z)}",[i,dy]); pg.mouse.click(*s); b.ui()
    bam(1); t=pg.locator(Card).inner_text(); ok('[chuột] bấm vào tường: thẻ báo máu','Tường' in t and '100%' in t,t); pg.click(Card+' [data-c=tgall]'); b.ui(); t=pg.locator(Card).inner_text(); b.anh(f'tuong_{K}_4_chon'); ok('[chuột] chọn cả dãy',f'{n2} đoạn' in t,t)
    pg.mouse.click(*S(x0-6,z0+16)); b.ui(); ok('[chuột] bấm đất trống: bỏ chọn',not pg.locator(Card).is_visible()); bam(0); r1=res(); pg.click(Card+' [data-c=tgsell]'); b.ui(); ok('[chuột] tháo một đoạn: trả lại 60% giá',len(tg())==n2-1 and res()[0]-r1[0]==round(GT*.6),res()[0]-r1[0])
    # lô cốt
    if K=='rts': pg.keyboard.press('Shift+B')
    else: pg.click('#w_lo_cot')
    b.ui(); Q=J("([x,z])=>{const g=__td.game;for(let r=0;r<20;r+=1)for(let k=0;k<12;k++){const X=x+Math.cos(k*.52)*r,Z=z+Math.sin(k*.52)*r;if(!g.spot('lo_cot',X,Z)&&!g.spot('lo_cot',X+1,Z)&&!g.spot('lo_cot',X,Z+1)&&!g.spot('lo_cot',X-1,Z)&&!g.spot('lo_cot',X,Z-1))return [X,Z]}}",[x0-4,z0+2]); ok('[phím hoặc nút] cầm công cụ Lô Cốt',mode()=='b:lo_cot'); r1=res(); pg.mouse.move(*S(*Q)); pg.mouse.click(*S(*Q)); b.ui(); ok('[chuột] thả Lô Cốt: trừ đúng giá',[a-c for a,c in zip(r1,res())]==GL,[a-c for a,c in zip(r1,res())]); run(14)
    w=J("()=>{const w=__td.game.works.find(w=>w.type==='lo_cot');return w&&[w.id,w.x,w.z,w.prog]}"); ok('Lô Cốt đáp xuống và dựng xong',w and w[3]==1,w)
    ids=J("([x,z])=>{const g=__td.game,o=[];for(let i=0;i<4;i++)o.push(g.spawnDef('xa_thu',x+i*3,z));for(let i=0;i<2;i++)o.push(g.spawnDef('ban_tia',x+i*4,z+6));TG.run(10);__td.sel.clear();for(const d of g.defs)d.hp>0&&(d.type==='xa_thu'||d.type==='ban_tia')&&__td.sel.add(d.id);return [...__td.sel]}",[x0-20,z0+16]); b.ui(); sw=J("([x,z])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z)+4,z)}",[w[1],w[2]])
    pg.mouse.click(*sw,button='right' if K=='rts' else 'left'); b.ui(); ok('[chuột] đang chọn bộ binh, bấm vào Lô Cốt: cả nhóm đi vào',J("(w)=>__td.game.defs.filter(d=>d.lcGo===w||d.lc===w).length",w[0])==len(ids),len(ids)); run(12); ok('vào đủ người',J("()=>__td.game.defs.filter(d=>d.lc).length")==len(ids)); b.anh(f'tuong_{K}_5_trong')
    pg.keyboard.press('Escape'); b.ui(); pg.mouse.click(*sw); b.ui(); t=pg.locator(Card).inner_text(); ok('[chuột] bấm Lô Cốt: thẻ nói ai ở trong','4 Xạ Thủ' in t and '2 Bắn Tỉa' in t and '8/8' in t,t); b.anh(f'tuong_{K}_6_the'); pg.keyboard.press('Control+a'); b.ui(); ok('[phím] Ctrl+A không kéo người trong Lô Cốt ra',J("()=>__td.game.defs.filter(d=>d.lc&&__td.sel.has(d.id)).length")==0); pg.keyboard.press('Escape'); b.ui(); pg.mouse.click(*sw); b.ui()
    pg.click(Card+' [data-c=lcout]'); b.ui(); run(.2); ok('[chuột] Cho ra: mọi người ra ngoài',J("()=>__td.game.defs.filter(d=>d.lc).length")==0); pg.click(Card+' [data-c=lccall]'); b.ui(); run(8); ok('[chuột] Gọi bộ binh gần đây: vào lại',J("()=>__td.game.defs.filter(d=>d.lc).length")==len(ids),J("()=>__td.game.defs.filter(d=>d.lc).length"))
    if K=='rts':
        pg.keyboard.press('Escape'); b.ui(); pg.keyboard.press('Shift+Space'); b.ui(); pg.keyboard.press('b'); b.ui(); n0=len(tg()); r1=res(); keo((x0-22,z0+16),(x0+6,z0+20)); pg.mouse.up(); b.ui(); L=J("()=>__td.rts.PLAN?.length??null"); b.anh('tuong_rts_7_ke_hoach'); ok('[phím] dừng chiến thuật: tường vào kế hoạch, chưa xây, chưa trừ tiền',len(tg())==n0 and res()==r1,L); pg.keyboard.press('Escape'); pg.keyboard.press('Shift+Space'); b.ui(); ok('chạy tiếp: tường được xây, trừ tiền một lần',len(tg())>n0 and r1[0]-res()[0]==GT*(len(tg())-n0),[len(tg())-n0,r1[0]-res()[0]])
        pg.keyboard.press('b'); m=pg.locator('#mm').bounding_box(); pg.mouse.click(m['x']+m['width']*.5,m['y']+m['height']*.5); b.ui(); ok('[chuột] bấm bản đồ nhỏ khi cầm tường: đặt đầu thứ nhất, camera đứng yên','đầu kia' in pg.locator('#tgBar').inner_text(),pg.locator('#tgBar').inner_text()); pg.keyboard.press('Escape'); b.ui(); pg.keyboard.press('Escape'); b.ui(); ok('[phím] Esc hai lần: cất công cụ',not mode())
    J("()=>{const T=__td.game.tg;T.forEach((s,i)=>i<3&&(s.hp=s.max*[.6,.3,.12][i]));return 1}"); run(.5); b.anh(f'tuong_{K}_8_hu')
def cham(b):
    """màn hình cảm ứng, bố cục RTS, cỡ điện thoại nằm ngang: chạm thật qua CDP"""
    pg,J,ok=b.pg,b.J,b.ok; T=pg.context.new_cdp_session(pg); T.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':5}); e=J(CANH,'rts'); b.ui(); x0,z0=e['o']; S=lambda x,z:J("([x,z])=>scr(x,z)",[x,z]); n=lambda:J("()=>__td.game.tg.length"); cam=lambda:J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom].map(v=>+v.toFixed(2))"); mode=lambda:J("()=>__td.mode")
    def t(loai,P): T.send('Input.dispatchTouchEvent',{'type':loai,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(P)]})
    def vuot(p,q):
        t('touchStart',[p]); [t('touchMove',[(p[0]+(q[0]-p[0])*k/5,p[1]+(q[1]-p[1])*k/5)]) for k in range(1,6)]; b.ui()
    def go(p): t('touchStart',[p]); t('touchEnd',[]); b.ui()
    def nut(q): m=pg.locator(q).bounding_box(); go((m['x']+m['width']/2,m['y']+m['height']/2))
    nut('#rtTools [data-p=xay]'); nut('#w_tuong'); ok('[chạm] mở bảng Công trình, chạm thẻ Tường',mode()=='b:tuong',pg.locator('#tgBar').inner_text()); ok('chọn Tường xong thì bảng tự thu, thấy chiến trường',not pg.locator('#w_tuong').is_visible()); c0=cam(); vuot(S(x0-20,z0-8),S(x0+12,z0-10)); b.anh('tuong_cham_1'); t('touchEnd',[]); b.ui(); a=n(); ok('[chạm] kéo một ngón: thành tường, màn hình đứng yên',a>=2 and cam()==c0,[a,c0,cam()])
    p,q=S(x0-22,z0+4),S(x0+22,z0+4); t('touchStart',[p,q]); [t('touchMove',[(p[0]+k*12,p[1]),(q[0]-k*12,q[1])]) for k in range(1,6)]; t('touchEnd',[]); b.ui(); ok('[chạm] hai ngón vẫn thu phóng, không vạch nhầm tường',n()==a and cam()[2]<c0[2]-.3 and mode()=='b:tuong',cam()); J("(c)=>{const v=__td.view;[v.cx,v.cz,v.zoom]=c;return 1}",c0); b.ui()
    go(S(x0-16,z0+8)); a=n(); go(S(x0+8,z0+10)); ok('[chạm] chạm hai điểm: thành tường',n()>a,[a,n()]); nut('#tgBar [data-c=tgdone]'); ok('[chạm] nút Xong cất công cụ',not mode()); J("()=>{TG.run(260);return 1}"); b.ui()
    go(J("()=>{const s=__td.game.tg[0],v=__td.view;return v.toScreen(s.x,v.heightAt(s.x,s.z)+3,s.z)}")); ok('[chạm] chạm tường: hiện thẻ',pg.locator('#rtCtx').is_visible() and 'Tường' in pg.locator('#rtCtx').inner_text()); b.anh('tuong_cham_2')
    w=J("([x,z])=>{const g=__td.game;for(let r=0;r<30;r+=2)for(let k=0;k<12;k++){const X=x+Math.cos(k*.52)*r,Z=z+Math.sin(k*.52)*r;if(!g.spot('lo_cot',X,Z)){g.raise('lo_cot',X,Z);const w=g.works.at(-1);w.prog=1;for(let i=0;i<4;i++)g.spawnDef('xa_thu',X-16+i*3,Z+10);TG.run(8);__td.sel.clear();for(const d of g.defs)d.hp>0&&d.type==='xa_thu'&&__td.sel.add(d.id);return [X,Z]}}}",[x0,z0+2]); b.ui(); J("([x,z])=>{const v=__td.view;v.cx=x;v.cz=z+4;return 1}",w); b.ui(); go(J("([x,z])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z)+4,z)}",w)); b.anh('tuong_cham_3'); J("()=>{TG.run(240);return 1}"); b.ui(); ok('[chạm] đang chọn bộ binh, chạm Lô Cốt: vào trong',J("()=>__td.game.defs.filter(d=>d.lc).length")==4,J("()=>__td.game.defs.filter(d=>d.lc).length"))
if __name__=='__main__': C.chay('Tường và Lô Cốt '+K,cham if K=='cham' else bai,(915,412) if K=='cham' else (1366,720))
