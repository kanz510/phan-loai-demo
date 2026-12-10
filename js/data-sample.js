// Dữ liệu mẫu 12 đơn hàng mỹ phẩm tiếng Việt (tổng 7.550.000₫, Đã giao 6, Chưa giao 6)
// Không dùng dữ liệu thật, không nối Supabase.
window.SAMPLE_ORDERS = [
  {
    id: "DH-101",
    date: "2026-12-09",
    customer: "Nguyễn Minh Anh",
    items: "Kem chống nắng Anessa 60ml, Son Romand Juicy 06",
    payment: "CK",
    amount: 685000,
    commission: 95000,
    status: "Đã giao",
    note: "Giao giờ hành chính"
  },
  {
    id: "DH-102",
    date: "2026-12-09",
    customer: "Trần Thảo Vy",
    items: "Serum Vitamin C Garnier 30ml, Bông tẩy trang Silcot",
    payment: "COD",
    amount: 340000,
    commission: 0,
    status: "Chưa giao",
    note: "Gọi trước khi giao"
  },
  {
    id: "DH-103",
    date: "2026-12-08",
    customer: "Lê Hoàng Yến",
    items: "Nước tẩy trang Bioderma Hồng 500ml, Sữa rửa mặt Cerave",
    payment: "Ví MoMo",
    amount: 790000,
    commission: 110000,
    status: "Đã giao",
    note: "Tặng kèm sample"
  },
  {
    id: "DH-104",
    date: "2026-12-08",
    customer: "Phạm Ngọc Hân",
    items: "Kem dưỡng ẩm Klairs Rich Moist 80ml",
    payment: "COD",
    amount: 365000,
    commission: 0,
    status: "Chưa giao",
    note: ""
  },
  {
    id: "DH-105",
    date: "2026-12-07",
    customer: "Vũ Khánh Linh",
    items: "Phấn nước Laneige Neo Cushion 21N, Chì kẻ mày Innisfree",
    payment: "CK",
    amount: 920000,
    commission: 130000,
    status: "Đã giao",
    note: "Gói quà giúp khách"
  },
  {
    id: "DH-106",
    date: "2026-12-07",
    customer: "Đặng Thu Hà",
    items: "Toner Hoa Cúc Kiehl's 250ml, Mặt nạ ngủ môi Laneige",
    payment: "Thẻ",
    amount: 1350000,
    commission: 0,
    status: "Chưa giao",
    note: "Giao buổi chiều"
  },
  {
    id: "DH-107",
    date: "2026-12-06",
    customer: "Bùi Quỳnh Như",
    items: "Sữa tắm Dove Tẩy Tế Bào Chết Lựu Đỏ, Dầu gội Tsubaki Đỏ",
    payment: "COD",
    amount: 455000,
    commission: 65000,
    status: "Đã giao",
    note: ""
  },
  {
    id: "DH-108",
    date: "2026-12-06",
    customer: "Hoàng Mai Phương",
    items: "Tinh chất BHA Paula's Choice 30ml, Kem mắt AHC",
    payment: "Ví MoMo",
    amount: 580000,
    commission: 0,
    status: "Chưa giao",
    note: "Khách quen"
  },
  {
    id: "DH-109",
    date: "2026-12-05",
    customer: "Ngô Thanh Trúc",
    items: "Son kem Black Rouge A12, Mascara Maybelline Sky High",
    payment: "CK",
    amount: 410000,
    commission: 60000,
    status: "Đã giao",
    note: ""
  },
  {
    id: "DH-110",
    date: "2026-12-05",
    customer: "Trương Bảo Ngọc",
    items: "Kem dưỡng phục hồi La Roche-Posay B5 100ml",
    payment: "COD",
    amount: 520000,
    commission: 0,
    status: "Chưa giao",
    note: "Nhắn Zalo trước"
  },
  {
    id: "DH-111",
    date: "2026-12-04",
    customer: "Đỗ Gia Hân",
    items: "Xịt khoáng Avène 300ml, Sữa dưỡng thể Vaseline Gluta-Hya",
    payment: "CK",
    amount: 495000,
    commission: 70000,
    status: "Đã giao",
    note: ""
  },
  {
    id: "DH-112",
    date: "2026-12-04",
    customer: "Phan Mỹ Duyên",
    items: "Dầu tẩy trang DHC 200ml, Kem nền Maybelline Fit Me 120",
    payment: "Ví MoMo",
    amount: 640000,
    commission: 0,
    status: "Chưa giao",
    note: "Đơn hỏa tốc"
  }
];

window.SAMPLE_NOTIFICATIONS = [
  { id: "N1", title: "Đơn mới #DH-112", detail: "Phan Mỹ Duyên · 640.000₫ (Ví MoMo)", time: "2 phút trước" },
  { id: "N2", title: "Đơn mới #DH-110", detail: "Trương Bảo Ngọc · 520.000₫ (COD)", time: "15 phút trước" },
  { id: "N3", title: "Đã giao #DH-111", detail: "Đỗ Gia Hân · 495.000₫ (CK)", time: "1 giờ trước" }
];

window.ITEM_SUGGESTIONS = [
  "Kem chống nắng Anessa 60ml",
  "Nước tẩy trang Bioderma Hồng 500ml",
  "Kem dưỡng La Roche-Posay B5 100ml",
  "Son Romand Juicy Lasting Tint",
  "Serum Vitamin C Garnier 30ml",
  "Mặt nạ ngủ môi Laneige"
];
