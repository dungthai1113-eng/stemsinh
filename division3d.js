import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* =====================================================================
   MÔ HÌNH 3D TƯƠNG TÁC XOAY 360°: NGUYÊN PHÂN & GIẢM PHÂN
   - Hỗ trợ: Kéo xoay 360°, lăn chuột zoom, Tự chạy qua các kì, Tự xoay
   - Minh họa rõ: Màng tế bào, Trung thể, Thoi phân bào, Tâm động,
     NST kép/đơn (2n = 4), Trao đổi chéo (Kì đầu I) và tách tế bào con
===================================================================== */

export const DIVISION_STAGES = {
  mitosis: [
    {
      id: 'prophase',
      short: 'Kì đầu',
      title: 'Nguyên phân · Kì đầu (Prophase)',
      ploidy: '2n = 4 NST kép',
      desc: 'Các NST kép co xoắn dần, màng nhân tiêu biến; hai trung thể di chuyển về hai cực và hình thành thoi phân bào.'
    },
    {
      id: 'metaphase',
      short: 'Kì giữa',
      title: 'Nguyên phân · Kì giữa (Metaphase)',
      ploidy: '2n = 4 NST kép (1 hàng)',
      desc: 'NST kép đóng xoắn cực đại, xếp thành 1 hàng ngang trên mặt phẳng xích đạo; dây tơ phân bào gắn vào hai phía tâm động.'
    },
    {
      id: 'anaphase',
      short: 'Kì sau',
      title: 'Nguyên phân · Kì sau (Anaphase)',
      ploidy: '4n = 8 NST đơn',
      desc: 'Mỗi NST kép tách nhau tại tâm động thành 2 NST đơn hình chữ V, trượt dọc theo thoi phân bào về 2 cực đối diện.'
    },
    {
      id: 'telophase',
      short: 'Kì cuối',
      title: 'Nguyên phân · Kì cuối (Telophase)',
      ploidy: '2 tế bào con (2n = 4)',
      desc: 'NST giãn xoắn, hình thành 2 màng nhân mới; vách ngăn/eo thắt chia tế bào chất thành 2 tế bào con giống hệt nhau.'
    }
  ],
  meiosis: [
    {
      id: 'm1_prophase',
      short: 'Kì đầu I',
      title: 'Giảm phân I · Kì đầu I (Tiếp hợp & Trao đổi chéo)',
      ploidy: '2n = 4 NST kép (2 cặp)',
      desc: 'Các cặp NST kép tương đồng áp sát bắt đôi (tiếp hợp) và có thể trao đổi chéo các đoạn chromatid (màu đan xen ở đầu mút).'
    },
    {
      id: 'm1_metaphase',
      short: 'Kì giữa I',
      title: 'Giảm phân I · Kì giữa I (Xếp 2 hàng)',
      ploidy: '2n = 4 NST kép (2 hàng)',
      desc: 'Các cặp NST kép tương đồng xếp thành 2 hàng song song trên mặt phẳng xích đạo; mỗi NST kép chỉ gắn tơ vào 1 cực.'
    },
    {
      id: 'm1_anaphase',
      short: 'Kì sau I',
      title: 'Giảm phân I · Kì sau I (Phân li NST kép)',
      ploidy: 'Mỗi cực: n = 2 NST kép',
      desc: 'Hai NST kép trong từng cặp tương đồng tách nhau ra (không tách tâm động), di chuyển độc lập về 2 cực tế bào.'
    },
    {
      id: 'm2_metaphase',
      short: 'Kì giữa II',
      title: 'Giảm phân II · Kì giữa II (2 tế bào · 1 hàng)',
      ploidy: '2 TB × (n = 2 NST kép)',
      desc: 'Ở cả 2 tế bào con sau Giảm phân I, các NST kép (n) xếp thành 1 hàng trên mặt phẳng xích đạo của mỗi tế bào.'
    },
    {
      id: 'm2_anaphase',
      short: 'Kì sau II',
      title: 'Giảm phân II · Kì sau II (Tách chromatid)',
      ploidy: '2 TB × (2n NST đơn)',
      desc: 'Các NST kép tách tại tâm động thành các NST đơn, phân li đồng đều về hai cực ở từng tế bào.'
    },
    {
      id: 'tetrad',
      short: 'Bộ 4 TB (n)',
      title: 'Kết quả Giảm phân · Bộ tứ tế bào con đơn bội',
      ploidy: '4 tế bào con (n = 2)',
      desc: 'Từ 1 tế bào mẹ lưỡng bội (2n = 4) tạo thành 4 tế bào con đơn bội (n = 2) có tổ hợp NST đa dạng do trao đổi chéo & phân li độc lập.'
    }
  ]
};

export function createDivision3DViewer() {
  const wrap = document.getElementById('division3DCanvasWrap');
  const stagePills = document.getElementById('div3DStagePills');
  const btnPlay = document.getElementById('btnDiv3DPlay');
  const btnRotate = document.getElementById('btnDiv3DRotate');
  const titleEl = document.getElementById('div3DStageTitle');
  const ploidyEl = document.getElementById('div3DPloidyBadge');
  const descEl = document.getElementById('div3DStageDesc');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071310);

  const camera = new THREE.PerspectiveCamera(42, 460 / 310, 0.1, 60);
  camera.position.set(0, 1.8, 6.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(460, 310);
  wrap.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 11.5;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.4;

  // Hệ thống ánh sáng nổi khối NST 3D
  scene.add(new THREE.HemisphereLight(0xdffcf2, 0x102820, 1.05));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x48e0a8, 0.8);
  rimLight.position.set(-5, -3, -4);
  scene.add(rimLight);

  const stageRoot = new THREE.Group();
  scene.add(stageRoot);

  // Bộ vật liệu dùng chung (không rò rỉ bộ nhớ khi đổi kì)
  const mats = {
    membrane: new THREE.MeshPhysicalMaterial({
      color: 0x5be8ba,
      transparent: true,
      opacity: 0.17,
      roughness: 0.15,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    nuclearMembrane: new THREE.MeshPhysicalMaterial({
      color: 0x99f6e4,
      transparent: true,
      opacity: 0.22,
      roughness: 0.2,
      depthWrite: false,
      wireframe: true
    }),
    centrosome: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, emissive: 0x5c4700 }),
    centromere: new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.25, emissive: 0x6b5300 }),
    spindle: new THREE.LineBasicMaterial({ color: 0x7ef2c8, transparent: true, opacity: 0.42 }),
    equator: new THREE.LineBasicMaterial({ color: 0x48e0a8, transparent: true, opacity: 0.25 }),
    cellPlate: new THREE.MeshStandardMaterial({ color: 0x34d399, transparent: true, opacity: 0.55, roughness: 0.35 }),
    chrRose: new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35, metalness: 0.08 }),
    chrBlue: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.08 }),
    chrAmber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.08 }),
    chrViolet: new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.35, metalness: 0.08 })
  };

  let currentMode = 'mitosis';
  let currentStageIdx = 0;
  let isPlaying = false;
  let isRunning = false;
  let rafId = null;
  let elapsed = 0;
  let stageTimer = 0;
  let animObjects = [];

  /* ================= CÁC HÀM DỰNG HÌNH KHỐI SINH HỌC 3D ================= */

  function clearStage() {
    while (stageRoot.children.length > 0) {
      const obj = stageRoot.children[0];
      stageRoot.remove(obj);
      obj.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
      });
    }
    animObjects = [];
  }

  // Tạo NST kép hình chữ X (có tùy chọn tipMat để minh họa trao đổi chéo)
  function createDuplicatedChromosome(mainMat, len = 0.58, tipMat = null) {
    const group = new THREE.Group();
    const radius = 0.068;
    const armLen = len * 0.52;

    const centromere = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 14), mats.centromere);
    group.add(centromere);

    const arms = [
      { sx: -1, sy: 1, useTip: false },
      { sx: 1, sy: 1, useTip: false },
      { sx: -1, sy: -1, useTip: false },
      { sx: 1, sy: -1, useTip: Boolean(tipMat) }
    ];

    arms.forEach(({ sx, sy, useTip }) => {
      const mat = useTip ? tipMat : mainMat;
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(radius, armLen, 6, 12), mat);
      arm.position.set(sx * 0.095, sy * (armLen * 0.5 + 0.03), 0);
      arm.rotation.z = -sx * sy * 0.28;
      group.add(arm);
    });

    return group;
  }

  // Tạo NST đơn hình chữ V (tâm động hướng về cực khi trượt ở Kì sau)
  function createSingleChromatid(mainMat, len = 0.52, pointDirX = 1, tipMat = null) {
    const group = new THREE.Group();
    const radius = 0.064;
    const armLen = len * 0.54;

    const centromere = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), mats.centromere);
    group.add(centromere);

    [-1, 1].forEach((sy) => {
      const useTip = sy === -1 && Boolean(tipMat);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(radius, armLen, 6, 12), useTip ? tipMat : mainMat);
      // Cánh kéo lùi về phía ngược cực để tạo chữ V rõ nét
      arm.position.set(-pointDirX * 0.14, sy * 0.16, 0);
      arm.rotation.z = pointDirX * sy * 0.72;
      group.add(arm);
    });

    return group;
  }

  // Tạo trung thể (cặp trung tử vuông góc)
  function createCentrosome(pos) {
    const g = new THREE.Group();
    g.position.copy(pos);
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 10), mats.centrosome);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 10), mats.centrosome);
    c2.rotation.z = Math.PI / 2;
    g.add(c1, c2);
    return g;
  }

  // Vẽ dây tơ vô sắc cong từ cực đến điểm đích
  function addSpindleArc(parent, fromVec, toVec, bendY = 0, bendZ = 0) {
    const mid = new THREE.Vector3().addVectors(fromVec, toVec).multiplyScalar(0.5);
    mid.y += bendY;
    mid.z += bendZ;
    const curve = new THREE.QuadraticBezierCurve3(fromVec.clone(), mid, toVec.clone());
    const pts = curve.getPoints(18);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(geo, mats.spindle);
    parent.add(line);
    return line;
  }

  function addCellSphere(parent, pos, radius, scaleX = 1, scaleY = 1, scaleZ = 1) {
    const cell = new THREE.Mesh(new THREE.SphereGeometry(radius, 36, 28), mats.membrane);
    cell.position.copy(pos);
    cell.scale.set(scaleX, scaleY, scaleZ);
    parent.add(cell);
    return cell;
  }

  /* ================= DỰNG TỪNG KÌ CỦA NGUYÊN PHÂN & GIẢM PHÂN ================= */

  function buildStageScene() {
    clearStage();
    const list = DIVISION_STAGES[currentMode];
    const stage = list[currentStageIdx] || list[0];

    titleEl.textContent = stage.title;
    ploidyEl.textContent = stage.ploidy;
    descEl.textContent = stage.desc;

    const palette = [mats.chrRose, mats.chrBlue, mats.chrAmber, mats.chrViolet];

    if (stage.id === 'prophase') {
      addCellSphere(stageRoot, new THREE.Vector3(0, 0, 0), 2.15);
      // Màng nhân đang tiêu biến (lưới đứt)
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 12), mats.nuclearMembrane);
      stageRoot.add(nuc);

      const p1 = new THREE.Vector3(-1.65, 0.55, 0);
      const p2 = new THREE.Vector3(1.65, -0.55, 0);
      stageRoot.add(createCentrosome(p1), createCentrosome(p2));

      // 4 NST kép đóng xoắn phân bố trong nhân
      const coords = [
        [-0.45, 0.42, 0.25],
        [0.48, 0.35, -0.2],
        [-0.38, -0.45, -0.28],
        [0.42, -0.38, 0.3]
      ];
      coords.forEach(([x, y, z], i) => {
        const chr = createDuplicatedChromosome(palette[i], i < 2 ? 0.62 : 0.48);
        chr.position.set(x, y, z);
        chr.rotation.set(i * 0.7, i * 0.9, i * 0.5);
        stageRoot.add(chr);
        animObjects.push({ obj: chr, type: 'float', base: chr.position.clone(), seed: i * 1.4 });
      });
    } else if (stage.id === 'metaphase') {
      addCellSphere(stageRoot, new THREE.Vector3(0, 0, 0), 2.15, 1.12, 1, 1);
      const pL = new THREE.Vector3(-1.95, 0, 0);
      const pR = new THREE.Vector3(1.95, 0, 0);
      stageRoot.add(createCentrosome(pL), createCentrosome(pR));

      // Vòng mặt phẳng xích đạo mờ
      const eqPts = [];
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        eqPts.push(new THREE.Vector3(0, Math.cos(a) * 1.65, Math.sin(a) * 1.65));
      }
      stageRoot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(eqPts), mats.equator));

      // 4 NST kép xếp 1 hàng thẳng trên mặt phẳng xích đạo (x = 0)
      const ys = [1.05, 0.35, -0.35, -1.05];
      ys.forEach((y, i) => {
        const z = i % 2 === 0 ? 0.22 : -0.22;
        const pos = new THREE.Vector3(0, y, z);
        const chr = createDuplicatedChromosome(palette[i], i < 2 ? 0.58 : 0.45);
        chr.position.copy(pos);
        chr.rotation.z = Math.PI / 2; // 2 chromatid hướng về 2 cực trái/phải
        stageRoot.add(chr);
        addSpindleArc(stageRoot, pL, pos, y * 0.15, z * 0.2);
        addSpindleArc(stageRoot, pR, pos, y * 0.15, z * 0.2);
        animObjects.push({ obj: chr, type: 'vibrate', base: pos.clone(), seed: i * 1.7 });
      });
    } else if (stage.id === 'anaphase') {
      addCellSphere(stageRoot, new THREE.Vector3(0, 0, 0), 2.15, 1.32, 0.94, 0.94);
      const pL = new THREE.Vector3(-2.35, 0, 0);
      const pR = new THREE.Vector3(2.35, 0, 0);
      stageRoot.add(createCentrosome(pL), createCentrosome(pR));

      const ys = [0.95, 0.32, -0.32, -0.95];
      ys.forEach((y, i) => {
        const z = i % 2 === 0 ? 0.2 : -0.2;
        const leftChr = createSingleChromatid(palette[i], i < 2 ? 0.5 : 0.4, -1);
        const rightChr = createSingleChromatid(palette[i], i < 2 ? 0.5 : 0.4, 1);

        leftChr.position.set(-1.1, y, z);
        rightChr.position.set(1.1, y, z);
        stageRoot.add(leftChr, rightChr);

        addSpindleArc(stageRoot, pL, leftChr.position, y * 0.1, z * 0.15);
        addSpindleArc(stageRoot, pR, rightChr.position, y * 0.1, z * 0.15);

        animObjects.push({ obj: leftChr, type: 'pull', dir: -1, y, z, seed: i });
        animObjects.push({ obj: rightChr, type: 'pull', dir: 1, y, z, seed: i });
      });
    } else if (stage.id === 'telophase') {
      // 2 tế bào con đang tách nhau + vách ngăn ở giữa
      addCellSphere(stageRoot, new THREE.Vector3(-1.35, 0, 0), 1.55);
      addCellSphere(stageRoot, new THREE.Vector3(1.35, 0, 0), 1.55);

      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 28), mats.cellPlate);
      plate.rotation.z = Math.PI / 2;
      stageRoot.add(plate);

      [-1.35, 1.35].forEach((cx) => {
        const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.92, 16, 12), mats.nuclearMembrane);
        nuc.position.set(cx, 0, 0);
        stageRoot.add(nuc);

        palette.forEach((mat, i) => {
          const chr = createSingleChromatid(mat, i < 2 ? 0.42 : 0.34, cx < 0 ? -1 : 1);
          const a = (i / 4) * Math.PI * 2;
          chr.position.set(cx + Math.cos(a) * 0.28, Math.sin(a) * 0.35, (i % 2 ? 1 : -1) * 0.2);
          chr.rotation.set(i, i * 0.6, 0.4);
          stageRoot.add(chr);
          animObjects.push({ obj: chr, type: 'float', base: chr.position.clone(), seed: i + cx });
        });
      });
    } else if (stage.id === 'm1_prophase') {
      // Giảm phân I - Kì đầu I: 2 cặp NST kép tương đồng tiếp hợp & trao đổi chéo
      addCellSphere(stageRoot, new THREE.Vector3(0, 0, 0), 2.15);
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(1.32, 16, 12), mats.nuclearMembrane);
      stageRoot.add(nuc);
      stageRoot.add(
        createCentrosome(new THREE.Vector3(-1.7, 0.5, 0)),
        createCentrosome(new THREE.Vector3(1.7, -0.5, 0))
      );

      // Cặp lớn: Hồng (mẹ) tiếp hợp & trao đổi đoạn với Xanh (bố)
      const pair1A = createDuplicatedChromosome(mats.chrRose, 0.68, mats.chrBlue);
      const pair1B = createDuplicatedChromosome(mats.chrBlue, 0.68, mats.chrRose);
      pair1A.position.set(-0.26, 0.48, 0.12);
      pair1B.position.set(0.26, 0.48, 0.12);
      pair1A.rotation.z = -0.18;
      pair1B.rotation.z = 0.18;

      // Cặp nhỏ: Vàng tiếp hợp & trao đổi đoạn với Tím
      const pair2A = createDuplicatedChromosome(mats.chrAmber, 0.5, mats.chrViolet);
      const pair2B = createDuplicatedChromosome(mats.chrViolet, 0.5, mats.chrAmber);
      pair2A.position.set(-0.24, -0.52, -0.14);
      pair2B.position.set(0.24, -0.52, -0.14);
      pair2A.rotation.z = -0.16;
      pair2B.rotation.z = 0.16;

      [pair1A, pair1B, pair2A, pair2B].forEach((chr, i) => {
        stageRoot.add(chr);
        animObjects.push({ obj: chr, type: 'float', base: chr.position.clone(), seed: i * 1.2 });
      });
    } else if (stage.id === 'm1_metaphase') {
      // Giảm phân I - Kì giữa I: Xếp 2 HÀNG song song trên mặt phẳng xích đạo
      addCellSphere(stageRoot, new THREE.Vector3(0, 0, 0), 2.18, 1.15, 1, 1);
      const pL = new THREE.Vector3(-2.05, 0, 0);
      const pR = new THREE.Vector3(2.05, 0, 0);
      stageRoot.add(createCentrosome(pL), createCentrosome(pR));

      const pairs = [
        { y: 0.68, z: 0.15, len: 0.62, leftMat: mats.chrRose, rightMat: mats.chrBlue },
        { y: -0.68, z: -0.15, len: 0.48, leftMat: mats.chrAmber, rightMat: mats.chrViolet }
      ];

      pairs.forEach((p, idx) => {
        const cL = createDuplicatedChromosome(p.leftMat, p.len, p.rightMat);
        const cR = createDuplicatedChromosome(p.rightMat, p.len, p.leftMat);
        cL.position.set(-0.42, p.y, p.z);
        cR.position.set(0.42, p.y, p.z);
        cL.rotation.z = Math.PI / 2;
        cR.rotation.z = Math.PI / 2;
        stageRoot.add(cL, cR);

        addSpindleArc(stageRoot, pL, cL.position, p.y * 0.15, p.z * 0.2);
        addSpindleArc(stageRoot, pR, cR.position, p.y * 0.15, p.z * 0.2);

        animObjects.push({ obj: cL, type: 'vibrate', base: cL.position.clone(), seed: idx * 2 });
        animObjects.push({ obj: cR, type: 'vibrate', base: cR.position.clone(), seed: idx * 2 + 1 });
      });
    } else if (stage.id === 'm1_anaphase') {
      // Giảm phân I - Kì sau I: NST KÉP phân li về 2 cực (KHÔNG tách tâm động)
      addCellSphere(stageRoot, new THREE.Vector3(0, 0, 0), 2.18, 1.34, 0.94, 0.94);
      const pL = new THREE.Vector3(-2.4, 0, 0);
      const pR = new THREE.Vector3(2.4, 0, 0);
      stageRoot.add(createCentrosome(pL), createCentrosome(pR));

      const pairs = [
        { y: 0.62, z: 0.15, len: 0.58, leftMat: mats.chrRose, rightMat: mats.chrBlue },
        { y: -0.62, z: -0.15, len: 0.46, leftMat: mats.chrAmber, rightMat: mats.chrViolet }
      ];

      pairs.forEach((p, i) => {
        const cL = createDuplicatedChromosome(p.leftMat, p.len, p.rightMat);
        const cR = createDuplicatedChromosome(p.rightMat, p.len, p.leftMat);
        cL.position.set(-1.15, p.y, p.z);
        cR.position.set(1.15, p.y, p.z);
        cL.rotation.z = Math.PI / 2;
        cR.rotation.z = Math.PI / 2;
        stageRoot.add(cL, cR);

        addSpindleArc(stageRoot, pL, cL.position, p.y * 0.1, p.z * 0.1);
        addSpindleArc(stageRoot, pR, cR.position, p.y * 0.1, p.z * 0.1);

        animObjects.push({ obj: cL, type: 'pull', dir: -1, y: p.y, z: p.z, seed: i });
        animObjects.push({ obj: cR, type: 'pull', dir: 1, y: p.y, z: p.z, seed: i });
      });
    } else if (stage.id === 'm2_metaphase') {
      // Giảm phân II - Kì giữa II: 2 tế bào con, mỗi TB có n = 2 NST kép xếp 1 hàng
      const cells = [
        { cx: -1.65, chrs: [[mats.chrRose, mats.chrBlue, 0.52], [mats.chrAmber, mats.chrViolet, 0.4]] },
        { cx: 1.65, chrs: [[mats.chrBlue, mats.chrRose, 0.52], [mats.chrViolet, mats.chrAmber, 0.4]] }
      ];

      cells.forEach((cell, cIdx) => {
        addCellSphere(stageRoot, new THREE.Vector3(cell.cx, 0, 0), 1.42);
        const pTop = new THREE.Vector3(cell.cx, 1.2, 0);
        const pBot = new THREE.Vector3(cell.cx, -1.2, 0);
        stageRoot.add(createCentrosome(pTop), createCentrosome(pBot));

        cell.chrs.forEach(([mMain, mTip, len], i) => {
          const x = cell.cx + (i === 0 ? -0.38 : 0.38);
          const pos = new THREE.Vector3(x, 0, i === 0 ? 0.1 : -0.1);
          const chr = createDuplicatedChromosome(mMain, len, mTip);
          chr.position.copy(pos);
          stageRoot.add(chr);
          addSpindleArc(stageRoot, pTop, pos, 0, 0.15);
          addSpindleArc(stageRoot, pBot, pos, 0, -0.15);
          animObjects.push({ obj: chr, type: 'vibrate', base: pos.clone(), seed: cIdx * 3 + i });
        });
      });
    } else if (stage.id === 'm2_anaphase') {
      // Giảm phân II - Kì sau II: Tách thành NST đơn ở cả 2 tế bào (kéo lên/xuống)
      const cells = [
        { cx: -1.65, chrs: [[mats.chrRose, mats.chrBlue, 0.44], [mats.chrAmber, mats.chrViolet, 0.36]] },
        { cx: 1.65, chrs: [[mats.chrBlue, mats.chrRose, 0.44], [mats.chrViolet, mats.chrAmber, 0.36]] }
      ];

      cells.forEach((cell, cIdx) => {
        addCellSphere(stageRoot, new THREE.Vector3(cell.cx, 0, 0), 1.42, 0.95, 1.24, 0.95);
        const pTop = new THREE.Vector3(cell.cx, 1.5, 0);
        const pBot = new THREE.Vector3(cell.cx, -1.5, 0);
        stageRoot.add(createCentrosome(pTop), createCentrosome(pBot));

        cell.chrs.forEach(([mMain, mTip, len], i) => {
          const x = cell.cx + (i === 0 ? -0.36 : 0.36);
          const topChr = createSingleChromatid(mMain, len, 1, null);
          const botChr = createSingleChromatid(mMain, len, -1, mTip);
          topChr.rotation.z = Math.PI / 2;
          botChr.rotation.z = Math.PI / 2;
          topChr.position.set(x, 0.72, 0);
          botChr.position.set(x, -0.72, 0);
          stageRoot.add(topChr, botChr);

          addSpindleArc(stageRoot, pTop, topChr.position, 0, 0.12);
          addSpindleArc(stageRoot, pBot, botChr.position, 0, -0.12);

          animObjects.push({ obj: topChr, type: 'pullY', dir: 1, x, seed: cIdx + i });
          animObjects.push({ obj: botChr, type: 'pullY', dir: -1, x, seed: cIdx + i });
        });
      });
    } else if (stage.id === 'tetrad') {
      // Bộ 4 tế bào con đơn bội (n = 2) với tổ hợp khác nhau
      const quads = [
        { pos: new THREE.Vector3(-1.35, 1.05, 0), chrs: [[mats.chrRose, null], [mats.chrAmber, null]] },
        { pos: new THREE.Vector3(1.35, 1.05, 0), chrs: [[mats.chrBlue, null], [mats.chrViolet, null]] },
        { pos: new THREE.Vector3(-1.35, -1.05, 0), chrs: [[mats.chrRose, mats.chrBlue], [mats.chrAmber, mats.chrViolet]] },
        { pos: new THREE.Vector3(1.35, -1.05, 0), chrs: [[mats.chrBlue, mats.chrRose], [mats.chrViolet, mats.chrAmber]] }
      ];

      quads.forEach((q, qIdx) => {
        addCellSphere(stageRoot, q.pos, 1.02);
        const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), mats.nuclearMembrane);
        nuc.position.copy(q.pos);
        stageRoot.add(nuc);

        q.chrs.forEach(([mMain, mTip], i) => {
          const chr = createSingleChromatid(mMain, i === 0 ? 0.42 : 0.32, i === 0 ? 1 : -1, mTip);
          chr.position.set(q.pos.x + (i === 0 ? -0.18 : 0.18), q.pos.y + (i === 0 ? 0.1 : -0.12), 0.08 * (i === 0 ? 1 : -1));
          chr.rotation.set(0.4, qIdx * 0.5, i * 0.9);
          stageRoot.add(chr);
          animObjects.push({ obj: chr, type: 'float', base: chr.position.clone(), seed: qIdx * 2 + i });
        });
      });
    }

    renderStagePills();
  }

  function renderStagePills() {
    const list = DIVISION_STAGES[currentMode];
    stagePills.innerHTML = '';
    list.forEach((st, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'div3d-pill' + (idx === currentStageIdx ? ' active' : '');
      btn.textContent = st.short;
      btn.addEventListener('click', () => {
        currentStageIdx = idx;
        stageTimer = 0;
        buildStageScene();
      });
      stagePills.appendChild(btn);
    });
  }

  function resize() {
    const w = Math.max(240, wrap.clientWidth || 460);
    const h = Math.max(240, wrap.clientHeight || 300);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (isRunning) resize();
    });
    ro.observe(wrap);
  }

  function animate() {
    if (!isRunning) return;
    rafId = requestAnimationFrame(animate);
    elapsed += 0.016;

    // Tự động chuyển kì nếu đang bật Play
    if (isPlaying) {
      stageTimer += 0.016;
      if (stageTimer >= 3.6) {
        stageTimer = 0;
        const list = DIVISION_STAGES[currentMode];
        currentStageIdx = (currentStageIdx + 1) % list.length;
        buildStageScene();
      }
    }

    // Chuyển động vi mô mượt cho NST 3D
    animObjects.forEach((item) => {
      if (item.type === 'float') {
        item.obj.position.y = item.base.y + Math.sin(elapsed * 1.9 + item.seed) * 0.055;
        item.obj.rotation.y += 0.006;
      } else if (item.type === 'vibrate') {
        item.obj.position.x = item.base.x + Math.sin(elapsed * 3.4 + item.seed) * 0.04;
      } else if (item.type === 'pull') {
        const slide = 0.65 + ((elapsed * 0.42) % 1) * 0.85;
        item.obj.position.x = item.dir * slide;
      } else if (item.type === 'pullY') {
        const slide = 0.42 + ((elapsed * 0.36) % 1) * 0.58;
        item.obj.position.y = item.dir * slide;
      }
    });

    controls.update();
    renderer.render(scene, camera);
  }

  btnPlay.addEventListener('click', () => {
    isPlaying = !isPlaying;
    stageTimer = 0;
    btnPlay.textContent = isPlaying ? '⏸ Tạm dừng' : '▶ Tự chạy các kì';
    btnPlay.classList.toggle('active', isPlaying);
  });

  btnRotate.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    btnRotate.classList.toggle('active', controls.autoRotate);
  });

  window.addEventListener('resize', () => {
    if (isRunning) resize();
  });

  return {
    setMode(mode, stageId = null) {
      currentMode = mode === 'meiosis' ? 'meiosis' : 'mitosis';
      const list = DIVISION_STAGES[currentMode];
      const foundIdx = stageId ? list.findIndex((s) => s.id === stageId) : -1;
      currentStageIdx = foundIdx >= 0 ? foundIdx : 0;
      stageTimer = 0;
      camera.position.set(0, 1.5, 6.4);
      controls.target.set(0, 0, 0);
      buildStageScene();
    },
    setStageByFilter(filterKey) {
      const map = {
        prophase: 'prophase',
        metaphase: 'metaphase',
        anaphase: 'anaphase',
        telophase: 'telophase',
        m1: 'm1_metaphase',
        m2: 'm2_metaphase',
        tetrad: 'tetrad'
      };
      const targetId = map[filterKey];
      if (!targetId) return;
      const list = DIVISION_STAGES[currentMode];
      const idx = list.findIndex((s) => s.id === targetId);
      if (idx >= 0) {
        currentStageIdx = idx;
        stageTimer = 0;
        buildStageScene();
      }
    },
    start() {
      resize();
      requestAnimationFrame(() => resize());
      if (!isRunning) {
        isRunning = true;
        animate();
      }
    },
    stop() {
      isRunning = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    resize
  };
}