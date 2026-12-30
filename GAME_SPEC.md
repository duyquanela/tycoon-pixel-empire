# GAME_SPEC.md — Đế Chế Đa Ngành 32-Bit (Global Empire Pixel Tycoon)

> **Bản đặc tả chốt cuối** cho 2 phiên bản HTML5 chạy trực tiếp trên trình duyệt (mở thẳng file `.html`, không cần cài đặt hay build tool).

---

## 1. Tổng Quan 2 Phiên Bản

### Bản 1 — `ban-1-auto.html` (Thuần Nghệ Thuật & Quả Cầu Tự Động Xoay)
- **Giao diện tối giản tuyệt đối:** 100% nền đen đơn sắc `#000000`, **không nút, không chữ, không số tiền, không khung viền**.
- **Hình ảnh trung tâm:** Nhân vật **Ông Trùm 2D Pixel Art 32-bit** ngồi ghế da uy nghiêm (lớp trước) kết hợp **Quả Địa Cầu vàng 32-bit xoay 360° mượt 60 FPS** cùng vòng sáng quỹ đạo & bụi vàng pixel ở lớp sau.

### Bản 2 — `index.html` (Game Đế Chế Đa Ngành — 32 Công Trình)
- **Lược bỏ hoàn toàn:** Không đăng nhập, không điểm danh, không sự kiện, không bản đồ thành phố, không khung trên, không nút `x1`, không Loa/Cài đặt, không hiển thị số tiền mặt tổng trên màn hình chính, không hiển thị giá tiền dưới 4 ô công trình, không hiện chữ `Lv. 100` trên Quả Cầu.
- **Màn hình chính liền khối Đen Obsidian (`#000000`) & Vàng Kim:**
  - **Đỉnh màn hình:** Chỉ hiển thị duy nhất tốc độ sinh tiền **`+$.../s`**.
  - **Trung tâm (~58% chiều cao):** Ông Trùm 2D Pixel Art 32-bit + Quả Địa Cầu vàng tự động xoay 60 FPS. Khi tổng Level đạt mốc chuyển cấp (**100 → 200 → 300 → 400...**), Quả Cầu tỏa hào quang vàng rực mạnh hơn → **bấm vào Quả Cầu** để mở bảng Chuyển Cấp Đế Chế (Reset để nhận nhân **×4 vĩnh viễn** mỗi bậc).
  - **Giữa:** 2 dòng hiển thị đủ **8 Lĩnh Vực** (chấm vàng báo ngành có công trình đủ tiền nâng cấp) + **1 hàng ngang 4 ô Hình Công Trình 32-bit** (bấm vào hình để thu tiền/nâng Level vô hạn; nhấn giữ để nâng liên tục; ô đủ tiền sáng rực viền vàng).
  - **Đáy:** 2 nút cân đối đồng bộ tông Đen–Vàng: **`Quản Lý`** *(1★→10★)* | **`Nâng Cấp`** *(Từng công trình & Toàn Đế Chế)*.

---

## 2. Phân Bổ 4 Vai Trò Tối Giản
| Vai trò | Phạm vi file | Trách nhiệm |
| :--- | :--- | :--- |
| **Architect** | `GAME_SPEC.md`, `index.html`, `ban-1-auto.html`, `js/core/` | Chốt cấu trúc dữ liệu, số lớn vô hạn (`K..Qad..e+`), auto-save `localStorage`. |
| **Gameplay** | `js/data/`, `js/engine/` | 32 công trình (8 lĩnh vực), 32 quản lý 1★→10★, nâng cấp 3 bậc + toàn đế chế, level vô hạn, mốc Chuyển Cấp `100→200→300...`. |
| **UI/Graphics** | `assets/`, `css/style.css`, `js/render/`, `js/ui/` | Sprite Ông Trùm 32-bit tách nền, Canvas Quả Địa Cầu xoay 3D 60 FPS, 32 icon công trình & 32 chân dung quản lý 32-bit, responsive mobile 1 tay & PC. |
| **QA** | Kiểm thử trực tiếp trên trình duyệt | Kiểm tra 0 lỗi Console/CORS, mượt 60 FPS, chạm 1 tay mobile 390×844 & desktop, save/load, prestige `100→200`. |

---

## 3. Cấu Trúc Thư Mục
```text
tycoon-pixel-empire/
├── index.html                 # Bản 2: Game Đế Chế Đa Ngành (32 công trình)
├── ban-1-auto.html            # Bản 1: Thuần Ông Trùm & Quả Địa Cầu tự động xoay
├── GAME_SPEC.md               # Bản đặc tả chốt cuối
├── assets/
│   └── boss-32bit.png         # Sprite Ông Trùm 2D Pixel Art 32-bit tách nền trong suốt
├── css/
│   └── style.css              # Giao diện Đen Obsidian (#000000) & Vàng Kim 32-bit
└── js/
    ├── core/
    │   ├── format.js          # Định dạng số lớn vô hạn (K..Qad + khoa học e+)
    │   ├── state.js           # Trạng thái GameState chuẩn
    │   └── storage.js         # Auto-save localStorage & tính thu nhập Offline
    ├── data/
    │   ├── properties.js      # 8 Lĩnh Vực × 4 Công Trình = 32 công trình + 3 bậc nâng cấp
    │   ├── managers.js        # 32 Quản lý Pixel (1★→10★) + hiệu ứng riêng
    │   └── upgrades.js        # Nâng cấp Toàn Đế Chế (10 bậc) & Cộng hưởng liên ngành
    ├── engine/
    │   ├── economy.js         # Công thức giá, lợi nhuận, milestone vô hạn, Prestige 100→200...
    │   └── loop.js            # Vòng lặp 60 FPS, tự động hóa & kỹ năng chủ động
    ├── render/
    │   ├── globeRenderer.js   # Canvas 3D Quả Địa Cầu vàng 32-bit tự động xoay (dùng chung Bản 1 & 2)
    │   └── pixelIcons.js      # Bộ vẽ 32 icon công trình + 32 chân dung quản lý 32-bit
    └── ui/
        └── app.js             # Điều khiển giao diện Bản 2, chạm/giữ ô công trình, modal Quản Lý / Nâng Cấp / Quả Cầu
```

---

## 4. Danh Mục 8 Lĩnh Vực — 32 Công Trình (Level Vô Hạn)
1. **BĐS:** Nhà Phố • Biệt Thự • Chung Cư • Cao Ốc
2. **Thương mại:** Cà Phê Phố • Siêu Thị 24h • TT Thương Mại • Khu Nghỉ Dưỡng
3. **Giáo dục:** Trường Song Ngữ • TT Kỹ Năng • Đại Học • Học Viện CEO
4. **Y học:** Phòng Khám • Bệnh Viện • Nhà Máy Dược • Viện Gen
5. **Công nghiệp:** Điện Mặt Trời • Ô Tô Điện • Siêu Cảng Biển • Sân Bay QT
6. **Tài chính:** Ngân Hàng • Bảo Hiểm • Chứng Khoán • Quỹ Dự Trữ Vàng
7. **Khoa học:** Phòng Lab R&D • Chip Bán Dẫn • Dữ Liệu AI • Lò Nhiệt Hạch
8. **Quân sự:** Xưởng Drone • Radar Vệ Tinh • Tàu Sân Bay • Trạm Không Gian

---

## 5. Quy Tắc Cân Bằng Chính
- **Level công trình:** Không giới hạn (`Lv. 1 → ∞`). Mốc thưởng (Milestone): `25, 50, 100, 200, 300, 400...` (mỗi mốc nhân **×2** lợi nhuận công trình đó, lặp vô hạn mỗi `+100` cấp).
- **Quản lý (`1★ → 10★`):** Thuê ở `1★` để kích hoạt Auto-collect + hiệu ứng riêng; mỗi sao nâng thêm tăng `+35%` lợi nhuận công trình đó.
- **Chuyển Cấp ở Quả Địa Cầu:** Mốc yêu cầu = `100 × (bậc hiện tại + 1)` tính theo **tổng Level của toàn bộ 32 công trình** (`100 → 200 → 300 → 400...`). Chuyển cấp sẽ reset tiền, công trình, quản lý, nâng cấp và tăng **×4 lợi nhuận vĩnh viễn** (`×4 → ×16 → ×64 → ×256...`).
