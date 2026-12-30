"""Góc nhìn phối cảnh và góc thẳng: chiếu qua lại, chọn quân, kéo khung, ra lệnh, phóng tại con trỏ, kéo bản đồ, đổi góc giữa trận, bóng đổ. Chuột thật trên trang."""
import sys, pathlib, math; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; b.moi()
    ok('mặc định mở ở góc phối cảnh',J("()=>__td.view.camD()>0&&document.getElementById('goc').value==='phoi'"))
    N=J(r"""()=>{const g=__td.game;__td.setManual(true);H.clear();const X=H.put('xa_thu',238,282,5),T=H.put('xe_tang',268,306,2);H.st(.2);return {X,T}}""")
    sel=lambda: sorted(J("()=>[...__td.sel]")); dat=lambda v: J("(v)=>{const e=document.getElementById('goc2');e.value=v;e.dispatchEvent(new Event('change'));return 1}",v)
    TT="()=>{const g=__td.game;return JSON.stringify([g.time,g.res,g.defs.map(d=>[d.id,d.type,d.x,d.z,d.hp]),g.works.length,g.wave,g.timeToWave])}"
    for gk,z0 in (('phoi',6),('thang',7.5)):
        t0=J(TT); dat(gk); t1=J(TT); J("(z)=>H.cam(254,292,z)",z0); b.ui(); ten='phối cảnh' if gk=='phoi' else 'thẳng'
        ok(f'{ten}: đổi góc không đụng tới trận',t0==t1 and (J("()=>__td.view.camD()")>0)==(gk=='phoi'),'' if t0==t1 else [t0[:200],t1[:200]])
        e=J(r"""()=>{const v=__td.view,z0=v.zoom;let m=0,g=0,n=0;for(const z of [3,4.4,6,9]){v.zoom=z;for(let y=0;y<=v.h;y+=v.h/6)for(let x=0;x<=v.w;x+=v.w/8)for(const o of [0,12,30]){const p=v.planeAt(x,y,o),s=v.toScreen(p[0],o,p[1]);m=Math.max(m,Math.hypot(s[0]-x,s[1]-y))}
          for(let y=60;y<v.h;y+=90)for(let x=60;x<v.w;x+=150){const p=v.toGround(x,y);if(p[0]<5||p[1]<5||p[1]>590)continue;const s=v.toScreen(p[0],v.heightAt(p[0],p[1]),p[1]);const e=Math.hypot(s[0]-x,s[1]-y);n++;g=Math.max(g,e/z)}}v.zoom=z0;return [m,g,n]}""")
        ok(f'{ten}: chiếu ra màn hình rồi ngược lại trùng nhau',e[0]<.01,f'lệch {e[0]:.4f} điểm ảnh'); ok(f'{ten}: điểm dưới con trỏ nằm đúng trên mặt đất',e[1]<1.2,f'lệch lớn nhất {e[1]:.2f} ô trên {e[2]} điểm')
        at=lambda i: J("(i)=>H.scr(i)",i)
        pg.keyboard.press('Escape'); pg.mouse.click(*at(N['X'][0])[:2]); ok(f'[chuột] {ten}: nhấp một lính chọn đúng tổ của lính đó',sel()==sorted(N['X']),sel())
        A=J("(L)=>{const P=L.map(i=>H.scr(i));return [Math.min(...P.map(p=>p[0]))-22,Math.min(...P.map(p=>p[1]))-22,Math.max(...P.map(p=>p[0]))+22,Math.max(...P.map(p=>p[1]))+22]}",N['X'])
        pg.keyboard.press('Escape'); pg.mouse.move(A[0],A[1]); pg.mouse.down(); pg.mouse.move(A[2]-5,A[3]-5); pg.mouse.move(A[2],A[3]); pg.mouse.up(); ok(f'[chuột] {ten}: kéo khung lấy đủ nhóm lính',set(N['X'])<=set(sel()),sel())
        D=J("()=>{for(let y=200;y<560;y+=20)for(let x=320;x<1000;x+=20){const [a,c]=__td.view.toGround(x,y),g=__td.game;if(document.elementFromPoint(x,y)?.id==='ov'&&g.map.ok(a,c,2)&&[...g.defs,...g.works].every(d=>Math.hypot(d.x-a,d.z-c)>22)&&Math.hypot(a-54,c-300)>70)return [x,y,a,c]}}")
        pg.mouse.click(D[0],D[1],button='right'); q=J("(i)=>{const q=__td.game.rts.ord.find(o=>o.ids.includes(i));return q&&[q.k,q.x,q.z]}",N['X'][0]); ok(f'[chuột] {ten}: bấm phải ra lệnh đúng điểm dưới con trỏ',q and math.hypot(q[1]-D[2],q[2]-D[3])<3,[q,D[2:]])
        J("()=>{const g=__td.game;g.rts.ord=[];return 1}")
        p=J("([x,y])=>__td.view.toGround(x,y)",[900,250]); z=J("()=>__td.view.zoom"); pg.mouse.move(900,250); pg.mouse.wheel(0,-240); pg.wait_for_timeout(200); J("()=>{const v=__td.view;v.skip=true;for(let i=0;i<40;i++)__td.frame(1/60);v.skip=false;return 1}"); r=J("([x,y])=>[...__td.view.toGround(x,y),__td.view.zoom]",[900,250]); ok(f'[chuột] {ten}: lăn chuột phóng vào đúng chỗ con trỏ',r[2]>z and math.hypot(r[0]-p[0],r[1]-p[1])<4,f'phóng {z:.1f} → {r[2]:.1f}, lệch {math.hypot(r[0]-p[0],r[1]-p[1]):.1f} ô')
        J("(z)=>H.cam(254,292,z)",z0); p=J("()=>__td.view.planeAt(700,300)"); pg.mouse.move(700,300); pg.mouse.down(button='middle'); pg.mouse.move(620,360,steps=5); pg.mouse.up(button='middle'); r=J("()=>__td.view.planeAt(620,360)"); ok(f'[chuột] {ten}: kéo bản đồ, điểm đất đi theo con trỏ',math.hypot(r[0]-p[0],r[1]-p[1])<1.5,f'lệch {math.hypot(r[0]-p[0],r[1]-p[1]):.2f} ô')
        e=J("()=>{const v=__td.view,g=__td.game;v.cx=300;v.cz=300;let b=0,n=0;for(let i=0;i<400;i++){const a=i*2.4,r=i*1.6,x=300+Math.cos(a)*r,z=300+Math.sin(a)*r;if(z<0||z>600||x<0)continue;const y=v.heightAt(x,z),s=v.toScreen(x,y,z),in_=s[0]>0&&s[0]<v.w&&s[1]>0&&s[1]<v.h;if(in_){n++;v.sees(x,y,z,1)||b++;const B=v.bounds(6);(x<B[0]||x>B[1]||z<B[2]||z>B[3])&&b++}}return [b,n]}"); ok(f'{ten}: vật trong khung hình không bị loại nhầm',e[0]==0 and e[1]>40,e)
        for z in (2.6,20): J("(z)=>{__td.view.zoom=z;return 1}",z); b.ui()
        J("(z)=>H.cam(254,292,z)",z0); b.ui(); b.anh('goc_'+gk)
    dat('phoi'); J("()=>H.cam(254,292,6)"); b.ui()
    ok('mặt đất chi tiết và bóng đang chạy',b.cho("()=>{__td.frame(1/60);const n=__td.view.ground.net();return n&&n.uni.sunOn.value===1}"))
    J("()=>{const e=document.getElementById('bong2');e.value='tat';e.dispatchEvent(new Event('change'));__td.frame(1/60);return 1}"); ok('tắt bóng đổ được giữa trận, nhớ lựa chọn',J("()=>__td.view.ground.net().uni.sunOn.value===0&&localStorage.getItem('tdtt_bong')==='tat'&&document.getElementById('bong').value==='tat'"))
    J("()=>{const e=document.getElementById('bong2');e.value='bat';e.dispatchEvent(new Event('change'));__td.frame(1/60);return 1}")
    # đất bằng đọc ảnh tính sẵn: so với mặt đất tính trực tiếp từng điểm ảnh, kể cả khi vừa bị khoét hố
    L=J(r"""async()=>{const v=__td.view,g=__td.game,G=v.ground,gl=v.renderer.getContext(),W=gl.drawingBufferWidth,Hh=gl.drawingBufferHeight,cho=(t)=>new Promise(r=>setTimeout(r,t));__td.setManual(true);
      const doc=(live)=>{G.debugLive(live);v.draw(g,0);v.draw(g,0);const a=new Uint8Array(W*Hh*4);gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,a);return a},lech=(a,b)=>{let s=0,n=0;for(let i=0;i<a.length;i+=20){s+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);n+=3}return +(s/n).toFixed(2)};
      G.debugLive(false);H.cam(254,292,6);for(let i=0;i<14;i++)v.draw(g,0);await cho(300);for(let i=0;i<8;i++)v.draw(g,0);const s0=G.stats(),a=doc(false),b=doc(true);G.debugLive(false);
      g.terrain.crater(262,300,10);v.deformed(262,300,18);v.draw(g,0);await cho(300);for(let i=0;i<6;i++)v.draw(g,0);await cho(300);for(let i=0;i<4;i++)v.draw(g,0);const s1=G.stats(),c=doc(false),d=doc(true);G.debugLive(false);v.draw(g,0);
      return {MB:s0.MB,manh:s0.baked,lech:lech(a,b),dungLai:s1.bakes-s0.bakes,lechHo:lech(c,d),doi:lech(a,c)}}""")
    ok('đất tính sẵn trùng với tính từng điểm ảnh (thang 0–255)',L['manh']>0 and L['lech']<2,L); ok('khoét hố đạn: ảnh đất dựng lại đúng',L['dungLai']>0 and L['lechHo']<2 and L['doi']>0.02,L['lechHo'])
    ok('bộ nhớ cho ảnh đất trong hạn 92 MB',0<L['MB']<=92,L['MB'])
    ok('nhớ góc nhìn cho lần mở sau',J("()=>localStorage.getItem('tdtt_goc')")=='phoi')
if __name__=='__main__': C.chay('Góc nhìn',bai,(1533,709))
