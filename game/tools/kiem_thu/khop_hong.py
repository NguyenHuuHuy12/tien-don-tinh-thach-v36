"""Khớp hỏng: mọi loại quân, quái, quái đặc biệt, bốn Boss, hai Titan cùng đánh nhau và ra đủ chiêu; ở mọi khung vẽ không được có ma trận nào là NaN hoặc vô hạn.
Một khớp NaN làm cả thân biến mất trên card đồ họa thật (lỗi T-35 sau cú đấm F, bản V42 tới V42.3) trong khi máy dựng hình bằng phần mềm có thể vẫn vẽ được một phần."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
NAP=r"""async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();const g=__td.game,v=__td.view;v.skip=true;H.clear();
 const xau=(a,n)=>{for(let i=0;i<n;i++)if(!(Math.abs(a[i])<1e7))return true;return false};
 window.LOI=new Map();window.SOI=(nhan)=>{const ghi=(k)=>LOI.has(k)||LOI.set(k,nhan);
  for(const k in v.rig){const r=v.rig[k];if(r.shown>0&&xau(r.jt.data,Math.min(r.shown,r.jt.cap)*r.jt.w))ghi('lô '+k)}
  for(const q of v.scene.children){if(!q.visible||q===v.ground.group)continue;let ten='';q.traverseVisible(o=>{if(!ten&&xau(o.matrixWorld.elements,16))ten=o.name||o.type;if(!ten&&o.isSkinnedMesh){o.skeleton.update();if(xau(o.skeleton.boneMatrices,o.skeleton.bones.length*16))ten='xương của '+(o.name||o.type)}});ten&&ghi('nhóm '+(q.name||q.children[0]&&q.children[0].name||q.type)+' / '+ten)}};
 window.CHAY=(giay,nhan,fn)=>{let s=0;for(let i=0;i<giay*30;i++){fn&&fn(i);g.step(1/30);g.frStep&&g.frStep();const k=1/60;__td.view.draw(g,k);v.scene.updateMatrixWorld(true);SOI(nhan+' '+(i/30).toFixed(1)+' giây');s++}return s};return 1}"""
def bai(b):
    J,ok=b.J,b.ok; b.moi(); J(NAP); X,Z=430,225
    J("([x,z])=>{window.X0=x;window.Z0=z;H.cam(x,z,5);return 1}",[X,Z])
    for t,ch in (('titan','FQWSER'),('titan36','')):
        r=J(r"""([t,ch])=>{const g=__td.game;const o=[];for(const c of ch||'-'){H.clear();g.sandbox={god:true};for(let i=0;i<10;i++)g.step(1/30);const d=g.spawnDef(t,X0,Z0);d.x=X0;d.z=Z0;const m=H.mon('b01',X0+26,Z0);const q=[];for(let i=0;i<8;i++)q.push(H.mon(['bo','giap','doi'][i%3],X0+18+i*2,Z0+12-i*3));CHAY(1,t+' đứng');if(ch){for(const k in d.tt.cd)d.tt.cd[k]=0;o.push(c+':'+(g.ttCast(d,c)||'ra chiêu'))}CHAY(c==='R'?26:c==='-'?30:9,t+' '+c,()=>{m.hp=m.max;d.hp=d.max;m.x=X0+26;m.z=Z0})}return [o,[...LOI]]}""",[t,ch])
        ok(f'{t}: đủ chiêu, không khớp nào hỏng',not r[1],r); J("()=>LOI.clear()")
    QUAN='xa_thu ban_tia ong_phong cong_binh phao_thu xe_tang phao ten_lua phong_khong phun_lua cong_thanh sm praetor atlas typhon zephyr inferno'.split()
    QUAI='bo khuyen coc doi cu chua no giap gai te me phi phun_axit mau_bao_tu vuong_duc s04 s05 s06 s07 s08 s09 s10 s11 b01 b02 b03 b04'.split()
    for lan in range(3):
        r=J(r"""([A,B,lan])=>{const g=__td.game;H.clear();g.sandbox={god:lan<2};A.forEach((t,i)=>{for(let k=0;k<2;k++){const d=g.spawnDef(t,X0-30-(i%4)*9,Z0-44+i*5+k*3);if(d){d.x=X0-30-(i%4)*9;d.z=Z0-44+i*5+k*3}}});B.forEach((t,i)=>{const m=H.mon(t,X0+20+(i%6)*10,Z0-50+i*3.6);if(m){m.x=X0+20+(i%6)*10;m.z=Z0-50+i*3.6}});const co=new Set(g.defs.concat(g.mons).map(d=>d.type));const n=CHAY(lan<2?14:22,'trận '+lan);return [n,A.concat(B).filter(t=>!co.has(t)),g.defs.length,g.mons.length,[...LOI]]}""",[QUAN,QUAI,lan])
        ok(f'trận hỗn hợp {lan+1}: mọi loại quân, quái, Boss đều có ma trận hợp lệ ở mọi khung',not r[4],r[4] or r[:4]); J("()=>LOI.clear()")
if __name__=='__main__': C.chay('khớp hỏng',bai,(640,420))
