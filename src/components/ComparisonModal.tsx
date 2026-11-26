import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Droplets,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ScenarioMode } from '../types/process';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeScenario: ScenarioMode;
  onSelectScenario: (mode: ScenarioMode) => void;
}

interface ComparisonRow {
  criterion: string;
  legacyAdvantage: string;
  inlineDetail: string;
  winner: 'legacy' | 'tie';
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'Garantia de Proporção & Envio Total de Açúcar',
    legacyAdvantage:
      '100% da batelada preparada no tanque de 3.000 L é transferida de uma única vez para o Biorreator Premier (5.000 L). Zero risco de desvio de razão durante o envase.',
    inlineDetail:
      'Depende de controle contínuo em malha fechada (FRC-102: FT-101 × 0,3006) durante toda a operação de envase.',
    winner: 'legacy',
  },
  {
    criterion: 'Limpeza da Escala de 3.000 L (CIP Imediato)',
    legacyAdvantage:
      'Assim que a transferência completa termina e o tanque de 3.000 L esvazia, inicia-se imediatamente a limpeza interna com jatos de água nas paredes (Spray Ball CIP), liberando o tanque.',
    inlineDetail:
      'O tanque pulmão (TQ-102) permanece ocupado com sacarose durante todo o lote de envase do biorreator, só podendo ser limpo ao final.',
    winner: 'legacy',
  },
  {
    criterion: 'Homogeneização & Qualidade do Produto Final',
    legacyAdvantage:
      'Toda a solução de açúcar é incorporada e homogeneizada diretamente no Biorreator Premier de 5.000 L antes da liberação para envase, garantindo lote 100% uniforme.',
    inlineDetail:
      'Mistura dinâmica em Te sanitário na tubulação de 2"; exige vazão e viscosidade rigorosamente constantes.',
    winner: 'legacy',
  },
  {
    criterion: 'Simplicidade Operacional & Confiabilidade',
    legacyAdvantage:
      'Operação em 3 etapas claras e sequenciais (Preparo 3.000 L → Transferência Completa → Limpeza CIP). Menor número de intertravamentos críticos durante o envase.',
    inlineDetail:
      'Requer 2 medidores Coriolis dedicados, inversor VFD modulado por CLP em tempo real e intertravamentos com a envasadora.',
    winner: 'legacy',
  },
  {
    criterion: 'Independência da Linha de Envase',
    legacyAdvantage:
      'Após a transferência completa para o Biorreator Premier de 5.000 L, o envase opera alimentado por um único tanque já pronto e estabilizado.',
    inlineDetail:
      'Qualquer oscilação na linha de sacarose interrompe imediatamente o envase na Sala 02.',
    winner: 'legacy',
  },
];

export const ComparisonModal: React.FC<ComparisonModalProps> = ({
  isOpen,
  onClose,
  activeScenario,
  onSelectScenario,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(2, 6, 23, 0.84)' }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 text-slate-100 shadow-2xl">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/90 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Comparativo de Engenharia: Modelo Antigo vs. Modelo Novo
                </h2>
                <span className="rounded-md border border-emerald-500/40 bg-emerald-950/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  MODELO ANTIGO RECOMENDADO
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Análise operacional entre a Transferência Completa em Batelada (3.000 L → 5.000 L + Limpeza CIP Imediata) e a Dosagem Contínua em Linha
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
            title="Fechar comparativo"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Two Scenario Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Modelo Antigo (Preferred) */}
            <div
              className={`rounded-xl border p-5 transition-all ${
                activeScenario === 'legacy_batch'
                  ? 'border-amber-500 bg-amber-950/20 shadow-lg'
                  : 'border-slate-800 bg-slate-900/60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                    <Award className="h-4 w-4" />
                    <span>Cenário 1 · Modelo Antigo (Preferido)</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-white">
                    Preparo do Açúcar (3.000 L) → Transferência Completa → Biorreator Premier (5.000 L)
                  </h3>
                </div>
                <span className="shrink-0 rounded-md bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-bold text-emerald-300">
                  Melhor Opção
                </span>
              </div>

              {/* 3-Step Visual Flow */}
              <div className="mt-4 space-y-2 rounded-lg border border-slate-800/90 bg-slate-950/80 p-3 text-xs">
                <div className="flex items-center gap-2 text-amber-300 font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-amber-500/20 font-mono text-[11px] font-bold">
                    1
                  </span>
                  <span>
                    <strong>Preparo do açúcar – 3.000 L:</strong> Solução preparada integralmente no tanque de 3.000 L.
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sky-300 font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-sky-500/20 font-mono text-[11px] font-bold">
                    2
                  </span>
                  <span>
                    <strong>Transferência completa:</strong> Todo o açúcar é enviado de uma única vez pela tubulação sanitária ao <strong>Biorreator Premier – 5.000 L</strong>.
                  </span>
                </div>
                <div className="flex items-center gap-2 text-cyan-300 font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-cyan-500/20 font-mono text-[11px] font-bold">
                    3
                  </span>
                  <span>
                    <strong>Limpeza da escala de 3.000 L:</strong> Somente após a transferência completa (tanque vazio), inicia-se imediatamente a limpeza interna com jatos de água nas paredes.
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2">
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    Açúcar 3.000 L
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                    Produto 5.000 L
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                    Água CIP
                  </span>
                </div>

                <button
                  onClick={() => {
                    onSelectScenario('legacy_batch');
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <span>Visualizar Modelo Antigo em 3D</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Card 2: Modelo Novo (Mistura em Linha) */}
            <div
              className={`rounded-xl border p-5 transition-all flex flex-col justify-between ${
                activeScenario === 'inline_mix'
                  ? 'border-sky-500 bg-sky-950/20 shadow-lg'
                  : 'border-slate-800 bg-slate-900/60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
                      <Layers className="h-4 w-4" />
                      <span>Cenário 2 · Modelo Novo (Proposta Alternativa)</span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-white">
                      Mistura em Linha de Sacarose – Premier (Dosagem Contínua)
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-md bg-slate-800 border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300">
                    Maior Complexidade
                  </span>
                </div>

                <div className="mt-4 space-y-2 rounded-lg border border-slate-800/90 bg-slate-950/80 p-3 text-xs text-slate-300">
                  <p>
                    • <strong>Tanque Pulmão TQ-102 (1.155 L):</strong> Injeção contínua na linha de 2&quot; enquanto o Biorreator BR-101 envia Premier para a envasadora.
                  </p>
                  <p>
                    • <strong>Automação Obrigatória:</strong> Exige bomba positiva P-102 com VFD, dois medidores Coriolis (FT-101 e FT-102) e malha PID contínua.
                  </p>
                  <p>
                    • <strong>Restrição de Limpeza:</strong> O tanque de sacarose permanece em uso durante todo o ciclo de envase, postergando a limpeza CIP.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Inclui Sala de Envase separada + Supervisório CLP
                </span>
                <button
                  onClick={() => {
                    onSelectScenario('inline_mix');
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-sky-500/60 bg-sky-950/80 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-900 transition-colors"
                >
                  <span>Visualizar Modelo Novo em 3D</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4 font-bold w-1/4">Critério Técnico</th>
                  <th className="py-3.5 px-4 font-bold text-amber-400 w-[38%]">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      <span>Modelo Antigo (3.000 L → 5.000 L + Limpeza)</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-4 font-bold text-sky-400 w-[37%]">
                    Modelo Novo (Mistura em Linha)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion} className="hover:bg-slate-900/80">
                    <td className="py-3.5 px-4 font-bold text-slate-200 align-top">
                      {row.criterion}
                    </td>
                    <td className="py-3.5 px-4 text-emerald-100 bg-emerald-950/10 align-top leading-relaxed">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{row.legacyAdvantage}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 align-top leading-relaxed">
                      {row.inlineDetail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900/90 px-6 py-3.5 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-cyan-400" />
            <span>
              Dica: Você pode alternar entre os dois cenários a qualquer momento no seletor superior da tela 3D.
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-1.5 font-semibold text-white hover:bg-slate-700 transition-colors"
          >
            Fechar Quadro Comparativo
          </button>
        </div>
      </div>
    </div>
  );
};
