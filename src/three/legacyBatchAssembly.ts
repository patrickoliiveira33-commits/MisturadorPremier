import * as THREE from 'three';
import { LegacyBatchStage, OperationalActionMode } from '../types/process';
import { MaterialLibrary } from './materials';
import {
  buildSanitaryPipeCurvePath,
  createPipeSupportStand,
  createQualityFlowPanelCIP,
  createSanitaryShutoffValveV101,
  createSanitaryWallPassThrough2Inch,
  createTemperatureTransmitterTT101,
  createTriClamp2Inch,
  PIPE_2INCH_RADIUS,
} from './sanitaryComponents';
import {
  createAutomaticFillingMachine,
  createBioreactor5000L,
  createHMIPedestal3D,
  createSharedBioreactorMezzanine,
  createSucroseTank1155L,
} from './tanksAndMachines';

export interface LegacyBatchSceneObjects {
  rootGroup: THREE.Group;
  setTagsVisible: (visible: boolean) => void;
  setBioreactorLidOpen: (open: boolean) => void;
  setWallPassThroughVisible: (visible: boolean) => void;
  setXRayAndFlowMode: (xray: boolean, showFlow: boolean) => void;
  updateLegacySimulation: (
    stage: LegacyBatchStage,
    stageProgress: number,
    actionMode: OperationalActionMode,
    elapsed: number,
    delta: number
  ) => void;
}

/**
 * Helper: Creates a high-contrast 3D Callout Banner Sprite for the required labels:
 * - “Preparo do açúcar – 3.000 L”
 * - “Transferência completa”
 * - “Biorreator Premier – 5.000 L”
 * - “Limpeza da escala de 3.000 L”
 * - “Liberação de Envase – ENV-101”
 */
function createLegacyCalloutBanner(
  title: string,
  subtitle: string,
  accentColor: string,
  badgeStep: string,
  pinHeight = 0.45
): { group: THREE.Group; spriteMat: THREE.SpriteMaterial } {
  const group = new THREE.Group();

  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 752, 176, 22);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(8, 8, 24, 176, [22, 0, 0, 22]);
  ctx.fill();

  ctx.fillStyle = accentColor;
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(badgeStep, 50, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 50, 102);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 24px "DM Sans", sans-serif';
  ctx.fillText(subtitle, 50, 150);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const spriteMat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(2.05, 0.52, 1);
  sprite.position.y = pinHeight + 0.25;
  group.add(sprite);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, pinHeight, 8),
    new THREE.MeshBasicMaterial({ color: accentColor })
  );
  stem.position.y = pinHeight / 2;
  group.add(stem);

  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 12, 12),
    new THREE.MeshBasicMaterial({ color: accentColor })
  );
  group.add(dot);

  return { group, spriteMat };
}

/**
 * Helper: Creates a 3D Directional Flow Arrow (Shaft + Cone Head) pointing along +X or -X
 */
function createFlowArrow3D(
  colorHex: number,
  direction: 'posX' | 'negX' = 'posX'
): THREE.Group {
  const arrow = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  const sign = direction === 'posX' ? 1 : -1;

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.15, 12),
    mat
  );
  shaft.rotation.z = -sign * (Math.PI / 2);
  shaft.position.x = -sign * 0.04;
  arrow.add(shaft);

  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.044, 0.11, 16),
    mat
  );
  head.rotation.z = -sign * (Math.PI / 2);
  head.position.x = sign * 0.075;
  arrow.add(head);

  return arrow;
}

export function buildLegacyBatchAssembly(
  scene: THREE.Scene,
  mats: MaterialLibrary
): LegacyBatchSceneObjects {
  const rootGroup = new THREE.Group();
  rootGroup.visible = false; // Controlled by App.tsx scenario switcher
  scene.add(rootGroup);

  const tagsGroup = new THREE.Group();
  rootGroup.add(tagsGroup);

  // =========================================================================
  // 1. SALA 01 — SHARED MEZZANINE PLATFORM + BIOREACTOR 5.000 L + PREPARO 3.000 L
  // Same ultra-high level of architectural finish as the Inline Mix scenario!
  // =========================================================================
  const mezzanine = createSharedBioreactorMezzanine(mats);
  rootGroup.add(mezzanine);

  // Biorreator Premier – 5.000 L at X = -7.2, Z = -1.6 (with front cutaway inspection window & internal CIP)
  const bioreactor = createBioreactor5000L(mats, true);
  bioreactor.group.position.set(-7.2, 0, -1.6);
  rootGroup.add(bioreactor.group);

  // Tanque de Preparo do Açúcar – 3.000 L at X = -3.5, Z = -1.6 (with front cutaway inspection window & internal CIP)
  const prepTank = createSucroseTank1155L(mats, true, 0.98);
  prepTank.group.position.set(-3.5, 0, -1.6);
  rootGroup.add(prepTank.group);

  // Quality Stainless Steel CIP Manifold Panel & Central HMI Pedestal
  const qualityFlowPanel = createQualityFlowPanelCIP(mats);
  qualityFlowPanel.position.set(-5.65, 0, 0.55);
  rootGroup.add(qualityFlowPanel);

  const hmiPedestal = createHMIPedestal3D(mats);
  hmiPedestal.position.set(0.2, 0, 2.8);
  rootGroup.add(hmiPedestal);

  // =========================================================================
  // 2. SALA 02 (SEPARATE FILLING ROOM, X > 2.2 m) — AUTOMATIC BAG FILLING MACHINE
  // =========================================================================
  const fillingMachine = createAutomaticFillingMachine(mats);
  fillingMachine.group.position.set(6.5, 0, 0.4);
  rootGroup.add(fillingMachine.group);

  const wallPassThrough = createSanitaryWallPassThrough2Inch(mats);
  wallPassThrough.position.set(2.2, 1.25, 0.8);
  rootGroup.add(wallPassThrough);

  // =========================================================================
  // 3. SANITARY TRANSFER LINE: PREPARO 3.000 L (X=-3.5) -> BIORREATOR 5.000 L (X=-7.2)
  // Sends 100% of the prepared sugar solution in a single batch!
  // =========================================================================
  const transferWaypoints = [
    new THREE.Vector3(-3.5, 0.48, -1.6), // Bottom discharge of 3,000 L Sugar Tank
    new THREE.Vector3(-3.5, 0.45, -0.35),
    new THREE.Vector3(-5.35, 0.45, -0.35), // Through Sanitary Transfer Pump
    new THREE.Vector3(-5.35, 1.65, -0.35), // Rises to horizontal transfer header
    new THREE.Vector3(-7.2, 1.65, -0.35), // Runs across to 5,000 L Bioreactor
    new THREE.Vector3(-7.2, 1.65, -0.32), // Enters Bioreactor shell
  ];
  const transferCurve = buildSanitaryPipeCurvePath(transferWaypoints, 0.14);

  const transferOuterPipe = new THREE.Mesh(
    new THREE.TubeGeometry(transferCurve, 84, PIPE_2INCH_RADIUS, 24, false),
    mats.polishedStainless316L
  );
  transferOuterPipe.castShadow = true;
  rootGroup.add(transferOuterPipe);

  const transferInnerFluid = new THREE.Mesh(
    new THREE.TubeGeometry(
      transferCurve,
      84,
      PIPE_2INCH_RADIUS * 0.72,
      18,
      false
    ),
    mats.sucroseFluidMaterial
  );
  transferInnerFluid.visible = false;
  rootGroup.add(transferInnerFluid);

  // Sanitary Transfer Pump on Stainless Skid at (-4.45, 0.45, -0.35)
  const transferPumpGroup = new THREE.Group();
  transferPumpGroup.position.set(-4.45, 0.45, -0.35);
  const pumpBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.04, 0.36),
    mats.brushedStainless304
  );
  pumpBase.position.y = -0.22;
  transferPumpGroup.add(pumpBase);
  const pumpMotor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.32, 24),
    mats.motorDarkBlue
  );
  pumpMotor.rotation.z = Math.PI / 2;
  pumpMotor.position.x = 0.12;
  transferPumpGroup.add(pumpMotor);
  const pumpVolute = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.12, 24),
    mats.polishedStainless316L
  );
  pumpVolute.rotation.z = Math.PI / 2;
  pumpVolute.position.x = -0.14;
  transferPumpGroup.add(pumpVolute);
  rootGroup.add(transferPumpGroup);

  // Tri-Clamps & Supports on the Transfer Line
  [-3.85, -5.05, -6.1, -6.85].forEach((tx) => {
    const tc = createTriClamp2Inch(mats, 'x');
    tc.position.set(tx, tx > -5.3 ? 0.45 : 1.65, -0.35);
    rootGroup.add(tc);
  });
  [-3.9, -5.35, -6.4].forEach((sx) => {
    rootGroup.add(
      createPipeSupportStand(sx, sx > -5.3 ? 0.45 : 1.65, -0.35, mats)
    );
  });

  // 3D Directional Flow Arrows on Transfer Line (Pointing from 3.000 L at X=-3.5 to 5.000 L at X=-7.2)
  const transferArrowsGroup = new THREE.Group();
  const transferArrows: THREE.Group[] = [];
  [-3.85, -4.45, -5.1, -5.75, -6.35, -6.9].forEach((ax) => {
    const arr = createFlowArrow3D(0xfbbf24, 'negX');
    arr.position.set(ax, ax > -5.35 ? 0.65 : 1.84, -0.35);
    arr.userData.baseX = ax;
    transferArrows.push(arr);
    transferArrowsGroup.add(arr);
  });
  rootGroup.add(transferArrowsGroup);

  // Coaxial Instanced Flow Droplets inside the Transfer Pipe
  const transferDropCount = 32;
  const dropGeo = new THREE.SphereGeometry(0.02, 12, 12);
  const transferDropsInstanced = new THREE.InstancedMesh(
    dropGeo,
    new THREE.MeshBasicMaterial({ color: 0xfde047 }),
    transferDropCount
  );
  transferDropsInstanced.frustumCulled = false;
  transferDropsInstanced.visible = false;
  rootGroup.add(transferDropsInstanced);

  // =========================================================================
  // 4. DIRECT SANITARY FILLING LINE: BIORREATOR 5.000 L -> ENVASADORA ENV-101 (SALA 02)
  // Simple, direct 2" stainless line with V-101 and TT-101 (no complex inline dosing skid needed!)
  // =========================================================================
  const v101 = createSanitaryShutoffValveV101(mats);
  v101.group.position.set(-4.6, 1.25, 0.8);
  rootGroup.add(v101.group);

  const tt101 = createTemperatureTransmitterTT101(mats);
  tt101.position.set(1.5, 1.25, 0.8);
  rootGroup.add(tt101);

  const fillingWaypoints = [
    new THREE.Vector3(-7.2, 1.25, 0.12), // Outlet of 5,000 L Bioreactor
    new THREE.Vector3(-7.2, 1.25, 0.8),
    new THREE.Vector3(5.42, 1.25, 0.8), // Straight through wall pass-through (X=2.2) into Filling Machine ENV-101
  ];
  const fillingCurve = buildSanitaryPipeCurvePath(fillingWaypoints, 0.16);

  const fillingOuterPipe = new THREE.Mesh(
    new THREE.TubeGeometry(fillingCurve, 120, PIPE_2INCH_RADIUS, 24, false),
    mats.polishedStainless316L
  );
  fillingOuterPipe.castShadow = true;
  rootGroup.add(fillingOuterPipe);

  const fillingInnerFluid = new THREE.Mesh(
    new THREE.TubeGeometry(
      fillingCurve,
      120,
      PIPE_2INCH_RADIUS * 0.72,
      18,
      false
    ),
    mats.mixedFluidMaterial
  );
  fillingInnerFluid.visible = false;
  rootGroup.add(fillingInnerFluid);

  // Tri-Clamp unions & Pipe Supports along the Direct Filling Line
  [-6.2, -3.2, -1.2, 0.8, 3.8].forEach((tx) => {
    const tc = createTriClamp2Inch(mats, 'x');
    tc.position.set(tx, 1.25, 0.8);
    rootGroup.add(tc);
  });
  [-6.2, -3.4, -1.0, 1.1, 3.5, 4.7].forEach((sx) => {
    rootGroup.add(createPipeSupportStand(sx, 1.25, 0.8, mats));
  });

  // 3D Directional Flow Arrows along the Filling Line (Pointing toward ENV-101 in Sala 02)
  const fillingArrowsGroup = new THREE.Group();
  const fillingArrows: THREE.Group[] = [];
  [-5.8, -3.6, -1.6, 0.4, 2.8, 4.6].forEach((ax) => {
    const arr = createFlowArrow3D(0x22d3ee, 'posX');
    arr.position.set(ax, 1.44, 0.8);
    arr.userData.baseX = ax;
    fillingArrows.push(arr);
    fillingArrowsGroup.add(arr);
  });
  fillingArrowsGroup.visible = false;
  rootGroup.add(fillingArrowsGroup);

  // Coaxial Instanced Flow Droplets inside the Direct Filling Line
  const fillingDropCount = 48;
  const fillingDropsInstanced = new THREE.InstancedMesh(
    dropGeo,
    new THREE.MeshBasicMaterial({ color: 0x67e8f9 }),
    fillingDropCount
  );
  fillingDropsInstanced.frustumCulled = false;
  fillingDropsInstanced.visible = false;
  rootGroup.add(fillingDropsInstanced);

  // =========================================================================
  // 5. REQUIRED 3D CALLOUT LABELS FROM USER PROMPT + FILLING ROOM LABEL
  // =========================================================================

  // 1) “Preparo do açúcar – 3.000 L”
  const bannerPrep = createLegacyCalloutBanner(
    'Preparo do açúcar – 3.000 L',
    'Tanque de preparação em inox · Solução de açúcar',
    '#f59e0b',
    'ETAPA 01 · TANQUE DE PREPARAÇÃO',
    0.42
  );
  bannerPrep.group.position.set(-3.5, 3.85, -0.8);
  tagsGroup.add(bannerPrep.group);

  // 2) “Transferência completa”
  const bannerTransfer = createLegacyCalloutBanner(
    'Transferência completa',
    'Todo o açúcar é enviado de uma única vez ao Biorreator',
    '#fbbf24',
    'ETAPA 02 · ENVIO EM LOTE ÚNICO',
    0.45
  );
  bannerTransfer.group.position.set(-5.35, 1.85, -0.35);
  tagsGroup.add(bannerTransfer.group);

  // 3) “Biorreator Premier – 5.000 L”
  const bannerBio = createLegacyCalloutBanner(
    'Biorreator Premier – 5.000 L',
    'Recebe 100% da solução preparada de açúcar',
    '#06b6d4',
    'VASO PRINCIPAL · BIORREATOR',
    0.45
  );
  bannerBio.group.position.set(-7.2, 4.15, -0.8);
  tagsGroup.add(bannerBio.group);

  // 4) “Limpeza da escala de 3.000 L”
  const bannerCip = createLegacyCalloutBanner(
    'Limpeza da escala de 3.000 L',
    'Início imediato com jatos de água após esvaziar o tanque',
    '#38bdf8',
    'ETAPA 03 · LIMPEZA INTERNA (CIP)',
    0.42
  );
  bannerCip.group.position.set(-3.5, 4.65, -1.6);
  tagsGroup.add(bannerCip.group);

  // 5) “Liberação de Envase – ENV-101”
  const bannerFilling = createLegacyCalloutBanner(
    'Liberação de Envase – ENV-101',
    'Envase contínuo em Sala Limpa do lote de 5.000 L pronto',
    '#34d399',
    'SALA 02 · MÁQUINA DE ENVASE (2 L)',
    0.45
  );
  bannerFilling.group.position.set(6.5, 3.15, 0.4);
  tagsGroup.add(bannerFilling.group);

  const _dummyMat = new THREE.Matrix4();
  const _pos = new THREE.Vector3();
  const _colStart = new THREE.Color('#0284c7');
  const _colEnd = new THREE.Color('#06b6d4');
  const _colCip = new THREE.Color('#38bdf8');

  let targetLidAngle = 0;
  let forceXrayOrFlow = false;

  const setBioreactorLidOpen = (open: boolean) => {
    targetLidAngle = open ? -1.32 : 0;
  };

  const setWallPassThroughVisible = (visible: boolean) => {
    wallPassThrough.visible = visible;
  };

  const setXRayAndFlowMode = (xray: boolean, showFlow: boolean) => {
    forceXrayOrFlow = xray || showFlow;
  };

  const setTagsVisible = (visible: boolean) => {
    tagsGroup.visible = visible;
  };

  // =========================================================================
  // 6. STAGE & ACTION MODE ANIMATION UPDATE
  // =========================================================================
  const updateLegacySimulation = (
    stage: LegacyBatchStage,
    stageProgress: number,
    actionMode: OperationalActionMode,
    elapsed: number,
    delta: number
  ) => {
    if (!rootGroup.visible) return;

    // Smoothly animate Bioreactor Manway Lid
    bioreactor.manwayLidPivot.rotation.z = THREE.MathUtils.damp(
      bioreactor.manwayLidPivot.rotation.z,
      targetLidAngle,
      6.5,
      delta
    );

    // Rotate agitators
    prepTank.agitatorGroup.rotation.y += delta * (stage === 1 ? 1.8 : 0.4);
    bioreactor.agitatorGroup.rotation.y += delta * 1.4;

    const bioLiquidMat = bioreactor.liquidMesh
      .material as THREE.MeshPhysicalMaterial;
    const v101Mat = v101.statusIndicator.material as THREE.MeshStandardMaterial;

    // Determine effective visual state based on Stage (1, 2, 3) and OperationalActionMode
    const isCipFocused = actionMode === 'CIP_CLEANING' || stage === 3;
    const isFillingActive = actionMode === 'FILLING_RELEASE' || stage === 3;

    if (stage === 1 && actionMode === 'PREP_MIX') {
      // ETAPA 1: Solução de açúcar está inicialmente no tanque de 3.000 L (100% cheio)
      prepTank.liquidMesh.visible = true;
      prepTank.liquidMesh.scale.y = prepTank.maxLiquidHeight * 0.88;

      // Bioreactor has initial base volume (2,000 L / 5,000 L = 40%)
      bioreactor.liquidMesh.visible = true;
      bioreactor.liquidMesh.scale.y = bioreactor.maxLiquidHeight * 0.4;
      bioLiquidMat.color.copy(_colStart);

      // Transfer pipe idle
      transferOuterPipe.material = forceXrayOrFlow
        ? mats.xrayVesselGlass
        : mats.polishedStainless316L;
      transferInnerFluid.visible = false;
      transferDropsInstanced.visible = false;
      transferArrowsGroup.visible = false;

      // Filling line closed during Etapa 1
      v101Mat.color.setHex(0xdc2626);
      v101Mat.emissive.setHex(0x991b1b);
      fillingOuterPipe.material = forceXrayOrFlow
        ? mats.xrayVesselGlass
        : mats.polishedStainless316L;
      fillingInnerFluid.visible = false;
      fillingDropsInstanced.visible = false;
      fillingArrowsGroup.visible = false;

      // CIP Cleaning off
      prepTank.cipSystem.updateCip(false, elapsed);
      bioreactor.cipSystem.updateCip(false, elapsed);

      // Highlight Stage 1 Banner
      bannerPrep.spriteMat.opacity = 1.0;
      bannerTransfer.spriteMat.opacity = 0.55;
      bannerBio.spriteMat.opacity = 0.85;
      bannerCip.spriteMat.opacity = 0.45;
      bannerFilling.spriteMat.opacity = 0.55;
    } else if (stage === 2 && actionMode === 'PREP_MIX') {
      // ETAPA 2: Transferência completa de uma única vez (3.000 L -> 0 L; Biorreator sobe até 5.000 L)
      const t = THREE.MathUtils.clamp(stageProgress, 0, 1);
      const remainingSugarRatio = Math.max(0, 1 - t);

      prepTank.liquidMesh.visible = remainingSugarRatio > 0.015;
      prepTank.liquidMesh.scale.y = Math.max(
        0.01,
        prepTank.maxLiquidHeight * 0.88 * remainingSugarRatio
      );

      // Bioreactor rises from 40% (2,000 L) to 90% (5,000 L full batch) and blends color
      bioreactor.liquidMesh.visible = true;
      bioreactor.liquidMesh.scale.y =
        bioreactor.maxLiquidHeight * (0.4 + 0.5 * t);
      bioLiquidMat.color.lerpColors(_colStart, _colEnd, t);

      // Show liquid & animated droplets & 3D arrows moving through the transfer pipe
      transferOuterPipe.material = mats.xrayVesselGlass;
      transferInnerFluid.visible = true;
      transferDropsInstanced.visible = true;
      transferArrowsGroup.visible = true;

      for (let i = 0; i < transferDropCount; i++) {
        const u = (i / transferDropCount + elapsed * 0.52) % 1;
        transferCurve.getPointAt(u, _pos);
        _dummyMat.makeTranslation(_pos.x, _pos.y, _pos.z);
        transferDropsInstanced.setMatrixAt(i, _dummyMat);
      }
      transferDropsInstanced.instanceMatrix.needsUpdate = true;

      // Animate 3D flow arrows marching toward Bioreactor (-X direction)
      const arrowShift = (elapsed * 0.45) % 0.3;
      transferArrows.forEach((arr) => {
        arr.position.x = (arr.userData.baseX as number) - arrowShift;
      });

      // Filling line still closed until transfer completes
      v101Mat.color.setHex(0xdc2626);
      v101Mat.emissive.setHex(0x991b1b);
      fillingOuterPipe.material = forceXrayOrFlow
        ? mats.xrayVesselGlass
        : mats.polishedStainless316L;
      fillingInnerFluid.visible = false;
      fillingDropsInstanced.visible = false;
      fillingArrowsGroup.visible = false;

      // CIP Cleaning still off until transfer is 100% complete!
      prepTank.cipSystem.updateCip(false, elapsed);
      bioreactor.cipSystem.updateCip(false, elapsed);

      // Highlight Stage 2 & Bioreactor Banners
      bannerPrep.spriteMat.opacity = 0.75;
      bannerTransfer.spriteMat.opacity = 1.0;
      bannerBio.spriteMat.opacity = 1.0;
      bannerCip.spriteMat.opacity = 0.45;
      bannerFilling.spriteMat.opacity = 0.55;
    } else {
      // ETAPA 3 (ou Ação "Liberação de Envase" / "Limpeza CIP"):
      // Tanque de 3.000 L VAZIO (0 L de açúcar) + Limpeza Interna CIP com Jatos d'Água Contidos!
      prepTank.liquidMesh.visible = false;

      // Transfer line closed & drained
      transferOuterPipe.material = forceXrayOrFlow
        ? mats.xrayVesselGlass
        : mats.polishedStainless316L;
      transferInnerFluid.visible = false;
      transferDropsInstanced.visible = false;
      transferArrowsGroup.visible = false;

      // Activate Internal Rotary CIP Spray Ball Jets strictly inside the 3,000 L Tank Walls!
      prepTank.cipSystem.updateCip(isCipFocused, elapsed);

      if (actionMode === 'CIP_CLEANING') {
        // When the user explicitly selects the CIP Action button, also show CIP inside the Bioreactor & Line!
        bioreactor.liquidMesh.visible = false;
        bioreactor.cipSystem.updateCip(true, elapsed);

        v101Mat.color.setHex(0x0284c7);
        v101Mat.emissive.setHex(0x0369a1);
        fillingOuterPipe.material = mats.xrayVesselGlass;
        fillingInnerFluid.visible = true;
        (fillingInnerFluid.material as THREE.MeshPhysicalMaterial).color.copy(
          _colCip
        );
        fillingDropsInstanced.visible = true;
        fillingArrowsGroup.visible = true;
      } else {
        // Stage 3 or FILLING_RELEASE: Bioreactor is full (5,000 L homogenized) and releasing product to ENV-101!
        bioreactor.cipSystem.updateCip(false, elapsed);
        bioreactor.liquidMesh.visible = true;
        const drainT =
          actionMode === 'FILLING_RELEASE'
            ? THREE.MathUtils.clamp(stageProgress * 0.25, 0, 0.25)
            : 0;
        bioreactor.liquidMesh.scale.y =
          bioreactor.maxLiquidHeight * (0.9 - drainT);
        bioLiquidMat.color.copy(_colEnd);
        (fillingInnerFluid.material as THREE.MeshPhysicalMaterial).color.copy(
          _colEnd
        );
      }

      if (isFillingActive || actionMode === 'CIP_CLEANING') {
        v101Mat.color.setHex(0x16a34a);
        v101Mat.emissive.setHex(0x15803d);
        fillingOuterPipe.material = mats.xrayVesselGlass;
        fillingInnerFluid.visible = true;
        fillingDropsInstanced.visible = true;
        fillingArrowsGroup.visible = true;

        for (let i = 0; i < fillingDropCount; i++) {
          const u = (i / fillingDropCount + elapsed * 0.36) % 1;
          fillingCurve.getPointAt(u, _pos);
          _dummyMat.makeTranslation(_pos.x, _pos.y, _pos.z);
          fillingDropsInstanced.setMatrixAt(i, _dummyMat);
        }
        fillingDropsInstanced.instanceMatrix.needsUpdate = true;

        const arrowShift = (elapsed * 0.5) % 0.4;
        fillingArrows.forEach((arr) => {
          arr.position.x = (arr.userData.baseX as number) + arrowShift;
        });

        // Animate Automatic Filling Machine ENV-101 in Sala 02 when releasing product
        if (actionMode !== 'CIP_CLEANING') {
          const cycle = Math.sin(elapsed * 2.8);
          fillingMachine.fillingNozzleAssembly.position.y =
            1.68 + cycle * 0.035;
          fillingMachine.bagsGroup.children.forEach((bagObj) => {
            const idx = bagObj.userData.bagIndex as number;
            const progress = ((elapsed * 0.22 + idx * 0.333) % 1) * 1.15 - 0.55;
            bagObj.position.z = progress;
          });
        }
      }

      // Highlight Stage 3 CIP & Filling Banners
      bannerPrep.spriteMat.opacity = 0.75;
      bannerTransfer.spriteMat.opacity = 0.55;
      bannerBio.spriteMat.opacity = 0.9;
      bannerCip.spriteMat.opacity = 1.0;
      bannerFilling.spriteMat.opacity = 1.0;
    }
  };

  return {
    rootGroup,
    setTagsVisible,
    setBioreactorLidOpen,
    setWallPassThroughVisible,
    setXRayAndFlowMode,
    updateLegacySimulation,
  };
}
