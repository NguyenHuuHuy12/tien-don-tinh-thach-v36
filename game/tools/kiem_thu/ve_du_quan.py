"""Quân, công trình, khoang rơi có được vẽ đủ không khi trận đông (V59.1). Đếm số suất vẽ của từng loại trong một khung hình rồi so với số có thật trong trận.
Dùng: python3 tools/kiem_thu/ve_du_quan.py [loai | goi]"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
DEM="""()=>{const g=__td.game,v=__td.view,co={};for(const d of g.defs)if(d.hp>0&&!d.lc)co[d.type]=(co[d.type]||0)+1;for(const w of g.works)if(w.hp>0)co[w.type]=(co[w.type]||0)+1;
 for(const m of g.mons)if(m.hp>0&&!m.under)co[m.type]=(co[m.type]||0)+1;
 const o={};for(const k in co)if(v.rig[k])o[k]=[co[k],v.rig[k].shown,v.rig[k].cap];
 o._khoang=[g.pods.length+g.stored.length+g.rising.length,v.rig.pod.shown,v.rig.pod.cap];o._tong=g.defs.filter(d=>d.hp>0).length;return o}"""
THIEU="(o)=>Object.entries(o).filter(([k,q])=>!/^(_tong|o_quai|tho_mo|chinh_uy|si_quan|praetor|inferno|atlas|titan)/.test(k)&&q[1]<q[0])" # các loại này có lưới riêng từng con hoặc đứng ngoài khung hình
K=sys.argv[1] if len(sys.argv)>1 else ''
def bai(b):
    J,ok=b.J,b.ok
    def dem(ten):
        J("()=>{__td.frame(1/60);return 1}"); o=J(DEM); t=J(THIEU,o); ok(ten,not t,{'thiếu':t} if t else {k:q for k,q in o.items() if k!='_khoang'}); return o
    b.moi(); J("()=>{const v=__td.view,B=__td.game.bases[0];v.minZoom&&0;H.cam(B.x+60,B.z,1);return 1}")
    P="""([t,n])=>{const g=__td.game,B=g.bases[0],p=g.map.nearestOk(B.x+80,B.z,3,80);let k=0;for(let i=0;i<n;i++){const d=g.spawnDef(t,p[0]+(i%24-12)*3,p[1]+((i/24|0)-6)*4);d&&(d.born=undefined,k++)}return k}"""
    XOA="()=>{const g=__td.game;g.defs=g.defs.filter(d=>d.type==='tho_mo');return 1}"
    for t,n in () if K=='goi' else (('xa_thu',400),('ong_phong',400),('ban_tia',400),('cong_binh',400),('phao_thu',200)):
        J(P,[t,n]); dem(f'[nội bộ] {n} {t} cùng loại hiện đủ'); 
        if t=='xa_thu': b.anh('ve_400_xa_thu')
        J(XOA)
    for t,n in () if K=='goi' else (('xa_thu',180),('ong_phong',90),('ban_tia',60),('phao',10),('phong_khong',12),('xe_tang',8),('ten_lua',6),('phun_lua',4),('chinh_uy',6)): J(P,[t,n])
    dem('[nội bộ] đội hình trộn hiện đủ'); J(XOA)
    if K=='loai': return
    # triệu hồi thật: gọi liên tiếp nhiều tổ cho tới khi đủ quân, đếm cả lúc khoang đang rơi lẫn lúc đã đáp
    n=J("""()=>{const g=__td.game,B=g.bases[0];g.res=[1e6,1e6,1e6];let k=0,l='';for(let i=0;i<60;i++){const p=g.map.nearestOk(B.x+60+(i%8)*16,B.z-60+(i/8|0)*16,3,60);const r=g.drop('xa_thu',p[0],p[1]);r?l=r:k++}return [k,g.pods.length,l]}"""); print('  gọi được',n)
    xau=[]; o=None
    for i in range(10):
        J("()=>{H.st(.8);__td.frame(1/60);return 1}"); o=J(DEM); t=J(THIEU,o)
        if t: xau.append((round(i*.8,1),t))
        if i==4: b.anh('ve_dang_goi')
    b.anh('ve_goi_xong'); ok('[nội bộ] đang gọi nhiều tổ: khoang và quân hiện đủ ở mọi thời điểm',not xau and o['_tong']>300,xau[:3] or o); J(XOA)
    # quái không có ảnh chụp sẵn mà vượt chỗ vẽ có sẵn
    J("""()=>{const g=__td.game,B=g.bases[0];for(const [t,n] of [['cu',60],['me',24],['phi',50],['s04',16]])for(let i=0;i<n;i++)H.mon(t,B.x+90+(i%12)*6,B.z-50+(i/12|0)*10,1);return 1}"""); dem('[nội bộ] quái to vượt chỗ vẽ có sẵn hiện đủ'); J("()=>{for(const m of __td.game.mons)if(!m.den)m.hp=0;H.st(.1);return 1}")
    # công trình tới đúng giới hạn của Tướng Công trình
    J("""()=>{const g=__td.game,B=g.bases[0];g.defs=g.defs.filter(d=>d.type==='tho_mo');g.cmd='construction';g.cmdC=null;let i=0;for(const [t,n] of [['tru',12],['lo_cot',9],['sieu_phao',4],['nha_khai_thac',12],['sua_chua',6],['quan_sat',4]])for(let k=0;k<n;k++,i++){g.raise(t,B.x+40+(i%10)*12,B.z-60+(i/10|0)*14);g.works.at(-1).prog=1}return 1}""")
    dem('[nội bộ] công trình tới giới hạn hiện đủ'); b.anh('ve_cong_trinh')
if __name__=='__main__': C.chay('Vẽ đủ quân',bai,(1533,709))
