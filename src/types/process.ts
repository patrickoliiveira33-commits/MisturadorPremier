export type NavigationMode = 'walk' | 'orbit';

export type ScenarioMode = 'legacy_batch' | 'inline_mix';

export type LegacyBatchStage = 1 | 2 | 3;

/**
 * Operational Action Modes available in BOTH scenarios:
 * - 'PREP_MIX': Etapa 1/2 (Preparo & Transferência/Mistura)
 * - 'FILLING_RELEASE': Liberação de Envase para a Máquina ENV-101 na Sala 02
 * - 'CIP_CLEANING': Limpeza Interna CIP com Spray Ball e jatos d'água contidos no interior dos tanques
 */
export type OperationalActionMode =
  | 'PREP_MIX'
  | 'FILLING_RELEASE'
  | 'CIP_CLEANING';

export type SystemOperatingStatus =
  | 'RUNNING'
  | 'STOPPED'
  | 'INTERLOCK_TRIPPED'
  | 'EMERGENCY_STOP';

export type InterlockId =
  | 'NONE'
  | 'NO_PREMIER_FLOW'
  | 'RATIO_DEVIATION'
  | 'LOW_SUCROSE_LEVEL'
  | 'HIGH_LINE_PRESSURE'
  | 'TEMP_OUT_OF_RANGE'
  | 'FLOWMETER_FAULT'
  | 'FILLER_STOPPED';

export interface ProcessState {
  status: SystemOperatingStatus;
  activeInterlock: InterlockId;
  actionMode: OperationalActionMode;
  // Master line: Premier inoculado
  v101Open: boolean;
  premierTargetFlowLMin: number; // Nominal: 21.53 L/min
  premierActualFlowLMin: number; // FT-101 PV
  bioreactorVolumeL: number; // Initial: 3842 L / 5000 L
  bioreactorPressureBar: number; // Nominal: 0.700 bar
  // Ratio controller FRC-102
  ratioSetpoint: number; // Nominal: 0.3006 L/L (Sacarose / Premier)
  actualRatio: number;
  // Slave line: Solução de sacarose (56 °Brix)
  p102Running: boolean;
  vfd102FrequencyHz: number; // 0 - 60 Hz
  sucroseTargetFlowLMin: number; // SP = FT-101 * 0.3006 (Nominal: 6.47 L/min)
  sucroseActualFlowLMin: number; // FT-102 PV
  sucroseTankVolumeL: number; // Initial: 1155 L
  sucroseBrix: number; // 56 °Brix
  sucroseViscosityCp: number; // ~30 cP at 30 °C
  pumpDischargePressureBar: number; // 1.5 - 2.5 bar(g)
  // Post-mixer line (Only TT-101 + Automatic Filling Machine in separate room)
  processTemperatureC: number; // TT-101: 30.0 ± 2.0 °C
  totalMixtureFlowLMin: number; // Nominal: 28.00 L/min
  fillerRunning: boolean;
  bagsPerMinute: number; // Nominal: 14 bags/min (2 L each)
  totalBagsFilled: number;
  currentBagFillProgress: number; // 0 to 100%
}

export type EquipmentId =
  | 'BIOREACTOR_101'
  | 'V_101'
  | 'FT_101'
  | 'TANK_SUCROSE_102'
  | 'P_102'
  | 'FT_102'
  | 'NRV_102'
  | 'INJECTOR_Y'
  | 'STATIC_MIXER'
  | 'TT_101'
  | 'FILLING_MACHINE'
  | 'HMI_PANEL';

export interface EquipmentSpec {
  id: EquipmentId;
  tag: string;
  name: string;
  category:
    | 'Vessel'
    | 'Valve'
    | 'Instrument'
    | 'Pump'
    | 'Mixer'
    | 'Packaging'
    | 'Automation';
  line:
    | 'Premier Inoculado'
    | 'Solução de Sacarose (56 °Brix)'
    | 'Mistura Homogênea Final'
    | 'Automação & Controle';
  connectionType: string;
  materialSpec: string;
  description: string;
  operatingParameters: { label: string; value: string }[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const EQUIPMENT_CATALOG: Record<EquipmentId, EquipmentSpec> = {
  BIOREACTOR_101: {
    id: 'BIOREACTOR_101',
    tag: 'BR-101 (EC-071)',
    name: 'Biorreator Principal 5.000 L (Premier Inoculado)',
    category: 'Vessel',
    line: 'Premier Inoculado',
    connectionType: 'Saída Sanitária Tri-Clamp 2" + Manifold Superior CIP/Vapor',
    materialSpec: 'Aço Inoxidável AISI 316L Polido Espelhado + Piso Gradeado Inox',
    description:
      'Vaso biorreator de 5.000 L instalado na Sala dos Biorreatores com mezanino superior em grade metálica vazada (fiel às fotos da planta), sapatas de apoio no piso gradeado, tampa sanitária espelhada com visor, manifold aéreo de utilidades (Vapor Filtrado, Água Resf., CIP) e placa EC-071.',
    operatingParameters: [
      { label: 'Capacidade Nominal', value: '5.000 L' },
      { label: 'Volume Nominal', value: '3.842 L → 5.000 L' },
      { label: 'Pressão de Operação', value: '0,700 bar(g)' },
      { label: 'Acesso Superior', value: 'Mezanino Gradeado H = 2,85 m' },
    ],
    cameraPos: [-6.8, 4.3, 1.8],
    cameraTarget: [-7.2, 3.1, -1.6],
  },
  TANK_SUCROSE_102: {
    id: 'TANK_SUCROSE_102',
    tag: 'TQ-102 (EC-069)',
    name: 'Tanque de Preparo de Açúcar / Sacarose (3.000 L / 1.155 L)',
    category: 'Vessel',
    line: 'Solução de Sacarose (56 °Brix)',
    connectionType: 'Descarga Inferior Tri-Clamp 2" + Spray Ball CIP Interno',
    materialSpec: 'Aço Inoxidável AISI 316L Polido com Camisa Térmica',
    description:
      'Segundo tanque alinhado no mezanino gradeado da Sala dos Biorreatores. No Modelo Antigo opera como Tanque de Preparo de Açúcar de 3.000 L com transferência integral em lote único para o Biorreator de 5.000 L e limpeza CIP imediata; no Modelo Novo alimenta o skid de dosagem contínua.',
    operatingParameters: [
      { label: 'Capacidade Modelo Antigo', value: '3.000 L (Envio Único)' },
      { label: 'Capacidade Modelo Novo', value: '1.155 L (56 °Brix)' },
      { label: 'Temperatura Mantida', value: '30,0 ± 2,0 °C' },
      { label: 'Limpeza Interna', value: 'Spray Ball Rotativo CIP 360°' },
    ],
    cameraPos: [-3.2, 4.2, 1.8],
    cameraTarget: [-3.5, 3.0, -1.6],
  },
  V_101: {
    id: 'V_101',
    tag: 'V-101',
    name: 'Válvula de Bloqueio Sanitária Principal + Painel QUALITY CIP',
    category: 'Valve',
    line: 'Premier Inoculado',
    connectionType: 'Dupla União Tri-Clamp 2" junto ao Painel de Manobra Inox',
    materialSpec: 'Corpo Forjado AISI 316L Polido + Atuador Pneumático Azul',
    description:
      'Válvula sanitária de bloqueio automático integrada junto ao quadro de manobra em inox QUALITY (com calha coletora e pontos CIP) na saída de 2" do biorreator.',
    operatingParameters: [
      { label: 'Diâmetro Nominal', value: '2" (DN50 / 50,8 mm)' },
      { label: 'Conexões', value: 'Tri-Clamp Sanitário' },
      { label: 'Compatibilidade', value: 'Drenável CIP / SIP' },
      { label: 'Ação de Falha', value: 'Normalmente Fechada (FC)' },
    ],
    cameraPos: [-4.6, 1.8, 3.5],
    cameraTarget: [-4.6, 1.25, 0.8],
  },
  FT_101: {
    id: 'FT_101',
    tag: 'FT-101',
    name: 'Medidor de Vazão Mássica Coriolis — Produto (Mestre)',
    category: 'Instrument',
    line: 'Premier Inoculado',
    connectionType: 'Tri-Clamp 2" Sanitário Auto-Drenante',
    materialSpec: 'Tubos de Medição AISI 316L Eletropolido + Invólucro IP67',
    description:
      'Medidor Coriolis mestre instalado imediatamente antes do ponto de união com a sacarose. Mede a vazão real de Premier inoculado e comanda o controlador proporcional FRC-102.',
    operatingParameters: [
      { label: 'Vazão Nominal (Mestre)', value: '21,53 L/min' },
      { label: 'Proporção no Bag (2 L)', value: '1,538 L (76,886%)' },
      { label: 'Precisão Mássica', value: '± 0,10% da leitura' },
      { label: 'Sinal de Saída', value: '4–20 mA / Profinet para FRC-102' },
    ],
    cameraPos: [-3.1, 1.8, 3.2],
    cameraTarget: [-3.1, 1.25, 0.8],
  },
  P_102: {
    id: 'P_102',
    tag: 'P-102 / VFD-102',
    name: 'Bomba Sanitária de Transferência / Dosagem',
    category: 'Pump',
    line: 'Solução de Sacarose (56 °Brix)',
    connectionType: 'Sucção e Recalque Tri-Clamp 2" sobre Skid Inox Baixo',
    materialSpec: 'Corpo Branco/Inox Sanitário + Skid sob Ralo de Piso (Conforme Foto)',
    description:
      'Bomba sanitária montada em skid de inox baixo (fiel à foto da planta) posicionada próxima aos tanques para transferência rápida ou dosagem em linha.',
    operatingParameters: [
      { label: 'Vazão Modo Transferência', value: '3.000 L em Lote Único' },
      { label: 'Vazão Modo Em Linha', value: '6,47 L/min (1,5 a 8,0 L/min)' },
      { label: 'Pressão de Descarga', value: '1,5 – 2,5 bar(g) (Projeto ≥ 4 bar)' },
      { label: 'Controle de Velocidade', value: 'Inversor VFD-102' },
    ],
    cameraPos: [-2.1, 1.5, 4.2],
    cameraTarget: [-2.1, 0.65, 2.0],
  },
  FT_102: {
    id: 'FT_102',
    tag: 'FT-102',
    name: 'Medidor de Vazão Mássica Coriolis — Sacarose (Junto à União)',
    category: 'Instrument',
    line: 'Solução de Sacarose (56 °Brix)',
    connectionType: 'Tri-Clamp 2" Sanitário Polido',
    materialSpec: 'Aço Inoxidável AISI 316L Polido + Transmissor Digital',
    description:
      'Instalado colado entre a descarga da bomba P-102 e a válvula NRV-102 junto ao ponto de união com o Premier, reduzindo o atraso de transporte na malha fechada FRC-102.',
    operatingParameters: [
      { label: 'Vazão Nominal (PV)', value: '6,47 L/min' },
      { label: 'Proporção no Bag (2 L)', value: '0,462 L (23,114%)' },
      { label: 'Monitoramento Adicional', value: 'Densidade / 56 °Brix em linha' },
      { label: 'Intertravamento', value: 'Alarme por desvio de razão > 2%' },
    ],
    cameraPos: [-1.4, 1.6, 3.6],
    cameraTarget: [-1.4, 1.07, 1.78],
  },
  NRV_102: {
    id: 'NRV_102',
    tag: 'NRV-102',
    name: 'Válvula de Retenção Sanitária (Entrada do Bico Injetor)',
    category: 'Valve',
    line: 'Solução de Sacarose (56 °Brix)',
    connectionType: 'Extremidades Tri-Clamp 2" Direto no Bico Injetor Y',
    materialSpec: 'Aço Inoxidável AISI 316L Polido + Mola Helicoidal 316L',
    description:
      'Conectada imediatamente antes do bico injetor Y na linha de Premier, impedindo qualquer retorno de caldo biológico para o ramo de sacarose.',
    operatingParameters: [
      { label: 'Diâmetro Nominal', value: '2" (DN50)' },
      { label: 'Pressão de Abertura', value: '0,08 bar' },
      { label: 'Vedação Interna', value: 'Êmbolo Sanitário EPDM / PTFE' },
      { label: 'Posição', value: 'Colada ao Ponto de União Y' },
    ],
    cameraPos: [-1.2, 1.7, 3.0],
    cameraTarget: [-1.4, 1.07, 1.25],
  },
  INJECTOR_Y: {
    id: 'INJECTOR_Y',
    tag: 'INJ-101',
    name: 'Bico Injetor Sanitário em "Y" (Ponto de União Premier + Sacarose)',
    category: 'Mixer',
    line: 'Mistura Homogênea Final',
    connectionType: 'Tripla União Tri-Clamp 2" a 45° com Bico Concêntrico',
    materialSpec: 'Aço Inoxidável AISI 316L Polido Interno/Externo',
    description:
      'Ponto exato de união onde a linha curta de sacarose (vinda da P-102 / FT-102 / NRV-102 logo ao lado) injeta no centro da linha principal de 2" do Premier.',
    operatingParameters: [
      { label: 'Razão de Mistura (R)', value: '0,3006 L Sacarose / L Premier' },
      { label: 'Composição Final', value: '76,886% Premier + 23,114% Sacarose' },
      { label: 'Diâmetro dos Dutos', value: '2" × 2" × 2" Sanitário' },
      { label: 'Acabamento Interno', value: 'Polido Sanitário sem Frestas' },
    ],
    cameraPos: [-1.3, 1.8, 2.8],
    cameraTarget: [-1.4, 1.25, 0.8],
  },
  STATIC_MIXER: {
    id: 'STATIC_MIXER',
    tag: 'MX-101',
    name: 'Misturador Estático Sanitário (Baixo Cisalhamento)',
    category: 'Mixer',
    line: 'Mistura Homogênea Final',
    connectionType: 'Flanges Tri-Clamp 2" com Elementos Helicoidais Removíveis',
    materialSpec: 'Tubo e Hélices em Aço Inox AISI 316L Polido',
    description:
      'Homogeneiza suavemente o Premier e a sacarose logo após o bico injetor Y, antes da tubulação atravessar a parede divisória para a Sala de Envase.',
    operatingParameters: [
      { label: 'Vazão Total Homogênea', value: '28,00 L/min' },
      { label: 'Elementos Internos', value: '8 Hélices Reversas de Passo Longo' },
      { label: 'Regime de Cisalhamento', value: 'Ultra-Baixo (Proteção Biológica)' },
      { label: 'Queda de Pressão (ΔP)', value: '< 0,18 bar a 28 L/min' },
    ],
    cameraPos: [0.1, 1.85, 2.8],
    cameraTarget: [0.1, 1.25, 0.8],
  },
  TT_101: {
    id: 'TT_101',
    tag: 'TT-101',
    name: 'Medidor de Temperatura Digital Sanitário',
    category: 'Instrument',
    line: 'Mistura Homogênea Final',
    connectionType: 'Tê Sanitário Tri-Clamp 2" antes do Passa-Muro da Sala de Envase',
    materialSpec: 'Cabeçote Circular Laranja IP67 (Estilo Foto) + Pt100 AISI 316L',
    description:
      'Instrumento com mostrador digital circular laranja (idêntico ao instrumento da foto da sala) instalado antes da travessia da tubulação de 2" para a Sala de Envase.',
    operatingParameters: [
      { label: 'Faixa Operacional', value: '30,0 ± 2,0 °C (28,0 a 32,0 °C)' },
      { label: 'Tempo de Resposta (T90)', value: '< 1,5 s' },
      { label: 'Ação de Intertravamento', value: 'Gera Alarme se fora de 30 ± 2 °C' },
      { label: 'Posição na Linha', value: 'Entrada Sala de Envase' },
    ],
    cameraPos: [1.5, 1.8, 2.8],
    cameraTarget: [1.5, 1.25, 0.8],
  },
  FILLING_MACHINE: {
    id: 'FILLING_MACHINE',
    tag: 'ENV-101',
    name: 'Máquina de Envase Automática de Bags 2 L (Sala de Envase Separada)',
    category: 'Packaging',
    line: 'Mistura Homogênea Final',
    connectionType: 'Alimentação 2" via Passa-Muro Sanitário entre Salas',
    materialSpec:
      'Estrutura AISI 304/316 Escovado + Portas em Policarbonato + Esteira Inox',
    description:
      'Instalada em uma Sala Limpa de Envase separada por divisória isotérmica com visores e porta sanitária. Recebe o produto final homogeneizado pela tubulação de 2" que atravessa a parede divisória.',
    operatingParameters: [
      { label: 'Ambiente', value: 'Sala de Envase Dedicada (Isolada)' },
      { label: 'Cadência Nominal', value: '14 bags/min (Bags de 2 L)' },
      { label: 'Vazão de Alimentação', value: '28,00 L/min' },
      { label: 'Volume por Bag', value: '2,000 L Homogeneizado' },
    ],
    cameraPos: [6.8, 2.3, 4.4],
    cameraTarget: [6.6, 1.55, 0.4],
  },
  HMI_PANEL: {
    id: 'HMI_PANEL',
    tag: 'IHM-CLP-101',
    name: 'Terminal Operacional IHM Touchscreen (CLP)',
    category: 'Automation',
    line: 'Automação & Controle',
    connectionType: 'Rede Industrial Ethernet/IP & Profinet (Painel IP66 Inox)',
    materialSpec: 'Gabinete Pedestal em Aço Inoxidável Escovado + Tela Capacitiva 15"',
    description:
      'Interface Homem-Máquina central do CLP responsável pelo controle das etapas de transferência, liberação de envase, limpeza CIP e intertravamentos.',
    operatingParameters: [
      { label: 'Modos de Operação', value: 'Mistura · Liberação Envase · CIP' },
      { label: 'Monitoramento', value: 'Níveis, Vazões e Temperatura TT-101' },
      { label: 'Acionamentos', value: 'Bombas, Válvulas e Spray Ball CIP' },
      { label: 'Segurança', value: 'Intertravamentos Ativos + Emergência' },
    ],
    cameraPos: [0.2, 1.75, 4.8],
    cameraTarget: [0.2, 1.25, 2.8],
  },
};

export interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'bioreactor_mezzanine',
    label: 'Mezanino & 2 Tanques (Igual à Foto)',
    pos: [-5.4, 4.35, 2.1],
    target: [-5.4, 2.9, -1.6],
  },
  {
    id: 'dosing_junction',
    label: 'Tubulação & Transferência / Dosagem',
    pos: [-3.2, 2.1, 4.2],
    target: [-4.2, 1.2, 0.2],
  },
  {
    id: 'filling_room',
    label: 'Sala de Envase Separada (ENV-101)',
    pos: [6.6, 2.35, 4.6],
    target: [6.5, 1.55, 0.4],
  },
  {
    id: 'overview',
    label: 'Visão Isométrica Geral (2 Salas)',
    pos: [0.2, 4.5, 10.4],
    target: [-1.0, 1.9, -0.2],
  },
  {
    id: 'corridor_view',
    label: 'Corredor & Janelas (Foto 1)',
    pos: [-4.2, 2.1, 8.2],
    target: [-5.0, 2.0, 2.0],
  },
  {
    id: 'hmi_station',
    label: 'Painel IHM (CLP)',
    pos: [0.2, 1.75, 4.6],
    target: [0.2, 1.25, 2.8],
  },
];

export const LEGACY_CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'legacy_isometric',
    label: 'Visão Isométrica (3.000 L → 5.000 L + Envase)',
    pos: [-1.2, 4.5, 9.2],
    target: [-2.2, 2.0, -0.8],
  },
  {
    id: 'legacy_mezzanine',
    label: 'Mezanino & Tampas (Igual à Foto)',
    pos: [-5.4, 4.35, 2.1],
    target: [-5.4, 2.9, -1.6],
  },
  {
    id: 'legacy_prep_3000',
    label: 'Preparo 3.000 L & Jatos CIP Internos',
    pos: [-3.4, 2.5, 2.6],
    target: [-3.5, 2.0, -1.6],
  },
  {
    id: 'legacy_bioreactor_5000',
    label: 'Biorreator Premier – 5.000 L',
    pos: [-7.2, 2.6, 2.8],
    target: [-7.2, 2.0, -1.6],
  },
  {
    id: 'legacy_filling_room',
    label: 'Sala de Envase (ENV-101)',
    pos: [6.6, 2.35, 4.6],
    target: [6.5, 1.55, 0.4],
  },
];
