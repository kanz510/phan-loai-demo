// Dữ liệu mẫu 12 đơn hàng mỹ phẩm tiếng Việt (không dùng dữ liệu thật, không nối Supabase)
window.SAMPLE_ORDERS = [
  {
    id: "DH-101",
    customer: "Nguyễn Minh Anh",
    items: "Kem chống nắng Anessa 60ml, Son Romand Juicy 06",
    payment: "Chuyển khoản",
    amount: 685000,
    delivered: true
  },
  {
    id: "DH-102",
    customer: "Trần Thảo Vy",
    items: "Serum Vitamin C Garnier 30ml, Bông tẩy trang Silcot",
    payment: "COD",
    amount: 340000,
    delivered: false
  },
  {
    id: "DH-103",
    customer: "Lê Hoàng Yến",
    items: "Nước tẩy trang Bioderma Hồng 500ml, Sữa rửa mặt Cerave",
    payment: "Ví MoMo",
    amount: 790000,
    delivered: true
  },
  {
    id: "DH-104",
    customer: "Phạm Ngọc Hân",
    items: "Kem dưỡng ẩm Klairs Rich Moist 80ml",
    payment: "COD",
    amount: 365000,
    delivered: false
  },
  {
    id: "DH-105",
    customer: "Vũ Khánh Linh",
    items: "Phấn nước Laneige Neo Cushion 21N, Chì kẻ mày Innisfree",
    payment: "Chuyển khoản",
    amount: 920000,
    delivered: true
  },
  {
    id: "DH-106",
    customer: "Đặng Thu Hà",
    items: "Toner Hoa Cúc Kiehl's 250ml, Mặt nạ ngủ môi Laneige",
    payment: "Thẻ",
    amount: 1350000,
    delivered: false
  },
  {
    id: "DH-107",
    customer: "Bùi Quỳnh Như",
    items: "Sữa tắm Dove Tẩy Tế Bào Chết Lựu Đỏ, Dầu gội Tsubaki Đỏ",
    payment: "COD",
    amount: 455000,
    delivered: true
  },
  {
    id: "DH-108",
    customer: "Hoàng Mai Phương",
    items: "Tinh chất BHA Paula's Choice 30ml, Kem mắt AHC",
    payment: "Ví MoMo",
    amount: 580000,
    delivered: false
  },
  {
    id: "DH-109",
    customer: "Ngô Thanh Trúc",
    items: "Son kem Black Rouge A12, Mascara Maybelline Sky High",
    payment: "Chuyển khoản",
    amount: 410000,
    delivered: true
  },
  {
    id: "DH-110",
    customer: "Trương Bảo Ngọc",
    items: "Kem dưỡng phục hồi La Roche-Posay B5 100ml",
    payment: "COD",
    amount: 520000,
    delivered: false
  },
  {
    id: "DH-111",
    customer: "Đỗ Gia Hân",
    items: "Xịt khoáng Avène 300ml, Sữa dưỡng thể Vaseline Gluta-Hya",
    payment: "Chuyển khoản",
    amount: 495000,
    delivered: true
  },
  {
    id: "DH-112",
    customer: "Phan Mỹ Duyên",
    items: "Dầu tẩy trang DHC 200ml, Kem nền Maybelline Fit Me 120",
    payment: "Ví MoMo",
    amount: 640000,
    delivered: false
  }
];

window.SAMPLE_NOTIFICATIONS = [
  { id: "N1", title: "Đơn mới #DH-112", detail: "Phan Mỹ Duyên · 640.000đ (Ví MoMo)", time: "2 phút trước" },
  { id: "N2", title: "Đơn mới #DH-110", detail: "Trương Bảo Ngọc · 520.000đ (COD)", time: "15 phút trước" },
  { id: "N3", title: "Đã giao #DH-111", detail: "Đỗ Gia Hân · 495.000đ (Chuyển khoản)", time: "1 giờ trước" }
];
