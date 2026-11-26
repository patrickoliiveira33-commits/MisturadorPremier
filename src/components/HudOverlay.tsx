import React from 'react';
import {
  Award,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Droplets,
  Eye,
  Footprints,
  Gauge,
  Layers,
  PackageCheck,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Scan,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPreset,
  EQUIPMENT_CATALOG,
  EquipmentId,
  LEGACY_CAMERA_PRESETS,
  LegacyBatchStage,
  NavigationMode,
  OperationalActionMode,
  ProcessState,
  ScenarioMode,
} from '../types/process';

interface HudOverlayProps {
  activeScenario: ScenarioMode;
  onSelectScenario: (mode: ScenarioMode) => void;
  onOpenComparisonModal: () => void;
  actionMode: OperationalActionMode;
  onSelectActionMode: (action: OperationalActionMode) => void;
  legacyStage: LegacyBatchStage;
  legacyProgress: number;
  legacyAutoPlay: boolean;
  onSelectLegacyStage: (stage: LegacyBatchStage) => void;
  onToggleLegacyAutoPlay: () => void;
  navMode: NavigationMode;
  onSelectNavMode: (mode: NavigationMode) => void;
  activePresetId: string;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  xrayMode: boolean;
  onToggleXray: () => void;
  flowVisible: boolean;
  onToggleFlow: () => void;
  wallsVisible: boolean;
  onToggleWalls: () => void;
  tagsVisible: boolean;
  onToggleTags: () => void;
  selectedEquipmentId: EquipmentId | null;
  onSelectEquipment: (id: EquipmentId | null) => void;
  onFocusEquipment: (id: EquipmentId) => void;
  onOpenHmiModal: () => void;
  processState: ProcessState;
  onToggleRun: () => void;
  onResetProcess: () => void;
  bioreactorLidOpen: boolean;
  onToggleBioreactorLid: () => void;
  dockCollapsed: boolean;
  onToggleDock: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  activeScenario,
  onSelectScenario,
  onOpenComparisonModal,
  actionMode,
  onSelectActionMode,
  legacyStage,
  legacyProgress,
  legacyAutoPlay,
  onSelectLegacyStage,
  onToggleLegacyAutoPlay,
  navMode,
  onSelectNavMode,
  activePresetId,
  onSelectCameraPreset,
  xrayMode,
  onToggleXray,
  flowVisible,
  onToggleFlow,
  wallsVisible,
  onToggleWalls,
  tagsVisible,
  onToggleTags,
  selectedEquipmentId,
  onSelectEquipment,
  onFocusEquipment,
  onOpenHmiModal,
  processState,
  onToggleRun,
  onResetProcess,
  bioreactorLidOpen,
  onToggleBioreactorLid,
  dockCollapsed,
  onToggleDock,
}) => {
  const selectedSpec =
    activeScenario === 'inline_mix' && selectedEquipmentId
      ? EQUIPMENT_CATALOG[selectedEquipmentId]
      : null;

  // Compute live volumes for the Legacy Batch 3,000 L -> 5,000 L display
  const legacySugarVolL =
    actionMode === 'CIP_CLEANING' || actionMode === 'FILLING_RELEASE'
      ? 0
      : legacyStage === 1
      ? 3000
      : legacyStage === 2
      ? Math.round(Math.max(0, 3000 * (1 - legacyProgress)))
      : 0;

  const legacyBioreactorVolL =
    actionMode === 'CIP_CLEANING'
      ? 0
      : actionMode === 'FILLING_RELEASE'
      ? 5000
      : legacyStage === 1
      ? 2000
      : legacyStage === 2
      ? Math.round(2000 + 3000 * legacyProgress)
      : 5000;

  const currentPresets =
    activeScenario === 'legacy_batch' ? LEGACY_CAMERA_PRESETS : CAMERA_PRESETS;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4">
      {/* Top Bar: Scenario Comparison Switcher + Telemetry + Primary Action */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Left Top: Scenario Switcher + Live Process Metadata */}
        <div className="flex flex-col gap-2">
          {/* Scenario Selector Bar */}
          <div
            className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-700/90 p-1.5 shadow-xl"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.95)' }}
          >
            <button
              onClick={() => onSelectScenario('legacy_batch')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                activeScenario === 'legacy_batch'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Award className="h-4 w-4 shrink-0" />
              <span>Modelo Antigo: 3.000 L → 5.000 L + Limpeza (Preferido)</span>
            </button>

            <button
              onClick={() => onSelectScenario('inline_mix')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                activeScenario === 'inline_mix'
                  ? 'bg-sky-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4 shrink-0" />
              <span>Modelo Novo: Mistura em Linha</span>
            </button>

            <div className="h-5 w-px bg-slate-700 mx-0.5 hidden sm:block" />

            <button
              onClick={onOpenComparisonModal}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-950/80 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900 transition-colors whitespace-nowrap"
            >
              <Scale className="h-3.5 w-3.5 shrink-0" />
              <span>Quadro Comparativo</span>
            </button>
          </div>

          {/* Scenario-Specific Status Strip */}
          {activeScenario === 'legacy_batch' ? (
            <div
              className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-lg border border-slate-700/80 px-4 py-2 shadow-lg"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.92)' }}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
                <span>
                  {actionMode === 'CIP_CLEANING'
                    ? 'AÇÃO: Limpeza CIP Interna (Jatos d’Água 100% Contidos nos Tanques)'
                    : actionMode === 'FILLING_RELEASE'
                    ? 'AÇÃO: Liberação de Envase (5.000 L Homogeneizado → ENV-101) + Limpeza 3.000 L'
                    : legacyStage === 1
                    ? 'ETAPA 1: “Preparo do açúcar – 3.000 L”'
                    : legacyStage === 2
                    ? 'ETAPA 2: “Transferência completa” (Envio Único p/ Biorreator 5.000 L)'
                    : 'ETAPA 3: “Limpeza da escala de 3.000 L” + Envase ENV-101'}
                </span>
              </div>
              <span className="text-slate-600" aria-hidden="true">
                |
              </span>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular">
                <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500 inline-block" />
                  Preparo Açúcar (3.000 L): {legacySugarVolL} L
                </span>
                <span className="text-slate-600">·</span>
                <span className="flex items-center gap-1.5 text-sky-300 font-semibold">
                  <span className="h-2.5 w-2.5 rounded-sm bg-sky-500 inline-block" />
                  Biorreator Premier (5.000 L): {legacyBioreactorVolL} L
                </span>
                <span className="text-slate-600">·</span>
                <span
                  className={`flex items-center gap-1.5 font-semibold ${
                    legacyStage === 3 || actionMode === 'CIP_CLEANING'
                      ? 'text-cyan-300'
                      : 'text-slate-400'
                  }`}
                >
                  <Droplets className="h-3.5 w-3.5 text-cyan-400" />
                  Spray Ball CIP:{' '}
                  {legacyStage === 3 || actionMode === 'CIP_CLEANING'
                    ? 'JATOS INTERNOS ATIVOS'
                    : 'AGUARDANDO'}
                </span>
              </div>
            </div>
          ) : (
            <div
              className="pointer-events-auto flex items-center gap-4 rounded-lg border border-slate-700/80 px-4 py-2 shadow-lg"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.92)' }}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 font-mono-tabular">
                <span className="font-bold text-white">
                  {actionMode === 'CIP_CLEANING'
                    ? 'MODO CIP: Limpeza Interna dos Tanques & Linha 2"'
                    : actionMode === 'FILLING_RELEASE'
                    ? 'MODO ENVASE: Mistura em Linha + Envase ENV-101 Ativo'
                    : 'MODO MISTURA: Dosagem Proporcional em Linha 2"'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  FT-101: {processState.premierActualFlowLMin.toFixed(2)} L/min
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  FT-102: {processState.sucroseActualFlowLMin.toFixed(2)} L/min
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  TT-101: {processState.processTemperatureC.toFixed(1)} °C
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Envase: {processState.bagsPerMinute.toFixed(0)} bags/min (2 L)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Top Primary Action */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onOpenHmiModal}
            className="flex items-center gap-2 rounded-lg border border-sky-500/50 bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Gauge className="h-4 w-4" />
            Abrir Supervisório IHM (CLP)
          </button>
        </div>
      </div>

      {/* Bottom Area: Selected Equipment Inspection Strip + Unified Collapsible Control Dock */}
      <div className="flex flex-col items-center gap-2.5">
        {/* Selected Equipment Technical Sheet */}
        {selectedSpec && !dockCollapsed && (
          <div
            className="pointer-events-auto w-full max-w-[980px] rounded-xl border border-slate-700/90 p-4 shadow-2xl transition-opacity duration-150"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.95)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2 text-xs text-sky-400 font-mono-tabular">
                  <span className="font-bold">{selectedSpec.tag}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedSpec.line}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedSpec.connectionType}</span>
                </div>
                <h3 className="text-base font-bold text-white">
                  {selectedSpec.name}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedSpec.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onFocusEquipment(selectedSpec.id)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Aproximar Câmera
                </button>
                {selectedSpec.id === 'BIOREACTOR_101' && (
                  <button
                    onClick={onToggleBioreactorLid}
                    className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    {bioreactorLidOpen
                      ? 'Fechar Tampa do Biorreator'
                      : 'Abrir Tampa do Biorreator'}
                  </button>
                )}
                {selectedSpec.id === 'HMI_PANEL' && (
                  <button
                    onClick={onOpenHmiModal}
                    className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    Operar Tela IHM
                  </button>
                )}
                <button
                  onClick={() => onSelectEquipment(null)}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-400 hover:text-white transition-colors"
                  title="Fechar inspeção"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 4 Key Sanitary & Operating Parameters */}
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
              {selectedSpec.operatingParameters.map((param) => (
                <div key={param.label}>
                  <div className="text-[11px] text-slate-400">{param.label}</div>
                  <div className="text-xs font-semibold font-mono-tabular text-slate-100 mt-0.5">
                    {param.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Collapse / Expand Toggle Tab (Cinema / Zen Mode) */}
        <div className="pointer-events-auto flex flex-col items-center w-full max-w-[1080px]">
          <button
            onClick={onToggleDock}
            className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700/80 px-4 py-1 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.92)' }}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Mostrar Controles 3D (Tecla H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Ocultar Controles · Modo Cinema (Tecla H)</span>
              </>
            )}
          </button>

          {/* Unified Bottom Control Dock */}
          {!dockCollapsed && (
            <div
              className="w-full rounded-xl border border-slate-700/90 px-4 py-3 shadow-2xl space-y-2.5"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.94)' }}
            >
              {/* ROW 0: UNIFIED OPERATIONAL ACTION BUTTONS FOR BOTH SCENARIOS (Mistura, Liberação de Envase, CIP) */}
              <div className="pb-2.5 border-b border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300 shrink-0">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    <span>Ações do Processo:</span>
                  </div>

                  {/* 3 Action Buttons (Available in BOTH Legacy and Inline scenarios!) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                    <button
                      onClick={() => onSelectActionMode('PREP_MIX')}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                        actionMode === 'PREP_MIX'
                          ? 'border-amber-400 bg-amber-950/70 text-white shadow-md'
                          : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Layers className="h-4 w-4 text-amber-400 shrink-0" />
                      <div>
                        <div className="text-[11px] font-bold text-amber-400">
                          AÇÃO 01 · MISTURA
                        </div>
                        <div className="text-xs font-bold">
                          {activeScenario === 'legacy_batch'
                            ? 'Preparo 3.000 L & Transferência p/ 5.000 L'
                            : 'Mistura Proporcional em Linha (2")'}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => onSelectActionMode('FILLING_RELEASE')}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                        actionMode === 'FILLING_RELEASE'
                          ? 'border-emerald-400 bg-emerald-950/70 text-white shadow-md'
                          : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <PackageCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                      <div>
                        <div className="text-[11px] font-bold text-emerald-400">
                          AÇÃO 02 · LIBERAÇÃO DE ENVASE
                        </div>
                        <div className="text-xs font-bold">
                          {activeScenario === 'legacy_batch'
                            ? 'Liberar Envase (ENV-101) + Limpar 3.000 L'
                            : 'Liberar Mistura p/ Envasadora (ENV-101)'}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => onSelectActionMode('CIP_CLEANING')}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                        actionMode === 'CIP_CLEANING'
                          ? 'border-cyan-400 bg-cyan-950/70 text-white shadow-md'
                          : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Droplets className="h-4 w-4 text-cyan-400 shrink-0" />
                      <div>
                        <div className="text-[11px] font-bold text-cyan-400">
                          AÇÃO 03 · LIMPEZA CIP
                        </div>
                        <div className="text-xs font-bold">
                          Jatos de Água Internos (Spray Ball 360°)
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* In Legacy Scenario, also provide the 3-Stage Stepper & Auto-Cycle */}
                  {activeScenario === 'legacy_batch' && (
                    <button
                      onClick={onToggleLegacyAutoPlay}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-bold transition-colors shrink-0 ${
                        legacyAutoPlay
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'border border-amber-500/60 bg-amber-950/80 text-amber-300 hover:bg-amber-900'
                      }`}
                    >
                      {legacyAutoPlay ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Ciclo Auto (3 Etapas)</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>Ciclo Auto (3 Etapas)</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Sub-bar for Legacy Batch 3-Stage Sequence (Etapa 1, Etapa 2, Etapa 3) */}
                {activeScenario === 'legacy_batch' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Etapas do Modelo Antigo:
                    </span>
                    <button
                      onClick={() => onSelectLegacyStage(1)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        legacyStage === 1 && actionMode === 'PREP_MIX'
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      1. Preparo do açúcar – 3.000 L
                    </button>
                    <button
                      onClick={() => onSelectLegacyStage(2)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        legacyStage === 2 && actionMode === 'PREP_MIX'
                          ? 'bg-sky-500 text-slate-950 font-bold'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      2. Transferência completa (p/ Biorreator 5.000 L)
                    </button>
                    <button
                      onClick={() => onSelectLegacyStage(3)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        legacyStage === 3 ||
                        actionMode === 'CIP_CLEANING' ||
                        actionMode === 'FILLING_RELEASE'
                          ? 'bg-cyan-400 text-slate-950 font-bold'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      3. Limpeza da escala de 3.000 L + Envase
                    </button>

                    <div className="h-1.5 flex-1 min-w-[120px] overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full transition-all duration-100 ${
                          legacyStage === 1
                            ? 'bg-amber-500'
                            : legacyStage === 2
                            ? 'bg-sky-500'
                            : 'bg-cyan-400'
                        }`}
                        style={{ width: `${Math.round(legacyProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Row 1: Navigation Mode Switcher + Visualization Modes (Shared in Both Scenarios!) */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                {/* Walk vs Free Orbit Segmented Control */}
                <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1 border border-slate-800">
                  <button
                    onClick={() => onSelectNavMode('walk')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      navMode === 'walk'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Footprints className="h-3.5 w-3.5" />
                    Caminhada (WASD)
                  </button>
                  <button
                    onClick={() => onSelectNavMode('orbit')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      navMode === 'orbit'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Órbita Livre 360°
                  </button>
                </div>

                {/* Scene Controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={onToggleXray}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      xrayMode
                        ? 'border-cyan-500/60 bg-cyan-950/70 text-cyan-300'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Scan className="h-3.5 w-3.5" />
                    Raio-X
                  </button>

                  <button
                    onClick={onToggleFlow}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      flowVisible
                        ? 'border-amber-500/60 bg-amber-950/70 text-amber-300'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Fluxo 2&quot;
                  </button>

                  <button
                    onClick={onToggleWalls}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      !wallsVisible
                        ? 'border-indigo-500/60 bg-indigo-950/70 text-indigo-300'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    {wallsVisible ? 'Ocultar Paredes' : 'Mostrar Paredes'}
                  </button>

                  <button
                    onClick={onToggleTags}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      tagsVisible
                        ? 'border-emerald-500/60 bg-emerald-950/70 text-emerald-300'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Tag className="h-3.5 w-3.5" />
                    {tagsVisible ? 'Ocultar Textos/Tags' : 'Mostrar Textos/Tags'}
                  </button>

                  <button
                    onClick={onToggleBioreactorLid}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      bioreactorLidOpen
                        ? 'border-sky-500/60 bg-sky-950/80 text-sky-300'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {bioreactorLidOpen
                      ? 'Tampa BR-101: Aberta'
                      : 'Abrir Tampa BR-101'}
                  </button>

                  {activeScenario === 'inline_mix' && (
                    <>
                      <button
                        onClick={onToggleRun}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          processState.status === 'RUNNING'
                            ? 'bg-emerald-700 text-white hover:bg-emerald-600'
                            : 'bg-amber-600 text-white hover:bg-amber-500'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5" />
                        {processState.status === 'RUNNING'
                          ? 'Em Operação'
                          : 'Partir'}
                      </button>

                      <button
                        onClick={onResetProcess}
                        className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:text-white transition-colors"
                        title="Restaurar Condições Nominais"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Row 2: Quick Camera Teleport Presets */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/90 overflow-x-auto">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
                  <Eye className="h-3.5 w-3.5 text-sky-400" />
                  <span>Ângulos de Visão:</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {currentPresets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => onSelectCameraPreset(preset)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activePresetId === preset.id
                          ? 'bg-slate-200 text-slate-900 font-semibold'
                          : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
