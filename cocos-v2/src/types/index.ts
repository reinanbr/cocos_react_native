// ── Parâmetros ─────────────────────────────────────────────────────────────

export type ParamKey =
  | 'ph'
  | 'umidade'
  | 'nitrogenio'
  | 'fosforo'
  | 'potassio'
  | 'temperatura'
  | 'materiaOrganica'
  | 'condutividade'
  | 'calcio'
  | 'magnesio'
  | 'textura'
  | 'zinco'
  | 'manganes'
  | 'salinidade';

export type AppMode = 'unico' | 'serie';

export interface ParamInfo {
  nome: string;
  emoji: string;
  unidade: string;
  min: number;
  max: number;
  ideal: [number, number];
  step: number;
  hint: string;
  categoria: 'quimico' | 'fisico' | 'nutricional' | 'micronutriente';
}

// ── Classificação ──────────────────────────────────────────────────────────

export type ClassificationStatus = 'Ótimo' | 'Bom' | 'Regular' | 'Atenção' | 'Ruim' | 'Muito ruim';

export interface Classification {
  label: string;
  status: ClassificationStatus;
  cor: string;
}

// ── Resultados ─────────────────────────────────────────────────────────────

export interface ResultadoUnico {
  valor: number;
  nome: string;
  emoji: string;
  unidade: string;
  ideal: [number, number];
  min: number;
  max: number;
  cor: string;
  label: string;
  status: ClassificationStatus;
  rec: string;
  dica?: string;
}

export interface ResultadoSerie {
  nome: string;
  emoji: string;
  unidade: string;
  min: number;
  max: number;
  ideal: [number, number];
  n: number;
  mean: number;
  std: number;
  median: number;
  minV: number;
  maxV: number;
  cv: number;
  trend: 'Subindo' | 'Caindo' | 'Estável';
  cor: string;
  label: string;
  status: ClassificationStatus;
  valores: number[];
  altaVar: boolean;
  rec: string;
}

// ── Relatório completo ─────────────────────────────────────────────────────

export interface RelatorioParam {
  key: ParamKey;
  valor: number;
  resultado: ResultadoUnico;
}

export interface Relatorio {
  id: string;
  titulo: string;
  data: string; // ISO string
  cultura: string;
  local: string;
  params: RelatorioParam[];
  scorePct: number; // 0–100 score geral
}

// ── Histórico ──────────────────────────────────────────────────────────────

export interface HistoricoEntry {
  id: string;
  data: string; // ISO string
  tipo: 'unico' | 'serie' | 'relatorio';
  titulo: string;
  paramKey: ParamKey;
  valor?: number;       // unico
  media?: number;       // serie
  status: ClassificationStatus;
  cor: string;
  relatorio?: Relatorio;
}

// ── Comparação ─────────────────────────────────────────────────────────────

export interface ComparacaoItem {
  key: ParamKey;
  valor: number;
  resultado: ResultadoUnico;
}

// ── Series input ───────────────────────────────────────────────────────────

export interface SeriesItem {
  id: number;
  val: string;
}
