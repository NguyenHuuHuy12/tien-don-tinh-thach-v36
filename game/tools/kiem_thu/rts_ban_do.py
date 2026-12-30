"""Bản đồ nhỏ và bản đồ chiến thuật: phép đổi tọa độ dùng chung (bốn góc, giữa, đổi cỡ cửa sổ, lát chiến dịch, điểm ảnh dày), bảy lớp, không lộ quái chưa thấy, ra lệnh trên bản đồ."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
XF=r"""([big,fx,fz])=>{const [cv,R]=__td.rts.thu(big),X=__td.rts.xf(cv,R),r=cv.getBoundingClientRect(),W=R[1]-R[0],x=R[0]+W*fx,z=600*fz;const cx=r.left+cv.clientLeft+X.px(x),cy=r.top+cv.clientTop+X.pz(z),[a,b]=X.at(cx,cy);return {cx,cy,x,z,a,b,R,ty:+(cv.clientWidth/cv.clientHeight/(W/600)).toFixed(3)}}"""
def goc(b,big,ten):
    pg,J=b.pg,b.J; sai=0; ty=0; o=[]
    for fx,fz in ((.002,.004),(.998,.004),(.002,.996),(.998,.996),(.5,.5),(.27,.81)):
        t=J(XF,[big,fx,fz]); e=max(abs(t['a']-t['x']),abs(t['b']-t['z'])); sai=max(sai,e); ty=t['ty']
    b.ok(f'{ten}: bốn góc, giữa: vẽ rồi bấm ra lại đúng điểm (sai dưới 0,01 ô), đúng tỷ lệ đất',sai<.01 and abs(ty-1)<.03,f"lát {t['R']}, sai {sai:.4f}, tỷ lệ {ty}")
def bam(b,big,ten):
    """bấm phải thật vào một điểm đi được rồi so đích lệnh"""
    pg,J=b.pg,b.J; q=J(r"""([big,x,z])=>{const [cv,R]=__td.rts.thu(big),X=__td.rts.xf(cv,R),r=cv.getBoundingClientRect(),g=__td.game,p=g.map.nearestOk(R[0]+x,z,2,40);return {cx:r.left+cv.clientLeft+X.px(p[0]),cy:r.top+cv.clientTop+X.pz(p[1]),p}}""",[big,250,455]); c0=J("()=>[__td.view.cx,__td.view.cz]")
    pg.mouse.click(q['cx'],q['cy'],button='right'); pg.wait_for_timeout(120); r=J("()=>{const L=__td.game.rts.ord;const q=L[L.length-1];return q?[q.x,q.z,q.src]:null}"); d=r and max(abs(r[0]-q['p'][0]),abs(r[1]-q['p'][1]))
    b.ok(f'[chuột] {ten}: bấm phải, lệnh tới đúng điểm, camera đứng yên',r and d<7 and c0==J("()=>[__td.view.cx,__td.view.cz]"),f"lệch {d if d is None else round(d,1)} ô · {r and r[2]}")
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; b.moi()
    N=J(r"""()=>{const g=__td.game;__td.setManual(true);H.clear();const X=H.put('xa_thu',250,262,5),T=H.put('xe_tang',300,130,2),P=H.put('phao',240,300,1);H.st(.3);__td.sel.clear();for(const i of X)__td.sel.add(i);H.cam(250,280,9);return {X,T,P}}"""); b.ui()
    goc(b,0,'bản đồ nhỏ 1366×768'); bam(b,0,'bản đồ nhỏ')
    c0=J("()=>[__td.view.cx,__td.view.cz]"); m=pg.locator('#mm').bounding_box(); pg.mouse.click(m['x']+m['width']*.6,m['y']+m['height']*.5); b.ui(); c=J("()=>__td.view.cx"); ok('[chuột] bản đồ nhỏ bấm trái: camera tới đó, không ra lệnh',abs(c-1080)<30,round(c)); J("()=>H.cam(250,280,9)")
    pg.keyboard.press('m'); b.ui(); ok('[phím] M mở bản đồ, trận không dừng, lựa chọn còn nguyên',pg.locator('#bigmap').is_visible() and J("()=>__td.running&&__td.sel.size===5")); goc(b,1,'bản đồ chiến thuật 1366×768'); bam(b,1,'bản đồ chiến thuật')
    r=[pg.locator(q).bounding_box() for q in ('#bigmap','#rtGrp','#rtFr','#bm')]; ok('bản đồ không đè quân đoàn và thẻ mặt trận',r[3]['y']+r[3]['height']<=r[1]['y'] and r[2]['x']+r[2]['width']<=r[0]['x']+1)
    # quét chọn trên bản đồ
    q=J("(L)=>{const [cv,R]=__td.rts.thu(1),X=__td.rts.xf(cv,R),r=cv.getBoundingClientRect(),P=L.map(i=>H.d(i));const a=[Math.min(...P.map(p=>p.x))-12,Math.min(...P.map(p=>p.z))-12,Math.max(...P.map(p=>p.x))+12,Math.max(...P.map(p=>p.z))+12];return [r.left+X.px(a[0]),r.top+X.pz(a[1]),r.left+X.px(a[2]),r.top+X.pz(a[3])]}",N['T'])
    pg.mouse.move(q[0],q[1]); pg.mouse.down(); pg.mouse.move((q[0]+q[2])/2,(q[1]+q[3])/2); pg.mouse.move(q[2],q[3]); pg.mouse.up(); ok('[chuột] kéo trên bản đồ: chọn hai xe tăng ở Bắc',sorted(J("()=>[...__td.sel]"))==sorted(N['T']),J("()=>[...__td.sel]"))
    J("(L)=>{__td.sel.clear();for(const i of L)__td.sel.add(i);__td.updateUI();return 1}",N['X']); pg.click('#tmBar [data-t="line"]')
    A=J("()=>{const [cv,R]=__td.rts.thu(1),X=__td.rts.xf(cv,R),r=cv.getBoundingClientRect();return [[262,250],[262,320]].map(p=>[r.left+X.px(p[0]),r.top+X.pz(p[1])])}"); pg.mouse.click(*A[0]); pg.mouse.move(*A[1]); b.anh('ban_do_ve_tuyen'); pg.mouse.click(*A[1]); pg.wait_for_timeout(100)
    ok('[chuột] vẽ tuyến phòng thủ hai đầu mút: mỗi người một đoạn, lệnh Thủ vùng',J("(L)=>L.every(i=>H.k(i)==='zone')&&__td.game.rts.ord.length>=2",N['X']),J("()=>__td.game.rts.ord.map(q=>[q.k,q.ids.length,q.x|0,q.z|0])"))
    s0=J("()=>__td.game.strike.charges"); pg.click('#tmBar [data-t="skill"]'); pg.mouse.move(A[0][0]+80,A[0][1]); b.ui(); b.anh('ban_do_phao_kich'); pg.mouse.click(A[0][0]+80,A[0][1],button='right'); ok('[chuột] kỹ năng tướng trên bản đồ: bấm phải là hủy, chưa mất lượt',J("()=>[__td.game.strike.charges,__td.mode]")==[s0,None]); pg.click('#tmBar [data-t="skill"]'); pg.mouse.click(A[0][0]+80,A[0][1]); ok('[chuột] xác nhận: mất đúng một lượt',J("()=>__td.game.strike.charges")==s0-1)
    # lớp: bật tắt từng lớp thì hình đổi; quái chưa thấy không có trên hình
    J("()=>{const m=H.mon('s04',330,250,1);H.put('xa_thu',322,250,2);H.st(.4);return m.seen}"); HA="()=>{__td.drawMini();const c=document.querySelector('#bm'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]*3+d[i+1]*5+d[i+2])|0;return h}"
    J("()=>{const T=__td.rts.TMAP;for(const k in T.on)T.on[k]=0;const n=performance.now.bind(performance),t=n();performance.now=()=>t;return 1}"); h0=J(HA); doi=[]
    for k in ('quan','hau','nguy','cao','dich','hoa','kk'):
        pg.click(f'#tmBar [data-l="{k}"]'); [J(HA) for _ in range(6 if k in('hoa','kk') else 1)]; doi.append((k,J(HA)!=h0)); pg.click(f'#tmBar [data-l="{k}"]')
    ok('bảy lớp: bật lớp nào hình đổi lớp đó, có chú giải',all(v for _,v in doi),doi); J("()=>{for(const k of ['quan','dich','nguy'])__td.rts.TMAP.on[k]=1;return 1}")
    a=J(HA); J("()=>{const g=__td.game;for(let i=0;i<20;i++){const m=H.mon(i?'khuyen':'b01',700+i*4,300,1);m.seen=false}return 1}"); c=J(HA); J("()=>{for(const m of __td.game.mons)if(!m.den)m.seen=true;return 1}"); d=J(HA); ok('20 quái và một Boss chưa phát hiện: hình bản đồ không đổi một điểm ảnh; phát hiện rồi mới hiện',a==c and d!=c,[a==c,d!=c])
    # lớp hỏa lực đúng tầm tối thiểu và vách chắn
    v=J(r"""(P)=>{delete performance.now;const T=__td.rts.TMAP,g=__td.game;for(const k in T.on)T.on[k]=0;T.on.hoa=1;T.cov=T.job=null;for(let i=0;i<60&&!T.cov;i++)__td.drawMini();const c=T.cov,p=H.d(P[0]),X=[...g.defs].filter(d=>d.type==='xa_thu')[0];let che=0,thay=0;for(let j=0;j<c.H;j++)for(let i=0;i<c.W;i++){const x=c.a+(i+.5)*10,z=(j+.5)*10,d=Math.hypot(x-X.x,z-X.z);if(d>10&&d<40){const s=g.map.clearShot(X.x,X.z,g.eyeY('xa_thu',X.x,X.z),x,z,g.terrain.at(x,z)+4);s?thay++:che++}}const o=(x,z)=>c.V[((z/10)|0)*c.W+(((x-c.a)/10)|0)];return {xa:o(p.x+90,p.z),che,thay}}""",N['P']); ok('lớp hỏa lực: có pháo binh ở xa; đường đạn xét vách thật',v['xa']>0 and v['thay']>0,v)
    pg.keyboard.press('Escape'); ok('[phím] Esc đóng bản đồ, lựa chọn còn nguyên',pg.locator('#bigmap').is_hidden() and J("()=>__td.sel.size")==5)
    # đổi cỡ cửa sổ
    for W,H in ((1920,1080),(1280,720),(1024,640)):
        pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(200); b.ui(); goc(b,0,f'bản đồ nhỏ {W}×{H}'); pg.keyboard.press('m'); b.ui(); goc(b,1,f'bản đồ chiến thuật {W}×{H}'); bam(b,1,f'{W}×{H}'); pg.keyboard.press('m')
    pg.set_viewport_size({'width':1366,'height':768})
if __name__=='__main__': C.chay('Bản đồ RTS',bai)
