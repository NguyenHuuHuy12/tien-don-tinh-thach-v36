"""Chạy lần lượt bảy bộ kiểm hồi quy, in kết quả cuối của từng bộ. Khoảng 7 phút.
Dùng: python3 -I chay_hoi_quy.py [thư mục game]"""
import subprocess, sys
import pathlib
HIEN=pathlib.Path(__file__).resolve().parent; GOC=HIEN.parents[1]
trang=(sys.argv[1] if len(sys.argv)>1 else str(GOC))+'/kiem_thu.html?an'
for k in ('verify_cases','special_test','orders_test','hoc_thuyet_test','strike_test','clear_test','timer_test'):
    r=subprocess.run([sys.executable,'-I',str(HIEN/'hoi_quy'/(k+'.py')),trang],capture_output=True,text=True); print('=====',k); print('\n'.join((r.stdout+r.stderr).strip().split('\n')[-4:])[:1500],flush=True)
