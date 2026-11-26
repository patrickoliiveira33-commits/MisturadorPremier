import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ComparisonModal } from './components/ComparisonModal';
import { HmiModal } from './components/HmiModal';
import { HudOverlay } from './components/HudOverlay';
import { buildCleanroomEnvironment } from './three/cleanroomEnvironment';
import { buildLegacyBatchAssembly } from './three/legacyBatchAssembly';
import { createMaterialLibrary } from './three/materials';
import { buildProcessLineAssembly } from './three/processLineAssembly';
import {
  CAMERA_PRESETS,
  CameraPreset,
  EQUIPMENT_CATALOG,
  EquipmentId,
  InterlockId,
  LEGACY_CAMERA_PRESETS,
  LegacyBatchStage,
  NavigationMode,
  OperationalActionMode,
  ProcessState,
  ScenarioMode,
} from './types/process';

const INITIAL_PROCESS_STATE: ProcessState = {
  status: 'RUNNING',
  activeInterlock: 'NONE',
  actionMode: 'FILLING_RELEASE',
  v101Open: true,
  premierTargetFlowLMin: 21.53,
  premierActualFlowLMin: 21.53,
  bioreactorVolumeL: 3842,
  bioreactorPressureBar: 0.7,
  ratioSetpoint: 0.3006,
  actualRatio: 0.3006,
  p102Running: true,
  vfd102FrequencyHz: 48.5,
  sucroseTargetFlowLMin: 6.47,
  sucroseActualFlowLMin: 6.47,
  sucroseTankVolumeL: 1155,
  sucroseBrix: 56,
  sucroseViscosityCp: 30,
  pumpDischargePressureBar: 2.05,
  processTemperatureC: 30.0,
  totalMixtureFlowLMin: 28.0,
  fillerRunning: true,
  bagsPerMinute: 14.0,
  totalBagsFilled: 142,
  currentBagFillProgress: 0,
};

// Module-scope scratch math objects (Zero GC inside render loop)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _lookDir = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // Active Scenario: default to 'legacy_batch' (3,000 L -> 5,000 L + CIP Cleaning + Filling)
  const [activeScenario, setActiveScenario] =
    useState<ScenarioMode>('legacy_batch');
  const [comparisonModalOpen, setComparisonModalOpen] =
    useState<boolean>(false);

  // Unified Operational Action Mode ('PREP_MIX' | 'FILLING_RELEASE' | 'CIP_CLEANING')
  const [actionMode, setActionMode] =
    useState<OperationalActionMode>('PREP_MIX');

  // Legacy Batch 3-Stage Animation State
  const [legacyStage, setLegacyStage] = useState<LegacyBatchStage>(1);
  const [legacyProgress, setLegacyProgress] = useState<number>(0.45);
  const [legacyAutoPlay, setLegacyAutoPlay] = useState<boolean>(true);

  const [navMode, setNavMode] = useState<NavigationMode>('orbit');
  const [activePresetId, setActivePresetId] =
    useState<string>('legacy_isometric');
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [flowVisible, setFlowVisible] = useState<boolean>(false);
  const [wallsVisible, setWallsVisible] = useState<boolean>(true);
  const [tagsVisible, setTagsVisible] = useState<boolean>(true);
  const [bioreactorLidOpen, setBioreactorLidOpen] = useState<boolean>(false);
  const [selectedEquipmentId, setSelectedEquipmentId] =
    useState<EquipmentId | null>(null);
  const [hmiModalOpen, setHmiModalOpen] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [processState, setProcessState] = useState<ProcessState>(
    INITIAL_PROCESS_STATE
  );

  // Refs synced with React state for zero-teardown access inside the Three.js loop
  const processStateRef = useRef<ProcessState>(INITIAL_PROCESS_STATE);
  processStateRef.current = processState;

  const activeScenarioRef = useRef<ScenarioMode>(activeScenario);
  activeScenarioRef.current = activeScenario;

  const actionModeRef = useRef<OperationalActionMode>(actionMode);
  actionModeRef.current = actionMode;

  const legacyStageRef = useRef<LegacyBatchStage>(legacyStage);
  legacyStageRef.current = legacyStage;

  const legacyProgressRef = useRef<number>(legacyProgress);
  legacyProgressRef.current = legacyProgress;

  const navModeRef = useRef<NavigationMode>(navMode);
  navModeRef.current = navMode;

  const cameraTransitionRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(-1.2, 4.5, 9.2),
    targetLook: new THREE.Vector3(-2.2, 2.0, -0.8),
  });

  const sceneToggleXrayRef = useRef<
    ((xray: boolean, showFlow: boolean) => void) | null
  >(null);
  const sceneToggleLidRef = useRef<((open: boolean) => void) | null>(null);
  const sceneToggleWallsRef = useRef<
    ((visible: boolean, isLegacy: boolean) => void) | null
  >(null);
  const sceneToggleTagsRef = useRef<((visible: boolean) => void) | null>(null);
  const sceneSwitchScenarioRef = useRef<((mode: ScenarioMode) => void) | null>(
    null
  );

  // Automatic 3-stage cycle progression for Legacy Batch scenario when legacyAutoPlay is true
  useEffect(() => {
    if (activeScenario !== 'legacy_batch' || !legacyAutoPlay) return;

    const tickMs = 50;
    const timer = window.setInterval(() => {
      const currentStage = legacyStageRef.current;
      const stageDurationSec =
        currentStage === 1 ? 4.5 : currentStage === 2 ? 6.0 : 5.5;
      const step = tickMs / 1000 / stageDurationSec;

      const nextProg = legacyProgressRef.current + step;
      if (nextProg >= 1.0) {
        const nextStage: LegacyBatchStage =
          currentStage === 1 ? 2 : currentStage === 2 ? 3 : 1;
        legacyStageRef.current = nextStage;
        legacyProgressRef.current = 0;
        setLegacyStage(nextStage);
        setLegacyProgress(0);

        // Sync actionMode indicator with the automatic stage cycle
        const nextAction: OperationalActionMode =
          nextStage === 3 ? 'FILLING_RELEASE' : 'PREP_MIX';
        actionModeRef.current = nextAction;
        setActionMode(nextAction);
      } else {
        legacyProgressRef.current = nextProg;
        setLegacyProgress(nextProg);
      }
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [activeScenario, legacyAutoPlay]);

  // Select one of the 3 Operational Action Modes (Mistura, Liberação de Envase, Limpeza CIP)
  const handleSelectActionMode = useCallback(
    (nextAction: OperationalActionMode) => {
      setActionMode(nextAction);
      actionModeRef.current = nextAction;

      // Update Inline Mix ProcessState
      setProcessState((prev) => {
        if (nextAction === 'CIP_CLEANING') {
          return {
            ...prev,
            status: 'RUNNING',
            actionMode: 'CIP_CLEANING',
            v101Open: true,
            p102Running: true,
            fillerRunning: false,
            bagsPerMinute: 0,
          };
        }
        if (nextAction === 'PREP_MIX') {
          return {
            ...prev,
            status: 'RUNNING',
            actionMode: 'PREP_MIX',
            v101Open: true,
            p102Running: true,
            premierTargetFlowLMin: 21.53,
            premierActualFlowLMin: 21.53,
            sucroseTargetFlowLMin: 6.47,
            sucroseActualFlowLMin: 6.47,
            totalMixtureFlowLMin: 28.0,
            fillerRunning: false,
            bagsPerMinute: 0,
          };
        }
        // FILLING_RELEASE
        return {
          ...prev,
          status: 'RUNNING',
          actionMode: 'FILLING_RELEASE',
          v101Open: true,
          p102Running: true,
          premierTargetFlowLMin: 21.53,
          premierActualFlowLMin: 21.53,
          sucroseTargetFlowLMin: 6.47,
          sucroseActualFlowLMin: 6.47,
          totalMixtureFlowLMin: 28.0,
          fillerRunning: true,
          bagsPerMinute: 14.0,
        };
      });

      // Also sync Legacy Batch stage when clicking an Action button
      if (nextAction === 'PREP_MIX') {
        setLegacyAutoPlay(false);
        setLegacyStage(2);
        legacyStageRef.current = 2;
        setLegacyProgress(0.5);
        legacyProgressRef.current = 0.5;
      } else if (nextAction === 'FILLING_RELEASE') {
        setLegacyAutoPlay(false);
        setLegacyStage(3);
        legacyStageRef.current = 3;
        setLegacyProgress(0.6);
        legacyProgressRef.current = 0.6;
      } else if (nextAction === 'CIP_CLEANING') {
        setLegacyAutoPlay(false);
        setLegacyStage(3);
        legacyStageRef.current = 3;
        setLegacyProgress(0.8);
        legacyProgressRef.current = 0.8;
      }
    },
    []
  );

  // Select a specific stage in Legacy Batch scenario (pauses auto-play so user can inspect)
  const handleSelectLegacyStage = useCallback((stage: LegacyBatchStage) => {
    setLegacyAutoPlay(false);
    setLegacyStage(stage);
    const defaultProg = stage === 1 ? 0.85 : stage === 2 ? 0.55 : 0.65;
    legacyStageRef.current = stage;
    legacyProgressRef.current = defaultProg;
    setLegacyProgress(defaultProg);

    const mappedAction: OperationalActionMode =
      stage === 3 ? 'FILLING_RELEASE' : 'PREP_MIX';
    setActionMode(mappedAction);
    actionModeRef.current = mappedAction;
  }, []);

  const handleToggleLegacyAutoPlay = useCallback(() => {
    setLegacyAutoPlay((prev) => {
      const next = !prev;
      if (next) {
        setActionMode('PREP_MIX');
        actionModeRef.current = 'PREP_MIX';
        if (legacyProgressRef.current >= 0.95) {
          legacyProgressRef.current = 0;
          setLegacyProgress(0);
        }
      }
      return next;
    });
  }, []);

  // Switch between Legacy Batch (3,000 L -> 5,000 L + CIP) and Inline Mixing scenarios
  const handleSelectScenario = useCallback(
    (mode: ScenarioMode) => {
      setActiveScenario(mode);
      setSelectedEquipmentId(null);
      if (sceneSwitchScenarioRef.current) {
        sceneSwitchScenarioRef.current(mode);
      }
      if (sceneToggleWallsRef.current) {
        sceneToggleWallsRef.current(wallsVisible, mode === 'legacy_batch');
      }

      const defaultPreset =
        mode === 'legacy_batch' ? LEGACY_CAMERA_PRESETS[0] : CAMERA_PRESETS[0];
      setActivePresetId(defaultPreset.id);
      cameraTransitionRef.current.targetPos.set(...defaultPreset.pos);
      cameraTransitionRef.current.targetLook.set(...defaultPreset.target);
      cameraTransitionRef.current.active = true;
    },
    [wallsVisible]
  );

  // Recalculate closed-loop proportional ratio control (FRC-102: SP = FT-101 * 0.3006)
  const computeClosedLoopState = useCallback(
    (
      base: ProcessState,
      overrides: Partial<ProcessState>
    ): ProcessState => {
      const next = { ...base, ...overrides };

      if (next.status === 'EMERGENCY_STOP') {
        next.v101Open = false;
        next.p102Running = false;
        next.fillerRunning = false;
        next.premierActualFlowLMin = 0;
        next.sucroseTargetFlowLMin = 0;
        next.sucroseActualFlowLMin = 0;
        next.vfd102FrequencyHz = 0;
        next.totalMixtureFlowLMin = 0;
        next.bagsPerMinute = 0;
        next.pumpDischargePressureBar = 0;
        return next;
      }

      if (next.status === 'STOPPED') {
        next.v101Open = false;
        next.p102Running = false;
        next.fillerRunning = false;
        next.premierActualFlowLMin = 0;
        next.sucroseTargetFlowLMin = 0;
        next.sucroseActualFlowLMin = 0;
        next.vfd102FrequencyHz = 0;
        next.totalMixtureFlowLMin = 0;
        next.bagsPerMinute = 0;
        next.pumpDischargePressureBar = 0.1;
        return next;
      }

      if (
        next.activeInterlock === 'NO_PREMIER_FLOW' ||
        next.premierTargetFlowLMin <= 0.05
      ) {
        next.v101Open = next.premierTargetFlowLMin > 0.05;
        next.premierActualFlowLMin = 0;
        next.p102Running = false;
        next.sucroseTargetFlowLMin = 0;
        next.sucroseActualFlowLMin = 0;
        next.vfd102FrequencyHz = 0;
        next.totalMixtureFlowLMin = 0;
        next.bagsPerMinute = 0;
        next.pumpDischargePressureBar = 0.2;
        return next;
      }

      if (
        next.activeInterlock === 'LOW_SUCROSE_LEVEL' ||
        next.activeInterlock === 'HIGH_LINE_PRESSURE' ||
        next.activeInterlock === 'FLOWMETER_FAULT' ||
        next.activeInterlock === 'FILLER_STOPPED'
      ) {
        next.status = 'INTERLOCK_TRIPPED';
        next.v101Open = false;
        next.p102Running = false;
        next.fillerRunning = false;
        next.premierActualFlowLMin = 0;
        next.sucroseTargetFlowLMin = 0;
        next.sucroseActualFlowLMin = 0;
        next.vfd102FrequencyHz = 0;
        next.totalMixtureFlowLMin = 0;
        next.bagsPerMinute = 0;
        next.pumpDischargePressureBar =
          next.activeInterlock === 'HIGH_LINE_PRESSURE' ? 4.25 : 0.15;
        return next;
      }

      next.v101Open = true;
      next.p102Running = true;
      next.fillerRunning = next.actionMode === 'FILLING_RELEASE';
      next.premierActualFlowLMin = next.premierTargetFlowLMin;
      next.sucroseTargetFlowLMin = Number(
        (next.premierActualFlowLMin * next.ratioSetpoint).toFixed(2)
      );

      if (next.activeInterlock === 'RATIO_DEVIATION') {
        next.status = 'INTERLOCK_TRIPPED';
        next.sucroseActualFlowLMin = Number(
          (next.sucroseTargetFlowLMin * 0.84).toFixed(2)
        );
        next.actualRatio = Number(
          (next.sucroseActualFlowLMin / next.premierActualFlowLMin).toFixed(4)
        );
      } else {
        next.sucroseActualFlowLMin = next.sucroseTargetFlowLMin;
        next.actualRatio = next.ratioSetpoint;
      }

      if (
        next.activeInterlock === 'TEMP_OUT_OF_RANGE' &&
        Math.abs(next.processTemperatureC - 30) <= 2
      ) {
        next.processTemperatureC = 33.4;
      }

      next.vfd102FrequencyHz = Number(
        Math.min(60, (next.sucroseActualFlowLMin / 8.0) * 60).toFixed(1)
      );
      next.pumpDischargePressureBar = Number(
        (1.45 + (next.sucroseActualFlowLMin / 6.47) * 0.65).toFixed(2)
      );
      next.totalMixtureFlowLMin = Number(
        (next.premierActualFlowLMin + next.sucroseActualFlowLMin).toFixed(2)
      );
      next.bagsPerMinute =
        next.actionMode === 'FILLING_RELEASE'
          ? Number((next.totalMixtureFlowLMin / 2.0).toFixed(1))
          : 0;

      return next;
    },
    []
  );

  // Periodic bag counter & tank level update while running
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProcessState((prev) => {
        if (
          prev.status !== 'RUNNING' ||
          prev.actionMode !== 'FILLING_RELEASE' ||
          prev.totalMixtureFlowLMin <= 0.5
        ) {
          return prev;
        }
        const bagsIncrement = prev.bagsPerMinute / 60;
        const newProgress = prev.currentBagFillProgress + bagsIncrement * 100;
        const addedBags = Math.floor(newProgress / 100);
        return {
          ...prev,
          totalBagsFilled: prev.totalBagsFilled + addedBags,
          currentBagFillProgress: newProgress % 100,
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Keyboard shortcut 'H' for Zen / Cinema mode (collapse bottom dock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync X-Ray and Flow visibility with 3D scene materials
  useEffect(() => {
    if (sceneToggleXrayRef.current) {
      sceneToggleXrayRef.current(xrayMode, flowVisible);
    }
  }, [xrayMode, flowVisible]);

  // Sync Bioreactor Manway Lid state with 3D hinge animation
  useEffect(() => {
    if (sceneToggleLidRef.current) {
      sceneToggleLidRef.current(bioreactorLidOpen);
    }
  }, [bioreactorLidOpen]);

  // Sync Cleanroom Walls & Partition visibility
  useEffect(() => {
    if (sceneToggleWallsRef.current) {
      sceneToggleWallsRef.current(
        wallsVisible,
        activeScenario === 'legacy_batch'
      );
    }
  }, [wallsVisible, activeScenario]);

  // Sync 3D Instrument Tags & Callout Banners visibility
  useEffect(() => {
    if (sceneToggleTagsRef.current) {
      sceneToggleTagsRef.current(tagsVisible);
    }
  }, [tagsVisible]);

  // Camera Preset Selection Handler
  const handleSelectCameraPreset = useCallback((preset: CameraPreset) => {
    setActivePresetId(preset.id);
    cameraTransitionRef.current.targetPos.set(...preset.pos);
    cameraTransitionRef.current.targetLook.set(...preset.target);
    cameraTransitionRef.current.active = true;
  }, []);

  // Focus on specific 3D Equipment
  const handleFocusEquipment = useCallback((id: EquipmentId) => {
    const spec = EQUIPMENT_CATALOG[id];
    if (!spec) return;
    cameraTransitionRef.current.targetPos.set(...spec.cameraPos);
    cameraTransitionRef.current.targetLook.set(...spec.cameraTarget);
    cameraTransitionRef.current.active = true;
  }, []);

  // Switch between First-Person Walk Mode and Free Orbit Mode
  const handleSelectNavMode = useCallback((mode: NavigationMode) => {
    setNavMode(mode);
    if (mode === 'walk') {
      cameraTransitionRef.current.targetPos.set(
        cameraTransitionRef.current.targetPos.x,
        1.7,
        Math.max(3.6, cameraTransitionRef.current.targetPos.z)
      );
      cameraTransitionRef.current.targetLook.set(0, 1.45, 0);
      cameraTransitionRef.current.active = true;
    }
  }, []);

  // =========================================================================
  // INITIALIZE THREE.JS SCENE, PBR ENVIRONMENT & ANIMATION LOOP ONCE
  // =========================================================================
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');
    scene.fog = new THREE.FogExp2('#1e293b', 0.018);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    // Start in Isometric view of the Legacy Batch 3,000 L -> 5,000 L + Filling scenario
    camera.position.set(-1.2, 4.5, 9.2);

    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.target.set(-2.2, 2.0, -0.8);
    orbitControls.enableDamping = !isSoftwareGl;
    orbitControls.dampingFactor = 0.06;
    orbitControls.maxPolarAngle = Math.PI / 2 - 0.03;
    orbitControls.minDistance = 0.7;
    orbitControls.maxDistance = 23.0;
    orbitControls.update();

    const cancelCameraTransition = () => {
      cameraTransitionRef.current.active = false;
    };
    orbitControls.addEventListener('start', cancelCameraTransition);

    const mats = createMaterialLibrary(renderer, isSoftwareGl);
    mats.updateHmiCanvas(processStateRef.current);

    const cleanroom = buildCleanroomEnvironment(scene, mats, isSoftwareGl);
    const processLine = buildProcessLineAssembly(scene, mats);
    const legacyBatch = buildLegacyBatchAssembly(scene, mats);

    // Initialize visibility for default 'legacy_batch' scenario
    legacyBatch.rootGroup.visible = true;
    processLine.rootGroup.visible = false;
    cleanroom.setWallsVisible(true, true);

    sceneSwitchScenarioRef.current = (mode: ScenarioMode) => {
      legacyBatch.rootGroup.visible = mode === 'legacy_batch';
      processLine.rootGroup.visible = mode === 'inline_mix';
    };

    sceneToggleXrayRef.current = (xray: boolean, showFlow: boolean) => {
      processLine.setXRayAndFlowMode(xray, showFlow);
      legacyBatch.setXRayAndFlowMode(xray, showFlow);
    };
    sceneToggleLidRef.current = (open: boolean) => {
      processLine.setBioreactorLidOpen(open);
      legacyBatch.setBioreactorLidOpen(open);
    };
    sceneToggleTagsRef.current = (visible: boolean) => {
      processLine.setTagsVisible(visible);
      legacyBatch.setTagsVisible(visible);
    };
    sceneToggleWallsRef.current = (visible: boolean, isLegacy: boolean) => {
      cleanroom.setWallsVisible(visible, isLegacy);
      processLine.setWallPassThroughVisible(visible);
      legacyBatch.setWallPassThroughVisible(visible);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const keysPressed: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      keysPressed[e.code] = true;
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(e.code)
      ) {
        cameraTransitionRef.current.active = false;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let isPointerDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let walkYaw = 0;
    let walkPitch = -0.06;

    const syncWalkAnglesFromCamera = () => {
      camera.getWorldDirection(_lookDir);
      walkYaw = Math.atan2(-_lookDir.x, -_lookDir.z);
      walkPitch = Math.asin(THREE.MathUtils.clamp(_lookDir.y, -0.85, 0.85));
    };
    syncWalkAnglesFromCamera();

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let lastHoverRaycastTime = 0;

    const onPointerDown = (e: PointerEvent) => {
      isPointerDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (navModeRef.current === 'walk') {
        syncWalkAnglesFromCamera();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isPointerDragging && navModeRef.current === 'walk') {
        const dx = e.clientX - pointerDownPos.x;
        const dy = e.clientY - pointerDownPos.y;
        pointerDownPos = { x: e.clientX, y: e.clientY };

        walkYaw -= dx * 0.0045;
        walkPitch = THREE.MathUtils.clamp(
          walkPitch - dy * 0.0045,
          -Math.PI / 2.6,
          Math.PI / 2.6
        );
        _euler.set(walkPitch, walkYaw, 0, 'YXZ');
        camera.quaternion.setFromEuler(_euler);
        camera.getWorldDirection(_lookDir);
        orbitControls.target.copy(camera.position).addScaledVector(_lookDir, 3.0);
        return;
      }

      if (activeScenarioRef.current !== 'inline_mix') {
        renderer.domElement.style.cursor =
          navModeRef.current === 'walk' ? 'grab' : 'default';
        return;
      }

      const now = performance.now();
      if (now - lastHoverRaycastTime < 50) return;
      lastHoverRaycastTime = now;

      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const hits = raycaster.intersectObjects(
        processLine.clickableEquipment,
        true
      );
      renderer.domElement.style.cursor =
        hits.length > 0
          ? 'pointer'
          : navModeRef.current === 'walk'
          ? 'grab'
          : 'default';
    };

    const onPointerUp = (e: PointerEvent) => {
      const moveDist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      isPointerDragging = false;

      if (moveDist < 6 && activeScenarioRef.current === 'inline_mix') {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        const hits = raycaster.intersectObjects(
          processLine.clickableEquipment,
          true
        );
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.equipmentId as
            | EquipmentId
            | undefined;
          if (hitId) {
            setSelectedEquipmentId(hitId);
            if (hitId === 'HMI_PANEL') {
              setHmiModalOpen(true);
            }
          }
        }
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', onPointerDown);
    domElem.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let lastHmiCanvasUpdate = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (cameraTransitionRef.current.active) {
        const dampFactor = 1 - Math.exp(-5.5 * delta);
        camera.position.lerp(cameraTransitionRef.current.targetPos, dampFactor);
        orbitControls.target.lerp(
          cameraTransitionRef.current.targetLook,
          dampFactor
        );
        camera.lookAt(orbitControls.target);

        if (
          camera.position.distanceTo(cameraTransitionRef.current.targetPos) <
            0.04 &&
          orbitControls.target.distanceTo(
            cameraTransitionRef.current.targetLook
          ) < 0.04
        ) {
          cameraTransitionRef.current.active = false;
          syncWalkAnglesFromCamera();
        }
      }

      const moveForward =
        Number(Boolean(keysPressed['KeyW'] || keysPressed['ArrowUp'])) -
        Number(Boolean(keysPressed['KeyS'] || keysPressed['ArrowDown']));
      const moveRight =
        Number(Boolean(keysPressed['KeyD'] || keysPressed['ArrowRight'])) -
        Number(Boolean(keysPressed['KeyA'] || keysPressed['ArrowLeft']));

      if (moveForward !== 0 || moveRight !== 0) {
        const walkSpeed =
          (keysPressed['ShiftLeft'] || keysPressed['ShiftRight'] ? 6.5 : 3.8) *
          delta;
        camera.getWorldDirection(_forward);
        _forward.y = 0;
        _forward.normalize();
        _right.crossVectors(_forward, camera.up).normalize();

        _moveVec
          .set(0, 0, 0)
          .addScaledVector(_forward, moveForward * walkSpeed)
          .addScaledVector(_right, moveRight * walkSpeed);

        camera.position.add(_moveVec);
        orbitControls.target.add(_moveVec);

        camera.position.x = THREE.MathUtils.clamp(
          camera.position.x,
          -11.8,
          11.8
        );
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -7.8, 7.8);
      }

      if (navModeRef.current === 'walk') {
        orbitControls.enabled = false;
        let floorElevation = 0.0;
        const cx = camera.position.x;
        const cz = camera.position.z;

        // Shared Mezzanine Grating in Sala 1 spans X in [-10.3, -1.35], Z in [-4.3, 0.3] at Y = 2.85 m in BOTH scenarios!
        if (cx >= -10.3 && cx <= -1.35 && cz >= -4.3 && cz <= 0.3) {
          floorElevation = 2.85;
        } else if (cx >= -10.15 && cx <= -9.0 && cz > 0.3 && cz <= 3.15) {
          const stairT = THREE.MathUtils.clamp(
            (3.08 - cz) / (3.08 - 0.28),
            0,
            1
          );
          floorElevation = stairT * 2.85;
        }

        const targetEyeY = floorElevation + 1.65;
        if (!cameraTransitionRef.current.active) {
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            targetEyeY,
            7.5,
            delta
          );
        }
      } else {
        orbitControls.enabled = true;
        orbitControls.update();
      }

      if (activeScenarioRef.current === 'legacy_batch') {
        legacyBatch.updateLegacySimulation(
          legacyStageRef.current,
          legacyProgressRef.current,
          actionModeRef.current,
          elapsed,
          delta
        );
      } else {
        processLine.updateSimulationVisuals(
          processStateRef.current,
          elapsed,
          delta
        );
      }

      if (elapsed - lastHmiCanvasUpdate > 0.25) {
        lastHmiCanvasUpdate = elapsed;
        mats.updateHmiCanvas(processStateRef.current);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      domElem.removeEventListener('pointerdown', onPointerDown);
      domElem.removeEventListener('pointermove', onPointerMove);
      orbitControls.dispose();
      mats.dispose();
      renderer.dispose();
      if (container.contains(domElem)) {
        container.removeChild(domElem);
      }
    };
  }, []);

  // =========================================================================
  // HMI CONTROL HANDLERS
  // =========================================================================
  const handleSetPremierFlow = useCallback(
    (flow: number) => {
      setProcessState((prev) =>
        computeClosedLoopState(prev, {
          status: flow > 0.05 ? 'RUNNING' : 'INTERLOCK_TRIPPED',
          activeInterlock: flow <= 0.05 ? 'NO_PREMIER_FLOW' : 'NONE',
          premierTargetFlowLMin: flow,
        })
      );
    },
    [computeClosedLoopState]
  );

  const handleSetTemperature = useCallback(
    (temp: number) => {
      setProcessState((prev) =>
        computeClosedLoopState(prev, {
          processTemperatureC: temp,
          activeInterlock:
            Math.abs(temp - 30) > 2.0
              ? 'TEMP_OUT_OF_RANGE'
              : prev.activeInterlock === 'TEMP_OUT_OF_RANGE'
              ? 'NONE'
              : prev.activeInterlock,
        })
      );
    },
    [computeClosedLoopState]
  );

  const handleToggleSystemRun = useCallback(() => {
    setProcessState((prev) => {
      const nextStatus = prev.status === 'RUNNING' ? 'STOPPED' : 'RUNNING';
      return computeClosedLoopState(prev, {
        status: nextStatus,
        activeInterlock: 'NONE',
        premierTargetFlowLMin:
          nextStatus === 'RUNNING' && prev.premierTargetFlowLMin < 1
            ? 21.53
            : prev.premierTargetFlowLMin,
      });
    });
  }, [computeClosedLoopState]);

  const handleTriggerInterlock = useCallback(
    (interlock: InterlockId) => {
      setProcessState((prev) =>
        computeClosedLoopState(prev, {
          status: interlock === 'NONE' ? 'RUNNING' : 'INTERLOCK_TRIPPED',
          activeInterlock: interlock,
        })
      );
    },
    [computeClosedLoopState]
  );

  const handleTriggerEmergencyStop = useCallback(() => {
    setProcessState((prev) =>
      computeClosedLoopState(prev, {
        status: 'EMERGENCY_STOP',
      })
    );
  }, [computeClosedLoopState]);

  const handleResetSystem = useCallback(() => {
    setActionMode('FILLING_RELEASE');
    actionModeRef.current = 'FILLING_RELEASE';
    setProcessState((prev) => ({
      ...INITIAL_PROCESS_STATE,
      totalBagsFilled: prev.totalBagsFilled,
    }));
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0f17]">
      <div
        ref={canvasMountRef}
        className="fixed inset-0 w-screen h-screen z-0"
      />

      <HudOverlay
        activeScenario={activeScenario}
        onSelectScenario={handleSelectScenario}
        onOpenComparisonModal={() => setComparisonModalOpen(true)}
        actionMode={actionMode}
        onSelectActionMode={handleSelectActionMode}
        legacyStage={legacyStage}
        legacyProgress={legacyProgress}
        legacyAutoPlay={legacyAutoPlay}
        onSelectLegacyStage={handleSelectLegacyStage}
        onToggleLegacyAutoPlay={handleToggleLegacyAutoPlay}
        navMode={navMode}
        onSelectNavMode={handleSelectNavMode}
        activePresetId={activePresetId}
        onSelectCameraPreset={handleSelectCameraPreset}
        xrayMode={xrayMode}
        onToggleXray={() => setXrayMode((v) => !v)}
        flowVisible={flowVisible}
        onToggleFlow={() => setFlowVisible((v) => !v)}
        wallsVisible={wallsVisible}
        onToggleWalls={() => setWallsVisible((v) => !v)}
        tagsVisible={tagsVisible}
        onToggleTags={() => setTagsVisible((v) => !v)}
        selectedEquipmentId={selectedEquipmentId}
        onSelectEquipment={setSelectedEquipmentId}
        onFocusEquipment={handleFocusEquipment}
        onOpenHmiModal={() => setHmiModalOpen(true)}
        processState={processState}
        onToggleRun={handleToggleSystemRun}
        onResetProcess={handleResetSystem}
        bioreactorLidOpen={bioreactorLidOpen}
        onToggleBioreactorLid={() => setBioreactorLidOpen((v) => !v)}
        dockCollapsed={dockCollapsed}
        onToggleDock={() => setDockCollapsed((v) => !v)}
      />

      <ComparisonModal
        isOpen={comparisonModalOpen}
        onClose={() => setComparisonModalOpen(false)}
        activeScenario={activeScenario}
        onSelectScenario={handleSelectScenario}
      />

      <HmiModal
        isOpen={hmiModalOpen}
        onClose={() => setHmiModalOpen(false)}
        processState={processState}
        onSetPremierFlow={handleSetPremierFlow}
        onSetTemperature={handleSetTemperature}
        onToggleSystemRun={handleToggleSystemRun}
        onTriggerInterlock={handleTriggerInterlock}
        onTriggerEmergencyStop={handleTriggerEmergencyStop}
        onResetSystem={handleResetSystem}
      />
    </div>
  );
}
