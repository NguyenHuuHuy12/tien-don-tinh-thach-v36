"""Dựng thế giới Chương 2: sáu bản đồ 900 × 600 mới hoàn toàn, xếp thành dải 5400 × 600 cùng định dạng với bản đồ gốc.
Chạy:  python3 -B tao_ban_do.py <thư mục ra> [ma màn,…]     (ra: dữ liệu nén cho game, ảnh xem nhanh, bảng kiểm đường đi)"""
import sys, json, zlib, base64, pathlib
import numpy as np, cv2
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from thu_vien import *

def man7():
    """Vành Đai Quặng: ba thung lũng song song, mỗi thung lũng một mỏ; hai đường tắt nối giữa; sông lửa ba cầu ở phía đông."""
    m = Map("M07", 71); m.vien(15, 24)
    m.can_cu("Q5T", 96, 300, 0)
    m.mo("M22", 338, 116, 0); m.mo("M23", 498, 306, 1); m.mo("M24", 352, 488, 2)
    m.loi([(96, 300), (176, 226), (258, 142), (338, 116), (470, 104), (600, 122), (740, 108), (872, 104)], 34)
    m.loi([(96, 300), (220, 306), (360, 300), (498, 306), (640, 300), (760, 308), (872, 300)], 36)
    m.loi([(96, 300), (176, 380), (262, 468), (352, 488), (480, 504), (610, 482), (740, 500), (872, 496)], 34)
    m.loi([(404, 120), (436, 206), (486, 290)], 25); m.loi([(410, 492), (440, 404), (486, 322)], 25)
    m.song_da([(196, 206), (262, 214), (330, 206), (396, 212)], 25, 23); m.song_da([(470, 206), (560, 214), (640, 206)], 26, 24); m.song_da([(722, 208), (800, 202), (884, 208)], 25, 22)
    m.song_da([(196, 392), (262, 386), (330, 396), (396, 388)], 25, 23); m.song_da([(476, 400), (560, 392), (640, 402)], 26, 24); m.song_da([(722, 400), (800, 404), (884, 398)], 25, 22)
    m.cao_diem("H31", 330, 210, 24, 1, (-78, 84), 30); m.cao_diem("H32", 334, 392, 24, 1, (80, -84), 30); m.cao_diem("H33", 590, 210, 24, 1, (90, -92), 30)
    m.song_lua([(700, 0), (682, 90), (706, 200), (680, 300), (704, 398), (678, 500), (694, 599)], 24, [(684, 106, 0), (680, 304, 0), (680, 497, 0)])
    for k, x, z in (("L25", 684, 106), ("L26", 680, 304), ("L27", 680, 497)): m.moc(k, "L", x, z, 14, "Cầu đá")
    for k, x, z in (("K28", 430, 196), ("K29", 434, 412)): m.moc(k, "K", x, z, 14, "Khe tắt")
    for k, x, z in (("X21", 868, 104), ("X22", 868, 300), ("X23", 868, 496)): m.moc(k, "X", x, z, 14, "Cửa ra quân")
    m.ho(212, 100, 44, 28, MUD); m.ho(208, 506, 48, 30, MUD); m.ho(560, 60, 34, 20, ACID); m.ho(560, 546, 40, 22, ACID)
    m.xac_tau(566, 440, 58, 24, 13); m.xac_tau(250, 556, 36, -12, 9)
    for x, z, r in ((420, 80, 40), (560, 300, 46), (430, 540, 44), (270, 60, 34), (800, 250, 50), (800, 350, 44), (150, 160, 30), (150, 440, 30)): m.tinh_the(x, z, r)
    m.tan_tich(610, 336, 20, 16)
    for x, z in ((600, 160), (610, 450), (770, 140), (770, 460), (640, 60), (760, 560)): m.than_hong(x, z, 6)
    m.ngau_nhien(26); return m

def man8():
    """Cao Nguyên Gió: lòng chảo có vách bao quanh, hai cửa đi bộ, bốn cao điểm; phía đông là các sống đá song song bị gió bào."""
    m = Map("M08", 82); m.tren_khong = {"X24", "X26"}; m.vien(15, 24)
    m.can_cu("Q6N", 150, 300, 1); m.mo("M25", 174, 392, 0); m.mo("M26", 470, 330, 2)
    m.trong(200, 300, 96); m.trong(258, 170, 34); m.trong(236, 420, 36)
    m.loi([(150, 300), (280, 300), (356, 300), (470, 330), (600, 316), (740, 296), (872, 300)], 38)
    m.loi([(236, 420), (300, 482), (372, 520), (470, 548), (600, 540), (740, 520), (872, 500)], 32); m.loi([(236, 420), (200, 340)], 40)
    m.loi([(258, 170), (210, 240)], 40); m.loi([(470, 330), (560, 200), (700, 130), (872, 110)], 32); m.loi([(620, 316), (610, 430), (600, 540)], 28)
    m.song_da([(60, 130), (120, 92), (200, 66), (300, 78), (352, 130), (368, 200), (364, 262)], 27, 26)
    m.song_da([(364, 340), (360, 410), (330, 446)], 26, 26); m.song_da([(262, 506), (180, 516), (100, 482), (56, 430)], 27, 26)
    m.cao_diem("H34", 178, 112, 24, 2, (82,), 52); m.cao_diem("H35", 330, 214, 22, 1, (165,), 32); m.cao_diem("H36", 322, 382, 22, 1, (195,), 32); m.cao_diem("H37", 140, 456, 22, 1, (-62,), 34)
    for i, x in enumerate((440, 520, 610, 700, 790)):
        a = 40 + 14 * (i % 2); m.song_da([(x + 46, 44 + a), (x + 6, 150 + a)], 15, 20); m.song_da([(x + 40, 372 + (i % 2) * 26), (x + 4, 470 + (i % 2) * 14)], 15, 20)
    m.cao_diem("H38", 640, 232, 22, 1, (140,), 34)
    for k, x, z, n in (("D21", 258, 170, "Kho tiếp tế Bắc"), ("D22", 292, 300, "Kho tiếp tế Giữa"), ("D23", 236, 420, "Kho tiếp tế Nam")): m.moc(k, "D", x, z, 15, n)
    for k, x, z in (("K30", 358, 300), ("K31", 300, 484)): m.moc(k, "K", x, z, 16, "Cửa lòng chảo")
    for k, x, z in (("X24", 440, 26), ("X25", 868, 200), ("X26", 480, 574), ("X27", 868, 300), ("X28", 868, 500)): m.moc(k, "X", x, z, 14, "Hướng quái tới")
    m.ho(700, 420, 40, 26, ACID); m.ho(430, 250, 26, 18, MUD); m.xac_tau(560, 372, 52, -30, 12)
    for x, z, r in ((90, 220, 34), (90, 380, 34), (420, 400, 40), (560, 260, 40), (760, 220, 46), (780, 430, 44), (520, 480, 36), (300, 130, 26)): m.tinh_the(x, z, r)
    m.tan_tich(420, 330, 14, 18); m.ngau_nhien(22); return m

def man9():
    """Vùng Đất Chết: hồ axit lớn giữa bản đồ, giàn khoan trên đảo khô, ba đường đất hẹp; bùn chắn hai cánh, khe lửa phía đông."""
    m = Map("M09", 93); m.vien(15, 23)
    m.can_cu("Q7T", 86, 300, 0); m.mo("M27", 456, 300, 2); m.trong(456, 300, 50); m.mo("M28", 210, 520, 1)
    m.loi([(86, 300), (190, 296), (262, 306), (340, 296), (456, 300)], 30)
    m.loi([(456, 300), (548, 236), (640, 178), (750, 150), (872, 130)], 30); m.loi([(456, 300), (548, 372), (640, 430), (750, 462), (872, 476)], 30)
    m.loi([(86, 300), (128, 190), (212, 104), (330, 62), (480, 58), (620, 66), (750, 100), (820, 140)], 30); m.loi([(86, 300), (120, 410), (210, 520), (340, 548), (480, 544), (620, 536), (760, 500)], 30)
    m.loi([(760, 150), (776, 300), (760, 462)], 30)
    m.ho(446, 300, 214, 168, ACID, 0.63, [(456, 300, 54)]); m.ho(662, 304, 84, 74, ACID, 0.5)
    # hai dải nước cạn từ bờ (A21, A22) ra đảo: quái lội được, lính lội thì mất máu
    for p in ([(420, 168), (430, 214), (444, 256)], [(440, 436), (434, 394), (448, 346)]):
        d, _ = cach_duong(p, XX, ZZ); m.c[(d < 15 * (0.8 + 0.5 * m.n1)) & (m.c == DEEP)] = ACID
    m.ho(230, 130, 74, 44, MUD); m.ho(150, 430, 60, 36, MUD); m.ho(380, 520, 80, 34, MUD); m.ho(600, 90, 60, 30, MUD); m.ho(560, 500, 58, 30, MUD); m.ho(800, 300, 40, 60, MUD)
    m.cao_diem("H39", 250, 226, 22, 1, (118,), 32); m.cao_diem("H40", 250, 380, 22, 1, (-118,), 32); m.cao_diem("H41", 700, 236, 20, 1, (-70,), 30)
    for x, z, a, b in ((700, 80, 20, 14), (690, 540, 22, 14), (820, 210, 18, 22), (826, 400, 18, 20), (560, 150, 12, 10), (330, 120, 14, 10)): m.ho(x, z, a, b, LAVA)
    for p in ([(300, 24), (420, 30)], [(520, 24), (640, 22)], [(420, 578), (560, 580)]): m.song_da(p, 16, 20)
    for k, x, z, n in (("K32", 262, 304, "Đường đất Tây"), ("K33", 560, 230, "Đường đất Đông Bắc"), ("K34", 560, 380, "Đường đất Đông Nam")): m.moc(k, "K", x, z, 15, n)
    for k, x, z in (("X29", 868, 130), ("X30", 868, 476), ("A21", 420, 176), ("A22", 440, 428)): m.moc(k, "X" if k[0] == "X" else "A", x, z, 14, "Hướng quái tới" if k[0] == "X" else "Bờ hồ axit")
    m.xac_tau(330, 440, 44, 40, 11)
    for x, z, r in ((60, 180, 30), (60, 420, 26), (420, 40, 30), (820, 60, 34), (820, 540, 34), (180, 200, 30)): m.tinh_the(x, z, r)
    for x, z in ((740, 60), (750, 560), (850, 260), (850, 350), (600, 130)): m.than_hong(x, z, 7)
    m.ngau_nhien(20, (6, 12), (9, 17)); return m

def man10():
    """Lòng Chảo Vọng: căn cứ ở chính giữa, bốn cửa bốn hướng, đường vành đai bên ngoài nối mọi cửa."""
    m = Map("M10", 104); m.vien(15, 25)
    m.can_cu("Q8N", 450, 300, 1); m.trong(450, 300, 92); m.mo("M29", 206, 150, 0); m.mo("M30", 694, 452, 2)
    v = [(190, 300), (206, 150), (330, 92), (450, 84), (580, 92), (690, 150), (716, 300), (694, 452), (570, 512), (450, 520), (320, 510), (206, 450), (190, 300)]
    m.loi(v, 36); m.loi([(450, 300), (330, 300), (190, 300), (30, 300)], 38); m.loi([(450, 300), (570, 300), (716, 300), (872, 300)], 38); m.loi([(450, 300), (450, 180), (450, 84), (450, 26)], 36); m.loi([(450, 300), (450, 420), (450, 520), (450, 574)], 36)
    for p in ([(206, 150), (40, 50)], [(690, 150), (862, 50)], [(694, 452), (862, 552)], [(206, 450), (40, 552)]): m.loi(p, 32)
    for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        m.song_da([(450 + sx * 34, 300 + sz * 138), (450 + sx * 92, 300 + sz * 122), (450 + sx * 136, 300 + sz * 84), (450 + sx * 148, 300 + sz * 34)], 25, 26)
        m.song_da([(450 + sx * 190, 300 + sz * 60), (450 + sx * 206, 300 + sz * 116)], 18, 20); m.song_da([(450 + sx * 330, 300 + sz * 40), (450 + sx * 372, 300 + sz * 150)], 20, 22); m.song_da([(450 + sx * 60, 300 + sz * 250), (450 + sx * 190, 300 + sz * 268)], 16, 22)
    m.cao_diem("H42", 362, 226, 21, 1, (40,), 30); m.cao_diem("H43", 538, 226, 21, 1, (140,), 30); m.cao_diem("H44", 538, 374, 21, 1, (-140,), 30); m.cao_diem("H45", 362, 374, 21, 1, (-40,), 30)
    m.cao_diem("H46", 116, 200, 20, 1, (20,), 28); m.cao_diem("H47", 784, 398, 20, 1, (200,), 28)
    for k, x, z, n in (("K35", 326, 300, "Cửa Tây"), ("K36", 574, 300, "Cửa Đông"), ("K37", 450, 176, "Cửa Bắc"), ("K38", 450, 424, "Cửa Nam")): m.moc(k, "K", x, z, 16, n)
    for k, x, z in (("X31", 44, 54), ("X32", 858, 54), ("X33", 858, 548), ("X34", 44, 548), ("X35", 30, 300), ("X36", 870, 300), ("X37", 450, 26), ("X38", 450, 574)): m.moc(k, "X", x, z, 14, "Hướng quái tới")
    m.ho(300, 200, 30, 20, MUD); m.ho(600, 400, 30, 20, MUD); m.ho(330, 440, 26, 18, ACID); m.ho(600, 160, 26, 18, ACID); m.xac_tau(110, 420, 48, 70, 12)
    for x, z, r in ((120, 100, 40), (780, 100, 40), (780, 500, 40), (120, 500, 40), (300, 60, 34), (600, 60, 34), (300, 550, 34), (600, 550, 34), (840, 200, 36), (60, 420, 30)): m.tinh_the(x, z, r)
    m.tan_tich(716, 240, 16, 14); m.ngau_nhien(20); return m

def man11():
    """Đồn Cũ: tuyến ngoài ba cửa, tuyến trong hai cửa, hai mỏ hậu phương; hai đường hầm mở ra sau lưng tuyến trong."""
    m = Map("M11", 115); m.vien(15, 25)
    m.can_cu("Q9T", 84, 300, 0); m.mo("M31", 168, 112, 1); m.mo("M32", 168, 490, 2)
    m.loi([(84, 300), (120, 200), (168, 112), (250, 60)], 34); m.loi([(84, 300), (120, 400), (168, 490), (250, 545)], 34)
    m.loi([(84, 300), (220, 270), (340, 196), (470, 160), (600, 116), (740, 110), (872, 110)], 36); m.loi([(84, 300), (220, 330), (340, 410), (470, 440), (600, 486), (740, 492), (872, 490)], 36)
    m.loi([(470, 160), (500, 300), (600, 300), (740, 300), (872, 300)], 38); m.loi([(470, 440), (500, 300)], 38); m.loi([(168, 112), (300, 150), (340, 196)], 28); m.loi([(168, 490), (300, 450), (340, 410)], 28)
    m.loi([(740, 110), (770, 300), (740, 492)], 34)
    m.song_da([(340, 20), (346, 90), (336, 150)], 24, 25); m.song_da([(340, 246), (346, 300), (338, 362)], 26, 26); m.song_da([(338, 460), (346, 520), (340, 584)], 24, 25)
    m.song_da([(600, 18), (604, 66)], 22, 24); m.song_da([(598, 164), (606, 210), (600, 252)], 25, 26); m.song_da([(600, 348), (606, 392), (598, 436)], 25, 26); m.song_da([(604, 536), (600, 584)], 22, 24)
    m.cao_diem("H48", 340, 304, 25, 2, (180,), 54); m.cao_diem("H49", 600, 208, 23, 1, (180,), 32); m.cao_diem("H50", 600, 392, 23, 1, (180,), 32)
    m.tan_tich(420, 300, 46, 40); m.tan_tich(520, 230, 18, 20); m.tan_tich(520, 370, 18, 20); m.xac_tau(430, 366, 46, 12, 11)
    for k, x, z, n in (("K39", 600, 116, "Cửa Bắc"), ("K40", 600, 300, "Cửa Giữa"), ("K41", 600, 486, "Cửa Nam"), ("K42", 340, 196, "Cửa trong Bắc"), ("K43", 340, 410, "Cửa trong Nam")): m.moc(k, "K", x, z, 17, n)
    for k, x, z, n in (("X39", 868, 110, ""), ("X40", 868, 300, ""), ("X41", 868, 490, ""), ("X42", 250, 52, "Hầm Bắc"), ("X43", 250, 552, "Hầm Nam")): m.moc(k, "X", x, z, 14, n or "Hướng quái tới")
    m.ho(700, 206, 40, 28, ACID); m.ho(700, 396, 40, 28, ACID); m.ho(246, 200, 40, 22, MUD); m.ho(250, 404, 38, 22, MUD)
    for x, z, r in ((60, 120, 36), (60, 480, 36), (480, 80, 40), (480, 520, 40), (820, 200, 44), (820, 400, 44), (260, 300, 26)): m.tinh_the(x, z, r)
    for x, z in ((660, 80), (660, 530), (800, 60), (800, 545)): m.than_hong(x, z, 7)
    m.ngau_nhien(18); return m

def man12():
    """Miệng Giếng: giếng lửa khổng lồ phía đông có đảo giữa và ba cầu, ba ổ canh giữ; phía tây là bãi đáp với cao điểm hai tầng."""
    m = Map("M12", 126); m.vien(15, 26)
    m.can_cu("Q10N", 112, 300, 1); m.mo("M33", 214, 140, 0); m.mo("M34", 214, 462, 2)
    G = (684, 300); d = np.hypot(XX - G[0], ZZ - G[1]) * (0.93 + 0.16 * m.n1)
    m.o_quai("N22", 800, 96); m.o_quai("N23", 838, 300); m.o_quai("N24", 800, 506)
    m.loi([(112, 300), (230, 300), (300, 236), (420, 262), (520, 300), (596, 300)], 40); m.loi([(112, 300), (160, 200), (214, 140), (330, 96), (470, 90), (610, 96), (720, 90), (800, 96)], 36); m.loi([(112, 300), (160, 400), (214, 462), (330, 508), (470, 512), (610, 506), (720, 512), (800, 506)], 36)
    m.loi([(230, 300), (300, 364), (420, 340), (520, 300)], 36); m.loi([(800, 96), (846, 200), (838, 300), (846, 400), (800, 506)], 36); m.loi([(520, 300), (556, 190), (610, 96)], 32); m.loi([(520, 300), (556, 410), (610, 506)], 32)
    m.loi([(748, 236), (790, 180), (800, 96)], 28); m.loi([(748, 364), (790, 420), (800, 506)], 28)
    m.trong(*G, 40)
    ring = (d > 50) & (d < 82); m.c[ring] = LAVA; m.h[ring] = -1; m.trong(*G, 48); m.c[(d <= 50)] = GROUND
    for g in (180, -46, 46):
        r = np.deg2rad(g); m.cau(G[0] + np.cos(r) * 66, G[1] + np.sin(r) * 66, g, 44, 24)
    m.mo("M35", G[0], G[1], 2); m.mines[-1]["relic"] = 1; m.marks.pop("M35")   # giàn khoan lạ trên đảo: chỉ để nhìn, không chiếm được
    m.moc("X44", "X", G[0], G[1], 40, "Miệng giếng"); m.moc("L28", "L", 618, 300, 15, "Cầu Tây"); m.moc("L29", "L", 730, 252, 15, "Cầu Đông Bắc"); m.moc("L30", "L", 730, 348, 15, "Cầu Đông Nam")
    m.cao_diem("H51", 330, 300, 26, 2, (180,), 56); m.cao_diem("H52", 460, 176, 23, 1, (150,), 34); m.cao_diem("H53", 460, 424, 23, 1, (-150,), 34)
    m.song_da([(250, 210), (330, 170), (400, 176)], 20, 22); m.song_da([(250, 392), (330, 430), (400, 424)], 20, 22); m.song_da([(560, 40), (640, 34)], 18, 22); m.song_da([(560, 562), (640, 566)], 18, 22)
    m.ho(420, 30, 50, 20, ACID); m.ho(420, 572, 52, 20, ACID); m.ho(560, 250, 20, 16, LAVA); m.ho(560, 352, 20, 16, LAVA)
    m.tan_tich(684, 300, 34, 30); m.xac_tau(380, 252, 40, 60, 10); m.xac_tau(690, 44, 56, 8, 13)
    m.moc("K44", "K", 440, 300, 16, "Đường giữa")
    for k, x, z in (("X45", 868, 200), ("X46", 868, 400), ("X47", 470, 24), ("X48", 470, 576)): m.moc(k, "X", x, z, 14, "Hướng quái tới")
    for x, z, r in ((60, 140, 40), (60, 470, 40), (300, 40, 36), (300, 560, 36), (740, 170, 26), (740, 430, 26), (860, 60, 34), (860, 540, 34)): m.tinh_the(x, z, r)
    for x, z in ((590, 210), (590, 390), (770, 260), (770, 340), (660, 200), (660, 400), (720, 410), (720, 190)): m.than_hong(x, z, 8)
    m.ngau_nhien(14); return m

MAN = [man7, man8, man9, man10, man11, man12]
TEN = ["Vành Đai Quặng", "Cao Nguyên Gió", "Vùng Đất Chết", "Lòng Chảo Vọng", "Đồn Cũ", "Miệng Giếng"]
BANG = np.array([(74, 72, 78), (120, 110, 90), (168, 170, 184), (60, 84, 120), (190, 96, 170), (20, 90, 255), (0, 210, 150), (90, 190, 230), (210, 215, 150), (170, 200, 150), (110, 110, 170), (0, 120, 70), (240, 240, 250)], np.uint8)
def xem(m, a):
    im = BANG[m.c].astype(np.float32) * (0.35 + 0.65 * a[..., None] / 255); im = np.clip(im + m.hi[..., None] * np.array([1, 5, 12]) * (m.c != MUD)[..., None], 0, 255).astype(np.uint8)
    for k, v in m.marks.items():
        cv2.circle(im, (int(v["x"]), int(v["z"])), 5, (0, 255, 255), 1); cv2.putText(im, k, (int(v["x"]) + 6, int(v["z"]) - 5), 0, 0.42, (0, 0, 0), 3); cv2.putText(im, k, (int(v["x"]) + 6, int(v["z"]) - 5), 0, 0.42, (120, 255, 255), 1)
    return im
def kiem(m):
    """đường đi: từ mỗi hướng quái tới căn cứ và các mỏ, chừa 9 ô hai bên cho Boss lớn nhất; từ căn cứ tới mọi mốc cho quân ta"""
    P = m.points[0]; G = (P["x"], P["z"]); loi = []; di = {k: (v["x"], v["z"]) for k, v in m.marks.items()}
    for k, p in di.items():
        if k in m.tren_khong: continue
        to = k[0] in "XN"; can = 9.0 if to else 2.0
        if k[0] == "A": can = 1.0
        if not thong(m.c, p, G, can): loi.append(f"{k}→căn cứ ({can})")
        if k[0] == "X":
            for q in m.mines:
                if not thong(m.c, p, (q["x"], q["z"]), 6.0): loi.append(f"{k}→{q['id']}")
    return loi
if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); chon = sys.argv[2].split(",") if len(sys.argv) > 2 else None; goi = "--goi" in sys.argv
    if goi: chon = None
    BB = np.zeros((600, 5400), np.uint8); GG = np.zeros_like(BB); AA = np.zeros_like(BB); hd, da, khung = [], [[] for _ in SETS], {}
    for i, f in enumerate(MAN):
        if chon and f.__name__ not in chon: continue
        m = f(); m.vun(getattr(m, "so_vun", 46)); m.xong(); a = bong(m.h); s1, b1, a = vat_the(m, a, i * 900); hd += s1
        for k in range(5): da[k] += b1[k]
        x = np.s_[:, i * 900:(i + 1) * 900]; BB[x] = np.round((m.h + 3) * 4).astype(np.uint8); GG[x] = m.c | (m.hi << 4); AA[x] = a
        khung[m.ma] = dict(zone=TEN[i], ox=i * 900, marks={k: dict(v, x=v["x"] + i * 900) for k, v in m.marks.items()}, mines=[dict(q, x=q["x"] + i * 900) for q in m.mines], dens=[dict(q, x=q["x"] + i * 900, zone=i) for q in m.dens], points=[dict(q, x=q["x"] + i * 900, zone=i) for q in m.points], caches=[dict(x=x_ + i * 900, z=z_) for x_, z_ in m.caches])
        cv2.imwrite(str(out / (m.ma + ".jpg")), xem(m, a), [1, 88]); print(m.ma, {n: int((m.c == k).sum()) for k, n in enumerate("đất đá vách bùn tinh lửa axit cầu cao dốc tàn sâu xác".split())}, "hình dán", len(s1), "đá", [len(q) for q in b1], "| đường tắc:", kiem(m) or "không")
    if goi:
        S = np.full((4095, 6), 0, np.float32); S[:, 0] = 99999; hd.sort(); hd = hd[:4095]; S[:len(hd)] = np.array(hd, np.float32); L = [S]
        for k, n in enumerate(SETS):
            q = da[k]; np.random.default_rng(5).shuffle(q); q = sorted(tuple(map(float, t)) for t in q[:n]); T = np.zeros((n, 6), np.float32); T[:, 0] = 99999; T[:, 2] = 0.01; T[:, 4] = k
            if q: T[:len(q)] = np.array(q, np.float32)
            L.append(T); print("bộ đá", k, len(da[k]), "→", n)
        z = zlib.compress(BB.tobytes() + GG.tobytes() + AA.tobytes(), 9); O = np.concatenate(L).astype("<f4").tobytes()
        goc = pathlib.Path(__file__).resolve().parents[2]
        (goc / "data/ban_do/chuong2.js").write_text("/* Bản đồ Chương 2, tạo bởi tools/ban_do_c2/tao_ban_do.py, không sửa tay */\nwindow.__C2=" + json.dumps(dict(z=base64.b64encode(z).decode(), objs=base64.b64encode(O).decode())) + ";\n", encoding="utf-8")
        (goc / "src/config/campaign-2-maps.js").write_text("/* Mốc, mỏ, ổ quái, bãi đáp của sáu bản đồ Chương 2 (toạ độ thế giới của dải bản đồ Chương 2). Tạo bởi tools/ban_do_c2/tao_ban_do.py, không sửa tay. */\nconst CAMP2_MAPS = " + json.dumps(khung, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
        np.save(out / "B.npy", BB); np.save(out / "G.npy", GG); np.save(out / "A.npy", AA); print("dữ liệu bản đồ", round(len(z) / 1e6, 2), "MB nén")
