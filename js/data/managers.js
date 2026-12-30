/* js/data/managers.js — 32 Pixel Managers (1★ -> 10★), 1-to-1 with 32 Buildings */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  // Perk types:
  // - building_discount: reduces purchase cost of own building
  // - building_speed: increases speed of own building
  // - sector_income: boosts income of a sector (or array of sectors)
  // - sector_speed: boosts speed of a sector
  // - all_income: boosts all buildings
  // - all_speed: boosts speed of all buildings
  // - all_discount: reduces purchase cost of all buildings
  // - manager_discount: reduces manager hire/star costs
  // - upgrade_discount: reduces building/global upgrade costs
  // - star_power: boosts manager star bonus
  // - milestone_bonus: boosts milestone multiplier bonus
  // - offline_bonus: boosts offline earnings rate
  // - active_skill: timed empire multiplier skill!

  const MANAGER_SPECS = [
    // 1. BĐS
    ['nha-pho',        'Billy',         'Giảm 10% giá mua Nhà Phố',                 { type: 'building_discount', value: 0.10 }, { skin: '#f1c27d', hair: '#1e1b18', suit: '#263238', tie: '#d4af37', acc: 'none' }],
    ['biet-thu',       'Kelly',         '+15% lợi nhuận ngành BĐS',                 { type: 'sector_income', sector: 'bds', value: 0.15 }, { skin: '#ffdbac', hair: '#d9531e', suit: '#1b4d3e', tie: '#f5c542', acc: 'headset' }],
    ['chung-cu',       'Chloe',         '+12% tốc độ quay vòng ngành BĐS',          { type: 'sector_speed', sector: 'bds', value: 0.12 }, { skin: '#f8d5b0', hair: '#e6a23c', suit: '#9d174d', tie: '#fde047', acc: 'earring' }],
    ['cao-oc',         'Victor',        '+25% lợi nhuận BĐS & Thương mại',          { type: 'sector_income', sector: ['bds', 'thuong-mai'], value: 0.25 }, { skin: '#e0ac69', hair: '#1f2937', suit: '#111827', tie: '#f5c542', acc: 'glasses' }],

    // 2. Thương mại
    ['ca-phe',         'Mike',          '+15% tốc độ quay vòng Cà Phê Phố',         { type: 'building_speed', value: 0.15 }, { skin: '#f1c27d', hair: '#6b3e26', suit: '#4c1d95', tie: '#e879f9', acc: 'glasses' }],
    ['sieu-thi',       'Sara',          'Kỹ năng: Giờ Vàng x2 (30s)',               { type: 'active_skill', mult: 2, duration: 30, cooldown: 90, label: 'Giờ Vàng x2' }, { skin: '#f5cba7', hair: '#3b2f2f', suit: '#065f46', tie: '#34d399', acc: 'bandana' }],
    ['tt-thuong-mai',  'Floyd',         'Kỹ năng: Lễ Hội Mua Sắm x3 (20s)',         { type: 'active_skill', mult: 3, duration: 20, cooldown: 120, label: 'Lễ Hội x3' }, { skin: '#e5b887', hair: '#111111', suit: '#1f2937', tie: '#f97316', acc: 'mohawk' }],
    ['nghi-duong',     'Victoria',      '+20% lợi nhuận ngành Thương mại',          { type: 'sector_income', sector: 'thuong-mai', value: 0.20 }, { skin: '#fde2c4', hair: '#facc15', suit: '#581c87', tie: '#f5c542', acc: 'crown' }],

    // 3. Giáo dục
    ['song-ngu',       'Ms. Clara',     'Giảm 10% giá thuê & nâng Quản lý',         { type: 'manager_discount', value: 0.10 }, { skin: '#fbe0c4', hair: '#5c3a21', suit: '#1e3a8a', tie: '#93c5fd', acc: 'glasses' }],
    ['ky-nang',        'Prof. Ray',     '+15% tốc độ quay vòng Giáo dục',           { type: 'sector_speed', sector: 'giao-duc', value: 0.15 }, { skin: '#e0ac69', hair: '#374151', suit: '#0f766e', tie: '#5eead4', acc: 'glasses' }],
    ['dai-hoc',        'Max',           '+10% tốc độ quay vòng toàn Đế Chế',        { type: 'all_speed', value: 0.10 }, { skin: '#f1c27d', hair: '#27272a', suit: '#312e81', tie: '#a5b4fc', acc: 'cap' }],
    ['hoc-vien',       'GS. Arthur',    '+20% sức mạnh sao Quản lý',                { type: 'star_power', value: 0.20 }, { skin: '#f3d2b3', hair: '#d1d5db', suit: '#1c1917', tie: '#d4af37', acc: 'glasses' }],

    // 4. Y học
    ['phong-kham',     'BS. Wendy',     '+15% lợi nhuận ngành Y học',               { type: 'sector_income', sector: 'y-hoc', value: 0.15 }, { skin: '#ffdbac', hair: '#1e1b18', suit: '#e5e7eb', tie: '#10b981', acc: 'cross' }],
    ['benh-vien',      'BS. Carlos',    '+20% Thu nhập Offline',                    { type: 'offline_bonus', value: 0.20 }, { skin: '#c68642', hair: '#1f1a17', suit: '#f3f4f6', tie: '#0ea5e9', acc: 'glasses' }],
    ['duoc-pham',      'DS. Elena',     '+25% lợi nhuận ngành Y học',               { type: 'sector_income', sector: 'y-hoc', value: 0.25 }, { skin: '#f5cba7', hair: '#7c2d12', suit: '#ecfdf5', tie: '#14b8a6', acc: 'shades' }],
    ['vien-gen',       'TS. Maya',      '+35% Thu nhập Offline & +10% toàn Đế Chế', { type: 'offline_and_all', offline: 0.35, all: 0.10 }, { skin: '#d49a6a', hair: '#111827', suit: '#064e3b', tie: '#34d399', acc: 'visor' }],

    // 5. Công nghiệp
    ['dien-mat-troi',  'KS. Sean',      'Giảm 10% giá Nâng Cấp công trình',         { type: 'upgrade_discount', value: 0.10 }, { skin: '#e0ac69', hair: '#292524', suit: '#1f2937', tie: '#facc15', acc: 'hat' }],
    ['o-to-dien',      'Spike',         '+20% lợi nhuận ngành Công nghiệp',         { type: 'sector_income', sector: 'cong-nghiep', value: 0.20 }, { skin: '#f1c27d', hair: '#18181b', suit: '#27272a', tie: '#fb923c', acc: 'shades' }],
    ['cang-bien',      'Marco',         '+15% thưởng mọi mốc Milestone',            { type: 'milestone_bonus', value: 0.15 }, { skin: '#f3cfa0', hair: '#451a03', suit: '#1e3a5f', tie: '#f5c542', acc: 'captain' }],
    ['san-bay',        'Cơ Trưởng Rex', '+20% lợi nhuận toàn Đế Chế',               { type: 'all_income', value: 0.20 }, { skin: '#e0ac69', hair: '#1e293b', suit: '#0f172a', tie: '#f5c542', acc: 'captain' }],

    // 6. Tài chính
    ['ngan-hang',      'Lara',          '+25% lợi nhuận ngành Tài chính',           { type: 'sector_income', sector: 'tai-chinh', value: 0.25 }, { skin: '#f3d2b3', hair: '#e5e7eb', suit: '#1e293b', tie: '#f5c542', acc: 'glasses' }],
    ['bao-hiem',       'Oliver',        'Giảm 10% giá mua ngành Tài chính & BĐS',   { type: 'sector_discount', sector: ['tai-chinh', 'bds'], value: 0.10 }, { skin: '#f1c27d', hair: '#78350f', suit: '#14532d', tie: '#facc15', acc: 'glasses' }],
    ['chung-khoan',    'Marcus',        'Kỹ năng: Sóng Cổ Phiếu x4 (25s)',          { type: 'active_skill', mult: 4, duration: 25, cooldown: 150, label: 'Sóng Cổ Phiếu x4' }, { skin: '#c68642', hair: '#111111', suit: '#171717', tie: '#22c55e', acc: 'shades' }],
    ['quy-vang',       'Evelyn',        '+30% lợi nhuận toàn Đế Chế',               { type: 'all_income', value: 0.30 }, { skin: '#fbe0c4', hair: '#fbbf24', suit: '#292524', tie: '#f5c542', acc: 'crown' }],

    // 7. Khoa học
    ['lab-rd',         'KS. Leo',       '+15% tốc độ quay vòng ngành Khoa học',     { type: 'sector_speed', sector: 'khoa-hoc', value: 0.15 }, { skin: '#d49a6a', hair: '#991b1b', suit: '#1e40af', tie: '#60a5fa', acc: 'cap' }],
    ['chip-ban-dan',   'Luna',          '+25% lợi nhuận ngành Khoa học',            { type: 'sector_income', sector: 'khoa-hoc', value: 0.25 }, { skin: '#fde2c4', hair: '#a855f7', suit: '#3b0764', tie: '#e879f9', acc: 'visor' }],
    ['du-lieu-ai',     'TS. Nova',      'Giảm 15% giá mua mọi công trình',          { type: 'all_discount', value: 0.15 }, { skin: '#f1c27d', hair: '#38bdf8', suit: '#0c4a6e', tie: '#7dd3fc', acc: 'visor' }],
    ['nhiet-hach',     'GS. Orion',     '+25% tốc độ quay vòng toàn Đế Chế',        { type: 'all_speed', value: 0.25 }, { skin: '#e0ac69', hair: '#f3f4f6', suit: '#1e1b4b', tie: '#facc15', acc: 'glasses' }],

    // 8. Quân sự
    ['xuong-drone',    'Chỉ Huy Jax',   '+30% lợi nhuận ngành Quân sự',             { type: 'sector_income', sector: 'quan-su', value: 0.30 }, { skin: '#d49a6a', hair: '#1c1917', suit: '#3f3f46', tie: '#ef4444', acc: 'shades' }],
    ['radar-ve-tinh',  'Đại Tá Vex',    '+35% lợi nhuận Khoa học & Quân sự',        { type: 'sector_income', sector: ['khoa-hoc', 'quan-su'], value: 0.35 }, { skin: '#e5b887', hair: '#27272a', suit: '#14532d', tie: '#f5c542', acc: 'visor' }],
    ['tau-san-bay',    'Đô Đốc Titan',  'Kỹ năng: Hợp Đồng Siêu Quốc Gia x5 (20s)', { type: 'active_skill', mult: 5, duration: 20, cooldown: 180, label: 'Hợp Đồng x5' }, { skin: '#c68642', hair: '#e5e7eb', suit: '#0f172a', tie: '#f5c542', acc: 'captain' }],
    ['tram-khong-gian','Tư Lệnh Ares',  '+50% lợi nhuận toàn Đế Chế!',              { type: 'all_income', value: 0.50 }, { skin: '#f1c27d', hair: '#111827', suit: '#450a0a', tie: '#f5c542', acc: 'crown' }]
  ];

  const MANAGERS = MANAGER_SPECS.map((row) => {
    const [buildingId, name, desc, perk, avatar] = row;
    const b = Tycoon.Data.BUILDINGS_BY_ID[buildingId];
    // Hire cost ~ 12x base building cost (accessible early for Nhà Phố: $48)
    const hireCost = Math.round(b.baseCost * (b.index === 0 ? 12 : 16));
    return {
      id: 'mgr-' + buildingId,
      buildingId,
      sectorId: b.sectorId,
      buildingName: b.fullName,
      name,
      desc,
      perk,
      avatar,
      hireCost,
      maxStars: 10
    };
  });

  const MANAGERS_BY_BUILDING = {};
  MANAGERS.forEach(m => { MANAGERS_BY_BUILDING[m.buildingId] = m; });

  Tycoon.Data.MANAGERS = MANAGERS;
  Tycoon.Data.MANAGERS_BY_BUILDING = MANAGERS_BY_BUILDING;
})(window);
