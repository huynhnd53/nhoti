// Dữ liệu cố định cho bản demo Nhờ Tí. Sửa ở đây để đổi nội dung hiển thị.
window.NHOTI_DATA = (function () {
  // Danh mục dịch vụ dùng chung: tìm kiếm, đăng việc, thiết lập dịch vụ của người làm
  const catalog = [
    { id: 'khieng', name: 'Khiêng vác', icon: '📦', kw: ['khieng', 'vac', 'be ', 'tu ', 'thung', 'do nang', 'mang len', 'mang xuong', 'do tay'] },
    { id: 'chuyennha', name: 'Chuyển nhà', icon: '🚛', kw: ['chuyen nha', 'chuyen do', 'don phong tro', 'xe tai', 'xe ba gac'] },
    { id: 'dondep', name: 'Dọn dẹp', icon: '🧹', kw: ['don dep', 'don nha', 'lau nha', 've sinh', 'quet'] },
    { id: 'muaho', name: 'Mua hộ', icon: '🛒', kw: ['mua ho', 'di cho', 'mua do', 'mua thuoc', 'do an'] },
    { id: 'giaoho', name: 'Giao hộ', icon: '🛵', kw: ['giao', 'ship', 'chuyen phat', 'gui do'] },
    { id: 'giatui', name: 'Giặt ủi', icon: '🧺', kw: ['giat', 'ui ', 'quan ao'] },
    { id: 'diennuoc', name: 'Sửa điện nước', icon: '🔧', kw: ['dien nuoc', 'voi nuoc', 'ong nuoc', 'bong den', 'o dien', 'sua dien'] },
    { id: 'dienthoai', name: 'Sửa điện thoại', icon: '📱', kw: ['dien thoai', 'man hinh', 'pin '] },
    { id: 'thucung', name: 'Trông thú cưng', icon: '🐶', kw: ['cho', 'meo', 'thu cung', 'dat cho'] },
    { id: 'trongbe', name: 'Trông bé', icon: '🧸', kw: ['trong be', 'trong tre', 'giu tre', 'em be'] },
    { id: 'nauan', name: 'Nấu cơm', icon: '🍳', kw: ['nau', 'com', 'bep'] },
    { id: 'phubep', name: 'Phụ bếp', icon: '🍲', kw: ['phu bep', 'rua bat', 'so che'] },
    { id: 'daykem', name: 'Dạy kèm', icon: '🎓', kw: ['day kem', 'gia su', 'hoc ', 'bai tap'] },
    { id: 'dichtl', name: 'Dịch tài liệu', icon: '🌐', kw: ['dich', 'tieng anh', 'phien dich'] },
    { id: 'thietke', name: 'Thiết kế', icon: '🎨', kw: ['thiet ke', 'logo', 'banner', 'cv'] },
    { id: 'chupanh', name: 'Chụp ảnh', icon: '📸', kw: ['chup', 'anh ', 'quay'] },
    { id: 'lamnail', name: 'Làm nail', icon: '💅', kw: ['nail', 'mong'] },
    { id: 'cuuho', name: 'Cứu hộ xe', icon: '🚗', kw: ['xe hong', 'cuu ho', 'thung lop', 'va lop', 'het xang', 'xe may', 'o to'] }
  ];

  // Người làm quanh đây (dữ liệu mẫu, tên tự đặt)
  const people = {
    b1: { name: 'Minh Tuấn', color: '#E4DEFF', verified: true, star: 4.9, reviews: 32, connects: 128, reply: '~2 phút', dist: 0.5, status: 'ready', premium: true,
      intro: 'Mình ở ngay Dịch Vọng, khỏe, có xe ba gác. Rảnh buổi tối và cuối tuần, gọi là tới trong 15 phút.',
      services: [
        { s: 'khieng', note: 'Tủ lạnh, máy giặt, có xe ba gác', prices: [[150000, 'chuyến'], [80000, 'giờ']] },
        { s: 'chuyennha', note: 'Trọn gói, có xe tải nhỏ', prices: [[900000, 'chuyến']] },
        { s: 'dondep', note: 'Dọn sau chuyển nhà', prices: [[80000, 'giờ']] },
        { s: 'giaoho', note: 'Trong quận', prices: [[30000, 'đơn']] },
        { s: 'diennuoc', note: 'Việc nhỏ: bóng đèn, vòi nước', prices: [[100000, 'lần']] }
      ] },
    b2: { lateMoney: true, name: 'Quốc Bảo', color: '#FFE3C2', verified: true, star: 4.7, reviews: 18, connects: 54, reply: '~5 phút', dist: 1.2, status: 'ready',
      intro: 'Sinh viên năm cuối, nhận việc tay chân giờ rảnh. Nhanh, cẩn thận.',
      services: [
        { s: 'khieng', note: '2 người, có dây chằng', prices: [[180000, 'chuyến']] },
        { s: 'muaho', note: 'Chợ, siêu thị gần nhà', prices: [[15000, 'đơn']] },
        { s: 'dondep', note: '', prices: [[70000, 'giờ']] }
      ] },
    b3: { name: 'Thu Hà', color: '#D6F0FF', verified: false, star: 4.8, reviews: 9, connects: 21, reply: '~20 phút', dist: 2.4, status: 'away', willDecline: true,
      intro: 'Nhận việc nhà, giặt ủi, trông bé buổi tối.',
      services: [
        { s: 'khieng', note: 'Đồ nhẹ', prices: [[200000, 'chuyến']] },
        { s: 'giatui', note: '', prices: [[25000, 'kg']] },
        { s: 'trongbe', note: '', prices: [[60000, 'giờ']] }
      ] },
    b4: { name: 'Lan Anh', color: '#FFD9E4', verified: true, star: 5.0, reviews: 41, connects: 160, reply: '~3 phút', dist: 0.8, status: 'ready', premium: true,
      intro: '5 năm làm giúp việc theo giờ. Có dụng cụ riêng.',
      services: [
        { s: 'dondep', note: 'Có dụng cụ, nước lau', prices: [[90000, 'giờ'], [700000, 'căn']] },
        { s: 'giatui', note: 'Giao nhận tận nơi', prices: [[30000, 'kg']] },
        { s: 'nauan', note: 'Cơm gia đình 3–5 người', prices: [[150000, 'bữa']] }
      ] },
    b5: { name: 'Đức Huy', color: '#DFF5C8', verified: true, star: 4.6, reviews: 27, connects: 77, reply: '~10 phút', dist: 0.6, status: 'ready',
      intro: 'Thợ điện nước, sửa điện thoại. Có mặt trong 30 phút.',
      services: [
        { s: 'khieng', note: 'Đồ vừa và nhỏ', prices: [[140000, 'chuyến']] },
        { s: 'muaho', note: 'Siêu thị, nhà thuốc', prices: [[15000, 'đơn']] },
        { s: 'giaoho', note: 'Trong quận', prices: [[28000, 'đơn']] },
        { s: 'diennuoc', note: 'Vòi nước, ống, ổ điện', prices: [[120000, 'lần']] },
        { s: 'dienthoai', note: 'Thay pin, màn hình', prices: [[150000, 'máy']] }
      ] },
    b6: { silent: true, name: 'Hoàng Nam', color: '#FFF1B8', verified: false, star: 4.5, reviews: 12, connects: 40, reply: '~5 phút', dist: 0.9, status: 'ready',
      intro: 'Chạy xe máy cả ngày, mua hộ giao hộ trong quận.',
      services: [
        { s: 'muaho', note: 'Đồ ăn, thuốc, tạp hoá', prices: [[15000, 'đơn']] },
        { s: 'giaoho', note: '', prices: [[25000, 'đơn']] },
        { s: 'cuuho', note: 'Vá lốp, đẩy xe', prices: [[80000, 'lần']] }
      ] },
    b7: { name: 'Ngọc Trâm', color: '#EADCF8', verified: true, star: 4.9, reviews: 22, connects: 63, reply: '~15 phút', dist: 3.1, status: 'ready',
      intro: 'Designer tự do. Nhận việc gấp trong ngày.',
      services: [
        { s: 'thietke', note: 'CV, banner, logo nhỏ', prices: [[100000, 'mẫu']] },
        { s: 'chupanh', note: 'Ảnh sản phẩm nền trắng', prices: [[30000, 'ảnh']] },
        { s: 'dichtl', note: 'Anh – Việt', prices: [[80000, 'trang']] }
      ] },
    b8: { name: 'Thảo Vy', color: '#FFE0CC', verified: true, star: 4.8, reviews: 35, connects: 90, reply: '~4 phút', dist: 0.9, status: 'ready',
      intro: 'Giáo viên mầm non, nhận trông bé và dạy kèm tiểu học.',
      services: [
        { s: 'dondep', note: 'Dọn nhà, lau kính', prices: [[75000, 'giờ']] },
        { s: 'muaho', note: 'Chợ, quán ăn', prices: [[15000, 'đơn']] },
        { s: 'trongbe', note: 'Bé 2–8 tuổi', prices: [[70000, 'giờ']] },
        { s: 'daykem', note: 'Toán, Tiếng Việt lớp 1–5', prices: [[120000, 'buổi']] },
        { s: 'thucung', note: 'Dắt chó, cho ăn', prices: [[50000, 'lần']] }
      ] },
    b9: { name: 'Văn Khoa', color: '#D9E7FF', verified: true, star: 4.7, reviews: 50, connects: 210, reply: '~3 phút', dist: 0.8, status: 'ready', premium: true,
      intro: 'Sửa xe lưu động 24/7.',
      services: [
        { s: 'khieng', note: 'Khỏe, có dây chằng', prices: [[160000, 'chuyến']] },
        { s: 'dondep', note: '', prices: [[85000, 'giờ']] },
        { s: 'muaho', note: 'Đồ nặng, nước, gạo', prices: [[15000, 'đơn']] },
        { s: 'giaoho', note: '', prices: [[30000, 'đơn']] },
        { s: 'cuuho', note: 'Vá lốp, kích bình, hết xăng', prices: [[100000, 'lần']] },
        { s: 'phubep', note: 'Phụ quán buổi tối', prices: [[50000, 'giờ']] }
      ] },
    // Người nhờ (bên thuê)
    a1: { name: 'Chị Mai', color: '#E4DEFF', verified: true, star: 4.8, reviews: 12, connects: 12, reply: '~3 phút', hirer: true },
    a2: { name: 'Anh Long', color: '#FFE3C2', verified: true, star: 4.6, reviews: 7, connects: 7, reply: '~6 phút', hirer: true },
    a3: { name: 'Cô Hạnh', color: '#DFF5C8', verified: true, star: 4.9, reviews: 20, connects: 20, reply: '~2 phút', hirer: true },
    a4: { name: 'Chị Hằng', color: '#FFD9E4', verified: true, star: 4.7, reviews: 5, connects: 5, reply: '~5 phút', hirer: true },
    a5: { name: 'Anh Dũng', color: '#D6F0FF', verified: false, star: 4.5, reviews: 3, connects: 3, reply: '~10 phút', hirer: true },
    a6: { name: 'Chị Ngân', color: '#FFF1B8', verified: true, star: 5.0, reviews: 9, connects: 9, reply: '~4 phút', hirer: true },
    a7: { name: 'Anh Phong', color: '#EADCF8', verified: true, star: 4.8, reviews: 14, connects: 14, reply: '~5 phút', hirer: true }
  };

  const reviews = [
    { by: 'Chị Hằng', star: 5, text: 'Tới nhanh, khiêng cẩn thận không trầy tủ. Sẽ nhờ tiếp.', when: '2 ngày trước', s: 'khieng' },
    { by: 'Anh Dũng', star: 5, text: 'Nhiệt tình, giá đúng như chốt.', when: '1 tuần trước', s: 'chuyennha' },
    { by: 'Chị Ngân', star: 4, text: 'Làm ổn, đến trễ 10 phút nhưng có báo trước.', when: '2 tuần trước', s: 'dondep' }
  ];

  // Việc người khác đang đăng quanh bạn (bạn có thể bấm Để tôi)
  const jobs = [
    { id: 'j1', by: 'a4', s: 'dondep', title: 'Dọn nhà sau tiệc, 2 phòng', desc: 'Nhà 2 phòng ngủ, dọn bát đĩa và lau sàn. Có sẵn dụng cụ.', price: 200000, unit: 'lần', when: 'Ngay bây giờ', urgent: true, dist: 0.8, place: 'Dịch Vọng Hậu, Cầu Giấy', posted: '4 phút trước', applicants: 1 },
    { id: 'j2', by: 'a5', s: 'thietke', title: 'Sửa CV gấp trước 21:00', desc: 'CV xin việc 1 trang, cần chỉnh lại bố cục cho gọn.', price: 100000, unit: 'mẫu', when: 'Trước 21:00', urgent: true, online: true, dist: 0, place: 'Làm online', posted: '10 phút trước', applicants: 2 },
    { id: 'j3', by: 'a6', s: 'trongbe', title: 'Trông bé 4 tuổi tối nay', desc: 'Từ 19:00 đến 22:00, bé ngoan, đã ăn tối.', price: 120000, unit: 'lần', when: 'Tối nay, 19:00', urgent: false, dist: 0.9, place: 'Mai Dịch, Cầu Giấy', posted: '20 phút trước', applicants: 0 },
    { id: 'j4', gone: true, by: 'a7', s: 'phubep', title: 'Phụ bếp quán lẩu', desc: 'Rửa bát, sơ chế. Bao ăn tối.', price: 250000, unit: 'ca', when: 'Tối nay, 18:00', urgent: false, dist: 2.0, place: 'Trần Thái Tông, Cầu Giấy', posted: '35 phút trước', applicants: 3 },
    { id: 'j5', by: 'a2', s: 'khieng', title: 'Khiêng 6 thùng hàng lên tầng 4', desc: 'Thùng nước ngọt, không có thang máy.', price: 120000, unit: 'chuyến', when: 'Ngay bây giờ', urgent: true, dist: 0.6, place: 'Nghĩa Tân, Cầu Giấy', posted: '2 phút trước', applicants: 0 },
    { id: 'j6', by: 'a3', s: 'muaho', title: 'Mua hộ thuốc cảm và cháo', desc: 'Hiệu thuốc gần Bưu điện.', buy: { items: [{ n: 'thuốc cảm', q: 1 }, { n: 'cháo thịt', q: 1 }], shop: '', km: 2, max: 100000, real: 0, got: false }, price: 15000, unit: 'đơn', when: 'Ngay bây giờ', urgent: true, dist: 0.4, place: 'Quan Hoa, Cầu Giấy', posted: '1 phút trước', applicants: 0 },
    { id: 'j7', by: 'a2', s: 'muaho', title: 'Mua 2 bún chả, 1 trà đá', desc: 'Lấy nhiều rau giúp mình.', buy: { items: [{ n: 'bún chả', q: 2 }, { n: 'trà đá', q: 1 }], shop: '', km: 3, max: 100000, real: 0, got: false }, price: 20000, unit: 'đơn', when: 'Ngay bây giờ', urgent: true, dist: 1.2, place: 'Nghĩa Tân, Cầu Giấy', posted: '1 phút trước', applicants: 0 }
  ];

  const banks = ['Vietcombank', 'Techcombank', 'MB Bank', 'VPBank', 'ACB', 'BIDV', 'VietinBank', 'TPBank', 'Sacombank', 'MoMo (ví)'];


  // Thông tin hiển thị trên trang web công khai: dòng nổi bật, khu vực, mạng xã hội
  const modes = { daykem: 'both', dichtl: 'on', thietke: 'on' };
  catalog.forEach(c => { c.mode = modes[c.id] || 'off'; });
  const web = {
    b1: { tag: 'Có xe ba gác, tới trong 15 phút', area: 'Cầu Giấy, Hà Nội', radius: 5, social: { facebook: 'minhtuan.khiengvac', zalo: '09•• ••• 567', tiktok: '@minhtuan.xeba' } },
    b2: { tag: 'Sinh viên nhanh, cẩn thận', area: 'Cầu Giấy, Hà Nội', radius: 4, social: { facebook: 'quocbao.sv', instagram: 'quocbao.sv' } },
    b3: { tag: 'Việc nhà, giặt ủi, trông bé buổi tối', area: 'Cầu Giấy, Nam Từ Liêm', radius: 5, social: { facebook: 'thuha.giupviec', zalo: '09•• ••• 678' } },
    b4: { tag: '5 năm giúp việc nhà theo giờ', area: 'Cầu Giấy, Hà Nội', radius: 6, social: { facebook: 'lananh.donnha', zalo: '09•• ••• 789' } },
    b5: { tag: 'Thợ điện nước và sửa điện thoại, tới trong 30 phút', area: 'Cầu Giấy, Đống Đa', radius: 7, social: { facebook: 'duchuy.suachua', tiktok: '@duchuy.suadien', zalo: '09•• ••• 890' } },
    b6: { tag: 'Chạy xe cả ngày, đi chợ và giao hàng trong quận', area: 'Cầu Giấy, Hà Nội', radius: 5, social: { zalo: '09•• ••• 901' } },
    b7: { tag: 'Thiết kế gấp trong ngày', area: 'Hà Nội và online', radius: 0, social: { instagram: 'ngoctram.design', facebook: 'ngoctram.design', web: 'ngoctram.design' } },
    b8: { tag: 'Cô giáo mầm non, trông bé và dạy kèm cấp 1', area: 'Cầu Giấy, Hà Nội', radius: 4, social: { facebook: 'thaovy.mamnon', instagram: 'thaovy.teacher' } },
    b9: { tag: 'Cứu hộ xe lưu động 24/7', area: 'Cầu Giấy và các quận lân cận', radius: 10, social: { facebook: 'vankhoa.cuuhoxe', zalo: '09•• ••• 012', tiktok: '@vankhoa.cuuho' } }
  };
  Object.keys(web).forEach(id => { if (people[id]) Object.assign(people[id], web[id]); });
  return { catalog, people, reviews, jobs, banks };
})();
