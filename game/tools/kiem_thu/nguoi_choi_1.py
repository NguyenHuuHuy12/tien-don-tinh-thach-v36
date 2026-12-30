# Dùng qua choi_chuong.py (cần biến GOC, js, pg có sẵn)
# Người chơi giả: chỉ dùng lệnh thật (thả quân, điều quân, xây, chiêu F). Đích từng đợt lấy từ dữ liệu màn trong game đang chạy. KHÔNG ép qua đợt, KHÔNG bấm Sẵn sàng.
import json,time
src=open(GOC/'src/config/campaign-data.js',encoding='utf-8').read(); DATA=json.loads(src[src.index('['):src.rindex(']')+1])
BOT=r"""(A)=>{const g=__td.game,C=g.camp,M=(__td.tune&&__td.tune.CAMP_DATA||[]).find(m=>m.id===A.M.id)||A.M,mi=A.mi,H=Math.hypot,ox=M.ox,log=[],k=A.k;
 const inf=new Set(['xa_thu','ban_tia','ong_phong','cong_binh','phao_thu','praetor','inferno','atlas']);
 const live=()=>g.defs.filter(d=>d.hp>0&&d.type!=='tho_mo'&&d.state!=='board');
 const at=(x)=>typeof x==='string'?M.marks[x]:{x:x[0]+ox,z:x[1]};
 const ord=(us,p,jit=8)=>{us=us.filter(d=>H(d.x-p.x,d.z-p.z)>jit);if(us.length)g.order(new Set(us.map(d=>d.id)),p.x,p.z)};
 const near=(us,p,r)=>us.filter(d=>H(d.x-p.x,d.z-p.z)<=r);
 let lastO=-9,lastB=-9,acted={};
 const tryDrop=(t,p0)=>{for(const p of [p0,{x:p0.x+30,z:p0.z-30},{x:p0.x+30,z:p0.z+30},{x:p0.x-40,z:p0.z},{x:g.bases[0].x+45,z:g.bases[0].z-30},{x:g.bases[0].x+45,z:g.bases[0].z+40}])for(const [dx,dz] of [[0,0],[8,0],[-8,0],[0,8],[0,-8],[14,10],[-14,-10],[18,0],[-18,6],[24,0],[-26,0],[0,20],[0,-20]]){const r=g.drop(t,p.x+dx,p.z+dz);if(r==='')return ''}return g.canDrop(t)||'chỗ thả bị chắn'};
 const tryBuild=(t,p)=>{for(let R=0;R<=26;R+=4)for(let a=0;a<6.28;a+=0.5){const r=g.build(t,p.x+Math.cos(a)*R,p.z+Math.sin(a)*R);if(r==='')return '';}return g.canBuild(t)||'chỗ xây bị chắn'};
 const W=()=>M.waves[C.wi];
 function act(){
   const w=W();if(!w)return;const key={x:w.x,z:w.z},T=g.time,id=M.id+'.'+(C.wi+1),L=live(),I=L.filter(d=>inf.has(d.type)),first=!acted[id];acted[id]=(acted[id]||0)+1;
   const base=g.bases[0];
   /* hết thợ: làm theo dòng nhắc đỏ trên màn hình, xây một Nhà Máy Khai Thác cạnh căn cứ */
   if(g.noMiner&&g.noMiner()){if(window.__nmT==null||window.__nmT>T)window.__nmT=T;if(T-window.__nmT>=(A.k?15:6)){const B=g.bases[0];let xong=0;for(let R=36;R<=130&&!xong;R+=8)for(let a=0;a<6.28;a+=0.4)if(g.build('nha_khai_thac',Math.round(B.x+Math.cos(a)*R),Math.round(B.z+Math.sin(a)*R))===''){xong=1;break}xong&&log.push('hết thợ: xây Nhà Máy Khai Thác ở giây '+Math.round(T))}}else window.__nmT=null;
   /* việc riêng của từng bài */
   let goal=key;
   if(id==='M01.1'){if(first)log.push('thả Z: '+(tryDrop('xa_thu',key)||'ok'))}
   if(id==='M01.3'&&first)log.push('thả Z ở M1: '+(tryDrop('xa_thu',{x:at('M1').x-14,z:at('M1').z+6})||'ok'));
   if(id==='M01.5'&&C.phase==='wave'&&!C.pend.length&&!C.mons.some(m=>m.hp>0))goal=at('M1');
   if(id==='M02.1')goal=at([61,455]);
   if(id==='M02.2'){if(first)log.push('thả Y: '+(tryDrop('xe_tang',{x:base.x+30,z:base.z-40})||'ok'));goal={x:at('N3').x-0,z:at('N3').z+34}}
   if(id==='M02.3'){if(first)log.push('thả C: '+(tryDrop('ong_phong',{x:base.x+30,z:base.z-40})||'ok'));goal={x:at('N3').x,z:at('N3').z+30}}
   if(id==='M02.4')goal={x:at('N3').x,z:at('N3').z+16};
   if(id==='M02.5')goal={x:at('L7').x-26,z:at('L7').z};
   if(id==='M02.6')goal={x:at('L7').x+20,z:at('L7').z};
   if(id==='M02.7')goal=at([153,402]);
   if(id==='M03.2'||((id==='M03.3'||id==='M03.7'||id==='M03.9')&&!g.works.some(x=>x.type==='quan_sat'&&x.hp>0))){if(acted[id]%8===1){const r=tryBuild('quan_sat',at('H15'));first&&log.push('xây trạm: '+(r||'ok'))}}
   /* bản trước 24/12 19:08: đợt này phải phóng căn cứ */ if(id==='M03.4'&&g.points.some(p=>p.id==='Q1T')&&base.state==='deployed'&&g.points[base.point]?.id!=='Q1T'&&acted[id]%6===1){const r=g.orderBase(0,at('Q1T').x,at('Q1T').z);log.push('phóng căn cứ: '+(r||'ok'))}
   if(id==='M04.1'&&first)log.push('thả G: '+(tryDrop('phao',at('H21'))||'ok')+' / '+(tryDrop('phao',{x:at('H21').x-10,z:at('H21').z+8})||'ok'));
   if(id==='M04.3')goal={x:at('L16').x-24,z:at('L16').z};
   if(id==='M04.4'){goal={x:at('L16').x-20,z:at('L16').z+30};if(first){const p=L.filter(d=>d.type==='phao')[0];p&&g.order(new Set([p.id]),608+ox,192)}}
   if(id==='M04.5')goal={x:at('L16').x-40,z:at('L16').z};
   if(id==='M04.6')goal={x:at('N13').x-4,z:at('N13').z+34};
   if(id==='M04.7')goal={x:700+ox,z:228};
   if(id==='M04.8')goal={x:at('L16').x-30,z:at('L16').z};
   if(id==='M04.9')goal={x:500+ox,z:205};
   if(id==='M05.1'&&first)log.push('thả N: '+(tryDrop('phong_khong',at('H23'))||'ok'));
   if(id==='M05.2'&&first){const r=tryDrop('phong_khong',at([377,250]));log.push('thả N2: '+(r||'ok'));if(r){const p=L.filter(d=>d.type==='phong_khong')[0];p&&g.order(new Set([p.id]),377+ox,250)}}
   if(id==='M06.1')goal={x:at('L22').x+26,z:at('L22').z};
   if(id==='M06.3'&&C.phase==='wave'&&!acted.F){const m=C.mons.filter(m=>m.hp>0);if(m.length>10){const c=m[0];const r=g.cmd==='infantry'?g.steelRain(at('H29').x-30,at('H29').z+40):g.strikeAt(c.x,c.z);log.push('F: '+JSON.stringify(r));acted.F=1}}
   if(M.id==='M06'&&C.wi>=5&&C.wi<=11){const d=['N19','N20','N21'].map(n=>g.mons.find(m=>m.den===n&&m.hp>0)).filter(Boolean)[0];if(d&&(C.wi===6||C.wi===8||C.wi===11||C.wi===5))goal={x:d.x-18,z:d.z+10}}
   /* căn cứ bị áp sát: kéo quân về chặn (người chơi thật nghe còi báo) */
   {const foe=g.mons.filter(m=>m.hp>0&&!m.den&&!m.under&&H(m.x-base.x,m.z-base.z)<(/^b0/.test(m.type)?190:120)).sort((p,q)=>H(p.x-base.x,p.z-base.z)-H(q.x-base.x,q.z-base.z))[0];
    if(foe&&base.state==='deployed'){const d=H(foe.x-base.x,foe.z-base.z)||1,k=Math.max(0,1-28/d);goal={x:base.x+(foe.x-base.x)*k+(d<34?10:0),z:base.z+(foe.z-base.z)*k};}}
   /* chỉ còn một hai con đứng xa mà bắn (Boss tầm xa): người chơi thật sẽ kéo quân tới diệt */
   {const c=C.mons.filter(m=>m.hp>0&&!m.under);if(C.phase==='wave'&&!C.pend.length&&c.length&&c.length<=3){acted.xa=(acted.xa||0)+1;if(acted.xa>40)goal={x:c[0].x-10,z:c[0].z}}else acted.xa=0}
   /* di chuyển: cả đội tới mục tiêu, trừ pháo và phòng không đứng yên */
   const mob=L.filter(d=>!['phao','ten_lua','phong_khong','cong_thanh'].includes(d.type));
   if(T-lastO>4){lastO=T;ord(mob.filter(d=>d.state!=='move'),goal,16)}
   /* kinh tế: mua thêm quân, thả phía tây mục tiêu */
   /* người mới: chỉ mua khi bảng nhắc, mỗi 8 giây một lần */
   if(A.k&&!(g.res[0]>=260&&g.res[1]>=130&&T-lastB>8&&C.wi>0&&live().length<12+mi*6+C.wi*3))return;
   if(T-lastB>3&&g.time>4){lastB=T;const n=t=>g.defs.filter(d=>d.type===t&&d.hp>0).length;const p={x:Math.max(ox+20,goal.x-24),z:goal.z};
     const air=C.mons.some(m=>m.hp>0&&(m.alt||0)>5)||Object.keys(w.roster||{}).some(x=>/Axit|Dực|Bào Tử/.test(x));
     const want=air&&n('phong_khong')<4?['phong_khong','xa_thu']:mi>=3&&g.res[0]>=320&&g.res[1]>=180&&g.res[2]>=150?['xe_tang']:mi>=4&&g.res[0]<320&&n('xa_thu')>=12&&n('ong_phong')>=8?[]:n('ong_phong')*2<n('xa_thu')?['ong_phong']:n('xe_tang')<6&&g.res[0]>300?['xe_tang','xa_thu']:['xa_thu'];
     if(!(M.id==='M01'&&C.wi===0))for(const t of want)if(!g.canDrop(t)){tryDrop(t,p);break}}
 }
 const st=A.st=window.__bs||(window.__bs={w:-1,rows:[],t0:0,note:''});
 const T1=performance.now();let t=0;
 while(g.state==='play'&&performance.now()-T1<A.ms){
   g.step(1/30);t+=1/30;g.events.length=0;
   if(st.w!==C.wi){st.w=C.wi;st.cur={w:C.wi+1,ten:W()?.title,prep:null,danh:null,lat:null,lost0:C.lostN||0,t0:g.time};st.rows.push(st.cur)}
   const c=st.cur;if(c){if(c.lat==null&&C.latch){c.lat=+(g.time-c.t0).toFixed(1);c.latPha=C.phase}
     if(c.prep==null&&C.phase==='wave')c.prep=+(g.time-c.t0).toFixed(1);
     if(c.prep!=null&&c.danh==null&&C.phase!=='wave')c.danh=+(g.time-c.t0-c.prep).toFixed(1);
     c.chet=(C.lostN||0)-c.lost0;c.ket=C.strayN||0;
     if(g.time-c.t0>A.max){st.treo=1;break}}
   if(Math.floor(g.time)!==Math.floor(g.time-1/30)){act();if(g.incomeOf){const u=window.__thu||(window.__thu={n:0,b:[0,0,0],m:[0,0,0],k:0});u.n++;for(let r=0;r<3;r++){const v=g.incomeOf(r);u.b[r]+=v[0];u.m[r]+=v[1]}u.k+=g.mines.filter(m=>m.on&&m.drill>0).length}}
   if(C.phase==='wave')window.__inWave=1;
 }
 const alive=C.mons.filter(m=>m.hp>0);
 return {thu:(u=>u&&u.n?[u.b.map(v=>+(v/u.n).toFixed(1)),u.m.map(v=>+(v/u.n).toFixed(1)),+(u.k/u.n).toFixed(1)]:null)(window.__thu),id:M.id,state:g.state,why:C.failWhy||'',t:Math.round(g.time),wi:C.wi+1,phase:C.phase,treo:st.treo||0,rows:st.rows,log,bonus:C.bonus,
  quan:Object.entries(live().reduce((o,d)=>(o[d.type]=(o[d.type]||0)+1,o),{})).map(e=>e.join(':')).join(' '),res:g.res.map(Math.round),
  con:alive.slice(0,12).map(m=>[m.type,Math.round(m.x-ox),Math.round(m.z),Math.round(m.hp/m.max*100)+'%',m.under?'dưới đất':'',Math.round(m.vx||0),Math.round(m.vz||0)].join(' ')),base:Math.round(g.bases[0].hp/g.bases[0].max*100)+'%'}}"""
def play(mi,limit=900,mx=260,cmd='infantry',verbose=True,k=0):
    pick(mi,cmd); pg.wait_for_timeout(700)
    js("()=>{__td.setManual(true);window.__bs=null;window.__thu=null;const b=document.querySelector('#campDlg .skip');b&&b.click();return 1}"); pg.wait_for_timeout(500)
    if js("()=>__td.game.camp.phase")=='intro': js("()=>{const b=document.querySelector('#campDlg .skip');b&&b.click();return 1}"); pg.wait_for_timeout(400)
    t0=time.time(); logs=[]
    while time.time()-t0<limit:
        r=js(BOT,{'M':DATA[mi],'mi':mi,'ms':8000,'max':mx,'k':k}); logs+=r['log']
        if r['state']!='play' or r['treo']: break
    print(('[người mới] ' if k else '')+'=== %s · %s%s · %ds trận · %.0fs thật · phụ=%s · căn cứ %s · quân %s · tài nguyên %s'%(r['id'],r['state'],' TREO ở đợt %d (%s)'%(r['wi'],r['phase']) if r['treo'] else '',r['t'],time.time()-t0,r['bonus'],r['base'],r['quan'],r['res']),r['why'])
    for c in r['rows']: print('  đợt %2d %-22s chuẩn bị %5ss · đánh %5ss · đạt lúc %s (%s) · mất %d · kẹt %d'%(c['w'],c['ten'][:22],c['prep'],c['danh'],c['lat'],c.get('latPha'),c.get('chet',0),c.get('ket',0)))
    r.get('thu') and print('  thu nhập trung bình mỗi giây: căn cứ %s · mỏ %s · %s mỏ chạy'%tuple(r['thu']))
    print('  việc đã làm:',' | '.join(logs))
    if r['treo'] or r['state']!='won': print('  quái còn:',r['con'])
    js("()=>{__td.setManual(false);return 1}"); pg.wait_for_timeout(300)
    return r
