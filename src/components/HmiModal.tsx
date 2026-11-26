import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Gauge,
  Info,
  Play,
  PowerOff,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Thermometer,
  X,
} from 'lucide-react';
import { InterlockId, ProcessState } from '../types/process';

interface HmiModalProps {
  isOpen: boolean;
  onClose: () => void;
  processState: ProcessState;
  onSetPremierFlow: (flow: number) => void;
  onSetTemperature: (temp: number) => void;
  onToggleSystemRun: () => void;
  onTriggerInterlock: (interlock: InterlockId) => void;
  onTriggerEmergencyStop: () => void;
  onResetSystem: () => void;
}

const INTERLOCK_LIST: {
  id: InterlockId;
  title: string;
  actionDesc: string;
}[] = [
  {
    id: 'NO_PREMIER_FLOW',
    title: 'Sem fluxo de Premier (FT-101 = 0)',
    actionDesc: 'Para imediatamente a bomba dosadora de sacarose P-102',
  },
  {
    id: 'RATIO_DEVIATION',
    title: 'Desvio de razão acima da tolerância',
    actionDesc: 'Gera alarme no FRC-102 e corrige rotação do VFD-102',
  },
  {
    id: 'LOW_SUCROSE_LEVEL',
    title: 'Nível baixo no tanque de sacarose (TQ-102)',
    actionDesc: 'Impede partida e bloqueia operação a seco da P-102',
  },
  {
    id: 'HIGH_LINE_PRESSURE',
    title: 'Alta pressão na linha (> 4,0 bar)',
    actionDesc: 'Desarma o sistema para proteção sanitária Tri-Clamp',
  },
  {
    id: 'TEMP_OUT_OF_RANGE',
    title: 'Temperatura fora da faixa em TT-101 (30 ± 2 °C)',
    actionDesc: 'Ativa alarme térmico para proteção do Bradyrhizobium',
  },
  {
    id: 'FLOWMETER_FAULT',
    title: 'Falha de medidor Coriolis (FT-101 / FT-102)',
    actionDesc: 'Interrompe a dosagem proporcional imediatamente',
  },
  {
    id: 'FILLER_STOPPED',
    title: 'Máquina de envase (ENV-101) em parada',
    actionDesc: 'Fecha V-101 e interrompe dosagem em linha',
  },
];

export const HmiModal: React.FC<HmiModalProps> = ({
  isOpen,
  onClose,
  processState,
  onSetPremierFlow,
  onSetTemperature,
  onToggleSystemRun,
  onTriggerInterlock,
  onTriggerEmergencyStop,
  onResetSystem,
}) => {
  const [activeTab, setActiveTab] = useState<'synoptic' | 'interlocks' | 'specs'>(
    'synoptic'
  );

  if (!isOpen) return null;

  const isTempAlarm = Math.abs(processState.processTemperatureC - 30) > 2.0;
  const premierPerBag =
    processState.totalMixtureFlowLMin > 0.1
      ? (processState.premierActualFlowLMin / processState.totalMixtureFlowLMin) * 2.0
      : 1.538;
  const sucrosePerBag =
    processState.totalMixtureFlowLMin > 0.1
      ? (processState.sucroseActualFlowLMin / processState.totalMixtureFlowLMin) * 2.0
      : 0.462;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div
        className="w-full max-w-5xl rounded-xl border border-slate-700 bg-[#0f172a] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.98)' }}
      >
        {/* Top Industrial HMI Header Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 bg-[#090d16] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-400">
              <Gauge className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-white">
                IHM-CLP-101 · Supervisório de Mistura em Linha de Sacarose – Premier
              </h2>
              <p className="text-xs text-slate-400">
                Malha Proporcional Mestre/Escravo (Sem Pulmão – Mistura antes da Envasadora) · Tubulação 2&quot; AISI 316L
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded text-xs font-mono-tabular font-semibold border ${
                processState.status === 'RUNNING'
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                  : processState.status === 'STOPPED'
                  ? 'bg-slate-800 border-slate-600 text-slate-300'
                  : 'bg-red-950/90 border-red-500/50 text-red-300'
              }`}
            >
              ESTADO: {processState.status}
            </span>

            <button
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
              title="Fechar Painel IHM"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* HMI Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-6 py-2.5">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('synoptic')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'synoptic'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Sinótico &amp; Malha FRC-102
            </button>
            <button
              onClick={() => setActiveTab('interlocks')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'interlocks'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Intertravamentos &amp; Segurança (7)
            </button>
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'specs'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Diagrama de Referência &amp; Balanço
            </button>
          </div>

          {/* Primary PLC Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSystemRun}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                processState.status === 'RUNNING'
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              {processState.status === 'RUNNING' ? 'Pausar Linha' : 'Partir Linha'}
            </button>

            <button
              onClick={onResetSystem}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Rearmar Nominal
            </button>

            <button
              onClick={onTriggerEmergencyStop}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <PowerOff className="h-3.5 w-3.5" />
              EMERGÊNCIA
            </button>
          </div>
        </div>

        {/* HMI Body Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {activeTab === 'synoptic' && (
            <>
              {/* Active Alarm / Interlock Banner */}
              {(processState.activeInterlock !== 'NONE' ||
                processState.status === 'EMERGENCY_STOP' ||
                isTempAlarm) && (
                <div className="flex items-center justify-between rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-xs text-red-200">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
                    <span>
                      <strong>ALARME / INTERTRAVAMENTO ATIVO:</strong>{' '}
                      {processState.status === 'EMERGENCY_STOP'
                        ? 'Botão de Emergência acionado — Válvula V-101 fechada e Bomba P-102 parada.'
                        : isTempAlarm
                        ? `Temperatura TT-101 (${processState.processTemperatureC.toFixed(1)} °C) fora da faixa operacional de 30 ± 2 °C.`
                        : `Intertravamento [${processState.activeInterlock}] atuado na malha de controle.`}
                    </span>
                  </div>
                  <button
                    onClick={onResetSystem}
                    className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-semibold whitespace-nowrap shrink-0"
                  >
                    Reconhecer &amp; Rearmar
                  </button>
                </div>
              )}

              {/* 4 Main Telemetry Instruments Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-4">
                  <div className="text-xs font-medium text-sky-400">
                    FT-101 · CORIOLIS PRODUTO (MESTRE)
                  </div>
                  <div className="mt-2 text-2xl font-bold font-mono-tabular text-white">
                    {processState.premierActualFlowLMin.toFixed(2)}{' '}
                    <span className="text-sm font-normal text-slate-400">L/min</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400 font-mono-tabular">
                    Biorreator: {Math.round(processState.bioreactorVolumeL)} L ·{' '}
                    {processState.bioreactorPressureBar.toFixed(3)} bar
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-4">
                  <div className="text-xs font-medium text-amber-400">
                    FT-102 · CORIOLIS SACAROSE (ESCRAVA)
                  </div>
                  <div className="mt-2 text-2xl font-bold font-mono-tabular text-white">
                    {processState.sucroseActualFlowLMin.toFixed(2)}{' '}
                    <span className="text-sm font-normal text-slate-400">L/min</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400 font-mono-tabular">
                    SP: {processState.sucroseTargetFlowLMin.toFixed(2)} L/min · 56 °Brix
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-4">
                  <div className="text-xs font-medium text-emerald-400">
                    FRC-102 · CONTROLE DE RAZÃO
                  </div>
                  <div className="mt-2 text-2xl font-bold font-mono-tabular text-white">
                    {processState.actualRatio.toFixed(4)}{' '}
                    <span className="text-sm font-normal text-slate-400">L/L</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400 font-mono-tabular">
                    Setpoint R = {processState.ratioSetpoint.toFixed(4)} · VFD:{' '}
                    {processState.vfd102FrequencyHz.toFixed(1)} Hz
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-4">
                  <div className="text-xs font-medium text-cyan-400">
                    PÓS-MISTURADOR: TT-101 &amp; ENV-101
                  </div>
                  <div className="mt-2 text-2xl font-bold font-mono-tabular text-white">
                    {processState.processTemperatureC.toFixed(1)} °C{' '}
                    <span className="text-sm font-normal text-slate-400">
                      | {processState.bagsPerMinute.toFixed(1)} bags/min
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400 font-mono-tabular">
                    Mistura Total: {processState.totalMixtureFlowLMin.toFixed(2)} L/min
                  </div>
                </div>
              </div>

              {/* Control Loop Diagram & Interactive Setpoint Sliders */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 7 cols: Closed-Loop Block Diagram */}
                <div className="lg:col-span-7 rounded-lg border border-slate-800 bg-[#090d16] p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Estratégia de Controle Proporcional (Malha Fechada FRC-102)
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      O sistema ajusta automaticamente a vazão de sacarose com base na vazão real do Premier, independente da máquina de envase. Após o misturador estático há apenas o TT-101 e a envasadora.
                    </p>
                  </div>

                  {/* Block Loop Flow */}
                  <div className="my-5 grid grid-cols-5 gap-2 items-center text-center">
                    <div className="rounded border border-sky-500/40 bg-sky-950/40 p-2.5">
                      <div className="text-xs font-bold text-sky-300">FT-101</div>
                      <div className="text-[11px] text-slate-300">Vazão Premier</div>
                      <div className="mt-1 font-mono-tabular text-xs font-semibold text-white">
                        {processState.premierActualFlowLMin.toFixed(2)} L/m
                      </div>
                    </div>

                    <div className="rounded border border-emerald-500/40 bg-emerald-950/40 p-2.5">
                      <div className="text-xs font-bold text-emerald-300">FRC-102</div>
                      <div className="text-[11px] text-slate-300">Razão × 0,3006</div>
                      <div className="mt-1 font-mono-tabular text-xs font-semibold text-white">
                        SP: {processState.sucroseTargetFlowLMin.toFixed(2)}
                      </div>
                    </div>

                    <div className="rounded border border-indigo-500/40 bg-indigo-950/40 p-2.5">
                      <div className="text-xs font-bold text-indigo-300">VFD-102</div>
                      <div className="text-[11px] text-slate-300">Inversor Bomba</div>
                      <div className="mt-1 font-mono-tabular text-xs font-semibold text-white">
                        {processState.vfd102FrequencyHz.toFixed(1)} Hz
                      </div>
                    </div>

                    <div className="rounded border border-amber-500/40 bg-amber-950/40 p-2.5">
                      <div className="text-xs font-bold text-amber-300">P-102</div>
                      <div className="text-[11px] text-slate-300">Cav. Progressiva</div>
                      <div className="mt-1 font-mono-tabular text-xs font-semibold text-white">
                        {processState.pumpDischargePressureBar.toFixed(2)} bar
                      </div>
                    </div>

                    <div className="rounded border border-amber-500/40 bg-amber-950/40 p-2.5">
                      <div className="text-xs font-bold text-amber-300">FT-102</div>
                      <div className="text-[11px] text-slate-300">Feedback (PV)</div>
                      <div className="mt-1 font-mono-tabular text-xs font-semibold text-white">
                        {processState.sucroseActualFlowLMin.toFixed(2)} L/m
                      </div>
                    </div>
                  </div>

                  {/* Composition Per 2L Bag */}
                  <div className="rounded border border-slate-800 bg-slate-900/70 p-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="text-slate-400">Composição por Bag (2,000 L):</span>{' '}
                      <strong className="font-mono-tabular text-sky-300">
                        {premierPerBag.toFixed(3)} L Premier (76,886%)
                      </strong>{' '}
                      +{' '}
                      <strong className="font-mono-tabular text-amber-300">
                        {sucrosePerBag.toFixed(3)} L Sacarose (23,114%)
                      </strong>
                    </div>
                    <div className="font-mono-tabular text-slate-300">
                      Bags Envasados: <strong>{processState.totalBagsFilled}</strong> un.
                    </div>
                  </div>
                </div>

                {/* Right 5 cols: Operator Setpoint Controls */}
                <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-slate-900/90 p-5 space-y-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Sliders className="h-4 w-4 text-sky-400" />
                    <span>Ajuste Operacional de Variáveis na IHM</span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300">
                        Vazão de Premier Mestre (FT-101)
                      </span>
                      <span className="font-mono-tabular font-semibold text-sky-400">
                        {processState.premierTargetFlowLMin.toFixed(2)} L/min (Nominal: 21,53)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      step={0.01}
                      value={processState.premierTargetFlowLMin}
                      onChange={(e) => onSetPremierFlow(parseFloat(e.target.value))}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono-tabular">
                      <span>0,0 L/min (Parado)</span>
                      <span>21,53 L/min (14 bags/min)</span>
                      <span>28,0 L/min</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300 flex items-center gap-1">
                        <Thermometer className="h-3.5 w-3.5 text-emerald-400" />
                        Temperatura em Linha (TT-101 Pós-Misturador)
                      </span>
                      <span
                        className={`font-mono-tabular font-semibold ${
                          isTempAlarm ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      >
                        {processState.processTemperatureC.toFixed(1)} °C (Faixa: 30 ± 2 °C)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={25}
                      max={35}
                      step={0.1}
                      value={processState.processTemperatureC}
                      onChange={(e) => onSetTemperature(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono-tabular">
                      <span>25,0 °C (Sub-resfriado)</span>
                      <span>30,0 °C (Nominal)</span>
                      <span>35,0 °C (Alarme Alta)</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 space-y-1">
                    <div>
                      · Tubulações e conexões: <strong>2&quot; (OD 50,8 mm) AISI 316L Polido</strong>
                    </div>
                    <div>
                      · Instrumentação Pós-Misturador: <strong>Apenas TT-101 + Máquina de Envase</strong>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'interlocks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Matriz de Intertravamentos Principais do CLP / IHM
                  </h3>
                  <p className="text-xs text-slate-400">
                    Clique em qualquer condição abaixo para simular a atuação automática de segurança na planta 3D.
                  </p>
                </div>
                <button
                  onClick={onResetSystem}
                  className="px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200"
                >
                  Limpar FalhasSimuladas
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {INTERLOCK_LIST.map((item) => {
                  const isActive = processState.activeInterlock === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-lg border p-4 flex items-start justify-between gap-4 transition-colors ${
                        isActive
                          ? 'border-red-500 bg-red-950/40'
                          : 'border-slate-800 bg-slate-900/75'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          {isActive ? (
                            <ShieldAlert className="h-4 w-4 text-red-400 shrink-0" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          )}
                          <span>{item.title}</span>
                        </div>
                        <p className="text-xs text-slate-400">{item.actionDesc}</p>
                      </div>

                      <button
                        onClick={() =>
                          onTriggerInterlock(isActive ? 'NONE' : item.id)
                        }
                        className={`px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isActive
                            ? 'bg-red-600 text-white hover:bg-red-500'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                        }`}
                      >
                        {isActive ? 'Ativo (Rearmar)' : 'Testar Trip'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                    <Info className="h-4 w-4" />
                    <span>Fluxograma Original de Engenharia (Referência Base)</span>
                  </div>
                  <div className="overflow-hidden rounded border border-slate-700 bg-slate-950">
                    <img
                      src="/assets/aistudio/image_3719a4fa.png"
                      alt="Fluxograma do Sistema de Mistura em Linha de Sacarose Premier"
                      referrerPolicy="no-referrer"
                      className="w-full h-52 object-contain bg-white"
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    Bomba dosadora P-102 e medidor Coriolis FT-102 posicionados colados ao ponto de união em Y na linha de 2&quot; do Premier. Após o misturador estático há apenas o TT-101 seguido pela Máquina de Envase na sala ao lado.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                    <Info className="h-4 w-4" />
                    <span>Máquina de Envase Automática (Sala de Envase Separada)</span>
                  </div>
                  <div className="overflow-hidden rounded border border-slate-700 bg-white flex items-center justify-center">
                    <img
                      src="/assets/aistudio/image_ba13eb35.png"
                      alt="Máquina de Envase Automática em Aço Inox"
                      referrerPolicy="no-referrer"
                      className="w-full h-52 object-contain"
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    Instalada na Sala 02 (Sala Limpa de Envase dedicada), alimentada pela tubulação sanitária de 2&quot; que atravessa a divisória isotérmica após o transmissor TT-101.
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <Info className="h-4 w-4" />
                  <span>Fotos Reais da Sala dos Biorreatores Reproduzidas no Ambiente 3D</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <img
                      src="/assets/aistudio/Image__47__7c1668f4.jpg"
                      alt="Mezanino Gradeado e Domos dos Biorreatores"
                      referrerPolicy="no-referrer"
                      className="w-full h-32 object-cover rounded border border-slate-700"
                    />
                    <div className="text-[11px] text-slate-400">
                      Mezanino gradeado inox, sapatas e placas EC-071 / EC-069
                    </div>
                  </div>
                  <div className="space-y-1">
                    <img
                      src="/assets/aistudio/Image__48__74fc3f46.jpg"
                      alt="Vista dos Tanques e Tubulações Superiores"
                      referrerPolicy="no-referrer"
                      className="w-full h-32 object-cover rounded border border-slate-700"
                    />
                    <div className="text-[11px] text-slate-400">
                      Dois tanques alinhados no piso gradeado + árvores de utilidades
                    </div>
                  </div>
                  <div className="space-y-1">
                    <img
                      src="/assets/aistudio/Image__49__ae8b8f02.jpg"
                      alt="Painel QUALITY CIP e Bomba Dosadora"
                      referrerPolicy="no-referrer"
                      className="w-full h-32 object-cover rounded border border-slate-700"
                    />
                    <div className="text-[11px] text-slate-400">
                      Quadro inox QUALITY CIP, bomba sobre ralo e termômetro laranja
                    </div>
                  </div>
                  <div className="space-y-1">
                    <img
                      src="/assets/aistudio/Image__50__25ed2940.jpg"
                      alt="Corredor e Visores da Sala dos Biorreatores"
                      referrerPolicy="no-referrer"
                      className="w-full h-32 object-cover rounded border border-slate-700"
                    />
                    <div className="text-[11px] text-slate-400">
                      Divisória branca com visores, bancada granito e relógio 16:06
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
