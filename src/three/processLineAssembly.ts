import * as THREE from 'three';
import { EquipmentId, ProcessState } from '../types/process';
import { MaterialLibrary } from './materials';
import {
  createCoriolisFlowMeter,
  createEquipmentTag3D,
  createPipeSupportStand,
  createProgressiveCavityPumpP102,
  createQualityFlowPanelCIP,
  createSanitaryCheckValveNRV102,
  createSanitaryPipeRun,
  createSanitaryShutoffValveV101,
  createSanitaryWallPassThrough2Inch,
  createSanitaryYInjector,
  createStaticMixer,
  createTemperatureTransmitterTT101,
  createTriClamp2Inch,
} from './sanitaryComponents';
import {
  createAutomaticFillingMachine,
  createBioreactor5000L,
  createHMIPedestal3D,
  createSharedBioreactorMezzanine,
  createSucroseTank1155L,
} from './tanksAndMachines';

export interface ProcessLineSceneObjects {
  rootGroup: THREE.Group;
  clickableEquipment: THREE.Object3D[];
  equipmentGroups: Map<EquipmentId, THREE.Object3D>;
  setXRayAndFlowMode: (xray: boolean, showFlow: boolean) => void;
  setBioreactorLidOpen: (open: boolean) => void;
  setTagsVisible: (visible: boolean) => void;
  setWallPassThroughVisible: (visible: boolean) => void;
  updateSimulationVisuals: (state: ProcessState, elapsed: number, delta: number) => void;
}

interface FlowParticleData {
  path: THREE.CurvePath<THREE.Vector3>;
  type: 'premier' | 'sucrose' | 'mixed';
  tOffset: number;
}

export function buildProcessLineAssembly(
  scene: THREE.Scene,
  mats: MaterialLibrary
): ProcessLineSceneObjects {
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const clickableEquipment: THREE.Object3D[] = [];
  const equipmentGroups = new Map<EquipmentId, THREE.Object3D>();
  const outerPipeMeshes: THREE.Mesh[] = [];
  const fluidMeshes: { mesh: THREE.Mesh; type: 'premier' | 'sucrose' | 'mixed' }[] = [];

  // Group for all 3D Floating Instrument & Equipment Tags (can be toggled visible/hidden)
  const tagsGroup = new THREE.Group();
  rootGroup.add(tagsGroup);

  const registerEquipment = (id: EquipmentId, obj: THREE.Object3D) => {
    equipmentGroups.set(id, obj);
    clickableEquipment.push(obj);
    rootGroup.add(obj);
  };

  const addEquipmentTag = (
    tagCode: string,
    shortName: string,
    accentHex: string,
    id: EquipmentId,
    pos: [number, number, number],
    pinHeight = 0.42
  ) => {
    const tagObj = createEquipmentTag3D(
      tagCode,
      shortName,
      accentHex,
      id,
      pinHeight
    );
    tagObj.position.set(pos[0], pos[1], pos[2]);
    tagsGroup.add(tagObj);
    clickableEquipment.push(tagObj);
  };

  // =========================================================================
  // 1. SALA 01 — ELEVATED MEZZANINE GRATING & TWO BIOREACTOR/SUCROSE TANKS
  // =========================================================================

  const mezzanine = createSharedBioreactorMezzanine(mats);
  rootGroup.add(mezzanine);

  const bioreactor = createBioreactor5000L(mats, true);
  bioreactor.group.position.set(-7.2, 0, -1.6);
  registerEquipment('BIOREACTOR_101', bioreactor.group);

  const sucroseTank = createSucroseTank1155L(mats, true);
  sucroseTank.group.position.set(-3.5, 0, -1.6);
  registerEquipment('TANK_SUCROSE_102', sucroseTank.group);

  const qualityFlowPanel = createQualityFlowPanelCIP(mats);
  qualityFlowPanel.position.set(-5.65, 0, 0.55);
  rootGroup.add(qualityFlowPanel);

  const hmiPedestal = createHMIPedestal3D(mats);
  hmiPedestal.position.set(0.2, 0, 2.8);
  registerEquipment('HMI_PANEL', hmiPedestal);

  // =========================================================================
  // 2. SALA 02 (SEPARATE CLEANROOM, X > 2.2 m) — AUTOMATIC BAG FILLING MACHINE
  // =========================================================================
  const fillingMachine = createAutomaticFillingMachine(mats);
  fillingMachine.group.position.set(6.5, 0, 0.4);
  registerEquipment('FILLING_MACHINE', fillingMachine.group);

  const wallPassThrough = createSanitaryWallPassThrough2Inch(mats);
  wallPassThrough.position.set(2.2, 1.25, 0.8);
  rootGroup.add(wallPassThrough);

  // =========================================================================
  // 3. INLINE VALVES, CORIOLIS METERS, COMPACT DOSING SKID & STATIC MIXER (2")
  // =========================================================================

  const v101 = createSanitaryShutoffValveV101(mats);
  v101.group.position.set(-4.6, 1.25, 0.8);
  registerEquipment('V_101', v101.group);

  const ft101 = createCoriolisFlowMeter('FT_101', mats);
  ft101.position.set(-3.1, 1.25, 0.8);
  registerEquipment('FT_101', ft101);

  const injectorY = createSanitaryYInjector(mats);
  injectorY.position.set(-1.4, 1.25, 0.8);
  registerEquipment('INJECTOR_Y', injectorY);

  const p102 = createProgressiveCavityPumpP102(mats);
  p102.group.position.set(-2.35, 0.55, 2.25);
  registerEquipment('P_102', p102.group);

  const ft102 = createCoriolisFlowMeter('FT_102', mats);
  ft102.position.set(-1.4, 1.07, 1.78);
  ft102.rotation.y = Math.PI / 2;
  registerEquipment('FT_102', ft102);

  const nrv102 = createSanitaryCheckValveNRV102(mats);
  nrv102.position.set(-1.4, 1.07, 1.25);
  nrv102.rotation.y = Math.PI / 2;
  registerEquipment('NRV_102', nrv102);

  const staticMixer = createStaticMixer(mats);
  staticMixer.group.position.set(0.1, 1.25, 0.8);
  registerEquipment('STATIC_MIXER', staticMixer.group);

  const tt101 = createTemperatureTransmitterTT101(mats);
  tt101.position.set(1.5, 1.25, 0.8);
  registerEquipment('TT_101', tt101);

  // =========================================================================
  // 4. 3D INSTRUMENT & EQUIPMENT CALLOUT TAGS (Toggleable via HUD)
  // =========================================================================
  addEquipmentTag(
    'BR-101',
    'Biorreator 5.000 L (Premier)',
    '#38bdf8',
    'BIOREACTOR_101',
    [-7.2, 4.15, -0.8],
    0.45
  );
  addEquipmentTag(
    'TQ-102',
    'Tanque Sacarose 1.155 L (56 °Brix)',
    '#fbbf24',
    'TANK_SUCROSE_102',
    [-3.5, 3.95, -0.8],
    0.45
  );
  addEquipmentTag(
    'V-101',
    'Válvula Bloqueio Sanitária 2"',
    '#38bdf8',
    'V_101',
    [-4.6, 1.75, 0.8],
    0.38
  );
  addEquipmentTag(
    'FT-101',
    'Coriolis Produto (Mestre)',
    '#38bdf8',
    'FT_101',
    [-3.1, 1.65, 0.8],
    0.42
  );
  addEquipmentTag(
    'P-102 / VFD',
    'Bomba Cavidade Progressiva',
    '#fbbf24',
    'P_102',
    [-2.55, 0.65, 2.25],
    0.45
  );
  addEquipmentTag(
    'FT-102',
    'Coriolis Sacarose (Escrava)',
    '#fbbf24',
    'FT_102',
    [-1.4, 1.46, 1.78],
    0.38
  );
  addEquipmentTag(
    'NRV-102',
    'Válvula de Retenção 2"',
    '#fbbf24',
    'NRV_102',
    [-1.4, 1.15, 1.25],
    0.32
  );
  addEquipmentTag(
    'INJ-101',
    'Injetor Sanitário em "Y" 2"',
    '#22d3ee',
    'INJECTOR_Y',
    [-1.4, 1.32, 0.8],
    0.55
  );
  addEquipmentTag(
    'MX-101',
    'Misturador Estático 2"',
    '#22d3ee',
    'STATIC_MIXER',
    [0.1, 1.33, 0.8],
    0.45
  );
  addEquipmentTag(
    'TT-101',
    'Transmissor Temp. (30 ± 2 °C)',
    '#f97316',
    'TT_101',
    [1.5, 1.68, 0.8],
    0.38
  );
  addEquipmentTag(
    'ENV-101',
    'Envasadora Automática (2 L)',
    '#a78bfa',
    'FILLING_MACHINE',
    [6.5, 3.12, 0.4],
    0.45
  );
  addEquipmentTag(
    'IHM-CLP-101',
    'Supervisório Malha FRC-102',
    '#34d399',
    'HMI_PANEL',
    [0.2, 1.56, 2.8],
    0.35
  );

  // =========================================================================
  // 5. 2" POLISHED STAINLESS STEEL PIPING RUNS (EXACT LINE + BEZIER ELBOWS)
  // =========================================================================

  const pipeM1 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-7.2, 1.25, 0.12),
      new THREE.Vector3(-7.2, 1.25, 0.8),
      new THREE.Vector3(-4.78, 1.25, 0.8),
    ],
    mats,
    'premier',
    outerPipeMeshes,
    fluidMeshes,
    0.16
  );
  rootGroup.add(pipeM1.group);

  const tcBrOut = createTriClamp2Inch(mats, 'x');
  tcBrOut.position.set(-6.2, 1.25, 0.8);
  rootGroup.add(tcBrOut);

  const pipeM2 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-4.42, 1.25, 0.8),
      new THREE.Vector3(-3.36, 1.25, 0.8),
    ],
    mats,
    'premier',
    outerPipeMeshes,
    fluidMeshes
  );
  rootGroup.add(pipeM2.group);

  const pipeM3 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-2.84, 1.25, 0.8),
      new THREE.Vector3(-1.61, 1.25, 0.8),
    ],
    mats,
    'premier',
    outerPipeMeshes,
    fluidMeshes
  );
  rootGroup.add(pipeM3.group);

  const tcPreInj = createTriClamp2Inch(mats, 'x');
  tcPreInj.position.set(-2.22, 1.25, 0.8);
  rootGroup.add(tcPreInj);

  const pipeS1 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-3.5, 0.48, -1.6),
      new THREE.Vector3(-3.5, 0.4, -1.6),
      new THREE.Vector3(-3.5, 0.4, 2.25),
      new THREE.Vector3(-2.81, 0.4, 2.25),
    ],
    mats,
    'sucrose',
    outerPipeMeshes,
    fluidMeshes,
    0.15
  );
  rootGroup.add(pipeS1.group);

  const tcSucroseSuction = createTriClamp2Inch(mats, 'z');
  tcSucroseSuction.position.set(-3.5, 0.4, 0.4);
  rootGroup.add(tcSucroseSuction);

  const pipeS2 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-1.85, 0.4, 2.25),
      new THREE.Vector3(-1.4, 0.4, 2.25),
      new THREE.Vector3(-1.4, 1.07, 2.25),
      new THREE.Vector3(-1.4, 1.07, 2.04),
    ],
    mats,
    'sucrose',
    outerPipeMeshes,
    fluidMeshes,
    0.12
  );
  rootGroup.add(pipeS2.group);

  const pipeS3 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-1.4, 1.07, 1.52),
      new THREE.Vector3(-1.4, 1.07, 1.4),
    ],
    mats,
    'sucrose',
    outerPipeMeshes,
    fluidMeshes
  );
  rootGroup.add(pipeS3.group);

  const pipeS4 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-1.4, 1.07, 1.1),
      new THREE.Vector3(-1.4, 1.07, 1.02),
    ],
    mats,
    'sucrose',
    outerPipeMeshes,
    fluidMeshes
  );
  rootGroup.add(pipeS4.group);

  const pipeF1 = createSanitaryPipeRun(
    [
      new THREE.Vector3(-1.19, 1.25, 0.8),
      new THREE.Vector3(-0.525, 1.25, 0.8),
    ],
    mats,
    'mixed',
    outerPipeMeshes,
    fluidMeshes
  );
  rootGroup.add(pipeF1.group);

  const pipeF2 = createSanitaryPipeRun(
    [
      new THREE.Vector3(0.725, 1.25, 0.8),
      new THREE.Vector3(1.36, 1.25, 0.8),
    ],
    mats,
    'mixed',
    outerPipeMeshes,
    fluidMeshes
  );
  rootGroup.add(pipeF2.group);

  const pipeF3 = createSanitaryPipeRun(
    [
      new THREE.Vector3(1.64, 1.25, 0.8),
      new THREE.Vector3(5.42, 1.25, 0.8),
    ],
    mats,
    'mixed',
    outerPipeMeshes,
    fluidMeshes
  );
  rootGroup.add(pipeF3.group);

  const tcRoom2 = createTriClamp2Inch(mats, 'x');
  tcRoom2.position.set(3.8, 1.25, 0.8);
  rootGroup.add(tcRoom2);

  // =========================================================================
  // 6. SANITARY PIPE FLOOR SUPPORT STANDS
  // =========================================================================
  const supports: [number, number, number][] = [
    [-6.2, 1.25, 0.8],
    [-3.9, 1.25, 0.8],
    [-2.2, 1.25, 0.8],
    [-0.85, 1.25, 0.8],
    [1.05, 1.25, 0.8],
    [3.5, 1.25, 0.8],
    [4.7, 1.25, 0.8],
    [-3.5, 0.4, 0.6],
    [-1.4, 0.4, 2.25],
  ];
  supports.forEach(([sx, sy, sz]) => {
    rootGroup.add(createPipeSupportStand(sx, sy, sz, mats));
  });

  // =========================================================================
  // 7. COAXIAL INSTANCED FLOW DROPLETS (100% Inside the Pipe Centerlines!)
  // =========================================================================
  const masterFlowPath = new THREE.CurvePath<THREE.Vector3>();
  pipeM1.curve.curves.forEach((c) => masterFlowPath.add(c));
  masterFlowPath.add(
    new THREE.LineCurve3(
      new THREE.Vector3(-4.78, 1.25, 0.8),
      new THREE.Vector3(-4.42, 1.25, 0.8)
    )
  );
  pipeM2.curve.curves.forEach((c) => masterFlowPath.add(c));
  masterFlowPath.add(
    new THREE.LineCurve3(
      new THREE.Vector3(-3.36, 1.25, 0.8),
      new THREE.Vector3(-2.84, 1.25, 0.8)
    )
  );
  pipeM3.curve.curves.forEach((c) => masterFlowPath.add(c));
  masterFlowPath.add(
    new THREE.LineCurve3(
      new THREE.Vector3(-1.61, 1.25, 0.8),
      new THREE.Vector3(-1.4, 1.25, 0.8)
    )
  );

  const slaveFlowPath = new THREE.CurvePath<THREE.Vector3>();
  pipeS1.curve.curves.forEach((c) => slaveFlowPath.add(c));
  slaveFlowPath.add(
    new THREE.LineCurve3(
      new THREE.Vector3(-2.81, 0.4, 2.25),
      new THREE.Vector3(-1.85, 0.4, 2.25)
    )
  );
  pipeS2.curve.curves.forEach((c) => slaveFlowPath.add(c));
  slaveFlowPath.add(
    new THREE.LineCurve3(
      new THREE.Vector3(-1.4, 1.07, 2.04),
      new THREE.Vector3(-1.4, 1.07, 1.02)
    )
  );
  slaveFlowPath.add(
    new THREE.LineCurve3(
      new THREE.Vector3(-1.4, 1.07, 1.02),
      new THREE.Vector3(-1.4, 1.25, 0.8)
    )
  );

  const mixedFlowPath = new THREE.CurvePath<THREE.Vector3>();
  mixedFlowPath.add(
    new THREE.LineCurve3(
      new THREE.Vector3(-1.4, 1.25, 0.8),
      new THREE.Vector3(5.42, 1.25, 0.8)
    )
  );

  const particleCount = 90;
  const particleGeo = new THREE.SphereGeometry(0.02, 12, 12);
  const particleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const flowInstancedMesh = new THREE.InstancedMesh(
    particleGeo,
    particleMat,
    particleCount
  );
  flowInstancedMesh.instanceColor = new THREE.InstancedBufferAttribute(
    new Float32Array(particleCount * 3),
    3
  );
  flowInstancedMesh.frustumCulled = false;
  flowInstancedMesh.visible = false;
  rootGroup.add(flowInstancedMesh);

  const particles: FlowParticleData[] = [];
  const colPremier = new THREE.Color('#7dd3fc');
  const colSucrose = new THREE.Color('#fde047');
  const colMixed = new THREE.Color('#67e8f9');

  for (let i = 0; i < particleCount; i++) {
    const groupIdx = i % 3;
    const idxInGroup = Math.floor(i / 3);
    const countPerGroup = particleCount / 3;
    const tOffset = idxInGroup / countPerGroup;

    if (groupIdx === 0) {
      particles.push({ path: masterFlowPath, type: 'premier', tOffset });
      flowInstancedMesh.setColorAt(i, colPremier);
    } else if (groupIdx === 1) {
      particles.push({ path: slaveFlowPath, type: 'sucrose', tOffset });
      flowInstancedMesh.setColorAt(i, colSucrose);
    } else {
      particles.push({ path: mixedFlowPath, type: 'mixed', tOffset });
      flowInstancedMesh.setColorAt(i, colMixed);
    }
  }
  flowInstancedMesh.instanceColor.needsUpdate = true;

  const _dummyMat = new THREE.Matrix4();
  const _pos = new THREE.Vector3();

  let userXray = false;
  let userShowFlow = false;

  // =========================================================================
  // 8. X-RAY, FLOW, TAGS & WALL PASS-THROUGH TOGGLE HANDLERS
  // =========================================================================
  const setXRayAndFlowMode = (xray: boolean, showFlow: boolean) => {
    userXray = xray;
    userShowFlow = showFlow;
    const shellMat = xray ? mats.xrayVesselGlass : mats.polishedStainless316L;
    bioreactor.outerShell.material = shellMat;
    sucroseTank.outerShell.material = shellMat;
    staticMixer.outerShell.material = shellMat;
  };

  let targetLidAngle = 0;
  const setBioreactorLidOpen = (open: boolean) => {
    targetLidAngle = open ? -1.32 : 0;
  };

  const setTagsVisible = (visible: boolean) => {
    tagsGroup.visible = visible;
  };

  const setWallPassThroughVisible = (visible: boolean) => {
    wallPassThrough.visible = visible;
  };

  // =========================================================================
  // 9. REAL-TIME SIMULATION KINEMATICS & OPERATIONAL ACTION MODES
  // =========================================================================
  const updateSimulationVisuals = (
    state: ProcessState,
    elapsed: number,
    delta: number
  ) => {
    if (!rootGroup.visible) return;

    const isRunning = state.status === 'RUNNING';
    const isCipMode = state.actionMode === 'CIP_CLEANING';
    const isFillingMode = state.actionMode === 'FILLING_RELEASE';

    bioreactor.manwayLidPivot.rotation.z = THREE.MathUtils.damp(
      bioreactor.manwayLidPivot.rotation.z,
      targetLidAngle,
      6.5,
      delta
    );

    // Internal Rotary CIP Spray Balls inside both tanks (strictly contained within tank walls)
    bioreactor.cipSystem.updateCip(isCipMode, elapsed);
    sucroseTank.cipSystem.updateCip(isCipMode, elapsed);

    bioreactor.liquidMesh.visible = !isCipMode;
    sucroseTank.liquidMesh.visible = !isCipMode;

    if (isRunning || state.status === 'INTERLOCK_TRIPPED') {
      bioreactor.agitatorGroup.rotation.y += delta * 1.1;
      sucroseTank.agitatorGroup.rotation.y += delta * 1.3;
    }

    if (state.p102Running && state.sucroseActualFlowLMin > 0.05) {
      const speedRad = (state.vfd102FrequencyHz / 50) * 8.0;
      p102.shaftMesh.rotation.x += delta * speedRad;
    }

    const v101Mat = v101.statusIndicator.material as THREE.MeshStandardMaterial;
    if (isCipMode) {
      v101Mat.color.setHex(0x0284c7);
      v101Mat.emissive.setHex(0x0369a1);
    } else if (state.v101Open) {
      v101Mat.color.setHex(0x16a34a);
      v101Mat.emissive.setHex(0x15803d);
    } else {
      v101Mat.color.setHex(0xdc2626);
      v101Mat.emissive.setHex(0x991b1b);
    }

    // Show flow inside pipes automatically when running an action or when Fluxo 2" / Raio-X is enabled
    const showPipeInternals =
      userShowFlow || userXray || (isRunning && state.premierActualFlowLMin > 0.1) || isCipMode;

    outerPipeMeshes.forEach((m) => {
      m.material = showPipeInternals
        ? mats.xrayVesselGlass
        : mats.polishedStainless316L;
    });

    fluidMeshes.forEach((fm) => {
      if (fm.type === 'mixed' && !isFillingMode && !isCipMode && !userShowFlow) {
        fm.mesh.visible = true;
      } else {
        fm.mesh.visible = showPipeInternals;
      }
    });

    flowInstancedMesh.visible = showPipeInternals;

    if (
      state.fillerRunning &&
      isFillingMode &&
      !isCipMode &&
      state.totalMixtureFlowLMin > 0.5
    ) {
      const cycle = Math.sin(elapsed * 2.8);
      fillingMachine.fillingNozzleAssembly.position.y = 1.68 + cycle * 0.035;

      fillingMachine.bagsGroup.children.forEach((bagObj) => {
        const idx = bagObj.userData.bagIndex as number;
        const progress = ((elapsed * 0.22 + idx * 0.333) % 1) * 1.15 - 0.55;
        bagObj.position.z = progress;
      });
    }

    if (flowInstancedMesh.visible) {
      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        let speedMultiplier = 0;
        if (isCipMode) {
          speedMultiplier = 0.38;
        } else if (p.type === 'premier' && state.premierActualFlowLMin > 0.1) {
          speedMultiplier = (state.premierActualFlowLMin / 21.53) * 0.28;
        } else if (p.type === 'sucrose' && state.sucroseActualFlowLMin > 0.1) {
          speedMultiplier = (state.sucroseActualFlowLMin / 6.47) * 0.24;
        } else if (
          p.type === 'mixed' &&
          state.totalMixtureFlowLMin > 0.1 &&
          isFillingMode
        ) {
          speedMultiplier = (state.totalMixtureFlowLMin / 28.0) * 0.34;
        }

        const t = (p.tOffset + elapsed * speedMultiplier) % 1;
        p.path.getPointAt(t, _pos);
        _dummyMat.makeTranslation(_pos.x, _pos.y, _pos.z);
        flowInstancedMesh.setMatrixAt(i, _dummyMat);
      }
      flowInstancedMesh.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    rootGroup,
    clickableEquipment,
    equipmentGroups,
    setXRayAndFlowMode,
    setBioreactorLidOpen,
    setTagsVisible,
    setWallPassThroughVisible,
    updateSimulationVisuals,
  };
}
