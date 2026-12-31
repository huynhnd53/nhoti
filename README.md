# Nhờ Tí – bản demo bấm thử

Web app tĩnh để test UX trên iPhone. Không cần máy chủ, không cần cài gì. Dữ liệu cố định, phía bên kia (người làm / người nhờ) được giả lập tự trả lời sau vài giây.

## Đưa lên GitHub Pages

1. Tạo repo mới trên GitHub, ví dụ `nhoti-demo` (Public).
2. Tải toàn bộ file trong thư mục này lên gốc repo (kéo thả trên trang GitHub: **Add file → Upload files**).
3. Vào **Settings → Pages** → *Source*: `Deploy from a branch` → Branch `main`, thư mục `/ (root)` → **Save**.
4. Khoảng 1 phút sau có link dạng `https://<tên-tài-khoản>.github.io/nhoti-demo/`.

## Thêm vào màn hình chính iPhone

Mở link bằng **Safari** → nút **Chia sẻ** → **Thêm vào MH chính**. Mở từ biểu tượng sẽ chạy toàn màn hình như app.

## Cấu trúc

| File | Nội dung |
|---|---|
| `index.html` | Khung trang, khai báo để chạy toàn màn hình trên iPhone |
| `app.css` | Toàn bộ giao diện (màu, chữ, nút, thẻ, thanh dưới kiểu kính) |
| `app.js` | Các màn hình, luồng và giả lập phía bên kia |
| `web.html`, `web.css`, `web.js` | **Trang web công khai**: Khám phá (chợ người làm) và hồ sơ từng người, xem được không cần đăng nhập |
| `i18n.js` | **Bản dịch tiếng Anh** (VI → EN) chạy khi bật English. Thêm câu mới trong `app.js` thì thêm bản dịch vào đây |
| `data.js` | **Dữ liệu mẫu**: danh mục dịch vụ, người làm, người nhờ, việc quanh đây. Sửa ở đây để đổi nội dung |
| `manifest.webmanifest`, `icons/` | Tên app và biểu tượng khi thêm vào màn hình chính |

## Kịch bản để test

- **Đăng nhập**: Google một chạm, hoặc email + mật khẩu → mã OTP (nhập 6 số bất kỳ) → đặt tên. Có cả Quên mật khẩu 3 bước.
- **Bạn đi nhờ**: Khám phá → gõ "khiêng tủ" → chọn người → hồ sơ → Nhờ ngay → người làm nhận, gửi thẻ chốt đơn → Đồng ý chốt → người làm báo xong → Xem thanh toán (QR) → gửi bill → người làm xác nhận → đánh giá.
- **Bị từ chối**: nhờ **Thu Hà** (luôn từ chối) để xem trạng thái bị từ chối.
- **Không có ai**: tìm "làm nail" để xem màn kết quả rỗng.
- **Gõ câu khó hiểu**: gõ "abc" để xem màn hỏi lại.
- **Bạn đi làm**: Hoạt động → lời nhờ của Chị Mai → Nhận việc → gửi thẻ chốt đơn → người nhờ đồng ý → Báo xong (lần đầu sẽ hỏi tài khoản nhận tiền) → người nhờ gửi bill → Đã nhận tiền.
- **Nhận việc người khác đăng**: Khám phá → thẻ có viền đen → Để tôi → nhận luôn, ai bấm trước thì được. Việc "Phụ bếp quán lẩu" cố ý để người khác nhận mất, để thử tình huống chậm tay.
- **Đăng việc**: nút + → chọn loại việc, giá → Đăng → khoảng 5 giây có người nhận → làm luôn, không cần chốt đơn. Đổi người miễn phí trong 2 phút đầu.
- **Mua hộ đồ ăn**: thẻ xanh đầu trang chủ → chọn món, mức tiền món tối đa → có người nhận → họ mua, gửi hóa đơn → tới nơi mới trả tiền món + tiền công. Vai người làm: thử việc "Mua hộ · 2 món" của Anh Long.
- **Hủy**: trong trò chuyện, hủy trước khi chốt (không cần lý do) và sau khi chốt (chọn lý do, cảnh báo tạm khóa).
- **Hết giờ**: nhờ **Hoàng Nam** (không bao giờ trả lời) → Cá nhân → **Tua nhanh 15 phút** → vào lại chat: đơn tự đóng, có 3 người khác để nhờ. Tua nhanh cũng làm hết giờ các lời nhờ, chốt đơn và việc đăng đang đếm ngược.
- **Chưa thấy tiền (bạn đi làm)**: đơn Mua hộ của Anh Long → Chưa thấy tiền → Tua nhanh 15 phút → có Nhắn người nhờ / Khiếu nại / Đã nhận tiền.
- **Chưa thấy tiền (bạn đi nhờ)**: đơn Khiêng tủ của **Quốc Bảo** → Thanh toán → gửi bill → anh ấy báo chưa thấy tiền → Gửi lại bill.
- **Báo cáo và chặn**: trong chat bấm nút ba chấm → Báo cáo (chọn lý do, có thể chặn luôn) hoặc Chặn. Người bị chặn biến mất khỏi Hoạt động và kết quả tìm. Bỏ chặn ở Cá nhân → Người đã chặn.
- **Trang web công khai**: mở `web.html` (link: .../nhoti/web.html). Trang chủ chỉ có ảnh, tên, dòng nổi bật. Gõ tìm, lọc theo dịch vụ, bấm một người để xem chi tiết (giới thiệu, việc nhận và giá, khu vực, tại chỗ hay online, mạng xã hội) (`web.html#/u/minhtuan`). Điền yêu cầu → **Nhờ ngay** → chưa đăng nhập thì được mời đăng nhập, xong app tự gửi lời nhờ đã điền; đã đăng nhập thì mở thẳng app. 
- **Ngôn ngữ và khu vực**: màn chào có nút đổi Tiếng Việt / English. Cá nhân → Ngôn ngữ và khu vực để chọn thêm khu vực: Việt Nam (đ, km, VietQR/ngân hàng) hoặc United States (USD, dặm, Zelle/Venmo/Cash App/PayPal). Tiền mặt luôn có. Giá quy đổi tạm (5.000đ ≈ 1$), địa điểm mẫu vẫn ở Hà Nội.
- **Hạn trả lời 12 giờ**: chọn *Tối nay*, *Ngày mai* hoặc *Cuối tuần* trước khi nhờ → lời nhờ và chốt đơn có hạn 12 giờ (việc *Ngay bây giờ* vẫn 15 phút). Đơn Dọn nhà của Lan Anh có sẵn để xem.
- **Premium**: Cá nhân → Gói trả phí (199k/tháng, miễn phí 3 lượt chủ động mỗi ngày). Ở kết quả tìm có nút **Chỉ người dùng Premium**: chưa có Premium thì mở lời mời, có rồi thì lọc (thử *Khiêng vác* hoặc *Dọn dẹp*).
- **Xác minh và xếp hạng**: Cá nhân → Xác minh ID/Passport. Người đã xác minh có huy hiệu và đứng trên người chưa xác minh trong kết quả.
- **Thu nhập**: bấm dòng *7 ngày · kiếm / chi* ở Hoạt động (hoặc Cá nhân → Thu nhập) để xem theo ngày và theo tuần.
- **Cá nhân**: bật/tắt Nhận việc, sửa dịch vụ nhiều đơn vị giá, tài khoản nhận tiền, đặt lại dữ liệu demo.

## Ghi chú

- Trạng thái lưu trong trình duyệt của từng máy (localStorage). App mở từ màn hình chính có bộ nhớ riêng, tách với Safari.
- Muốn làm lại từ đầu: Cá nhân → **Đặt lại dữ liệu demo** (bấm 2 lần).
- Chưa làm trong demo: gửi ảnh, thanh toán Premium thật, lịch sử tìm kiếm, bản đồ, thông báo đẩy.
- Lời nhờ, chốt đơn và việc đăng có đồng hồ 15 phút thật: để máy lâu rồi mở lại sẽ thấy đơn đã hết giờ. Bấm Đặt lại dữ liệu demo để có đơn mới.
