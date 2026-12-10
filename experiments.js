import { createDivision3DViewer } from './division3d.js';
/* =====================================================================
   MÔ-ĐUN THÍ NGHIỆM SGK SINH HỌC 10 (KẾT NỐI TRI THỨC VỚI CUỘC SỐNG)
   - ĐỢT 1: Bài 9 (Tế bào nhân sơ & nhân thực) · Bài 11 (Co & Phản co nguyên sinh)
   - ĐỢT 2: Bài 15 (Enzyme Amylase, Catalase khoai tây, Protease từ dứa tươi)
   - ĐỢT 3: Bài 18 (Nguyên phân, Giảm phân) · Bài 23/27 (Lên men sữa chua, dưa chua)
===================================================================== */

const STORAGE_KEY = 'biolab3d_reports_v3';

export const EXPERIMENT_DB = {
  /* ================= ĐỢT 1: BÀI 9 & BÀI 11 ================= */
  b9_prokaryote: {
    id: 'b9_prokaryote',
    phase: 1,
    mode: 'microscope',
    shortLabel: 'Bài 9.1 · Tế bào nhân sơ (Vi khuẩn)',
    title: 'Bài 9.1 · Làm tiêu bản và quan sát tế bào nhân sơ (vi khuẩn)',
    materials:
      'Dụng cụ & Nguyên liệu (SGK trang 61): Lam kính, que cấy, đèn cồn, pipet/bình rửa, giấy thấm, nước cất, nước dưa muối (không bị khú), thuốc nhuộm xanh methylene, kính hiển vi quang học (10x, 40x).',
    steps: [
      { id: 'drop_sample', label: 'Bước 1a: Nhỏ 1 giọt nước cất và 1 giọt nước dưa muối lên lam kính.' },
      { id: 'smear', label: 'Bước 1b: Dùng que cấy dàn mỏng vết bôi trên lam kính.' },
      { id: 'heat_fix', label: 'Bước 1c: Hơ nhẹ 2–3 lượt trên cao ngọn lửa đèn cồn để cố định mẫu.' },
      { id: 'stain', label: 'Bước 2: Nhỏ 1–2 giọt xanh methylene nhuộm mẫu (1–2 phút).' },
      { id: 'rinse', label: 'Bước 3: Rửa nhẹ vết bôi bằng nước cất và thấm khô tiêu bản.' },
      { id: 'mount', label: 'Bước 4: Đặt tiêu bản lên bàn kính hiển vi để quan sát (10x → 40x).' }
    ],
    idealFocus: { 10: 42, 40: 74, 100: 88 },
    summary:
      'Quan sát thấy nhiều tế bào vi khuẩn kích thước rất nhỏ (hình cầu, hình que/trực khuẩn) bắt màu xanh tím của xanh methylene; chưa có nhân chính thức.'
  },

  b9_eukaryote: {
    id: 'b9_eukaryote',
    phase: 1,
    mode: 'microscope',
    shortLabel: 'Bài 9.2 · Tế bào nhân thực (Vảy hành)',
    title: 'Bài 9.2 · Làm tiêu bản hiển vi và quan sát tế bào nhân thực',
    materials:
      'Dụng cụ & Nguyên liệu (SGK trang 62): Vảy hành tây (hoặc lá thài lài tía), kim mũi mác, lam kính, lamen, nước cất, thuốc nhuộm xanh methylene, giấy thấm, kính hiển vi quang học (10x, 40x).',
    steps: [
      { id: 'peel', label: 'Bước 1–2: Dùng kim mũi mác cắt ô 1 cm × 1 cm, tách thật mỏng 1 lớp biểu bì vảy hành.' },
      { id: 'place_water', label: 'Bước 3: Đặt lớp biểu bì vừa tách vào giọt nước cất trên lam kính.' },
      { id: 'stain_cover', label: 'Bước 4: Nhỏ 1 giọt xanh methylene, đậy lamen nghiêng 45° tránh bọt khí (2–3 phút).' },
      { id: 'blot', label: 'Bước 5a: Dùng giấy thấm hút khô nước thừa quanh rìa lamen.' },
      { id: 'mount', label: 'Bước 5b: Đặt tiêu bản lên kính hiển vi, chọn vùng 1 lớp tế bào mỏng nhất để soi.' }
    ],
    idealFocus: { 10: 48, 40: 78, 100: 90 },
    summary:
      'Các tế bào biểu bì vảy hành hình đa giác xếp sát nhau; phân biệt rõ thành tế bào dày, màng sinh chất, tế bào chất và nhân tế bào bắt màu xanh đậm.'
  },

  b11_plasmolysis: {
    id: 'b11_plasmolysis',
    phase: 1,
    mode: 'microscope',
    shortLabel: 'Bài 11.1 · Co nguyên sinh',
    title: 'Bài 11.1 · Thí nghiệm co nguyên sinh',
    materials:
      'Dụng cụ & Nguyên liệu (SGK trang 71): Lá thài lài tía, lưỡi dao lam, lam kính, lamen, ống nhỏ giọt, giấy thấm, dung dịch NaCl loãng (tùy chỉnh 2–10%), kính hiển vi (10x, 40x).',
    steps: [
      { id: 'peel_leaf', label: 'Bước 1a: Dùng lưỡi dao lam tách nhẹ lớp biểu bì dưới phiến lá thài lài tía.' },
      { id: 'drop_nacl', label: 'Bước 1b: Đặt lớp biểu bì lên lam kính có nhỏ sẵn giọt dung dịch NaCl loãng.' },
      { id: 'cover_blot', label: 'Bước 1c: Đậy lamen lên mẫu vật và dùng giấy thấm hút bớt dung dịch thừa.' },
      { id: 'mount', label: 'Bước 2–3: Đặt lam kính lên bàn kính hiển vi và quan sát (10x → 40x).' }
    ],
    idealFocus: { 10: 50, 40: 80, 100: 92 },
    summary:
      'Trong môi trường ưu trương (NaCl), nước thẩm thấu từ tế bào ra ngoài khiến khối nguyên sinh chất màu tím co lại, tách khỏi thành tế bào; khí khổng đóng lại.'
  },

  b11_deplasmolysis: {
    id: 'b11_deplasmolysis',
    phase: 1,
    mode: 'microscope',
    shortLabel: 'Bài 11.2 · Phản co nguyên sinh',
    title: 'Bài 11.2 · Thí nghiệm phản co nguyên sinh',
    materials:
      'Dụng cụ & Nguyên liệu (SGK trang 72): Tiêu bản lá thài lài tía đã co nguyên sinh, nước cất, ống nhỏ giọt, giấy thấm, kính hiển vi quang học (10x, 40x).',
    steps: [
      { id: 'take_slide', label: 'Bước 1a: Lấy tiêu bản lá thài lài tía đang bị co nguyên sinh ra khỏi bàn kính.' },
      { id: 'drop_water', label: 'Bước 1b: Dùng ống nhỏ giọt nhỏ 1 giọt nước cất vào rìa một phía của lamen.' },
      { id: 'pull_blot', label: 'Bước 1c: Đặt giấy thấm phía đối diện lamen để hút dung dịch muối thừa, kéo nước cất tràn vào.' },
      { id: 'mount', label: 'Bước 2–3: Đặt lại tiêu bản lên kính hiển vi để quan sát sự phản co nguyên sinh (10x → 40x).' }
    ],
    idealFocus: { 10: 50, 40: 80, 100: 92 },
    summary:
      'Trong môi trường nhược trương (nước cất), nước thẩm thấu ngược từ ngoài vào tế bào làm chất nguyên sinh trương phồng trở lại áp sát thành tế bào; khí khổng mở ra.'
  },

  /* ================= ĐỢT 2: BÀI 15 — ENZYME ================= */
  b15_amylase: {
    id: 'b15_amylase',
    phase: 2,
    mode: 'bench',
    shortLabel: 'Bài 15.1 · Hoạt tính Amylase',
    title: 'Bài 15.1 · Kiểm chứng hoạt tính thủy phân tinh bột của enzyme Amylase',
    materials:
      'Dụng cụ & Nguyên liệu (SGK Bài 15): 2 ống nghiệm thủy tinh, giá đỡ, pipet, dung dịch hồ tinh bột 1%, dung dịch enzyme Amylase (hoặc nước bọt pha loãng), thuốc thử Iodine (Lugol), nồi cách thủy điều chỉnh nhiệt độ & dung dịch đệm pH.',
    steps: [
      { id: 'add_starch', label: 'Bước 1: Cho vào cả 2 ống nghiệm (Ống 1 đối chứng & Ống 2 thí nghiệm) mỗi ống 2 ml hồ tinh bột 1%.' },
      { id: 'add_enzyme', label: 'Bước 2: Thêm 2 ml nước cất vào Ống 1; thêm 2 ml dung dịch Amylase vào Ống 2 rồi lắc đều.' },
      { id: 'incubate', label: 'Bước 3: Đặt ống nghiệm ở điều kiện Nhiệt độ & pH đang chọn trong 10 phút.' },
      { id: 'add_iodine', label: 'Bước 4: Nhỏ 2–3 giọt thuốc thử Iodine vào cả 2 ống nghiệm và quan sát sự đổi màu.' }
    ],
    summary:
      'Ở điều kiện tối ưu (~37°C, pH ≈ 7), Amylase thủy phân tinh bột thành đường nên Ống 2 mất màu xanh tím (chuyển vàng nhạt của Iodine), còn Ống 1 đối chứng vẫn xanh tím đậm. Khi quá nóng (>70°C) hoặc pH cực đoan, enzyme biến tính nên không thủy phân được tinh bột.'
  },

  b15_catalase: {
    id: 'b15_catalase',
    phase: 2,
    mode: 'bench',
    shortLabel: 'Bài 15.2 · Enzyme Catalase (Khoai tây)',
    title: 'Bài 15.2 · Ảnh hưởng của nhiệt độ đến hoạt tính enzyme Catalase',
    materials:
      'Dụng cụ & Nguyên liệu (SGK Bài 15): Củ khoai tây tươi cắt 3 lát đều nhau (1 lát để nhiệt độ phòng, 1 lát luộc chín 100°C, 1 lát để ngăn đá 0°C), 3 đĩa petri/ống nghiệm, pipet, dung dịch H₂O₂ (oxy già 3%).',
    steps: [
      { id: 'cut_potato', label: 'Bước 1: Cắt 3 lát khoai tây đều nhau: (1) Sống ở ~25°C, (2) Luộc chín 100°C, (3) Làm lạnh ngăn đá 0°C.' },
      { id: 'place_dishes', label: 'Bước 2: Đặt 3 lát khoai tây vào 3 khay/ống nghiệm được đánh số 1, 2, 3.' },
      { id: 'drop_h2o2', label: 'Bước 3: Dùng pipet nhỏ đều dung dịch H₂O₂ vào cả 3 lát khoai tây cùng lúc.' },
      { id: 'observe_o2', label: 'Bước 4: Quan sát và so sánh tốc độ sủi bọt khí O₂ ở cả 3 mẫu.' }
    ],
    summary:
      'Catalase xúc tác phân giải 2H₂O₂ → 2H₂O + O₂↑. Lát khoai tây sống (25°C) sủi bọt khí trắng mạnh nhất; lát để ngăn đá (0°C) sủi bọt rất yếu do hoạt tính bị ức chế; lát luộc chín (100°C) không sủi bọt vì enzyme đã bị biến tính bởi nhiệt độ cao.'
  },

  b15_protease: {
    id: 'b15_protease',
    phase: 2,
    mode: 'bench',
    shortLabel: 'Bài 15.3 · Enzyme phân hủy Protein',
    title: 'Bài 15.3 · Các yếu tố ảnh hưởng đến enzyme phân hủy protein (Protease / Bromelain)',
    materials:
      'Dụng cụ & Nguyên liệu (SGK Bài 15): Khối lòng trắng trứng chín (hoặc thịt nạc thái hạt lựu đều nhau), nước ép dứa tươi chứa enzyme Bromelain (protease), nước cất, 2 ống nghiệm, bộ chỉnh Nhiệt độ & pH.',
    steps: [
      { id: 'prep_protein', label: 'Bước 1: Cắt 2 khối lòng trắng trứng chín kích thước bằng nhau, cho vào Ống 1 và Ống 2.' },
      { id: 'add_juice', label: 'Bước 2: Đổ 4 ml nước cất vào Ống 1 (đối chứng) và 4 ml nước ép dứa tươi vào Ống 2.' },
      { id: 'set_env', label: 'Bước 3: Điều chỉnh Nhiệt độ & pH môi trường ủ rồi theo dõi quá trình phân giải protein.' },
      { id: 'compare_res', label: 'Bước 4: So sánh kích thước, độ mềm rã của khối protein và độ đục dung dịch giữa 2 ống.' }
    ],
    summary:
      'Enzyme protease (Bromelain trong dứa tươi) cắt đứt liên kết peptide làm khối protein ở Ống 2 mềm rã và thu nhỏ mạnh nhất ở ~45–55°C, pH 5–7. Nhiệt độ sôi (>75°C) hoặc pH quá axit/kiềm làm biến tính trung tâm hoạt động của enzyme.'
  },

  /* ================= ĐỢT 3: BÀI 18 & BÀI 23/27 ================= */
  b18_mitosis: {
    id: 'b18_mitosis',
    phase: 3,
    mode: 'microscope',
    has3D: true,
    shortLabel: 'Bài 18.1 · Tiêu bản Nguyên phân',
    title: 'Bài 18.1 · Làm và quan sát tiêu bản quá trình nguyên phân (Đầu rễ hành)',
    materials:
      'Dụng cụ & Nguyên liệu (SGK Bài 18): Đầu rễ hành tây non (dài 1–2 cm), dung dịch cố định Carnoy, HCl 1N, thuốc nhuộm đỏ carmine (hoặc orcein acetic), lam kính, lamen, giấy thấm, kính hiển vi (10x, 40x).',
    steps: [
      { id: 'cut_root', label: 'Bước 1: Cắt lấy phần chóp đầu rễ hành tây non (~2 mm — vùng mô phân sinh).' },
      { id: 'fix_soften', label: 'Bước 2: Cố định mẫu và ngâm làm mềm thành tế bào trong dung dịch HCl.' },
      { id: 'stain_carmine', label: 'Bước 3: Nhuộm đầu rễ bằng thuốc nhuộm đỏ carmine / orcein acetic (5–10 phút).' },
      { id: 'squash', label: 'Bước 4: Đặt lên lam kính, đậy lamen và ấn nhẹ dàn mỏng rễ thành một lớp tế bào.' },
      { id: 'mount', label: 'Bước 5: Soi dưới kính hiển vi (10x → 40x) để nhận diện Kì đầu, Kì giữa, Kì sau, Kì cuối.' }
    ],
    idealFocus: { 10: 46, 40: 76, 100: 91 },
    summary:
      'Quan sát rõ các tế bào đỉnh rễ hành đang ở nhiều kì nguyên phân khác nhau: NST đóng xoắn (kì đầu), xếp 1 hàng trên mặt phẳng xích đạo (kì giữa), tách thành 2 nhóm tiến về 2 cực (kì sau) và hình thành vách ngăn chia thành 2 tế bào con giống nhau (kì cuối).'
  },

  b18_meiosis: {
    id: 'b18_meiosis',
    phase: 3,
    mode: 'microscope',
    has3D: true, 
    shortLabel: 'Bài 18.2 · Tiêu bản Giảm phân',
    title: 'Bài 18.2 · Quan sát tiêu bản quá trình giảm phân',
    materials:
      'Dụng cụ & Nguyên liệu (SGK Bài 18): Tiêu bản cố định quá trình giảm phân ở tinh hoàn châu chấu (hoặc bao phấn hoa loa kèn), kính hiển vi quang học (10x, 40x, 100x).',
    steps: [
      { id: 'clean_slide', label: 'Bước 1: Kiểm tra và lau sạch tiêu bản cố định quá trình giảm phân.' },
      { id: 'place_stage', label: 'Bước 2: Đặt tiêu bản lên bàn kính hiển vi, kẹp giữ cố định ở giữa nguồn sáng.' },
      { id: 'focus_10x', label: 'Bước 3: Quan sát tổng quát ở vật kính 10x để tìm cụm tế bào đang phân chia.' },
      { id: 'mount', label: 'Bước 4: Chuyển sang vật kính 40x và chỉnh ốc nét để phân biệt Giảm phân I, Giảm phân II và bộ tứ tế bào con.' }
    ],
    idealFocus: { 10: 44, 40: 79, 100: 93 },
    summary:
      'Phân biệt được hai lần phân bào liên tiếp: ở Giảm phân I các cặp NST kép tương đồng tiếp hợp và xếp 2 hàng rồi phân li độc lập; ở Giảm phân II các NST kép xếp 1 hàng và tách chromatid chị em, kết quả từ 1 tế bào (2n) tạo thành bộ 4 tế bào con đơn bội (n).'
  },

  b23_fermentation: {
    id: 'b23_fermentation',
    phase: 3,
    mode: 'hybrid',
    shortLabel: 'Bài 23 · Lên men Sữa chua & Dưa chua',
    title: 'Bài 23/27 · Thực hành ứng dụng lên men vi sinh vật (Sữa chua & Dưa chua)',
    materials:
      'Dụng cụ & Nguyên liệu (SGK Sinh 10): [Sữa chua] Sữa đặc/sữa tươi, nước ấm, hộp sữa chua cái (chứa vi khuẩn Lactobacillus), hũ thủy tinh, tủ ủ ấm 40–45°C. [Dưa chua] Rau cải phơi héo, nước muối 3–5%, đường, hũ nén kị khí. Kèm kính hiển vi soi vi khuẩn lactic.',
    steps: [
      { id: 'sterilize', label: 'Bước 1: Tráng nước sôi tiệt trùng hũ thủy tinh và dụng cụ khuấy để loại bỏ vi khuẩn tạp.' },
      { id: 'mix_substrate', label: 'Bước 2: Pha hỗn hợp nguyên liệu (sữa ấm ~42°C hoặc nước muối-đường 3–5% cho rau cải).' },
      { id: 'inoculate', label: 'Bước 3: Bổ sung giống vi khuẩn lactic (sữa chua cái) hoặc xếp rau nén chặt tạo môi trường kị khí.' },
      { id: 'incubate_ferment', label: 'Bước 4: Đậy kín nắp, chỉnh Nhiệt độ ủ & Tua thời gian ủ rồi chuyển sang Kính hiển vi soi vi khuẩn Lactic.' }
    ],
    idealFocus: { 10: 40, 40: 75, 100: 89 },
    summary:
      'Vi khuẩn lactic (Lactobacillus) thực hiện lên men kị khí chuyển hóa đường thành acid lactic làm pH giảm từ ~6.8 xuống ~4.2: sữa đông tụ mịn có vị chua dịu (ở 40–45°C, 6–8h), dưa cải chuyển vàng giòn thơm (ở 25–35°C, 48–72h). Dưới kính hiển vi thấy mật độ trực khuẩn lactic dày đặc.'
  }
};

function loadSavedReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const completedReports = loadSavedReports();

export function saveReportsToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completedReports));
  } catch {
    // Bỏ qua nếu môi trường chặn localStorage
  }
}

export function clearAllReports() {
  completedReports.length = 0;
  saveReportsToStorage();
}

/* Hàm tính hiệu suất enzyme theo hình chuông nhiệt độ & pH */
function calcEnzymeActivity(temp, optTemp, ph, optPh) {
  if (temp >= 76) return 0; // Biến tính hoàn toàn do nhiệt cao
  let tScore = 0;
  if (temp <= optTemp) {
    tScore = Math.max(0.06, Math.exp(-Math.pow((temp - optTemp) / 22, 2)));
  } else {
    tScore = Math.max(0, 1 - Math.pow((temp - optTemp) / (76 - optTemp), 2.2));
  }
  const phScore = Math.max(0, Math.exp(-Math.pow((ph - optPh) / 2.0, 2)));
  return Math.max(0, Math.min(1, tScore * phScore));
}

export function createExperimentController({ onReportSaved, onEnergyUsed }) {
  const modal = document.getElementById('expModal');
  const phaseTabs = document.getElementById('expPhaseTabs');
  const selectorBar = document.getElementById('expSelectorBar');
  const activeTitle = document.getElementById('expActiveTitle');
  const materialsText = document.getElementById('expMaterialsText');
  const dynamicControls = document.getElementById('expDynamicControls');
  const stepsList = document.getElementById('expStepsList');
  const feedbackBox = document.getElementById('expFeedbackBox');
  const scopeStatusBadge = document.getElementById('scopeStatusBadge');
  const btnSaveReport = document.getElementById('btnSaveReport');
  const btnResetCurrentExp = document.getElementById('btnResetCurrentExp');

  const hybridViewToggle = document.getElementById('hybridViewToggle');
  const btnViewBench = document.getElementById('btnViewBench');
  const btnViewMicroscope = document.getElementById('btnViewMicroscope');
  const microscopeViewBox = document.getElementById('microscopeViewBox');
  const benchViewBox = document.getElementById('benchViewBox');
  const division3DViewBox = document.getElementById('division3DViewBox');
  const division3D = createDivision3DViewer();
  const benchLiveMetrics = document.getElementById('benchLiveMetrics');

  const microCanvas = document.getElementById('microscopeCanvas');
  const mCtx = microCanvas.getContext('2d');
  const benchCanvas = document.getElementById('benchCanvas');
  const bCtx = benchCanvas.getContext('2d');

  const focusSlider = document.getElementById('focusSlider');
  const focusLabel = document.getElementById('focusLabel');
  const lightSlider = document.getElementById('lightSlider');
  const lightLabel = document.getElementById('lightLabel');
  const lensBtns = document.getElementById('lensBtns');

  let activePhase = 1;
  let currentExpId = 'b9_prokaryote';
  let completedStepCount = 0;
  let currentLens = 10;
  let hybridSubView = 'bench'; // 'bench' | 'microscope'
  let animTime = 0;
  let rafId = null;
  const STEP_DURATION_MS = 5000; // Thời gian chờ 5 giây mỗi thao tác
  let stepIntervalId = null;
  let executingStepIdx = -1;
  let stepRemainingMs = 0;

  function cancelStepExecution() {
    if (stepIntervalId) {
      clearInterval(stepIntervalId);
      stepIntervalId = null;
    }
    executingStepIdx = -1;
    stepRemainingMs = 0;
  }

  // Tham số tương tác riêng cho từng thí nghiệm
  const params = {
    naclPercent: 5,
    plasmolysisProgress: 0,
    amylaseTemp: 37,
    amylasePh: 7.0,
    amylaseProgress: 0,
    h2o2Percent: 3,
    proteaseTemp: 48,
    proteasePh: 6.0,
    proteaseProgress: 0,
    mitosisFilter: 'all', // all | interphase | prophase | metaphase | anaphase | telophase
    meiosisFilter: 'all', // all | m1 | m2 | tetrad
    fermentType: 'yogurt', // yogurt | pickles
    fermentTemp: 42,
    fermentHours: 0
  };

  // Dữ liệu cố định cho vi khuẩn bài 9.1 & vi khuẩn lactic bài 23
  const bacteriaSeeds = Array.from({ length: 75 }, (_, i) => ({
    x: ((i * 73) % 340) - 170,
    y: ((i * 137) % 340) - 170,
    type: i % 3 === 0 ? 'coccus' : 'bacillus',
    angle: (i * 0.9) % Math.PI,
    len: 7 + (i % 5) * 2.2
  }));

  // Dữ liệu bọt khí O2 cho thí nghiệm Catalase
  const bubbleSeeds = Array.from({ length: 42 }, (_, i) => ({
    offsetX: ((i * 19) % 52) - 26,
    phase: (i * 0.27) % 1,
    radius: 2 + (i % 4) * 1.15,
    speed: 0.42 + (i % 5) * 0.13
  }));

  // Dữ liệu lưới tế bào nguyên phân (đầu rễ hành)
  const mitosisStages = ['interphase', 'prophase', 'metaphase', 'anaphase', 'telophase'];
  const mitosisCells = [];
  for (let row = -3; row <= 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const idx = Math.abs(row * 7 + col * 3 + 11);
      const stage =
        row === 0 && col === -1
          ? 'prophase'
          : row === 0 && col === 0
          ? 'metaphase'
          : row === 0 && col === 1
          ? 'anaphase'
          : row === 1 && col === 0
          ? 'telophase'
          : mitosisStages[idx % mitosisStages.length];
      mitosisCells.push({ row, col, stage });
    }
  }

  // Dữ liệu các tế bào giảm phân
  const meiosisCells = [
    { x: -115, y: -85, stage: 'm1', label: 'Kì đầu I (Tiếp hợp)' },
    { x: 5, y: -95, stage: 'm1', label: 'Kì giữa I (2 hàng)' },
    { x: 118, y: -72, stage: 'm1', label: 'Kì sau I' },
    { x: -102, y: 24, stage: 'm2', label: 'Kì giữa II (1 hàng)' },
    { x: 18, y: 12, stage: 'm2', label: 'Kì sau II' },
    { x: 120, y: 42, stage: 'tetrad', label: 'Bộ 4 tế bào con (n)' },
    { x: -42, y: 115, stage: 'tetrad', label: 'Bộ 4 tế bào con (n)' },
    { x: 74, y: 118, stage: 'm1', label: 'Kì giữa I' }
  ];

  function isReady() {
    return completedStepCount >= EXPERIMENT_DB[currentExpId].steps.length;
  }

 function updateRightViewVisibility() {
    const exp = EXPERIMENT_DB[currentExpId];

    if (exp.has3D) {
      hybridViewToggle.classList.remove('hidden');
      btnViewBench.textContent = '🔬 Thị kính hiển vi 2D';
      btnViewMicroscope.textContent = '🧬 Mô hình 3D xoay 360°';

      const show3D = hybridSubView === '3d';
      btnViewBench.classList.toggle('active', !show3D);
      btnViewMicroscope.classList.toggle('active', show3D);
      microscopeViewBox.classList.toggle('hidden', show3D);
      benchViewBox.classList.add('hidden');
      division3DViewBox.classList.toggle('hidden', !show3D);

      if (show3D) {
        division3D.setMode(exp.id === 'b18_meiosis' ? 'meiosis' : 'mitosis');
        const activeFilter = exp.id === 'b18_meiosis' ? params.meiosisFilter : params.mitosisFilter;
        if (activeFilter && activeFilter !== 'all') {
          division3D.setStageByFilter(activeFilter);
        }
        division3D.start();
        scopeStatusBadge.textContent = 'Đang xem Mô hình 3D Phân bào (Xoay 360°)';
      } else {
        division3D.stop();
        scopeStatusBadge.textContent = isReady()
          ? `Đang soi tiêu bản · Vật kính ${currentLens}x`
          : 'Chưa đặt tiêu bản lên bàn kính';
      }
      return;
    }

    division3DViewBox.classList.add('hidden');
    division3D.stop();

    if (exp.mode === 'microscope') {
      hybridViewToggle.classList.add('hidden');
      microscopeViewBox.classList.remove('hidden');
      benchViewBox.classList.add('hidden');
    } else if (exp.mode === 'bench') {
      hybridViewToggle.classList.add('hidden');
      microscopeViewBox.classList.add('hidden');
      benchViewBox.classList.remove('hidden');
    } else {
      hybridViewToggle.classList.remove('hidden');
      btnViewBench.textContent = '🧪 Quan sát hũ ủ lên men';
      btnViewMicroscope.textContent = '🔬 Soi vi khuẩn Lactic';

      const showScope = hybridSubView === 'microscope';
      btnViewBench.classList.toggle('active', !showScope);
      btnViewMicroscope.classList.toggle('active', showScope);
      microscopeViewBox.classList.toggle('hidden', !showScope);
      benchViewBox.classList.toggle('hidden', showScope);
    }
  }

  function renderPhasePills() {
    phaseTabs.querySelectorAll('.phase-tab').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.phase) === activePhase);
    });

    selectorBar.innerHTML = '';
    Object.values(EXPERIMENT_DB)
      .filter((e) => e.phase === activePhase)
      .forEach((exp) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'exp-pill' + (exp.id === currentExpId ? ' active' : '');
        btn.textContent = exp.shortLabel;
        btn.addEventListener('click', () => selectExperiment(exp.id));
        selectorBar.appendChild(btn);
      });
  }

  function renderDynamicControls() {
    dynamicControls.innerHTML = '';

    if (currentExpId === 'b11_plasmolysis') {
      dynamicControls.classList.remove('hidden');
      dynamicControls.innerHTML = `
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynNacl">Nồng độ dung dịch NaCl loãng:</label>
            <strong id="dynNaclVal">${params.naclPercent}%</strong>
          </div>
          <input type="range" id="dynNacl" min="2" max="10" step="1" value="${params.naclPercent}">
          <span class="param-hint">Nồng độ NaCl càng cao, tốc độ co nguyên sinh diễn ra càng nhanh.</span>
        </div>`;
      const sl = document.getElementById('dynNacl');
      sl.addEventListener('input', () => {
        params.naclPercent = Number(sl.value);
        document.getElementById('dynNaclVal').textContent = `${params.naclPercent}%`;
      });
    } else if (currentExpId === 'b15_amylase') {
      dynamicControls.classList.remove('hidden');
      dynamicControls.innerHTML = `
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynAmyTemp">Nhiệt độ ủ ống nghiệm:</label>
            <strong id="dynAmyTempVal">${params.amylaseTemp}°C</strong>
          </div>
          <input type="range" id="dynAmyTemp" min="0" max="100" step="1" value="${params.amylaseTemp}">
        </div>
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynAmyPh">Độ pH môi trường:</label>
            <strong id="dynAmyPhVal">pH ${params.amylasePh.toFixed(1)}</strong>
          </div>
          <input type="range" id="dynAmyPh" min="2" max="11" step="0.5" value="${params.amylasePh}">
          <span class="param-hint">Gợi ý: Amylase hoạt động tối ưu quanh 37°C và pH ≈ 7.0. Thử kéo lên 85°C để xem hiện tượng biến tính!</span>
        </div>`;
      const slT = document.getElementById('dynAmyTemp');
      const slP = document.getElementById('dynAmyPh');
      slT.addEventListener('input', () => {
        params.amylaseTemp = Number(slT.value);
        params.amylaseProgress = 0;
        document.getElementById('dynAmyTempVal').textContent = `${params.amylaseTemp}°C`;
      });
      slP.addEventListener('input', () => {
        params.amylasePh = Number(slP.value);
        params.amylaseProgress = 0;
        document.getElementById('dynAmyPhVal').textContent = `pH ${params.amylasePh.toFixed(1)}`;
      });
    } else if (currentExpId === 'b15_catalase') {
      dynamicControls.classList.remove('hidden');
      dynamicControls.innerHTML = `
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynH2o2">Nồng độ dung dịch H₂O₂ (Oxy già):</label>
            <strong id="dynH2o2Val">${params.h2o2Percent}%</strong>
          </div>
          <input type="range" id="dynH2o2" min="1" max="6" step="1" value="${params.h2o2Percent}">
          <span class="param-hint">So sánh trực quan 3 lát khoai tây: Sống (~25°C) · Luộc chín (100°C) · Ngăn đá (0°C).</span>
        </div>`;
      const sl = document.getElementById('dynH2o2');
      sl.addEventListener('input', () => {
        params.h2o2Percent = Number(sl.value);
        document.getElementById('dynH2o2Val').textContent = `${params.h2o2Percent}%`;
      });
    } else if (currentExpId === 'b15_protease') {
      dynamicControls.classList.remove('hidden');
      dynamicControls.innerHTML = `
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynProTemp">Nhiệt độ ủ (Bromelain dứa tươi):</label>
            <strong id="dynProTempVal">${params.proteaseTemp}°C</strong>
          </div>
          <input type="range" id="dynProTemp" min="0" max="95" step="1" value="${params.proteaseTemp}">
        </div>
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynProPh">Độ pH môi trường:</label>
            <strong id="dynProPhVal">pH ${params.proteasePh.toFixed(1)}</strong>
          </div>
          <input type="range" id="dynProPh" min="2" max="11" step="0.5" value="${params.proteasePh}">
          <span class="param-hint">Gợi ý: Bromelain thủy phân protein mạnh nhất quanh 45–55°C và pH 5.5–7.0.</span>
        </div>`;
      const slT = document.getElementById('dynProTemp');
      const slP = document.getElementById('dynProPh');
      slT.addEventListener('input', () => {
        params.proteaseTemp = Number(slT.value);
        params.proteaseProgress = 0;
        document.getElementById('dynProTempVal').textContent = `${params.proteaseTemp}°C`;
      });
      slP.addEventListener('input', () => {
        params.proteasePh = Number(slP.value);
        params.proteaseProgress = 0;
        document.getElementById('dynProPhVal').textContent = `pH ${params.proteasePh.toFixed(1)}`;
      });
    } else if (currentExpId === 'b18_mitosis') {
      dynamicControls.classList.remove('hidden');
      const items = [
        ['all', 'Tất cả'],
        ['prophase', 'Kì đầu'],
        ['metaphase', 'Kì giữa'],
        ['anaphase', 'Kì sau'],
        ['telophase', 'Kì cuối']
      ];
      dynamicControls.innerHTML = `
        <div class="param-row">
          <div class="param-row-head"><strong>Tô sáng nhận diện kì nguyên phân trên thị kính:</strong></div>
          <div class="chip-row" id="mitosisChips">
            ${items
              .map(
                ([k, lbl]) =>
                  `<button type="button" class="stage-chip ${params.mitosisFilter === k ? 'active' : ''}" data-st="${k}">${lbl}</button>`
              )
              .join('')}
          </div>
        </div>`;
      dynamicControls.querySelectorAll('.stage-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          params.mitosisFilter = btn.dataset.st;
          division3D.setStageByFilter(btn.dataset.st);
          renderDynamicControls();
        });
      });
    } else if (currentExpId === 'b18_meiosis') {
      dynamicControls.classList.remove('hidden');
      const items = [
        ['all', 'Tất cả'],
        ['m1', 'Giảm phân I'],
        ['m2', 'Giảm phân II'],
        ['tetrad', 'Bộ 4 tế bào con (n)']
      ];
      dynamicControls.innerHTML = `
        <div class="param-row">
          <div class="param-row-head"><strong>Tô sáng giai đoạn giảm phân:</strong></div>
          <div class="chip-row" id="meiosisChips">
            ${items
              .map(
                ([k, lbl]) =>
                  `<button type="button" class="stage-chip ${params.meiosisFilter === k ? 'active' : ''}" data-st="${k}">${lbl}</button>`
              )
              .join('')}
          </div>
        </div>`;
      dynamicControls.querySelectorAll('.stage-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          params.meiosisFilter = btn.dataset.st;
          division3D.setStageByFilter(btn.dataset.st);
          renderDynamicControls();
        });
      });
    } else if (currentExpId === 'b23_fermentation') {
      dynamicControls.classList.remove('hidden');
      const maxH = params.fermentType === 'yogurt' ? 12 : 72;
      const stepH = params.fermentType === 'yogurt' ? 1 : 4;
      if (params.fermentHours > maxH) params.fermentHours = maxH;
      dynamicControls.innerHTML = `
        <div class="param-row">
          <div class="param-row-head"><strong>Chọn sản phẩm lên men vi sinh:</strong></div>
          <div class="chip-row">
            <button type="button" class="stage-chip ${params.fermentType === 'yogurt' ? 'active' : ''}" data-ft="yogurt">🥛 Làm sữa chua (6–8h · 42°C)</button>
            <button type="button" class="stage-chip ${params.fermentType === 'pickles' ? 'active' : ''}" data-ft="pickles">🥬 Muối dưa chua (48–72h · 30°C)</button>
          </div>
        </div>
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynFermTemp">Nhiệt độ ủ:</label>
            <strong id="dynFermTempVal">${params.fermentTemp}°C</strong>
          </div>
          <input type="range" id="dynFermTemp" min="15" max="65" step="1" value="${params.fermentTemp}">
        </div>
        <div class="param-row">
          <div class="param-row-head">
            <label for="dynFermHours">Thời gian ủ:</label>
            <span><strong id="dynFermHoursVal">${params.fermentHours} giờ</strong>
            <button type="button" class="mini-btn" id="btnFastFerment" style="margin-left:6px">⏩ Tua đạt chuẩn</button></span>
          </div>
          <input type="range" id="dynFermHours" min="0" max="${maxH}" step="${stepH}" value="${params.fermentHours}">
          <span class="param-hint">Cảnh báo: Ủ trên 55°C sẽ làm chết vi khuẩn Lactobacillus (lên men thất bại).</span>
        </div>`;

      dynamicControls.querySelectorAll('[data-ft]').forEach((btn) => {
        btn.addEventListener('click', () => {
          params.fermentType = btn.dataset.ft;
          params.fermentTemp = params.fermentType === 'yogurt' ? 42 : 30;
          params.fermentHours = 0;
          renderDynamicControls();
        });
      });

      const slT = document.getElementById('dynFermTemp');
      const slH = document.getElementById('dynFermHours');
      slT.addEventListener('input', () => {
        params.fermentTemp = Number(slT.value);
        document.getElementById('dynFermTempVal').textContent = `${params.fermentTemp}°C`;
      });
      slH.addEventListener('input', () => {
        params.fermentHours = Number(slH.value);
        document.getElementById('dynFermHoursVal').textContent = `${params.fermentHours} giờ`;
      });
      document.getElementById('btnFastFerment').addEventListener('click', () => {
        params.fermentHours = params.fermentType === 'yogurt' ? 8 : 60;
        renderDynamicControls();
      });
    } else {
      dynamicControls.classList.add('hidden');
    }
  }

  function selectExperiment(expId) {
    cancelStepExecution();
    const exp = EXPERIMENT_DB[expId] || EXPERIMENT_DB.b9_prokaryote;
    currentExpId = exp.id;
    activePhase = exp.phase;
    completedStepCount = 0;
    hybridSubView = 'bench';

    params.plasmolysisProgress = exp.id === 'b11_deplasmolysis' ? 1 : 0;
    params.amylaseProgress = 0;
    params.proteaseProgress = 0;
    if (exp.id === 'b23_fermentation') params.fermentHours = 0;

    renderPhasePills();
    renderDynamicControls();
    updateRightViewVisibility();

    activeTitle.textContent = exp.title;
    materialsText.textContent = exp.materials;
    btnSaveReport.classList.add('hidden');
    scopeStatusBadge.textContent =
      exp.mode === 'microscope' ? 'Chưa đặt tiêu bản lên bàn kính' : 'Chưa hoàn thành các bước chuẩn bị';
    feedbackBox.textContent =
      'Thực hiện lần lượt các bước theo đúng quy trình SGK rồi quan sát hiện tượng ở khung bên phải.';

    renderSteps();
  }

 function renderSteps() {
    const exp = EXPERIMENT_DB[currentExpId];
    stepsList.innerHTML = '';

    exp.steps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isDone = idx < completedStepCount;
      const isExecuting = idx === executingStepIdx;
      const isNext = idx === completedStepCount && executingStepIdx === -1;
      const isLocked = executingStepIdx !== -1 && !isDone && !isExecuting;

      btn.className =
        'step-btn' +
        (isDone ? ' done' : '') +
        (isExecuting ? ' executing' : '') +
        (isNext ? ' next-step' : '') +
        (isLocked ? ' locked' : '');

      const secText = (stepRemainingMs / 1000).toFixed(1);
      const tagLabel = isDone
        ? '✓ Xong'
        : isExecuting
        ? `⏳ ${secText}s`
        : isNext
        ? 'Thực hiện (5s)'
        : 'Chờ';

      btn.innerHTML = `
        <span class="step-label-text">${step.label}</span>
        <span class="step-tag">${tagLabel}</span>
        ${isExecuting ? '<span class="step-progress-bar"></span>' : ''}
      `;

      btn.addEventListener('click', () => {
        if (isDone) return;

        if (executingStepIdx !== -1) {
          feedbackBox.innerHTML = `<strong>⏳ Đang thực hiện thao tác:</strong> Vui lòng đợi hoàn tất bước hiện tại (còn <strong>${(stepRemainingMs / 1000).toFixed(1)}s</strong>) trước khi chuyển sang bước tiếp theo!`;
          return;
        }

        if (idx > completedStepCount) {
          feedbackBox.innerHTML = `<strong>⚠ Sai thứ tự quy trình:</strong> Bạn cần hoàn thành <em>${exp.steps[completedStepCount].label}</em> trước!`;
          return;
        }

        // Bắt đầu đếm ngược 5 giây thực hiện bước
        executingStepIdx = idx;
        stepRemainingMs = STEP_DURATION_MS;
        const startedAt = performance.now();
        renderSteps();

        feedbackBox.innerHTML = `<strong>⏳ Đang thao tác (5.0s):</strong> ${step.label}`;

        stepIntervalId = setInterval(() => {
          const elapsedMs = performance.now() - startedAt;
          stepRemainingMs = Math.max(0, STEP_DURATION_MS - elapsedMs);
          const pct = Math.min(100, (elapsedMs / STEP_DURATION_MS) * 100);

          const activeBtn = stepsList.children[idx];
          if (activeBtn) {
            const tagEl = activeBtn.querySelector('.step-tag');
            const barEl = activeBtn.querySelector('.step-progress-bar');
            if (tagEl) tagEl.textContent = `⏳ ${(stepRemainingMs / 1000).toFixed(1)}s`;
            if (barEl) barEl.style.width = `${pct.toFixed(1)}%`;
          }
          feedbackBox.innerHTML = `<strong>⏳ Đang thao tác (còn ${(stepRemainingMs / 1000).toFixed(1)}s):</strong> ${step.label}`;

          if (stepRemainingMs <= 0) {
            cancelStepExecution();
            completedStepCount++;
            if (onEnergyUsed) onEnergyUsed(2);

            if (completedStepCount === exp.steps.length) {
              btnSaveReport.classList.remove('hidden');
              if (exp.mode === 'microscope') {
                scopeStatusBadge.textContent = `Đang soi tiêu bản · Vật kính ${currentLens}x`;
                feedbackBox.innerHTML = `<strong>✓ Đã sẵn sàng quan sát!</strong> Hãy chỉnh <strong>Ốc chỉnh nét</strong> và chuyển <strong>10x → 40x</strong>. ${exp.summary}`;
              } else if (exp.mode === 'bench') {
                scopeStatusBadge.textContent = 'Đang chạy phản ứng Enzyme thời gian thực';
                feedbackBox.innerHTML = `<strong>✓ Đã hoàn tất bố trí thí nghiệm!</strong> Hãy thử kéo thanh <strong>Nhiệt độ / pH</strong> để kiểm chứng biến tính enzyme. ${exp.summary}`;
              } else {
                params.fermentHours = params.fermentType === 'yogurt' ? 8 : 56;
                renderDynamicControls();
                scopeStatusBadge.textContent = 'Đang mô phỏng quá trình lên men vi sinh';
                feedbackBox.innerHTML = `<strong>✓ Đã hoàn thành thiết lập hũ ủ!</strong> Bạn có thể kéo thời gian ủ hoặc bấm <strong>Soi vi khuẩn Lactic</strong> phía trên. ${exp.summary}`;
              }
            } else {
              feedbackBox.innerHTML = `<strong>✓ Đã hoàn thành:</strong> ${step.label} — Bạn có thể tiếp tục bước kế tiếp.`;
            }
            renderSteps();
          }
        }, 100);
      });

      stepsList.appendChild(btn);
    });
  }
  /* =========================================================
     VẼ THỊ KÍNH HIỂN VI (BÀI 9, BÀI 11, BÀI 18, VI KHUẨN BÀI 23)
  ========================================================= */
  function drawMitosisCell(ctx, ox, oy, cellW, cellH, stage, highlight) {
    const alpha = highlight ? 1 : 0.25;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = highlight ? 'rgba(248, 226, 232, 0.55)' : 'rgba(235, 220, 224, 0.35)';
    ctx.strokeStyle = highlight ? 'rgba(138, 36, 78, 0.9)' : 'rgba(120, 58, 82, 0.55)';
    ctx.lineWidth = highlight ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.roundRect(ox - cellW / 2 + 2, oy - cellH / 2 + 2, cellW - 4, cellH - 4, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#7a1040';
    ctx.fillStyle = '#8f184e';
    ctx.lineWidth = 2.6;

    if (stage === 'interphase') {
      ctx.beginPath();
      ctx.arc(ox, oy, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(143, 24, 78, 0.55)';
      ctx.fill();
    } else if (stage === 'prophase') {
      // NST bắt đầu đóng xoắn rải rác trong nhân
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        ctx.beginPath();
        ctx.moveTo(ox + Math.cos(a) * 10 - 3, oy + Math.sin(a) * 8 - 3);
        ctx.lineTo(ox + Math.cos(a) * 10 + 3, oy + Math.sin(a) * 8 + 3);
        ctx.stroke();
      }
    } else if (stage === 'metaphase') {
      // NST kép xếp thành 1 hàng ngang trên mặt phẳng xích đạo
      for (let i = -2; i <= 2; i++) {
        const x = ox + i * 7.5;
        ctx.beginPath();
        ctx.moveTo(x - 2.5, oy - 7);
        ctx.lineTo(x + 2.5, oy + 7);
        ctx.moveTo(x + 2.5, oy - 7);
        ctx.lineTo(x - 2.5, oy + 7);
        ctx.stroke();
      }
    } else if (stage === 'anaphase') {
      // NST đơn tách thành 2 nhóm kéo về 2 cực tế bào
      for (let i = -2; i <= 2; i++) {
        const x = ox + i * 7;
        ctx.beginPath();
        ctx.moveTo(x, oy - 16);
        ctx.lineTo(x - 3, oy - 9);
        ctx.moveTo(x, oy - 16);
        ctx.lineTo(x + 3, oy - 9);
        ctx.moveTo(x, oy + 16);
        ctx.lineTo(x - 3, oy + 9);
        ctx.moveTo(x, oy + 16);
        ctx.lineTo(x + 3, oy + 9);
        ctx.stroke();
      }
    } else if (stage === 'telophase') {
      // 2 nhân mới ở 2 cực + vách ngăn ở giữa
      ctx.fillStyle = 'rgba(143, 24, 78, 0.78)';
      ctx.beginPath();
      ctx.arc(ox, oy - 14, 8, 0, Math.PI * 2);
      ctx.arc(ox, oy + 14, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(138, 36, 78, 0.9)';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(ox - cellW / 2 + 5, oy);
      ctx.lineTo(ox + cellW / 2 - 5, oy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawMeiosisCell(ctx, c, highlight) {
    ctx.save();
    ctx.globalAlpha = highlight ? 1 : 0.25;
    ctx.translate(c.x, c.y);

    if (c.stage === 'tetrad') {
      // Bộ 4 tế bào con đơn bội (n)
      const offs = [[-14, -14], [14, -14], [-14, 14], [14, 14]];
      offs.forEach(([dx, dy]) => {
        ctx.fillStyle = 'rgba(220, 210, 245, 0.55)';
        ctx.strokeStyle = '#5c2d91';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dx, dy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.fillStyle = 'rgba(228, 218, 248, 0.52)';
      ctx.strokeStyle = '#5c2d91';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 2.4;
      if (c.stage === 'm1') {
        // Xếp thành 2 hàng NST kép tương đồng
        for (let i = -1; i <= 1; i++) {
          [-7, 7].forEach((dy) => {
            const x = i * 11;
            ctx.beginPath();
            ctx.moveTo(x - 3, dy - 4);
            ctx.lineTo(x + 3, dy + 4);
            ctx.moveTo(x + 3, dy - 4);
            ctx.lineTo(x - 3, dy + 4);
            ctx.stroke();
          });
        }
      } else {
        // Giảm phân II: xếp 1 hàng / tách đơn
        for (let i = -1; i <= 1; i++) {
          const x = i * 11;
          ctx.beginPath();
          ctx.moveTo(x - 2.5, -10);
          ctx.lineTo(x + 2.5, -2);
          ctx.moveTo(x - 2.5, 10);
          ctx.lineTo(x + 2.5, 2);
          ctx.stroke();
        }
      }
    }

    if (highlight && currentLens >= 40) {
      ctx.fillStyle = '#2d124d';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(c.label, 0, 39);
    }
    ctx.restore();
  }

  function getFermentationStats() {
    const isYogurt = params.fermentType === 'yogurt';
    const optTemp = isYogurt ? 42 : 30;
    const targetH = isYogurt ? 8 : 60;
    const isKilled = params.fermentTemp >= 56;
    const tempEff = isKilled ? 0 : Math.max(0.12, Math.exp(-Math.pow((params.fermentTemp - optTemp) / 14, 2)));
    const progress = Math.min(1, (params.fermentHours / targetH) * tempEff);
    const ph = 6.8 - progress * 2.6;
    return { isYogurt, isKilled, tempEff, progress, ph };
  }

  function drawMicroscopeView() {
    const W = microCanvas.width;
    const H = microCanvas.height;
    const cx = W / 2;
    const cy = H / 2;

    const lightFactor = Number(lightSlider.value) / 100;
    const focusVal = Number(focusSlider.value);
    const exp = EXPERIMENT_DB[currentExpId];
    const ideal = (exp.idealFocus && exp.idealFocus[currentLens]) || 65;
    const blurPx = Math.min(11, Math.abs(focusVal - ideal) * 0.24);

    mCtx.save();
    mCtx.clearRect(0, 0, W, H);

    const bgLum = Math.round(235 * Math.min(1.08, lightFactor));
    const grad = mCtx.createRadialGradient(cx, cy, 20, cx, cy, W * 0.52);
    grad.addColorStop(0, `rgb(${Math.min(255, bgLum)}, ${Math.min(255, bgLum + 6)}, ${Math.min(255, bgLum + 2)})`);
    grad.addColorStop(1, `rgb(${Math.round(bgLum * 0.76)}, ${Math.round(bgLum * 0.8)}, ${Math.round(bgLum * 0.78)})`);
    mCtx.fillStyle = grad;
    mCtx.fillRect(0, 0, W, H);

    if (!isReady()) {
      mCtx.fillStyle = 'rgba(20, 45, 38, 0.58)';
      mCtx.font = 'bold 15px sans-serif';
      mCtx.textAlign = 'center';
      mCtx.fillText('Chưa có tiêu bản trên bàn kính', cx, cy - 8);
      mCtx.font = '12.5px sans-serif';
      mCtx.fillText('Hoàn thành các bước bên trái để soi', cx, cy + 16);
      mCtx.restore();
      return;
    }

    mCtx.filter = blurPx > 0.6 ? `blur(${blurPx.toFixed(1)}px)` : 'none';

    const zoomScale = currentLens === 10 ? 0.62 : currentLens === 40 ? 1.25 : 2.05;
    mCtx.translate(cx, cy);
    mCtx.scale(zoomScale, zoomScale);

    if (currentExpId === 'b9_prokaryote') {
      bacteriaSeeds.forEach((b) => {
        mCtx.save();
        mCtx.translate(b.x, b.y);
        mCtx.rotate(b.angle);
        mCtx.fillStyle = 'rgba(38, 72, 168, 0.85)';
        if (b.type === 'coccus') {
          mCtx.beginPath();
          mCtx.arc(0, 0, 3.2, 0, Math.PI * 2);
          mCtx.fill();
        } else {
          mCtx.beginPath();
          mCtx.roundRect(-b.len / 2, -2.3, b.len, 4.6, 2.3);
          mCtx.fill();
        }
        mCtx.restore();
      });
    } else if (currentExpId === 'b9_eukaryote') {
      const cellW = 92;
      const cellH = 44;
      for (let row = -5; row <= 5; row++) {
        for (let col = -4; col <= 4; col++) {
          const ox = col * cellW + (row % 2 === 0 ? 0 : cellW * 0.5);
          const oy = row * cellH;
          mCtx.fillStyle = 'rgba(182, 212, 240, 0.32)';
          mCtx.strokeStyle = 'rgba(34, 68, 125, 0.82)';
          mCtx.lineWidth = 2.6;
          mCtx.beginPath();
          mCtx.roundRect(ox - cellW / 2 + 2, oy - cellH / 2 + 2, cellW - 4, cellH - 4, 8);
          mCtx.fill();
          mCtx.stroke();

          mCtx.fillStyle = 'rgba(26, 52, 138, 0.88)';
          mCtx.beginPath();
          mCtx.ellipse(ox + ((row * 17 + col * 13) % 18) - 9, oy + ((col * 11) % 8) - 4, 8.5, 6.2, 0.2, 0, Math.PI * 2);
          mCtx.fill();
        }
      }
    } else if (currentExpId === 'b11_plasmolysis' || currentExpId === 'b11_deplasmolysis') {
      const speed = currentExpId === 'b11_plasmolysis' ? 0.004 + params.naclPercent * 0.0014 : 0.009;
      if (currentExpId === 'b11_plasmolysis') {
        params.plasmolysisProgress = Math.min(1, params.plasmolysisProgress + speed);
      } else {
        params.plasmolysisProgress = Math.max(0, params.plasmolysisProgress - speed);
      }

      const cellW = 78;
      const cellH = 58;
      for (let row = -4; row <= 4; row++) {
        for (let col = -4; col <= 4; col++) {
          const ox = col * cellW + (row % 2 === 0 ? 0 : cellW * 0.45);
          const oy = row * cellH;
          mCtx.strokeStyle = 'rgba(55, 72, 62, 0.75)';
          mCtx.lineWidth = 2.4;
          mCtx.fillStyle = 'rgba(232, 238, 234, 0.45)';
          mCtx.beginPath();
          mCtx.roundRect(ox - cellW / 2 + 2, oy - cellH / 2 + 2, cellW - 4, cellH - 4, 10);
          mCtx.fill();
          mCtx.stroke();

          if (row === 0 && col === 0) {
            const gap = (1 - params.plasmolysisProgress) * 7.5 + 1.2;
            mCtx.fillStyle = 'rgba(58, 138, 76, 0.88)';
            mCtx.beginPath();
            mCtx.ellipse(ox, oy - gap - 5, 16, 7.5, 0, 0, Math.PI * 2);
            mCtx.ellipse(ox, oy + gap + 5, 16, 7.5, 0, 0, Math.PI * 2);
            mCtx.fill();
            mCtx.fillStyle = '#1b2b22';
            mCtx.beginPath();
            mCtx.ellipse(ox, oy, 11, Math.max(0.8, gap - 0.5), 0, 0, Math.PI * 2);
            mCtx.fill();
            continue;
          }

          const shrink = 1 - params.plasmolysisProgress * 0.48;
          mCtx.fillStyle = `rgba(142, 48, 128, ${0.58 + params.plasmolysisProgress * 0.28})`;
          mCtx.strokeStyle = 'rgba(98, 24, 92, 0.85)';
          mCtx.lineWidth = 1.6;
          mCtx.beginPath();
          mCtx.roundRect(
            ox - ((cellW - 10) * shrink) / 2,
            oy - ((cellH - 10) * shrink) / 2,
            (cellW - 10) * shrink,
            (cellH - 10) * shrink,
            10 + params.plasmolysisProgress * 12
          );
          mCtx.fill();
          mCtx.stroke();
        }
      }
    } else if (currentExpId === 'b18_mitosis') {
      const cellW = 58;
      const cellH = 54;
      mitosisCells.forEach(({ row, col, stage }) => {
        const ox = col * cellW;
        const oy = row * cellH;
        const highlight = params.mitosisFilter === 'all' || params.mitosisFilter === stage;
        drawMitosisCell(mCtx, ox, oy, cellW, cellH, stage, highlight);
      });
    } else if (currentExpId === 'b18_meiosis') {
      meiosisCells.forEach((c) => {
        const highlight = params.meiosisFilter === 'all' || params.meiosisFilter === c.stage;
        drawMeiosisCell(mCtx, c, highlight);
      });
    } else if (currentExpId === 'b23_fermentation') {
      // Mật độ trực khuẩn Lactobacillus phụ thuộc vào độ thành công của quá trình lên men
      const stats = getFermentationStats();
      const count = Math.max(8, Math.round(12 + stats.progress * 62));
      for (let i = 0; i < count; i++) {
        const b = bacteriaSeeds[i % bacteriaSeeds.length];
        mCtx.save();
        mCtx.translate(b.x, b.y);
        mCtx.rotate(b.angle);
        mCtx.fillStyle = stats.isKilled ? 'rgba(140, 140, 140, 0.45)' : 'rgba(62, 44, 152, 0.86)';
        mCtx.beginPath();
        mCtx.roundRect(-b.len * 0.65, -2.2, b.len * 1.3, 4.4, 2.2);
        mCtx.fill();
        mCtx.restore();
      }
    }

    mCtx.restore();

    mCtx.save();
    mCtx.fillStyle = blurPx < 1.2 ? 'rgba(15, 157, 110, 0.88)' : 'rgba(20, 34, 30, 0.72)';
    mCtx.beginPath();
    mCtx.roundRect(cx - 76, H - 34, 152, 24, 12);
    mCtx.fill();
    mCtx.fillStyle = '#ffffff';
    mCtx.font = 'bold 11.5px sans-serif';
    mCtx.textAlign = 'center';
    mCtx.fillText(blurPx < 1.2 ? `✓ Nét chuẩn (${currentLens}x)` : `Chỉnh ốc nét (${currentLens}x)`, cx, H - 18);
    mCtx.restore();
  }

  /* =========================================================
     VẼ BÀN THÍ NGHIỆM ỐNG NGHIỆM & HŨ LÊN MEN (ĐỢT 2 & ĐỢT 3)
  ========================================================= */
  function drawGlassTube(ctx, x, y, w, h, liquidColor, liquidRatio, title, subtitle) {
    // Chất lỏng bên trong
    const liqH = h * liquidRatio;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 4, y + h - liqH, w - 8, liqH - 4, [4, 4, w / 2 - 4, w / 2 - 4]);
    ctx.fillStyle = liquidColor;
    ctx.fill();

    // Vỏ ống thủy tinh
    ctx.strokeStyle = 'rgba(205, 238, 228, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, [4, 4, w / 2, w / 2]);
    ctx.stroke();

    // Vệt phản chiếu ánh sáng
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 12);
    ctx.lineTo(x + 9, y + h - 22);
    ctx.stroke();

    ctx.fillStyle = '#e7f8f1';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, x + w / 2, y + h + 22);
    ctx.fillStyle = '#97c7b7';
    ctx.font = '11px sans-serif';
    ctx.fillText(subtitle, x + w / 2, y + h + 38);
    ctx.restore();
  }

  function drawBenchView() {
    const W = benchCanvas.width;
    const H = benchCanvas.height;

    bCtx.clearRect(0, 0, W, H);
    const bg = bCtx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#102620');
    bg.addColorStop(1, '#081411');
    bCtx.fillStyle = bg;
    bCtx.fillRect(0, 0, W, H);

    // Mặt bàn thí nghiệm
    bCtx.fillStyle = '#1b382f';
    bCtx.fillRect(0, H - 64, W, 64);
    bCtx.fillStyle = '#2d584b';
    bCtx.fillRect(0, H - 64, W, 3);

    if (!isReady()) {
      bCtx.fillStyle = '#b9dcd0';
      bCtx.font = 'bold 15px sans-serif';
      bCtx.textAlign = 'center';
      bCtx.fillText('Bàn thí nghiệm đang chờ thao tác chuẩn bị', W / 2, H / 2 - 10);
      bCtx.font = '12.5px sans-serif';
      bCtx.fillStyle = '#7ea99a';
      bCtx.fillText('Hãy hoàn thành tuần tự các bước bên cột trái', W / 2, H / 2 + 16);
      benchLiveMetrics.innerHTML = '';
      return;
    }

    if (currentExpId === 'b15_amylase') {
      const act = calcEnzymeActivity(params.amylaseTemp, 37, params.amylasePh, 7.0);
      params.amylaseProgress = Math.min(act, params.amylaseProgress + 0.008);

      // Pha màu từ xanh tím đậm (34, 24, 118) -> vàng nhạt Iodine (218, 178, 72)
      const p = params.amylaseProgress;
      const r = Math.round(34 + p * 184);
      const g = Math.round(24 + p * 154);
      const b = Math.round(118 - p * 46);

      drawGlassTube(bCtx, 95, 58, 76, 188, 'rgba(34, 24, 118, 0.92)', 0.68, 'Ống 1 · Đối chứng', 'Tinh bột + Nước + Iodine');
      drawGlassTube(
        bCtx,
        285,
        58,
        76,
        188,
        `rgba(${r}, ${g}, ${b}, 0.9)`,
        0.68,
        'Ống 2 · Có Amylase',
        p > 0.65 ? 'Đã thủy phân tinh bột' : act === 0 ? 'Enzyme bị biến tính!' : 'Thủy phân chậm/yếu'
      );

      benchLiveMetrics.innerHTML = `
        <div class="metric-card"><small>Nhiệt độ / pH</small><strong>${params.amylaseTemp}°C · pH ${params.amylasePh.toFixed(1)}</strong></div>
        <div class="metric-card"><small>Hoạt tính Amylase</small><strong>${Math.round(act * 100)}%</strong></div>
        <div class="metric-card"><small>Màu thuốc thử Iodine</small><strong>${p > 0.65 ? 'Vàng nhạt (Hết TB)' : 'Xanh tím (Còn TB)'}</strong></div>`;
    } else if (currentExpId === 'b15_catalase') {
      const h2o2Factor = params.h2o2Percent / 3;
      const tubes = [
        { x: 46, title: '1. Khoai sống', sub: '~25°C (Mạnh)', rate: 1.0 * h2o2Factor, potCol: '#e8d08e' },
        { x: 192, title: '2. Luộc chín', sub: '100°C (Biến tính)', rate: 0, potCol: '#c7aa58' },
        { x: 338, title: '3. Ngăn đá', sub: '0°C (Rất yếu)', rate: 0.16 * h2o2Factor, potCol: '#d5e4e8' }
      ];

      tubes.forEach((t) => {
        drawGlassTube(bCtx, t.x, 58, 76, 188, 'rgba(182, 232, 248, 0.36)', 0.56, t.title, t.sub);

        // Lát khoai tây ở đáy ống
        bCtx.fillStyle = t.potCol;
        bCtx.beginPath();
        bCtx.roundRect(t.x + 14, 212, 48, 22, 6);
        bCtx.fill();

        // Lớp bọt trắng & bong bóng khí O2 bay lên
        if (t.rate > 0) {
          const foamH = Math.min(46, 10 + t.rate * 26);
          bCtx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          bCtx.beginPath();
          bCtx.roundRect(t.x + 6, 138 - foamH * 0.5, 64, foamH, 10);
          bCtx.fill();

          const bubbleCount = Math.round(t.rate * 24);
          for (let i = 0; i < bubbleCount; i++) {
            const bs = bubbleSeeds[i % bubbleSeeds.length];
            const yProg = (bs.phase + animTime * bs.speed * Math.max(0.4, t.rate)) % 1;
            const bx = t.x + 38 + bs.offsetX * 0.85;
            const by = 212 - yProg * 115;
            bCtx.fillStyle = 'rgba(255, 255, 255, 0.82)';
            bCtx.beginPath();
            bCtx.arc(bx, by, bs.radius, 0, Math.PI * 2);
            bCtx.fill();
          }
        }
      });

      benchLiveMetrics.innerHTML = `
        <div class="metric-card"><small>Mẫu 1 (Sống 25°C)</small><strong>Sủi O₂ rất mạnh</strong></div>
        <div class="metric-card"><small>Mẫu 2 (Luộc 100°C)</small><strong>0% (Biến tính)</strong></div>
        <div class="metric-card"><small>Mẫu 3 (Lạnh 0°C)</small><strong>Sủi bọt rất ít</strong></div>`;
    } else if (currentExpId === 'b15_protease') {
      const act = calcEnzymeActivity(params.proteaseTemp, 48, params.proteasePh, 6.0);
      params.proteaseProgress = Math.min(act, params.proteaseProgress + 0.007);
      const p = params.proteaseProgress;

      drawGlassTube(bCtx, 95, 58, 76, 188, 'rgba(186, 226, 240, 0.35)', 0.65, 'Ống 1 · Nước cất', 'Khối protein nguyên vẹn');
      drawGlassTube(
        bCtx,
        285,
        58,
        76,
        188,
        `rgba(245, 206, 86, ${0.42 + p * 0.36})`,
        0.65,
        'Ống 2 · Nước ép dứa',
        p > 0.55 ? 'Protein mềm rã, phân giải mạnh' : act === 0 ? 'Bromelain bị biến tính!' : 'Phân giải chậm'
      );

      // Khối lòng trắng trứng ở Ống 1 (nguyên vẹn)
      bCtx.fillStyle = '#f8fafc';
      bCtx.beginPath();
      bCtx.roundRect(113, 198, 40, 32, 4);
      bCtx.fill();

      // Khối lòng trắng trứng ở Ống 2 (thu nhỏ & bo tròn dần theo tiến độ phân giải)
      const s = 1 - p * 0.58;
      const w2 = 40 * s;
      const h2 = 32 * s;
      bCtx.fillStyle = 'rgba(255, 252, 236, 0.9)';
      bCtx.beginPath();
      bCtx.roundRect(323 - w2 / 2, 230 - h2, w2, h2, 4 + p * 12);
      bCtx.fill();

      benchLiveMetrics.innerHTML = `
        <div class="metric-card"><small>Nhiệt độ / pH</small><strong>${params.proteaseTemp}°C · pH ${params.proteasePh.toFixed(1)}</strong></div>
        <div class="metric-card"><small>Hoạt tính Bromelain</small><strong>${Math.round(act * 100)}%</strong></div>
        <div class="metric-card"><small>Mức phân giải Protein</small><strong>${Math.round(p * 100)}%</strong></div>`;
    } else if (currentExpId === 'b23_fermentation') {
      const stats = getFermentationStats();

      // Vẽ hũ thủy tinh ủ lên men ở chính giữa
      const jx = 148;
      const jy = 56;
      const jw = 164;
      const jh = 192;

      // Nắp hũ
      bCtx.fillStyle = '#335c50';
      bCtx.beginPath();
      bCtx.roundRect(jx + 16, jy - 16, jw - 32, 20, 6);
      bCtx.fill();

      if (stats.isYogurt) {
        // Sữa tươi lỏng -> sữa chua đông mịn màu trắng ngà
        const col = stats.isKilled ? 'rgba(218, 212, 192, 0.72)' : `rgba(250, 248, 238, ${0.72 + stats.progress * 0.26})`;
        bCtx.fillStyle = col;
        bCtx.beginPath();
        bCtx.roundRect(jx + 6, jy + 36, jw - 12, jh - 42, 14);
        bCtx.fill();

        // Chữ trạng thái bên trong hũ
        bCtx.fillStyle = '#24453a';
        bCtx.font = 'bold 13px sans-serif';
        bCtx.textAlign = 'center';
        bCtx.fillText(
          stats.isKilled ? 'Men chết (>55°C)' : stats.progress > 0.7 ? 'Đông tụ mịn đạt chuẩn' : 'Đang lên men lactic…',
          jx + jw / 2,
          jy + 122
        );
      } else {
        // Dưa cải: xanh lá -> vàng giòn
        const r = Math.round(74 + stats.progress * 145);
        const g = Math.round(148 + stats.progress * 42);
        const b = Math.round(62 - stats.progress * 24);
        bCtx.fillStyle = 'rgba(235, 224, 152, 0.35)';
        bCtx.beginPath();
        bCtx.roundRect(jx + 6, jy + 34, jw - 12, jh - 40, 14);
        bCtx.fill();

        // Các lá rau cải xếp trong hũ
        for (let i = 0; i < 9; i++) {
          bCtx.fillStyle = stats.isKilled ? '#6e7054' : `rgb(${r}, ${g}, ${b})`;
          bCtx.beginPath();
          bCtx.roundRect(jx + 18 + (i % 3) * 44, jy + 62 + Math.floor(i / 3) * 38, 38, 28, 8);
          bCtx.fill();
        }
      }

      // Viền hũ thủy tinh
      bCtx.strokeStyle = 'rgba(205, 238, 228, 0.8)';
      bCtx.lineWidth = 3.5;
      bCtx.beginPath();
      bCtx.roundRect(jx, jy, jw, jh, 20);
      bCtx.stroke();

      bCtx.fillStyle = '#e7f8f1';
      bCtx.font = 'bold 12.5px sans-serif';
      bCtx.textAlign = 'center';
      bCtx.fillText(
        stats.isYogurt ? 'Hũ ủ Sữa chua (Lactobacillus)' : 'Hũ muối Dưa cải (Kị khí)',
        W / 2,
        H - 36
      );

      benchLiveMetrics.innerHTML = `
        <div class="metric-card"><small>Độ pH dịch ủ</small><strong>pH ${stats.ph.toFixed(1)}</strong></div>
        <div class="metric-card"><small>Tiến độ lên men</small><strong>${stats.isKilled ? 'Thất bại' : `${Math.round(stats.progress * 100)}%`}</strong></div>
        <div class="metric-card"><small>Nhiệt độ / Thời gian</small><strong>${params.fermentTemp}°C · ${params.fermentHours}h</strong></div>`;
    }
  }

  function loop() {
    animTime += 0.016;
    const exp = EXPERIMENT_DB[currentExpId];
    if (!(exp.has3D && hybridSubView === '3d')) {
      const showScope = exp.mode === 'microscope' || (exp.mode === 'hybrid' && hybridSubView === 'microscope');
      if (showScope) drawMicroscopeView();
      else drawBenchView();
    }
    rafId = requestAnimationFrame(loop);
  }

  /* ================= SỰ KIỆN UI ================= */
  phaseTabs.querySelectorAll('.phase-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPhase = Number(btn.dataset.phase);
      const firstInPhase = Object.values(EXPERIMENT_DB).find((e) => e.phase === targetPhase);
      if (firstInPhase) selectExperiment(firstInPhase.id);
    });
  });

  btnViewBench.addEventListener('click', () => {
    const exp = EXPERIMENT_DB[currentExpId];
    hybridSubView = exp.has3D ? 'microscope' : 'bench';
    updateRightViewVisibility();
  });

 btnViewMicroscope.addEventListener('click', () => {
    const exp = EXPERIMENT_DB[currentExpId];
    hybridSubView = exp.has3D ? '3d' : 'microscope';
    updateRightViewVisibility();
    if (!exp.has3D && isReady()) {
      scopeStatusBadge.textContent = `Đang soi vi khuẩn Lactic · Vật kính ${currentLens}x`;
    }
  });

  lensBtns.querySelectorAll('.lens-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentLens = Number(btn.dataset.lens);
      lensBtns.querySelectorAll('.lens-btn').forEach((b) => b.classList.toggle('active', b === btn));
      if (isReady()) scopeStatusBadge.textContent = `Đang soi tiêu bản · Vật kính ${currentLens}x`;
    });
  });

  focusSlider.addEventListener('input', () => {
    focusLabel.textContent = `${focusSlider.value}%`;
  });

  lightSlider.addEventListener('input', () => {
    lightLabel.textContent = `${lightSlider.value}%`;
  });

  btnResetCurrentExp.addEventListener('click', () => selectExperiment(currentExpId));

  btnSaveReport.addEventListener('click', () => {
    const exp = EXPERIMENT_DB[currentExpId];
    const nowStr = new Date().toLocaleTimeString('vi-VN');
    const existing = completedReports.find((r) => r.id === exp.id);
    if (!existing) {
      completedReports.push({
        id: exp.id,
        phase: exp.phase,
        title: exp.title,
        time: nowStr,
        summary: exp.summary
      });
    } else {
      existing.time = nowStr;
    }
    saveReportsToStorage();
    if (onReportSaved) onReportSaved(exp.title);
  });

  selectExperiment('b9_prokaryote');

  return {
    open(targetExpId) {
      if (targetExpId && EXPERIMENT_DB[targetExpId]) {
        selectExperiment(targetExpId);
      }
      modal.classList.remove('hidden');
      if (!rafId) loop();
    },
     close() {
      cancelStepExecution();
      modal.classList.add('hidden');
      division3D.stop();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    isOpen() {
      return !modal.classList.contains('hidden');
    }
  };
}