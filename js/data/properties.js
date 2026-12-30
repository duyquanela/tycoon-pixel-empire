/* js/data/properties.js — 8 Sectors x 4 Buildings = 32 Multi-Sector Properties */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  const SECTORS = [
    { id: 'bds',         name: 'BĐS',         fullName: 'Bất Động Sản & Đô Thị',        accent: '#f5c542' },
    { id: 'thuong-mai',  name: 'Thương mại',  fullName: 'Thương Mại, F&B & Dịch Vụ',    accent: '#f59e0b' },
    { id: 'giao-duc',    name: 'Giáo dục',    fullName: 'Giáo Dục & Đào Tạo',           accent: '#38bdf8' },
    { id: 'y-hoc',       name: 'Y học',       fullName: 'Y Học & Công Nghệ Sinh Học',   accent: '#34d399' },
    { id: 'cong-nghiep', name: 'Công nghiệp', fullName: 'Công Nghiệp, Năng Lượng & Cảng', accent: '#fb923c' },
    { id: 'tai-chinh',   name: 'Tài chính',   fullName: 'Tài Chính, Ngân Hàng & Đầu Tư', accent: '#facc15' },
    { id: 'khoa-hoc',    name: 'Khoa học',    fullName: 'Khoa Học, Kỹ Thuật & AI',      accent: '#60a5fa' },
    { id: 'quan-su',     name: 'Quân sự',     fullName: 'Quân Sự, Quốc Phòng & Vũ Trụ', accent: '#f87171' }
  ];

  // 32 properties with smooth exponential progression across 8 sectors
  // Every building has 3 upgrade tiers (x3, x4, x6)
  const RAW_BUILDINGS = [
    // 1. BĐS
    ['nha-pho',       'bds', 'Nhà Phố',        'Nhà Phố',                  4,     1.2,  1.07, ['Gạch Đỏ Cao Cấp', 'Mặt Tiền Kính', 'Phố Thương Mại 5 Sao']],
    ['biet-thu',      'bds', 'Biệt Thự',       'Biệt Thự Sân Vườn',        60,    3.0,  1.08, ['Hồ Bơi Riêng', 'An Ninh Thông Minh', 'Dinh Thự Hoàng Gia']],
    ['chung-cu',      'bds', 'Chung Cư',       'Chung Cư Cao Cấp',         720,   5.5,  1.08, ['Ban Công Vườn Treo', 'Penthouse Độc Quyền', 'Tháp Đôi Ánh Sáng']],
    ['cao-oc',        'bds', 'Cao Ốc',         'Cao Ốc Chọc Trời',         8640,  8.5,  1.09, ['Kính Năng Lượng', 'Sân Đáp Trực Thăng', 'Biểu Tượng Đô Thị']],

    // 2. Thương mại
    ['ca-phe',        'thuong-mai', 'Cà Phê Phố',  'Chuỗi Cà Phê Phố',       1.05e5, 4.0,  1.09, ['Rang Xay Thủ Công', 'Nhượng Quyền Toàn Quốc', 'Thương Hiệu Toàn Cầu']],
    ['sieu-thi',      'thuong-mai', 'Siêu Thị',    'Siêu Thị 24h',           1.3e6,  6.5,  1.09, ['Quầy Tự Thanh Toán', 'Kho Lạnh Thông Minh', 'Chuỗi Đại Siêu Thị']],
    ['tt-thuong-mai', 'thuong-mai', 'TT Thương Mại','Trung Tâm Thương Mại',  1.6e7,  10.0, 1.10, ['Rạp Chiếu 4D', 'Sảnh Thời Trang Luxury', 'Thành Phố Mua Sắm']],
    ['nghi-duong',    'thuong-mai', 'Nghỉ Dưỡng',  'Khu Nghỉ Dưỡng 5 Sao',   2.1e8,  14.0, 1.10, ['Hồ Bơi Vô Cực', 'Bến Du Thuyền Tư Nhân', 'Đảo Resort Độc Quyền']],

    // 3. Giáo dục
    ['song-ngu',      'giao-duc', 'Trường QT',     'Trường Song Ngữ Quốc Tế', 2.8e9,  7.0,  1.10, ['Phòng Lab STEM', 'Khu Thể Thao Chuẩn QT', 'Chuỗi Trường Tinh Hoa']],
    ['ky-nang',       'giao-duc', 'TT Kỹ Năng',    'Trung Tâm Công Nghệ & Kỹ Năng', 3.9e10, 9.5, 1.10, ['Lớp Học Thực Tế Ảo', 'Giáo Trình AI', 'Học Viện Số']],
    ['dai-hoc',       'giao-duc', 'Đại Học',       'Đại Học Công Nghệ',       5.4e11, 13.0, 1.11, ['Thư Viện Điện Tử', 'Ký Túc Xá Thông Minh', 'Top 10 Thế Giới']],
    ['hoc-vien',      'giao-duc', 'Học Viện',      'Học Viện Tài Chính & Lãnh Đạo', 7.5e12, 18.0, 1.11, ['Quỹ Học Bổng Toàn Cầu', 'Diễn Đàn Tỷ Phú', 'Cái Nôi CEO']],

    // 4. Y học
    ['phong-kham',    'y-hoc', 'Phòng Khám',       'Phòng Khám Đa Khoa',      1.1e14, 8.0,  1.11, ['Chẩn Đoán Kỹ Thuật Số', 'Khám Từ Xa 24/7', 'Chuỗi Phòng Khám VIP']],
    ['benh-vien',     'y-hoc', 'Bệnh Viện',        'Bệnh Viện Quốc Tế',       1.6e15, 12.0, 1.11, ['Robot Phẫu Thuật', 'Trực Thăng Cấp Cứu', 'Trung Tâm Y Tế 5 Sao']],
    ['duoc-pham',     'y-hoc', 'Nhà Máy Dược',     'Nhà Máy Dược Phẩm',       2.4e16, 16.0, 1.12, ['Dây Chuyền Vô Trùng', 'Vaccine Thế Hệ Mới', 'Độc Quyền Dược Liệu']],
    ['vien-gen',      'y-hoc', 'Viện Gen',         'Viện Nghiên Cứu Gen',     3.8e17, 22.0, 1.12, ['Giải Mã DNA Siêu Tốc', 'Y Học Tái Tạo', 'Công Nghệ Trường Thọ']],

    // 5. Công nghiệp
    ['dien-mat-troi', 'cong-nghiep', 'Điện Mặt Trời', 'Trang Trại Điện Mặt Trời', 6.2e18, 9.0,  1.12, ['Pin Lưu Trữ Khổng Lồ', 'Lưới Điện Thông Minh', 'Siêu Trạm Năng Lượng']],
    ['o-to-dien',     'cong-nghiep', 'Ô Tô Điện',     'Nhà Máy Ô Tô Điện',        1.0e20, 14.0, 1.12, ['Cánh Tay Robot', 'Tự Lái Cấp 5', 'Dây Chuyền Siêu Xe']],
    ['cang-bien',     'cong-nghiep', 'Cảng Biển',     'Siêu Cảng Biển Quốc Tế',   1.7e21, 20.0, 1.13, ['Cẩu Container Tự Hành', 'Đội Tàu Siêu Trọng', 'Trạm Trung Chuyển Toàn Cầu']],
    ['san-bay',       'cong-nghiep', 'Sân Bay QT',    'Sân Bay & Hãng Hàng Không',2.9e22, 26.0, 1.13, ['Khu Miễn Thuế VIP', 'Đội Bay Siêu Thanh', 'Cửa Ngõ Bầu Trời']],

    // 6. Tài chính
    ['ngan-hang',     'tai-chinh', 'Ngân Hàng',    'Ngân Hàng Tư Nhân',       5.0e23, 11.0, 1.13, ['Thẻ Đen Độc Quyền', 'Két Vàng Tự Động', 'Ngân Hàng Xuyên Quốc Gia']],
    ['bao-hiem',      'tai-chinh', 'Bảo Hiểm',     'Tập Đoàn Bảo Hiểm',       9.0e24, 16.0, 1.13, ['Thẩm Định AI', 'Bảo Hiểm Siêu Tài Sản', 'Lá Chắn Vốn Toàn Cầu']],
    ['chung-khoan',   'tai-chinh', 'Chứng Khoán',  'Sàn Giao Dịch Chứng Khoán',1.6e26, 22.0, 1.14, ['Khớp Lệnh Siêu Tốc', 'Bảng LED Toàn Cầu', 'Trung Tâm Vốn Thế Giới']],
    ['quy-vang',      'tai-chinh', 'Quỹ Vàng',     'Quỹ Đầu Tư & Kho Vàng',   3.0e27, 30.0, 1.14, ['Hầm Vàng Ngầm', 'Quỹ Đầu Tư Quốc Gia', 'Thâu Tóm Phố Wall']],

    // 7. Khoa học
    ['lab-rd',        'khoa-hoc', 'Phòng Lab',     'Phòng Thí Nghiệm R&D',    5.8e28, 12.0, 1.14, ['Vật Liệu Siêu Dẫn', 'Tự Động Hóa Lab', 'Xưởng Phát Minh']],
    ['chip-ban-dan',  'khoa-hoc', 'Chip 1nm',      'Nhà Máy Chip Bán Dẫn',    1.1e30, 18.0, 1.14, ['Tiến Trình 1nm', 'Chip Quang Học', 'Độc Quyền Silicon']],
    ['du-lieu-ai',    'khoa-hoc', 'Dữ Liệu AI',    'Trung Tâm Dữ Liệu AI',    2.2e31, 25.0, 1.15, ['Làm Mát Siêu Lỏng', 'Siêu Trí Tuệ Tập Đoàn', 'Não Bộ Kỹ Thuật Số']],
    ['nhiet-hach',    'khoa-hoc', 'Nhiệt Hạch',    'Lò Phản Ứng Nhiệt Hạch',  4.5e32, 34.0, 1.15, ['Trường Từ Plasma', 'Năng Lượng Vô Tận', 'Mặt Trời Nhân Tạo']],

    // 8. Quân sự
    ['xuong-drone',   'quan-su', 'Xưởng Drone',    'Xưởng Chế Tạo Drone',     9.5e33, 14.0, 1.15, ['Tàng Hình Radar', 'Bầy Đàn AI Tự Hành', 'Đội Bay Chiến Thuật']],
    ['radar-ve-tinh', 'quan-su', 'Radar Vệ Tinh',  'Căn Cứ Radar & Vệ Tinh',  2.0e35, 22.0, 1.15, ['Quét Toàn Cầu', 'Mạng Vệ Tinh Kín', 'Mắt Thần Quỹ Đạo']],
    ['tau-san-bay',   'quan-su', 'Tàu Sân Bay',    'Hạm Đội Tàu Sân Bay',     4.5e36, 30.0, 1.15, ['Động Cơ Hạt Nhân', 'Chiến Đấu Cơ Gen-6', 'Bá Chủ Biển Khơi']],
    ['tram-khong-gian','quan-su','Trạm Vũ Trụ',    'Trạm Không Gian & Lá Chắn',1.0e38, 42.0, 1.15, ['Thang Máy Vũ Trụ', 'Căn Cứ Mặt Trăng', 'Đế Chế Liên Hành Tinh']]
  ];

  const UPGRADE_MULTS = [3, 4, 6];
  const UPGRADE_COST_FACTORS = [45, 950, 28000];

  const BUILDINGS = RAW_BUILDINGS.map((row, idx) => {
    const [id, sectorId, shortName, fullName, baseCost, baseTime, growthRate, upNames] = row;
    // Balanced baseIncome so each tier feels meaningful & scalable
    const baseIncome = idx === 0
      ? 3
      : Math.max(4, baseCost * (0.36 + idx * 0.015) * (baseTime / 4));

    const upgrades = upNames.map((title, uIdx) => ({
      tier: uIdx + 1,
      title,
      mult: UPGRADE_MULTS[uIdx],
      cost: Math.round(baseCost * UPGRADE_COST_FACTORS[uIdx])
    }));

    return {
      index: idx,
      id,
      sectorId,
      shortName,
      fullName,
      baseCost,
      baseIncome,
      baseTime,
      growthRate,
      upgrades
    };
  });

  const BUILDINGS_BY_ID = {};
  const BUILDINGS_BY_SECTOR = {};
  SECTORS.forEach(s => { BUILDINGS_BY_SECTOR[s.id] = []; });
  BUILDINGS.forEach(b => {
    BUILDINGS_BY_ID[b.id] = b;
    BUILDINGS_BY_SECTOR[b.sectorId].push(b);
  });

  Tycoon.Data = Tycoon.Data || {};
  Tycoon.Data.SECTORS = SECTORS;
  Tycoon.Data.BUILDINGS = BUILDINGS;
  Tycoon.Data.BUILDINGS_BY_ID = BUILDINGS_BY_ID;
  Tycoon.Data.BUILDINGS_BY_SECTOR = BUILDINGS_BY_SECTOR;
})(window);
