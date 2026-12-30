"""Gom nhật ký của choi_chuong.py thành bảng cho tài liệu Chương 2.
Dùng: python3 -I ket_qua_choi.py <tệp ra .json> <nhật ký 1> [nhật ký 2…]  (nhật ký sau ghi đè nhật ký trước cho cùng màn, kiểu, tướng)"""
import re,sys,json
R={}
for f in sys.argv[2:]:
    tuong='infantry'; cur=None
    for l in open(f,encoding='utf-8'):
        m=re.match(r'## (\d) (\S+) (\d)(?: (\w+))? \d\d:',l)
        if m: tuong=m.group(4) or 'infantry'; continue
        m=re.match(r'(\[người mới\] )?=== (M\d\d) · (\w+)(.*?) · (\d+)s trận .*?phụ=(\w+) · căn cứ (\S+)',l)
        if m:
            moi,ma,kq,them,t,phu,cc=m.groups(); t=int(t); cur=(ma,bool(moi),tuong)
            R[cur]=dict(kieu=('Người mới (chậm, mua ít)' if moi else 'Bình thường')+(', Tướng Pháo binh' if tuong=='artillery' else ', Tướng Bộ binh' if ma=='M12' else ''),kq={'won':'thắng','lost':'thua'}.get(kq,'chưa xong'),tg=f'{t//60} phút {t%60:02d}',cc=cc,phu='đạt' if phu=='True' else 'không')
        m=re.search(r'số liệu: mất (\d+) lính, (\d+) thợ, (\d+) công trình',l)
        if m and cur: R[cur].update(linh=m.group(1),tho=m.group(2),ct=m.group(3))
o={}
for (ma,moi,tuong) in sorted(R): o.setdefault(ma,[]).append(R[(ma,moi,tuong)])
json.dump(o,open(sys.argv[1],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
for k,v in o.items():
    for r in v: print(k,r)
