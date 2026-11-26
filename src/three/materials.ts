import * as THREE from 'three';
import { ProcessState } from '../types/process';

export interface MaterialLibrary {
  polishedStainless316L: THREE.MeshPhysicalMaterial;
  brushedStainless304: THREE.MeshPhysicalMaterial;
  mirrorChrome: THREE.MeshPhysicalMaterial;
  sanitaryClampMetal: THREE.MeshPhysicalMaterial;
  epdmBlackGasket: THREE.MeshStandardMaterial;
  instrumentBlueHousing: THREE.MeshPhysicalMaterial;
  orangeInstrumentHousing: THREE.MeshPhysicalMaterial;
  whiteIndustrialCoating: THREE.MeshStandardMaterial;
  motorDarkBlue: THREE.MeshStandardMaterial;
  perforatedVentPanel: THREE.MeshStandardMaterial;
  openMeshGratingMaterial: THREE.MeshStandardMaterial;
  polycarbonateDoorGlass: THREE.MeshPhysicalMaterial;
  cleanroomWindowGlass: THREE.MeshPhysicalMaterial;
  safetyStripeDecal: THREE.MeshBasicMaterial;
  qualityBadgeMaterial: THREE.MeshStandardMaterial;
  confinedSpaceSignEC071: THREE.MeshBasicMaterial;
  confinedSpaceSignEC069: THREE.MeshBasicMaterial;
  hotSurfaceDecalMaterial: THREE.MeshBasicMaterial;
  cipLabelPurpleMaterial: THREE.MeshBasicMaterial;
  reflectiveEpoxyFloor: THREE.MeshPhysicalMaterial;
  cleanroomWallPanel: THREE.MeshStandardMaterial;
  graniteCounterMaterial: THREE.MeshStandardMaterial;
  louveredCabinetMaterial: THREE.MeshStandardMaterial;
  premierFluidMaterial: THREE.MeshPhysicalMaterial;
  sucroseFluidMaterial: THREE.MeshPhysicalMaterial;
  mixedFluidMaterial: THREE.MeshPhysicalMaterial;
  xrayVesselGlass: THREE.MeshPhysicalMaterial;
  bagFoilMaterial: THREE.MeshPhysicalMaterial;
  redEmergencyPlastic: THREE.MeshStandardMaterial;
  yellowCollarPlastic: THREE.MeshStandardMaterial;
  greenPushbutton: THREE.MeshStandardMaterial;
  blackAnodizedArm: THREE.MeshStandardMaterial;
  contactShadowMaterial: THREE.MeshBasicMaterial;
  hmiScreenMaterial: THREE.MeshBasicMaterial;
  fillerHmiScreenMaterial: THREE.MeshBasicMaterial;
  updateHmiCanvas: (state: ProcessState) => void;
  dispose: () => void;
}

export function createMaterialLibrary(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): MaterialLibrary {
  const maxAniso = renderer.capabilities.getMaxAnisotropy() || 4;
  const texturesToDispose: THREE.Texture[] = [];

  // 1. Subtle brushed / polished stainless steel roughness/bump map
  const metalRoughCanvas = document.createElement('canvas');
  metalRoughCanvas.width = 512;
  metalRoughCanvas.height = 512;
  const mCtx = metalRoughCanvas.getContext('2d')!;
  mCtx.fillStyle = '#202020';
  mCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * 512;
    const lum = 22 + Math.floor(Math.random() * 22);
    mCtx.strokeStyle = `rgb(${lum},${lum},${lum})`;
    mCtx.lineWidth = 1;
    mCtx.beginPath();
    mCtx.moveTo(0, y);
    mCtx.lineTo(512, y);
    mCtx.stroke();
  }
  const metalRoughTex = new THREE.CanvasTexture(metalRoughCanvas);
  metalRoughTex.wrapS = THREE.RepeatWrapping;
  metalRoughTex.wrapT = THREE.RepeatWrapping;
  metalRoughTex.repeat.set(3, 3);
  metalRoughTex.anisotropy = maxAniso;
  texturesToDispose.push(metalRoughTex);

  // 2. Reflective Gray Epoxy Floor procedural texture
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 1024;
  floorCanvas.height = 1024;
  const fCtx = floorCanvas.getContext('2d')!;
  fCtx.fillStyle = '#687482';
  fCtx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 1 + Math.random() * 2.5;
    fCtx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(15,23,42,0.03)';
    fCtx.beginPath();
    fCtx.arc(x, y, r, 0, Math.PI * 2);
    fCtx.fill();
  }

  fCtx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
  fCtx.lineWidth = 2;
  const gridStep = 256;
  for (let g = 0; g <= 1024; g += gridStep) {
    fCtx.beginPath();
    fCtx.moveTo(g, 0);
    fCtx.lineTo(g, 1024);
    fCtx.stroke();

    fCtx.beginPath();
    fCtx.moveTo(0, g);
    fCtx.lineTo(1024, g);
    fCtx.stroke();
  }

  const floorTex = new THREE.CanvasTexture(floorCanvas);
  floorTex.colorSpace = THREE.SRGBColorSpace;
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(7, 5);
  floorTex.anisotropy = maxAniso;
  texturesToDispose.push(floorTex);

  // 3. Open-Bar Stainless Steel Mezzanine Grating Texture (Piso Gradeado Metálico Vazado - Fotos 47 e 48)
  const grateCanvas = document.createElement('canvas');
  grateCanvas.width = 256;
  grateCanvas.height = 256;
  const gCtx = grateCanvas.getContext('2d')!;
  gCtx.clearRect(0, 0, 256, 256);

  // Bearing bars (vertical) & cross bars (horizontal) with open transparent cells
  gCtx.fillStyle = '#cbd5e1';
  for (let x = 0; x < 256; x += 16) {
    gCtx.fillRect(x, 0, 5, 256);
  }
  gCtx.fillStyle = '#94a3b8';
  for (let y = 0; y < 256; y += 32) {
    gCtx.fillRect(0, y, 256, 4);
  }
  const grateTex = new THREE.CanvasTexture(grateCanvas);
  grateTex.colorSpace = THREE.SRGBColorSpace;
  grateTex.wrapS = THREE.RepeatWrapping;
  grateTex.wrapT = THREE.RepeatWrapping;
  grateTex.repeat.set(18, 10);
  grateTex.anisotropy = maxAniso;
  texturesToDispose.push(grateTex);

  // 4. Perforated Dark Stainless Mesh (for Upper Hood of Filling Machine — Image 2)
  const perfCanvas = document.createElement('canvas');
  perfCanvas.width = 512;
  perfCanvas.height = 512;
  const pCtx = perfCanvas.getContext('2d')!;
  pCtx.fillStyle = '#8b95a1';
  pCtx.fillRect(0, 0, 512, 512);
  pCtx.fillStyle = '#333b44';
  pCtx.fillRect(18, 18, 476, 476);

  const spacing = 18;
  for (let row = 2; row < 27; row++) {
    for (let col = 2; col < 27; col++) {
      const cx = col * spacing + (row % 2 === 0 ? spacing * 0.5 : 0);
      const cy = row * spacing;
      if (cx > 26 && cx < 486 && cy > 26 && cy < 486) {
        pCtx.fillStyle = '#0e131a';
        pCtx.beginPath();
        pCtx.arc(cx, cy, 5.5, 0, Math.PI * 2);
        pCtx.fill();
      }
    }
  }
  const perfTex = new THREE.CanvasTexture(perfCanvas);
  perfTex.colorSpace = THREE.SRGBColorSpace;
  perfTex.anisotropy = maxAniso;
  texturesToDispose.push(perfTex);

  // 5. "QUALITY" Brand Plate Texture (matching Image 2 & Photo 49 Flow Panel)
  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = 512;
  badgeCanvas.height = 128;
  const bCtx = badgeCanvas.getContext('2d')!;
  bCtx.fillStyle = '#cbd5e1';
  bCtx.fillRect(0, 0, 512, 128);
  bCtx.strokeStyle = '#475569';
  bCtx.lineWidth = 6;
  bCtx.strokeRect(6, 6, 500, 116);
  bCtx.fillStyle = '#0f172a';
  bCtx.font = '900 58px "Plus Jakarta Sans", sans-serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('QUALITY', 256, 54);
  bCtx.fillStyle = '#334155';
  bCtx.font = '700 20px "DM Sans", sans-serif';
  bCtx.fillText('EQUIPAMENTOS SANITÁRIOS INOX', 256, 98);
  const badgeTex = new THREE.CanvasTexture(badgeCanvas);
  badgeTex.colorSpace = THREE.SRGBColorSpace;
  badgeTex.anisotropy = maxAniso;
  texturesToDispose.push(badgeTex);

  // 6. Confined Space Warning Signs ("PERIGO - PROIBIDA A ENTRADA - ESPAÇO CONFINADO EC-071 / EC-069" - Photos 47/48)
  const createConfinedSpaceSignTex = (ecCode: string) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 360;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 360);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 352);

    // Top Red/Black PERIGO Header
    ctx.fillStyle = '#111827';
    ctx.fillRect(14, 14, 484, 88);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(256, 58, 210, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PERIGO', 256, 60);

    // Body text
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PROIBIDA A ENTRADA', 256, 145);
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('RISCO DE MORTE', 256, 195);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ESPAÇO CONFINADO', 256, 245);

    ctx.fillStyle = '#1e293b';
    ctx.font = '900 48px "JetBrains Mono", monospace';
    ctx.fillText(ecCode, 256, 312);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    texturesToDispose.push(tex);
    return tex;
  };

  const ec071Tex = createConfinedSpaceSignTex('EC - 071');
  const ec069Tex = createConfinedSpaceSignTex('EC - 069');

  // 7. Yellow "ATENÇÃO - SUPERFÍCIE QUENTE NÃO TOQUE" Sticker (Photos 47 & 48)
  const hotCanvas = document.createElement('canvas');
  hotCanvas.width = 512;
  hotCanvas.height = 256;
  const hCtx = hotCanvas.getContext('2d')!;
  hCtx.fillStyle = '#facc15';
  hCtx.fillRect(0, 0, 512, 256);
  hCtx.strokeStyle = '#0f172a';
  hCtx.lineWidth = 10;
  hCtx.strokeRect(8, 8, 496, 240);
  hCtx.fillStyle = '#0f172a';
  hCtx.fillRect(8, 8, 496, 68);
  hCtx.fillStyle = '#facc15';
  hCtx.font = '900 42px "Plus Jakarta Sans", sans-serif';
  hCtx.textAlign = 'center';
  hCtx.fillText('ATENÇÃO', 256, 56);
  hCtx.fillStyle = '#0f172a';
  hCtx.font = '800 36px "Plus Jakarta Sans", sans-serif';
  hCtx.fillText('SUPERFÍCIE QUENTE', 256, 136);
  hCtx.font = '900 40px "Plus Jakarta Sans", sans-serif';
  hCtx.fillText('NÃO TOQUE', 256, 204);
  const hotTex = new THREE.CanvasTexture(hotCanvas);
  hotTex.colorSpace = THREE.SRGBColorSpace;
  hotTex.anisotropy = maxAniso;
  texturesToDispose.push(hotTex);

  // 8. Purple Pipe Label ("ENTRADA CIP" - Photo 49)
  const cipCanvas = document.createElement('canvas');
  cipCanvas.width = 256;
  cipCanvas.height = 64;
  const cCtx = cipCanvas.getContext('2d')!;
  cCtx.fillStyle = '#9333ea';
  cCtx.fillRect(0, 0, 256, 64);
  cCtx.fillStyle = '#ffffff';
  cCtx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  cCtx.textAlign = 'center';
  cCtx.fillText('← ENTRADA CIP', 128, 42);
  const cipTex = new THREE.CanvasTexture(cipCanvas);
  cipTex.colorSpace = THREE.SRGBColorSpace;
  texturesToDispose.push(cipTex);

  // 9. White Louvered Under-Counter Cabinet Texture (Photo 50)
  const louverCanvas = document.createElement('canvas');
  louverCanvas.width = 512;
  louverCanvas.height = 256;
  const lCtx = louverCanvas.getContext('2d')!;
  lCtx.fillStyle = '#f1f5f9';
  lCtx.fillRect(0, 0, 512, 256);
  lCtx.strokeStyle = '#cbd5e1';
  lCtx.lineWidth = 4;
  for (let d = 0; d < 4; d++) {
    const dx = d * 128;
    lCtx.strokeRect(dx + 6, 8, 116, 240);
    // Louver slats
    for (let y = 24; y < 232; y += 14) {
      lCtx.fillStyle = '#94a3b8';
      lCtx.fillRect(dx + 18, y, 92, 4);
    }
  }
  const louverTex = new THREE.CanvasTexture(louverCanvas);
  louverTex.colorSpace = THREE.SRGBColorSpace;
  louverTex.wrapS = THREE.RepeatWrapping;
  louverTex.repeat.set(2, 1);
  texturesToDispose.push(louverTex);

  // 10. Red Safety Stripe Texture (matching Image 2 polycarbonate doors)
  const stripeCanvas = document.createElement('canvas');
  stripeCanvas.width = 512;
  stripeCanvas.height = 64;
  const sCtx = stripeCanvas.getContext('2d')!;
  sCtx.fillStyle = '#dc2626';
  sCtx.fillRect(0, 8, 512, 48);
  sCtx.strokeStyle = '#ffffff';
  sCtx.lineWidth = 3;
  for (let x = 24; x < 512; x += 48) {
    sCtx.beginPath();
    sCtx.arc(x, 32, 11, 0, Math.PI * 2);
    sCtx.stroke();
  }
  const stripeTex = new THREE.CanvasTexture(stripeCanvas);
  stripeTex.colorSpace = THREE.SRGBColorSpace;
  stripeTex.wrapS = THREE.RepeatWrapping;
  stripeTex.anisotropy = maxAniso;
  texturesToDispose.push(stripeTex);

  // 11. Soft Radial Contact Shadow Texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.22)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  texturesToDispose.push(shadowTex);

  // 12. Live 3D HMI Screen Texture (Main PLC/HMI Pedestal + Filling Machine HMI)
  const hmiCanvas = document.createElement('canvas');
  hmiCanvas.width = 640;
  hmiCanvas.height = 420;
  const hmiCtx = hmiCanvas.getContext('2d')!;
  const hmiTex = new THREE.CanvasTexture(hmiCanvas);
  hmiTex.colorSpace = THREE.SRGBColorSpace;
  hmiTex.anisotropy = maxAniso;
  texturesToDispose.push(hmiTex);

  const updateHmiCanvas = (state: ProcessState) => {
    hmiCtx.fillStyle = '#0f172a';
    hmiCtx.fillRect(0, 0, 640, 420);

    hmiCtx.fillStyle =
      state.status === 'RUNNING'
        ? '#0369a1'
        : state.status === 'STOPPED'
        ? '#334155'
        : '#b91c1c';
    hmiCtx.fillRect(0, 0, 640, 54);

    hmiCtx.fillStyle = '#f8fafc';
    hmiCtx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    hmiCtx.textAlign = 'left';
    hmiCtx.fillText('IHM-CLP-101 · MISTURA EM LINHA PREMIER', 18, 34);

    hmiCtx.font = 'bold 16px "JetBrains Mono", monospace';
    hmiCtx.textAlign = 'right';
    hmiCtx.fillText(state.status, 622, 34);

    const cards = [
      {
        title: 'FT-101 PREMIER (MESTRE)',
        val: `${state.premierActualFlowLMin.toFixed(2)} L/min`,
        sub: `Tanque BR-101: ${Math.round(state.bioreactorVolumeL)} L | 0,70 bar`,
        color: '#38bdf8',
      },
      {
        title: 'FT-102 SACAROSE (JUNTO À UNIÃO)',
        val: `${state.sucroseActualFlowLMin.toFixed(2)} L/min`,
        sub: `Razão R = ${state.actualRatio.toFixed(4)} L/L`,
        color: '#fbbf24',
      },
      {
        title: 'TT-101 TEMPERATURA LINHA',
        val: `${state.processTemperatureC.toFixed(1)} °C`,
        sub: 'Faixa: 30,0 ± 2,0 °C',
        color:
          Math.abs(state.processTemperatureC - 30) <= 2 ? '#34d399' : '#f87171',
      },
      {
        title: 'SALA ENVASE · ENV-101',
        val: `${state.bagsPerMinute.toFixed(1)} bags/min`,
        sub: `Vazão Final: ${state.totalMixtureFlowLMin.toFixed(2)} L/min`,
        color: '#a78bfa',
      },
    ];

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 18 + col * 306;
      const y = 72 + row * 124;

      hmiCtx.fillStyle = '#1e293b';
      hmiCtx.fillRect(x, y, 294, 108);
      hmiCtx.strokeStyle = c.color;
      hmiCtx.lineWidth = 2;
      hmiCtx.strokeRect(x, y, 294, 108);

      hmiCtx.fillStyle = '#94a3b8';
      hmiCtx.font = 'bold 13px "DM Sans", sans-serif';
      hmiCtx.textAlign = 'left';
      hmiCtx.fillText(c.title, x + 14, y + 26);

      hmiCtx.fillStyle = c.color;
      hmiCtx.font = 'bold 28px "JetBrains Mono", monospace';
      hmiCtx.fillText(c.val, x + 14, y + 66);

      hmiCtx.fillStyle = '#cbd5e1';
      hmiCtx.font = '13px "JetBrains Mono", monospace';
      hmiCtx.fillText(c.sub, x + 14, y + 92);
    });

    hmiCtx.fillStyle = '#090d16';
    hmiCtx.fillRect(18, 326, 604, 76);
    hmiCtx.strokeStyle = '#334155';
    hmiCtx.strokeRect(18, 326, 604, 76);

    hmiCtx.fillStyle = '#e2e8f0';
    hmiCtx.font = 'bold 15px "JetBrains Mono", monospace';
    hmiCtx.textAlign = 'left';
    hmiCtx.fillText(
      `MALHA FRC-102: SP = FT-101 × ${state.ratioSetpoint.toFixed(4)}  |  VFD-102: ${state.vfd102FrequencyHz.toFixed(1)} Hz`,
      34,
      356
    );
    hmiCtx.fillStyle = '#38bdf8';
    hmiCtx.font = '14px "DM Sans", sans-serif';
    hmiCtx.fillText(
      `Clique nesta IHM para abrir o Supervisório Completo e Controle de Processo`,
      34,
      384
    );

    hmiTex.needsUpdate = true;
  };

  // Polished AISI 316L Stainless Steel (High gloss mirror-polish for 2" pipes, valves & tanks)
  const polishedStainless316L = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef2f6'),
    metalness: 0.96,
    roughness: 0.1,
    roughnessMap: metalRoughTex,
    clearcoat: 0.5,
    clearcoatRoughness: 0.07,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    anisotropyRotation: Math.PI / 2,
    envMapIntensity: 1.75,
  });

  // Brushed Stainless Steel 304 (for Filling Machine Hood & Structural Frames)
  const brushedStainless304 = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d6dde6'),
    metalness: 0.9,
    roughness: 0.25,
    roughnessMap: metalRoughTex,
    clearcoat: 0.2,
    anisotropy: isSoftwareGl ? 0 : 0.85,
    envMapIntensity: 1.35,
  });

  // Mirror Chrome (Manway lids, Tri-Clamp wing nuts, valve stems)
  const mirrorChrome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    metalness: 1.0,
    roughness: 0.03,
    clearcoat: 0.65,
    envMapIntensity: 2.0,
  });

  const sanitaryClampMetal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cbd5e1'),
    metalness: 0.94,
    roughness: 0.18,
    clearcoat: 0.3,
    envMapIntensity: 1.5,
  });

  const epdmBlackGasket = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#18181b'),
    roughness: 0.75,
    metalness: 0.05,
  });

  const instrumentBlueHousing = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0284c7'),
    metalness: 0.45,
    roughness: 0.25,
    clearcoat: 0.6,
    envMapIntensity: 1.2,
  });

  // Orange Instrument Housing (matching Photo 49 circular digital gauge & valve handles)
  const orangeInstrumentHousing = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ea580c'),
    metalness: 0.25,
    roughness: 0.3,
    clearcoat: 0.5,
  });

  // Clean White Industrial Coating (matching Photo 49 progressive cavity pump housing)
  const whiteIndustrialCoating = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f8fafc'),
    roughness: 0.28,
    metalness: 0.15,
  });

  const motorDarkBlue = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1e3a8a'),
    metalness: 0.6,
    roughness: 0.35,
  });

  const perforatedVentPanel = new THREE.MeshStandardMaterial({
    map: perfTex,
    roughness: 0.45,
    metalness: 0.75,
  });

  // Open-Bar Stainless Steel Grating Material (Mezzanine Floor around Tanks - Photos 47 & 48)
  const openMeshGratingMaterial = new THREE.MeshStandardMaterial({
    map: grateTex,
    color: new THREE.Color('#dbe4ee'),
    metalness: 0.85,
    roughness: 0.32,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
  });

  const polycarbonateDoorGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e0f2fe'),
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: isSoftwareGl ? 0.26 : 0.32,
    clearcoat: 1.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Cleanroom Double-Glazed Observation Window Glass (Photos 48 & 50)
  const cleanroomWindowGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#bae6fd'),
    metalness: 0.1,
    roughness: 0.06,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const safetyStripeDecal = new THREE.MeshBasicMaterial({
    map: stripeTex,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const qualityBadgeMaterial = new THREE.MeshStandardMaterial({
    map: badgeTex,
    roughness: 0.3,
    metalness: 0.5,
  });

  const confinedSpaceSignEC071 = new THREE.MeshBasicMaterial({
    map: ec071Tex,
    side: THREE.DoubleSide,
  });

  const confinedSpaceSignEC069 = new THREE.MeshBasicMaterial({
    map: ec069Tex,
    side: THREE.DoubleSide,
  });

  const hotSurfaceDecalMaterial = new THREE.MeshBasicMaterial({
    map: hotTex,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const cipLabelPurpleMaterial = new THREE.MeshBasicMaterial({
    map: cipTex,
    side: THREE.DoubleSide,
  });

  const reflectiveEpoxyFloor = new THREE.MeshPhysicalMaterial({
    map: floorTex,
    color: new THREE.Color('#738091'),
    metalness: 0.14,
    roughness: 0.13,
    clearcoat: 0.95,
    clearcoatRoughness: 0.09,
    reflectivity: 0.92,
    envMapIntensity: 1.4,
  });

  const cleanroomWallPanel = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f1f5f9'),
    roughness: 0.38,
    metalness: 0.06,
  });

  const graniteCounterMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#94a3b8'),
    roughness: 0.22,
    metalness: 0.15,
  });

  const louveredCabinetMaterial = new THREE.MeshStandardMaterial({
    map: louverTex,
    roughness: 0.4,
    metalness: 0.1,
  });

  const premierFluidMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0284c7'),
    emissive: new THREE.Color('#0369a1'),
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88,
  });

  const sucroseFluidMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f59e0b'),
    emissive: new THREE.Color('#b45309'),
    emissiveIntensity: 0.3,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88,
  });

  const mixedFluidMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#06b6d4'),
    emissive: new THREE.Color('#0e7490'),
    emissiveIntensity: 0.38,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.9,
  });

  const xrayVesselGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cbd5e1'),
    metalness: 0.25,
    roughness: 0.12,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const bagFoilMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f1f5f9'),
    metalness: 0.65,
    roughness: 0.22,
    clearcoat: 0.8,
  });

  const redEmergencyPlastic = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dc2626'),
    roughness: 0.3,
    metalness: 0.1,
  });

  const yellowCollarPlastic = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#facc15'),
    roughness: 0.35,
    metalness: 0.1,
  });

  const greenPushbutton = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#16a34a'),
    emissive: new THREE.Color('#15803d'),
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });

  const blackAnodizedArm = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1e293b'),
    roughness: 0.35,
    metalness: 0.7,
  });

  const contactShadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const hmiScreenMaterial = new THREE.MeshBasicMaterial({
    map: hmiTex,
  });

  const fillerHmiScreenMaterial = new THREE.MeshBasicMaterial({
    map: hmiTex,
  });

  return {
    polishedStainless316L,
    brushedStainless304,
    mirrorChrome,
    sanitaryClampMetal,
    epdmBlackGasket,
    instrumentBlueHousing,
    orangeInstrumentHousing,
    whiteIndustrialCoating,
    motorDarkBlue,
    perforatedVentPanel,
    openMeshGratingMaterial,
    polycarbonateDoorGlass,
    cleanroomWindowGlass,
    safetyStripeDecal,
    qualityBadgeMaterial,
    confinedSpaceSignEC071,
    confinedSpaceSignEC069,
    hotSurfaceDecalMaterial,
    cipLabelPurpleMaterial,
    reflectiveEpoxyFloor,
    cleanroomWallPanel,
    graniteCounterMaterial,
    louveredCabinetMaterial,
    premierFluidMaterial,
    sucroseFluidMaterial,
    mixedFluidMaterial,
    xrayVesselGlass,
    bagFoilMaterial,
    redEmergencyPlastic,
    yellowCollarPlastic,
    greenPushbutton,
    blackAnodizedArm,
    contactShadowMaterial,
    hmiScreenMaterial,
    fillerHmiScreenMaterial,
    updateHmiCanvas,
    dispose: () => {
      texturesToDispose.forEach((t) => t.dispose());
    },
  };
}
