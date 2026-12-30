"""Đứng theo dốc và cao điểm: xe, pháo, quái nằm theo mặt dốc; quân đi bộ giữ thăng bằng, chân với tới đất; máy bay không nghiêng; đi qua mép dốc không giật;
trận đấu không đổi; đỉnh cao điểm và đường dốc sáng khác đất thấp ở góc nhìn phối cảnh."""
import sys, pathlib, io, math; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C, numpy as np
from PIL import Image
NAP=r"""()=>{const g=__td.game,v=__td.view,m=g.map,T=g.terrain;__td.setManual(true);v.skip=true;for(let i=0;i<30*14;i++){g.step(1/30);g.frStep&&g.frStep()}H.clear();for(let i=0;i<4&&v.fog.level;i++)document.querySelector('#haze').click();
 /* tìm trên bản đồ: một điểm giữa dốc và một điểm giữa đỉnh, xung quanh cùng loại đất */
 const deu=(x,z,c,r)=>{for(let a=0;a<8;a++)if(m.codeAt(x+Math.cos(a*.785)*r,z+Math.sin(a*.785)*r)!==c)return false;return m.codeAt(x,z)===c};
 window.DO=(x,z,a=4)=>[(T.at(x+a,z)-T.at(x-a,z))/(2*a),(T.at(x,z+a)-T.at(x,z-a))/(2*a)];let D=null,E=null,bd=0;
 for(let z=100;z<300;z+=2)for(let x=190;x<470;x+=2){if(deu(x,z,9,9)){const q=Math.hypot(...DO(x,z));if(q<.75&&q>bd){bd=q;D=[x,z]}}if(!E&&deu(x,z,8,14))E=[x,z]}
 window.CON=(t,x,z,yaw)=>{const q=__ev0('Nt',t);let d;if(q){d=H.mon(t,x,z,1);d.seen=d.known=true}else{d=g.spawnDef(t,x,z);d.aim=yaw}d.x=x;d.z=z;d.yaw=yaw;d.born=undefined;return d};
 return {doc:D,dinh:E,g:DO(...D),cao:T.at(...E)}}"""
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; b.moi()
    J("()=>{window.__ev0=(n,t)=>{const g=__td.game;return __td.view.imp&&t in __td.view.imp||/^(bo|giap|te|gai|cu|coc|me|khuyen|doi|phi)$/.test(t)};return 1}")
    r=J(NAP); X,Z=r['doc']; gx,gz=r['g']; doc=math.degrees(math.atan(math.hypot(gx,gz))); print('  dốc thử',r,round(doc,1),'độ')
    ok('bản đồ có dốc và đỉnh để thử',doc>12 and r['cao']>7,[round(doc,1),round(r['cao'],1)])
    # góc nghiêng thật của ma trận vẽ: trục đứng của mô hình so với phương đứng
    J(r"""()=>{const v=__td.view;window.NGH=(t,yaw,al)=>{const g=__td.game;g.defs.length=0;g.mons.length=0;const d=CON(t,DX,DZ,yaw);if(al)d.alt=al;const c=v.rig[t];let M=null;const cu=c&&c.push,cg=c&&c.pushGn;if(c)c.push=function(m,...a){M=Array.from(m.elements);return cu.call(this,m,...a)};
      /* lính dáng giáp nặng (giap-nang.js) không qua push: đọc ma trận thân vừa ghi vào ảnh dữ liệu */
      if(c)c.pushGn=function(...a){cg.apply(this,a);const A=this.jt.data,q=(this.n-1)*this.jt.w+Array.from(this.use).indexOf(this.b.names.indexOf('torso'))*12;M=[];for(let k=0;k<4;k++)for(let h=0;h<4;h++)M.push(h<3?A[q+h*4+k]:+(k===3));const r=this.b.rest,j=this.b.names.indexOf('torso')*3;for(let h=0;h<3;h++)M[12+h]-=M[h]*r[j]+M[4+h]*r[j+1]+M[8+h]*r[j+2]};
      H.cam(DX,DZ,8);v.draw(g,.1);v.draw(g,.6);let u;if(M){const s=Math.hypot(M[4],M[5],M[6]);u=[M[4]/s,M[5]/s,M[6]/s,M[13],M[8]/s,M[10]/s]}else{let R=null;v.scene.traverse(o=>{if(!R&&o.visible&&o.parent===v.scene&&o.type!=='Mesh'&&Math.abs(o.position.x-DX)<14&&Math.abs(o.position.z-DZ)<14&&o.children.length&&!o.isLight)R=o});if(R){R.updateMatrixWorld(true);const e=R.matrixWorld.elements,s=Math.hypot(e[4],e[5],e[6]);u=[e[4]/s,e[5]/s,e[6]/s,e[13],e[8]/s,e[10]/s]}}
      if(c){delete c.push;delete c.pushGn}return u&&{n:Math.acos(Math.min(1,u[1]))*57.2958,ax:u[0],az:u[2],y:u[3]-g.terrain.at(DX,DZ)}};return 1}""")
    J("([x,z])=>{window.DX=x;window.DZ=z;return 1}",[X,Z]); K={}
    b.cho("()=>!!NGH('titan36',1)",60000)   # mô hình T-36 nạp khi cần tới
    for t in 'xe_tang phao ten_lua phong_khong phun_lua cong_thanh titan36 xa_thu ong_phong phao_thu atlas praetor inferno bo giap te gai cu me'.split(): K[t]=[J("([t,y])=>NGH(t,y)",[t,y]) for y in (0.4,2.0,3.6)]
    n=lambda t:[round(q['n'],1) if q else None for q in K[t]]; thuan=lambda t: all(q and q['ax']*gx+q['az']*gz<0 for q in K[t])
    xe='xe_tang ten_lua phong_khong phun_lua cong_thanh'.split(); ok('xe nằm theo mặt dốc (lệch dưới 9 độ), ngả đúng chiều ở mọi hướng quay',all(thuan(t) and all(abs(a-doc)<9 for a in n(t)) for t in xe),{t:n(t) for t in xe})
    ok('pháo lớn và T-36 nghiêng theo dốc',all(thuan(t) and min(n(t))>doc*.5 for t in ('phao','titan36')),{t:n(t) for t in ('phao','titan36')})
    q='bo giap te gai cu me'.split(); ok('quái bò áp sát mặt dốc',all(thuan(t) and min(n(t))>doc*.6 for t in q),{t:n(t) for t in q})
    q='xa_thu ong_phong phao_thu atlas praetor inferno'.split(); ok('quân đi hai chân chỉ ngả nhẹ, không đổ người',all(thuan(t) and 2<min(n(t)) and max(n(t))<14 for t in q),{t:n(t) for t in q})
    # lính dựng bằng khớp: số đo là khớp thân, từ V49 hông hạ xuống để chân phía thấp với tới đất; bàn chân đo riêng ở dưới
    ok('không con nào chìm hoặc treo',all((-1.3 if t in ('xa_thu','ong_phong','phao_thu') else -.4)<q['y']<3.2 for t in K for q in K[t] if q and t!='titan36'),{t:[round(q['y'],1) for q in K[t]] for t in ('xe_tang','xa_thu','bo')})
    ok('máy bay, quái bay không nghiêng theo dốc',all((J("([t])=>NGH(t,1,30)",[t]) or {'n':0})['n']<.2 for t in ('typhon','zephyr','doi')))
    # hai bàn chân của lính trên dốc
    d=J(r"""()=>{const v=__td.view,g=__td.game,c=v.rig.xa_thu,o=[];for(let i=0;i<12;i++){g.defs.length=g.mons.length=0;const d=CON('xa_thu',DX,DZ,i*.5236);H.cam(DX,DZ,8);const cu=c.pushGn;c.pushGn=function(...a){cu.apply(this,a);const ch=this.chan,A=this.jt.data,b=(this.n-1)*this.jt.w;this.D0=[1,2].map(s=>{let y=-1;ch.ben.forEach((k,j)=>{if(k===s)y=j});const q=b+y*12,f=ch.fy[s-1];return [A[q+1]*f+A[q+3],A[q+5]*f+A[q+7],A[q+9]*f+A[q+11]]})};v.draw(g,.1);v.draw(g,.6);delete c.pushGn;o.push(...c.D0.map(p=>p[1]-g.terrain.at(p[0],p[2])))}return o}""")
    ok('lính đứng ngang dốc: hai bàn chân đều chạm đất',max(map(abs,d))<.75,[round(min(d),2),round(max(d),2)])
    # chạy qua mép dốc: độ nghiêng đổi êm; thân trên dốc và khi về đất bằng
    r2=J(r"""()=>{const v=__td.view,g=__td.game,T=g.terrain,s=DO(DX,DZ),q=Math.hypot(...s),ux=s[0]/q,uz=s[1]/q;g.defs.length=g.mons.length=0;const m=g.map,duoc=(k)=>[0,8,9,10].includes(m.codeAt(DX+ux*k,DZ+uz*k));let k0=0,k1=0;while(k0>-60&&duoc(k0-1))k0--;while(k1<60&&duoc(k1+1))k1++;const n=Math.round((k1-k0)*4),d=CON('xe_tang',DX+ux*k0,DZ+uz*k0,Math.atan2(ux,uz));const c=v.rig.xe_tang,cu=c.push;let M;c.push=function(m,...a){M=Array.from(m.elements);return cu.call(this,m,...a)};const L=[];for(let i=0;i<=n;i++){const k=k0+(k1-k0)*i/n;d.x=DX+ux*k;d.z=DZ+uz*k;H.cam(DX,DZ,6);v.draw(g,1/60);const q=Math.hypot(M[4],M[5],M[6]);L.push([M[4]/q,M[6]/q,M[13]-T.at(d.x,d.z)])}delete c.push;let nh=0,yy=0,mx=0;const dau=Math.asin(Math.hypot(L[0][0],L[0][1]))*57.3,cuoi=Math.asin(Math.hypot(L[n][0],L[n][1]))*57.3;for(let i=1;i<L.length;i++){nh=Math.max(nh,Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1])*57.3);yy=Math.max(yy,Math.abs(L[i][2]-L[i-1][2]));mx=Math.max(mx,Math.asin(Math.hypot(L[i][0],L[i][1]))*57.3)}return {nh,yy,mx,dau,cuoi,k0,k1}}""")
    ok('xe chạy từ đất bằng lên đỉnh: nghiêng đổi êm, không giật',r2['nh']<2.6 and r2['yy']<.35 and r2['mx']>12,{k:round(v,2) for k,v in r2.items()})
    # vẽ không đụng trận đấu
    s=J(r"""()=>{const g=__td.game,v=__td.view;g.defs.length=g.mons.length=0;H.put('xe_tang',DX,DZ,2);H.put('xa_thu',DX-8,DZ,4);H.mon('giap',DX+6,DZ+4,1);const S=()=>g.time+'|'+g.res.join()+'|'+[...g.defs,...g.mons].map(d=>JSON.stringify([d.type,d.x,d.z,d.yaw,d.hp,Object.keys(d).length])).join();v.draw(g,.02);const a=S();for(let i=0;i<20;i++)v.draw(g,.05);return a===S()}"""); ok('vẽ nghiêng không ghi gì vào quân, quái',s)
    # màu: đỉnh và dốc khác đất thấp
    J("()=>{const g=__td.game;g.defs.length=g.mons.length=0;H.put('xa_thu',DX,DZ,1);H.put('xa_thu',%d,%d,1);const v=__td.view;for(let i=0;i<14;i++)v.draw(g,.1);v.skip=false;g.events.length=0;document.querySelector('#hud').style.visibility='hidden';return 1}"%tuple(r['dinh']))
    def mau(x,z,q,dk):
        J("([x,z])=>{H.cam(x,z,5);const v=__td.view,g=__td.game;v.draw(g,.02);return 1}",[x,z]); pg.wait_for_timeout(300); J("()=>{const v=__td.view,g=__td.game;v.draw(g,.02);v.draw(g,.02);return 1}")
        A=np.asarray(Image.open(io.BytesIO(pg.screenshot(timeout=200000))).convert('RGB'),float); P=J("([x,z,q,c])=>{const v=__td.view,m=__td.game.map,o=[];for(let i=-q;i<=q;i+=2)for(let j=-q;j<=q;j+=2)if(m.codeAt(x+i,z+j)===c){const p=v.toScreen(x+i,v.heightAt(x+i,z+j),z+j);o.push([p[0]|0,p[1]|0])}return o}",[x,z,q,dk]); H_,W_=A.shape[:2]
        return np.median([A[y,x] for x,y in P if 0<=x<W_ and 0<=y<H_],0),len(P)
    dinh,_=mau(*r['dinh'],12,8); dd,_=mau(X,Z,10,9); th=J("()=>{const m=__td.game.map;for(let z=250;z<330;z+=4)for(let x=250;x<460;x+=4){let k=0;for(let i=-12;i<=12;i+=4)for(let j=-12;j<=12;j+=4)k+=m.codeAt(x+i,z+j)===0;if(k===49)return [x,z]}return null}"); dat,_=mau(*(th or [300,285]),12,0)
    L=lambda c: float(c@[.3,.5,.2]); ok('phối cảnh: đỉnh cao điểm sáng hơn đất thấp',L(dinh)>L(dat)*1.35,[dinh.tolist(),dat.tolist()]); ok('phối cảnh: đường dốc ngả vàng, sáng hơn đất thấp',L(dd)>L(dat)*1.15 and (dd[0]-dd[2])>(dat[0]-dat[2])*1.4,dd.tolist())
if __name__=='__main__': C.chay('đứng theo dốc',bai,(900,560))
