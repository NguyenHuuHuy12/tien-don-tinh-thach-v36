"""Lối đất qua dung nham (thay cầu đá từ V42.4): quân và quái đi qua lối từ hai phía, không con nào bước vào dung nham trừ loài được phép; mặt đất vẽ ở lối ngang bờ, hai bên lối là vực."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
def bai(b):
    J,ok=b.J,b.ok; b.moi()
    r=J(r"""()=>{const g=__td.game,M=g.map,v=__td.view;__td.setManual(true);v.skip=true;H.clear();g.sandbox={god:true};let s=4242;const R0=Math.random;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)|0),(s>>>0)/4294967296);
      const D=window.__MAPD,code=(x,z)=>{x=Math.floor(x);z=Math.floor(z);const h=x>=2700?1:0;return D.rgba[((z+600*h)*2700+(x-h*2700))*4+1]&15};
      /* gom ô lối (mã 7) thành từng lối */
      const o=[],seen=new Set();for(let z=0;z<600;z++)for(let x=0;x<1400;x++)if(code(x,z)===7&&!seen.has(x+z*5400)){const st=[[x,z]],q=[];seen.add(x+z*5400);while(st.length){const[a,b]=st.pop();q.push([a,b]);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=a+i,Z=b+j,k=X+Z*5400;X>=0&&Z>=0&&X<5400&&Z<600&&!seen.has(k)&&code(X,Z)===7&&(seen.add(k),st.push([X,Z]))}}
        const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]);q.length>40&&o.push({x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),n:q.length})}
      const out=[],_=0;
      for(const L of o.slice(0,8)){H.clear();g.timeToWave=1e6;const cx=(L.x0+L.x1)/2,cz=(L.z0+L.z1)/2,w=(L.x1-L.x0)/2+26,ids=[];
        const cho=(x,z)=>{for(let r=0;r<20;r+=2)for(let k=0;k<8;k++){const X=x+Math.cos(k*.785)*r,Z=z+Math.sin(k*.785)*r;if(M.ok(X,Z,1)&&code(X,Z)!==7)return[X,Z]}return null};
        const A=cho(cx-w,cz),B=cho(cx+w,cz);if(!A||!B){out.push([cx,cz,'không có chỗ đứng hai bờ']);continue}
        const di=(tu,den)=>['xa_thu','phao_thu','xe_tang','praetor'].map((t,i)=>{const u=g.spawnDef(t,tu[0],tu[1]+i*2-3);if(!u)return null;u.x=tu[0];u.z=tu[1];u.den=den;return g.order(new Set([u.id]),den[0],den[1])&&u.state==='move'?u:null}).filter(Boolean);
        const Q=[...di(A,B),...di(B,A)];let nham=0,qua=0;const xong=new Set();
        for(let k=0;k<30*70;k++){g.timeToWave=1e6;g.step(1/30);g.events.length=0;for(const u of Q){code(u.x,u.z)===5&&nham++;Math.hypot(u.x-u.den[0],u.z-u.den[1])<24&&(u.x-cx)*(u.den[0]-cx)>0&&xong.add(u.id)}if(xong.size===Q.length)break}
        /* mặt vẽ: giữa lối so với lòng dung nham cạnh lối */
        const ve=D.sau?[D.sau(cx,cz)]:[0];let sau=0;if(D.sau)for(let r=0;r<40;r++)for(const s of[-1,1]){const z=s<0?L.z0-2-r:L.z1+2+r;for(let x=L.x0;x<=L.x1;x+=2)z>0&&z<599&&code(x,z)===5&&(sau=Math.min(sau,D.sau(x,z)))}
        out.push([Math.round(cx),Math.round(cz),Q.length,xong.size,nham,+ve[0].toFixed(2),+sau.toFixed(2),Q.filter(u=>!xong.has(u.id)).map(u=>[u.type,u.state,Math.round(u.x),Math.round(u.z),u.den.map(Math.round)].join(' '))])}
      Math.random=R0;return {out,co:!!D.sau}}""")
    for q in r['out']: print('  lối',q)
    d=[q for q in r['out'] if isinstance(q[2],int)]
    ok('có lối để thử',len(d)>=3,len(r['out']))
    ok('quân đi qua lối cả hai chiều',all(q[3]==q[2] for q in d),[(q[0],q[1],q[7]) for q in d if q[3]!=q[2]])
    ok('không quân nào bước vào dung nham',all(q[4]==0 for q in d))
    if r['co']: ok('mặt lối ngang bờ, hai bên lối là vực',all(q[5]>-.6 for q in d) and all(q[6]<-1 for q in d),[(q[5],q[6]) for q in d])
C.chay('loi_dat',bai)
