import re, json
d = json.load(open('/home/claude/v36/swarm/spec/rules.json', encoding='utf-8'))
A = d['A']
# species index -> default verb family (the species' own nature)
CLS = [
 (r'lính chống tăng', 'ct'), (r'bắn tỉa', 'sn'), (r'xạ thủ', 'xa'),
 (r'thợ sửa|lính sửa|đội sửa|kíp sửa|nhóm quân sửa|quân sửa|cụm quân sửa', 'sua'),
 (r'trạm sửa', 'ws'), (r'trạm quan sát', 'ob'),
 (r'xe phòng không|khẩu phòng không|vùng phòng không|phòng không', 'aa'),
 (r'xe phun lửa|cụm phun lửa', 'pf'),
 (r'kíp pháo|xe tên lửa|xe pháo|điểm xe pháo|pháo', 'art'),
 (r'trụ|công sự|hỏa điểm', 'tw'),
 (r'Vệ Binh Khiên', 'kh'),
 (r'xe', 'vh'),
 (r'lính|bộ binh|quân người|hộ tống|bảo vệ|quân canh|nhóm giải cứu|quân dự bị|quân cứu viện|viện binh|tiếp viện|đội hộ', 'in'),
]
def cls_of(t):
    for rx, c in CLS:
        if re.search(rx, t): return c
    return None
def side_of(t):
    if re.search(r'trái', t): return 'L'
    if re.search(r'phải', t): return 'R'
    return None
WAIT = [  # (regex, signal)
 (r'quay nòng|trụ đổi mục tiêu|trụ chuyển đích', 'tw'),
 (r'choáng|niệm|nhiễu|loạt đạn đầu|trúng khiên|khiên', 'cast'),
 (r'xe dừng|điểm dừng|xe bị kéo|điểm xe pháo rơi|xe pháo rơi|xe đang nạp|đang nạp', 'stop'),
 (r'tụ|sát nhau|tập trung|dồn', 'clump'),
 (r'đất rung|trồi|hầm', 'cast'),
 (r'mìn|kết quả đánh chặn', 'mine'),
 (r'phòng không', 'aa'),
]
def sig_of(t):
    for rx, s in WAIT:
        if re.search(rx, t): return s
    return 'time'
def compile_order(k, text):
    t = text
    st = []
    low = t
    # wait-first orders
    if re.match(r'(Chờ|Đợi|Canh lúc|Chỉ lao|Nấp|Giữ sau đá)', t):
        st.append(['H', None, None, sig_of(t)])
        c = cls_of(t)
        if k == 6: c = c or 'in'
        st.append(['S', c, side_of(t), None])
        return st
    if k == 10: return [['M', None, None, None]]                      # Tổ Mẹ: ở sau, sinh Bọ
    if k == 9: return [['E', None, None, None]]                         # Tế Tinh: bám đội hình, hồi máu
    if k == 11:
        return [['B', cls_of(t), None, None]]
    if re.match(r'(Che|Giữ sườn|Giữ hai mép|Chắn góc|Giữ hành lang|Bảo vệ|Giữ cánh|Đứng giữ|Đứng bên|Đứng tại|Đứng lệch|Bố trí|Giữ khoảng|Giữ đầu|Giữ chân dốc|Chặn quân cận|Đứng bên kia|Đứng giữ|Giữ cánh)', t):
        return [['C', None, side_of(t), None]]
    if re.match(r'(Đi sau|Theo sau|Bám nhóm|Tiến theo|Đi cùng|Bám theo|Theo hướng|Bám mép|Rải quanh|Đón quân)', t):
        return [['W', None, side_of(t), None]]
    if re.search(r'Vòng|Men góc|vòng ngoài|Bay vòng|hai mép|đi vòng|Vượt khoảng trống|Qua khe|Bay lệch|từ góc lệch|từ phải|từ trái|Vòng theo|Vượt địa hình', t) and not re.match(r'(Bắn|Đập)', t):
        c = cls_of(t)
        return [['F', c, side_of(t) or ('L' if k % 2 else 'R'), None], ['S', c, None, None]]
    if re.match(r'(Đập|Bắn|Vồ|Nhảy|Hạ|Đánh|Phun|Ném|Thả|Quấy|Cắt|Khóa|Lao|Nổ|Săn|Bay|Truy|Đuổi|Ghìm|Phá|Đẩy|Chia|Ép)', t) and cls_of(t):
        return [['S', cls_of(t), side_of(t), None]]
    return [['P', cls_of(t), side_of(t), None]]

out = {'P': [], 'R': [], 'F': []}
for i in range(8):
    for j in range(6):
        row = d['P'][6*i+j]
        orders = {}
        for s in row[:3]:
            k = int(s.split()[0]); txt = s[s.index(' ')+1:]
            orders[k] = [compile_order(k, txt), txt]
        out['P'].append(orders)
for i in range(8):
    out['R'].append([[compile_order(k, d['R'][i][k]), d['R'][i][k]] for k in range(12)])
# fallback condition classifier
def cond_of(t):
    t0 = t.split('→')[0]
    if re.search(r'trượt|hụt|miễn nhiễm', t0): return 'miss'
    if re.search(r'phòng không (khai hỏa|xuất hiện)|có phòng không', t0): return 'aa'
    if re.search(r'hầm', t0): return 'tun'
    if re.search(r'bị bắn|Titan chậm|bản thân|khiên (tan|vỡ)|khiên sắp', t0): return 'hurt'
    if re.search(r'Mất trên nửa|Hai loạt|hai đầu|Hai mép|Hai mép đều', t0): return 'half'
    return 'lost'
for i in range(8):
    for j in range(6):
        out['F'].append([cond_of(d['P'][6*i+j][3]), d['P'][6*i+j][3]])
json.dump(out, open('/home/claude/v36/swarm/work/compiled.json', 'w'), ensure_ascii=False)
if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == 'P':
        for i in range(8):
            for j in range(6):
                for k, (st, txt) in out['P'][6*i+j].items():
                    print(i, j, k, json.dumps(st, ensure_ascii=False), '|', txt[:42])
    elif len(sys.argv) > 1 and sys.argv[1] == 'R':
        for i in range(8):
            for k in range(12):
                st, txt = out['R'][i][k]
                print(i, k, json.dumps(st, ensure_ascii=False), '|', txt[:44])
    elif len(sys.argv) > 1 and sys.argv[1] == 'F':
        for n, (c, t) in enumerate(out['F']): print(n//6, n%6, c, '|', t[:70])
