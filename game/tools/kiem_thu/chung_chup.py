import sys, pathlib, time; sys.path.insert(0,'tools/kiem_thu')
from chung_chung import *
from playwright.sync_api import sync_playwright
BD=sys.argv[1] if len(sys.argv)>1 else 'L01+L04'; MOC=[float(x) for x in (sys.argv[2] if len(sys.argv)>2 else '20,60,150').split(',')]
B=Bai('chup_lai'); url=may_chu()
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); pg=trang(cx,url,B,'t'); cho_mo(pg); pg.add_script_tag(path=str(GOC/'tools/kiem_thu/bot_thu_thach.js'))
    print(pg.evaluate("""async(bd)=>{const C=__td.chung;await __td.am.tai(bd);await __td.world(bd);const F={s:20,map:bd,seed:77,spW:10,opt:{sight:true,weather:'normal',stock:'vua',diff:1,clearOnBoss:!0}};
     const g=window.__G=C.tao(F,[{ten:'a',cmd:'artillery'},{ten:'b',cmd:'infantry'},{ten:'c',cmd:'artillery'}]);window.__B=[0,1,2].map(i=>__BTT(g,0,i));window.__i=0;
     window.__chay=(q,sec,bot)=>{const n=Math.round(sec*30);for(let i=0;i<n&&q.state==='play';i++){q.step(1/30);q.events.length=0;if(bot&&++__i%60===0)__B.forEach((b,j)=>C.la(j,()=>b.act()))}};return 1}""",BD))
    for m in MOC:
        t=time.time()
        while pg.evaluate("(m)=>{const t=performance.now();while(performance.now()-t<4000&&__G.time<m&&__G.state==='play')__chay(__G,.5,1);return __G.time<m&&__G.state==='play'}",m): pass
        # chụp lúc xe viện trợ của người 1 đang chở hàng, xe của người 2 đang bốc
        print('  xe:',pg.evaluate("()=>{const C=__td.chung,g=__G;if(!g.vtGui||g.state!=='play')return '';g.dd.kho.forEach(k=>{for(let r=0;r<3;r++)k[r]=Math.max(k[r],400)});const a=C.la(0,()=>g.vtGui(1,120,80,40));__chay(g,8,0);const b=C.la(1,()=>g.vtGui(2,10,20,30));__chay(g,1,0);return [a,b,g.defs.filter(d=>d.xe).map(d=>d.xe.st+':'+d.xe.hang.join())]}"))
        r=pg.evaluate("""async()=>{const C=__td.chung,g=__G;C.don(g);const t0=performance.now();const rec=__td.moc.chup(g,'x');rec.luot=5;const t1=performance.now();const u=await C.goi(rec);const t2=performance.now();const r2=await C.mo(u);const h=__td.moc.mo(r2);const t3=performance.now();
          window.__H=h;const a0=C.tong(g),b0=C.tong(h);
          const lech=(a,b,duong,o,d,seen)=>{if(o.length>14||d>7)return;if(Object.is(a,b))return;if(typeof a!==typeof b||a===null||b===null||typeof a!=='object'){o.push(duong+': '+String(a).slice(0,40)+' ≠ '+String(b).slice(0,40));return}if(seen.has(a))return;seen.add(a);if(a instanceof Map){if(a.size!==b.size)return o.push(duong+' Map '+a.size+'≠'+b.size);let i=0;const B=[...b.entries()];for(const [k,v] of a){lech(v,B[i][1],duong+'.'+String(typeof k==='object'?i:k),o,d+1,seen);i++}return}if(a instanceof Set){if(a.size!==b.size)o.push(duong+' Set '+a.size+'≠'+b.size);return}if(ArrayBuffer.isView(a)){for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i])){o.push(duong+'['+i+'] '+a[i]+'≠'+b[i]);return}return}
            const K=new Set([...Object.keys(a),...Object.keys(b)]);for(const k of K){if(['terrain','map','data','qx','qz','qw','qa','qn','qh','qt','mhash','dhash','fr','rainWC','events'].includes(k))continue;lech(a[k],b[k],duong+'.'+k,o,d+1,seen)}};
          const o=[];lech(g,h,'g',o,0,new Set());
          let sai=-1;for(let i=0;i<450;i++){g.step(1/30);h.step(1/30);g.events.length=h.events.length=0;if(C.tong(g)!==C.tong(h)){sai=i;break}}
          const o2=[];sai>=0&&lech(g,h,'g',o2,0,new Set());
          return {t:Math.round(g.time),dot:g.wave,quan:g.defs.length,quai:g.mons.length,bad:rec.bad,kb:Math.round(u.length/1024),ms:[t1-t0,t2-t1,t3-t2].map(Math.round),khop0:a0===b0,khac:o,sai,khac2:o2}}""")
        print(m,json.dumps(r,ensure_ascii=False)[:3500],round(time.time()-t),flush=True)
    print(B.loi[:3]); br.close()
