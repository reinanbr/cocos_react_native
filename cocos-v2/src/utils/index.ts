import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Classification,
  ClassificationStatus,
  ResultadoSerie,
  ResultadoUnico,
  ParamKey,
  HistoricoEntry,
  Relatorio,
  RelatorioParam,
} from '../types';
import { PARAMS_INFO, COLORS } from '../constants';

// ── Classify ───────────────────────────────────────────────────────────────

export function classify(val: number, ideal: [number, number]): Classification {
  const [lo, hi] = ideal;
  if (val >= lo && val <= hi)    return { label: 'Bom / Ideal',  status: 'Ótimo',      cor: COLORS.otimo    };
  if (val < lo * 0.5)            return { label: 'Muito baixo',  status: 'Muito ruim',  cor: COLORS.muitoRuim};
  if (val < lo * 0.75)           return { label: 'Baixo',        status: 'Ruim',        cor: COLORS.ruim     };
  if (val < lo)                  return { label: 'Abaixo',       status: 'Atenção',     cor: COLORS.regular  };
  if (val > hi * 2.0)            return { label: 'Muito alto',   status: 'Muito ruim',  cor: COLORS.muitoRuim};
  if (val > hi * 1.5)            return { label: 'Alto',         status: 'Ruim',        cor: COLORS.ruim     };
  return                                { label: 'Acima',        status: 'Atenção',     cor: COLORS.regular  };
}

export function buildResultadoUnico(key: ParamKey, v: number): ResultadoUnico {
  const info = PARAMS_INFO[key];
  const { label, status, cor } = classify(v, info.ideal);
  const inIdeal = v >= info.ideal[0] && v <= info.ideal[1];
  return {
    valor: v,
    nome: info.nome,
    emoji: info.emoji,
    unidade: info.unidade,
    ideal: info.ideal,
    min: info.min,
    max: info.max,
    cor,
    label,
    status,
    rec: inIdeal
      ? `✅ ${info.nome} na faixa ideal para a maioria das culturas. Continue com o manejo atual.`
      : v < info.ideal[0]
      ? `⬇️ Valor abaixo do ideal. Considere correções para elevar o ${info.nome}.`
      : `⬆️ Valor acima do ideal. Reduza aplicações ou aguarde estabilização natural.`,
    dica: info.hint,
  };
}

// ── Serie ──────────────────────────────────────────────────────────────────

export function calcSerie(key: ParamKey, nums: number[]): ResultadoSerie {
  const info = PARAMS_INFO[key];
  const n = nums.length;
  const mean = nums.reduce((a, b) => a + b, 0) / n;
  const std = Math.sqrt(
    nums.map(v => (v - mean) ** 2).reduce((a, b) => a + b, 0) / Math.max(n - 1, 1),
  );
  const sorted = [...nums].sort((a, b) => a - b);
  const median = sorted[Math.floor(n / 2)];
  const cv = mean !== 0 ? (std / mean) * 100 : 0;
  const trend: ResultadoSerie['trend'] =
    nums[n - 1] > nums[0] ? 'Subindo' : nums[n - 1] < nums[0] ? 'Caindo' : 'Estável';
  const { label, status, cor } = classify(mean, info.ideal);

  return {
    nome: info.nome, emoji: info.emoji, unidade: info.unidade,
    min: info.min, max: info.max, ideal: info.ideal,
    n, mean: +mean.toFixed(3), std: +std.toFixed(3),
    median: +median.toFixed(2), minV: Math.min(...nums), maxV: Math.max(...nums),
    cv: +cv.toFixed(1), trend, cor, label, status, valores: nums, altaVar: cv > 30,
    rec: status === 'Ótimo' || status === 'Bom'
      ? '✅ Média na faixa ideal! Continue com o manejo atual.'
      : '⚠️ Média fora do ideal. Verifique o manejo e consulte recomendações técnicas.',
  };
}

// ── Score do relatório ─────────────────────────────────────────────────────

const STATUS_SCORE: Record<ClassificationStatus, number> = {
  'Ótimo': 100, 'Bom': 80, 'Regular': 60, 'Atenção': 40, 'Ruim': 20, 'Muito ruim': 0,
};

export function calcScore(params: RelatorioParam[]): number {
  if (params.length === 0) return 0;
  const total = params.reduce((acc, p) => acc + STATUS_SCORE[p.resultado.status], 0);
  return Math.round(total / params.length);
}

export function scoreLabel(pct: number): { label: string; cor: string } {
  if (pct >= 80) return { label: 'Solo Saudável',  cor: COLORS.otimo     };
  if (pct >= 60) return { label: 'Solo Razoável',  cor: COLORS.regular   };
  if (pct >= 40) return { label: 'Necessita Atenção', cor: COLORS.atencao };
  return              { label: 'Solo Degradado',  cor: COLORS.muitoRuim };
}

// ── AsyncStorage helpers ───────────────────────────────────────────────────

const HISTORICO_KEY = '@cocos:historico';
const RELATORIOS_KEY = '@cocos:relatorios';

export async function loadHistorico(): Promise<HistoricoEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORICO_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveHistoricoEntry(entry: HistoricoEntry): Promise<void> {
  try {
    const current = await loadHistorico();
    const updated = [entry, ...current].slice(0, 100); // keep last 100
    await AsyncStorage.setItem(HISTORICO_KEY, JSON.stringify(updated));
  } catch {}
}

export async function deleteHistoricoEntry(id: string): Promise<HistoricoEntry[]> {
  try {
    const current = await loadHistorico();
    const updated = current.filter(e => e.id !== id);
    await AsyncStorage.setItem(HISTORICO_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export async function clearHistorico(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORICO_KEY);
  } catch {}
}

export async function loadRelatorios(): Promise<Relatorio[]> {
  try {
    const raw = await AsyncStorage.getItem(RELATORIOS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveRelatorio(rel: Relatorio): Promise<void> {
  try {
    const current = await loadRelatorios();
    const updated = [rel, ...current].slice(0, 50);
    await AsyncStorage.setItem(RELATORIOS_KEY, JSON.stringify(updated));
  } catch {}
}

// ── ID generator ──────────────────────────────────────────────────────────

export function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
