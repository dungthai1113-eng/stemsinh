import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();

export const modelLoadStatus = {};

export const CHARACTER_CATALOG = {
  male: {
    id: 'male',
    name: 'Minh (Nam sinh)',
    file: './models/characters/student_male.glb',
    shirtColor: 0x2b6cb0,
    coatColor: 0xf4f8f7,
    hairColor: 0x1f2328,
    height: 1.72
  },
  female: {
    id: 'female',
    name: 'Linh (Nữ sinh)',
    file: './models/characters/student_female.glb',
    shirtColor: 0x0f9d6e,
    coatColor: 0xffffff,
    hairColor: 0x3b261b,
    height: 1.64
  },
  researcher: {
    id: 'researcher',
    name: 'TS. Khoa (Nhà nghiên cứu)',
    file: './models/characters/researcher.glb',
    shirtColor: 0x1e3a4c,
    coatColor: 0xf7fbfa,
    hairColor: 0x3f464d,
    height: 1.76
  }
};

function normalizeModelToHeight(model, targetHeight) {
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);
  if (size.y > 0.001) {
    const scale = targetHeight / size.y;
    model.scale.multiplyScalar(scale);
  }
  const scaledBox = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= scaledBox.min.y;

  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

/**
 * Dựng nhân vật 3D dự phòng có khớp hông, đầu gối & cánh tay (chạy Idle, Walk và Sit)
 */
export function buildFallbackCharacter(cfg) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const coatMat = new THREE.MeshStandardMaterial({ color: cfg.coatColor, roughness: 0.62 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: cfg.shirtColor, roughness: 0.68 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x26343a, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1a2024 });

  const makeLeg = (x) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(x, 0.82, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.26, 6, 12), pantsMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.37, 0);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.27, 6, 12), pantsMat);
    shin.position.y = -0.18;
    shin.castShadow = true;

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.22), shoeMat);
    shoe.position.set(0, -0.41, 0.04);
    shoe.castShadow = true;

    kneePivot.add(shin, shoe);
    hipPivot.add(thigh, kneePivot);
    return { hipPivot, kneePivot };
  };

  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);

  const torso = new THREE.Group();
  torso.position.set(0, 1.15, 0);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.62, 16), coatMat);
  body.scale.set(1.12, 1, 0.74);
  body.castShadow = true;
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.04), shirtMat);
  inner.position.set(0, 0.02, 0.14);
  torso.add(body, inner);

  const head = new THREE.Group();
  head.position.set(0, 1.6, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), skinMat);
  skull.castShadow = true;
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.set(0, 0.02, -0.01);
  head.add(skull, hair);

  if (cfg.id === 'female') {
    const pony = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 6, 10), hairMat);
    pony.position.set(0, -0.05, -0.15);
    pony.rotation.x = 0.28;
    head.add(pony);
  }
  if (cfg.id === 'researcher') {
    const glasses = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.06, 0.04),
      new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.6 })
    );
    glasses.position.set(0, 0.01, 0.14);
    head.add(glasses);
  }

  const makeArm = (x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.4, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.46, 6, 10), coatMat);
    arm.position.y = -0.26;
    arm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), skinMat);
    hand.position.y = -0.54;
    pivot.add(arm, hand);
    return pivot;
  };

  const leftArm = makeArm(-0.27);
  const rightArm = makeArm(0.27);

  bodyGroup.add(leftLeg.hipPivot, rightLeg.hipPivot, torso, head, leftArm, rightArm);

  const scale = cfg.height / 1.76;
  root.scale.setScalar(scale);

  return {
    root,
    bodyGroup,
    isGLB: false,
    mixer: null,
    actions: {},
    rig: {
      leftHip: leftLeg.hipPivot,
      rightHip: rightLeg.hipPivot,
      leftKnee: leftLeg.kneePivot,
      rightKnee: rightLeg.kneePivot,
      leftArm,
      rightArm,
      torso,
      head
    },
    currentState: 'idle',
    walkPhase: 0
  };
}

/**
 * Tải nhân vật .glb từ models/characters/, tự động kích hoạt Idle / Walk / Sit
 */
export function loadCharacterModel(charId) {
  const cfg = CHARACTER_CATALOG[charId] || CHARACTER_CATALOG.male;

  return new Promise((resolve) => {
    gltfLoader.load(
      cfg.file,
      (gltf) => {
        const wrapper = new THREE.Group();
        const bodyGroup = new THREE.Group();
        const model = gltf.scene;
        normalizeModelToHeight(model, cfg.height);
        bodyGroup.add(model);
        wrapper.add(bodyGroup);

        const mixer = new THREE.AnimationMixer(model);
        const actions = {};
        const clips = gltf.animations || [];

        const idleClip = clips.find((c) => /idle|stand|breath/i.test(c.name)) || clips[0];
        const walkClip = clips.find((c) => /walk|run|move/i.test(c.name)) || clips[1] || clips[0];
        const sitClip = clips.find((c) => /sit|chair|type|typing/i.test(c.name)) || null;

        if (idleClip) actions.idle = mixer.clipAction(idleClip);
        if (walkClip) actions.walk = mixer.clipAction(walkClip);
        if (sitClip) actions.sit = mixer.clipAction(sitClip);
        if (actions.idle) actions.idle.play();

        modelLoadStatus[cfg.file] = 'GLB Đã nạp';
        resolve({
          root: wrapper,
          bodyGroup,
          isGLB: true,
          mixer,
          actions,
          rig: null,
          currentState: 'idle',
          walkPhase: 0
        });
      },
      undefined,
      () => {
        modelLoadStatus[cfg.file] = 'Đang dùng 3D dự phòng';
        resolve(buildFallbackCharacter(cfg));
      }
    );
  });
}

/**
 * Cập nhật chuyển động: hỗ trợ trạng thái 'idle' | 'walk' | 'sit' (hoặc boolean walk)
 */
export function updateCharacterAnim(charObj, stateOrWalking, delta, elapsed) {
  if (!charObj) return;
  const state =
    typeof stateOrWalking === 'string'
      ? stateOrWalking
      : stateOrWalking
      ? 'walk'
      : 'idle';

  if (charObj.isGLB && charObj.mixer) {
    const targetActionKey = state === 'sit' && !charObj.actions.sit ? 'idle' : state;
    if (targetActionKey !== charObj.currentState) {
      const prevAct = charObj.actions[charObj.currentState];
      const nextAct = charObj.actions[targetActionKey];
      if (nextAct) {
        nextAct.reset().fadeIn(0.22).play();
        if (prevAct && prevAct !== nextAct) prevAct.fadeOut(0.22);
      }
      charObj.currentState = targetActionKey;
    }
    if (charObj.bodyGroup) {
      const targetY = state === 'sit' && !charObj.actions.sit ? -0.32 : 0;
      charObj.bodyGroup.position.y = THREE.MathUtils.lerp(charObj.bodyGroup.position.y, targetY, 0.16);
    }
    charObj.mixer.update(delta);
    return;
  }

  if (charObj.rig) {
    const { leftHip, rightHip, leftKnee, rightKnee, leftArm, rightArm, torso, head } = charObj.rig;

    if (state === 'sit') {
      // Hạ hông xuống mặt ghế, gập đùi & đầu gối 90°, đưa 2 tay gõ phím laptop
      charObj.bodyGroup.position.y = THREE.MathUtils.lerp(charObj.bodyGroup.position.y, -0.28, 0.18);
      leftHip.rotation.x = THREE.MathUtils.lerp(leftHip.rotation.x, -1.48, 0.18);
      rightHip.rotation.x = THREE.MathUtils.lerp(rightHip.rotation.x, -1.48, 0.18);
      leftKnee.rotation.x = THREE.MathUtils.lerp(leftKnee.rotation.x, 1.48, 0.18);
      rightKnee.rotation.x = THREE.MathUtils.lerp(rightKnee.rotation.x, 1.48, 0.18);

      const typeL = Math.sin(elapsed * 11) * 0.055;
      const typeR = Math.sin(elapsed * 11 + Math.PI) * 0.055;
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -1.08 + typeL, 0.22);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -1.08 + typeR, 0.22);
      leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.18, 0.18);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.18, 0.18);

      torso.rotation.x = THREE.MathUtils.lerp(torso.rotation.x, 0.09, 0.16);
      torso.position.y = 1.15 + Math.sin(elapsed * 2.2) * 0.008;
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, 0.22, 0.16);
    } else {
      const isWalking = state === 'walk';
      if (isWalking) charObj.walkPhase += delta * 9.5;
      const swing = isWalking ? Math.sin(charObj.walkPhase) * 0.55 : 0;

      charObj.bodyGroup.position.y = THREE.MathUtils.lerp(charObj.bodyGroup.position.y, 0, 0.18);
      leftHip.rotation.x = THREE.MathUtils.lerp(leftHip.rotation.x, swing, 0.22);
      rightHip.rotation.x = THREE.MathUtils.lerp(rightHip.rotation.x, -swing, 0.22);

      const leftBend = isWalking ? Math.max(0, -swing) * 0.55 : 0;
      const rightBend = isWalking ? Math.max(0, swing) * 0.55 : 0;
      leftKnee.rotation.x = THREE.MathUtils.lerp(leftKnee.rotation.x, leftBend, 0.22);
      rightKnee.rotation.x = THREE.MathUtils.lerp(rightKnee.rotation.x, rightBend, 0.22);

      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -swing * 0.75, 0.22);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, swing * 0.75, 0.22);
      leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0, 0.2);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, 0, 0.2);

      torso.rotation.x = THREE.MathUtils.lerp(torso.rotation.x, 0, 0.2);
      torso.position.y = 1.15 + Math.sin(elapsed * 2.4) * 0.012;
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, 0, 0.2);
    }
  }
}

export function mountPropModel({ file, targetHeight, parent, position, rotationY = 0, fallbackBuilder }) {
  const anchor = new THREE.Group();
  anchor.position.copy(position);
  anchor.rotation.y = rotationY;
  parent.add(anchor);

  const fallback = fallbackBuilder();
  anchor.add(fallback);

  const fullPath = `./models/props/${file}`;
  modelLoadStatus[fullPath] = 'Đang dùng 3D dự phòng';

  gltfLoader.load(
    fullPath,
    (gltf) => {
      const model = gltf.scene;
      normalizeModelToHeight(model, targetHeight);
      anchor.remove(fallback);
      anchor.add(model);
      modelLoadStatus[fullPath] = 'GLB Đã nạp';
    },
    undefined,
    () => {
      // Giữ nguyên fallback 3D
    }
  );

  return anchor;
}