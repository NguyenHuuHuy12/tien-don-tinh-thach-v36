"""Lớp nền tĩnh (src/render/nen-tinh.js): camera đứng yên thì đất, đá chỉ vẽ một lần. Mỗi tình huống chụp hai khung cùng lúc trận, một khung dùng lớp nền, một khung vẽ thẳng, rồi so từng điểm ảnh.
[nội bộ] dựng cảnh bằng hàm trong trận; ảnh lấy từ khung vẽ thật."""
import sys, pathlib, io, base64; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C, numpy as np
from PIL import Image
THANG=r"""window.THANG=(on)=>{const v=__td.view,N=v.nen;if(on){v.nenXep=function(){N.bat=N.co=false;N.gap_=null;return null}}else delete v.nenXep;if(v.sunS)v.sunS.daSo=-1};"""
SO=r"""()=>{"""+THANG+r"""const v=__td.view,g=__td.game,cho=()=>{const t=performance.now();while(performance.now()-t<90);},A=()=>v.renderer.domElement.toDataURL('image/png').split(',')[1];
 v.skip=true;for(let i=0;i<70;i++)v.draw(g,.016);v.skip=false;for(let i=0;i<22;i++){cho();v.shake=0;v.draw(g,0)}const RU=window.RUNG||0,CP=v.camPlace;v.camPlace=function(){return CP.call(this,RU*.5,RU*.4)};v.draw(g,0);const co=v.nen.co&&v.nen.lech===0,rung=v.rungX||0,b=A();
 THANG(1);v.draw(g,0);const a=A(),thang=!v.nen.co&&v.ground.group.visible;THANG(0);delete v.camPlace;return{a,b,co,thang,rung}}"""
KEO=r"""([dx,dz,n,px,dt])=>{"""+THANG+r"""const v=__td.view,g=__td.game,A=()=>v.renderer.domElement.toDataURL('image/png').split(',')[1],[w,h]=v.glow.size,ve=v.nenVe,D=[];let S=0;v.nenVe=function(a,b,c,d,o){S+=o[2]*o[3];return ve.apply(this,arguments)};
 let co=true;for(let i=0;i<n;i++){v.cx+=dx*px/v.zoom;v.cz+=dz*px/v.zoom;S=0;v.shake=0;v.draw(g,0);co=co&&v.nen.co;D.push(+(S/w/h).toFixed(2))}
 const b=A(),lech=v.nen.lech;THANG(1);v.draw(g,0);const a=A();THANG(0);delete v.nenVe;return{a,b,D,co,lech}}"""
def bai(b):
    J,ok=b.J,b.ok; b.moi()
    J("()=>{const g=__td.game,v=__td.view;__td.setManual(true);v.skip=true;H.clear();for(let i=0;i<4&&v.fog.level;i++)document.querySelector('#haze').click();for(const [t,x,z] of [['xe_tang',640,262],['phao_thu',628,268],['xa_thu',655,268]]){const d=g.spawnDef(t,x,z);d&&(d.x=x,d.z=z,d.born=undefined)}for(let i=0;i<20;i++)g.step(1/30);H.cam(640,250,6);v.skip=true;for(let i=0;i<120;i++)v.draw(g,.016);return 1}")
    def so(ten,nguong=.5):
        r=J(SO); A,B=[np.asarray(Image.open(io.BytesIO(base64.b64decode(r[k]))).convert('RGB')).astype(int) for k in 'ab']; d=np.abs(A-B); tb=d.mean(); lon=(d.max(2)>40).mean()*100
        if C.ANH:
            import os; os.makedirs(C.ANH,exist_ok=True); Image.fromarray(B.astype('uint8')).save(f'{C.ANH}/{ten.replace(" ","_")}.png')
        ok(ten+': lớp nền giống vẽ thẳng',r['co'] and r['thang'] and tb<nguong and lon<.15,f"lệch trung bình {tb:.3f}/255, điểm lệch rõ {lon:.4f} %"+(f", rung {r['rung']} điểm ảnh" if r['rung'] else '')); return B,r
    B0,_=so('đứng yên')
    n0=J("()=>{const v=__td.view,g=__td.game;for(let i=0;i<14;i++)v.draw(g,.016);const n=v.nen.at;for(let i=0;i<5;i++)v.draw(g,.016);return v.nen.co&&v.nen.at===n}"); ok('đứng yên thì không vẽ lại lớp nền',n0)
    J("()=>{const v=__td.view,g=__td.game;for(const [x,z] of [[618,276],[664,272]]){g.terrain.crater(x,z,12);v.deformed(x,z,20)}return 1}"); B1,_=so('hố đạn'); ok('hố đạn hiện trên lớp nền',np.abs(B1-B0).mean()>.15,round(float(np.abs(B1-B0).mean()),2))
    J("()=>{window.RUNG=1.2;return 1}"); _,r=so('rung màn hình'); J("()=>{window.RUNG=0;return 1}"); ok('màn hình có rung thật',abs(r['rung'])>0,r['rung'])
    d=J("()=>{const v=__td.view,L=[];for(const [k,q] of v.rockAt)if(Math.abs(q[2]-v.cx)<60&&Math.abs(q[3]-v.cz)<50)L.push(k);v.crushRocks(L);return L.length}"); B2,_=so('vỡ đá'); ok('đá vỡ biến khỏi lớp nền',d>0 and np.abs(B2-B1).mean()>.05,[d,round(float(np.abs(B2-B1).mean()),2)])
    J("()=>{H.cam(700,300,9);return 1}"); so('phóng gần chỗ khác'); J("()=>{H.cam(640,250,3);return 1}"); so('nhìn xa')
    b.pg.set_viewport_size({'width':820,'height':480}); b.pg.wait_for_timeout(250); so('đổi cỡ cửa sổ')
    b.pg.set_viewport_size({'width':900,'height':560}); b.pg.wait_for_timeout(250); J("()=>{H.cam(640,250,5);return 1}"); so('trước khi kéo')
    q=.7071
    for ten,dx,dz,px in (('ngang',q,q,20),('dọc',-q,q,16),('chéo ngược lại',-1,0,24)):
        r=J(KEO,[dx,dz,20,px,0]); A,B=[np.asarray(Image.open(io.BytesIO(base64.b64decode(r[k]))).convert('RGB')).astype(int) for k in 'ab']; d=np.abs(A-B); tb=d.mean(); lon=(d.max(2)>40).mean()*100; D=r['D']
        ok(f'kéo {ten}: hình khớp vẽ thẳng',r['co'] and tb<6 and lon<2.5,f"lệch trung bình {tb:.2f}/255, điểm lệch rõ {lon:.2f} %")
        ok(f'kéo {ten}: mỗi khung chỉ vẽ thêm một phần nền',sum(D)/len(D)<.75 and max(D[6:])<=1.3,D)
    so('dừng lại sau khi kéo')
    J("()=>{H.cam(420,300,5);return 1}"); r=J(KEO,[0,0,1,0,0]); A,B=[np.asarray(Image.open(io.BytesIO(base64.b64decode(r[k]))).convert('RGB')).astype(int) for k in 'ab']; d=np.abs(A-B); ok('nhảy xa: hình đúng ngay khung đầu',r['co'] and r['lech']==0 and d.mean()<.6,[round(float(d.mean()),2),r['D']])
if __name__=='__main__': C.chay('nen_tinh',bai,(900,560))
