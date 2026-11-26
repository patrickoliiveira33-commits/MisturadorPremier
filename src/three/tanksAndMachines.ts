import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import {
  createTriClamp2Inch,
  PIPE_2INCH_RADIUS,
  tagHierarchyWithEquipmentId,
} from './sanitaryComponents';

/**
 * Helper: Builds the authentic overhead utility pipe cluster, blue/orange valves,
 * and "PERIGO - ESPAÇO CONFINADO (EC-071 / EC-069)" portal above each bioreactor dome
 * matching Photos 47 & 48 (`Image__47__7c1668f4.jpg` & `Image__48__74fc3f46.jpg`).
 */
function buildTankOverheadUtilityRack(
  mats: MaterialLibrary,
  topDomeApexY: number,
  signMat: THREE.MeshBasicMaterial
): THREE.Group {
  const rack = new THREE.Group();

  // 1. Stainless Steel Square-Tube Portal Frame straddling the tank dome
  const portalW = 1.45;
  const portalBaseY = topDomeApexY - 0.15;
  const portalTopY = topDomeApexY + 1.05;

  [-portalW / 2, portalW / 2].forEach((px) => {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, portalTopY - portalBaseY, 0.055),
      mats.brushedStainless304
    );
    post.position.set(px, (portalBaseY + portalTopY) / 2, -0.18);
    post.castShadow = true;
    rack.add(post);
  });

  // Horizontal Portal Crossbars
  [portalBaseY + 0.55, portalTopY].forEach((cy) => {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(portalW + 0.12, 0.055, 0.055),
      mats.brushedStainless304
    );
    beam.position.set(0, cy, -0.18);
    beam.castShadow = true;
    rack.add(beam);
  });

  // 2. "PERIGO - PROIBIDA A ENTRADA - RISCO DE MORTE - ESPAÇO CONFINADO" Sign (EC-071 / EC-069)
  const dangerSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.32),
    signMat
  );
  dangerSign.position.set(-0.28, portalBaseY + 0.58, -0.145);
  rack.add(dangerSign);

  // 3. Five Vertical Polished 316L Utility Drop Pipes reaching up to the ceiling (Y = 6.2 m)
  // Represents: ENTRADA VAPOR FILTRADO, ENTRADA ÁGUA RESF., CIP, ÁGUA PROCESSOS, EXAUSTÃO
  const dropPipeOffsets: [number, number, number][] = [
    [-0.52, -0.1, 0.034],
    [-0.24, -0.26, 0.038],
    [0.12, -0.22, 0.042],
    [0.38, -0.12, 0.036],
    [0.58, -0.28, 0.032],
  ];

  dropPipeOffsets.forEach(([dx, dz, pRad], idx) => {
    const pipeLen = 6.2 - portalBaseY;
    const vPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(pRad, pRad, pipeLen, 20),
      mats.polishedStainless316L
    );
    vPipe.position.set(dx, portalBaseY + pipeLen / 2, dz);
    vPipe.castShadow = true;
    rack.add(vPipe);

    // Sanitary Tri-Clamp unions on the drop pipes
    const tc = createTriClamp2Inch(mats, 'y');
    tc.scale.setScalar(0.85);
    tc.position.set(dx, portalBaseY + 0.35 + (idx % 2) * 0.18, dz);
    rack.add(tc);

    // Blue Pneumatic Valve Actuator or Orange Manual Lever Handle (as seen in Photos 47 & 48)
    if (idx % 2 === 0) {
      const blueActuator = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.14, 0.09),
        mats.instrumentBlueHousing
      );
      blueActuator.position.set(dx + 0.06, portalBaseY + 0.55, dz + 0.04);
      rack.add(blueActuator);
    } else {
      const orangeHandle = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.16, 0.028),
        mats.orangeInstrumentHousing
      );
      orangeHandle.position.set(dx + 0.05, portalBaseY + 0.42, dz + 0.05);
      orangeHandle.rotation.z = -0.45;
      rack.add(orangeHandle);
    }
  });

  // 4. Sight Glass Luminaire + Sanitary Pressure Gauge on Top Dome
  const gaugeStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.18, 12),
    mats.polishedStainless316L
  );
  gaugeStem.position.set(0.35, portalBaseY + 0.12, 0.22);
  rack.add(gaugeStem);

  const gaugeDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24),
    mats.polishedStainless316L
  );
  gaugeDial.rotation.x = Math.PI / 2;
  gaugeDial.position.set(0.35, portalBaseY + 0.22, 0.22);
  rack.add(gaugeDial);

  return rack;
}

/**
 * Shared Open-Mesh Stainless Steel Mezzanine Grating Platform (`Y = 2.85 m`)
 * Surrounds both tanks (`BR-101` at X=-7.2, Z=-1.6 and `TQ-102` at X=-3.5, Z=-1.6)
 * exactly like Photos 47 & 48 (`Image__47__7c1668f4.jpg` & `Image__48__74fc3f46.jpg`).
 */
export function createSharedBioreactorMezzanine(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const mezY = 2.85; // Mezzanine deck height where tank support lugs rest

  // Bounds of the Mezzanine in Sala 1 (Bioreactor Room)
  const minX = -10.3;
  const maxX = -1.35;
  const width = maxX - minX; // 8.95 m
  const centerX = (minX + maxX) / 2; // -5.825 m

  const minZ = -4.3;
  const maxZ = 0.28;
  const depth = maxZ - minZ; // 4.58 m
  const centerZ = (minZ + maxZ) / 2; // -2.01 m

  // 1. Structural Stainless Steel Perimeter & Grid I-Beams under the open grating
  const beamH = 0.12;
  const beamY = mezY - beamH / 2;

  // Front & Back main longitudinal beams
  [minZ + 0.06, -1.6, maxZ - 0.06].forEach((bz) => {
    const beamX = new THREE.Mesh(
      new THREE.BoxGeometry(width, beamH, 0.09),
      mats.brushedStainless304
    );
    beamX.position.set(centerX, beamY, bz);
    beamX.castShadow = true;
    beamX.receiveShadow = true;
    group.add(beamX);
  });

  // Cross Z-beams
  [-10.2, -8.85, -5.35, -1.45].forEach((bx) => {
    const beamZ = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, beamH, depth),
      mats.brushedStainless304
    );
    beamZ.position.set(bx, beamY, centerZ);
    beamZ.castShadow = true;
    group.add(beamZ);
  });

  // 2. Open-Bar Stainless Steel Grating Deck Panels (`piso gradeado vazado`)
  // Using alpha-tested open-mesh grating so the user can see through to the lower tanks and epoxy floor!
  const gratePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.08, depth - 0.08),
    mats.openMeshGratingMaterial
  );
  gratePlane.rotation.x = -Math.PI / 2;
  gratePlane.position.set(centerX, mezY + 0.004, centerZ);
  gratePlane.receiveShadow = true;
  group.add(gratePlane);

  // Circular Stainless Steel Curb Collars around BR-101 (-7.2, -1.6) and TQ-102 (-3.5, -1.6)
  const tankCutouts: [number, number, number][] = [
    [-7.2, -1.6, 1.38], // BR-101 5000 L cutout collar
    [-3.5, -1.6, 0.96], // TQ-102 1155 L cutout collar
  ];
  tankCutouts.forEach(([tx, tz, cRad]) => {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(cRad, 0.032, 12, 48),
      mats.brushedStainless304
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(tx, mezY + 0.015, tz);
    group.add(collar);
  });

  // 3. Eight Vertical Stainless Steel Support Columns down to the Reflective Epoxy Floor
  const colXPositions = [-10.15, -8.85, -5.35, -1.5];
  const colZPositions = [minZ + 0.15, maxZ - 0.12];

  colXPositions.forEach((cx) => {
    colZPositions.forEach((cz) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, mezY - beamH, 20),
        mats.polishedStainless316L
      );
      col.position.set(cx, (mezY - beamH) / 2, cz);
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);

      const basePad = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.025, 0.2),
        mats.brushedStainless304
      );
      basePad.position.set(cx, 0.0125, cz);
      group.add(basePad);
    });
  });

  // 4. Sanitary Tubular Stainless Steel Guardrails along the Mezzanine Perimeter
  // Leave a 1.05 m stair landing opening on the front-left (`X` from `-10.1` to `-9.05` at `Z = maxZ`)
  const railHeight = 1.08;
  const railRadius = 0.02;

  const addGuardrailSegment = (x1: number, z1: number, x2: number, z2: number) => {
    const segLen = Math.hypot(x2 - x1, z2 - z1);
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    const angleY = -Math.atan2(z2 - z1, x2 - x1);

    [railHeight, railHeight * 0.52].forEach((rh) => {
      const rail = new THREE.Mesh(
        new THREE.CylinderGeometry(railRadius, railRadius, segLen, 16),
        mats.polishedStainless316L
      );
      rail.rotation.z = Math.PI / 2;
      rail.rotation.y = angleY;
      rail.position.set(midX, mezY + rh, midZ);
      rail.castShadow = true;
      group.add(rail);
    });

    // Toe-board (Rodapé inox)
    const toe = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, 0.12, 0.015),
      mats.brushedStainless304
    );
    toe.rotation.y = angleY;
    toe.position.set(midX, mezY + 0.06, midZ);
    group.add(toe);

    const postCount = Math.max(2, Math.ceil(segLen / 1.45) + 1);
    for (let p = 0; p < postCount; p++) {
      const t = p / (postCount - 1);
      const px = x1 + (x2 - x1) * t;
      const pz = z1 + (z2 - z1) * t;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(railRadius * 1.15, railRadius * 1.15, railHeight + 0.03, 14),
        mats.polishedStainless316L
      );
      post.position.set(px, mezY + railHeight / 2, pz);
      post.castShadow = true;
      group.add(post);
    }
  };

  // Front guardrail along Z = maxZ (from X = -9.05 to X = -1.40)
  addGuardrailSegment(-9.05, maxZ - 0.04, maxX - 0.05, maxZ - 0.04);
  // Right edge guardrail along X = maxX
  addGuardrailSegment(maxX - 0.05, minZ + 0.08, maxX - 0.05, maxZ - 0.04);
  // Left edge guardrail along X = minX
  addGuardrailSegment(minX + 0.06, minZ + 0.08, minX + 0.06, maxZ - 0.04);

  // 5. Inclined Stainless Steel Access Staircase on the Front-Left (`X = -9.58`, `Z = +0.28` to `+3.08`)
  const stairCenterX = -9.58;
  const stairWidth = 0.94;
  const stairHalfW = stairWidth / 2;
  const stairTopZ = maxZ; // +0.28 m
  const stairBottomZ = 3.08; // +3.08 m on the ground floor
  const stairRunZ = stairBottomZ - stairTopZ; // 2.80 m
  const stairRiseY = mezY; // 2.85 m
  const stairLen = Math.hypot(stairRunZ, stairRiseY);
  const stairAngle = Math.atan2(stairRiseY, stairRunZ);

  [-stairHalfW, stairHalfW].forEach((offsetX) => {
    const sx = stairCenterX + offsetX;

    const stringer = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.17, stairLen + 0.1),
      mats.brushedStainless304
    );
    stringer.position.set(sx, stairRiseY / 2, (stairTopZ + stairBottomZ) / 2);
    stringer.rotation.x = stairAngle;
    stringer.castShadow = true;
    group.add(stringer);

    [0.95, 0.48].forEach((hOffset) => {
      const handRail = new THREE.Mesh(
        new THREE.CylinderGeometry(railRadius, railRadius, stairLen + 0.12, 14),
        mats.polishedStainless316L
      );
      handRail.position.set(
        sx,
        stairRiseY / 2 + hOffset,
        (stairTopZ + stairBottomZ) / 2
      );
      handRail.rotation.x = stairAngle + Math.PI / 2;
      group.add(handRail);
    });

    for (let b = 0; b <= 4; b++) {
      const t = b / 4;
      const by = stairRiseY * (1 - t);
      const bz = stairTopZ + stairRunZ * t;
      const baluster = new THREE.Mesh(
        new THREE.CylinderGeometry(railRadius, railRadius, 0.96, 12),
        mats.polishedStainless316L
      );
      baluster.position.set(sx, by + 0.48, bz);
      group.add(baluster);
    }
  });

  // 12 Open-Grating Stainless Steel Steps
  const stepCount = 12;
  for (let s = 1; s <= stepCount; s++) {
    const t = s / (stepCount + 1);
    const stepY = stairRiseY * (1 - t);
    const stepZ = stairTopZ + stairRunZ * t;

    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth - 0.05, 0.03, 0.24),
      mats.polishedStainless316L
    );
    tread.position.set(stairCenterX, stepY, stepZ);
    tread.castShadow = true;
    group.add(tread);
  }

  return group;
}

export interface InternalCipSpraySystem {
  group: THREE.Group;
  jetsGroup: THREE.Group;
  wallFilmMesh: THREE.Mesh;
  bottomPoolMesh: THREE.Mesh;
  updateCip: (active: boolean, elapsed: number) => void;
}

/**
 * Builds an Internal Rotary CIP Spray Ball & Water Jet System that is mathematically
 * clamped inside `radius * 0.78` so no water jet ever protrudes outside the tank wall!
 */
export function createInternalCipSpraySystem(
  radius: number,
  cylinderHeight: number,
  bottomDishY: number,
  topDomeBaseY: number,
  mats: MaterialLibrary
): InternalCipSpraySystem {
  const group = new THREE.Group();

  // Mount the rotary spray ball inside the upper cylinder at y = topDomeBaseY - 0.24
  const sprayBallY = topDomeBaseY - 0.24;

  // Vertical supply tube from top dome apex down to the Spray Ball
  const downTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.42, 16),
    mats.mirrorChrome
  );
  downTube.position.set(0, sprayBallY + 0.21, 0);
  group.add(downTube);

  // Perforated Mirror-Chrome Rotary Spray Ball Sphere
  const sprayBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.078, 24, 24),
    mats.mirrorChrome
  );
  sprayBall.position.set(0, sprayBallY, 0);
  group.add(sprayBall);

  // Rotating group of 18 conical water jets strictly bounded inside `radius * 0.78`
  const jetsGroup = new THREE.Group();
  jetsGroup.position.set(0, sprayBallY, 0);
  jetsGroup.visible = false;
  group.add(jetsGroup);

  const jetMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });

  // Safe inner radial reach: 78% of tank radius so jets never touch or exit the outer shell
  const safeRadialReach = radius * 0.78;

  const jetConfigs: [number, number][] = [
    // Upper ring hitting upper internal wall (pitch = -0.32 rad below horizontal)
    [0, -0.32],
    [Math.PI * 0.25, -0.32],
    [Math.PI * 0.5, -0.32],
    [Math.PI * 0.75, -0.32],
    [Math.PI, -0.32],
    [Math.PI * 1.25, -0.32],
    [Math.PI * 1.5, -0.32],
    [Math.PI * 1.75, -0.32],
    // Mid-lower ring hitting middle internal wall (pitch = -0.68 rad below horizontal)
    [0.2, -0.68],
    [Math.PI * 0.38, -0.68],
    [Math.PI * 0.62, -0.68],
    [Math.PI * 0.88, -0.68],
    [Math.PI * 1.12, -0.68],
    [Math.PI * 1.38, -0.68],
    [Math.PI * 1.62, -0.68],
    [Math.PI * 1.88, -0.68],
  ];

  jetConfigs.forEach(([yaw, pitch]) => {
    // Exact jet length so horizontal projection equals `safeRadialReach` (<= 0.78 * radius)
    const jetLen = safeRadialReach / Math.cos(Math.abs(pitch));
    const jetGeo = new THREE.ConeGeometry(0.028, jetLen, 10, 1, true);
    // Place apex at (0,0,0) (spray ball center) and extend along +Z before rotation
    jetGeo.translate(0, -jetLen / 2, 0);
    jetGeo.rotateX(Math.PI / 2);

    const jetMesh = new THREE.Mesh(jetGeo, jetMat);
    jetMesh.rotation.order = 'YXZ';
    jetMesh.rotation.y = yaw;
    jetMesh.rotation.x = pitch;
    jetsGroup.add(jetMesh);
  });

  // Internal cascading water film on the inner tank wall (radius * 0.91, strictly inside outer shell)
  const wallFilmMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#38bdf8'),
    emissive: new THREE.Color('#0284c7'),
    emissiveIntensity: 0.45,
    roughness: 0.1,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const wallFilmMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      radius * 0.91,
      radius * 0.91,
      cylinderHeight * 0.92,
      36,
      1,
      true
    ),
    wallFilmMat
  );
  wallFilmMesh.position.y = bottomDishY + cylinderHeight * 0.47;
  wallFilmMesh.visible = false;
  group.add(wallFilmMesh);

  // Bottom CIP Rinse Water Vortex Pool (strictly inside bottom dish head)
  const bottomPoolMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.78, radius * 0.35, 0.16, 32),
    wallFilmMat
  );
  bottomPoolMesh.position.y = bottomDishY - 0.08;
  bottomPoolMesh.visible = false;
  group.add(bottomPoolMesh);

  const updateCip = (active: boolean, elapsed: number) => {
    jetsGroup.visible = active;
    wallFilmMesh.visible = active;
    bottomPoolMesh.visible = active;
    if (active) {
      jetsGroup.rotation.y = elapsed * 4.8;
      // Scale between 0.86 and 0.96 (never > 1.0, so jets never exceed safeRadialReach!)
      const pulse = 0.91 + Math.sin(elapsed * 14.0) * 0.05;
      jetsGroup.scale.set(pulse, 1.0, pulse);
      wallFilmMat.opacity = 0.32 + Math.sin(elapsed * 9.0) * 0.08;
    }
  };

  return {
    group,
    jetsGroup,
    wallFilmMesh,
    bottomPoolMesh,
    updateCip,
  };
}

/**
 * BR-101: 5,000 L Polished Stainless Steel Bioreactor (EC-071 — Premier Inoculado 3.842 L, 0,700 bar)
 * Exact visual match to Photos 47 & 48:
 * - Mounted through the mezzanine grating at Y = 2.85 m with 4 heavy stainless steel support brackets
 * - Mirror-polished upper cylinder & torispherical dome emerging above the grating
 * - Tilted mirror-polished sanitary manway lid with central sight glass & swing-bolts
 * - Yellow "ATENÇÃO - SUPERFÍCIE QUENTE NÃO TOQUE" warning sticker on the dome
 * - Overhead utility pipe portal with "PERIGO ESPAÇO CONFINADO EC-071" sign
 * - Internal Rotary CIP Spray Ball with water jets strictly contained inside the tank
 */
export function createBioreactor5000L(
  mats: MaterialLibrary,
  hasCutawayWindow = false
): {
  group: THREE.Group;
  outerShell: THREE.Mesh;
  agitatorGroup: THREE.Group;
  liquidMesh: THREE.Mesh;
  manwayLidPivot: THREE.Group;
  cipSystem: InternalCipSpraySystem;
  maxLiquidHeight: number;
} {
  const group = new THREE.Group();
  const radius = 1.32;
  const cylinderHeight = 2.45;
  const bottomDishY = 0.95; // Cylinder runs from Y = 0.95m to Y = 3.40m (emerging 0.55m above the Y=2.85m grating!)
  const mezY = 2.85;

  // 1. Soft Radial Contact Shadow on Epoxy Floor
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.8),
    mats.contactShadowMaterial
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  group.add(shadowPlane);

  // 2. Four Lower Tubular Stainless Steel Legs + 4 Mezzanine Grating Support Brackets (Orelhas de Apoio - Fotos 47/48)
  const legRadius = 0.068;
  const legHeight = bottomDishY + 0.35;
  const lugAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];

  lugAngles.forEach((angle) => {
    const lx = Math.cos(angle) * (radius * 0.84);
    const lz = Math.sin(angle) * (radius * 0.84);

    const legGeo = new THREE.CylinderGeometry(legRadius, legRadius * 0.9, legHeight, 20);
    const leg = new THREE.Mesh(legGeo, mats.polishedStainless316L);
    leg.position.set(lx, legHeight / 2, lz);
    leg.castShadow = true;
    group.add(leg);

    const footGeo = new THREE.CylinderGeometry(0.13, 0.14, 0.035, 24);
    const foot = new THREE.Mesh(footGeo, mats.brushedStainless304);
    foot.position.set(lx, 0.018, lz);
    group.add(foot);

    // Heavy Stainless Steel Mezzanine Mounting Bracket (Orelha/Sapata de Apoio na Grade Y = 2.85m - Foto 47/48)
    const lugGroup = new THREE.Group();
    lugGroup.position.set(
      Math.cos(angle) * (radius + 0.08),
      mezY + 0.08,
      Math.sin(angle) * (radius + 0.08)
    );
    lugGroup.rotation.y = -angle;

    const lugBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.035, 0.22),
      mats.brushedStainless304
    );
    lugBase.position.y = -0.06;
    lugGroup.add(lugBase);

    // Dual vertical gusset ribs welded to tank wall
    [-0.065, 0.065].forEach((gz) => {
      const gusset = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.18, 0.02),
        mats.brushedStainless304
      );
      gusset.position.set(-0.02, 0.02, gz);
      lugGroup.add(gusset);
    });

    // Anchor bolts
    [-0.07, 0.07].forEach((bz) => {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10),
        mats.mirrorChrome
      );
      bolt.position.set(0.05, -0.04, bz);
      lugGroup.add(bolt);
    });

    group.add(lugGroup);
  });

  // 3. Bottom Torispherical Dish Head
  const bottomDomeGeo = new THREE.SphereGeometry(
    radius,
    40,
    20,
    0,
    Math.PI * 2,
    Math.PI / 2,
    Math.PI / 2
  );
  bottomDomeGeo.scale(1, 0.42, 1);
  const bottomDome = new THREE.Mesh(bottomDomeGeo, mats.polishedStainless316L);
  bottomDome.position.y = bottomDishY;
  bottomDome.castShadow = true;
  group.add(bottomDome);

  // 4. Main Cylindrical Polished 316L Vessel Shell
  const shellGeo = new THREE.CylinderGeometry(
    radius,
    radius,
    cylinderHeight,
    48,
    1,
    hasCutawayWindow,
    hasCutawayWindow ? Math.PI * 0.32 : 0,
    hasCutawayWindow ? Math.PI * 1.36 : Math.PI * 2
  );
  const shellMat = hasCutawayWindow
    ? (() => {
        const m = mats.polishedStainless316L.clone();
        m.side = THREE.DoubleSide;
        return m;
      })()
    : mats.polishedStainless316L;
  const outerShell = new THREE.Mesh(shellGeo, shellMat);
  outerShell.position.y = bottomDishY + cylinderHeight / 2;
  outerShell.castShadow = true;
  outerShell.receiveShadow = true;
  group.add(outerShell);

  if (hasCutawayWindow) {
    const frontWindowGeo = new THREE.CylinderGeometry(
      radius,
      radius,
      cylinderHeight,
      32,
      1,
      true,
      -Math.PI * 0.32,
      Math.PI * 0.64
    );
    const frontWindow = new THREE.Mesh(frontWindowGeo, mats.xrayVesselGlass);
    frontWindow.position.y = bottomDishY + cylinderHeight / 2;
    group.add(frontWindow);
  }

  // 5. Top Torispherical Mirror-Polished Dome Head (emerges above the Y = 2.85m grating)
  const topDomeBaseY = bottomDishY + cylinderHeight; // 3.40 m
  const topDomeGeo = new THREE.SphereGeometry(
    radius,
    44,
    22,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2
  );
  topDomeGeo.scale(1, 0.44, 1);
  const topDome = new THREE.Mesh(topDomeGeo, mats.polishedStainless316L);
  topDome.position.y = topDomeBaseY;
  topDome.castShadow = true;
  group.add(topDome);

  const topY = topDomeBaseY + radius * 0.44; // ~3.98 m

  // Yellow "ATENÇÃO - SUPERFÍCIE QUENTE NÃO TOQUE" Sticker on Front-Right of Top Dome (Photos 47 & 48)
  const hotSticker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.13),
    mats.hotSurfaceDecalMaterial
  );
  hotSticker.position.set(0.52, topDomeBaseY + 0.24, 0.92);
  hotSticker.rotation.x = -0.55;
  hotSticker.rotation.y = 0.42;
  group.add(hotSticker);

  // 6. Tilted Front Sanitary Manway (Tampa / Boca de Visita Espelhada c/ Visor Central - Fotos 47 & 48)
  const mwGroup = new THREE.Group();
  mwGroup.position.set(-0.34, topDomeBaseY + 0.34, 0.68);
  mwGroup.rotation.x = 0.46; // Tilted forward toward operator on the mezzanine grating
  mwGroup.rotation.z = 0.18;

  const manwayNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.29, 0.18, 32),
    mats.polishedStainless316L
  );
  manwayNeck.castShadow = true;
  mwGroup.add(manwayNeck);

  const mwGasket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.305, 0.305, 0.014, 32),
    mats.epdmBlackGasket
  );
  mwGasket.position.y = 0.09;
  mwGroup.add(mwGasket);

  const mwInnerBore = new THREE.Mesh(
    new THREE.CircleGeometry(0.25, 28),
    mats.premierFluidMaterial
  );
  mwInnerBore.rotation.x = -Math.PI / 2;
  mwInnerBore.position.y = 0.08;
  mwGroup.add(mwInnerBore);

  // Articulated Hinge Pivot so the user can open/close the Bioreactor Lid
  const manwayLidPivot = new THREE.Group();
  manwayLidPivot.position.set(0.29, 0.095, 0);

  const manwayLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.31, 0.036, 32),
    mats.mirrorChrome
  );
  manwayLid.position.set(-0.29, 0.015, 0);
  manwayLid.castShadow = true;
  manwayLidPivot.add(manwayLid);

  // Central Circular Sight Glass in the center of the Manway Lid (exact detail from Photos 47 & 48!)
  const centerSightRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.048, 24),
    mats.sanitaryClampMetal
  );
  centerSightRing.position.set(-0.29, 0.02, 0);
  manwayLidPivot.add(centerSightRing);

  const centerSightGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.062, 0.052, 24),
    mats.premierFluidMaterial
  );
  centerSightGlass.position.set(-0.29, 0.022, 0);
  manwayLidPivot.add(centerSightGlass);

  // Stainless Handle on Manway Lid
  const lidHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.012, 10, 24, Math.PI),
    mats.polishedStainless316L
  );
  lidHandle.position.set(-0.48, 0.03, 0);
  manwayLidPivot.add(lidHandle);

  mwGroup.add(manwayLidPivot);

  // 6 Swing-Bolts around the Manway Collar
  for (let sb = 0; sb < 6; sb++) {
    const sbAngle = (sb * Math.PI * 2) / 6 + 0.25;
    const bx = Math.cos(sbAngle) * 0.305;
    const bz = Math.sin(sbAngle) * 0.305;
    const boltStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.085, 10),
      mats.mirrorChrome
    );
    boltStem.position.set(bx, 0.095, bz);
    mwGroup.add(boltStem);
  }

  group.add(mwGroup);

  // 7. Overhead Utility Pipe Portal + "PERIGO ESPAÇO CONFINADO EC-071" Sign (Photos 47 & 48)
  const utilityRack = buildTankOverheadUtilityRack(
    mats,
    topY,
    mats.confinedSpaceSignEC071
  );
  group.add(utilityRack);

  // 8. Internal Premier Inoculado Liquid Column (bottom-anchored for dynamic Y scaling)
  const liquidGeo = new THREE.CylinderGeometry(
    radius * 0.95,
    radius * 0.95,
    1.0,
    40
  );
  liquidGeo.translate(0, 0.5, 0);
  const liquidMesh = new THREE.Mesh(
    liquidGeo,
    mats.premierFluidMaterial.clone()
  );
  liquidMesh.position.y = bottomDishY;
  liquidMesh.scale.y = cylinderHeight * 0.768;
  group.add(liquidMesh);

  // 8B. Internal Rotary CIP Spray Ball & Contained Water Jets
  const cipSystem = createInternalCipSpraySystem(
    radius,
    cylinderHeight,
    bottomDishY,
    topDomeBaseY,
    mats
  );
  group.add(cipSystem.group);

  // 9. Internal Low-Shear Mechanical Impeller Shaft & Dual Blades
  const agitatorGroup = new THREE.Group();
  agitatorGroup.position.y = topDomeBaseY;

  const shaftLen = cylinderHeight + 0.2;
  const shaftGeo = new THREE.CylinderGeometry(0.038, 0.038, shaftLen, 16);
  const shaft = new THREE.Mesh(shaftGeo, mats.mirrorChrome);
  shaft.position.y = -shaftLen / 2;
  agitatorGroup.add(shaft);

  [-cylinderHeight + 0.25, -cylinderHeight * 0.55].forEach((impY) => {
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.08, 20),
      mats.mirrorChrome
    );
    hub.position.y = impY;
    agitatorGroup.add(hub);

    for (let b = 0; b < 3; b++) {
      const bladeAngle = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.14, 0.018),
        mats.mirrorChrome
      );
      blade.position.set(
        Math.cos(bladeAngle) * 0.36,
        impY,
        Math.sin(bladeAngle) * 0.36
      );
      blade.rotation.y = -bladeAngle;
      blade.rotation.x = Math.PI / 6;
      agitatorGroup.add(blade);
    }
  });
  group.add(agitatorGroup);

  // 10. Bottom-Front 2" Sanitary Discharge Nozzle towards the Premier Line (`Z = +0.8 m`, `Y = 1.25 m`)
  const nozzleGeo = new THREE.CylinderGeometry(
    PIPE_2INCH_RADIUS,
    PIPE_2INCH_RADIUS,
    0.45,
    24
  );
  nozzleGeo.rotateX(Math.PI / 2);
  const nozzle = new THREE.Mesh(nozzleGeo, mats.polishedStainless316L);
  nozzle.position.set(0, 1.25, radius + 0.18);
  group.add(nozzle);

  const outletClamp = createTriClamp2Inch(mats, 'z');
  outletClamp.position.set(0, 1.25, radius + 0.4);
  group.add(outletClamp);

  tagHierarchyWithEquipmentId(group, 'BIOREACTOR_101');
  return {
    group,
    outerShell,
    agitatorGroup,
    liquidMesh,
    manwayLidPivot,
    cipSystem,
    maxLiquidHeight: cylinderHeight,
  };
}

/**
 * TQ-102: Polished Stainless Steel Sugar / Sucrose Tank (EC-069)
 * Positioned right beside BR-101 in the same mezzanine grating floor (`x = -3.5, z = -1.6`),
 * matching the second tank in Photos 47 & 48!
 */
export function createSucroseTank1155L(
  mats: MaterialLibrary,
  hasCutawayWindow = false,
  customRadius = 0.92
): {
  group: THREE.Group;
  outerShell: THREE.Mesh;
  liquidMesh: THREE.Mesh;
  agitatorGroup: THREE.Group;
  cipSystem: InternalCipSpraySystem;
  maxLiquidHeight: number;
} {
  const group = new THREE.Group();
  const radius = customRadius;
  const cylinderHeight = 2.35;
  const bottomDishY = 0.95; // Emerges above the Y = 2.85 m mezzanine grating just like Photo 48!
  const mezY = 2.85;

  // 1. Contact Shadow on Epoxy Floor
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    mats.contactShadowMaterial
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  group.add(shadowPlane);

  // 2. Four Sanitary Tubular Legs + 4 Mezzanine Grating Support Brackets (Orelhas de Apoio - Foto 48)
  const legHeight = bottomDishY + 0.25;
  [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((angle) => {
    const lx = Math.cos(angle) * (radius * 0.82);
    const lz = Math.sin(angle) * (radius * 0.82);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.045, legHeight, 18),
      mats.polishedStainless316L
    );
    leg.position.set(lx, legHeight / 2, lz);
    leg.castShadow = true;
    group.add(leg);

    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.11, 0.03, 20),
      mats.brushedStainless304
    );
    foot.position.set(lx, 0.015, lz);
    group.add(foot);

    // Mezzanine Grating Support Bracket at Y = 2.85 m
    const lugGroup = new THREE.Group();
    lugGroup.position.set(
      Math.cos(angle) * (radius + 0.07),
      mezY + 0.07,
      Math.sin(angle) * (radius + 0.07)
    );
    lugGroup.rotation.y = -angle;

    const lugBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.03, 0.18),
      mats.brushedStainless304
    );
    lugBase.position.y = -0.05;
    lugGroup.add(lugBase);

    [-0.05, 0.05].forEach((gz) => {
      const gusset = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.15, 0.018),
        mats.brushedStainless304
      );
      gusset.position.set(-0.02, 0.02, gz);
      lugGroup.add(gusset);
    });

    group.add(lugGroup);
  });

  // 3. Bottom & Top Torispherical Heads
  const bottomDomeGeo = new THREE.SphereGeometry(
    radius,
    36,
    18,
    0,
    Math.PI * 2,
    Math.PI / 2,
    Math.PI / 2
  );
  bottomDomeGeo.scale(1, 0.42, 1);
  const bottomDome = new THREE.Mesh(bottomDomeGeo, mats.polishedStainless316L);
  bottomDome.position.y = bottomDishY;
  bottomDome.castShadow = true;
  group.add(bottomDome);

  // 4. Main Cylindrical Polished 316L Shell
  const shellGeo = new THREE.CylinderGeometry(
    radius,
    radius,
    cylinderHeight,
    44,
    1,
    hasCutawayWindow,
    hasCutawayWindow ? Math.PI * 0.32 : 0,
    hasCutawayWindow ? Math.PI * 1.36 : Math.PI * 2
  );
  const shellMat = hasCutawayWindow
    ? (() => {
        const m = mats.polishedStainless316L.clone();
        m.side = THREE.DoubleSide;
        return m;
      })()
    : mats.polishedStainless316L;
  const outerShell = new THREE.Mesh(shellGeo, shellMat);
  outerShell.position.y = bottomDishY + cylinderHeight / 2;
  outerShell.castShadow = true;
  outerShell.receiveShadow = true;
  group.add(outerShell);

  if (hasCutawayWindow) {
    const frontWindowGeo = new THREE.CylinderGeometry(
      radius,
      radius,
      cylinderHeight,
      32,
      1,
      true,
      -Math.PI * 0.32,
      Math.PI * 0.64
    );
    const frontWindow = new THREE.Mesh(frontWindowGeo, mats.xrayVesselGlass);
    frontWindow.position.y = bottomDishY + cylinderHeight / 2;
    group.add(frontWindow);
  }

  const topDomeBaseY = bottomDishY + cylinderHeight; // 3.30 m
  const topDomeGeo = new THREE.SphereGeometry(
    radius,
    36,
    18,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2
  );
  topDomeGeo.scale(1, 0.42, 1);
  const topDome = new THREE.Mesh(topDomeGeo, mats.polishedStainless316L);
  topDome.position.y = topDomeBaseY;
  topDome.castShadow = true;
  group.add(topDome);

  const topY = topDomeBaseY + radius * 0.42;

  // Yellow "ATENÇÃO - SUPERFÍCIE QUENTE NÃO TOQUE" Sticker on Dome (Photo 48)
  const hotSticker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.11),
    mats.hotSurfaceDecalMaterial
  );
  hotSticker.position.set(0.38, topDomeBaseY + 0.18, 0.65);
  hotSticker.rotation.x = -0.52;
  hotSticker.rotation.y = 0.4;
  group.add(hotSticker);

  // 5. Tilted Mirror-Polished Sanitary Manway with Sight Glass on Front of TQ-102 Dome (Photo 48)
  const mwGroup = new THREE.Group();
  mwGroup.position.set(-0.24, topDomeBaseY + 0.25, 0.48);
  mwGroup.rotation.x = 0.45;
  mwGroup.rotation.z = 0.15;

  const mwNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.23, 0.15, 28),
    mats.polishedStainless316L
  );
  mwGroup.add(mwNeck);

  const mwLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.25, 0.03, 28),
    mats.mirrorChrome
  );
  mwLid.position.y = 0.09;
  mwGroup.add(mwLid);

  const mwSight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20),
    mats.sucroseFluidMaterial
  );
  mwSight.position.y = 0.095;
  mwGroup.add(mwSight);

  group.add(mwGroup);

  // 6. Overhead Utility Pipe Portal + "PERIGO ESPAÇO CONFINADO EC-069" Sign (Photo 48)
  const utilityRack = buildTankOverheadUtilityRack(
    mats,
    topY,
    mats.confinedSpaceSignEC069
  );
  utilityRack.scale.setScalar(0.88);
  group.add(utilityRack);

  // 7. Internal Amber Sugar / Sucrose Solution (bottom-anchored for dynamic Y scaling)
  const liquidGeo = new THREE.CylinderGeometry(
    radius * 0.95,
    radius * 0.95,
    1.0,
    36
  );
  liquidGeo.translate(0, 0.5, 0);
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.sucroseFluidMaterial);
  liquidMesh.position.y = bottomDishY;
  liquidMesh.scale.y = cylinderHeight * 0.78;
  group.add(liquidMesh);

  // 7B. Internal Agitator Shaft & Impellers inside the Sugar Tank
  const agitatorGroup = new THREE.Group();
  agitatorGroup.position.y = topDomeBaseY;
  const shaftLen = cylinderHeight + 0.15;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, shaftLen, 16),
    mats.mirrorChrome
  );
  shaft.position.y = -shaftLen / 2;
  agitatorGroup.add(shaft);

  [-cylinderHeight + 0.25, -cylinderHeight * 0.55].forEach((impY) => {
    for (let b = 0; b < 3; b++) {
      const ang = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.11, 0.015),
        mats.mirrorChrome
      );
      blade.position.set(Math.cos(ang) * 0.26, impY, Math.sin(ang) * 0.26);
      blade.rotation.y = -ang;
      blade.rotation.x = Math.PI / 6;
      agitatorGroup.add(blade);
    }
  });
  group.add(agitatorGroup);

  // 7C. Internal Rotary CIP Spray Ball & Contained Water Jets (never exits the tank wall!)
  const cipSystem = createInternalCipSpraySystem(
    radius,
    cylinderHeight,
    bottomDishY,
    topDomeBaseY,
    mats
  );
  group.add(cipSystem.group);

  // 8. Bottom Discharge Nozzle + Tri-Clamp 2"
  const dischargePipe = new THREE.Mesh(
    new THREE.CylinderGeometry(PIPE_2INCH_RADIUS, PIPE_2INCH_RADIUS, 0.36, 20),
    mats.polishedStainless316L
  );
  dischargePipe.position.set(0, bottomDishY - radius * 0.42 - 0.12, 0);
  group.add(dischargePipe);

  const bottomClamp = createTriClamp2Inch(mats, 'y');
  bottomClamp.position.set(0, bottomDishY - radius * 0.42 - 0.06, 0);
  group.add(bottomClamp);

  tagHierarchyWithEquipmentId(group, 'TANK_SUCROSE_102');
  return {
    group,
    outerShell,
    liquidMesh,
    agitatorGroup,
    cipSystem,
    maxLiquidHeight: cylinderHeight,
  };
}

/**
 * ENV-101: Automatic Bag-in-Box / Pouch Filling Machine (Exact 3D Replica of Image 2 — "QUALITY")
 * Installed in the separate Sala de Envase Automático (`X > 2.2 m`).
 */
export function createAutomaticFillingMachine(
  mats: MaterialLibrary
): {
  group: THREE.Group;
  fillingNozzleAssembly: THREE.Group;
  bagsGroup: THREE.Group;
} {
  const group = new THREE.Group();

  const width = 2.05;
  const depth = 1.75;
  const frameHeight = 2.12;
  const hoodHeight = 0.88;
  const footHeight = 0.12;

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 1.0, depth + 1.0),
    mats.contactShadowMaterial
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  group.add(shadowPlane);

  const postXPositions = [-width / 2, 0.18, width / 2];
  const postZPositions = [-depth / 2, depth / 2];

  postXPositions.forEach((px) => {
    postZPositions.forEach((pz) => {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.075, 0.03, 20),
        mats.epdmBlackGasket
      );
      pad.position.set(px, 0.015, pz);
      group.add(pad);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, footHeight, 14),
        mats.mirrorChrome
      );
      stem.position.set(px, footHeight / 2 + 0.02, pz);
      group.add(stem);

      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.068, frameHeight, 0.068),
        mats.polishedStainless316L
      );
      post.position.set(px, footHeight + frameHeight / 2, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      group.add(post);
    });
  });

  const lowerBeamY = footHeight + 0.06;
  const midBeamY = footHeight + 0.82;
  const topFrameY = footHeight + frameHeight;

  [lowerBeamY, topFrameY].forEach((by) => {
    [-depth / 2, depth / 2].forEach((bz) => {
      const beamX = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.068, 0.072, 0.068),
        mats.polishedStainless316L
      );
      beamX.position.set(0, by, bz);
      beamX.castShadow = true;
      group.add(beamX);
    });
    postXPositions.forEach((bx) => {
      const beamZ = new THREE.Mesh(
        new THREE.BoxGeometry(0.068, 0.072, depth + 0.068),
        mats.polishedStainless316L
      );
      beamZ.position.set(bx, by, 0);
      beamZ.castShadow = true;
      group.add(beamZ);
    });
  });

  const hoodCenterY = topFrameY + hoodHeight / 2;
  const hoodBox = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, hoodHeight, depth + 0.08),
    mats.brushedStainless304
  );
  hoodBox.position.set(0, hoodCenterY, 0);
  hoodBox.castShadow = true;
  hoodBox.receiveShadow = true;
  group.add(hoodBox);

  [-width * 0.22, width * 0.22].forEach((sx) => {
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, hoodHeight + 0.01, depth + 0.09),
      mats.sanitaryClampMetal
    );
    seam.position.set(sx, hoodCenterY, 0);
    group.add(seam);
  });

  const frontGrille = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.54),
    mats.perforatedVentPanel
  );
  frontGrille.position.set(-0.22, hoodCenterY + 0.02, depth / 2 + 0.043);
  group.add(frontGrille);

  [-0.38, 0.38].forEach((gz) => {
    const sideGrille = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.54),
      mats.perforatedVentPanel
    );
    sideGrille.rotation.y = Math.PI / 2;
    sideGrille.position.set(width / 2 + 0.043, hoodCenterY + 0.02, gz);
    group.add(sideGrille);
  });

  const qualityBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.095),
    mats.qualityBadgeMaterial
  );
  qualityBadge.position.set(-0.22, topFrameY + 0.09, depth / 2 + 0.045);
  group.add(qualityBadge);

  const doorHeight = frameHeight - 0.16;
  const doorCenterY = footHeight + frameHeight / 2;

  const frontRightDoor = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, doorHeight),
    mats.polycarbonateDoorGlass
  );
  frontRightDoor.position.set(0.58, doorCenterY, depth / 2 + 0.02);
  frontRightDoor.renderOrder = 3;
  group.add(frontRightDoor);

  const rightSideGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(depth - 0.12, doorHeight),
    mats.polycarbonateDoorGlass
  );
  rightSideGlass.rotation.y = Math.PI / 2;
  rightSideGlass.position.set(width / 2 + 0.02, doorCenterY, 0);
  rightSideGlass.renderOrder = 3;
  group.add(rightSideGlass);

  const backGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.12, doorHeight),
    mats.polycarbonateDoorGlass
  );
  backGlass.position.set(0, doorCenterY, -depth / 2 - 0.02);
  backGlass.renderOrder = 3;
  group.add(backGlass);

  const stripeFront = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.15, 0.055),
    mats.safetyStripeDecal
  );
  stripeFront.position.set(0, footHeight + 1.28, depth / 2 + 0.025);
  group.add(stripeFront);

  const stripeRight = new THREE.Mesh(
    new THREE.PlaneGeometry(depth - 0.15, 0.055),
    mats.safetyStripeDecal
  );
  stripeRight.rotation.y = Math.PI / 2;
  stripeRight.position.set(width / 2 + 0.025, footHeight + 1.28, 0);
  group.add(stripeRight);

  [0.12, 0.24].forEach((hz) => {
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.16, 0.045),
      mats.blackAnodizedArm
    );
    handle.position.set(width / 2 + 0.045, footHeight + 1.05, hz);
    group.add(handle);
  });

  const conveyorGroup = new THREE.Group();
  conveyorGroup.position.set(-0.34, midBeamY + 0.26, 0.28);
  conveyorGroup.rotation.x = 0.09;

  const convWidth = 0.96;
  const convLength = 1.38;

  [-convWidth / 2, convWidth / 2].forEach((cx) => {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.09, convLength),
      mats.polishedStainless316L
    );
    rail.position.set(cx, 0, 0);
    rail.castShadow = true;
    conveyorGroup.add(rail);
  });

  const numRollers = 14;
  for (let r = 0; r < numRollers; r++) {
    const rz = -convLength / 2 + 0.08 + (r * (convLength - 0.16)) / (numRollers - 1);
    const rollerGeo = new THREE.CylinderGeometry(0.024, 0.024, convWidth - 0.06, 16);
    rollerGeo.rotateZ(Math.PI / 2);
    const roller = new THREE.Mesh(rollerGeo, mats.mirrorChrome);
    roller.position.set(0, 0.01, rz);
    conveyorGroup.add(roller);
  }
  group.add(conveyorGroup);

  const fillingNozzleAssembly = new THREE.Group();
  fillingNozzleAssembly.position.set(-0.34, footHeight + 1.56, 0.05);

  const gantry = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.14, 0.28),
    mats.brushedStainless304
  );
  gantry.castShadow = true;
  fillingNozzleAssembly.add(gantry);

  [-0.22, 0.22].forEach((cylX) => {
    const pneuCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.38, 20),
      mats.polishedStainless316L
    );
    pneuCyl.position.set(cylX, 0.22, 0);
    fillingNozzleAssembly.add(pneuCyl);
  });

  const fillValveHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.042, 0.34, 24),
    mats.mirrorChrome
  );
  fillValveHead.position.set(0, -0.14, 0);
  fillingNozzleAssembly.add(fillValveHead);

  const handwheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.012, 12, 24),
    mats.blackAnodizedArm
  );
  handwheel.position.set(-0.12, -0.02, 0.18);
  fillingNozzleAssembly.add(handwheel);

  group.add(fillingNozzleAssembly);

  const bagsGroup = new THREE.Group();
  conveyorGroup.add(bagsGroup);

  const bagZPositions = [-0.35, 0.08, 0.48];
  bagZPositions.forEach((bz, idx) => {
    const bagItem = new THREE.Group();
    bagItem.position.set(0, 0.055, bz);

    const pouchGeo = new THREE.BoxGeometry(0.38, 0.075, 0.32);
    const pouch = new THREE.Mesh(pouchGeo, mats.bagFoilMaterial);
    pouch.castShadow = true;
    bagItem.add(pouch);

    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.024, 0.045, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    spout.position.set(0, 0.05, -0.06);
    bagItem.add(spout);

    bagItem.userData.baseZ = bz;
    bagItem.userData.bagIndex = idx;
    bagsGroup.add(bagItem);
  });

  const armPivotX = 0.18;
  const armPivotZ = depth / 2 + 0.04;

  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(armPivotX, topFrameY - 0.08, armPivotZ),
    new THREE.Vector3(armPivotX + 0.36, topFrameY - 0.08, armPivotZ + 0.18),
    new THREE.Vector3(armPivotX + 0.36, footHeight + 1.38, armPivotZ + 0.18),
  ]);
  const armTube = new THREE.Mesh(
    new THREE.TubeGeometry(armCurve, 24, 0.024, 16, false),
    mats.blackAnodizedArm
  );
  armTube.castShadow = true;
  group.add(armTube);

  const hmiBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.32, 0.14),
    mats.brushedStainless304
  );
  hmiBox.position.set(armPivotX + 0.36, footHeight + 1.24, armPivotZ + 0.18);
  hmiBox.rotation.y = -0.18;
  hmiBox.castShadow = true;
  group.add(hmiBox);

  const fillerScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.15),
    mats.fillerHmiScreenMaterial
  );
  fillerScreen.position.set(0, 0.045, 0.072);
  hmiBox.add(fillerScreen);

  const btnGreen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.018, 16),
    mats.greenPushbutton
  );
  btnGreen.rotation.x = Math.PI / 2;
  btnGreen.position.set(-0.1, -0.085, 0.075);
  hmiBox.add(btnGreen);

  const btnRed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.018, 16),
    mats.redEmergencyPlastic
  );
  btnRed.rotation.x = Math.PI / 2;
  btnRed.position.set(-0.04, -0.085, 0.075);
  hmiBox.add(btnRed);

  const selectorKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.022, 16),
    mats.blackAnodizedArm
  );
  selectorKnob.rotation.x = Math.PI / 2;
  selectorKnob.position.set(0.02, -0.085, 0.075);
  hmiBox.add(selectorKnob);

  const estopCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.01, 20),
    mats.yellowCollarPlastic
  );
  estopCollar.rotation.x = Math.PI / 2;
  estopCollar.position.set(0.1, -0.085, 0.074);
  hmiBox.add(estopCollar);

  const estopHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.016, 0.028, 20),
    mats.redEmergencyPlastic
  );
  estopHead.rotation.x = Math.PI / 2;
  estopHead.position.set(0.1, -0.085, 0.088);
  hmiBox.add(estopHead);

  // Top Sanitary 2" Product Inlet Connection on Left Side of Filling Machine at Y = 1.25 m
  const inletFlange = createTriClamp2Inch(mats, 'x');
  inletFlange.position.set(-width / 2 - 0.06, 1.25, 0.4);
  group.add(inletFlange);

  const internalRiserCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width / 2 - 0.05, 1.25, 0.4),
    new THREE.Vector3(-0.34, 1.25, 0.4),
    new THREE.Vector3(-0.34, footHeight + 1.65, 0.05),
  ]);
  const internalRiser = new THREE.Mesh(
    new THREE.TubeGeometry(internalRiserCurve, 24, PIPE_2INCH_RADIUS, 18, false),
    mats.polishedStainless316L
  );
  group.add(internalRiser);

  tagHierarchyWithEquipmentId(group, 'FILLING_MACHINE');
  return { group, fillingNozzleAssembly, bagsGroup };
}

/**
 * IHM-CLP-101: Central Stainless Steel Floor Pedestal HMI Console (CLP / IHM)
 */
export function createHMIPedestal3D(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 1.1),
    mats.contactShadowMaterial
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.035, 0.42),
    mats.brushedStainless304
  );
  base.position.y = 0.018;
  base.castShadow = true;
  group.add(base);

  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 1.18, 24),
    mats.polishedStainless316L
  );
  column.position.y = 0.6;
  column.castShadow = true;
  group.add(column);

  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, 1.28, 0);
  consoleGroup.rotation.x = -0.32;

  const enclosure = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.48, 0.16),
    mats.brushedStainless304
  );
  enclosure.castShadow = true;
  consoleGroup.add(enclosure);

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.39, 0.02),
    mats.polishedStainless316L
  );
  bezel.position.set(0, 0.02, 0.08);
  consoleGroup.add(bezel);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.35),
    mats.hmiScreenMaterial
  );
  screen.position.set(0, 0.02, 0.092);
  consoleGroup.add(screen);

  const estopCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.012, 20),
    mats.yellowCollarPlastic
  );
  estopCollar.rotation.x = Math.PI / 2;
  estopCollar.position.set(0.24, -0.195, 0.082);
  consoleGroup.add(estopCollar);

  const estopBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.016, 0.03, 20),
    mats.redEmergencyPlastic
  );
  estopBtn.rotation.x = Math.PI / 2;
  estopBtn.position.set(0.24, -0.195, 0.098);
  consoleGroup.add(estopBtn);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.04, 16),
    mats.greenPushbutton
  );
  beacon.position.set(-0.24, 0.26, 0);
  consoleGroup.add(beacon);

  group.add(consoleGroup);

  tagHierarchyWithEquipmentId(group, 'HMI_PANEL');
  return group;
}
