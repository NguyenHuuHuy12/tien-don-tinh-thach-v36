# Dùng qua choi_chuong.py và choi_giao_dien.py (cần biến GOC, js, pg có sẵn)
# Người chơi giả cho Chương 2: chỉ dùng lệnh thật (thả quân, điều quân, đánh ổ, xây, chiêu F). KHÔNG ép qua đợt, KHÔNG bấm Sẵn sàng, KHÔNG sửa máu hay tài nguyên.
# k=0 người chơi bình thường (3 giây xét một lần), k=1 người mới (chậm, mua ít).
import json,time,subprocess
DATA=json.loads(subprocess.run(['node','-e','const fs=require("fs"),R="'+str(GOC)+'/src/config/";const s=["campaign-data.js","campaign-2-maps.js","campaign-2-data.js"].map(f=>fs.readFileSync(R+f,"utf8")).join("\\n");process.stdout.write(JSON.stringify(new Function(s+";return CAMP_DATA")()))'],capture_output=True,text=True,check=True).stdout)
BOT2=r"""(A)=>{const g=__td.game,C=g.camp,M=A.M,mi=A.mi,H=Math.hypot,ox=M.ox,log=[];
 const inf=new Set(['xa_thu','ban_tia','ong_phong','cong_binh','phao_thu','praetor','inferno','atlas']),AIR=new Set(['typhon','zephyr']),STAY=new Set(['phao','ten_lua','phong_khong','cong_thanh']);
 const LD=new Set(['s04','s05','s06','s07','s08','s09','s10','s11']);
 const live=()=>g.defs.filter(d=>d.hp>0&&d.type!=='tho_mo'&&d.state!=='board'),at=(k)=>typeof k==='string'?M.marks[k]:k;
 const ord=(us,p,jit=10)=>{us=us.filter(d=>H(d.x-p.x,d.z-p.z)>jit);if(us.length)g.order(new Set(us.map(d=>d.id)),p.x,p.z)};
 if(!g.__hk){g.__hk=1;const h=g.hurt;g.hurt=function(d,v,...a){const b=d.hp,af=this.atkFrom,r=h.call(this,d,v,...a);if(b>0&&d.hp<=0&&!d.build){const k=af?af.type:'?';const q=window.__b2;if(q){q.dm=q.dm||{};q.dm[C.wi]=q.dm[C.wi]||{};q.dm[C.wi][k]=(q.dm[C.wi][k]||0)+1}}return r}}
 const S=window.__b2||(window.__b2={lastO:-9,lastB:-9,did:{},grp:new Map(),rows:[],w:-1,f:-99});
 const near=(L,p,r)=>L.filter(d=>H(d.x-p.x,d.z-p.z)<=r);
 const drop=(t,p0)=>{for(const p of [p0,{x:p0.x-20,z:p0.z-20},{x:p0.x-20,z:p0.z+20},{x:p0.x-40,z:p0.z},{x:g.bases[0].x+42,z:g.bases[0].z-26},{x:g.bases[0].x+42,z:g.bases[0].z+30}])for(const [dx,dz] of [[0,0],[9,0],[-9,0],[0,9],[0,-9],[16,10],[-16,-10],[18,-8],[-18,8],[0,22],[0,-22]]){if(g.canDrop(t))return g.canDrop(t);const r=g.drop(t,p.x+dx,p.z+dz);if(r==='')return ''}return 'chặn'};
 const foes=()=>g.mons.filter(m=>m.hp>0&&!m.den&&!m.under),W=()=>M.waves[C.wi];
 /* nơi cần giữ ở từng đợt: [mốc, tỉ trọng] và nhóm cơ động */
 function posts(n){
  switch(M.id){
   case 'M07': return n<2?[['M22',1]]:[['M22',1],['M23',1.2],['M24',1]];
   case 'M08': return n===6?[['K31',2],['K30',1]]:[['K30',1.6],['K31',.7]];
   case 'M09': return n===1?[['M27',1]]:n===4||n===7?[['M27',1],['H39',1],['H40',1]]:[['K33',1],['K34',1],['M27',.8]];
   case 'M10': return !A.k&&n===3&&!g.mines.some(m=>m.held)?[['M29',.8],['K35',1],['K36',1],['K37',.8],['K38',.8]]:[['K35',1],['K36',1],['K37',.8],['K38',.8]];
   case 'M11': return n<6?[['K39',1],['K40',1],['K41',1]]:n===6?[[{x:ox+296,z:210},1],[{x:ox+296,z:400},1]]:[['K42',1],['K43',1],...(n>=8?[['M31',.5],['M32',.5]]:[])];
   case 'M12': {const d=['N22','N24','N23'].map(k=>g.mons.find(m=>m.den===k&&m.hp>0)).filter(Boolean)[0];
     if(n<=5||n===8||n===10||n===11||n===13)return n===1?[['K44',1]]:[['K44',1.6],['M33',.7],['M34',.7]];
     if(n>=14)return [['X44',1]];
     return d?[[{x:d.x-20,z:d.z+(d.z<200?12:d.z>400?-12:0),den:d.den},1.7],['K44',1]]:[['K44',1]];}
  }}
 const d3=(us)=>{const k=near(us,at('X44'),44);return k.length>0&&k.length<=8&&((S.w3=(S.w3||0)+1),(C.well||0)<60)};
 function act(){
  const w=W();if(!w||C.phase==='done')return;const n=C.wi+1,T=g.time,L=live(),base=g.bases[0],F=foes(),id=M.id+'.'+n,first=!S.did[id];S.did[id]=(S.did[id]||0)+1;
   /* hết thợ: làm theo dòng nhắc đỏ trên màn hình, xây một Nhà Máy Khai Thác cạnh căn cứ */
   if(g.noMiner&&g.noMiner()){if(window.__nmT==null||window.__nmT>T)window.__nmT=T;if(T-window.__nmT>=(A.k?15:6)){const B=g.bases[0];let xong=0;for(let R=36;R<=130&&!xong;R+=8)for(let a=0;a<6.28;a+=0.4)if(g.build('nha_khai_thac',Math.round(B.x+Math.cos(a)*R),Math.round(B.z+Math.sin(a)*R))===''){xong=1;break}xong&&log.push('hết thợ: xây Nhà Máy Khai Thác ở giây '+Math.round(T))}}else window.__nmT=null;
  /* bài đầu: đúng thao tác được hướng dẫn */
  if(M.id==='M08'&&n===1&&first)log.push('thả N ở D21: '+(drop('phong_khong',at('D21'))||'ok'));
  if(M.id==='M08'&&n===2&&first){ord(L.filter(d=>AIR.has(d.type)),at('D23'));log.push('T21 tới D23; N2: '+(drop('phong_khong',at('D22'))||'ok'))}
  let P=posts(n).map(([k,q])=>({...at(k),k:typeof k==='string'?k:'',q,den:at(k).den}));
  const mob=L.filter(d=>!STAY.has(d.type)&&!AIR.has(d.type)),air=L.filter(d=>AIR.has(d.type));
  /* chia nhóm ổn định: mỗi đơn vị gắn một nơi, đổi khi danh sách nơi đổi */
  const key=P.map(p=>p.k+Math.round(p.x)).join();if(S.key!==key){S.key=key;S.grp.clear()}
  const tot=P.reduce((a,p)=>a+p.q,0),cnt=P.map(()=>0);for(const d of mob){const i=S.grp.get(d.id);if(i!=null)cnt[i]++}
  for(const d of mob)if(S.grp.get(d.id)==null){let b=0,bs=1e9;P.forEach((p,i)=>{const s=cnt[i]/(mob.length*p.q/tot+.01)*60+H(d.x-p.x,d.z-p.z)*.25;s<bs&&(bs=s,b=i)});S.grp.set(d.id,b);cnt[b]++}
  if(T-S.lastO>(A.k?5:3)){S.lastO=T;
   /* nơi nào bị áp sát: nhóm mạnh nhất gần đó và xe tăng tới tiếp ứng */
   const thr=P.map(p=>near(F,p,75).reduce((a,m)=>a+(m.r>5?4:1),0)),me=P.map(p=>near(mob,p,45).length);
   let hot=-1,hs=2;thr.forEach((t,i)=>{const s=t-me[i]*.9;s>hs&&(hs=s,hot=i)});
   const bf=near(F,base,120).sort((p,q)=>H(p.x-base.x,p.z-base.z)-H(q.x-base.x,q.z-base.z))[0];
   const lead=C.mons.filter(m=>m.hp>0&&(LD.has(m.type)||/^b0[1-4]$/.test(m.type))&&g.canSee(m)).sort((a,b)=>H(a.x-base.x,a.z-base.z)-H(b.x-base.x,b.z-base.z))[0];
   P.forEach((p,i)=>{let us=mob.filter(d=>S.grp.get(d.id)===i),go={x:p.x-(M.id==='M07'?0:8),z:p.z};
     const v=us.filter(d=>d.type==='xe_tang'||d.type==='sm'||d.type==='praetor'||d.type==='atlas'),r=us.filter(d=>!v.includes(d));
     if(bf&&(thr[i]<2||i===0&&near(F,base,70).length>4)){ord(us,{x:bf.x+(base.x-bf.x)*.3,z:bf.z+(base.z-bf.z)*.3},14);return}
     if((!A.k||n===M.waves.length)&&lead&&H(lead.x-p.x,lead.z-p.z)<(lead.type[0]==='b'?190:130)&&!(M.id==='M12'&&n===15&&d3(us))){g.attackDen||0;ord(us,{x:lead.x+(p.x-lead.x)*.25,z:lead.z+(p.z-lead.z)*.25},16);return}
     if(p.den){const m=g.mons.find(q=>q.den===p.den&&q.hp>0);if(m&&near(us,m,120).length>us.length*.5&&g.attackDen){g.attackDen(new Set(us.map(d=>d.id)),m);return}}
     if(!A.k&&hot>=0&&hot!==i&&thr[i]<1&&v.length)ord(v,P[hot],18);else ord(v,go,14);
     ord(r.filter(d=>d.state!=='move'),go,16)});
   /* máy bay: tới xưởng hoặc nơi có nhiều quái bay nhất */
   if(air.length&&(M.id!=='M08'||n>2)){const fl=F.filter(m=>(m.alt||0)>5);const c=fl[0];if(c)ord(air,{x:c.x,z:c.z},24);else ord(air,M.id==='M08'?at('D22'):{x:base.x+60,z:base.z},40)}
   /* phòng không: một nửa đi theo nhóm chính; nơi có quái bay mà ngoài tầm thì kéo khẩu gần nhất tới */
   {const aa=L.filter(d=>d.type==='phong_khong');if(aa.length&&M.id!=='M08'){if(!S.did['aa'+key]){S.did['aa'+key]=1;aa.forEach((d,i)=>{const p=i%2?{x:base.x+30,z:base.z+14}:{x:P[0].x-22,z:P[0].z+8};ord([d],p,26)})}
     if(!A.k){const fl=F.filter(m=>(m.alt||0)>5&&m.tu&&g.canSee(m)&&!aa.some(d=>H(d.x-m.x,d.z-m.z)<100))[0];if(fl&&T-(S.aaT||-99)>12){S.aaT=T;const d=aa.sort((a,b)=>H(a.x-fl.x,a.z-fl.z)-H(b.x-fl.x,b.z-fl.z))[0];ord([d],{x:fl.tu.x-20,z:fl.tu.z},20)}}}}
   /* pháo: đứng sau nơi giữ chính */
   if(!S.did['ph'+key]){S.did['ph'+key]=1;const ph=L.filter(d=>d.type==='phao');const q=M.id==='M12'&&P[0].den?P[0]:P.length>1?{x:P.reduce((a,p)=>a+p.x,0)/P.length-40,z:P.reduce((a,p)=>a+p.z,0)/P.length}:{x:P[0].x-60,z:P[0].z};if(M.id!=='M09')ord(ph,{x:Math.max(base.x+24,q.x),z:q.z},30)}
  }
  /* chiêu F khi quái đông */
  if(T-S.f>40&&g.strike&&g.strike.charges>0){const c=F.filter(m=>g.canSee(m)).map(m=>[near(F,m,22).reduce((a,q)=>a+(q.r>5?4:1),0),m]).sort((a,b)=>b[0]-a[0])[0];if(c&&c[0]>=(A.k?14:9)){const r=g.cmd==='infantry'?g.steelRain(c[1].x-20,c[1].z):g.strikeAt(c[1].x,c[1].z);S.f=T;S.nf=(S.nf||0)+1}}
  /* mua quân */
  const cd=A.k?8:3;if(T-S.lastB>cd&&T>4){S.lastB=T;const nn=t=>L.filter(d=>d.type===t).length,R=g.res;
   const bd=near(F,base,110).length>2,wk=bd?{x:base.x+56,z:base.z}:P.map(p=>[near(L,p,60).length/p.q+(p.den?3:0),p]).sort((a,b)=>a[0]-b[0])[0][1],p={x:Math.max(ox+30,wk.x-26),z:wk.z};
   const fly=F.some(m=>(m.alt||0)>5)||Object.keys(w.roster||{}).some(x=>/Axit|Dực|Bào Tử|Dơi|Phi/.test(x))||M.id==='M08';
   const aaMax=M.id==='M08'?5:3;
   if(fly&&nn('phong_khong')<aaMax&&R[0]>=220&&R[1]>=130&&R[2]>=90){const q=M.id==='M08'?['D21','D22','D23'].map(k=>[near(L.filter(d=>d.type==='phong_khong'),at(k),40).length,k]).sort((a,b)=>a[0]-b[0])[0][1]:null;const b=q?at(q):M.id==='M07'?at('M23'):M.id==='M09'?at('M27'):M.id==='M12'?{x:P[0].x-24,z:P[0].z}:base;return void drop('phong_khong',{x:b.x-14,z:b.z+10})}
   if(M.id==='M08'&&nn('cong_binh')<2&&n>2&&g.works.some(w=>w.dep&&w.hp<w.max*.7)&&!g.canDrop('cong_binh')){const w=g.works.filter(w=>w.dep&&w.hp>0).sort((a,b)=>a.hp-b.hp)[0];return void drop('cong_binh',{x:w.x+12,z:w.z+12})}
   const want=[];if(!A.k){nn('xe_tang')<8&&want.push('xe_tang');nn('phao')<4&&want.push('phao')}
   if(R[0]>700&&R[1]>380&&R[2]>300)want.unshift('xe_tang');
   (nn('ong_phong')*2.4<nn('xa_thu')?['ong_phong','xa_thu']:['xa_thu','ong_phong']).forEach(t=>want.push(t));
   if(A.k&&!(R[0]>=300&&R[1]>=150))return;
   if(!A.k&&mob.length>=10&&nn('xe_tang')<8&&R[0]<340&&n>1)return;   /* để dành cho xe tăng */
   for(const t of want)if(!g.canDrop(t)){drop(t,t==='phao'?{x:Math.max(base.x+20,p.x-40),z:p.z}:p);break}}
 }
 const T1=performance.now();let hang=0;
 while(g.state==='play'&&performance.now()-T1<A.ms){
  g.step(1/30);
  for(const e of g.events)if(e.k==='campradio')log.push('['+(C.wi+1)+'] '+e.who+': '+e.text.slice(0,60));
  g.events.length=0;
  if(S.w!==C.wi){S.w=C.wi;S.cur={w:C.wi+1,ten:W()?.title,prep:null,danh:null,lat:null,l0:C.st.lostN,t0:g.time};S.rows.push(S.cur)}
  const c=S.cur;if(c){if(c.lat==null&&C.latch){c.lat=+(g.time-c.t0).toFixed(1);c.lp=C.phase}
   if(c.prep==null&&C.phase==='wave')c.prep=+(g.time-c.t0).toFixed(1);
   if(c.prep!=null&&c.danh==null&&C.phase!=='wave')c.danh=+(g.time-c.t0-c.prep).toFixed(1);
   c.ai=S.dm&&S.dm[C.wi]?Object.entries(S.dm[C.wi]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(e=>e.join(':')).join(' '):'';c.chet=C.st.lostN-c.l0;c.quan=live().length;c.can=Math.round(g.bases[0].hp/g.bases[0].max*100);if(g.time-c.t0>A.max){hang=1;break}}
  if(Math.floor(g.time)!==Math.floor(g.time-1/30)){act();if(g.incomeOf){const u=window.__thu||(window.__thu={n:0,b:[0,0,0],m:[0,0,0],k:0});u.n++;for(let r=0;r<3;r++){const v=g.incomeOf(r);u.b[r]+=v[0];u.m[r]+=v[1]}u.k+=g.mines.filter(m=>m.on&&m.drill>0).length}}
 }
 return {thu:(u=>u&&u.n?[u.b.map(v=>+(v/u.n).toFixed(1)),u.m.map(v=>+(v/u.n).toFixed(1)),+(u.k/u.n).toFixed(1)]:null)(window.__thu),id:M.id,state:g.state,why:C.failWhy||'',t:Math.round(g.time),wi:C.wi+1,phase:C.phase,treo:hang,rows:S.rows,log,bonus:C.bonus,st:C.st,F:S.nf||0,res:g.res.map(Math.round),say:hang?JSON.stringify([C.hold,C.latch,C.spawnedAll]):'',
  quan:Object.entries(live().reduce((o,d)=>(o[d.type]=(o[d.type]||0)+1,o),{})).map(e=>e.join(':')).join(' '),mo:g.mines.map(m=>m.id+(m.held?'+':'-')).join(' '),
  con:C.mons.filter(m=>m.hp>0).slice(0,10).map(m=>[m.type,Math.round(m.x-ox),Math.round(m.z),Math.round(m.hp/m.max*100)+'%',m.cg||'',m.under?'dưới đất':''].join(' ')),base:Math.round(g.bases[0].hp/g.bases[0].max*100)+'%'}}"""
def play2(mi,limit=1500,mx=420,cmd='infantry',k=0):
    js("()=>{localStorage.setItem('tdtt_camp',JSON.stringify({all:1}));document.querySelector('#goCamp').click();return 1}"); pg.wait_for_timeout(200)
    js("(c)=>{document.querySelector('#campTabs [data-ch=\"'+c+'\"]').click();return 1}",2 if mi>5 else 1); pg.wait_for_timeout(150)
    js("(i)=>{document.querySelector('#campGrid [data-i=\"'+i+'\"]').click();return 1}",mi); pg.wait_for_timeout(300)
    if DATA[mi].get('pick') or mi==5: js("(k)=>{document.querySelector('#campCmd [data-k='+k+']').click();return 1}",cmd)
    pg.wait_for_function("(id)=>{const g=__td.game;return g.camp&&g.camp.id===id}",arg=DATA[mi]['id'],timeout=240000); pg.wait_for_timeout(600)
    js("()=>{__td.setManual(true);window.__b2=null;window.__thu=null;return 1}")
    for _ in range(3):
        if js("()=>__td.game.camp.phase")!='intro': break
        js("()=>{const b=document.querySelector('#campDlg .skip');b&&!b.hidden?b.click():document.querySelector('#campDlg .next.main,#campDlg .cs-card .next')?.click();return 1}"); pg.wait_for_timeout(500)
    t0=time.time(); logs=[]
    while time.time()-t0<limit:
        r=js(BOT2,{'M':DATA[mi],'mi':mi,'ms':8000,'max':mx,'k':k}); logs+=r['log']
        if r['state']!='play' or r['treo']: break
    print(('[người mới] ' if k else '')+'=== %s · %s%s · %ds trận · %.0fs thật · phụ=%s · căn cứ %s · %s · quân %s · tài nguyên %s · F×%d'%(r['id'],r['state'],' TREO ở đợt %d (%s) %s'%(r['wi'],r['phase'],r['say']) if r['treo'] else (' ('+r['why']+')' if r['why'] else ''),r['t'],time.time()-t0,r['bonus'],r['base'],r['mo'],r['quan'],r['res'],r['F']),flush=True)
    for c in r['rows']: print('  đợt %2d %-24s chuẩn bị %5ss · đánh %5ss · đạt lúc %s (%s) · mất %d · còn %d quân · căn cứ %d%% · do %s'%(c['w'],c['ten'][:24],c['prep'],c['danh'],c['lat'],c.get('lp'),c.get('chet',0),c.get('quan',0),c.get('can',0),c.get('ai','')))
    r.get('thu') and print('  thu nhập trung bình mỗi giây: căn cứ %s · mỏ %s · %s mỏ chạy'%tuple(r['thu']))
    s=r['st']; print('  số liệu: mất %d lính, %d thợ, %d công trình · quặng %d · chỉ huy %d (nhanh %d) · Boss %d · mỏ mất %d lần · ổ %d'%(s['lostN'],s['thoN'],s['tru'],sum(s['mined']),s['lead'],s['fast'],s['boss'],s['mineLost'],s['den']))
    print('  bộ đàm và việc làm:'); [print('    ',q) for q in logs]
    if r['treo'] or r['state']!='won': print('  quái còn:',r['con'])
    js("()=>{__td.setManual(false);return 1}"); pg.wait_for_timeout(300)
    return r
