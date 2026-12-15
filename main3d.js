import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  CHARACTER_CATALOG,
  loadCharacterModel,
  updateCharacterAnim,
  mountPropModel,
  modelLoadStatus
} from './loader.js';
import {
  EXPERIMENT_DB,
  createExperimentController,
  completedReports,
  clearAllReports
} from './experiments.js';

/* =========================================================
   1. HỆ THỐNG ĐỒNG HỒ THỜI GIAN THỰC + KỸ NĂNG NGỦ 8 TIẾNG
========================================================= */
let timeOffsetMs = 0;
let playerEnergy = 100;

function getCurrentSimDate() {
  return new Date(Date.now() + timeOffsetMs);
}

function getSkyPhase(dateObj) {
  const h = dateObj.getHours() + dateObj.getMinutes() / 60;
  const isDay = h >= 6 && h < 18;
  let label = isDay ? 'Trời sáng' : 'Trời tối';
  if (h >= 5.5 && h < 7) label = 'Bình minh';
  else if (h >= 17 && h < 18.5) label = 'Hoàng hôn';
  return { hour: h, isDay, label };
}

function formatClock(dateObj) {
  return dateObj.toLocaleTimeString('vi-VN', { hour12: false });
}

/* =========================================================
   2. CỬA SỔ XEM TRƯỚC NHÂN VẬT 3D Ở MÀN HÌNH LOBBY
========================================================= */
const previewWrap = document.getElementById('previewCanvasWrap');
const previewScene = new THREE.Scene();
const previewCam = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
previewCam.position.set(0, 1.35, 3.15);

const previewRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
previewWrap.appendChild(previewRenderer.domElement);

const previewControls = new OrbitControls(previewCam, previewRenderer.domElement);
previewControls.target.set(0, 0.92, 0);
previewControls.enablePan = false;
previewControls.enableZoom = false;
previewControls.enableDamping = true;
previewControls.autoRotate = true;
previewControls.autoRotateSpeed = 1.6;

previewScene.add(new THREE.HemisphereLight(0xf6fffb, 0x1e382e, 1.35));
const prevDir = new THREE.DirectionalLight(0xffffff, 1.3);
prevDir.position.set(3, 5, 4);
previewScene.add(prevDir);

const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.68, 0.78, 0.12, 32),
  new THREE.MeshStandardMaterial({ color: 0x16382d, roughness: 0.4, metalness: 0.2 })
);
pedestal.position.y = -0.06;
previewScene.add(pedestal);

const pedRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.7, 0.018, 10, 40),
  new THREE.MeshBasicMaterial({ color: 0x48e0a8 })
);
pedRing.rotation.x = Math.PI / 2;
pedRing.position.y = 0.01;
previewScene.add(pedRing);

let selectedCharId = 'male';
let selectedStartRoom = 'home';
let previewCharObj = null;

async function showLobbyCharacter(charId) {
  selectedCharId = charId;
  if (previewCharObj) previewScene.remove(previewCharObj.root);
  previewCharObj = await loadCharacterModel(charId);
  previewScene.add(previewCharObj.root);
}

function resizePreview() {
  const w = previewWrap.clientWidth || 360;
  const h = previewWrap.clientHeight || 420;
  previewCam.aspect = w / h;
  previewCam.updateProjectionMatrix();
  previewRenderer.setSize(w, h);
}

/* =========================================================
   3. KHÔNG GIAN 3D CHÍNH & ĐÔI TAY 3D GÓC NHÌN THỨ NHẤT
========================================================= */
const worldWrap = document.getElementById('worldCanvasWrap');
const hoverTooltip = document.getElementById('hoverTooltip');
const fpCrosshair = document.getElementById('fpCrosshair');
const hudBottomHints = document.getElementById('hudBottomHints');
const laptopOverlay = document.getElementById('laptopOverlay');
const laptopScreenBody = document.getElementById('laptopScreenBody');
const laptopViewStrip = document.getElementById('laptopViewStrip');
const btnToggleLaptopPanel = document.getElementById('btnToggleLaptopPanel');

if (hoverTooltip) hoverTooltip.classList.add('hidden');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcce7f5);

const camera = new THREE.PerspectiveCamera(48, worldWrap.clientWidth / worldWrap.clientHeight, 0.06, 80);
camera.position.set(0, 2.7, 5.2);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(worldWrap.clientWidth, worldWrap.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
worldWrap.appendChild(renderer.domElement);

renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.enableZoom = true;
controls.zoomSpeed = 1.1;
controls.minDistance = 1.4;
controls.maxDistance = 8.5;
controls.minPolarAngle = 0.1;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minAzimuthAngle = -Infinity;
controls.maxAzimuthAngle = Infinity;
controls.mouseButtons = {
  LEFT: null,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE
};

function createFirstPersonHands3D() {
  const handsRoot = new THREE.Group();
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0xf7faf9, roughness: 0.6 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0xdfe9e6, roughness: 0.55 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x3ec49d, roughness: 0.42 });

  function buildHand(side) {
    const handGroup = new THREE.Group();
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.09, 0.48, 14), sleeveMat);
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(0, 0, 0.28);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.072, 0.055, 14), cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0, 0.04);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.052, 0.135), gloveMat);
    palm.position.set(0, 0, -0.055);

    const fingerGeo = new THREE.CapsuleGeometry(0.013, 0.072, 5, 8);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(fingerGeo, gloveMat);
      f.rotation.x = Math.PI / 2 + 0.28;
      f.position.set((i - 1.5) * 0.028, -0.012, -0.145);
      handGroup.add(f);
    }

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.062, 5, 8), gloveMat);
    thumb.position.set(-side * 0.066, 0.005, -0.07);
    thumb.rotation.set(Math.PI / 2 + 0.15, 0, side * 0.62);

    handGroup.add(sleeve, cuff, palm, thumb);
    return handGroup;
  }

  const leftHand = buildHand(-1);
  const rightHand = buildHand(1);
  const leftRest = new THREE.Vector3(-0.32, -0.27, -0.58);
  const rightRest = new THREE.Vector3(0.32, -0.27, -0.58);
  leftHand.position.copy(leftRest);
  rightHand.position.copy(rightRest);

  handsRoot.add(leftHand, rightHand);
  handsRoot.visible = false;
  camera.add(handsRoot);

  return { handsRoot, leftHand, rightHand, leftRest, rightRest, reachPulse: 0 };
}

const fpHands = createFirstPersonHands3D();

const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0x8d8272, 0.85);
scene.add(hemiLight);

const sunMoonLight = new THREE.DirectionalLight(0xfff7e6, 1.15);
sunMoonLight.position.set(-7, 6.5, 2.5);
sunMoonLight.castShadow = true;
sunMoonLight.shadow.mapSize.set(2048, 2048);
sunMoonLight.shadow.camera.left = -7;
sunMoonLight.shadow.camera.right = 7;
sunMoonLight.shadow.camera.top = 7;
sunMoonLight.shadow.camera.bottom = -7;
scene.add(sunMoonLight);

const ceilingLight = new THREE.PointLight(0xfff9ee, 2.6, 16, 1.3);
ceilingLight.position.set(0, 3.15, 0);
ceilingLight.castShadow = true;
scene.add(ceilingLight);

const deskLampLight = new THREE.PointLight(0xffcf87, 1.8, 5.5, 1.6);
deskLampLight.position.set(1.9, 1.48, -2.55);
scene.add(deskLampLight);

let isCeilingLightOn = true;
let isDeskLampOn = true;

const skyGroup = new THREE.Group();
const skyBackdrop = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 10),
  new THREE.MeshBasicMaterial({ color: 0x87ceeb })
);
skyBackdrop.position.set(-6.8, 2.2, 0);
skyBackdrop.rotation.y = Math.PI / 2;

const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.55, 20, 20),
  new THREE.MeshBasicMaterial({ color: 0xffe484 })
);
sunMesh.position.set(-6.4, 3.6, -1.2);

const moonMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.42, 20, 20),
  new THREE.MeshBasicMaterial({ color: 0xf4f8ff })
);
moonMesh.position.set(-6.4, 3.5, 1.0);

const starsGroup = new THREE.Group();
const starGeo = new THREE.SphereGeometry(0.035, 6, 6);
const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
for (let i = 0; i < 42; i++) {
  const s = new THREE.Mesh(starGeo, starMat);
  s.position.set(-6.5, 0.8 + ((i * 37) % 44) * 0.1, ((i * 73) % 100) * 0.1 - 5);
  starsGroup.add(s);
}
skyGroup.add(skyBackdrop, sunMesh, moonMesh, starsGroup);
scene.add(skyGroup);

/* =========================================================
   MÀN HÌNH LAPTOP 3D SỐNG ĐỘNG (CANVAS TEXTURE)
========================================================= */
const laptop3DCanvas = document.createElement('canvas');
laptop3DCanvas.width = 512;
laptop3DCanvas.height = 320;
const laptop3DCtx = laptop3DCanvas.getContext('2d');
const laptopScreenTex = new THREE.CanvasTexture(laptop3DCanvas);

function redrawLaptop3DScreen() {
  const ctx = laptop3DCtx;
  const W = 512;
  const H = 320;
  const totalExp = Object.keys(EXPERIMENT_DB).length;

  ctx.fillStyle = '#0c1f19';
  ctx.fillRect(0, 0, W, H);

  // Thanh tiêu đề OS
  ctx.fillStyle = '#14382d';
  ctx.fillRect(0, 0, W, 42);
  ctx.fillStyle = '#6df2be';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('BioLab OS · Sổ Tay Sinh Học 10', 18, 27);
  ctx.fillStyle = '#d4eee3';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(formatClock(getCurrentSimDate()).slice(0, 5), W - 18, 27);
  ctx.textAlign = 'left';

  // Thanh tiến độ
  ctx.fillStyle = '#17382e';
  ctx.beginPath();
  ctx.roundRect(18, 58, W - 36, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Tiến độ thực hành: ${completedReports.length}/${totalExp} bài`, 32, 82);

  ctx.fillStyle = '#0a1b16';
  ctx.fillRect(32, 92, W - 64, 10);
  ctx.fillStyle = '#48e0a8';
  ctx.fillRect(32, 92, ((W - 64) * completedReports.length) / Math.max(1, totalExp), 10);

  // Danh sách báo cáo gần nhất
  ctx.fillStyle = '#92d5bd';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('BÁO CÁO ĐÃ LƯU GẦN ĐÂY:', 18, 138);

  if (completedReports.length === 0) {
    ctx.fillStyle = '#b4d6ca';
    ctx.font = '14px sans-serif';
    ctx.fillText('Chưa có báo cáo. Hãy sang Phòng Lab để làm thí nghiệm!', 18, 170);
  } else {
    completedReports.slice(-4).forEach((r, idx) => {
      const y = 152 + idx * 36;
      ctx.fillStyle = '#15342a';
      ctx.beginPath();
      ctx.roundRect(18, y, W - 36, 30, 7);
      ctx.fill();
      ctx.fillStyle = '#e7faf2';
      ctx.font = '13px sans-serif';
      const shortTitle = r.title.length > 52 ? r.title.slice(0, 52) + '…' : r.title;
      ctx.fillText(`✓ ${shortTitle}`, 28, y + 20);
    });
  }

  laptopScreenTex.needsUpdate = true;
}

/* =========================================================
   4. DỰNG CÁC MÔ HÌNH ĐỒ VẬT DỰ PHÒNG
========================================================= */
function makeFallbackBed() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x9c6f48, roughness: 0.65 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.34, 2.3), wood);
  frame.position.y = 0.22;
  frame.castShadow = true;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.95, 0.14), wood);
  headboard.position.set(0, 0.6, -1.08);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.24, 2.15),
    new THREE.MeshStandardMaterial({ color: 0xf4f8f7, roughness: 0.85 })
  );
  mattress.position.y = 0.48;
  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.16, 1.45),
    new THREE.MeshStandardMaterial({ color: 0x2b8a6e, roughness: 0.88 })
  );
  blanket.position.set(0, 0.56, 0.32);
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.16, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
  );
  pillow.position.set(0, 0.66, -0.78);
  g.add(frame, headboard, mattress, blanket, pillow);
  return g;
}

function makeFallbackStudyDesk() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xb88b5a, roughness: 0.52 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.95), wood);
  top.position.y = 0.82;
  top.castShadow = true;
  top.receiveShadow = true;
  const legGeo = new THREE.BoxGeometry(0.08, 0.8, 0.08);
  [[-0.96, -0.4], [0.96, -0.4], [-0.96, 0.4], [0.96, 0.4]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, wood);
    leg.position.set(x, 0.4, z);
    leg.castShadow = true;
    g.add(leg);
  });
  g.add(top);
  return g;
}

function makeFallbackChair() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x2f434a, roughness: 0.65 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x7b8a8d, metalness: 0.65, roughness: 0.3 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.52), mat);
  seat.position.y = 0.48;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.07), mat);
  back.position.set(0, 0.76, 0.23);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 10), metal);
  stem.position.y = 0.24;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 16), metal);
  base.position.y = 0.02;
  g.add(seat, back, stem, base);
  return g;
}

function makeFallbackLaptop() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.024, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x364247, metalness: 0.5, roughness: 0.35 })
  );
  body.position.y = 0.012;

  const kb = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x1b2428, roughness: 0.7 })
  );
  kb.rotation.x = -Math.PI / 2;
  kb.position.set(0, 0.026, -0.02);

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.31, 0.018),
    new THREE.MeshStandardMaterial({ color: 0x1b262c, roughness: 0.3 })
  );
  screen.position.set(0, 0.155, -0.16);
  screen.rotation.x = -0.18;

  redrawLaptop3DScreen();
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.275),
    new THREE.MeshBasicMaterial({ map: laptopScreenTex })
  );
  glow.position.set(0, 0.155, -0.149);
  glow.rotation.x = -0.18;

  g.add(body, kb, screen, glow);
  return g;
}

function makeFallbackBooks() {
  const g = new THREE.Group();
  const colors = [0x0f9d6e, 0x2b6cb0, 0xd97706];
  colors.forEach((col, i) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.05, 0.36),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
    );
    book.position.set(i * 0.015, 0.025 + i * 0.052, 0);
    book.rotation.y = (i - 1) * 0.12;
    book.castShadow = true;
    g.add(book);
  });
  return g;
}

function makeFallbackDeskLamp() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x2d3b37, roughness: 0.4, metalness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 16), metal);
  base.position.y = 0.02;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 10), metal);
  arm.position.set(0, 0.22, -0.04);
  arm.rotation.x = 0.2;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.16, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x0f9d6e, side: THREE.DoubleSide })
  );
  shade.position.set(0, 0.44, 0.04);
  shade.rotation.x = 0.45;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe49e })
  );
  bulb.position.set(0, 0.4, 0.04);
  g.add(base, arm, shade, bulb);
  return g;
}

function makeFallbackBookshelf() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8f6641, roughness: 0.6 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.38), wood);
  frame.position.y = 1.0;
  frame.castShadow = true;
  g.add(frame);
  const bCols = [0x0f9d6e, 0x3b82f6, 0xeab308, 0xef4444, 0x8b5cf6];
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 5; i++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.32, 0.28),
        new THREE.MeshStandardMaterial({ color: bCols[(row + i) % bCols.length], roughness: 0.7 })
      );
      bk.position.set(-0.36 + i * 0.18, 0.3 + row * 0.46, 0.06);
      g.add(bk);
    }
  }
  return g;
}

function makeFallbackLabBench() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.12, 1.3),
    new THREE.MeshStandardMaterial({ color: 0xd3b58d, roughness: 0.45 })
  );
  top.position.y = 0.92;
  top.castShadow = true;
  top.receiveShadow = true;
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.86, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xdce6e3, roughness: 0.55 })
  );
  base.position.y = 0.43;
  base.castShadow = true;
  g.add(top, base);
  return g;
}

function makeFallbackMicroscope() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f8f7, roughness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2c29, roughness: 0.4, metalness: 0.3 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.34), whiteMat);
  base.position.y = 0.03;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), whiteMat);
  arm.position.set(0, 0.24, -0.11);
  arm.rotation.x = 0.15;
  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.22), darkMat);
  stage.position.set(0, 0.22, 0.02);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.24, 14), darkMat);
  tube.position.set(0, 0.48, 0.02);
  tube.rotation.x = -0.3;
  g.add(base, arm, stage, tube);
  return g;
}

function makeFallbackTestTubeRack() {
  const g = new THREE.Group();
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x26463c, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6fbff,
    transparent: true,
    opacity: 0.52,
    roughness: 0.1
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.14), rackMat);
  base.position.y = 0.015;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.12), rackMat);
  topBar.position.y = 0.16;
  [-0.2, 0.2].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.16, 0.025), rackMat);
    post.position.set(x, 0.085, 0);
    g.add(post);
  });
  g.add(base, topBar);

  const liquidCols = [0x3b2896, 0xf2b738, 0x38bdf8, 0x22c55e];
  liquidCols.forEach((col, idx) => {
    const tx = -0.15 + idx * 0.1;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 12), glassMat);
    tube.position.set(tx, 0.15, 0);
    const liq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
    );
    liq.position.set(tx, 0.095, 0);
    g.add(tube, liq);
  });

  return g;
}

function makeFallbackFermentStation() {
  const g = new THREE.Group();
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.04, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1e352e, roughness: 0.45 })
  );
  tray.position.y = 0.02;
  g.add(tray);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0fcff,
    transparent: true,
    opacity: 0.48,
    roughness: 0.12
  });
  const lidMat = new THREE.MeshStandardMaterial({ color: 0x0f9d6e, roughness: 0.4 });

  const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.078, 0.2, 16), glassMat);
  jar1.position.set(-0.11, 0.14, 0);
  const yogurt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.07, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0xfaf7ea, roughness: 0.5 })
  );
  yogurt.position.set(-0.11, 0.11, 0);
  const lid1 = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.03, 16), lidMat);
  lid1.position.set(-0.11, 0.25, 0);

  const jar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.088, 0.24, 16), glassMat);
  jar2.position.set(0.11, 0.16, 0);
  const pickles = new THREE.Mesh(
    new THREE.CylinderGeometry(0.076, 0.078, 0.17, 16),
    new THREE.MeshStandardMaterial({ color: 0xc2b238, roughness: 0.65 })
  );
  pickles.position.set(0.11, 0.125, 0);
  const lid2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16), lidMat);
  lid2.position.set(0.11, 0.29, 0);

  g.add(jar1, yogurt, lid1, jar2, pickles, lid2);
  return g;
}

function makeFallbackCabinet() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 2.1, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xd9e5e2, roughness: 0.5 })
  );
  body.position.y = 1.05;
  body.castShadow = true;
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.05),
    new THREE.MeshPhysicalMaterial({ color: 0xd9f4ff, transparent: true, opacity: 0.55, roughness: 0.1 })
  );
  glass.position.set(0, 1.42, 0.27);
  g.add(body, glass);
  return g;
}

function makeWallSwitchMesh() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
  );
  const toggle = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.09, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x0f9d6e, roughness: 0.3 })
  );
  toggle.position.z = 0.022;
  g.add(plate, toggle);
  return g;
}

function makeDoorMesh(labelText) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 2.38, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.6 })
  );
  frame.position.y = 1.19;
  const leaf = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 2.26, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf4f8f7, roughness: 0.5 })
  );
  leaf.position.set(0, 1.13, 0.03);
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xd4a847, metalness: 0.7, roughness: 0.25 })
  );
  knob.position.set(0.38, 1.05, 0.1);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f9d6e';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, 128, 32);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.19),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })
  );
  sign.position.set(0, 1.78, 0.08);

  g.add(frame, leaf, knob, sign);
  return g;
}

/* =========================================================
   5. DỰNG KHUNG PHÒNG & VÒNG TRÒN GỢI Ý VỊ TRÍ ĐỨNG
   (Bắt buộc nhân vật đi tới vòng tròn, không dùng chuột trái click đồ vật)
========================================================= */
let currentRoom = 'home';
const roomGroup = new THREE.Group();
scene.add(roomGroup);

let ceilingGroup = null;
let interactables = [];
let colliders = [];

function addRoomShell(floorColor, wallColor) {
  const W = 9.2;
  const D = 7.4;
  const H = 3.5;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.65 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.75 });

  const backW = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
  backW.position.set(0, H / 2, -D / 2);
  backW.receiveShadow = true;

  const frontW = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
  frontW.rotation.y = Math.PI;
  frontW.position.set(0, H / 2, D / 2);

  const rightW = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
  rightW.rotation.y = -Math.PI / 2;
  rightW.position.set(W / 2, H / 2, 0);

  const leftBottom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, D), wallMat);
  leftBottom.position.set(-W / 2, 0.5, 0);
  const leftTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, D), wallMat);
  leftTop.position.set(-W / 2, 3.1, 0);
  const leftSideA = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.7, 2.0), wallMat);
  leftSideA.position.set(-W / 2, 1.85, -2.7);
  const leftSideB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.7, 2.0), wallMat);
  leftSideB.position.set(-W / 2, 1.85, 2.7);

  const winFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 1.72, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x3b4f48 })
  );
  winFrame.position.set(-W / 2, 1.85, 0);

  ceilingGroup = new THREE.Group();
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ color: 0xf6faf9, roughness: 0.85 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;

  const lampFixture = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24),
    new THREE.MeshBasicMaterial({ color: isCeilingLightOn ? 0xffffff : 0x6f7c78 })
  );
  lampFixture.position.set(0, H - 0.04, 0);
  lampFixture.name = 'ceilingFixture';

  ceilingGroup.add(ceiling, lampFixture);
  ceilingGroup.visible = cameraMode !== 'top';

  roomGroup.add(backW, frontW, rightW, leftBottom, leftTop, leftSideA, leftSideB, winFrame, ceilingGroup);
}

function registerInteractable(id, label, pos, radius, onTrigger) {
  const ringGroup = new THREE.Group();
  ringGroup.position.set(pos.x, 0.016, pos.z);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x0f9d6e,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 32), ringMat);
  outerRing.rotation.x = -Math.PI / 2;

  const fillMat = new THREE.MeshBasicMaterial({
    color: 0x48e0a8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.14
  });
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), fillMat);
  innerDisc.rotation.x = -Math.PI / 2;

  ringGroup.add(outerRing, innerDisc);
  roomGroup.add(ringGroup);

  interactables.push({
    id,
    label,
    pos: pos.clone(),
    radius,
    onTrigger: () => {
      fpHands.reachPulse = 1.0;
      onTrigger();
    },
    ringGroup,
    ringMat,
    fillMat
  });
}

function addCollider(minX, maxX, minZ, maxZ) {
  colliders.push({ minX, maxX, minZ, maxZ });
}

function buildRoom(roomId) {
  if (isSittingAtLaptop) exitLaptopMode({ silent: true });

  currentRoom = roomId;
  while (roomGroup.children.length > 0) roomGroup.remove(roomGroup.children[0]);
  interactables = [];
  colliders = [];

  if (roomId === 'home') {
    document.getElementById('hudRoomName').textContent = 'Tại nhà · Phòng ngủ & Góc học tập';
    addRoomShell(0xdcc3a1, 0xf2f0e8);
    deskLampLight.visible = isDeskLampOn;

    mountPropModel({
      file: 'bed.glb',
      targetHeight: 1.05,
      parent: roomGroup,
      position: new THREE.Vector3(-2.85, 0, -2.1),
      fallbackBuilder: makeFallbackBed
    });
    addCollider(-3.8, -1.9, -3.4, -0.85);
    registerInteractable('bed', 'Đi ngủ trên giường (Chu kì 8 tiếng)', new THREE.Vector3(-1.45, 0, -1.8), 0.78, () => {
      triggerSleep8Hours();
    });

    mountPropModel({
      file: 'desk.glb',
      targetHeight: 0.86,
      parent: roomGroup,
      position: new THREE.Vector3(1.2, 0, -2.85),
      fallbackBuilder: makeFallbackStudyDesk
    });
    addCollider(0.05, 2.35, -3.5, -2.25);

    mountPropModel({
      file: 'chair.glb',
      targetHeight: 1.02,
      parent: roomGroup,
      position: new THREE.Vector3(1.08, 0, -2.08),
      fallbackBuilder: makeFallbackChair
    });

    mountPropModel({
      file: 'laptop.glb',
      targetHeight: 0.32,
      parent: roomGroup,
      position: new THREE.Vector3(1.08, 0.86, -2.58),
      fallbackBuilder: makeFallbackLaptop
    });
    registerInteractable(
      'laptop',
      'Ngồi xuống dùng Laptop (Xem & xuất Báo cáo)',
      new THREE.Vector3(1.12, 0, -1.28),
      0.8,
      () => {
        enterLaptopMode();
      }
    );

    mountPropModel({
      file: 'books.glb',
      targetHeight: 0.18,
      parent: roomGroup,
      position: new THREE.Vector3(0.45, 0.86, -2.75),
      fallbackBuilder: makeFallbackBooks
    });

    mountPropModel({
      file: 'lamp.glb',
      targetHeight: 0.52,
      parent: roomGroup,
      position: new THREE.Vector3(1.88, 0.86, -2.85),
      fallbackBuilder: makeFallbackDeskLamp
    });
    registerInteractable('deskLamp', 'Bật / Tắt đèn bàn học', new THREE.Vector3(2.2, 0, -1.78), 0.75, () => {
      isDeskLampOn = !isDeskLampOn;
      deskLampLight.visible = isDeskLampOn;
      showToast(isDeskLampOn ? '💡 Đã bật đèn bàn học' : '💡 Đã tắt đèn bàn học');
    });

    mountPropModel({
      file: 'bookshelf.glb',
      targetHeight: 2.0,
      parent: roomGroup,
      position: new THREE.Vector3(3.95, 0, -1.2),
      rotationY: -Math.PI / 2,
      fallbackBuilder: makeFallbackBookshelf
    });
    addCollider(3.45, 4.5, -1.85, -0.55);
    registerInteractable('bookshelf', 'Đọc SGK Sinh học 10 (Đợt 1–3)', new THREE.Vector3(2.98, 0, -1.2), 0.78, () => {
      openTextbookModal();
    });

    const sw = makeWallSwitchMesh();
    sw.position.set(4.52, 1.35, 1.5);
    sw.rotation.y = -Math.PI / 2;
    roomGroup.add(sw);
    registerInteractable('wallSwitch', 'Bật / Tắt công tắc đèn trần', new THREE.Vector3(3.85, 0, 1.5), 0.78, () => {
      toggleCeilingLight();
    });

    const door = makeDoorMesh('PHÒNG LAB');
    door.position.set(1.5, 0, 3.62);
    door.rotation.y = Math.PI;
    roomGroup.add(door);
    registerInteractable('toLab', 'Đi sang Phòng thí nghiệm Sinh học', new THREE.Vector3(1.5, 0, 2.85), 0.85, () => {
      buildRoom('lab');
      playerPos.set(0, 0, 2.1);
      fpYaw = 0;
      applyCameraMode(cameraMode, { silent: true });
      showToast('🔬 Đã bước vào Phòng thí nghiệm Sinh học');
    });
  } else {
    document.getElementById('hudRoomName').textContent = 'Phòng thí nghiệm Sinh học 10 (Đợt 1–3)';
    addRoomShell(0xe4eeec, 0xedf5f4);
    deskLampLight.visible = false;

    mountPropModel({
      file: 'lab_bench.glb',
      targetHeight: 0.98,
      parent: roomGroup,
      position: new THREE.Vector3(0, 0, -1.4),
      fallbackBuilder: makeFallbackLabBench
    });
    addCollider(-1.8, 1.8, -2.15, -0.65);

    mountPropModel({
      file: 'microscope.glb',
      targetHeight: 0.62,
      parent: roomGroup,
      position: new THREE.Vector3(-1.05, 0.98, -1.35),
      fallbackBuilder: makeFallbackMicroscope
    });
    registerInteractable(
      'labMicroscope',
      'Kính hiển vi (Đợt 1: Tế bào · Đợt 3: Nguyên phân & Giảm phân)',
      new THREE.Vector3(-1.05, 0, -0.15),
      0.62,
      () => expController.open('b9_prokaryote')
    );

    mountPropModel({
      file: 'test_tube_rack.glb',
      targetHeight: 0.28,
      parent: roomGroup,
      position: new THREE.Vector3(0.05, 0.98, -1.35),
      fallbackBuilder: makeFallbackTestTubeRack
    });
    registerInteractable(
      'labEnzymeRack',
      'Giá ống nghiệm Enzyme (Đợt 2: Amylase, Catalase, Protease)',
      new THREE.Vector3(0.05, 0, -0.15),
      0.62,
      () => expController.open('b15_amylase')
    );

    mountPropModel({
      file: 'fermentation_jar.glb',
      targetHeight: 0.32,
      parent: roomGroup,
      position: new THREE.Vector3(1.12, 0.98, -1.35),
      fallbackBuilder: makeFallbackFermentStation
    });
    registerInteractable(
      'labFermentJar',
      'Trạm ủ lên men vi sinh (Đợt 3: Sữa chua & Dưa chua)',
      new THREE.Vector3(1.12, 0, -0.15),
      0.62,
      () => expController.open('b23_fermentation')
    );

    mountPropModel({
      file: 'books.glb',
      targetHeight: 0.16,
      parent: roomGroup,
      position: new THREE.Vector3(-0.5, 0.98, -1.78),
      fallbackBuilder: makeFallbackBooks
    });
    registerInteractable(
      'labManual',
      'Mở tài liệu hướng dẫn thực hành SGK Sinh 10',
      new THREE.Vector3(-0.5, 0, -2.65),
      0.75,
      () => openTextbookModal()
    );

    mountPropModel({
      file: 'cabinet.glb',
      targetHeight: 2.1,
      parent: roomGroup,
      position: new THREE.Vector3(3.85, 0, -1.6),
      rotationY: -Math.PI / 2,
      fallbackBuilder: makeFallbackCabinet
    });
    addCollider(3.35, 4.5, -2.35, -0.85);
    registerInteractable('cabinet', 'Xem kho hóa chất & mẫu vật (Đợt 1–3)', new THREE.Vector3(2.85, 0, -1.6), 0.78, () => {
      openCabinetModal();
    });

    const sw = makeWallSwitchMesh();
    sw.position.set(4.52, 1.35, 1.5);
    sw.rotation.y = -Math.PI / 2;
    roomGroup.add(sw);
    registerInteractable('wallSwitch', 'Bật / Tắt công tắc đèn phòng lab', new THREE.Vector3(3.85, 0, 1.5), 0.78, () => {
      toggleCeilingLight();
    });

    const door = makeDoorMesh('VỀ NHÀ');
    door.position.set(0, 0, 3.62);
    door.rotation.y = Math.PI;
    roomGroup.add(door);
    registerInteractable('toHome', 'Quay về Phòng ngủ tại nhà', new THREE.Vector3(0, 0, 2.85), 0.85, () => {
      buildRoom('home');
      playerPos.set(1.5, 0, 2.1);
      fpYaw = 0;
      applyCameraMode(cameraMode, { silent: true });
      showToast('🏠 Đã quay về Phòng ngủ tại nhà');
    });
  }
}

/* =========================================================
   6. HỆ THỐNG 4 GÓC NHÌN ĐA CHIỀU (1–4, V) + NGỒI DÙNG LAPTOP
========================================================= */
const CAMERA_MODES = ['fp', 'tp', 'free', 'top'];
const CAMERA_LABELS = {
  fp: 'Góc nhìn thứ nhất (Chuột phải nhìn 360° · Lăn chuột zoom)',
  tp: 'Góc nhìn thứ 3 (Đi theo nhân vật · Chuột phải xoay 360°)',
  free: 'Góc nhìn Tự do / Cận cảnh 360° (Chuột phải xoay · Lăn chuột zoom sát)',
  top: 'Góc nhìn từ Trên xuống (Đã ẩn trần nhà · Bao quát toàn phòng)'
};

let cameraMode = 'tp';
let fpYaw = 0;
let fpPitch = -0.14;
let fpFov = 58;
let isRightRotatingFP = false;
let lastRightX = 0;
let lastRightY = 0;

let isSittingAtLaptop = false;
const preSitPos = new THREE.Vector3(1.12, 0, -1.28);
let preSitYaw = Math.PI;

let camTransition = {
  active: false,
  targetPos: new THREE.Vector3(),
  targetLook: new THREE.Vector3()
};

function updateBottomHints() {
  if (!hudBottomHints) return;
  if (isSittingAtLaptop) {
    hudBottomHints.innerHTML =
      '<span><strong>Đang ngồi dùng Laptop</strong></span>' +
      '<span><strong>Phím 1–4 / V</strong> xem nhân vật &amp; laptop ở các góc nhìn</span>' +
      '<span><strong>Giữ chuột phải</strong> xoay góc quan sát 360°</span>' +
      '<span><strong>ESC</strong> để đứng dậy rời ghế</span>';
    return;
  }

  if (cameraMode === 'fp') {
    hudBottomHints.innerHTML =
      '<span><strong>W A S D / Mũi tên</strong> đi tới vòng tròn gợi ý</span>' +
      '<span><strong>Phím E</strong> thực hiện khi đứng trong vòng tròn</span>' +
      '<span><strong>Giữ chuột phải</strong> quay đầu 360°</span>' +
      '<span><strong>Lăn chuột</strong> zoom · <strong>Phím 1–4 / V</strong> đổi góc nhìn</span>';
  } else if (cameraMode === 'top') {
    hudBottomHints.innerHTML =
      '<span><strong>W A S D</strong> điều khiển nhân vật vào vòng tròn xanh</span>' +
      '<span><strong>Phím E</strong> tương tác tại vòng tròn</span>' +
      '<span><strong>Giữ chuột phải</strong> xoay 360° · <strong>Lăn chuột</strong> zoom</span>' +
      '<span><strong>Phím 1–4 / V</strong> đổi góc nhìn</span>';
  } else {
    hudBottomHints.innerHTML =
      '<span><strong>W A S D / Mũi tên</strong> đi tới vòng tròn gợi ý</span>' +
      '<span><strong>Phím E</strong> tương tác khi đứng trong vòng tròn</span>' +
      '<span><strong>Giữ chuột phải</strong> xoay 360° · <strong>Lăn chuột</strong> zoom</span>' +
      '<span><strong>Phím 1–4 / V</strong> đổi góc nhìn</span>';
  }
}

function syncLaptopOverlayLayout() {
  if (!isSittingAtLaptop) return;
  const isFP = cameraMode === 'fp';
  laptopOverlay.classList.toggle('mode-fp', isFP);
  laptopOverlay.classList.toggle('mode-side', !isFP);

  const labelMap = {
    fp: 'Góc nhìn thứ nhất · Bạn đang ngồi nhìn thẳng vào màn hình Laptop (bấm 2–4 để ngắm nhân vật ngồi)',
    tp: 'Góc nhìn thứ 3 · Quan sát nhân vật ngồi gõ Laptop (bấm 1 để nhìn thẳng màn hình)',
    free: 'Góc nhìn Tự do 360° · Giữ chuột phải xoay quanh nhân vật đang ngồi dùng Laptop',
    top: 'Góc nhìn Trên xuống · Quan sát toàn phòng khi nhân vật ngồi tại bàn học'
  };
  laptopViewStrip.textContent = labelMap[cameraMode] || labelMap.tp;
}

function applyCameraMode(mode, { silent = false } = {}) {
  cameraMode = mode;

  document.querySelectorAll('#cameraDock .cam-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cam === mode);
  });

  if (ceilingGroup) ceilingGroup.visible = mode !== 'top';

  if (mode === 'fp') {
    controls.enabled = false;
    camTransition.active = false;
    if (playerCharObj) {
      playerCharObj.root.visible = true;
      // Chỉ ẩn phần đầu để không che tầm nhìn, giữ tay & chân thật như góc nhìn thứ 3
      if (playerCharObj.rig && playerCharObj.rig.head) {
        playerCharObj.rig.head.visible = false;
      }
    }
    fpHands.handsRoot.visible = false;
    fpCrosshair.classList.toggle('hidden', isSittingAtLaptop);

    if (isSittingAtLaptop) {
      fpYaw = 0;
      fpPitch = -0.26;
      camera.fov = 52;
    } else {
      fpYaw = playerYaw - Math.PI;
      camera.fov = fpFov;
    }
    camera.updateProjectionMatrix();
  } else {
    controls.enabled = true;
    fpHands.handsRoot.visible = false;
    fpCrosshair.classList.add('hidden');
    if (playerCharObj) {
      playerCharObj.root.visible = true;
      if (playerCharObj.rig && playerCharObj.rig.head) {
        playerCharObj.rig.head.visible = true;
      }
    }
    camera.fov = 48;
    camera.updateProjectionMatrix();

    controls.enabled = true;
    fpHands.handsRoot.visible = false;
    fpCrosshair.classList.add('hidden');
    if (playerCharObj) playerCharObj.root.visible = true;
    camera.fov = 48;
    camera.updateProjectionMatrix();

    if (isSittingAtLaptop) {
      if (mode === 'tp') {
        controls.minDistance = 1.4;
        controls.maxDistance = 5.5;
        controls.minPolarAngle = 0.22;
        controls.maxPolarAngle = Math.PI * 0.485;
        camTransition.targetLook.set(1.08, 0.96, -2.35);
        camTransition.targetPos.set(2.38, 1.82, -1.05);
        camTransition.active = true;
      } else if (mode === 'free') {
        controls.minDistance = 0.95;
        controls.maxDistance = 6.5;
        controls.minPolarAngle = 0.12;
        controls.maxPolarAngle = Math.PI * 0.49;
        camTransition.targetLook.set(1.08, 0.96, -2.42);
        camTransition.targetPos.set(0.05, 1.52, -1.22);
        camTransition.active = true;
      } else if (mode === 'top') {
        controls.minDistance = 3.2;
        controls.maxDistance = 11.5;
        controls.minPolarAngle = 0.04;
        controls.maxPolarAngle = Math.PI * 0.42;
        camTransition.targetLook.set(1.08, 0.4, -2.2);
        camTransition.targetPos.set(1.08, 6.8, -0.7);
        camTransition.active = true;
      }
    } else if (mode === 'tp') {
      controls.minDistance = 1.9;
      controls.maxDistance = 6.2;
      controls.minPolarAngle = 0.25;
      controls.maxPolarAngle = Math.PI * 0.485;
      camTransition.targetLook.set(playerPos.x, 1.25, playerPos.z);
      camTransition.targetPos.set(playerPos.x + 0.65, 2.35, playerPos.z + 3.25);
      camTransition.active = true;
    } else if (mode === 'free') {
      controls.minDistance = 0.95;
      controls.maxDistance = 7.6;
      controls.minPolarAngle = 0.12;
      controls.maxPolarAngle = Math.PI * 0.49;
      const focusPos =
        currentRoom === 'lab'
          ? new THREE.Vector3(0, 1.15, -1.35)
          : new THREE.Vector3(1.1, 1.05, -2.45);
      camTransition.targetLook.copy(focusPos);
      camTransition.targetPos.set(focusPos.x + 1.45, focusPos.y + 1.05, focusPos.z + 2.6);
      camTransition.active = true;
    } else if (mode === 'top') {
      controls.minDistance = 3.5;
      controls.maxDistance = 11.5;
      controls.minPolarAngle = 0.04;
      controls.maxPolarAngle = Math.PI * 0.42;
      camTransition.targetLook.set(0, 0.2, 0);
      camTransition.targetPos.set(0, 8.2, 1.6);
      camTransition.active = true;
    }
  }

  syncLaptopOverlayLayout();
  updateBottomHints();
  if (!silent) showToast(CAMERA_LABELS[mode]);
}

function cycleCameraMode() {
  const idx = CAMERA_MODES.indexOf(cameraMode);
  applyCameraMode(CAMERA_MODES[(idx + 1) % CAMERA_MODES.length]);
}

/* =========================================================
   7. NHÂN VẬT, NGỒI LAPTOP & CÁC MODAL (SGK, HÓA CHẤT)
========================================================= */
let playerCharObj = null;
const playerPos = new THREE.Vector3(0, 0, 1.4);
let playerYaw = Math.PI;
let nearestInteractable = null;
let appStarted = false;
let isSleeping = false;
let fpWalkPhase = 0;

const keys = { w: false, s: false, a: false, d: false };

const toastBanner = document.getElementById('toastBanner');
let toastTimer = null;
function showToast(msg) {
  toastBanner.textContent = msg;
  toastBanner.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBanner.classList.add('hidden'), 2600);
}

const lowEnergyAlert = document.getElementById('lowEnergyAlert');
const btnGoToBed = document.getElementById('btnGoToBed');
const btnDismissEnergyAlert = document.getElementById('btnDismissEnergyAlert');
let lowEnergyDismissed = false;

function updateEnergyUI() {
  playerEnergy = Math.max(0, Math.min(100, playerEnergy));
  const fillEl = document.getElementById('hudEnergyFill');
  const textEl = document.getElementById('hudEnergyText');
  const pillEl = fillEl.closest('.energy-pill');

  fillEl.style.width = `${playerEnergy}%`;
  textEl.textContent = `${playerEnergy}%`;

  if (playerEnergy < 20) {
    if (pillEl) pillEl.classList.add('low-energy');
    if (lowEnergyAlert && !lowEnergyDismissed) {
      lowEnergyAlert.classList.remove('hidden');
    }
  } else {
    if (pillEl) pillEl.classList.remove('low-energy');
    if (lowEnergyAlert) lowEnergyAlert.classList.add('hidden');
    lowEnergyDismissed = false;
  }
}

function guidePlayerToBed() {
  if (lowEnergyAlert) lowEnergyAlert.classList.add('hidden');
  if (expController.isOpen()) expController.close();
  if (!infoModal.classList.contains('hidden')) closeInfoModal();
  if (isSittingAtLaptop) exitLaptopMode({ silent: true });

  if (currentRoom !== 'home') {
    buildRoom('home');
  }

  // Đưa nhân vật đứng vào vòng tròn cạnh giường, quay mặt về phía giường
  playerPos.set(-1.45, 0, -1.8);
  playerYaw = -Math.PI / 2;
  fpYaw = Math.PI / 2;
  fpPitch = -0.18;
  applyCameraMode(cameraMode, { silent: true });
  showToast('🛏️ Đã về tới giường ngủ! Bấm phím E để ngủ 8 tiếng hồi sức.');
}

if (btnGoToBed) btnGoToBed.addEventListener('click', guidePlayerToBed);
if (btnDismissEnergyAlert) {
  btnDismissEnergyAlert.addEventListener('click', () => {
    lowEnergyDismissed = true;
    if (lowEnergyAlert) lowEnergyAlert.classList.add('hidden');
  });
}


function toggleCeilingLight() {
  isCeilingLightOn = !isCeilingLightOn;
  ceilingLight.visible = isCeilingLightOn;
  const fixture = roomGroup.getObjectByName('ceilingFixture');
  if (fixture) fixture.material.color.setHex(isCeilingLightOn ? 0xffffff : 0x6f7c78);
  showToast(isCeilingLightOn ? '💡 Đã bật công tắc đèn trần' : '🌙 Đã tắt công tắc đèn trần');
}

function triggerSleep8Hours() {
  if (isSleeping) return;
  isSleeping = true;

  const before = getCurrentSimDate();
  const after = new Date(before.getTime() + 8 * 60 * 60 * 1000);
  const overlay = document.getElementById('sleepOverlay');
  document.getElementById('sleepClockDisplay').textContent = `${formatClock(before).slice(0, 5)} → ${formatClock(after).slice(0, 5)}`;
  overlay.classList.remove('hidden');

  setTimeout(() => {
    timeOffsetMs += 8 * 60 * 60 * 1000;
    playerEnergy = 100;
    updateEnergyUI();
    overlay.classList.add('hidden');
    isSleeping = false;
    showToast('☀️ Đã ngủ đủ 8 tiếng! Thể lực phục hồi 100%.');
  }, 2400);
}

const infoModal = document.getElementById('infoModal');
const infoModalKicker = document.getElementById('infoModalKicker');
const infoModalTitle = document.getElementById('infoModalTitle');
const infoModalBody = document.getElementById('infoModalBody');

function openInfoModal(kicker, title, html) {
  infoModalKicker.textContent = kicker;
  infoModalTitle.textContent = title;
  infoModalBody.innerHTML = html;
  infoModal.classList.remove('hidden');
}

function closeInfoModal() {
  infoModal.classList.add('hidden');
}

function exportReportsAsTxt() {
  if (completedReports.length === 0) {
    showToast('Chưa có báo cáo nào để xuất file!');
    return;
  }
  const lines = [
    'BÁO CÁO THỰC HÀNH SINH HỌC 10 (KẾT NỐI TRI THỨC) - BIOLAB 3D V3.0',
    `Ngày xuất: ${new Date().toLocaleString('vi-VN')}`,
    `Số bài đã hoàn thành: ${completedReports.length}/${Object.keys(EXPERIMENT_DB).length}`,
    '================================================================',
    ''
  ];
  completedReports.forEach((r, idx) => {
    lines.push(`${idx + 1}. [Đợt ${r.phase || 1}] ${r.title} (Lưu lúc ${r.time})`);
    lines.push(`   Kết luận: ${r.summary}`);
    lines.push('');
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'BaoCao_ThucHanh_Sinh10_BioLab3D.txt';
  a.click();
  URL.revokeObjectURL(url);
  showToast('📥 Đã tải xuống file Báo cáo thực hành (.txt)!');
}

function renderLaptopScreenContent() {
  redrawLaptop3DScreen();
  const totalCount = Object.keys(EXPERIMENT_DB).length;
  const phaseTitles = {
    1: 'Đợt 1 · Tế bào & Thẩm thấu (Bài 9, 11)',
    2: 'Đợt 2 · Hoạt tính Enzyme (Bài 15)',
    3: 'Đợt 3 · Phân bào & Lên men vi sinh (Bài 18, 23)'
  };

  let bodyHtml = `
    <div class="info-block">
      <div class="report-toolbar">
        <div>
          <h4>Tiến độ thực hành: ${completedReports.length}/${totalCount} bài</h4>
          <p style="font-size:11.5px;color:#4c665d">Lưu tự động từ Phòng thí nghiệm Sinh học 10.</p>
        </div>
        <div class="report-actions">
          <button class="mini-btn primary" id="btnExportTxt" type="button">📥 Xuất .TXT</button>
          <button class="mini-btn" id="btnClearReports" type="button">🗑 Xóa</button>
        </div>
      </div>
    </div>`;

  if (completedReports.length === 0) {
    bodyHtml += `<div class="info-block"><p>Chưa có báo cáo nào được lưu. Hãy sang <strong>Phòng thí nghiệm</strong>, đứng vào vòng tròn từng trạm, bấm <strong>E</strong> làm thí nghiệm rồi chọn <strong>Lưu vào Laptop</strong>!</p></div>`;
  } else {
    [1, 2, 3].forEach((ph) => {
      const group = completedReports.filter((r) => (r.phase || 1) === ph);
      if (group.length === 0) return;
      bodyHtml += `
        <div class="info-block">
          <h4>${phaseTitles[ph]} (${group.length} bài)</h4>
          ${group
            .map(
              (r) => `
              <div class="report-item">
                <strong>✓ ${r.title} <small>(${r.time})</small></strong>
                <p style="margin-top:4px;font-size:12px">${r.summary}</p>
              </div>`
            )
            .join('')}
        </div>`;
    });
  }

  laptopScreenBody.innerHTML = bodyHtml;

  const btnExport = document.getElementById('btnExportTxt');
  const btnClear = document.getElementById('btnClearReports');
  if (btnExport) btnExport.addEventListener('click', exportReportsAsTxt);
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      clearAllReports();
      renderLaptopScreenContent();
      showToast('🗑 Đã xóa toàn bộ báo cáo đã lưu.');
    });
  }
}

function enterLaptopMode() {
  if (isSittingAtLaptop) return;
  preSitPos.copy(playerPos);
  preSitYaw = playerYaw;
  isSittingAtLaptop = true;

  // Đặt nhân vật ngồi ngay ngắn trên ghế quay mặt thẳng về phía Laptop (-Z)
  playerPos.set(1.08, 0, -2.10);
  playerYaw = Math.PI;
  keys.w = keys.s = keys.a = keys.d = false;

  laptopOverlay.classList.remove('hidden', 'collapsed');
  btnToggleLaptopPanel.textContent = 'Thu gọn';
  renderLaptopScreenContent();
  applyCameraMode(cameraMode, { silent: true });
  showToast('💻 Đã ngồi xuống bàn học · Bấm phím 1–4 hoặc V để đổi góc nhìn!');
}

function exitLaptopMode({ silent = false } = {}) {
  if (!isSittingAtLaptop) return;
  isSittingAtLaptop = false;
  laptopOverlay.classList.add('hidden');
  playerPos.copy(preSitPos);
  playerYaw = preSitYaw;
  applyCameraMode(cameraMode, { silent: true });
  if (!silent) showToast('🧍 Đã đứng dậy khỏi bàn học.');
}

function openTextbookModal() {
  openInfoModal(
    'SGK SINH HỌC 10 · KẾT NỐI TRI THỨC',
    'Tài Liệu Thực Hành Trọn Bộ (Đợt 1 · Đợt 2 · Đợt 3)',
    `
    <div class="info-block">
      <h4>Đợt 1 · Bài 9 &amp; Bài 11: Quan sát tế bào &amp; Thẩm thấu</h4>
      <p><strong>Bài 9:</strong> Soi vi khuẩn trong nước dưa muối (nhuộm xanh methylene, cố định trên đèn cồn) và biểu bì vảy hành tây (tế bào nhân thực có thành tế bào và nhân rõ).</p>
      <p><strong>Bài 11:</strong> Co nguyên sinh (lá thài lài tía + NaCl loãng) và phản co nguyên sinh (nhỏ nước cất kéo bằng giấy thấm).</p>
    </div>
    <div class="info-block">
      <h4>Đợt 2 · Bài 15: Một số thí nghiệm về Enzyme</h4>
      <p><strong>Amylase:</strong> Thủy phân tinh bột thành đường tối ưu quanh 37°C, pH ≈ 7 (nhỏ Iodine không còn màu xanh tím).</p>
      <p><strong>Catalase (Khoai tây + H₂O₂):</strong> Lát sống sủi bọt khí O₂ rất mạnh; lát lạnh sủi yếu; lát luộc chín không sủi bọt do biến tính.</p>
      <p><strong>Protease (Bromelain dứa tươi):</strong> Phân hủy khối protein (lòng trắng trứng/thịt) mạnh nhất quanh 45–55°C, pH 5.5–7.</p>
    </div>
    <div class="info-block">
      <h4>Đợt 3 · Bài 18 &amp; Bài 23/27: Phân bào &amp; Lên men vi sinh</h4>
      <p><strong>Nguyên phân &amp; Giảm phân:</strong> Làm tiêu bản đỉnh rễ hành nhuộm đỏ carmine để nhận diện 4 kì nguyên phân; soi tiêu bản cố định giảm phân phân biệt Giảm phân I, II và bộ 4 tế bào con đơn bội (n).</p>
      <p><strong>Lên men lactic:</strong> Vi khuẩn <em>Lactobacillus</em> chuyển đường thành acid lactic giúp sữa đông tụ thành sữa chua (40–45°C, 6–8h) và rau cải lên men kị khí thành dưa chua (25–35°C, 48–72h).</p>
    </div>`
  );
}

function openCabinetModal() {
  openInfoModal(
    'KHO HÓA CHẤT & MẪU VẬT',
    'Danh Mục Chuẩn Bị Trọn Bộ SGK Sinh 10 (Đợt 1–3)',
    `
    <div class="info-block">
      <h4>Đợt 1 · Tế bào &amp; Thẩm thấu</h4>
      <p>• Thuốc nhuộm xanh methylene, dung dịch NaCl loãng (2–10%), nước cất, nước dưa muối, củ hành tây, lá thài lài tía.</p>
    </div>
    <div class="info-block">
      <h4>Đợt 2 · Thực hành Enzyme</h4>
      <p>• Hồ tinh bột 1%, dung dịch Amylase, thuốc thử Iodine (Lugol), dung dịch H₂O₂ 3%, khoai tây (sống, luộc chín, đông lạnh), nước ép dứa tươi (Bromelain), lòng trắng trứng chín, bộ đệm pH 2–11.</p>
    </div>
    <div class="info-block">
      <h4>Đợt 3 · Phân bào &amp; Công nghệ vi sinh</h4>
      <p>• Đầu rễ hành tây non, dung dịch cố định Carnoy, HCl 1N, thuốc nhuộm đỏ carmine/orcein acetic, tiêu bản cố định giảm phân.<br>
      • Sữa tươi/sữa đặc, sữa chua cái (<em>Lactobacillus</em>), rau cải phơi héo, muối hạt, đường, hũ thủy tinh tiệt trùng.</p>
    </div>`
  );
}

function openModelsStatusModal() {
  const rows = Object.entries(modelLoadStatus)
    .map(([path, status]) => {
      const ok = status.includes('Đã nạp');
      return `<div class="model-status-item"><code>${path}</code><span class="${ok ? 'badge-ok' : 'badge-fb'}">${status}</span></div>`;
    })
    .join('');

  openInfoModal(
    'HỆ THỐNG NẠP MÔ HÌNH 3D (GLTFLOADER)',
    'Trạng Thái File .GLB Trong Thư Mục models/',
    `
    <div class="info-block">
      <h4>Cách thay thế mô hình 3D thật</h4>
      <p>Đặt file <code>.glb</code> đúng tên vào thư mục <code>models/characters/</code> hoặc <code>models/props/</code> — ứng dụng sẽ tự nạp thay thế mô hình dự phòng.</p>
    </div>
    <div class="model-status-list">${rows}</div>`
  );
}

const expController = createExperimentController({
  onReportSaved(title) {
    redrawLaptop3DScreen();
    showToast(`💾 Đã lưu báo cáo "${title}" vào Laptop!`);
  },
  onEnergyUsed(cost) {
    playerEnergy = Math.max(0, playerEnergy - cost);
    updateEnergyUI();
  }
});

/* =========================================================
   8. CHUỘT PHẢI XOAY 360° + ZOOM (KHÔNG DÙNG CHUỘT TRÁI TƯƠNG TÁC)
========================================================= */
function isBlockingModalOpen() {
  return (
    !appStarted ||
    isSleeping ||
    !document.getElementById('lobbyOverlay').classList.contains('hidden') ||
    expController.isOpen() ||
    !infoModal.classList.contains('hidden')
  );
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (isBlockingModalOpen()) return;
  if (e.button === 2) {
    camTransition.active = false;
    if (cameraMode === 'fp') {
      isRightRotatingFP = true;
      lastRightX = e.clientX;
      lastRightY = e.clientY;
    }
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (isBlockingModalOpen()) return;
  if (isRightRotatingFP && cameraMode === 'fp') {
    const dx = e.clientX - lastRightX;
    const dy = e.clientY - lastRightY;
    lastRightX = e.clientX;
    lastRightY = e.clientY;

    fpYaw -= dx * 0.0046;
    fpPitch = THREE.MathUtils.clamp(fpPitch - dy * 0.0042, -Math.PI * 0.46, Math.PI * 0.46);
    renderer.domElement.style.cursor = 'grabbing';
  }
});

window.addEventListener('pointerup', (e) => {
  if (e.button === 2) {
    isRightRotatingFP = false;
    renderer.domElement.style.cursor = 'default';
  }
});

renderer.domElement.addEventListener(
  'wheel',
  (e) => {
    if (isBlockingModalOpen()) return;
    camTransition.active = false;
    if (cameraMode === 'fp') {
      e.preventDefault();
      fpFov = THREE.MathUtils.clamp(fpFov + Math.sign(e.deltaY) * 3.0, 28, 76);
      camera.fov = fpFov;
      camera.updateProjectionMatrix();
    }
  },
  { passive: false }
);

/* =========================================================
   9. SỰ KIỆN LOBBY, GÓC NHÌN, LAPTOP & PHÍM TẮT
========================================================= */
document.querySelectorAll('#charGrid .select-card').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#charGrid .select-card').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    showLobbyCharacter(btn.dataset.char);
  });
});

document.querySelectorAll('#sceneGrid .select-card').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#sceneGrid .select-card').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedStartRoom = btn.dataset.scene;
  });
});

document.querySelectorAll('#cameraDock .cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyCameraMode(btn.dataset.cam));
});
document.getElementById('btnCycleCam').addEventListener('click', cycleCameraMode);

document.getElementById('btnStandUpLaptop').addEventListener('click', () => exitLaptopMode());
btnToggleLaptopPanel.addEventListener('click', () => {
  const collapsed = laptopOverlay.classList.toggle('collapsed');
  btnToggleLaptopPanel.textContent = collapsed ? 'Mở màn hình' : 'Thu gọn';
});

document.getElementById('btnStartApp').addEventListener('click', async () => {
  document.getElementById('lobbyOverlay').classList.add('hidden');
  if (playerCharObj) scene.remove(playerCharObj.root);
  playerCharObj = await loadCharacterModel(selectedCharId);
  scene.add(playerCharObj.root);

  playerPos.set(0, 0, 1.5);
  playerYaw = Math.PI;
  buildRoom(selectedStartRoom);

  appStarted = true;
  applyCameraMode('tp', { silent: true });
  controls.target.set(playerPos.x, 1.25, playerPos.z);
  camera.position.set(playerPos.x + 0.65, 2.35, playerPos.z + 3.25);
  camTransition.active = false;
  controls.update();

  showToast(`Chào mừng ${CHARACTER_CATALOG[selectedCharId].name}! Hãy di chuyển vào các vòng tròn xanh và bấm E để thao tác.`);
});

document.getElementById('btnBackLobby').addEventListener('click', () => {
  if (isSittingAtLaptop) exitLaptopMode({ silent: true });
  expController.close();
  closeInfoModal();
  document.getElementById('lobbyOverlay').classList.remove('hidden');
  resizePreview();
});

document.getElementById('btnOpenModelsInfo').addEventListener('click', openModelsStatusModal);
document.getElementById('btnCloseExpModal').addEventListener('click', () => expController.close());
document.getElementById('btnCloseInfoModal').addEventListener('click', closeInfoModal);

const interactPrompt = document.getElementById('interactPrompt');
const interactText = document.getElementById('interactText');
interactPrompt.addEventListener('click', () => {
  if (nearestInteractable && !isSittingAtLaptop) nearestInteractable.onTrigger();
});

window.addEventListener('keydown', (e) => {
  if (!appStarted || isSleeping) return;

  if (e.code === 'Escape') {
    if (expController.isOpen()) expController.close();
    else if (!infoModal.classList.contains('hidden')) closeInfoModal();
    else if (isSittingAtLaptop) exitLaptopMode();
    return;
  }

  if (expController.isOpen() || !infoModal.classList.contains('hidden')) return;

  // Đổi 4 góc nhìn hoạt động cả khi đứng lẫn khi đang ngồi dùng Laptop
  if (e.code === 'KeyV' && !e.repeat) {
    cycleCameraMode();
    return;
  } else if (e.code === 'Digit1' && !e.repeat) {
    applyCameraMode('fp');
    return;
  } else if (e.code === 'Digit2' && !e.repeat) {
    applyCameraMode('tp');
    return;
  } else if (e.code === 'Digit3' && !e.repeat) {
    applyCameraMode('free');
    return;
  } else if (e.code === 'Digit4' && !e.repeat) {
    applyCameraMode('top');
    return;
  }

  if (isSittingAtLaptop) return;

  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.w = true;
  else if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.s = true;
  else if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.a = true;
  else if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.d = true;
  else if (e.code === 'KeyE' && !e.repeat && nearestInteractable) {
    nearestInteractable.onTrigger();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.w = false;
  else if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.s = false;
  else if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.a = false;
  else if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.d = false;
});

window.addEventListener('blur', () => {
  keys.w = keys.s = keys.a = keys.d = false;
  isRightRotatingFP = false;
});

window.addEventListener('resize', () => {
  resizePreview();
  const w = worldWrap.clientWidth;
  const h = worldWrap.clientHeight;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

/* =========================================================
   10. VÒNG LẶP 60FPS
========================================================= */
const clock = new THREE.Clock();
const camForward = new THREE.Vector3();
const camRight = new THREE.Vector3();
const moveDir = new THREE.Vector3();
const fpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
let lastLaptopClockMin = -1;

function updateRealTimeEnvironment() {
  const now = getCurrentSimDate();
  const sky = getSkyPhase(now);
  const str = formatClock(now);

  const lobbyClock = document.getElementById('lobbyClock');
  const lobbySkyStatus = document.getElementById('lobbySkyStatus');
  if (lobbyClock) lobbyClock.textContent = str;
  if (lobbySkyStatus) lobbySkyStatus.textContent = sky.label;

  document.getElementById('hudClock').textContent = str;
  document.getElementById('hudSkyIcon').textContent = sky.isDay ? '☀️' : '🌙';
  document.getElementById('hudTimeMode').textContent =
    timeOffsetMs === 0 ? 'Giờ thực' : `+${Math.round(timeOffsetMs / 3600000)}h sau ngủ`;

  if (now.getMinutes() !== lastLaptopClockMin) {
    lastLaptopClockMin = now.getMinutes();
    redrawLaptop3DScreen();
  }

  if (sky.isDay) {
    const isGolden = sky.hour < 7 || sky.hour >= 17;
    skyBackdrop.material.color.setHex(isGolden ? 0xf2b98a : 0x8ad0f5);
    scene.background.setHex(isGolden ? 0xebcfba : 0xcce7f5);
    sunMesh.visible = true;
    moonMesh.visible = false;
    starsGroup.visible = false;
    sunMoonLight.color.setHex(isGolden ? 0xffcf94 : 0xfff8ea);
    sunMoonLight.intensity = isGolden ? 0.95 : 1.3;
    hemiLight.intensity = isCeilingLightOn ? 0.95 : 0.72;
  } else {
    skyBackdrop.material.color.setHex(0x0b1528);
    scene.background.setHex(0x0b1528);
    sunMesh.visible = false;
    moonMesh.visible = true;
    starsGroup.visible = true;
    sunMoonLight.color.setHex(0x7ca6e8);
    sunMoonLight.intensity = 0.28;
    hemiLight.intensity = isCeilingLightOn ? 0.55 : 0.16;
  }
}

function resolveCollision(nx, nz) {
  let x = THREE.MathUtils.clamp(nx, -4.1, 4.1);
  let z = THREE.MathUtils.clamp(nz, -3.25, 3.25);

  for (const c of colliders) {
    if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) {
      const dLeft = Math.abs(x - c.minX);
      const dRight = Math.abs(c.maxX - x);
      const dBack = Math.abs(z - c.minZ);
      const dFront = Math.abs(c.maxZ - z);
      const m = Math.min(dLeft, dRight, dBack, dFront);
      if (m === dLeft) x = c.minX;
      else if (m === dRight) x = c.maxX;
      else if (m === dBack) z = c.minZ;
      else z = c.maxZ;
    }
  }
  return { x, z };
}

function updateFirstPersonHands(walking, delta, elapsed) {
  if (!fpHands.handsRoot.visible) return;

  if (walking) fpWalkPhase += delta * 9.5;
  fpHands.reachPulse = Math.max(0, fpHands.reachPulse - delta * 3.2);

  const bobY = walking ? Math.abs(Math.sin(fpWalkPhase)) * 0.022 : Math.sin(elapsed * 2.1) * 0.006;
  const bobX = walking ? Math.cos(fpWalkPhase) * 0.018 : 0;

  const lPos = fpHands.leftRest.clone();
  lPos.x += bobX;
  lPos.y += bobY;
  fpHands.leftHand.position.lerp(lPos, 0.2);
  fpHands.leftHand.rotation.set(0.16, -0.18, 0.08);

  const reach = Math.sin(fpHands.reachPulse * Math.PI);
  const rPos = fpHands.rightRest.clone();
  rPos.x -= bobX + reach * 0.07;
  rPos.y += bobY + reach * 0.05;
  rPos.z -= reach * 0.14;
  fpHands.rightHand.position.lerp(rPos, 0.22);
  fpHands.rightHand.rotation.set(0.16 + reach * 0.25, 0.18, -0.08 - reach * 0.12);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  updateRealTimeEnvironment();

  if (!document.getElementById('lobbyOverlay').classList.contains('hidden')) {
    updateCharacterAnim(previewCharObj, 'idle', delta, elapsed);
    previewControls.update();
    previewRenderer.render(previewScene, previewCam);
    return;
  }

  let walking = false;
  if (!isBlockingModalOpen() && !isSittingAtLaptop) {
    const iz = (keys.w ? 1 : 0) - (keys.s ? 1 : 0);
    const ix = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);

    if (iz !== 0 || ix !== 0) {
      camera.getWorldDirection(camForward);
      camForward.y = 0;
      if (camForward.lengthSq() < 0.001) camForward.set(0, 0, -1);
      camForward.normalize();
      camRight.crossVectors(camForward, THREE.Object3D.DEFAULT_UP).normalize();

      moveDir.set(0, 0, 0).addScaledVector(camForward, iz).addScaledVector(camRight, ix).normalize();

      const speed = 3.2;
      const prevX = playerPos.x;
      const prevZ = playerPos.z;
      const next = resolveCollision(playerPos.x + moveDir.x * speed * delta, playerPos.z + moveDir.z * speed * delta);
      const dx = next.x - prevX;
      const dz = next.z - prevZ;

      playerPos.x = next.x;
      playerPos.z = next.z;

      if (Math.hypot(dx, dz) > 0.0008) {
        walking = true;
        if (cameraMode === 'tp') {
          camTransition.active = false;
          camera.position.x += dx;
          camera.position.z += dz;
          controls.target.x += dx;
          controls.target.z += dz;
        }

        const targetYaw = Math.atan2(moveDir.x, moveDir.z);
        let diff = targetYaw - playerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerYaw += diff * Math.min(1, delta * 12);
      }
    }
  }

  if (cameraMode === 'fp') {
    if (isSittingAtLaptop) {
      // Tầm mắt người ngồi hướng trực tiếp vào màn hình Laptop & thấy 2 tay đặt trên bàn phím
      camera.position.lerp(new THREE.Vector3(1.08, 1.24, -2.18), 0.16);
      fpEuler.set(fpPitch, fpYaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(fpEuler);
    } else {
      const headBob = walking ? Math.sin(fpWalkPhase * 2) * 0.032 : 0;
      const charScale = playerCharObj ? playerCharObj.root.scale.y : 1;
      const eyeY = 1.56 * charScale + headBob;
      const forwardX = -Math.sin(fpYaw);
      const forwardZ = -Math.cos(fpYaw);
      camera.position.set(playerPos.x + forwardX * 0.12, eyeY, playerPos.z + forwardZ * 0.12);
      fpEuler.set(fpPitch, fpYaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(fpEuler);
      playerYaw = fpYaw + Math.PI;
    }
  } else {

    if (camTransition.active) {
      camera.position.lerp(camTransition.targetPos, 0.12);
      controls.target.lerp(camTransition.targetLook, 0.12);
      if (
        camera.position.distanceTo(camTransition.targetPos) < 0.03 &&
        controls.target.distanceTo(camTransition.targetLook) < 0.03
      ) {
        camTransition.active = false;
      }
    }
    controls.update();
  }

  if (playerCharObj) {
    playerCharObj.root.position.copy(playerPos);
    playerCharObj.root.rotation.y = playerYaw;
    const animState = isSittingAtLaptop ? 'sit' : walking ? 'walk' : 'idle';
    updateCharacterAnim(playerCharObj, animState, delta, elapsed);
  }
  updateFirstPersonHands(walking, delta, elapsed);

  // Kiểm tra nhân vật đã bước vào vòng tròn gợi ý nào chưa
  let best = null;
  let bestDist = Infinity;
  interactables.forEach((item) => {
    const d = Math.hypot(playerPos.x - item.pos.x, playerPos.z - item.pos.z);
    const inside = !isSittingAtLaptop && d <= item.radius;
    item.ringGroup.scale.setScalar(inside ? 1.16 + Math.sin(elapsed * 6) * 0.06 : 1 + Math.sin(elapsed * 3) * 0.06);
    item.ringMat.color.setHex(inside ? 0x48e0a8 : 0x0f9d6e);
    item.ringMat.opacity = inside ? 0.92 : 0.45;
    item.fillMat.opacity = inside ? 0.32 : 0.1;

    if (inside && d < bestDist) {
      bestDist = d;
      best = item;
    }
  });

  nearestInteractable = best;
  if (best && !isBlockingModalOpen() && !isSittingAtLaptop) {
    interactText.textContent = best.label;
    interactPrompt.classList.remove('hidden');
  } else {
    interactPrompt.classList.add('hidden');
  }

  renderer.render(scene, camera);
}

// Khởi chạy Lobby
resizePreview();
showLobbyCharacter('male');
animate();
