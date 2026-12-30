/* js/data/upgrades.js — Empire-Wide Upgrades & Cross-Sector Synergies */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  const GLOBAL_UPGRADES = [
    { id: 'glob-1',  title: 'Chiến Dịch Thương Hiệu Đế Chế',  desc: 'x2 lợi nhuận toàn bộ 32 công trình',   mult: 2,   cost: 2.5e7 },
    { id: 'glob-2',  title: 'Hạ Tầng Kết Nối Thông Minh',     desc: 'x2 lợi nhuận toàn bộ 32 công trình',   mult: 2,   cost: 5e11 },
    { id: 'glob-3',  title: 'Cổng Thanh Toán Tự Động',        desc: 'x2.5 lợi nhuận toàn bộ 32 công trình', mult: 2.5, cost: 2e16 },
    { id: 'glob-4',  title: 'Thương Hiệu Tập Đoàn Toàn Cầu',  desc: 'x3 lợi nhuận toàn bộ 32 công trình',   mult: 3,   cost: 5e21 },
    { id: 'glob-5',  title: 'Mạng Lưới Ngân Hàng Tư Nhân',    desc: 'x3 lợi nhuận toàn bộ 32 công trình',   mult: 3,   cost: 2e27 },
    { id: 'glob-6',  title: 'Siêu Đô Thị Năng Lượng Sạch',    desc: 'x4 lợi nhuận toàn bộ 32 công trình',   mult: 4,   cost: 1e33 },
    { id: 'glob-7',  title: 'Quỹ Tín Thác Toàn Cầu',          desc: 'x5 lợi nhuận toàn bộ 32 công trình',   mult: 5,   cost: 5e39 },
    { id: 'glob-8',  title: 'Liên Minh Công Nghệ & Quốc Phòng',desc: 'x6 lợi nhuận toàn bộ 32 công trình',  mult: 6,   cost: 1e45 },
    { id: 'glob-9',  title: 'Đế Chế Kinh Tế Huyền Thoại',     desc: 'x10 lợi nhuận toàn bộ 32 công trình',  mult: 10,  cost: 5e51 }
  ];

  // Cross-sector combos (automatically activated when all required buildings >= Lv.1)
  const SYNERGIES = [
    {
      id: 'syn-urban',
      title: 'Trục Đô Thị & Thương Mại',
      required: ['cao-oc', 'tt-thuong-mai', 'nghi-duong'],
      bonusDesc: '+30% lợi nhuận BĐS & Thương mại',
      sectors: ['bds', 'thuong-mai'],
      mult: 1.3
    },
    {
      id: 'syn-human',
      title: 'Nhân Lực & Y Tế Tinh Hoa',
      required: ['dai-hoc', 'benh-vien', 'vien-gen'],
      bonusDesc: '+35% lợi nhuận Giáo dục & Y học',
      sectors: ['giao-duc', 'y-hoc'],
      mult: 1.35
    },
    {
      id: 'syn-power',
      title: 'Mạch Máu Công Nghiệp & Vốn',
      required: ['cang-bien', 'san-bay', 'chung-khoan'],
      bonusDesc: '+40% lợi nhuận Công nghiệp & Tài chính',
      sectors: ['cong-nghiep', 'tai-chinh'],
      mult: 1.4
    },
    {
      id: 'syn-future',
      title: 'Đỉnh Cao AI & Quỹ Đạo',
      required: ['du-lieu-ai', 'nhiet-hach', 'tram-khong-gian'],
      bonusDesc: '+60% lợi nhuận Khoa học & Quân sự',
      sectors: ['khoa-hoc', 'quan-su'],
      mult: 1.6
    }
  ];

  Tycoon.Data = Tycoon.Data || {};
  Tycoon.Data.GLOBAL_UPGRADES = GLOBAL_UPGRADES;
  Tycoon.Data.SYNERGIES = SYNERGIES;
})(window);
