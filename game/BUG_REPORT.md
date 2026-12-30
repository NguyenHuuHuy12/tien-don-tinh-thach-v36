# Báo cáo lỗi

Mỗi mục: hiện tượng, cách tái hiện, nguyên nhân gốc, cách sửa, cách kiểm lại. Môi trường kiểm: Chromium không giao diện, WebGL 2 chạy bằng phần mềm, 2 nhân CPU, không có card đồ họa.

## A. Lỗi nặng đã sửa

### A1. “Mưa Thép Đổ Bộ” làm quái bất tử
- **Hiện tượng:** sau khi Tướng Bộ binh dùng chiêu F, vài con quái không chết, không ai bắn trúng, nhưng vẫn đánh ta. Đợt không bao giờ hết.
- **Tái hiện:** chọn Tướng Bộ binh, thả chiêu F trúng đầu một đàn quái, xem máu của con bị trúng: giá trị không phải là số.
- **Nguyên nhân:** mã đọc ba hệ số `firstLandingImpactMultiplier`, `protectionDamageTakenMultiplier`, `moveSpeedMultiplier` không có trong bảng cấu hình `CMD_RAIN` (tên thật là `impactMultiplier`, `damageTakenMultiplier`, `moveMultiplier`). Phép nhân với giá trị trống cho ra NaN, và máu NaN thì không bao giờ nhỏ hơn hoặc bằng 0. Lỗi có từ bản thêm hai chỉ huy (23/12).
- **Sửa:** dùng đúng tên. Thêm chốt ở `damage()`, `hurt()`, `hitBase()`: sát thương không phải là số thì bỏ qua và ghi ra bảng lỗi để không bị che giấu.
- **Kiểm lại:** M12 trước khi sửa treo ở đợt có dùng F; sau khi sửa chạy hết. Bộ chơi ngẫu nhiên không còn thấy NaN.

### A2. Ổ quái Chương 1 bắn mãi không hỏng
- **Hiện tượng:** người chơi báo không tiêu diệt được ổ quái.
- **Nguyên nhân:** chỉ ổ nhiệm vụ nhận sát thương, các ổ “ngủ” bất tử nhưng vẫn hiện thanh máu; ổ nhiệm vụ thì cứ 6 giây gọi thêm một tốp bọ không giới hạn, quân bỏ ổ quay ra bắn bọ.
- **Sửa:** ổ nào cũng phá được và có thưởng; thêm lệnh bấm thẳng vào ổ; lính gác tối đa bốn tốp theo máu ổ.
- **Kiểm lại:** 8 Xạ Thủ hạ ổ 9.000 máu trong 35–45 giây.

### A3. Quái tầm xa có đích riêng đứng từ xa bắn vào chỗ trống
- **Hiện tượng:** M12 đợt 15, Boss IV đứng cách đảo chừng 130 ô, cứ bắn mà không có ai ở đó. Không hạ được Boss thì màn không kết thúc.
- **Tái hiện:** nhảy tới đợt 15, để quân trên đảo chết hết, theo dõi Boss: đứng yên ở (805, 250) suốt 200 giây.
- **Nguyên nhân:** đích của nhóm (mỏ, một điểm) được tính như một căn cứ có bán kính 12 ô, nên quái tầm xa thấy “đã trong tầm” và dừng lại.
- **Sửa:** đích không có công trình thì không bao giờ là “trong tầm”; quái phải đi hẳn tới nơi. Đứng một chỗ mà không có ai để đánh quá 10 giây thì chuyển sang đích kế.
- **Kiểm lại:** Boss IV đi qua cầu, lên đảo, rồi tiến về căn cứ.

### A4. Boss IV tự nâng đất chặn đường mình
- **Hiện tượng:** Boss IV kẹt trên đường tới cầu.
- **Nguyên nhân:** chiêu Nâng Địa Tầng thả ngay trước mặt nó dù không có ai ở gần.
- **Sửa:** đang đi tới đích riêng và chưa gặp quân ta thì không dùng chiêu này.

### A5. Boss IV đứng ngoài tầm mọi khẩu pháo mà dọn sạch đảo (M12)
- **Hiện tượng:** với Tướng Pháo binh, Boss IV dừng cách đảo 88 ô và bắn cho tới khi không còn ai. Trận không kết thúc.
- **Tái hiện:** chơi giả M12 bằng Tướng Pháo binh, mức bình thường: treo ở đợt 15.
- **Nguyên nhân:** sau khi sửa A3, Boss vẫn giữ khoảng cách đứng bắn 88 ô như ở chế độ Thử thách, xa hơn chỗ quân trên đảo với tới.
- **Sửa:** khi Boss IV có đích riêng thì khoảng cách đứng bắn là 42 ô.
- **Kiểm lại:** cùng kiểu chơi đó thắng, mất 379 quân; Tướng Bộ binh thắng, mất 358 quân.

### A6. Quân đứng kẹt vĩnh viễn vào mép công trình của ta
- **Hiện tượng:** ra lệnh cho một nhóm đi qua khu nhà, vài lính đứng yên cạnh tường và không tới nơi.
- **Tái hiện:** bộ chơi ngẫu nhiên bắt được 6–9 trường hợp mỗi lượt.
- **Nguyên nhân:** quân đi theo trường đường của địa hình. Trường này không biết tới công trình, nên quân cứ đẩy thẳng vào tường.
- **Sửa:** gặp công trình hoặc căn cứ thì đi men theo mép. Sau 5 giây vẫn vướng thì được đi xuyên qua.
- **Kiểm lại:** chơi ngẫu nhiên lại, không còn trường hợp nào ở các lượt sau khi sửa.

### A7. Đội hình mới xếp chồng lên quân đang đứng
- **Hiện tượng:** cho nhóm thứ hai tới chỗ nhóm thứ nhất đang đứng, hai nhóm lồng vào nhau hoặc đẩy nhau mãi.
- **Nguyên nhân:** lúc chia chỗ, lệnh di chuyển chỉ xét địa hình, không xét quân, công trình và căn cứ đã có ở đó.
- **Sửa:** chỗ đã có người, nhà hoặc căn cứ thì tính là đầy, quân mới nhận chỗ trống kế bên.

### A8. Quái bay kẹt mãi dưới một chiếc máy bay
- **Hiện tượng:** Phun Axit và Mẫu Bào Tử lượn quanh máy bay T21 mà không gây sát thương, đợt không hết.
- **Nguyên nhân:** chúng chọn máy bay làm mục tiêu, nhưng axit và bào tử rơi xuống đất nên không trúng được.
- **Sửa:** trong chiến dịch, hai loại này bỏ qua máy bay và đi tiếp tới đích.

### A9. Công trình dựng sẵn trong chiến dịch bắt đầu ở trạng thái chưa xong
- **Hiện tượng:** Trạm Sửa Chữa ở M05 (và trụ ở Chương 2) có sẵn trên bản đồ nhưng chưa hoạt động.
- **Nguyên nhân:** hàm dựng công trình không trả về công trình vừa dựng, nên đoạn đánh dấu “đã xong” không chạy.
- **Sửa:** lấy công trình vừa thêm từ danh sách.

### A10. Hạm đội xóa sạch Chương 2 thay cho người chơi
- **Hiện tượng:** một lượt pháo kích F phá trọn một ổ quái còn đầy máu. Bom rải thảm hồi sau 180 giây, trong khi một đợt dài chừng 90–120 giây, nên cứ hai đợt lại dọn sạch được cả đường tiến quân một lần.
- **Tái hiện:** thả F vào ổ N22 và đo máu trước, sau: mất 148% máu của ổ.
- **Sửa (chỉ trong Chương 2):** một lượt F lấy khoảng một phần ba máu của ổ (đo được 34%). Bom rải thảm dùng một lần mỗi màn. Chương 1 và Thử thách giữ nguyên như cũ.

### A11. Hình tự xấu đi khi máy chậm
- **Hiện tượng:** người chơi báo chất lượng hình bị giảm. Khi FPS thấp, khung 3D mờ dần, quái đổi thành ảnh phẳng, quầng sáng tắt.
- **Tái hiện:** giả lập máy chạy 17 hình/giây. Sau 14 giây: độ phân giải còn 60%, quái 3D còn 32 con, quầng sáng tắt. Mô hình rút gọn theo khoảng cách (thêm ngày 24/12) còn làm mất dải đèn xanh và vệt cam trên quân ta: 1–2% số điểm ảnh lệch rõ.
- **Nguyên nhân:** các cơ chế tự giảm tải chạy ngầm, người chơi không được hỏi.
- **Sửa:** mặc định tắt hết. Người chơi tự chọn “nhẹ máy” nếu muốn. Phần tối ưu còn lại đều không đổi hình.
- **Kiểm lại:** cùng phép giả lập, sau 22 giây độ phân giải vẫn 100%, 200 quái 3D, quầng sáng bật. Chín cảnh so từng điểm ảnh với bản vẽ đủ chi tiết: không điểm nào lệch trên 24/255, lớn nhất là 7.

### A12. Sơn Hoàng Thạch bị chính hộ vệ của nó đẩy lùi, đứng chôn chân
- **Hiện tượng:** M12 đợt 14, Sơn Hoàng Thạch đứng yên cách đảo hơn 100 ô, máu còn đầy, trong khi pháo axit tầm 180 ô của nó vẫn dọn sạch quân trên đảo. Đợt không kết thúc.
- **Tái hiện:** cho người chơi giả đánh M12 bằng Tướng Pháo binh: treo ở đợt 14, mất 359 quân. Dựng riêng đợt 14 với 8 quân trên đảo: nó loay hoay quanh (790, 219) hơn 150 giây.
- **Nguyên nhân:** đàn Giáp Trùng nhận lệnh che chắn nên đứng ngay trước mặt nó. Phép giãn cách cho mỗi con đẩy nó lùi một chút; cộng cả đàn thì tới gần 1 ô mỗi bước, trong khi nó chỉ đi được 0,08 ô mỗi bước. Lỗi có từ bản gốc; các chỉ huy khác đi nhanh hơn nên không bị chôn chân.
- **Sửa:** hộ vệ phải tự dạt ra, Sơn Hoàng Thạch không lùi. Đã thử áp dụng cho mọi chỉ huy, nhưng như vậy chúng giữ khoảng cách bắn quá chuẩn và khó hạ hơn hẳn (M10 đợt 4), nên chỉ giữ cho riêng con này để không đổi độ khó.
- **Kiểm lại:** cùng tình huống, nó qua cầu ở giây 70, lên đảo ở giây 95, rồi tiến về căn cứ.

### A13. Gọi nhiều Tổ Hợp SM thì từ tổ thứ hai trở đi vô hình
- **Hiện tượng:** người chơi báo gọi nhiều tổ nhưng không hiện đủ. Quân có thật: có máu, có bắn, có vòng chọn, chỉ không thấy người.
- **Tái hiện:** thả hai tổ (phím 9) rồi đếm số chiến binh nhìn thấy: ba người thay vì sáu.
- **Nguyên nhân:** cả trận chỉ dựng một mô hình có xương cho mỗi loại (Praetor, Inferno, ATLAS). Khi giới hạn một tổ được mở (23/12), phần vẽ vẫn gán mô hình đó cho người đầu tiên của mỗi loại.
- **Sửa:** mỗi chiến binh có bộ xương và bộ chuyển động riêng, dùng chung lưới và vật liệu.
- **Kiểm lại:** sáu tổ cùng lúc, mười tám chiến binh đều hiện, mỗi người cử động riêng (xem ảnh chụp).

### A14. Quái kẹt ở mũi đá, sát vách và trong hốc kín, trận Thử thách không bao giờ thắng được
- **Hiện tượng:** hết đợt cuối vẫn còn vài con quái đứng im ở xa, màn hình thắng không hiện.
- **Tái hiện:** `tools/kiem_thu/quai_ket.py` thả 300 con mỗi lượt ở từng quãng của bản đồ, đếm số lượt đứng một chỗ quá 8 giây trước khi tới căn cứ.
- **Nguyên nhân:** năm việc khác nhau. (1) Điểm ngắm của ô đường là tâm ô; ô có một góc đá thì tâm nằm đúng mép đá, con quái trượt tới đó rồi đâm ngang. (2) Độ lắc hướng riêng của mỗi con biến hướng men theo đá thành hướng đâm vào. (3) Chỗ ra quân lấy ngẫu nhiên quanh ổ có khi rơi vào hốc kín giữa các khối đá. (4) Hai ổ N10, N14 nằm ngay trên lối đi; bảng đường không biết tới ổ, con đi thẳng vào thân ổ bị đẩy lùi đúng bằng bước chân của nó. (5) Trong khe hẹp hai con chèn nhau, mỗi con đợi con kia tránh.
- **Sửa:** điểm ngắm lùi khỏi góc đá; chỉ lắc hướng khi bước kế còn trống; ô kế bị khuất thì về giữa ô mình trước; chỗ ra quân không có đường tới căn cứ thì dời tới ô gần nhất có đường; gặp ổ thì chọn một phía mà vòng qua, Boss to hơn ổ thì bước qua ổ; kẹt giữa đường 5 giây, không có ai để đánh thì được lách qua đồng loại 3 giây.
- **Kiểm lại:** cùng phép thử cho hai bản, 2.400 con quái, căn cứ đặt lần lượt ở bốn khu. Bản gốc: 323 lượt kẹt quá 8 giây, 3 con không bao giờ thoát ra. Bản này: 3 lượt, con nào cũng tự thoát. Boss và quái đặc biệt đi một mình: 192/192 lượt về tới nơi.

### A15. Khoang đổ bộ rơi đúng lúc quái dựng tường đất, quân kẹt trong tường
- **Hiện tượng:** quân vừa đáp đứng im trong khối đất, không ra được.
- **Nguyên nhân:** khoang rơi mất 2 giây, chỗ đáp chỉ được xét lúc bấm thả.
- **Sửa:** lúc chạm đất xét lại, chỗ đó đã thành tường thì xuống ô trống gần nhất.

### A16. Chỉ huy bầy mất hết đàn cứ lượn ngoài tầm súng, đợt không kết thúc
- **Hiện tượng:** M10 đợt 4, Vương Thạch còn một mình vẫn giữ khoảng cách, không vào đánh cũng không ai bắn tới.
- **Tái hiện:** người chơi giả chơi M10 mức bình thường, bầy của Vương Thạch chết hết trước nó.
- **Nguyên nhân:** luật giữ khoảng cách của chỉ huy viết cho lúc còn đàn che phía trước.
- **Sửa:** một mình quá 20 giây thì nó lao thẳng vào.
- **Kiểm lại:** M10 thắng ở cả hai mức, không lượt nào treo.

### A17. Báo lỗi “reading 'isReady'” khi vào trận quá sớm
- **Hiện tượng:** bấm vào trận hoặc vào bài hướng dẫn lúc chương trình đổ bóng còn đang biên dịch, bảng điều khiển báo lỗi.
- **Nguyên nhân:** `compileAsync` của Three.js giữ danh sách vật liệu rồi hẹn giờ hỏi lại từng cái; vào trận thì vài vật liệu đã bị dọn, nó đọc vào chỗ trống.
- **Sửa:** gọi thẳng `compile`, bỏ phần hẹn giờ. Trình duyệt vẫn biên dịch ở luồng riêng nên sảnh không bị khựng thêm. Biên dịch luôn cả vật liệu lúc Titan đang lắp.
- **Kiểm lại:** mở liên tiếp cả 40 bài hướng dẫn rồi thoát, và vào trận ngay khi sảnh vừa hiện: không còn dòng lỗi nào.

### A18. Chiến dịch: thợ chết hết thì mỏ không chạy lại, màn không xong được
- **Hiện tượng:** M09 đợt cuối đã sạch quái mà không thắng. Mỏ M27 đã giành lại nhưng ghi “chờ thợ thiết lập” mãi.
- **Tái hiện:** người chơi giả mức “người mới” chơi M09, cả sáu thợ chết ở đợt 5–8. Theo luật mới thợ không tự có người thay, và màn hình không nói phải làm gì.
- **Nguyên nhân:** luật thợ mới (chiều 24/12) thêm vào mà các màn cần giàn khoan chạy không có đường ra khi hết thợ.
- **Sửa:** hết thợ và chưa có nhà máy thì bảng nhiệm vụ, nhãn trên mỏ và bộ đàm đều bảo nhấn U xây Nhà Máy Khai Thác, nút đó sáng lên; không đủ tiền thì hạm đội cấp một suất nhà máy miễn phí.
- **Kiểm lại:** `tools/kiem_thu/het_tho.py` giết hết thợ giữa M09 rồi xem game chỉ đường: bảng nhiệm vụ và bộ đàm nhắc, có suất nhà máy miễn phí, thợ mới bước ra, mỏ M27 chạy lại (10/10 mục). Người chơi giả mức “người mới” cũng thắng M09.

### A19. Quân đi qua khu nhà to hay khựng lại 5 giây trước khi lách qua
- **Hiện tượng:** nhà to hơn trước nên hai nhà đứng gần nhau thành một góc lõm. Quân đâm vào đó đứng im chừng 5 giây mới lách qua được.
- **Tái hiện:** `tools/kiem_thu/quan_quanh_nha.py` đặt 13 nhà quanh Siêu Căn Cứ rồi cho 356 quân đi lại: 22 lượt đứng im quá 4 giây.
- **Nguyên nhân:** quân men theo mép từng nhà riêng rẽ. Chạm nhà thứ hai thì chọn lại chiều, thường là quay về nhà thứ nhất, cứ thế đập qua đập lại.
- **Sửa:** cụm nhà được men như một bức tường liền, giữ nguyên chiều; 2,5 giây không nhích được thì đổi chiều; 7 giây không tới gần đích hơn thì lách qua, thời gian lách tính theo bề ngang nhà.
- **Kiểm lại:** cùng phép đo, không còn lượt nào đứng im quá 4 giây. Cho đi 130 giây thì 277 trong 278 quân tới nơi.

### A20. Mốc lưu giữa màn chiến dịch mất khi tải lại trang
- **Biểu hiện:** đang chơi dở một màn, tải lại trang hoặc trình duyệt tự đóng là phải chơi lại từ đầu màn.
- **Nguyên nhân:** mốc chỉ nằm trong bộ nhớ của trang.
- **Sửa:** `src/app/checkpoint.js` ghi cả trận vào kho IndexedDB của trình duyệt mỗi lần qua mốc. Mở lại màn thì có nút “Chơi tiếp từ mốc”. Thắng màn thì mốc bị xóa, thưởng không trả lần hai.
- **Kiểm chứng:** `moc_luu.py`, 12 màn: mở mốc rồi chạy tiếp ra trùng từng con số với trận không tắt. Kho hỏng, mốc của bản khác, trình duyệt chặn ghi: game vẫn vào được và báo đúng.

### A21. Tên lửa của Titan T-36 nổ nhầm viên đạn khác
- **Biểu hiện:** thỉnh thoảng một viên đạn không liên quan biến mất hoặc nổ sớm.
- **Nguyên nhân:** tên lửa nhớ thẳng đối tượng đạn, trong khi đối tượng đó đã được dùng lại cho viên khác.
- **Sửa:** nhớ kèm số thế hệ của viên đạn (`src/units/titan36-sim.js`).

### A22. Cả chiến trường thành một mảng trắng giữa trận (người chơi báo 25/12, bản V41)
- **Hiện tượng:** thanh trên, thẻ mặt trận, ô quân đoàn vẫn vẽ, còn chiến trường trắng hết. Ở góc trái trên của vùng trắng có hình “mặt buồn” mờ, là dấu của Chrome khi một khung WebGL bị mất kết nối với card đồ họa.
- **Tái hiện:** ép mất kết nối bằng `WEBGL_lose_context` trên bản V41: chiến trường mất, đồng hồ trận vẫn chạy, quái vẫn đánh căn cứ, tải lại trang mới có hình.
- **Nguyên nhân:** trình duyệt cắt kết nối khi card hết bộ nhớ, trình điều khiển treo hoặc khởi động lại, máy ngủ dậy, hay đổi card. Game không có phần nào xử lý việc này. Khả năng cao nhất đẩy tới chỗ đó là game dùng quá nhiều bộ nhớ card: 1.251 MB ngay lúc vào trận, do bốn ảnh 4096 của Titan (341 MB) và tám bộ ảnh chụp quái (270 MB) được nạp sẵn dù trận chưa có Titan hay chưa cần tới. **Đây là suy đoán từ số đo**; máy làm việc không có card thật nên không biết chắc lần đó máy của người chơi bị cắt vì lý do nào.
- **Sửa:**
  1. `src/app/context-guard.js`: mất kết nối thì trận đứng yên ngay, che khung trắng, hiện bảng báo. Trình duyệt nối lại thì dựng lại hình, vẽ thử, đọc lại điểm ảnh rồi mới cho bấm **Chơi tiếp**. Bảy giây không nối lại được thì có nút **Cất trận và tải lại**: cất cả trận vào máy, tải lại trang và mở đúng trận đó ở trạng thái tạm dừng. Trận chiến dịch đã cất còn mở được từ thẻ màn cả khi trình duyệt bị tắt giữa chừng.
  2. Giảm bộ nhớ card lúc vào trận còn 595 MB. Ảnh 4096 của Titan chỉ nạp khi có Titan trong trận hoặc đang lắp; ảnh chụp quái chỉ dựng khi loài đó có mặt. Ảnh nhìn thấy không đổi (so từng điểm ảnh ở mục Hiệu năng).
  3. Thử thách tự lưu ở đầu mỗi đợt. Tắt trang hay trình duyệt đóng ngang thì sảnh có nút **Chơi tiếp trận dở**.
  4. Trình duyệt cấm hẳn WebGL (hay gặp ngay sau khi card bị lỗi): trước đây báo “hãy thử Chrome hoặc Edge” dù đang dùng Chrome; giờ chỉ đúng cách bật lại.
- **Kiểm lại:** `tools/kiem_thu/mat_hinh.py`, mười một tình huống, liệt kê ở `docs/DANH_SACH_KIEM_THU.md`.

### A23. Cú đấm plasma của T-35 không hồi chiêu (người chơi báo 25/12)
- **Tái hiện:** ở Phòng thử, F ra liên tục. Trong trận Thử thách, F ra ở giây 3, 33, 63: đúng 30 giây.
- **Nguyên nhân:** Phòng thử mở với công tắc “bỏ thời gian hồi” bật sẵn. Công tắc này viết cho kỹ năng chỉ huy nhưng xóa luôn hồi chiêu của Titan ở mỗi bước mô phỏng.
- **Sửa:** công tắc cũ chỉ còn tác dụng với kỹ năng chỉ huy. Titan có công tắc riêng, mặc định tắt. Phòng thử nay cũng ra F ở giây 3, 33, 63.
- **Kiểm lại:** `tools/kiem_thu/chan_t35.py`.

### A24. Chân T-35 giật và trượt (người chơi báo 25/12)
- **Số đo trên V41.1:** bàn chân trụ trượt trên đất, có lúc 184 ô/giây; khớp nhảy tới 38,3° giữa hai khung; thân xoay tới 205°/giây.
- **Nguyên nhân:** (1) trò chơi vẽ 60 khung nhưng mô phỏng 30 bước; ở khung không có bước mới, bộ trộn hoạt ảnh thấy giá trị không đổi nên không ghi khớp, trong khi phần dựng hình vừa đưa khớp về tư thế nghỉ, thành ra chân nhảy qua lại liên tục. (2) Hoạt ảnh bước chạy theo thời gian, không theo quãng đường, nên chân trượt. (3) Thân xoay ngay tức thì theo hướng đi. (4) Dậm chân cận chiến lặp lại gần như không nghỉ.
- **Sửa:** `src/units/titan-gait.js`: điểm đặt chân cố định trên đất, quán tính của thân, giải khớp theo điểm đặt; buộc bộ trộn ghi lại khớp ở mọi khung; giãn nhịp dậm chân.
- **Số đo sau khi sửa:** chân trụ trượt 0; khớp đổi nhiều nhất 10,5° mỗi khung; thân xoay nhiều nhất 26°/giây.
- **T-36 không có lỗi này** (đã đo riêng).

### A25. T-35 mất thân, chỉ còn tay chân (người chơi báo 25/12, 19:08)
- **Hiện tượng:** sau cú đấm plasma F, thân và đầu Titan biến mất tới hết trận.
- **Nguyên nhân:** bản V42 dùng NaN làm dấu “ép ghi lại khớp” trong bộ trộn hoạt ảnh. Hoạt ảnh F không có vị trí của đùi nên NaN chảy vào ma trận khớp và ở lại đó.
- **Sửa:** `src/units/titan-gait.js` dùng số hữu hạn (`MIX_KHAC = 1e9`) làm dấu.
- **Kiểm:** `tools/kiem_thu/khop_hong.py` chạy đủ chiêu của T-35 và soát mọi khớp không có NaN.

### A26. Nhà loang màu, quân dính vệt hồng, mút chân quái hồng đặc (tìm thấy khi soát hình 25/12)
- **Hiện tượng:** nhà có quái đứng cạnh loang đỏ và xanh ngọc; quân đứng trước quái bị phủ hồng; mút chân quái lớn và Boss thành mảng hồng.
- **Nguyên nhân:** viền là ảnh mờ một phần tư độ phân giải cộng lên sau cùng, không biết điểm ảnh nào là thân. Lưới viền lại là lưới thô, hụt ở mút chân, nên phần thân thật ở đó bị tô như nền.
- **Sửa:** thân quân, quái, nhà tự đánh dấu vào kênh alpha của ảnh cảnh (`thanDau` ở `src/render/mau-quan.js`, `jointMat` ở `src/render/joint-batch.js`); bước trộn cuối bỏ viền ở những điểm đó.
- **Kiểm:** soi ảnh từng loại: 21 quân, 32 quái, quái đặc biệt và Boss, 10 công trình.

### A27. FPS tụt nặng sau khi kéo camera (người chơi báo 25/12, 18:22)
- **Nguyên nhân:** kho ảnh đất tính sẵn đầy quanh điểm xuất phát và không bao giờ được giải phóng. Kéo camera đi nơi khác thì 60–90% mặt đất phải tính lại từng điểm ảnh ở mỗi khung.
- **Sửa:** `san()` ở `js/mat-dat.js` bỏ ảnh của mảnh xa nhất để lấy chỗ. Bảng ⚙ có thêm tên card và thời gian mỗi khung.
- **Giới hạn:** chưa đo được FPS trên card thật.

### A28. Mặt đất đen kịt sau khi nối lại card đồ họa (tự tìm thấy 25/12)
- **Hiện tượng:** card mất kết nối rồi nối lại được (A22) thì quân, nhà, vách trở lại nhưng đất bằng thành mảng đen, tới khi kéo camera đi chỗ khác.
- **Nguyên nhân:** từ V42, đất bằng ở góc phối cảnh là ảnh tính sẵn, chỉ có trên card. Nối lại thì ảnh rỗng mà game tưởng vẫn còn. Bài `mat_hinh.py` dựng lại cảnh trước khi đo nên không thấy.
- **Sửa:** `matCard()` ở `js/mat-dat.js`, gọi trong `Gf.prototype.revive`: bỏ hết ảnh đất, tính trực tiếp rồi tính sẵn lại dần.
- **Kiểm:** `mat_hinh.py tt`, `titan`, `cu` có thêm phép đo phần khung hình đen, không dựng lại cảnh trước khi đo.

### A29. 13 FPS trên Intel UHD Graphics (người chơi báo 25/12, 22:14)
- **Số đo trên máy người chơi:** card 79 ms mỗi khung, bộ xử lý 7,5 ms, chỉ 16 quân trên màn hình.
- **Nguyên nhân:** mặt đất, vách và đá ở góc phối cảnh phải tính lại từng điểm ảnh ở mọi khung dù camera đứng yên; riêng dò bóng chiếm khoảng một phần ba.
- **Sửa:** lớp nền tĩnh `src/render/nen-tinh.js`; bóng của vật đứng yên tính sẵn vào ảnh đất; hai bản đồ bóng riêng cho vật đứng yên và vật chuyển động.
- **Giới hạn:** lúc đang kéo camera vẫn phải vẽ thẳng, mới giảm khoảng 20 – 30%. Chưa có số đo của bản mới trên card thật.

### A30. “Sát thương toàn quân” không có tác dụng với ba loại bộ binh (tự tìm thấy 26/12, có từ V42.5 trở về trước)
- **Hiện tượng:** mua nâng cấp xong, sát thương đo được của Xạ Thủ, Bắn Tỉa, Chống Tăng không đổi, trong khi bảng ghi “cho cả bộ binh lẫn cơ giới”.
- **Sửa:** ba loại này nay nhận đúng hệ số nâng cấp, nhân cùng hệ số cấp kinh nghiệm.

### A31. Trận dừng hẳn khi quái dựng tường đất gần máy bay đang bay (tự tìm thấy 26/12, mã có từ trước V42.5)
- **Hiện tượng:** `TypeError: Cannot read properties of null (reading '0')` trong `repath`, lặp lại ở mọi bước mô phỏng.
- **Nguyên nhân:** khi có tường mới, game tính lại đường cho mọi quân đang ở trạng thái `move`. Máy bay cũng ở trạng thái đó nhưng không có chỗ đứng dưới đất (`slot`). V43 cho máy bay tự bay về trạm sửa nên dễ gặp hơn.
- **Sửa:** bỏ qua quân không có `slot`. Bài thử: khối 3 của `to_doi.py`, và `khop_hong.py` là bài đã làm lộ ra lỗi.

### A32. Từ Chương 2 quay về thì sân phẳng của căn cứ Chương 2 còn sót trên bản đồ khác (tự tìm thấy 26/12, có từ V43 trở về trước)
- **Hiện tượng:** vào một màn Chương 2 rồi về Chương 1, dữ liệu sân phẳng quanh căn cứ trong bộ vẽ mặt đất vẫn là của bản đồ trước.
- **Nguyên nhân:** `campWorld` chỉ đổi độ cao và loại đất, không đổi danh sách sân (`pads`, `flat`) của `js/mat-dat.js`.
- **Sửa:** `D.luu()` và `D.doi()` cất và trả trọn dữ liệu của từng bản đồ. Kiểm: năm trong sáu góc nhìn của hai chương trùng V43 gần như từng điểm ảnh (lệch trung bình dưới 0,01 trên 255); góc còn lại khác vì V43 chưa kịp tô đất ở vài khung đầu sau khi đổi bản đồ, bản này tô được ngay.

### Lỗi phát sinh trong lúc làm V44, đã sửa trước khi giao
- Miệng hầm sát mỏ hút gần hết quân của đợt vì cửa được chọn theo quãng đường. Nay miệng hầm có phần cố định, không làm mốc so quãng đường.
- Quá nhiều quái cùng tới một chỗ nấp thì con đến sau đứng chen ngoài miệng hốc. Nay mỗi chỗ có trần theo bán kính.
- Quái đi nấp lội qua đầm axit bị tính là đang bị bắn nên bỏ nấp ngay. Nay chỉ tính lúc đã nằm xuống.

### Lỗi phát sinh trong lúc làm V43, đã sửa trước khi giao
- Chọn tổ ngay sau khi có người ngã thì chọn cả người đã chết, do đọc danh sách nửa giây mới dựng lại một lần (`sqMates`, `sqWhole`).
- Mua dồn nhiều lượt Xạ Thủ thì một lượt bị xé sang hai, ba tổ, vì lượt sau chen vào chỗ của người còn đang trên khoang. Nay tổ giữ chỗ cho cả lượt mua (`s.ct`).
- Nút **✚ Tự rút** đẩy nút **Đạn thường** ra ngoài bảng khi đang chọn cả pháo, ở mọi cỡ màn hình. Nay các nút chữ có hàng riêng.
- Nút Chọn thẻ đẩy Dừng và Tiếng ra khỏi màn hình 1533 × 709. Nay nút nằm ở hàng căn cứ và mỏ.
- Bước AI thất bại thì thử lại ngay ở nhịp sau; nay nghỉ một nhịp.

## B. Lỗi vừa và nhỏ đã sửa
| Lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| Quái Chương 2 được mô tả “đi vòng đường bùn” nhưng lại đi thẳng qua đảo (M09 đợt 4, 7; M12 đợt 2, 3) | Đường ngắn nhất không phải đường trong lời thoại | Thêm điểm đi vòng cho nhóm; công cụ soát đường đi so với lời mô tả |
| Cóc Phun ở M09 đi đường vòng trên cạn thay vì lội hồ | Lòng hồ sâu chặn hết | Mở hai dải nước cạn từ bờ ra đảo |
| Mỏ M25 trùng chỗ với xưởng D23 (M08) | Đặt cùng toạ độ | Dời M25 tới (174, 392) |
| Câu báo cáo ghi “2 xe và máy bay” dù không mất máy bay | Gộp chung một nhóm | Tách xe, pháo, máy bay, Siêu Chiến Binh, Titan |
| Đạn, quân, quái đi giật khi màn hình trên 30 hình/giây | Mô phỏng chạy 30 bước/giây, vẽ đúng vị trí của bước cuối | Vẽ nội suy giữa hai bước |
| Bộ nhớ tăng khi chơi lại nhiều lần | Đá, cây, ổ quái của trận cũ không được giải phóng | Giải phóng đúng lúc, giữ lại tài nguyên dùng chung |
| Lời hướng dẫn chỉ sai phím (T, Ctrl+số), sai tầm pháo, sai tầm phòng không, sai khoảng cách tới mốc | Viết theo bản thiết kế, không đối chiếu với luật thật | Soát từng câu của 64 đợt với cấu hình, bản đồ và mã chiêu |
| Lời thoại nói Boss III đứng chặn cầu L28 (M12 đợt 10), trong khi nó đi thẳng tới căn cứ | Lời và kịch bản không khớp | Sửa lời theo đường đi thật |
| Giàn khoan cổ ở M12 hiện nhãn “Đang chiếm mỏ” | Dùng chung mô hình với mỏ phụ | Giàn khoan cảnh không còn là mỏ chiếm được |
| Bấm vào Boss không ra lệnh bắn Boss | Chỉ ổ quái mới nhận lệnh này | Chọn quân rồi bấm vào Boss hoặc quái đặc biệt là dồn hỏa lực vào nó |
| Xe thả bằng khoang hàng sát vách núi nằm lọt trong đá (chơi ngẫu nhiên bắt được 1 lần trong 4 trận) | Tìm chỗ đáp trong 40 ô không có chỗ vừa thì đặt luôn tại chỗ | Tìm rộng tới 160 ô |
| Xe nặng đang đứng yên bị đám đông đẩy lên hòn đá nhỏ rồi nằm lồng trong đá (chơi ngẫu nhiên bắt được 1 lần trong 8 trận) | Xe chỉ nghiền đá khi tự chạy, không nghiền khi bị đẩy | Bị đẩy lên đá thì cũng nghiền vỡ hòn đá đó |
| Tên khu đè lên chữ của mốc trên bản đồ nhỏ trong chiến dịch | Bản đồ nhỏ của màn vẫn ghi tên khu như bản đồ dài | Bỏ tên khu ở đó, tiêu đề đã có |
| Số thẻ đè lên tên khu, tựa game bị cắt ở màn hình 844 × 390 | Bố cục chỉ tính cho màn cao | Thêm bố cục cho màn hình thấp và điện thoại nằm ngang |
| Công cụ kiểm thử `window.__td` có trong bản chơi | Bản chơi và bản kiểm dùng chung một trang | Tách sang `kiem_thu.html`; bản chơi không còn |
| Căn cứ to gấp ba nhưng vài luật vẫn dùng cỡ cũ: thời tiết xấu rơi trúng nóc, máy bay bay thấp hơn nóc, Titan và Tổ Hợp SM giữ chỗ sát tường | Khoảng cách viết thẳng bằng số cho căn cứ bán kính 12 | Tính theo cỡ căn cứ của trận |
| Nhà Máy Khai Thác đặt sát vách thì thợ ra cửa là kẹt | Chỉ xét chỗ đặt nhà, không xét lối ra | Lối ra cũng phải trống; nhà to tự san phẳng nền và lối ra |
| Căn cứ vừa đáp, vỏ khoang đã chìm xuống đất mà vẫn hiện một vùng viền xanh lớn trong gần 1 giây | Viền sáng nhìn xuyên đất; khoang cũ nhỏ nên khó thấy, khoang của Siêu Căn Cứ to gấp ba | Khoang đang lún thì không vẽ viền |
| Đang chọn quân mà bấm trúng Nhà Lính thì nhà bị tắt còn quân đứng yên; bấm trúng Trạm Sửa Chữa thì không có gì xảy ra; bấm trúng căn cứ thì mất chọn quân | Nhà và căn cứ to lên nên rất dễ bấm trúng, mà cú bấm luôn được hiểu là “bấm vào nhà” | Đang chọn quân thì đó là lệnh tới đứng cạnh nhà. Xưởng Titan và nhà máy có bảng riêng vẫn mở bảng |
| Bảng Titan đang mở, bấm T rồi Esc: bảng nằm khuất phía dưới đóng, bảng nâng cấp vẫn còn; bấm P khi đang xem nâng cấp thì thẻ tạm dừng nằm khuất, không bấm “Chơi tiếp” được | Mỗi bảng tự bắt phím Esc, không biết bảng nào đang ở trên | Mở lớp phủ thì bảng Titan đóng lại; P đóng bảng nâng cấp trước rồi mới tạm dừng |
| Thả quân trúng căn cứ hoặc nhà: khoang rơi xuyên nóc, quân bị hất văng ra rìa ngay lập tức | Chỗ đáp chỉ xét địa hình; căn cứ giờ rộng gấp ba nên thấy rõ | Khoang dạt ra mép ngay từ lúc thả, cả tổ dạt về cùng một phía |

| Boss chưa trinh sát tới vẫn hiện trên bản đồ nhỏ và bản đồ lớn | Bản cũ luôn vẽ dấu Boss | Bố cục RTS chỉ vẽ Boss đã thấy; bố cục Cổ điển giữ như cũ |
| Bảng Phòng thử nằm bên phải mà lời nhắc ghi “bên trái” | Câu viết từ lúc bảng còn ở bên trái | Sửa câu |

### Lỗi phát sinh trong lúc làm V37–V41, đã sửa trước khi giao
| Lỗi | Cách phát hiện | Cách sửa |
|---|---|---|
| Cầm mẫu công trình thì mỗi khung hình báo lỗi | `rts_xay.py` | Lớp vẽ bỏ qua công cụ mẫu |
| Nút “Đặt lại”, “Rải thảm” ra ngoài mép màn hình ở 1366×768 và 1280×720 khi đang chọn quân | `rts_co_man.py` | Thu khoảng đệm, giữ cỡ chữ |
| Đội hình phân tán bị vách chắn thì có người đứng sát nhau | `rts_lenh.py` | Tìm ô khác vẫn thưa trước khi chịu đứng sát |
| Màn kết quả hiện mà ô quân đoàn và cảnh báo nổi lên trên | `rts_tron_tran.py` | Màn kết quả và menu dừng nằm trên cùng |
| Gửi quân bằng thẻ Đông Bắc mà lời báo ghi “→ Căn cứ” | `rts_tron_tran.py` | Lời báo ghi đúng thẻ đã bấm, thêm chỗ tập kết nếu khác |
| Bảng hướng dẫn chiến dịch nằm đè lên thẻ mặt trận cuối, gần hai giây mới về đúng chỗ một lần | Soi ảnh chụp M08 | Mã của bố cục Cổ điển xóa vị trí bảng ở mỗi nhịp. Nay bố cục nào tự đặt chỗ của bố cục đó; đo 10 nhịp liên tiếp cách thẻ đều 6 điểm ảnh |
| Bản đồ chiến thuật đè mép thẻ mặt trận 4 điểm ảnh ở màn hình rộng dưới 1.500 | `rts_ban_do.py` | Dời mép trái bản đồ |

### Lỗi giao diện tìm thấy khi soát lại V41 ở màn hình tỉ lệ 125%, đã sửa trong V41.1
| Lỗi | Cách phát hiện | Cách sửa |
|---|---|---|
| Lời chào lần đầu nằm đè lên bảng Quân, bảng Công trình | Soát ở 1533×709, tỉ lệ 125% (cỡ màn hình trong ảnh người chơi gửi) | Mở bảng hoặc bản đồ thì lời chào ẩn đi |
| Bản đồ chiến thuật bị thu còn một nửa khi lời chào đang hiện, và chạm vào bảng quân, chú giải ở vài cỡ màn | như trên, đo lại ở năm cỡ màn | Tính lại chỗ đặt bản đồ (`tmSize`) theo các bảng đang mở thật |
| Chữ “sẵn sàng” dưới nút kỹ năng bị cắt thành “sẵn sà…” | như trên | Bố cục RTS dùng chữ ngắn “3/3 lượt” |
| Tên mặt trận đè lên tên mỏ trên bản đồ chiến thuật | như trên | Nhãn mặt trận né nhãn mỏ |
| Tên căn cứ ở mép bản đồ chiến thuật bị cụt | như trên | Giữ nhãn nằm trọn trong bản đồ |

## C. Báo động giả đã soát
- **V41.1, `moc_luu.py hong` rớt 1 mục ở 1 trên 2 lượt:** bài thử đọc thẻ màn sau đúng 0,4 giây, trong khi danh sách màn đọc kho lưu không đồng bộ và máy đang chạy ba trình duyệt nên thẻ hiện chậm hơn; dòng in ra ngay sau đó đã đúng. Đã cho bài thử chờ thẻ. Không sửa game.
- **V41.1, `giu_mo.py` rớt 3 mục, `mat_hinh.py titan` rớt 1 mục ở lượt đầu:** bài giữ mỏ bấm phím 2 theo bố cục Cổ điển trong khi game mở bố cục RTS (ở RTS lời báo nằm ở thẻ cảnh báo bên phải); bài Titan thả quái vào vùng sương chưa mở nên quái chưa hiện. Đã sửa bài thử, chạy lại đạt 21/21 ở cả hai bố cục và 11/11. Không sửa game.
- **“Số không hợp lệ (NaN)” ở thợ mỏ:** quân bộ không có độ cao, và từ bản này “chưa có” được ghi là NaN. Đã sửa phép soát, không sửa game.
- **“Quân đã chết vẫn bắn thẳng” (Chống Tăng):** viên plasma bay tới 1,6 giây. Người bắn ngã trong lúc đạn đang bay thì đạn vẫn trúng, đúng như thiết kế. Đã sửa phép soát, không sửa game.
- **“Tải lại trang thì mất tiến trình chiến dịch” (V41, bài `choi_chuot.py`, 2 trên 4 lần chạy):** bộ thử chèn một đoạn mã đọc ghi `localStorage` ở đầu trang. Trên địa chỉ `file://`, Chromium do Playwright điều khiển khi đó đánh mất bản ghi trước ở 17–18 trong 25 lần tải lại, đo bằng một trang trống không có game. Bỏ đoạn mã chèn thì 0/25 lần mất, trên `http://` cũng 0/25. Đã sửa bộ thử, không sửa game.

## D. Đã soát 25 nhóm lỗi trong bản giao việc
Cột “Cách soát” ghi đúng việc đã chạy thật. `bat_bien.py` là người chơi bấm lệnh ngẫu nhiên, soát sau mỗi bước mô phỏng; `choi_chuot.py`, `choi_giao_dien.py` chơi bằng chuột và phím thật.

| Nhóm lỗi | Cách soát | Kết quả |
|---|---|---|
| JavaScript, bảng điều khiển | Mọi lượt chạy đều bắt lỗi trang và dòng lỗi của bảng điều khiển | A17 đã sửa; các lượt sau cùng không còn dòng nào |
| Tải mô hình, kết cấu | Mở bản chơi trên máy chủ thật, bắt mọi tệp không tải được | Không thiếu tệp |
| Hoạt ảnh, khung xương | Chụp từng loại quân, quái, Boss, Titan khi đi, bắn, chết | A13 đã sửa |
| Xuyên địa hình | `bat_bien.py`: đứng trong đá quá 4–5 giây | A14, A15 và lỗi khoang hàng sát vách đã sửa; tám trận ngẫu nhiên cuối không gặp ca nào |
| Đơn vị chồng lên nhau | `bat_bien.py`: hai quân đứng yên mà tâm quá gần | A7 đã sửa |
| Quái đứng im, tìm đường | `quai_ket.py`, `quan_di.py`, `bat_bien.py` | A3, A4, A6, A12, A14 đã sửa |
| Lựa chọn mục tiêu | Chơi hết 12 màn, xem quái và quân bắn vào đâu | A3, A5, A8, A16 đã sửa |
| Đạn xuất hiện sai vị trí | `bat_bien.py`: đo từng viên lúc rời nòng tới người bắn | Không có viên nào sai |
| Sát thương tính nhiều lần | `bat_bien.py`: mỗi viên nổ một lần, mỗi mục tiêu ăn đòn một lần trong lần nổ đó | Không có |
| Kỹ năng không hồi chiêu | `bat_bien.py` với chiêu của quái; `choi_chuot.py` với chiêu F, 8 của người chơi | Không có |
| Công trình không hoạt động | `bat_bien.py`: nhà máy thiếu thợ mà không ra thợ, xưởng Titan có việc mà đứng im | A9 đã sửa |
| Tài nguyên tăng giảm sai | `bat_bien.py`: âm, không phải số, nhảy vọt; so tiền trước và sau khi mua, hủy | Không có |
| Đã chết vẫn tấn công | `bat_bien.py`: soát người ra đòn ngay lúc gây sát thương | Không có (báo động giả ở mục C) |
| Không quân bay xuyên công trình | `bat_bien.py`: so độ cao với nóc nhà ngay bên dưới | Không có |
| Không kết thúc đợt quái | Người chơi giả chơi hết 12 màn và Thử thách | A1, A3, A5, A8, A12, A14, A16 đã sửa |
| Boss không xuất hiện | `bat_bien.py`: đợt chia hết cho 5 phải có Boss trong 40 giây; các đợt Boss của 12 màn | Không có |
| Giao diện bị tràn | Chụp ở 1920 × 1080, 1366 × 768, 844 × 390 | Bố cục màn hình thấp đã thêm |
| Camera | `choi_chuot.py`, `choi_giao_dien.py`: góc đầu trận, nhảy tới mốc, trượt mép | Không còn |
| Lưu game, chuyển màn | `choi_giao_dien.py`: thắng, thua, chơi lại từ mốc, màn kế, tải lại trang | Mốc giữa màn mất khi tải lại trang (mục E) |
| Rò rỉ bộ nhớ, FPS giảm dần | Chơi lại nhiều lần và để chạy lâu (T15 trong `PERFORMANCE_REPORT.md`) | Đã sửa, số đo ở báo cáo hiệu năng |

## E. Còn lại
| Việc | Mức ảnh hưởng | Ghi chú |
|---|---|---|
| Quái dừng chừng 10 giây trong khe rất hẹp | Nhỏ, tự gỡ được | 3 lượt trong 2.400 con, con nào cũng tự thoát |
| Quân lẻ đi vòng lâu khi các nhà to xếp sát nhau | Nhỏ | 1 trong 278 quân chưa tới nơi sau 130 giây |
| Xe nặng không tới được vài điểm mà lính tới được | Nhỏ, theo luật gốc | Lệnh vẫn nhận cho cả nhóm; xe không có đường thì đứng lại và có lời báo |
| Chưa biết chắc lý do trình duyệt trên máy người chơi cắt kết nối card đồ họa (A22) | Vừa | Game đã tự xử lý được cả hai trường hợp nối lại và không nối lại. Nếu còn gặp, chụp bảng báo: dòng cuối ghi tên card, lần thứ mấy, số ảnh và cỡ khung |
| Sân tập và Phòng thử không cất được khi mất hẳn kết nối card | Nhỏ | Nối lại được thì vẫn chơi tiếp; phải tải lại trang thì mở từ đầu. Bảng báo nói rõ |
| Chiến dịch, màn hình 1366×768 trở xuống: vừa có bảng hướng dẫn vừa đang chọn quân thì chiến trường thoáng 83–84%, chưa tới mốc 85% | Nhỏ | Đã tính lúc bảng thu gọn. Thử thách và màn 1920×1080 đều đạt |
| Bộ quy tắc điểm nguy cơ chưa có người thật thử | Chưa rõ | Trọng số ở `RTS_THREAT` (`src/config/fronts-data.js`) là giả thuyết, chỉnh được mà không ảnh hưởng chiến đấu |
| Góc phối cảnh và mặt đất chi tiết nặng hơn góc cũ | Vừa, chưa đo trên card thật | Số đo ở `PERFORMANCE_REPORT.md`, mục V42. Máy yếu thì tắt *Bóng đổ*, hoặc chọn *Góc nhìn: Thẳng (cũ)* |
| Ở góc phối cảnh, sát rìa bản đồ thấy vùng tối ngoài biên | Nhỏ | Do camera nhìn chéo; không ảnh hưởng thao tác |
| M06, từ đợt 10: có lúc vài con quái cuối đợt chạy loanh quanh xa quân ta, người chơi giả không đi tìm nên đợt kéo dài quá 330 giây | Vừa, có từ V43 | Người chơi thật vẫn đi diệt được. Thấy ở đợt 10 (V43: ba con `khuyen` quanh x 775) và đợt 13 (V44: chín con quái bay quanh x 635). Nên xem lệnh của chỉ huy bầy khi chỉ còn vài con |
| Một Xạ Thủ đứng yên 14 giây giữa đường trong trận rất đông trên L06 (149 quân, 196 quái) | Nhỏ, hiếm, có từ trước V44 | `bat_bien.py` với BANDO=L06, hạt 6; nền ở đó trống. Trên bản đồ dài cũ cũng gặp (hạt 6) nên không do bản đồ mới |
| Đội hình phân tán: Xe Tăng bị chen có thể dừng sớm, cách chỗ được giao vài ô tới hơn hai chục ô, nên có lính đứng sát xe | Nhỏ, có từ V42.5 | Luật dừng khi kẹt của xe nặng trong `stepDefs`. Chưa đổi vì ảnh hưởng mọi đường đi của xe |
| Bản đồ L03: không có chỗ đủ rộng, phẳng cho Nhà Máy Lắp Ráp Titan gần căn cứ, chỗ gần nhất cách 383 ô. V10 chỉ có vài chỗ trong 300 ô | Vừa, có từ V44 | Tìm thấy ngày 26/12 khi rà `spot('nha_titan')` trên 20 bản đồ; 18 bản đồ còn lại có chỗ cách căn cứ 72–83 ô. Muốn sửa thì san thêm một bãi trong `tools/ban_do_tt/thiet_ke_1200x800/ban_do.py` |
| Máu, giá, số đoạn tường và Lô Cốt (V45) mới cân bằng bằng máy | Chưa rõ | Chỉnh ở `oe.tuong`, `oe.lo_cot` (`src/config/units-and-buildings.js`), tốc độ phá của Boss và quái đặc biệt ở `TG` (`src/units/walls.js`) |
| Con số của tổ đội, cấp, tự rút, thẻ mới cân bằng bằng người chơi giả | Chưa rõ | Chỉnh ở `src/config/squads-config.js` |
| Dữ liệu mô hình của Vệ Binh Khiên còn trong `mohinh3.js` (1,4 MB) | Không đáng kể | Không nạp lên card. Giữ vì là tài sản gốc |
| Chưa đo FPS trên card đồ họa thật | Chưa rõ | Môi trường này không có card. Mở `kiem_thu.html`, bấm **Đo hết** trên máy của bạn |
| Chưa kiểm âm thanh, giọng nói bằng tai | Chưa rõ | Chỉ biết là không có lỗi khi phát |
| Chưa có người thật chơi bản này | Chưa rõ | Độ khó mới cân bằng bằng người chơi giả |
| Chỉ chạy thử trên Chromium | Chưa rõ | Chưa mở bằng Firefox, Safari |
| Điện thoại mới xem bố cục, chưa chơi bằng cảm ứng | Chưa rõ | Đã xem ở 844 × 390 và 390 × 844 |

Các lỗi sửa ở những bản trước nằm trong `CAP_NHAT_21_12.txt` và `CHANGELOG.md`.
