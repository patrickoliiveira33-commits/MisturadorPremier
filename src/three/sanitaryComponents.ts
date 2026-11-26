import * as THREE from 'three';
import { EquipmentId } from '../types/process';
import { MaterialLibrary } from './materials';

// Visual radius for 2" sanitary OD piping in the 3D hall so clamps and valves are clearly readable
export const PIPE_2INCH_RADIUS = 0.044;

export function tagHierarchyWithEquipmentId(
  root: THREE.Object3D,
  equipmentId: EquipmentId
) {
  root.userData.equipmentId = equipmentId;
  root.traverse((child) => {
    child.userData.equipmentId = equipmentId;
  });
}

/**
 * Builds an exact industrial piping CurvePath from polyline waypoints:
 * - Straight sections use exact THREE.LineCurve3 (zero bowing or overshoot)
 * - Corners use smooth THREE.QuadraticBezierCurve3 sanitary elbows
 */
export function buildSanitaryPipeCurvePath(
  waypoints: THREE.Vector3[],
  bendRadius = 0.14
): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  if (waypoints.length < 2) return path;

  if (waypoints.length === 2) {
    path.add(new THREE.LineCurve3(waypoints[0], waypoints[1]));
    return path;
  }

  let currentStart = waypoints[0].clone();

  for (let i = 1; i < waypoints.length - 1; i++) {
    const pPrev = waypoints[i - 1];
    const pCorner = waypoints[i];
    const pNext = waypoints[i + 1];

    const vIn = new THREE.Vector3().subVectors(pCorner, pPrev);
    const vOut = new THREE.Vector3().subVectors(pNext, pCorner);
    const lenIn = vIn.length();
    const lenOut = vOut.length();

    const dirIn = vIn.clone().normalize();
    const dirOut = vOut.clone().normalize();

    // If segments are collinear, no elbow curve needed
    if (dirIn.dot(dirOut) > 0.995) {
      continue;
    }

    const r = Math.min(bendRadius, lenIn * 0.45, lenOut * 0.45);
    const elbowStart = pCorner.clone().addScaledVector(dirIn, -r);
    const elbowEnd = pCorner.clone().addScaledVector(dirOut, r);

    if (currentStart.distanceTo(elbowStart) > 0.005) {
      path.add(new THREE.LineCurve3(currentStart.clone(), elbowStart));
    }

    path.add(new THREE.QuadraticBezierCurve3(elbowStart, pCorner.clone(), elbowEnd));
    currentStart = elbowEnd;
  }

  const lastPt = waypoints[waypoints.length - 1];
  if (currentStart.distanceTo(lastPt) > 0.005) {
    path.add(new THREE.LineCurve3(currentStart, lastPt.clone()));
  }

  return path;
}

/**
 * Creates a floating 3D Instrument / Equipment Tag Billboard with a vertical leader pin.
 * Can be toggled visible/hidden and clicked to inspect the equipment.
 */
export function createEquipmentTag3D(
  tagCode: string,
  shortName: string,
  accentHex: string,
  equipmentId: EquipmentId,
  pinHeight = 0.45
): THREE.Group {
  const group = new THREE.Group();

  // 1. High-contrast Canvas Texture for the 3D Tag Plaque
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  // Dark slate industrial badge background
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 132, 18);
  ctx.fill();

  // Left color bar & border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(6, 6, 18, 132, [18, 0, 0, 18]);
  ctx.fill();

  // Tag Code (e.g., FT-101, P-102, TT-101)
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagCode, 40, 52);

  // Subtitle / Function
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 25px "DM Sans", sans-serif';
  ctx.fillText(shortName, 40, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const spriteMat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(0.95, 0.27, 1);
  sprite.position.y = pinHeight + 0.14;
  group.add(sprite);

  // 2. Vertical Thin Leader Stem & Anchor Dot
  const stemGeo = new THREE.CylinderGeometry(0.004, 0.004, pinHeight, 8);
  const stemMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.y = pinHeight / 2;
  group.add(stem);

  const dotGeo = new THREE.SphereGeometry(0.016, 12, 12);
  const dot = new THREE.Mesh(dotGeo, stemMat);
  dot.position.y = 0;
  group.add(dot);

  tagHierarchyWithEquipmentId(group, equipmentId);
  return group;
}

/**
 * Builds a detailed 6-part Sanitary Tri-Clamp 2" connection
 */
export function createTriClamp2Inch(
  mats: MaterialLibrary,
  axis: 'x' | 'y' | 'z' = 'x'
): THREE.Group {
  const group = new THREE.Group();
  const r = PIPE_2INCH_RADIUS;

  const ferruleGeo = new THREE.CylinderGeometry(r * 1.38, r * 1.38, 0.014, 24);
  const f1 = new THREE.Mesh(ferruleGeo, mats.polishedStainless316L);
  f1.position.y = -0.009;
  const f2 = new THREE.Mesh(ferruleGeo, mats.polishedStainless316L);
  f2.position.y = 0.009;
  group.add(f1, f2);

  const gasketGeo = new THREE.CylinderGeometry(r * 1.41, r * 1.41, 0.006, 24);
  const gasket = new THREE.Mesh(gasketGeo, mats.epdmBlackGasket);
  group.add(gasket);

  const clampRingGeo = new THREE.TorusGeometry(r * 1.42, 0.013, 12, 28);
  clampRingGeo.rotateX(Math.PI / 2);
  const clampRing = new THREE.Mesh(clampRingGeo, mats.sanitaryClampMetal);
  clampRing.castShadow = true;
  group.add(clampRing);

  const lugGeo = new THREE.BoxGeometry(0.024, 0.022, 0.036);
  const lug = new THREE.Mesh(lugGeo, mats.sanitaryClampMetal);
  lug.position.set(0, 0, r * 1.55);
  group.add(lug);

  const boltGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.06, 10);
  boltGeo.rotateZ(Math.PI / 2);
  const bolt = new THREE.Mesh(boltGeo, mats.mirrorChrome);
  bolt.position.set(0.015, 0, r * 1.65);
  group.add(bolt);

  const wingGeo = new THREE.BoxGeometry(0.006, 0.036, 0.016);
  const wing = new THREE.Mesh(wingGeo, mats.mirrorChrome);
  wing.position.set(0.035, 0, r * 1.65);
  group.add(wing);

  if (axis === 'x') {
    group.rotation.z = Math.PI / 2;
  } else if (axis === 'z') {
    group.rotation.x = Math.PI / 2;
  }

  return group;
}

/**
 * Creates a 3D 2" polished stainless steel pipe run using exact straight lines + radiused sanitary elbows,
 * plus an internal coaxial liquid core mesh and returns the exact CurvePath for particle animation.
 */
export function createSanitaryPipeRun(
  points: THREE.Vector3[],
  mats: MaterialLibrary,
  fluidType: 'premier' | 'sucrose' | 'mixed',
  outerPipeMeshes: THREE.Mesh[],
  fluidMeshes: { mesh: THREE.Mesh; type: 'premier' | 'sucrose' | 'mixed' }[],
  bendRadius = 0.14
): { group: THREE.Group; curve: THREE.CurvePath<THREE.Vector3> } {
  const group = new THREE.Group();

  const curve = buildSanitaryPipeCurvePath(points, bendRadius);
  const segments = Math.max(36, points.length * 24);

  const outerGeo = new THREE.TubeGeometry(
    curve,
    segments,
    PIPE_2INCH_RADIUS,
    24,
    false
  );
  const outerMesh = new THREE.Mesh(outerGeo, mats.polishedStainless316L);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  group.add(outerMesh);
  outerPipeMeshes.push(outerMesh);

  const fluidMat =
    fluidType === 'premier'
      ? mats.premierFluidMaterial
      : fluidType === 'sucrose'
      ? mats.sucroseFluidMaterial
      : mats.mixedFluidMaterial;

  // Coaxial internal liquid core (strictly inside the 2" pipe wall)
  const innerGeo = new THREE.TubeGeometry(
    curve,
    segments,
    PIPE_2INCH_RADIUS * 0.68,
    18,
    false
  );
  const innerMesh = new THREE.Mesh(innerGeo, fluidMat);
  innerMesh.visible = false;
  group.add(innerMesh);
  fluidMeshes.push({ mesh: innerMesh, type: fluidType });

  return { group, curve };
}

/**
 * Sanitary Floor Pipe Support Stand with Teardrop Pipe Hanger
 */
export function createPipeSupportStand(
  x: number,
  pipeY: number,
  z: number,
  mats: MaterialLibrary
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const baseGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.02, 20);
  const base = new THREE.Mesh(baseGeo, mats.brushedStainless304);
  base.position.y = 0.01;
  group.add(base);

  const postHeight = Math.max(0.1, pipeY - PIPE_2INCH_RADIUS * 1.2);
  const postGeo = new THREE.CylinderGeometry(0.018, 0.018, postHeight, 16);
  const post = new THREE.Mesh(postGeo, mats.polishedStainless316L);
  post.position.y = postHeight / 2;
  post.castShadow = true;
  group.add(post);

  const collarGeo = new THREE.TorusGeometry(PIPE_2INCH_RADIUS * 1.15, 0.01, 10, 24);
  collarGeo.rotateY(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, mats.sanitaryClampMetal);
  collar.position.y = pipeY;
  group.add(collar);

  return group;
}

/**
 * "QUALITY" Stainless Steel Flow Plate / CIP Distribution Panel (Exact replica from Photo 49)
 */
export function createQualityFlowPanelCIP(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const frameW = 0.88;
  const frameH = 1.68;
  [-frameW / 2, frameW / 2].forEach((fx) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, frameH, 16),
      mats.polishedStainless316L
    );
    leg.position.set(fx, frameH / 2, 0);
    leg.castShadow = true;
    group.add(leg);

    const baseBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.04, 0.56),
      mats.brushedStainless304
    );
    baseBar.position.set(fx, 0.03, 0);
    group.add(baseBar);
  });

  [0.42, 0.88, 1.64].forEach((cy) => {
    const cross = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, frameW + 0.04, 16),
      mats.polishedStainless316L
    );
    cross.rotation.z = Math.PI / 2;
    cross.position.set(0, cy, 0);
    group.add(cross);
  });

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(frameW - 0.06, 0.72, 0.04),
    mats.brushedStainless304
  );
  plate.position.set(0, 1.26, 0);
  plate.castShadow = true;
  group.add(plate);

  const qBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.06),
    mats.qualityBadgeMaterial
  );
  qBadge.position.set(0, 1.54, 0.024);
  group.add(qBadge);

  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(frameW + 0.06, 0.08, 0.36),
    mats.brushedStainless304
  );
  tray.position.set(0, 0.84, 0.14);
  tray.rotation.x = 0.06;
  tray.castShadow = true;
  group.add(tray);

  const portX = [-0.28, 0.0, 0.28];
  const portY = [1.38, 1.12];
  portX.forEach((px, ix) => {
    portY.forEach((py, iy) => {
      const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.11, 20),
        mats.polishedStainless316L
      );
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(px, py, 0.06);
      group.add(nozzle);

      const tc = createTriClamp2Inch(mats, 'z');
      tc.scale.setScalar(0.82);
      tc.position.set(px, py, 0.1);
      group.add(tc);

      if ((ix + iy) % 2 === 0) {
        const blueCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.036, 0.018, 20),
          mats.instrumentBlueHousing
        );
        blueCap.rotation.x = Math.PI / 2;
        blueCap.position.set(px, py, 0.12);
        group.add(blueCap);
      } else {
        const handle = new THREE.Mesh(
          new THREE.BoxGeometry(0.018, 0.13, 0.022),
          mats.instrumentBlueHousing
        );
        handle.position.set(px + 0.04, py + 0.05, 0.08);
        handle.rotation.z = -0.35;
        group.add(handle);
      }
    });
  });

  [-0.25, 0.25].forEach((hx) => {
    const headerPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(PIPE_2INCH_RADIUS * 0.9, PIPE_2INCH_RADIUS * 0.9, 2.8, 20),
      mats.polishedStainless316L
    );
    headerPipe.position.set(hx, 2.1, -0.14);
    headerPipe.castShadow = true;
    group.add(headerPipe);

    const cipTag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.055),
      mats.cipLabelPurpleMaterial
    );
    cipTag.position.set(hx, 2.25, -0.095);
    group.add(cipTag);
  });

  return group;
}

/**
 * V-101: Sanitary Shut-Off Valve (Válvula de Bloqueio Sanitária 2")
 */
export function createSanitaryShutoffValveV101(
  mats: MaterialLibrary
): { group: THREE.Group; statusIndicator: THREE.Mesh } {
  const group = new THREE.Group();

  const bodyGeo = new THREE.CylinderGeometry(
    PIPE_2INCH_RADIUS * 1.45,
    PIPE_2INCH_RADIUS * 1.45,
    0.34,
    24
  );
  bodyGeo.rotateZ(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, mats.polishedStainless316L);
  body.castShadow = true;
  group.add(body);

  const chamberGeo = new THREE.SphereGeometry(PIPE_2INCH_RADIUS * 1.85, 24, 24);
  const chamber = new THREE.Mesh(chamberGeo, mats.polishedStainless316L);
  chamber.castShadow = true;
  group.add(chamber);

  const clampLeft = createTriClamp2Inch(mats, 'x');
  clampLeft.position.x = -0.18;
  const clampRight = createTriClamp2Inch(mats, 'x');
  clampRight.position.x = 0.18;
  group.add(clampLeft, clampRight);

  const neckGeo = new THREE.CylinderGeometry(0.045, 0.06, 0.14, 20);
  const neck = new THREE.Mesh(neckGeo, mats.brushedStainless304);
  neck.position.y = 0.11;
  group.add(neck);

  const bonnetClamp = createTriClamp2Inch(mats, 'y');
  bonnetClamp.scale.setScalar(1.1);
  bonnetClamp.position.y = 0.065;
  group.add(bonnetClamp);

  const actuatorGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.22, 28);
  const actuator = new THREE.Mesh(actuatorGeo, mats.instrumentBlueHousing);
  actuator.position.y = 0.28;
  actuator.castShadow = true;
  group.add(actuator);

  const capGeo = new THREE.SphereGeometry(0.085, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const topCap = new THREE.Mesh(capGeo, mats.polishedStainless316L);
  topCap.position.y = 0.39;
  group.add(topCap);

  const beaconGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.055, 16);
  const statusIndicator = new THREE.Mesh(beaconGeo, mats.greenPushbutton.clone());
  statusIndicator.position.y = 0.48;
  group.add(statusIndicator);

  tagHierarchyWithEquipmentId(group, 'V_101');
  return { group, statusIndicator };
}

/**
 * FT-101 & FT-102: Sanitary Coriolis Mass Flow Meter (2" Tri-Clamp)
 */
export function createCoriolisFlowMeter(
  equipmentId: EquipmentId,
  mats: MaterialLibrary
): THREE.Group {
  const group = new THREE.Group();

  const manifoldGeo = new THREE.CylinderGeometry(
    PIPE_2INCH_RADIUS * 1.35,
    PIPE_2INCH_RADIUS * 1.35,
    0.52,
    24
  );
  manifoldGeo.rotateZ(Math.PI / 2);
  const manifold = new THREE.Mesh(manifoldGeo, mats.polishedStainless316L);
  manifold.castShadow = true;
  group.add(manifold);

  const clampIn = createTriClamp2Inch(mats, 'x');
  clampIn.position.x = -0.26;
  const clampOut = createTriClamp2Inch(mats, 'x');
  clampOut.position.x = 0.26;
  group.add(clampIn, clampOut);

  const uCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.0, 0),
    new THREE.Vector3(-0.15, -0.22, 0),
    new THREE.Vector3(0.0, -0.28, 0),
    new THREE.Vector3(0.15, -0.22, 0),
    new THREE.Vector3(0.18, 0.0, 0),
  ]);
  const uGeo = new THREE.TubeGeometry(uCurve, 32, 0.058, 20, false);
  const uCasing = new THREE.Mesh(uGeo, mats.polishedStainless316L);
  uCasing.castShadow = true;
  group.add(uCasing);

  const webGeo = new THREE.BoxGeometry(0.24, 0.16, 0.06);
  const web = new THREE.Mesh(webGeo, mats.brushedStainless304);
  web.position.set(0, -0.14, 0);
  group.add(web);

  const neckGeo = new THREE.CylinderGeometry(0.025, 0.028, 0.24, 16);
  const neck = new THREE.Mesh(neckGeo, mats.polishedStainless316L);
  neck.position.y = 0.14;
  group.add(neck);

  const headBodyGeo = new THREE.BoxGeometry(0.19, 0.17, 0.15);
  const headBody = new THREE.Mesh(headBodyGeo, mats.instrumentBlueHousing);
  headBody.position.set(0, 0.31, 0);
  headBody.castShadow = true;
  group.add(headBody);

  const bezelGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.03, 24);
  bezelGeo.rotateX(Math.PI / 2);
  const bezel = new THREE.Mesh(bezelGeo, mats.polishedStainless316L);
  bezel.position.set(0, 0.31, 0.075);
  group.add(bezel);

  const lcdGeo = new THREE.CircleGeometry(0.052, 24);
  const lcdMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const lcd = new THREE.Mesh(lcdGeo, lcdMat);
  lcd.position.set(0, 0.31, 0.091);
  group.add(lcd);

  tagHierarchyWithEquipmentId(group, equipmentId);
  return group;
}

/**
 * P-102: Progressive Cavity Sanitary Dosing Pump on Low Stainless Skid over Floor Drain Grate
 */
export function createProgressiveCavityPumpP102(
  mats: MaterialLibrary
): { group: THREE.Group; shaftMesh: THREE.Mesh } {
  const group = new THREE.Group();

  const drainFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.012, 0.42),
    mats.openMeshGratingMaterial
  );
  drainFrame.position.set(0, -0.54, 0);
  group.add(drainFrame);

  const skidW = 0.98;
  const skidD = 0.42;
  const skidY = -0.34;

  const skidPlate = new THREE.Mesh(
    new THREE.BoxGeometry(skidW, 0.045, skidD),
    mats.brushedStainless304
  );
  skidPlate.position.set(0, skidY, 0);
  skidPlate.castShadow = true;
  skidPlate.receiveShadow = true;
  group.add(skidPlate);

  [-0.44, 0.44].forEach((lx) => {
    [-0.17, 0.17].forEach((lz) => {
      const legGeo = new THREE.CylinderGeometry(0.02, 0.026, 0.2, 12);
      const leg = new THREE.Mesh(legGeo, mats.sanitaryClampMetal);
      leg.position.set(lx, skidY - 0.1, lz);
      group.add(leg);
    });
  });

  const whiteShroud = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.28, 0.3),
    mats.whiteIndustrialCoating
  );
  whiteShroud.position.set(-0.24, -0.16, 0);
  whiteShroud.castShadow = true;
  group.add(whiteShroud);

  const vfdBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.11, 0.15),
    mats.brushedStainless304
  );
  vfdBox.position.set(-0.24, 0.035, 0);
  group.add(vfdBox);

  const vfdScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.065, 0.035),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  vfdScreen.position.set(-0.24, 0.04, 0.076);
  group.add(vfdScreen);

  const shaftGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.16, 16);
  shaftGeo.rotateZ(Math.PI / 2);
  const shaftMesh = new THREE.Mesh(shaftGeo, mats.mirrorChrome);
  shaftMesh.position.set(0.02, -0.15, 0);
  group.add(shaftMesh);

  const suctionGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.18, 24);
  suctionGeo.rotateZ(Math.PI / 2);
  const suction = new THREE.Mesh(suctionGeo, mats.polishedStainless316L);
  suction.position.set(0.12, -0.15, 0);
  suction.castShadow = true;
  group.add(suction);

  const statorGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.34, 24);
  statorGeo.rotateZ(Math.PI / 2);
  const stator = new THREE.Mesh(statorGeo, mats.polishedStainless316L);
  stator.position.set(0.32, -0.15, 0);
  stator.castShadow = true;
  group.add(stator);

  const clampIn = createTriClamp2Inch(mats, 'x');
  clampIn.position.set(-0.46, -0.15, 0);
  const clampOut = createTriClamp2Inch(mats, 'x');
  clampOut.position.set(0.5, -0.15, 0);
  group.add(clampIn, clampOut);

  tagHierarchyWithEquipmentId(group, 'P_102');
  return { group, shaftMesh };
}

/**
 * NRV-102: Sanitary Non-Return Check Valve (Válvula de Retenção Sanitária 2")
 */
export function createSanitaryCheckValveNRV102(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const halfGeo1 = new THREE.CylinderGeometry(
    PIPE_2INCH_RADIUS * 1.85,
    PIPE_2INCH_RADIUS * 1.1,
    0.14,
    24
  );
  halfGeo1.rotateZ(Math.PI / 2);
  const leftHalf = new THREE.Mesh(halfGeo1, mats.polishedStainless316L);
  leftHalf.position.x = -0.07;
  leftHalf.castShadow = true;

  const halfGeo2 = new THREE.CylinderGeometry(
    PIPE_2INCH_RADIUS * 1.1,
    PIPE_2INCH_RADIUS * 1.85,
    0.14,
    24
  );
  halfGeo2.rotateZ(Math.PI / 2);
  const rightHalf = new THREE.Mesh(halfGeo2, mats.polishedStainless316L);
  rightHalf.position.x = 0.07;
  rightHalf.castShadow = true;

  group.add(leftHalf, rightHalf);

  const centerClamp = createTriClamp2Inch(mats, 'x');
  centerClamp.scale.setScalar(1.32);

  const inClamp = createTriClamp2Inch(mats, 'x');
  inClamp.position.x = -0.15;

  const outClamp = createTriClamp2Inch(mats, 'x');
  outClamp.position.x = 0.15;

  group.add(centerClamp, inClamp, outClamp);

  tagHierarchyWithEquipmentId(group, 'NRV_102');
  return group;
}

/**
 * INJ-101: Sanitary Y-Connection Sucrose Injection Nozzle (Bico Injetor Sanitário em Y)
 * Main run along X; lateral branch in the Y-Z plane (x = 0) extending to (0, -0.18, +0.22)
 * so it connects collinearly with NRV-102 and FT-102 at X = -1.40!
 */
export function createSanitaryYInjector(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const mainGeo = new THREE.CylinderGeometry(
    PIPE_2INCH_RADIUS * 1.18,
    PIPE_2INCH_RADIUS * 1.18,
    0.42,
    24
  );
  mainGeo.rotateZ(Math.PI / 2);
  const mainTube = new THREE.Mesh(mainGeo, mats.polishedStainless316L);
  mainTube.castShadow = true;
  group.add(mainTube);

  // Lateral branch in Y-Z plane (x = 0) from (0, 0, 0) to (0, -0.18, +0.22)
  const branchCurve = new THREE.LineCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.18, 0.22)
  );
  const branchGeo = new THREE.TubeGeometry(
    branchCurve,
    12,
    PIPE_2INCH_RADIUS * 1.12,
    24,
    false
  );
  const branch = new THREE.Mesh(branchGeo, mats.polishedStainless316L);
  branch.castShadow = true;
  group.add(branch);

  const collarGeo = new THREE.SphereGeometry(PIPE_2INCH_RADIUS * 1.48, 20, 20);
  const collar = new THREE.Mesh(collarGeo, mats.polishedStainless316L);
  group.add(collar);

  const leftClamp = createTriClamp2Inch(mats, 'x');
  leftClamp.position.x = -0.21;
  const rightClamp = createTriClamp2Inch(mats, 'x');
  rightClamp.position.x = 0.21;
  const bottomClamp = createTriClamp2Inch(mats, 'z');
  bottomClamp.position.set(0, -0.18, 0.22);

  group.add(leftClamp, rightClamp, bottomClamp);

  tagHierarchyWithEquipmentId(group, 'INJECTOR_Y');
  return group;
}

/**
 * MX-101: Sanitary Low-Shear Static Mixer (Misturador Estático com Elementos Helicoidais Internos)
 */
export function createStaticMixer(
  mats: MaterialLibrary
): {
  group: THREE.Group;
  outerShell: THREE.Mesh;
  helicalElementsGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const length = 1.25;
  const shellRadius = PIPE_2INCH_RADIUS * 1.45;

  const shellGeo = new THREE.CylinderGeometry(
    shellRadius,
    shellRadius,
    length,
    32,
    1,
    false
  );
  shellGeo.rotateZ(Math.PI / 2);
  const outerShell = new THREE.Mesh(shellGeo, mats.polishedStainless316L);
  outerShell.castShadow = true;
  outerShell.receiveShadow = true;
  group.add(outerShell);

  const helicalElementsGroup = new THREE.Group();
  const numElements = 8;
  const elemLen = (length - 0.14) / numElements;

  for (let i = 0; i < numElements; i++) {
    const startX = -length / 2 + 0.07 + i * elemLen;
    const dir = i % 2 === 0 ? 1 : -1;

    for (let strand = 0; strand < 2; strand++) {
      const phase = strand * Math.PI;
      const pts: THREE.Vector3[] = [];
      const steps = 12;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = startX + t * elemLen;
        const angle = phase + dir * t * Math.PI;
        const r = shellRadius * 0.68;
        pts.push(new THREE.Vector3(x, Math.sin(angle) * r, Math.cos(angle) * r));
      }
      const helixCurve = new THREE.CatmullRomCurve3(pts);
      const helixGeo = new THREE.TubeGeometry(helixCurve, 16, 0.011, 8, false);
      const helixMesh = new THREE.Mesh(helixGeo, mats.mirrorChrome);
      helicalElementsGroup.add(helixMesh);
    }

    const baffleGeo = new THREE.BoxGeometry(elemLen * 0.92, shellRadius * 1.5, 0.006);
    const baffle = new THREE.Mesh(baffleGeo, mats.brushedStainless304);
    baffle.position.x = startX + elemLen / 2;
    baffle.rotation.x = (i * Math.PI) / 2 + Math.PI / 4;
    helicalElementsGroup.add(baffle);
  }
  group.add(helicalElementsGroup);

  const clampIn = createTriClamp2Inch(mats, 'x');
  clampIn.scale.setScalar(1.38);
  clampIn.position.x = -length / 2;

  const clampOut = createTriClamp2Inch(mats, 'x');
  clampOut.scale.setScalar(1.38);
  clampOut.position.x = length / 2;

  [-0.32, 0, 0.32].forEach((rx) => {
    const ringGeo = new THREE.TorusGeometry(shellRadius * 1.03, 0.008, 10, 28);
    ringGeo.rotateY(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, mats.sanitaryClampMetal);
    ring.position.x = rx;
    group.add(ring);
  });

  group.add(clampIn, clampOut);

  tagHierarchyWithEquipmentId(group, 'STATIC_MIXER');
  return { group, outerShell, helicalElementsGroup };
}

/**
 * TT-101: Sanitary Inline Temperature Transmitter with Orange Circular Digital Gauge (Photo 49)
 */
export function createTemperatureTransmitterTT101(
  mats: MaterialLibrary
): THREE.Group {
  const group = new THREE.Group();

  const teeGeo = new THREE.CylinderGeometry(
    PIPE_2INCH_RADIUS * 1.2,
    PIPE_2INCH_RADIUS * 1.2,
    0.28,
    24
  );
  teeGeo.rotateZ(Math.PI / 2);
  const teeBody = new THREE.Mesh(teeGeo, mats.polishedStainless316L);
  teeBody.castShadow = true;
  group.add(teeBody);

  const clampLeft = createTriClamp2Inch(mats, 'x');
  clampLeft.position.x = -0.14;
  const clampRight = createTriClamp2Inch(mats, 'x');
  clampRight.position.x = 0.14;
  group.add(clampLeft, clampRight);

  const wellClamp = createTriClamp2Inch(mats, 'y');
  wellClamp.scale.setScalar(0.85);
  wellClamp.position.y = 0.07;
  group.add(wellClamp);

  const stemGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.22, 16);
  const stem = new THREE.Mesh(stemGeo, mats.polishedStainless316L);
  stem.position.y = 0.18;
  group.add(stem);

  const headGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.075, 32);
  headGeo.rotateX(Math.PI / 2);
  const head = new THREE.Mesh(headGeo, mats.orangeInstrumentHousing);
  head.position.set(0, 0.34, 0);
  head.castShadow = true;
  group.add(head);

  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = 256;
  dialCanvas.height = 256;
  const ctx = dialCanvas.getContext('2d')!;
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(54, 88, 148, 66);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.strokeRect(54, 88, 148, 66);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TT-101', 128, 72);

  ctx.fillStyle = '#0f172a';
  ctx.font = '900 42px "JetBrains Mono", monospace';
  ctx.fillText('30.0°C', 128, 134);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 18px "DM Sans", sans-serif';
  ctx.fillText('Pt100 INOX', 128, 186);

  const dialTex = new THREE.CanvasTexture(dialCanvas);
  dialTex.colorSpace = THREE.SRGBColorSpace;
  const dialFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.082, 28),
    new THREE.MeshBasicMaterial({ map: dialTex })
  );
  dialFace.position.set(0, 0.34, 0.039);
  group.add(dialFace);

  tagHierarchyWithEquipmentId(group, 'TT_101');
  return group;
}

/**
 * Sanitary 2" Wall Pass-Through Flange Set (Passa-Muro Sanitário em Aço Inox 316L)
 */
export function createSanitaryWallPassThrough2Inch(
  mats: MaterialLibrary
): THREE.Group {
  const group = new THREE.Group();

  [-0.08, 0.08].forEach((wx) => {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.016, 28),
      mats.polishedStainless316L
    );
    plate.rotation.z = Math.PI / 2;
    plate.position.x = wx;
    group.add(plate);

    const gasket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.006, 28),
      mats.epdmBlackGasket
    );
    gasket.rotation.z = Math.PI / 2;
    gasket.position.x = wx * 0.9;
    group.add(gasket);
  });

  const tcLeft = createTriClamp2Inch(mats, 'x');
  tcLeft.position.x = -0.16;
  const tcRight = createTriClamp2Inch(mats, 'x');
  tcRight.position.x = 0.16;
  group.add(tcLeft, tcRight);

  return group;
}
