# Bạt Sơn • Gắn chiêu vào chuyển động 3D
Mở Bat_Son_Phong_Thu_3D.html trên máy có WebGL. Kéo để xoay, chọn góc cao, bấm nhịp để dừng hình. Bia chỉ đại diện cho vùng va chạm, không có AI. Bia tím đổi màu theo va chạm thực. Dừng ở nhịp chính có thể thấy sát thương đã ghi ở vài khung trước vì lưỡi kiếm chạm mép bia trước khi đi qua tâm. Tất cả chỉ số là đề xuất. Mô hình giữ nguyên mesh, xương và 13 clip gốc.
## Cho lập trình viên
- Bat_Son_3D.glb chứa animations[i].extras.elysionSkill. Có thể đọc Bat_Son_3D.json nếu engine bỏ extras. Clip 01 và 10 dùng chung hồi chiêu. Mỗi chiến binh tạo một BatSon riêng, truyền JSON và D. Thời gian dùng giây mô phỏng, kể cả khi tua chậm. Chạy node Test.mjs để kiểm tra.
- Khi rảnh, choose(observations, now) trả mã 1–13 hoặc 0 nếu hết đích. Thuộc tính truyền vào xem Bat_Son.mjs. Game tự đo các điều kiện. Khi start(id,now) trả tên clip, phát clip đúng tên một lần với tốc độ gốc. Giữ hướng từ lúc bắt đầu, không lặp animation. Chỉ hòa tư thế lúc lấy đà và thu chiêu. Không tăng tốc riêng hoạt ảnh.
- Mỗi tick gọi tick(now, targetsAtFrame, emit). Trả về danh sách bia cầu {id,x,y,z,radius,armor,big,boss,dead,flying} tại thời điểm castStart + frame/60. ID số duy nhất theo cá thể. Giáp từ 0 tới 1. Đổi tọa độ sang hệ tại lúc bắt đầu, tính cả tỷ lệ mô hình. Trong clip 10 bù vị trí do game tự di chuyển. Đừng cộng 4,4 m vào clip 01. Nếu va vào vách, hủy đòn trước khi xuyên.
- Mỗi emit trả f, k (nhịp tính từ 0), p (điểm trên đoạn quét), id, damage sau giáp, pierce, canDisplace, bone, action. Game trừ máu một lần, phát tia lửa tại p, dùng mô tả từng đòn để thực hiện hiệu ứng phụ nếu hợp lệ. Boss không bị ngắt hoặc hất. Không phát thêm sát thương bằng marker cũ. Bị khống chế hoặc chết thì cancel(). Phải kiểm tra địa hình, phe, tầm nhìn và đường đi ở engine. Mô phỏng dùng mẫu 60 Hz, có thể bỏ sót vật rất nhỏ đi quá nhanh. Runtime tham chiếu tính lại các mẫu đã thu trong một lượt để đơn giản hóa kiểm thử, nên tối ưu trước khi dùng cho đông quân.
- Trạng thái choáng, né tại khung 12–30 của clip 12, đẩy lùi, khả năng ngắt của đối thủ, hiệu ứng ánh sáng, sát thương môi trường và xử lý chết chỉ huy thuộc trách nhiệm engine. Không dùng tick() cho nhiều nhân vật chung một đối tượng. Chế độ tập bỏ qua kiểm tra hồi và động năng.

## 01_Huc_Vai_Phai • Phá Trận
Khi có từ ba quái nhỏ chắn lối tới một chỉ huy đặc biệt đã lộ, Bạt Sơn hạ vai phải, giữ kiếm bên trái rồi chạy lấy đà. Hạ vai và chạy bốn bước. Lấy vai phải làm điểm va. Kết thúc cú húc rồi mới xoay về phía địch.
- F82–91 • mốc F86 • 05_Shoulder.R • ×0.9 D • Vai phải đẩy tối đa ba quái nhỏ lệch sang hai bên 2 ô. Quái lớn chỉ chịu sát thương.

Chọn hướng trước lúc lao. Dừng trước đá, vực và thân quái lớn. Chỉ va mạnh ở nhịp cuối. Không húc xuyên hàng quái nếu hành lang chạy đã bị chặn hoàn toàn. Bụi bật dưới gót. Đèn vai chuyển từ cam sang trắng đúng lúc chạm. Kết thúc ở 2.200 s. Hồi 12 giây.

## 02_Chem_Ngang • Hoành Tảo
Hai mục tiêu đứng cạnh nhau phía trước. Vặn eo về phía tay kiếm. Cắt ngang qua hàng trước, thu kiếm sát hông.
- F22–39 • mốc F30 • 12_Diet_Tinh • ×1 D • Quét ngang, tối đa ba mục tiêu.

Chỉ trúng những thân thể lưỡi kiếm quét qua. Vệt xanh mỏng theo lưỡi. Kết thúc ở 1.267 s. Hồi 0 giây.

## 03_Chem_Doc • Bổ Thạch
Một mục tiêu lớn đứng yên trước mặt. Đưa kiếm lên trên đầu. Chém theo trục đứng. Mục tiêu bước ngang có thể tránh được.
- F33–44 • mốc F38 • 12_Diet_Tinh • ×1.25 D • Dồn lực xuống một mục tiêu.

Chém hẹp, dễ trượt nếu mục tiêu né ngang. Tia lửa tại điểm giáp bị chạm. Kết thúc ở 1.433 s. Hồi 0 giây.

## 04_Cheo_Len_45 • Hất Kiếm
Khuyển Thạch đang lao vào đồng đội trong tầm kiếm. Hạ mũi kiếm xuống thấp. Kéo lưỡi lên theo đường chéo 45°, đón cú lao.
- F28–40 • mốc F34 • 12_Diet_Tinh • ×0.85 D • Hất lệch một quái nhỏ, ngắt cú lao.

Chỉ ngắt được cú lao của quái nhỏ nếu chạm trước khi nó đáp. Vệt chéo từ thấp lên cao. Kết thúc ở 1.367 s. Hồi 0 giây.

## 05_Cheo_Xuong_45 • Trảm Chéo
Mục tiêu vừa bị hất lệch còn trong tầm. Nâng tay trái ra ngoài vai. Bổ chéo 45° theo hướng ngược lại, dồn trọng tâm về chân trước.
- F30–42 • mốc F36 • 12_Diet_Tinh • ×1.1 D • Chém xuống tối đa hai con trên đường kiếm.

Không tự dịch chuyển tới địch. Tàn sáng chéo xuống. Kết thúc ở 1.400 s. Hồi 0 giây.

## 06_Lien_Tram_Hai_Ben • Song Trảm
Hai cánh phía trước đều có địch. Mở vai trái để vung kiếm. Lượt về phải đổi cổ tay. Tính riêng hai lần va.
- F23–38 • mốc F30 • 12_Diet_Tinh • ×0.75 D • Quét lượt đi.
- F57–72 • mốc F64 • 12_Diet_Tinh • ×0.8 D • Đảo cổ tay, quét lượt về.

Khóa hướng thân trong cả chuỗi, mỗi nhịp xét lại va chạm. Hai vệt sáng trái chiều. Kết thúc ở 1.900 s. Hồi 0 giây.

## 07_Xoay_Chem_360 • Vành Đai Thép
Có ít nhất bốn quái trong tầm kiếm, phân bố ở ba góc phần tư quanh người. Hạ trọng tâm, lấy chân làm trụ. Quét liên tục quanh thân. Mỗi mục tiêu chỉ tính một lần.
- F29–52 • mốc F44 • 12_Diet_Tinh • ×1.2 D • Nửa vòng đầu đẩy quái nhỏ ra 1 ô.
- F53–80 • mốc F62 • 12_Diet_Tinh • ×1.2 D • Nửa vòng sau chỉ đánh những con chưa trúng.

Hai mốc chia một vòng quét. Mỗi con chỉ nhận sát thương một lần trong cả vòng. Không hút quái vào kiếm. Đường kiếm vẽ vòng xanh sát mặt đất, không tạo sóng nổ. Kết thúc ở 1.800 s. Hồi 9 giây.

## 08_Dam_Thang • Xuyên Tâm
Chỉ huy địch lộ ra giữa hai con hộ vệ. Thu tay kiếm về hông. Duỗi vai và khuỷu tay, dùng đoạn cuối lưỡi đâm thẳng.
- F25–34 • mốc F28 • 12_Diet_Tinh • ×1.15 D • Đâm thẳng đúng một mục tiêu.

Mũi kiếm dừng ở thân đầu tiên chắn đường. Điểm sáng trắng ở mũi kiếm. Kết thúc ở 1.200 s. Hồi 0 giây.

## 09_Dap_Truoc • Thiết Cước
Một quái nhỏ áp sát Thợ Sửa Chữa hoặc Xạ Thủ bên cạnh. Dồn trọng lượng sang chân trái. Duỗi chân phải rồi thu gối. Không dùng vùng va của kiếm.
- F30–39 • mốc F34 • 11_Boot.R • ×0.55 D • Đá văng một quái nhỏ 3 ô theo hướng chân.

Không đạp Bọ Nổ về phía đồng đội. Không tác dụng đẩy lên quái lớn. Bụi ở chân trụ và rung nhẹ tại điểm va. Kết thúc ở 1.333 s. Hồi 4 giây.

## 10_Huc_Tai_Cho • Phá Trận
Dùng thay clip 01 khi hệ thống di chuyển của game tự xử lý quãng lao. Bước chạy tại chỗ. Bộ điều khiển của game phải tự dịch nhân vật nếu muốn tiến.
- F82–91 • mốc F86 • 05_Shoulder.R • ×0.9 D • Nhận va chạm vai tại điểm tới do game tính.

Dùng chung hồi chiêu với 01. Không phát cả hai clip trong một lượt. Hiệu ứng vai giống clip 01. Kết thúc ở 2.200 s. Hồi 12 giây.

## 11_Phan_Kich_Ba_Nhip • Tam Đoạn Phản Kích
Sau khi chịu một đòn cận chiến của Cự Thạch hoặc quái lớn, phản đòn nếu địch vẫn ở ngay trước mặt. Hạ vai, xoay thân đón đòn. Quét ngang, đảo chiều, nâng kiếm bổ xuống. Kiểm tra cùng một ID đích ở cả ba nhịp.
- F31–46 • mốc F38 • 12_Diet_Tinh • ×0.8 D • Chém ngang cắt đà đối phương.
- F68–82 • mốc F74 • 12_Diet_Tinh • ×0.9 D • Đảo lưỡi chém ngược, đánh dấu lần hai.
- F116–130 • mốc F122 • 12_Diet_Tinh • ×1.8 D • Bổ thẳng vào điểm vừa đánh dấu.

Đánh dấu đúng kẻ đã đánh mình. Chỉ bỏ qua 25% giáp ở nhịp ba nếu hai nhịp trước cùng trúng nó. Nếu địch rời tầm thì đánh hụt. Một rãnh sáng xuất hiện trên giáp sau mỗi lần trúng. Hai rãnh giao nhau ở nhịp cuối. Kết thúc ở 2.867 s. Hồi 14 giây.

## 12_Ne_Dam_Hat_Kiem • Lách Đòn Đoạt Mệnh
Khi một chỉ huy mặt đất trong tầm báo đòn trực diện, Bạt Sơn nghiêng người rồi đánh vào sườn vừa hở. Nghiêng thân tránh đòn từ 0,20 đến 0,50 s. Đấm tay phải, hất kiếm tay trái rồi đâm. Né chỉ thành công khi thân ra khỏi vùng đòn địch.
- F39–48 • mốc F42 • 08_Gauntlet.R • ×0.5 D • Đấm tay phải. Ngắt một kỹ năng có thể ngắt nếu đòn tới kịp.
- F64–78 • mốc F70 • 12_Diet_Tinh • ×1.1 D • Hất kiếm từ dưới lên, đánh bật hộ vệ nhỏ.
- F114–128 • mốc F120 • 12_Diet_Tinh • ×1.65 D • Đâm thẳng vào mục tiêu gần nhất trên trục kiếm.

Từ 0,20 đến 0,50 giây, né một đòn trực diện có hướng nếu thân thực sự rời vùng trúng. Không né axit trên đất, sóng tâm linh hay đòn nổ. Không tự áp sát. Đèn găng phải chớp khi ra quyền, sau đó lưỡi kiếm lóe từ dưới lên. Kết thúc ở 2.767 s. Hồi 16 giây.

## 13_Phat_Xoan • Bạt Sơn • Phạt Xoắn
Tốn 100 động năng. Mở khi bị ít nhất sáu quái áp sát hoặc có một chỉ huy mặt đất cùng ít nhất hai hộ vệ trong tầm. Nạp lõi, bước chéo mở vai. Chém mở đầu rồi quay toàn thân. Hai mốc cuối chia sẻ danh sách mục tiêu đã trúng.
- F35–50 • mốc F42 • 12_Diet_Tinh • ×1.5 D • Chém chéo mở đường trước mặt.
- F81–116 • mốc F110 • 12_Diet_Tinh • ×2 D • Xoay thân, quét sườn và phía sau, hất quái nhỏ 2 ô.
- F117–138 • mốc F132 • 12_Diet_Tinh • ×2 D • Khép vòng trước mặt, đánh những con chưa trúng vòng xoay.

Khóa hướng mở đầu. Nhịp hai và ba là hai phần của cùng một vòng xoay. Mỗi con chỉ trúng một phần vòng. Nếu trúng nhát đầu, nó vẫn có thể trúng thêm một lần khi xoay. Lõi tam giác sáng dần, một vệt chéo mở đầu rồi vòng điện xanh bám kiếm. Ánh sáng tắt lúc thu kiếm. Kết thúc ở 2.967 s. Hồi 30 giây.
