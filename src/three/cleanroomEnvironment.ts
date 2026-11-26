import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { MaterialLibrary } from './materials';

export function buildCleanroomEnvironment(
  scene: THREE.Scene,
  mats: MaterialLibrary,
  isSoftwareGl: boolean
): {
  ledPanels: THREE.Mesh[];
  setWallsVisible: (visible: boolean, isLegacyScenario?: boolean) => void;
} {
  const roomWidth = 26;
  const roomDepth = 18;
  const roomHeight = 6.2;
  const ledPanels: THREE.Mesh[] = [];

  // Group containing all perimeter walls, internal partition walls, windows, and wall-mounted signs
  // so the user can toggle walls on/off for unobstructed 360° inspection
  const wallsGroup = new THREE.Group();
  scene.add(wallsGroup);

  // Subgroup for internal partition walls (X = 2.2m & Z = 3.5m) used only in the 2-room Inline Mix scenario
  const partitionWallsGroup = new THREE.Group();
  wallsGroup.add(partitionWallsGroup);

  // Subgroup for the Legacy Batch scenario header sign on the back wall
  const legacySignGroup = new THREE.Group();
  wallsGroup.add(legacySignGroup);

  // 1. Reflective Gray Epoxy Floor (Piso em Epóxi Cinza Reflexivo — always visible)
  const floorGeo = new THREE.PlaneGeometry(roomWidth, roomDepth);
  const floorMesh = new THREE.Mesh(floorGeo, mats.reflectiveEpoxyFloor);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Subtle floor safety walkway lines (offset Y >= 0.008 + polygonOffset)
  const safetyLineMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.42,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const corridorLine = new THREE.Mesh(
    new THREE.PlaneGeometry(23.0, 0.06),
    safetyLineMat
  );
  corridorLine.rotation.x = -Math.PI / 2;
  corridorLine.position.set(0, 0.008, 3.45);
  scene.add(corridorLine);

  // Sanitary Stainless Steel Floor Drains (Ralos Sanitários Inox)
  [-6.8, -2.3, 5.8].forEach((dx) => {
    const drain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.012, 24),
      mats.brushedStainless304
    );
    drain.position.set(dx, 0.007, 1.5);
    scene.add(drain);
  });

  // 2. Outer Cleanroom Perimeter Walls (inside wallsGroup)
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(roomWidth, roomHeight),
    mats.cleanroomWallPanel
  );
  backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
  backWall.receiveShadow = true;
  wallsGroup.add(backWall);

  const frontWall = new THREE.Mesh(
    new THREE.PlaneGeometry(roomWidth, roomHeight),
    mats.cleanroomWallPanel
  );
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, roomHeight / 2, roomDepth / 2);
  wallsGroup.add(frontWall);

  const leftWall = new THREE.Mesh(
    new THREE.PlaneGeometry(roomDepth, roomHeight),
    mats.cleanroomWallPanel
  );
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
  leftWall.receiveShadow = true;
  wallsGroup.add(leftWall);

  const rightWall = new THREE.Mesh(
    new THREE.PlaneGeometry(roomDepth, roomHeight),
    mats.cleanroomWallPanel
  );
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
  wallsGroup.add(rightWall);

  // Ceiling Plane (inside wallsGroup so hiding walls also opens top view)
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(roomWidth, roomDepth),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = roomHeight;
  wallsGroup.add(ceiling);

  // =========================================================================
  // 3. DIVIDED CLEANROOM PARTITION WALL AT X = +2.20 m
  // Separates Sala 1 (Biorreatores & Dosagem) from Sala 2 (Sala de Envase Automático)
  // =========================================================================
  const divX = 2.2;
  const wallThick = 0.14;

  const divBack = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick, roomHeight, 6.4),
    mats.cleanroomWallPanel
  );
  divBack.position.set(divX, roomHeight / 2, -5.8);
  divBack.castShadow = true;
  divBack.receiveShadow = true;
  partitionWallsGroup.add(divBack);

  const divWinLower = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick, 1.05, 2.8),
    mats.cleanroomWallPanel
  );
  divWinLower.position.set(divX, 0.525, -1.2);
  partitionWallsGroup.add(divWinLower);

  const divWinUpper = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick, roomHeight - 2.85, 2.8),
    mats.cleanroomWallPanel
  );
  divWinUpper.position.set(divX, 2.85 + (roomHeight - 2.85) / 2, -1.2);
  partitionWallsGroup.add(divWinUpper);

  const divWinFrame = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick + 0.03, 1.82, 2.82),
    mats.blackAnodizedArm
  );
  divWinFrame.position.set(divX, 1.95, -1.2);
  partitionWallsGroup.add(divWinFrame);

  const divWinGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.68, 1.68),
    mats.cleanroomWindowGlass
  );
  divWinGlass.rotation.y = Math.PI / 2;
  divWinGlass.position.set(divX, 1.95, -1.2);
  divWinGlass.renderOrder = 2;
  partitionWallsGroup.add(divWinGlass);

  const divMidPillar = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick, roomHeight, 1.25),
    mats.cleanroomWallPanel
  );
  divMidPillar.position.set(divX, roomHeight / 2, 0.825);
  divMidPillar.castShadow = true;
  divMidPillar.receiveShadow = true;
  partitionWallsGroup.add(divMidPillar);

  const divDoorHeader = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick, roomHeight - 2.5, 1.9),
    mats.cleanroomWallPanel
  );
  divDoorHeader.position.set(divX, 2.5 + (roomHeight - 2.5) / 2, 2.4);
  partitionWallsGroup.add(divDoorHeader);

  [1.45, 3.35].forEach((dz) => {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick + 0.04, 2.5, 0.06),
      mats.brushedStainless304
    );
    jamb.position.set(divX, 1.25, dz);
    partitionWallsGroup.add(jamb);
  });

  const divFrontPillar = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick, roomHeight, 0.85),
    mats.cleanroomWallPanel
  );
  divFrontPillar.position.set(divX, roomHeight / 2, 3.775);
  partitionWallsGroup.add(divFrontPillar);

  // =========================================================================
  // 4. FRONT OBSERVATION WINDOW WALL & GRANITE COUNTER CABINETS (Photo 50 Replica)
  // Located at Z = +3.50 m spanning X from -8.8 m to -2.2 m
  // =========================================================================
  const frontPartZ = 3.5;
  const partMinX = -8.8;
  const partMaxX = -2.2;
  const partW = partMaxX - partMinX;
  const partCenterX = (partMinX + partMaxX) / 2;

  const frontPartLower = new THREE.Mesh(
    new THREE.BoxGeometry(partW, 1.05, wallThick),
    mats.cleanroomWallPanel
  );
  frontPartLower.position.set(partCenterX, 0.525, frontPartZ);
  frontPartLower.castShadow = true;
  frontPartLower.receiveShadow = true;
  partitionWallsGroup.add(frontPartLower);

  const frontPartUpper = new THREE.Mesh(
    new THREE.BoxGeometry(partW, roomHeight - 2.75, wallThick),
    mats.cleanroomWallPanel
  );
  frontPartUpper.position.set(
    partCenterX,
    2.75 + (roomHeight - 2.75) / 2,
    frontPartZ
  );
  frontPartUpper.castShadow = true;
  partitionWallsGroup.add(frontPartUpper);

  for (let px = partMinX + 1.1; px < partMaxX; px += 1.1) {
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, roomHeight - 2.75, wallThick + 0.01),
      mats.sanitaryClampMetal
    );
    seam.position.set(px, 2.75 + (roomHeight - 2.75) / 2, frontPartZ);
    partitionWallsGroup.add(seam);
  }

  const mullionPositions: [number, number][] = [
    [-8.5, 0.6],
    [-5.45, 0.7],
    [-2.45, 0.5],
  ];
  mullionPositions.forEach(([mx, mw]) => {
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(mw, 1.7, wallThick),
      mats.cleanroomWallPanel
    );
    mullion.position.set(mx, 1.9, frontPartZ);
    partitionWallsGroup.add(mullion);
  });

  [-7.0, -3.9].forEach((wx) => {
    const winW = 2.4;
    const winH = 1.7;
    const wy = 1.9;

    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.08, 0.07, wallThick + 0.03),
      mats.blackAnodizedArm
    );
    topBar.position.set(wx, wy + winH / 2, frontPartZ);
    const botBar = topBar.clone();
    botBar.position.set(wx, wy - winH / 2, frontPartZ);
    partitionWallsGroup.add(topBar, botBar);

    [-winW / 2, winW / 2].forEach((ox) => {
      const sideBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, winH, wallThick + 0.03),
        mats.blackAnodizedArm
      );
      sideBar.position.set(wx + ox, wy, frontPartZ);
      partitionWallsGroup.add(sideBar);
    });

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(winW - 0.08, winH - 0.08),
      mats.cleanroomWindowGlass
    );
    glass.position.set(wx, wy, frontPartZ);
    glass.renderOrder = 2;
    partitionWallsGroup.add(glass);
  });

  const cabDepth = 0.58;
  const cabHeight = 0.92;
  const cabBody = new THREE.Mesh(
    new THREE.BoxGeometry(partW - 0.2, cabHeight, cabDepth),
    mats.louveredCabinetMaterial
  );
  cabBody.position.set(
    partCenterX,
    cabHeight / 2,
    frontPartZ + wallThick / 2 + cabDepth / 2
  );
  cabBody.castShadow = true;
  cabBody.receiveShadow = true;
  partitionWallsGroup.add(cabBody);

  const graniteTop = new THREE.Mesh(
    new THREE.BoxGeometry(partW - 0.12, 0.045, cabDepth + 0.06),
    mats.graniteCounterMaterial
  );
  graniteTop.position.set(
    partCenterX,
    cabHeight + 0.022,
    frontPartZ + wallThick / 2 + cabDepth / 2
  );
  graniteTop.castShadow = true;
  partitionWallsGroup.add(graniteTop);

  const clockCanvas = document.createElement('canvas');
  clockCanvas.width = 256;
  clockCanvas.height = 112;
  const cCtx = clockCanvas.getContext('2d')!;
  cCtx.fillStyle = '#090d16';
  cCtx.fillRect(0, 0, 256, 112);
  cCtx.strokeStyle = '#334155';
  cCtx.lineWidth = 6;
  cCtx.strokeRect(3, 3, 250, 106);
  cCtx.fillStyle = '#ef4444';
  cCtx.font = '900 68px "JetBrains Mono", monospace';
  cCtx.textAlign = 'center';
  cCtx.textBaseline = 'middle';
  cCtx.fillText('16:06', 128, 58);
  const clockTex = new THREE.CanvasTexture(clockCanvas);
  clockTex.colorSpace = THREE.SRGBColorSpace;

  const digitalClock = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.21, 0.04),
    new THREE.MeshBasicMaterial({ map: clockTex })
  );
  digitalClock.position.set(-3.1, 3.15, frontPartZ + wallThick / 2 + 0.025);
  partitionWallsGroup.add(digitalClock);

  // =========================================================================
  // 5. ROOM IDENTIFICATION SIGNS (Sala 1: Biorreatores | Sala 2: Envase)
  // =========================================================================
  const makeRoomHeaderSign = (title: string, subtitle: string, accent: string) => {
    const sc = document.createElement('canvas');
    sc.width = 1024;
    sc.height = 180;
    const ctx = sc.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1024, 180);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 1012, 168);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 512, 72);

    ctx.fillStyle = accent;
    ctx.font = '600 23px "JetBrains Mono", monospace';
    ctx.fillText(subtitle, 512, 130);

    const tex = new THREE.CanvasTexture(sc);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 1.2),
      new THREE.MeshBasicMaterial({ map: tex })
    );
  };

  const signRoom1 = makeRoomHeaderSign(
    'SALA 01 · BIORREATORES & DOSAGEM EM LINHA DE SACAROSE',
    'BR-101 (5.000 L) · TQ-102 (1.155 L) · MEZANINO GRADEADO · TUBULAÇÃO 2" INOX 316L',
    '#38bdf8'
  );
  signRoom1.position.set(-5.2, 5.15, -roomDepth / 2 + 0.06);
  partitionWallsGroup.add(signRoom1);

  const signRoom2 = makeRoomHeaderSign(
    'SALA 02 · SALA LIMPA DE ENVASE AUTOMÁTICO (BAGS 2 L)',
    'ALIMENTAÇÃO 2" PÓS TT-101 · ENVASADORA AUTOMÁTICA QUALITY · 14 BAGS/MIN',
    '#34d399'
  );
  signRoom2.position.set(7.2, 5.15, -roomDepth / 2 + 0.06);
  partitionWallsGroup.add(signRoom2);

  const signLegacy = makeRoomHeaderSign(
    'SALA 01 · MODELO ANTIGO: PREPARO 3.000 L & BIORREATOR 5.000 L',
    '1. PREPARO 3.000 L · 2. TRANSFERÊNCIA COMPLETA · 3. LIMPEZA CIP & ENVASE',
    '#f59e0b'
  );
  signLegacy.position.set(-5.2, 5.15, -roomDepth / 2 + 0.06);
  legacySignGroup.add(signLegacy);

  // =========================================================================
  // 6. OVERHEAD CLEANROOM LED PANELS & STUDIO PBR LIGHTING RIG
  // =========================================================================
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lightPositionsX = [-7.5, -3.2, 1.0, 6.5];
  const lightPositionsZ = [-1.6, 2.4];

  lightPositionsX.forEach((lx) => {
    lightPositionsZ.forEach((lz) => {
      const fixtureFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.08, 0.85),
        mats.brushedStainless304
      );
      fixtureFrame.position.set(lx, roomHeight - 0.05, lz);
      wallsGroup.add(fixtureFrame);

      const ledSurface = new THREE.Mesh(
        new THREE.PlaneGeometry(2.25, 0.74),
        ledMat
      );
      ledSurface.rotation.x = Math.PI / 2;
      ledSurface.position.set(lx, roomHeight - 0.095, lz);
      wallsGroup.add(ledSurface);
      ledPanels.push(ledSurface);
    });
  });

  // Studio Three-Point + Softbox Lighting Rig (remains active even when walls are hidden)
  const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x334155, 1.2);
  hemiLight.position.set(0, roomHeight, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.25);
  keyLight.position.set(5.5, 9.5, 8.5);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  const d = 13;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 28;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe0f2fe, 1.5);
  rimLight.position.set(-8.0, 6.0, -7.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xf8fafc, 1.0);
  fillLight.position.set(-4.0, 4.2, 9.0);
  scene.add(fillLight);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const softboxConfigs: [number, number, number, number, number][] = [
      [-5.4, 5.5, -1.2, 5.5, 2.2],
      [-1.2, 5.2, 1.4, 4.5, 2.0],
      [6.6, 5.4, 0.8, 4.2, 2.0],
    ];
    softboxConfigs.forEach(([x, y, z, w, h]) => {
      const rectLight = new THREE.RectAreaLight(0xffffff, 4.4, w, h);
      rectLight.position.set(x, y, z);
      rectLight.lookAt(x, 1.5, z - 0.5);
      scene.add(rectLight);
    });
  }

  const setWallsVisible = (visible: boolean, isLegacyScenario = false) => {
    wallsGroup.visible = visible;
    partitionWallsGroup.visible = visible;
    signRoom1.visible = !isLegacyScenario;
    legacySignGroup.visible = visible && isLegacyScenario;
  };

  return { ledPanels, setWallsVisible };
}
